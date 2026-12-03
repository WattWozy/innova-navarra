import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ProfileDetail } from "@/components/ProfileDetail";
import { getProfile, getViewerId } from "@/lib/dal";

export default function ProfileDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="min-h-screen bg-bg">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between px-4 sm:px-6">
          <Link href="/" className="text-base font-medium text-ink-3 hover:text-ink">
            ← Volver
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto max-w-[760px] px-4 py-8 sm:px-6">
        {/* What a profile shows depends on who is looking, so it renders per request. */}
        <Suspense fallback={<p className="text-base text-ink-3">Cargando…</p>}>
          <VisibleProfile params={params} />
        </Suspense>
      </main>
    </div>
  );
}

async function VisibleProfile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [profile, viewerId] = await Promise.all([getProfile(id), getViewerId()]);
  if (!profile) notFound();
  return <ProfileDetail profile={profile} signedIn={viewerId !== null} />;
}
