import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import ProfileForm from "@/components/admin/ProfileForm";

export default async function AdminProfilePage() {
  const session = await getSession();
  const user = await prisma.user.findUnique({
    where: { id: session!.id },
    select: { id: true, name: true, email: true, avatar: true, role: true },
  });

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#0a1e3f]">Profile</h1>
        <p className="text-gray-500 text-sm mt-1">Update your name, email, avatar, and password.</p>
      </div>
      <ProfileForm user={user!} />
    </div>
  );
}
