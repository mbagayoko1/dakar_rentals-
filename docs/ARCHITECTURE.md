# Dakar Rentals — Full Technical Architecture

> **PropTech platform for Dakar, Senegal** — property management, booking engine,
> localized payment integrations (Wave, Orange Money), and automated rent lifecycle.

---

## Table of Contents

1. [Core System Architecture & Roles](#1-core-system-architecture--roles)
2. [Entity-Relationship Diagram & Database Schema](#2-entity-relationship-diagram--database-schema)
3. [API Endpoint Specifications](#3-api-endpoint-specifications)
4. [Frontend Component Architecture](#4-frontend-component-architecture)
5. [Critical Implementation Notes](#5-critical-implementation-notes)

---

## 1. Core System Architecture & Roles

### Role-Based Access Control (RBAC)

| Role | Scope | Key Permissions |
|---|---|---|
| `super_admin` | Platform-wide | All agencies, global financial reports, gateway config |
| `agency_admin` | Own organization | Buildings, units, tenants, leases, local tax invoices |
| `agent` | Assigned properties | View/manage assigned units and leases |
| `tenant` | Own lease | Booking status, online payments, maintenance requests, invoices |

### Tech Stack

| Layer | Choice | Rationale |
|---|---|---|
| **Backend** | Node.js + TypeScript (Fastify) | High-concurrency webhook handling, async MoMo callbacks |
| **Database** | PostgreSQL + PostGIS | Relational integrity, geo queries for Dakar neighborhoods |
| **Cache / Locks** | Redis | Real-time calendar states, checkout session locking |
| **Queue** | BullMQ (Redis-backed) | Webhook processing, PDF generation, notification dispatch |
| **PDF** | Puppeteer or @react-pdf/renderer | Server-side invoice generation |
| **Storage** | S3 / Cloudflare R2 | Invoice PDFs, property images |
| **Auth** | JWT (15 min) + httpOnly refresh (30 days) | Phone OTP primary, email optional |

---

## 2. Entity-Relationship Diagram & Database Schema

### 2.1 Schema Philosophy

Three invariant truths drive the schema design:

1. A **Unit** belongs to exactly one **Lease** at any point in time — enforced via a partial unique index, not application code.
2. Every **Payment** is **immutable** once written — corrections are new credit/debit records, never updates to existing rows.
3. **Mobile Money callbacks are eventually consistent** — the schema models `pending`, `confirmed`, and `failed` states without blocking the booking flow.

### 2.2 Enums

```sql
CREATE TYPE user_role AS ENUM (
  'super_admin', 'agency_admin', 'agent', 'tenant'
);

CREATE TYPE unit_status AS ENUM (
  'vacant', 'reserved', 'occupied', 'maintenance', 'dispute'
);

CREATE TYPE lease_type AS ENUM (
  'short_term',   -- daily rate, holiday rentals (Almadies, Ngor, Plateau)
  'long_term'     -- monthly cycle, traditional bail (Fann, Mermoz, Liberté)
);

CREATE TYPE booking_status AS ENUM (
  'draft', 'deposit_pending', 'deposit_paid',
  'confirmed', 'checked_in', 'checked_out', 'cancelled', 'disputed'
);

CREATE TYPE payment_status AS ENUM (
  'initiated', 'pending_provider', 'confirmed',
  'failed', 'refunded', 'expired'
);

CREATE TYPE payment_provider AS ENUM (
  'wave', 'orange_money', 'visa_mastercard', 'bank_transfer', 'cash'
);

CREATE TYPE notification_channel AS ENUM (
  'whatsapp', 'sms', 'email', 'push'
);

CREATE TYPE notification_trigger AS ENUM (
  'rent_due_5d', 'rent_due_today',
  'rent_overdue_5d', 'rent_overdue_10d', 'rent_overdue_15d',
  'booking_confirmed', 'payment_receipt',
  'maintenance_update', 'lease_expiry_30d', 'eviction_notice'
);
```

### 2.3 Core Tables

```sql
-- ─────────────────────────────────────────────
-- ORGANIZATIONS (AGENCIES / LANDLORDS)
-- ─────────────────────────────────────────────

CREATE TABLE organizations (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                TEXT NOT NULL,
  ninea               VARCHAR(20) UNIQUE,       -- Numéro d'Identification National
  rccm                VARCHAR(30) UNIQUE,       -- Registre du Commerce
  phone               VARCHAR(20),
  email               TEXT,
  address_text        TEXT,
  logo_url            TEXT,
  wave_merchant_id    TEXT,
  om_merchant_id      TEXT,
  cinetpay_site_id    TEXT,
  fee_absorption      JSONB DEFAULT '{
    "wave_percent": 0,
    "om_percent": 0,
    "card_percent": 0
  }',                                           -- 0 = tenant absorbs, 1 = landlord absorbs
  created_at          TIMESTAMPTZ DEFAULT now(),
  updated_at          TIMESTAMPTZ DEFAULT now()
);

-- ─────────────────────────────────────────────
-- USERS
-- ─────────────────────────────────────────────

CREATE TABLE users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id          UUID REFERENCES organizations(id) ON DELETE SET NULL,
  role            user_role NOT NULL DEFAULT 'tenant',
  email           TEXT UNIQUE,
  phone           VARCHAR(20) UNIQUE NOT NULL,  -- primary identity in Senegal
  phone_verified  BOOLEAN DEFAULT false,
  full_name       TEXT NOT NULL,
  id_type         VARCHAR(20),                  -- 'cni', 'passport', 'resident_permit'
  id_number       TEXT,
  nationality     VARCHAR(60),
  preferred_lang  CHAR(2) DEFAULT 'fr',
  wave_phone      VARCHAR(20),
  om_phone        VARCHAR(20),
  password_hash   TEXT,
  is_active       BOOLEAN DEFAULT true,
  last_login_at   TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT now(),
  updated_at      TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_org   ON users(org_id);

-- ─────────────────────────────────────────────
-- PROPERTIES (BUILDINGS / COMPOUNDS)
-- ─────────────────────────────────────────────

CREATE TABLE properties (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id                UUID NOT NULL REFERENCES organizations(id),
  owner_id              UUID REFERENCES users(id),
  manager_id            UUID REFERENCES users(id),
  name                  TEXT NOT NULL,
  property_type         VARCHAR(30),            -- 'villa', 'immeuble', 'residence'
  address_line1         TEXT,
  commune               TEXT,                   -- Dakar administrative commune
  neighborhood          TEXT,                   -- Almadies, Mermoz, Plateau…
  city                  TEXT DEFAULT 'Dakar',
  coordinates           GEOGRAPHY(POINT, 4326), -- PostGIS
  neighborhood_boundary GEOGRAPHY(POLYGON, 4326),
  total_units           INTEGER DEFAULT 1,
  amenities             JSONB DEFAULT '[]',
  images                TEXT[] DEFAULT '{}',
  ical_export_url       TEXT,
  created_at            TIMESTAMPTZ DEFAULT now(),
  updated_at            TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_properties_org ON properties(org_id);
CREATE INDEX idx_properties_geo ON properties USING GIST(coordinates);

-- ─────────────────────────────────────────────
-- UNITS (INDIVIDUAL APARTMENTS / VILLAS)
-- ─────────────────────────────────────────────

CREATE TABLE units (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id         UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  unit_ref            TEXT NOT NULL,            -- 'Apt 3B', 'Villa Jaune'
  floor               INTEGER,
  bedrooms            SMALLINT DEFAULT 1,
  bathrooms           SMALLINT DEFAULT 1,
  surface_sqm         NUMERIC(7,2),
  furnished           BOOLEAN DEFAULT false,
  has_parking         BOOLEAN DEFAULT false,
  has_pool            BOOLEAN DEFAULT false,
  status              unit_status NOT NULL DEFAULT 'vacant',
  -- Financial defaults (overridable per lease)
  base_rent_xof       INTEGER NOT NULL,
  caution_months      SMALLINT DEFAULT 2,       -- security deposit (typically 1–3 months)
  agency_fee_xof      INTEGER DEFAULT 0,        -- frais d'agence
  syndic_xof          INTEGER DEFAULT 0,        -- monthly building fee
  short_term_rate_xof INTEGER,                  -- daily rate if applicable
  ical_uid_prefix     TEXT,
  created_at          TIMESTAMPTZ DEFAULT now(),
  updated_at          TIMESTAMPTZ DEFAULT now(),

  UNIQUE(property_id, unit_ref)
);

CREATE INDEX idx_units_property ON units(property_id);
CREATE INDEX idx_units_status   ON units(status);

-- Prevent double-booking at DB layer:
-- A unit may only have ONE non-terminal lease at a time.
CREATE UNIQUE INDEX idx_units_one_active_lease
  ON leases(unit_id)
  WHERE status NOT IN ('cancelled', 'checked_out');

-- ─────────────────────────────────────────────
-- LEASES (core booking record)
-- ─────────────────────────────────────────────

CREATE TABLE leases (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id               UUID NOT NULL REFERENCES units(id),
  tenant_id             UUID NOT NULL REFERENCES users(id),
  manager_id            UUID REFERENCES users(id),
  lease_type            lease_type NOT NULL,
  status                booking_status NOT NULL DEFAULT 'draft',

  -- Dates
  start_date            DATE NOT NULL,
  end_date              DATE,                   -- null = open-ended long-term
  check_in_at           TIMESTAMPTZ,
  check_out_at          TIMESTAMPTZ,
  deposit_hold_until    TIMESTAMPTZ,            -- Redis TTL mirror

  -- Financial snapshot (locked at signing)
  rent_xof              INTEGER NOT NULL,
  caution_xof           INTEGER NOT NULL,
  agency_fee_xof        INTEGER NOT NULL DEFAULT 0,
  syndic_xof            INTEGER NOT NULL DEFAULT 0,
  total_due_at_signing  INTEGER GENERATED ALWAYS AS
                          (caution_xof + agency_fee_xof) STORED,

  -- Billing cycle
  billing_day           SMALLINT DEFAULT 1,
  next_due_date         DATE,

  -- iCal
  ical_uid              TEXT UNIQUE,
  external_booking_ref  TEXT,                   -- Airbnb / Booking.com ref if imported

  -- Documents
  signed_lease_url      TEXT,
  notes                 TEXT,

  created_at            TIMESTAMPTZ DEFAULT now(),
  updated_at            TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_leases_unit     ON leases(unit_id);
CREATE INDEX idx_leases_tenant   ON leases(tenant_id);
CREATE INDEX idx_leases_next_due ON leases(next_due_date) WHERE status = 'checked_in';

-- ─────────────────────────────────────────────
-- PAYMENTS (immutable ledger)
-- ─────────────────────────────────────────────

CREATE TABLE payments (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lease_id            UUID NOT NULL REFERENCES leases(id),
  initiated_by        UUID REFERENCES users(id),

  -- Classification
  payment_type        VARCHAR(30) NOT NULL,     -- 'caution','rent','agency_fee','syndic','refund'
  billing_period      DATE,                     -- first day of the month this rent covers

  -- Amounts (all in XOF)
  amount_xof          INTEGER NOT NULL,
  gateway_fee_xof     INTEGER DEFAULT 0,
  fee_absorbed_by     VARCHAR(10) DEFAULT 'tenant',
  net_landlord_xof    INTEGER GENERATED ALWAYS AS
                        (amount_xof - CASE WHEN fee_absorbed_by = 'landlord'
                         THEN gateway_fee_xof ELSE 0 END) STORED,

  -- FX display (stored at payment time; never used for accounting)
  display_currency    CHAR(3) DEFAULT 'XOF',
  fx_rate_to_eur      NUMERIC(10,6),
  fx_rate_to_usd      NUMERIC(10,6),

  -- Provider
  provider            payment_provider NOT NULL,
  provider_tx_id      TEXT UNIQUE,
  provider_ref        TEXT,
  provider_payload    JSONB,                    -- raw webhook payload (audit trail)

  -- Status machine
  status              payment_status NOT NULL DEFAULT 'initiated',
  initiated_at        TIMESTAMPTZ DEFAULT now(),
  confirmed_at        TIMESTAMPTZ,
  failed_at           TIMESTAMPTZ,
  failure_reason      TEXT,

  -- Invoice
  invoice_id          UUID,
  invoice_number      TEXT UNIQUE,              -- e.g. DR-2024-00412
  invoice_url         TEXT,

  created_at          TIMESTAMPTZ DEFAULT now()
  -- No updated_at: payments are intentionally immutable
);

CREATE INDEX idx_payments_lease       ON payments(lease_id);
CREATE INDEX idx_payments_provider_tx ON payments(provider_tx_id);
CREATE INDEX idx_payments_status      ON payments(status);
CREATE INDEX idx_payments_period      ON payments(billing_period);

-- ─────────────────────────────────────────────
-- PAYMENT IDEMPOTENCY (duplicate webhook guard)
-- ─────────────────────────────────────────────

CREATE TABLE payment_idempotency (
  key         TEXT PRIMARY KEY,                 -- 'wave:{checkout_id}' | 'om:{tx_ref}'
  payment_id  UUID NOT NULL REFERENCES payments(id),
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- ─────────────────────────────────────────────
-- NOTIFICATIONS
-- ─────────────────────────────────────────────

CREATE TABLE notifications (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id),
  lease_id        UUID REFERENCES leases(id),
  payment_id      UUID REFERENCES payments(id),
  trigger         notification_trigger NOT NULL,
  channel         notification_channel NOT NULL,
  recipient       TEXT NOT NULL,
  template_id     TEXT,
  rendered_body   TEXT,
  provider_msg_id TEXT,
  sent_at         TIMESTAMPTZ,
  delivered_at    TIMESTAMPTZ,
  failed_at       TIMESTAMPTZ,
  error_detail    TEXT,
  created_at      TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_notifications_user  ON notifications(user_id);
CREATE INDEX idx_notifications_lease ON notifications(lease_id);

-- ─────────────────────────────────────────────
-- MAINTENANCE REQUESTS
-- ─────────────────────────────────────────────

CREATE TABLE maintenance_requests (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id         UUID NOT NULL REFERENCES units(id),
  reported_by     UUID NOT NULL REFERENCES users(id),
  assigned_to     UUID REFERENCES users(id),
  category        VARCHAR(50),                  -- 'plumbing','electrical','ac','security'
  priority        VARCHAR(10) DEFAULT 'normal', -- 'low','normal','urgent'
  description     TEXT NOT NULL,
  images          TEXT[] DEFAULT '{}',
  status          VARCHAR(20) DEFAULT 'open',   -- 'open','in_progress','resolved','closed'
  resolved_at     TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT now(),
  updated_at      TIMESTAMPTZ DEFAULT now()
);

-- ─────────────────────────────────────────────
-- ICAL SYNC LOG (external channel conflicts)
-- ─────────────────────────────────────────────

CREATE TABLE ical_sync_events (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id         UUID NOT NULL REFERENCES units(id),
  source          VARCHAR(30),                  -- 'airbnb','booking_com','manual'
  external_uid    TEXT NOT NULL,
  start_date      DATE NOT NULL,
  end_date        DATE NOT NULL,
  summary         TEXT,
  raw_event       TEXT,
  synced_at       TIMESTAMPTZ DEFAULT now(),

  UNIQUE(unit_id, external_uid)
);

-- ─────────────────────────────────────────────
-- EXCHANGE RATE CACHE
-- ─────────────────────────────────────────────

CREATE TABLE fx_rates (
  id          SERIAL PRIMARY KEY,
  base        CHAR(3) DEFAULT 'XOF',
  target      CHAR(3) NOT NULL,
  rate        NUMERIC(14,6) NOT NULL,
  source      TEXT DEFAULT 'ecb',
  fetched_at  TIMESTAMPTZ DEFAULT now()
);

CREATE UNIQUE INDEX idx_fx_latest ON fx_rates(base, target, fetched_at DESC);
```

### 2.4 Entity Relationship Overview

```
organizations ─┬─< properties ─< units ─< leases ─< payments
               │                              │
               └─< users ──────────────────┤
                    │   (tenant / manager)   │
                    └───────────────────────┘
                                             └─< notifications
                                             └─< maintenance_requests
units ──────────────────────────────────────< ical_sync_events
payments ────────────────────────────────── payment_idempotency
```

---

## 3. API Endpoint Specifications

### 3.1 Service Architecture

```
Client
  │
  ▼
API Gateway  (rate-limit · JWT verify · RBAC middleware)
  │
  ├── /auth            OTP-based login (phone-first)
  ├── /properties      Inventory CRUD
  ├── /leases          Booking engine
  ├── /payments        Initiate + status polling
  ├── /webhooks        Provider callbacks  ← separate service, no auth middleware
  ├── /invoices        PDF generation + signed URLs
  └── /notifications   Cron triggers + manual send

Auth model:
  Access token  — JWT, 15-minute TTL
  Refresh token — httpOnly cookie, 30-day TTL
  Primary factor — Phone OTP via Orange SMS API
```

### 3.2 Wave Senegal — Payment Initiation

```
POST /api/v1/payments/initiate/wave
Authorization: Bearer <JWT>
```

**Request**
```json
{
  "lease_id": "c3a1f2b4-...",
  "payment_type": "rent",
  "billing_period": "2024-09-01",
  "display_currency": "EUR"
}
```

**Handler flow**
```typescript
async function initiateWavePayment(req, res) {
  const { lease_id, payment_type, billing_period } = req.body;
  const lease = await db.leases.findOne(lease_id, { include: ['unit', 'tenant'] });

  // 1. Guard: prevent duplicate pending payments for same period
  const existing = await db.payments.findOne({
    lease_id, billing_period, payment_type,
    status: ['initiated', 'pending_provider'],
  });
  if (existing) return res.conflict({ payment_id: existing.id });

  // 2. Calculate amount (always server-side — never trust client amount)
  const amount_xof = resolveAmount(lease, payment_type);
  const gateway_fee_xof = Math.ceil(amount_xof * 0.01); // Wave = 1%
  const fee_absorbed_by = org.fee_absorption.wave_percent === 1 ? 'landlord' : 'tenant';
  const charge_xof = fee_absorbed_by === 'tenant'
    ? amount_xof + gateway_fee_xof : amount_xof;

  // 3. Create payment record (status: 'initiated')
  const payment = await db.payments.create({ ... });

  // 4. Acquire Redis lock — prevents calendar race condition
  const lockAcquired = await redis.set(
    `unit:${lease.unit_id}:checkout_lock`, payment.id, 'NX', 'EX', 900
  );
  if (!lockAcquired) return res.conflict({ error: 'CHECKOUT_IN_PROGRESS' });

  // 5. Call Wave Checkout API
  const waveCheckout = await waveClient.createCheckout({
    currency: 'XOF',
    amount: charge_xof,
    success_url: `${BASE_URL}/payment/success?pid=${payment.id}`,
    error_url:   `${BASE_URL}/payment/error?pid=${payment.id}`,
    checkout_expiration: new Date(Date.now() + 86400000).toISOString(),
    client_reference: payment.id,
  });

  // 6. Store idempotency key + update payment
  await db.paymentIdempotency.create({ key: `wave:${waveCheckout.checkout_id}`, payment_id: payment.id });
  await db.payments.update(payment.id, { provider_ref: waveCheckout.checkout_id, status: 'pending_provider' });

  // 7. Set 24h deposit hold if caution payment
  if (payment_type === 'caution') {
    await db.leases.update(lease_id, { status: 'deposit_pending' });
    await redis.set(`lease:${lease_id}:hold`, '1', 'EX', 86400);
  }

  return res.ok({
    payment_id:      payment.id,
    wave_launch_url: waveCheckout.wave_launch_url, // deep-link for Wave mobile app
    checkout_url:    waveCheckout.checkout_url,     // web redirect
    qr_code_url:     buildQRCodeUrl(waveCheckout.wave_launch_url), // desktop QR
    amount_xof:      charge_xof,
    expires_at:      waveCheckout.checkout_expiration,
  });
}
```

**Response 200**
```json
{
  "payment_id": "c3a1f2b4-...",
  "wave_launch_url": "wave://pay?amount=252500&merchant=...",
  "checkout_url": "https://checkout.wave.com/c/xyz123",
  "qr_code_url": "https://api.dakar-rentals.com/qr/c3a1f2b4.png",
  "amount_xof": 252500,
  "expires_at": "2024-09-22T14:30:00Z"
}
```

### 3.3 Orange Money — STK Push + Web Redirect

```
POST /api/v1/payments/initiate/orange-money
```

**Request**
```json
{
  "lease_id": "...",
  "payment_type": "rent",
  "billing_period": "2024-09-01",
  "om_phone": "+221771234567",
  "flow": "stk_push"
}
```

```typescript
async function initiateOrangeMoneyPayment(req, res) {
  // Steps 1–4 identical to Wave (amount calc, record creation, Redis lock)
  const { payment, charge_xof } = await preparePayment(req.body);

  if (req.body.flow === 'stk_push') {
    // Sends USSD push directly to tenant's phone
    const omResponse = await omClient.requestPayment({
      merchant_key: process.env.OM_MERCHANT_KEY,
      currency: 'XOF',
      order_id: payment.id,
      amount: charge_xof,
      notif_url: `${WEBHOOK_BASE}/webhooks/orange-money`,
    });
    await db.payments.update(payment.id, {
      provider_ref: omResponse.pay_token,
      status: 'pending_provider',
    });
    return res.ok({
      payment_id: payment.id,
      flow: 'stk_push',
      status: 'push_sent',
      message: 'Composez #144# pour confirmer sur votre téléphone.',
    });
  } else {
    // Web redirect
    const omCheckout = await omClient.getPaymentUrl({ ... });
    return res.ok({ payment_id: payment.id, redirect_url: omCheckout.payment_url });
  }
}
```

### 3.4 Webhook Processor — Secure Callback Handler

> **Critical:** Webhook endpoints live in a **separate service** with no JWT or rate-limit middleware. They authenticate solely via HMAC-SHA256 signature. A 429 from a shared rate limiter will trigger infinite provider retries.

```
POST /webhooks/wave
POST /webhooks/orange-money
POST /webhooks/cinetpay
```

```typescript
async function handleWaveWebhook(req, res) {
  // 1. Verify HMAC-SHA256 signature immediately
  const isValid = verifyHmac(req.rawBody, process.env.WAVE_WEBHOOK_SECRET,
                              req.headers['wave-signature']);
  if (!isValid) return res.status(401).end();

  // 2. Acknowledge in <5 seconds (Wave retries otherwise)
  res.status(200).json({ received: true });

  // 3. Delegate heavy work to async queue
  await webhookQueue.add('wave_callback', req.body, { attempts: 5 });
}

async function processWaveCallback(job) {
  const event = job.data;
  if (event.type !== 'checkout.completed') return;

  // 4. Idempotency check — safe to re-process retries
  const existing = await db.paymentIdempotency.findOne(`wave:${event.data.id}`);
  if (!existing) return; // unknown checkout — ignore

  const payment = await db.payments.findOne(existing.payment_id);
  if (payment.status === 'confirmed') return; // already processed

  await db.transaction(async (trx) => {
    // 5. Confirm payment (immutable append)
    await trx.payments.update(payment.id, {
      status: 'confirmed',
      confirmed_at: new Date(event.data.created_at),
      provider_tx_id: event.data.wave_ci_receiver_personal_id,
      provider_payload: event.data,
    });

    // 6. Apply booking state transition
    await applyStateTransition(trx, payment);

    // 7. Release Redis calendar lock
    await redis.del(`unit:${payment.lease.unit_id}:checkout_lock`);

    // 8. Queue invoice generation
    await invoiceQueue.add('generate', { payment_id: payment.id });

    // 9. Queue payment confirmation notifications
    await notificationQueue.addBulk([
      { name: 'send', data: { trigger: 'payment_receipt', channel: 'whatsapp', ... } },
      { name: 'send', data: { trigger: 'payment_receipt', channel: 'sms', ... } },
    ]);
  });
}

// Booking status state machine
async function applyStateTransition(trx, payment) {
  const lease = await trx.leases.findOne(payment.lease_id);

  if (payment.payment_type === 'caution') {
    await trx.leases.update(lease.id, { status: 'confirmed' });
    await trx.units.update(lease.unit_id, { status: 'reserved' });
    await redis.del(`lease:${lease.id}:hold`);
  } else if (payment.payment_type === 'rent') {
    const nextDue = addMonths(lease.next_due_date, 1);
    await trx.leases.update(lease.id, { next_due_date: nextDue });
  }
}
```

### 3.5 Invoice Generation — Senegal-Compliant PDF

```
POST /api/v1/invoices/generate    (internal — called by queue worker)
GET  /api/v1/invoices/:id         (tenant/manager — returns pre-signed URL)
GET  /api/v1/invoices/lease/:id   (all invoices for a lease — ZIP download)
```

**Required invoice fields (Senegal compliance)**

| Field | Required For | Notes |
|---|---|---|
| NINEA | All invoices | Landlord or agency fiscal ID |
| RCCM | Agency-managed | Trade register number |
| Rent + Syndic separated | All | Cannot be merged into one line |
| Gateway fee line item | All MoMo payments | Must state who absorbs it |
| BRS deduction | Corporate leases | 15% tax deduction |
| FX display disclaimer | International clients | "Montant indicatif. Seul le FCFA fait foi." |
| QR verification code | All | Links to payment verification URL |

**Invoice layout**
```
┌─────────────────────────────────────────────────────┐
│  DAKAR RENTALS SARL                 REÇU DE PAIEMENT │
│  NINEA: 00 XX XX XX X  · RCCM: SN-DKR-XXXX         │
│  Almadies, Dakar · +221 33 867 00 00                │
├─────────────────────────────────────────────────────┤
│  Facture N°: DR-2024-00412                          │
│  Date: 01 septembre 2024                            │
│  Locataire: M. Kofi Asante — CNI: SN-XXXXXXX       │
│  Bien: Apt 3B, Rés. Les Almadies, Dakar             │
├─────────────────────────────────────────────────────┤
│  DÉSIGNATION                        MONTANT (FCFA)  │
│  Loyer — Septembre 2024             350 000         │
│  Charges syndic                      15 000         │
│  ──────────────────────────────────────────────     │
│  Sous-total                         365 000         │
│  Frais Wave (1%) — à la charge                      │
│  du locataire                         3 650         │
│  ──────────────────────────────────────────────     │
│  TOTAL RÉGLÉ                        368 650 FCFA    │
│  (≈ 561 EUR — indicatif uniquement)                 │
├─────────────────────────────────────────────────────┤
│  Paiement reçu via: Wave Sénégal                    │
│  Référence: WV-2024-XXXXXXXX                        │
│  Le 01/09/2024 à 09:42 (UTC+0)                      │
│  [QR code de vérification]                          │
└─────────────────────────────────────────────────────┘
```

### 3.6 Full Endpoint Reference

```
AUTH
  POST   /api/v1/auth/otp/request           Phone OTP request
  POST   /api/v1/auth/otp/verify            Verify + issue JWT
  POST   /api/v1/auth/refresh               Rotate refresh token

PROPERTIES
  GET    /api/v1/properties                 List (filtered by org, neighborhood, status)
  POST   /api/v1/properties                 Create
  GET    /api/v1/properties/:id/units       Unit inventory with live status
  PATCH  /api/v1/units/:id/status           Manual status override

LEASES
  GET    /api/v1/leases                     List (role-filtered)
  POST   /api/v1/leases                     Create draft booking
  PATCH  /api/v1/leases/:id/check-in        Mark checked in
  PATCH  /api/v1/leases/:id/check-out       Mark checked out + deposit release
  GET    /api/v1/leases/:id/calendar        iCal-synced availability

PAYMENTS
  GET    /api/v1/payments?lease_id=         Payment history
  POST   /api/v1/payments/initiate/wave
  POST   /api/v1/payments/initiate/orange-money
  POST   /api/v1/payments/initiate/card     CinetPay / Stripe
  GET    /api/v1/payments/:id/status        Poll for async confirmation

WEBHOOKS  (separate service — HMAC auth only)
  POST   /webhooks/wave
  POST   /webhooks/orange-money
  POST   /webhooks/cinetpay

INVOICES
  GET    /api/v1/invoices/:payment_id       Pre-signed URL
  GET    /api/v1/invoices/lease/:id         ZIP of all invoices

NOTIFICATIONS
  GET    /api/v1/notifications/me           Tenant log
  POST   /api/v1/notifications/send         Manual trigger (admin)

MAINTENANCE
  POST   /api/v1/maintenance                Tenant creates request
  PATCH  /api/v1/maintenance/:id            Manager updates status

ICAL
  GET    /api/v1/ical/:unit_id.ics          Public iCal feed (token-auth)
  POST   /api/v1/ical/sync/:unit_id         Trigger external sync

REPORTS  (super_admin / agency_admin only)
  GET    /api/v1/reports/revenue?period=    Revenue by period/neighborhood
  GET    /api/v1/reports/occupancy          Occupancy rate matrix
  GET    /api/v1/reports/arrears            All overdue leases
```

---

## 4. Frontend Component Architecture

### 4.1 Landlord Dashboard — Occupied Units Tracking Matrix

**Wireframe**
```
┌────────────────────────────────────────────────────────────────────────┐
│  DAKAR RENTALS  ·  TABLEAU DE BORD                    [EN] [Moussa ▾] │
├──────────────┬─────────────────────────────────────────────────────────┤
│              │  SYNTHÈSE                              Septembre 2024   │
│  ○ Dashboard │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │
│  ○ Biens     │  │ 24       │ │ 3        │ │ 1        │ │ 4.2M     │  │
│  ○ Locataires│  │ Occupés  │ │ Vacants  │ │ Litige   │ │ FCFA     │  │
│  ○ Paiements │  │          │ │          │ │          │ │ Encaissé │  │
│  ○ Factures  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘  │
│  ○ Alertes   ├─────────────────────────────────────────────────────────┤
│  ○ Rapports  │  MATRICE DES UNITÉS   [Filtrer ▾]   [+ Ajouter unité] │
│              │                                                         │
│              │  ┌──────────────────────────────────────────────────┐  │
│              │  │ Rés. Les Almadies  ·  Almadies    [Voir iCal]   │  │
│              │  │                                                    │  │
│              │  │  Apt 1A  ████ OCCUPÉ     Fatou N.   300K/mo     │  │
│              │  │          [Loyer: ✓ Payé Sept.]  [Voir bail]     │  │
│              │  │                                                    │  │
│              │  │  Apt 2B  ░░░░ VACANT     ─────────  350K/mo     │  │
│              │  │          [Publier]  [Marquer maintenance]        │  │
│              │  │                                                    │  │
│              │  │  Apt 3C  ▓▓▓▓ RÉSERVÉ   Kofi A.    400K/mo     │  │
│              │  │          [Caution reçue · Check-in: 05/09]      │  │
│              │  │                                                    │  │
│              │  │  Villa D  ⚠⚠⚠⚠ LITIGE  Ibrahim S.  600K/mo    │  │
│              │  │           [22 jours retard]  [Notifier]          │  │
│              │  └──────────────────────────────────────────────────┘  │
└──────────────┴─────────────────────────────────────────────────────────┘
```

**Unit status color system**

| Status | Background | Indicator |
|---|---|---|
| `vacant` | `#E8F5E9` green | Empty bar |
| `occupied` | `#1A3A5C` navy | Solid fill |
| `reserved` | `#FFF8E1` amber | Striped fill |
| `maintenance` | `#ECEFF1` grey | Wrench icon |
| `dispute` | `#FFEBEE` red | Warning stripes |

**Component tree**
```tsx
<DashboardPage>
  <StatsBar>
    <KpiCard label="Occupés" />
    <KpiCard label="Vacants" />
    <KpiCard label="Litiges" />
    <KpiCard label="Revenu du mois" currency="XOF" />
  </StatsBar>

  <MatrixControls>
    <NeighborhoodFilter />
    <StatusFilter />
    <SearchInput />
    <AddUnitButton />
  </MatrixControls>

  {properties.map(property => (
    <PropertyGroup key={property.id} property={property}>
      {property.units.map(unit => (
        <UnitRow key={unit.id} unit={unit}>
          <UnitStatusBadge status={unit.status} />
          <TenantCell tenant={unit.activeLease?.tenant} />
          <RentCell
            amount={unit.base_rent_xof}
            paymentStatus={unit.currentMonthPayment?.status}
            daysOverdue={unit.daysOverdue}
          />
          <QuickActions unit={unit} />   {/* contextual per status */}
        </UnitRow>
      ))}
    </PropertyGroup>
  ))}
</DashboardPage>

// React Query — 30-second live refresh
const { data } = useQuery({
  queryKey: ['unit-matrix', orgId, filters],
  queryFn: () => api.get('/properties?include=units.activeLease.payments'),
  refetchInterval: 30_000,
  staleTime: 10_000,
});
```

### 4.2 Arrears Alert Panel

```
┌──────────────────────────────────────────────────────┐
│  ⚠ LOYERS EN RETARD (3)              [Tout notifier] │
│  ──────────────────────────────────────────────────  │
│  Villa Jaune · Almadies                              │
│  Ibrahim Sow  ·  22 jours  ·  600 000 FCFA          │
│  [✉ WhatsApp]  [📱 SMS]  [⚖ Ouvrir litige]          │
│                                                      │
│  Apt 5A · Mermoz                                     │
│  Aminata Diallo  ·  8 jours  ·  280 000 FCFA        │
│  [✉ WhatsApp]  [📱 SMS]                              │
└──────────────────────────────────────────────────────┘
```

### 4.3 Tenant Mobile Quick-Pay Portal

Designed mobile-first (375px baseline). Desktop view is secondary — Dakar tenants are overwhelmingly phone-native.

```
┌───────────────────────────┐
│  ← Dakar Rentals          │
│                           │
│  Bonjour, Kofi 👋         │
│                           │
│  ┌─────────────────────┐  │
│  │  Apt 3B             │  │
│  │  Rés. Les Almadies  │  │
│  │  Almadies, Dakar    │  │
│  └─────────────────────┘  │
│                           │
│  ┌─────────────────────┐  │
│  │  LOYER — OCT. 2024  │  │
│  │                     │  │
│  │  350 000 FCFA       │  │
│  │  ≈ 533 €            │  │
│  │                     │  │
│  │  Échéance: 01/10    │  │
│  │  Statut: ⏳ En attente│ │
│  └─────────────────────┘  │
│                           │
│  PAYER AVEC               │
│  ┌─────────┐ ┌─────────┐  │
│  │  Wave   │ │ Orange  │  │
│  │   🌊    │ │  🟠     │  │
│  │         │ │ Money   │  │
│  └─────────┘ └─────────┘  │
│  ┌─────────────────────┐  │
│  │  Carte Visa/MC 💳   │  │
│  └─────────────────────┘  │
│                           │
│  HISTORIQUE               │
│  Sep 2024  ✅  350 000    │
│  Aug 2024  ✅  350 000    │
│  [Télécharger factures]   │
│                           │
│  [🔧 Signaler un problème]│
└───────────────────────────┘
```

**Component tree**
```tsx
<TenantPortal>
  <TenantHeader name={user.full_name} unit={lease.unit} />

  <CurrentMonthCard>
    <AmountDisplay amountXof={amount} displayCurrency={user.preferred_currency} />
    <DueDateBadge date={lease.next_due_date} />
    <PaymentStatusPill status={currentPayment?.status ?? 'unpaid'} />
  </CurrentMonthCard>

  <PaymentMethodSelector onSelect={initiatePayment} loading={isInitiating}>
    <WaveButton
      launchUrl={checkout?.wave_launch_url}   // deep-links to Wave app on mobile
      qrUrl={checkout?.qr_code_url}           // QR code shown on desktop
    />
    <OrangeMoneyButton onClick={promptOmPhone} />
    <CardButton onClick={redirectToCardCheckout} />
  </PaymentMethodSelector>

  {/* Polls /payments/:id/status every 3s after payment initiated */}
  <PaymentStatusPoller
    paymentId={activePaymentId}
    onConfirmed={() => {
      toast.success('Paiement reçu ! Votre reçu est disponible.');
      invalidateQueries(['tenant-lease']);
    }}
  />

  <PaymentHistory
    payments={payments}
    onDownload={(id) => window.open(`/api/v1/invoices/${id}`)}
  />

  <MaintenanceButton onClick={() => navigate('/tenant/maintenance/new')} />
</TenantPortal>

// Wave: deep-link on mobile, QR code on desktop
function WaveButton({ launchUrl, qrUrl }) {
  const isMobile = useMediaQuery('(max-width: 768px)');
  return isMobile
    ? <a href={launchUrl} className="wave-btn">Payer avec Wave</a>
    : <QRCodeDisplay url={qrUrl} label="Scannez avec Wave" />;
}
```

### 4.4 Smart Rent Alert Cron (08:00 WAT daily)

```typescript
// BullMQ scheduled job — runs daily at 08:00 West Africa Time

async function rentDueCronJob() {
  const today = startOfDay(new Date());

  const leases = await db.leases.findMany({
    where: { lease_type: 'long_term', status: 'checked_in' },
    include: ['tenant', 'unit.property'],
  });

  for (const lease of leases) {
    const daysUntilDue = differenceInDays(lease.next_due_date, today);
    const daysOverdue  = differenceInDays(today, lease.next_due_date);

    // Skip if already paid
    const paid = await db.payments.findOne({
      lease_id: lease.id,
      billing_period: startOfMonth(lease.next_due_date),
      status: 'confirmed',
      payment_type: 'rent',
    });
    if (paid) continue;

    let trigger: notification_trigger | null = null;

    if      (daysUntilDue === 5)   trigger = 'rent_due_5d';
    else if (daysUntilDue === 0)   trigger = 'rent_due_today';
    else if (daysOverdue  === 5)   trigger = 'rent_overdue_5d';
    else if (daysOverdue  === 10)  trigger = 'rent_overdue_10d';
    else if (daysOverdue  === 15) {
      trigger = 'rent_overdue_15d';
      // Escalate to dispute
      await db.leases.update(lease.id, { status: 'disputed' });
      await db.units.update(lease.unit_id, { status: 'dispute' });
      await notifyManager(lease);
    }

    if (!trigger) continue;

    const payLink = await generatePaymentLink(lease, 'wave');

    await notificationQueue.addBulk([
      { name: 'send', data: { trigger, channel: 'whatsapp',
          user_id: lease.tenant_id, lease_id: lease.id,
          template_vars: { name: lease.tenant.full_name,
                           amount: formatXof(lease.rent_xof),
                           due_date: formatDate(lease.next_due_date, 'fr'),
                           pay_link: payLink } } },
      { name: 'send', data: { trigger, channel: 'sms',
          user_id: lease.tenant_id, lease_id: lease.id,
          template_vars: { amount: formatXof(lease.rent_xof),
                           pay_link: payLink } } },
    ]);
  }
}
```

**WhatsApp Business API — pre-approved message templates**

```
rent_due_5d:
"Bonjour {{1}}, votre loyer de {{2}} FCFA est dû dans 5 jours
(le {{3}}). Payez maintenant : {{4}}
— Dakar Rentals"

rent_due_today:
"Bonjour {{1}}, votre loyer de {{2}} FCFA est dû aujourd'hui.
Payez via Wave ou Orange Money : {{4}}
— Dakar Rentals"

rent_overdue_10d:
"⚠ RAPPEL URGENT — {{1}}, votre loyer de {{2}} FCFA est en
retard de 10 jours. Réglez immédiatement : {{4}}
Contactez votre gestionnaire : +221 33 867 00 00"
```

---

## 5. Critical Implementation Notes

### 5.1 Redis Key Patterns

| Key | TTL | Value | Purpose |
|---|---|---|---|
| `unit:{id}:checkout_lock` | 900 s | payment_id | Prevents simultaneous bookings |
| `lease:{id}:hold` | 86 400 s | "1" | 24 h deposit hold window |
| `calendar:{id}:{year_month}` | 300 s | availability bitmap | Fast calendar reads |

A checkout that loses its lock (user abandons) is cleaned up by a TTL-expiry listener that resets the unit status to `vacant` and marks the draft payment `expired`.

### 5.2 iCal Double-Booking Prevention

```typescript
// Called before confirming any booking
async function checkIcalConflicts(unit_id: string, start: Date, end: Date) {
  const conflicts = await db.icalSyncEvents.findMany({
    where: {
      unit_id,
      start_date: { lte: end },
      end_date:   { gte: start },
    },
  });
  return conflicts.length > 0;
}
// External calendars (Airbnb, Booking.com) are fetched every 15 minutes
// via node-ical and written to ical_sync_events.
// Outbound feed at /api/v1/ical/:unit_id.ics is generated on-the-fly.
```

### 5.3 Multi-Currency Handling

- All accounting is in **XOF only** — EUR/USD amounts are display-only and stored at the rate present at payment time.
- FX rates are refreshed every 6 hours from the European Central Bank API and cached in the `fx_rates` table.
- The disclaimer `"Montant indicatif. Seul le montant en FCFA fait foi."` is mandatory on every invoice showing a foreign currency equivalent.

### 5.4 Security Boundaries

| Surface | Control |
|---|---|
| Webhook endpoints | HMAC-SHA256 only · separate service · no rate-limit |
| Payment amounts | Always re-calculated server-side; client amount is ignored |
| Invoice URLs | Pre-signed S3 URLs · 1-hour expiry · role-verified |
| Phone OTP | 6-digit · 5-min TTL · max 3 attempts/hour/phone |
| NINEA / RCCM | Encrypted at rest (AES-256) · masked in API responses |
| Tenant PII | PostgreSQL row-level security · agents see own org only |

### 5.5 Booking Status Flow

```
draft
  └─ [caution payment initiated] ──► deposit_pending  (24h Redis hold)
        └─ [caution confirmed]   ──► confirmed
              └─ [landlord action] ─► checked_in
                    └─ [end of lease] ─► checked_out
                    └─ [non-payment]  ─► disputed

Any status ──► cancelled  (before checked_in only)
```

---

*Architecture version: 1.0 — May 2026*
*Prepared for: Dakar Rentals platform — Senegal PropTech*
