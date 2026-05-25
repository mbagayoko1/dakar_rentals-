import PropertyForm from "@/components/admin/PropertyForm";

export default function NewPropertyPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#0a1e3f]">New Property</h1>
        <p className="text-gray-500 text-sm mt-1">Add a new listing to the platform.</p>
      </div>
      <PropertyForm />
    </div>
  );
}
