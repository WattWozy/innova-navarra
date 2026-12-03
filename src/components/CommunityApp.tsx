"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import {
  acceptIntro,
  addReply,
  createPost,
  declineIntro,
  saveProfile,
  sendIntro,
  sendMessage,
  toggleEndorse,
  type ProfileInput,
} from "@/app/actions";
import { ConnectionsView } from "@/components/ConnectionsView";
import { DirectoryView } from "@/components/DirectoryView";
import { FeedView } from "@/components/FeedView";
import { ProfileEditorView } from "@/components/ProfileEditorView";
import { NavTab, TopNav } from "@/components/TopNav";
import type {
  ActionResult,
  ConnectionRecord,
  ConnectionStatus,
  OwnProfile,
  PostItem,
  PostType,
  Profile,
} from "@/types/community";

interface CommunityAppProps {
  currentUser: OwnProfile | null;
  profiles: Profile[];
  posts: PostItem[];
  connections: ConnectionRecord[];
}

export function CommunityApp({ currentUser, profiles, posts, connections }: CommunityAppProps) {
  const signedIn = currentUser !== null;
  const [activeTab, setActiveTab] = useState<NavTab>(
    !currentUser ? "directory" : currentUser.onboarded ? "feed" : "profile"
  );
  const [introTarget, setIntroTarget] = useState<Profile | null>(null);
  const [introNote, setIntroNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  /** Runs a server action; the action refreshes the page data on success. */
  function run(action: () => Promise<ActionResult>, onSuccess?: () => void) {
    setError(null);
    startTransition(async () => {
      const result = await action();
      if (result.ok) onSuccess?.();
      else setError(result.error);
    });
  }

  function getConnectionStatus(targetId: string): ConnectionStatus {
    const found = connections.find((c) => c.targetProfileId === targetId);
    return found ? found.status : "none";
  }

  function handleSendIntro(e: React.FormEvent) {
    e.preventDefault();
    if (!introTarget || !introNote.trim()) return;
    const target = introTarget;
    run(() => sendIntro(target.id, introNote), () => {
      setIntroNote("");
      setIntroTarget(null);
    });
  }

  const pendingIncomingCount = connections.filter((c) => c.status === "pending_incoming").length;

  return (
    <div className="min-h-screen bg-bg">
      <TopNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        pendingCount={pendingIncomingCount}
        signedIn={signedIn}
      />

      <main className="mx-auto max-w-[1120px] px-4 py-6 sm:px-6" aria-busy={pending}>
        {error && (
          <div
            role="alert"
            className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-red-300 bg-red-50 px-4 py-2.5 text-sm text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200"
          >
            <span>{error}</span>
            <button type="button" onClick={() => setError(null)} className="font-semibold">
              Cerrar
            </button>
          </div>
        )}

        {currentUser && !currentUser.onboarded && activeTab !== "profile" && (
          <div className="mb-4 rounded-lg border border-line bg-surface px-4 py-3 text-base text-ink-2">
            Completa{" "}
            <button type="button" onClick={() => setActiveTab("profile")} className="font-semibold text-accent">
              tu perfil
            </button>{" "}
            para aparecer en el directorio.
          </div>
        )}

        {activeTab === "feed" &&
          (currentUser ? (
            <FeedView
              posts={posts}
              profiles={profiles}
              currentUser={currentUser}
              getConnectionStatus={getConnectionStatus}
              onOpenIntroModal={(target) => setIntroTarget(target)}
              onRespondToIntro={() => setActiveTab("connections")}
              onCreatePost={(payload: { type: PostType; title: string; body: string; tags: string[] }) =>
                run(() => createPost(payload))
              }
              onToggleEndorse={(postId) => run(() => toggleEndorse(postId))}
              onAddReply={(postId, body) => run(() => addReply(postId, body))}
            />
          ) : (
            <MembersOnly />
          ))}

        {activeTab === "directory" && (
          <DirectoryView
            profiles={profiles}
            currentUserId={currentUser?.id ?? null}
            getConnectionStatus={getConnectionStatus}
            onOpenIntroModal={(target) => setIntroTarget(target)}
            onRespondToIntro={() => setActiveTab("connections")}
          />
        )}

        {activeTab === "connections" && currentUser && (
          <ConnectionsView
            connections={connections}
            profiles={profiles}
            currentUser={currentUser}
            onAcceptIntro={(id) => run(() => acceptIntro(id))}
            onDeclineIntro={(id) => run(() => declineIntro(id))}
            onSendMessage={(id, text) => run(() => sendMessage(id, text))}
          />
        )}

        {activeTab === "profile" && currentUser && (
          <ProfileEditorView
            profile={currentUser}
            pending={pending}
            onSaveProfile={(input: ProfileInput, onSaved: () => void) =>
              run(() => saveProfile(input), onSaved)
            }
          />
        )}
      </main>

      {/* Double Opt-In Intro Modal */}
      {introTarget && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSendIntro}
            className="w-full max-w-md rounded-lg border border-line bg-surface p-5"
          >
            <h2 className="text-xl font-semibold text-ink">
              Conectar con {introTarget.name}
            </h2>
            <p className="mt-0.5 text-sm text-ink-3">{introTarget.headline}</p>

            <textarea
              rows={3}
              required
              maxLength={1000}
              placeholder="Saluda y cuenta por qué te gustaría conectar…"
              value={introNote}
              onChange={(e) => setIntroNote(e.target.value)}
              className="mt-3 w-full rounded-lg border border-line bg-surface p-2.5 text-base text-ink placeholder:text-ink-4 focus:border-accent focus:outline-none"
            />

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setIntroTarget(null);
                  setIntroNote("");
                }}
                className="rounded-lg border border-line bg-surface px-3 py-1.5 text-sm font-medium text-ink-3 hover:text-ink"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={pending}
                className="rounded-lg bg-accent px-4 py-1.5 text-sm font-medium text-on-accent hover:bg-accent-hover disabled:opacity-60"
              >
                Enviar solicitud
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function MembersOnly() {
  return (
    <div className="mx-auto max-w-[760px] rounded-xl border border-line bg-surface p-8 text-center">
      <p className="text-lg font-semibold text-ink">Las publicaciones son solo para miembros.</p>
      <p className="mt-1 text-base text-ink-3">Entra para ver los retos, avances y preguntas de la comunidad.</p>
      <Link
        href="/entrar"
        className="mt-4 inline-block rounded-lg bg-accent px-5 py-2 text-base font-semibold text-on-accent hover:bg-accent-hover"
      >
        Entrar
      </Link>
    </div>
  );
}
