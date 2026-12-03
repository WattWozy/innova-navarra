import Link from "next/link";
import { notFound } from "next/navigation";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ProfileDetail } from "@/components/ProfileDetail";
import { INITIAL_PROFILES } from "@/data/seed";

// With Cache Components, params are runtime data unless sample values are
// provided. Profiles come from seed data, so prerender every one of them.
export async function generateStaticParams() {
  return INITIAL_PROFILES.map((p) => ({ id: p.id }));
}

export default async function ProfileDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = INITIAL_PROFILES.find((p) => p.id === id);

  if (!profile) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-bg">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between px-4 sm:px-6">
          <Link href="/" className="text-base font-medium text-ink-3 hover:text-ink">
            ← Back
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto max-w-[760px] px-4 py-8 sm:px-6">
        <ProfileDetail seed={profile} />
      </main>
    </div>
  );
}
