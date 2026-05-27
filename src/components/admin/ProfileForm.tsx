"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Check, Loader2 } from "lucide-react";

type User = { id: string; name: string; email: string | null; avatar: string | null; role: string };

export default function ProfileForm({ user }: { user: User }) {
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email ?? "");
  const [avatar, setAvatar] = useState(user.avatar ?? "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);

    const body: Record<string, string> = { name, email, avatar };
    if (newPassword) {
      body.currentPassword = currentPassword;
      body.newPassword = newPassword;
    }

    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Save failed");
      } else {
        setSaved(true);
        setCurrentPassword("");
        setNewPassword("");
        router.refresh();
        setTimeout(() => setSaved(false), 3000);
      }
    } catch {
      setError("Network error");
    } finally {
      setSaving(false);
    }
  }

  const inputCls = "w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#0a1e3f] transition-colors bg-white";
  const labelCls = "block text-xs font-medium text-gray-500 uppercase tracking-wide mb-1.5";

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
      <section className="bg-white rounded-xl border border-gray-100 p-6">
        <h2 className="font-semibold text-[#0a1e3f] mb-5">Account Info</h2>

        {avatar && (
          <div className="mb-5">
            <div className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-gray-100">
              <Image src={avatar} alt="Avatar" fill className="object-cover" unoptimized />
            </div>
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className={labelCls}>Full name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} required className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Avatar URL</label>
            <input value={avatar} onChange={(e) => setAvatar(e.target.value)} className={inputCls} placeholder="https://…" />
          </div>
          <div>
            <label className={labelCls}>Role</label>
            <input value={user.role} disabled className={`${inputCls} opacity-50 cursor-not-allowed`} />
          </div>
        </div>
      </section>

      <section className="bg-white rounded-xl border border-gray-100 p-6">
        <h2 className="font-semibold text-[#0a1e3f] mb-1">Change Password</h2>
        <p className="text-gray-400 text-xs mb-5">Leave blank to keep your current password.</p>
        <div className="space-y-4">
          <div>
            <label className={labelCls}>Current password</label>
            <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className={inputCls} placeholder="••••••••" />
          </div>
          <div>
            <label className={labelCls}>New password</label>
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={inputCls} placeholder="••••••••" />
          </div>
        </div>
      </section>

      {error && (
        <p className="text-red-600 text-sm bg-red-50 border border-red-100 rounded-lg px-4 py-3">{error}</p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="flex items-center gap-2 bg-[#0a1e3f] text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-[#0a1e3f]/80 transition-colors disabled:opacity-50"
      >
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : saved ? <Check className="w-4 h-4" /> : null}
        {saving ? "Saving…" : saved ? "Saved!" : "Save changes"}
      </button>
    </form>
  );
}
