import { Suspense } from "react";
import { CommunityApp } from "@/components/CommunityApp";
import { getOwnProfile, listConnections, listPosts, listProfiles } from "@/lib/dal";

export default function HomePage() {
  // Everything below reads the session, so it streams in behind this boundary.
  return (
    <Suspense fallback={<LoadingShell />}>
      <Community />
    </Suspense>
  );
}

async function Community() {
  const [currentUser, profiles] = await Promise.all([getOwnProfile(), listProfiles()]);
  const [posts, connections] = currentUser
    ? await Promise.all([listPosts(profiles), listConnections(profiles)])
    : [[], []];

  return (
    <CommunityApp
      currentUser={currentUser}
      profiles={profiles}
      posts={posts}
      connections={connections}
    />
  );
}

function LoadingShell() {
  return (
    <div className="min-h-screen bg-bg">
      <header className="h-16 border-b border-line bg-surface" />
      <p className="mx-auto max-w-[1120px] px-4 py-10 text-base text-ink-3 sm:px-6">Cargando…</p>
    </div>
  );
}
