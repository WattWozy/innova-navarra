"use client";

import { useState } from "react";
import { getInitials, getRoleMeta } from "@/lib/roles";
import { ConnectionRecord, Profile } from "@/types/community";

interface ConnectionsViewProps {
  connections: ConnectionRecord[];
  profiles: Profile[];
  currentUser: Profile;
  onAcceptIntro: (connectionId: string) => void;
  onDeclineIntro: (connectionId: string) => void;
  onSendMessage: (connectionId: string, text: string) => void;
}

export function ConnectionsView({
  connections,
  profiles,
  currentUser,
  onAcceptIntro,
  onDeclineIntro,
  onSendMessage,
}: ConnectionsViewProps) {
  const profileMap = new Map(profiles.map((p) => [p.id, p]));
  const incoming = connections.filter((c) => c.status === "pending_incoming");
  const outgoing = connections.filter((c) => c.status === "pending_outgoing");
  const accepted = connections.filter((c) => c.status === "accepted");

  const [selectedId, setSelectedId] = useState<string>(accepted[0]?.id ?? "");
  const [messageText, setMessageText] = useState("");

  const activeThread =
    accepted.find((c) => c.id === selectedId) ?? accepted[0] ?? null;

  return (
    <div className="space-y-6">
      {/* Pending Double Opt-In Requests */}
      {(incoming.length > 0 || outgoing.length > 0) && (
        <section className="rounded-xl border border-line bg-surface p-4 sm:p-5">
          <h2 className="mb-3 text-lg font-bold text-ink">
            Solicitudes de presentación
          </h2>

          <div className="space-y-2.5">
            {incoming.map((conn) => {
              const peer = profileMap.get(conn.targetProfileId);
              if (!peer) return null;
              return (
                <div
                  key={conn.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-bg p-3"
                >
                  <div className="max-w-2xl">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-semibold text-ink">{peer.name}</span>
                      <span className="rounded-lg bg-surface px-2 py-0.5 text-xs text-ink-2">
                        {getRoleMeta(peer.role).shortLabel}
                      </span>
                      <span className="text-xs text-ink-3">· {conn.updatedAt}</span>
                    </div>
                    <p className="mt-1 text-sm text-ink-3">{conn.introNote}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onDeclineIntro(conn.id)}
                      className="rounded-lg border border-line bg-surface px-3 py-1 text-sm font-medium text-ink-3 hover:text-ink"
                    >
                      Rechazar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onAcceptIntro(conn.id);
                        setSelectedId(conn.id);
                      }}
                      className="rounded-lg bg-accent px-3 py-1 text-sm font-medium text-on-accent hover:bg-accent-hover"
                    >
                      Aceptar
                    </button>
                  </div>
                </div>
              );
            })}

            {outgoing.map((conn) => {
              const peer = profileMap.get(conn.targetProfileId);
              if (!peer) return null;
              return (
                <div
                  key={conn.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-surface px-3 py-2.5 text-sm"
                >
                  <div>
                    <span className="font-semibold text-ink">{peer.name}</span>{" "}
                    <span className="text-ink-3">— {conn.introNote}</span>
                  </div>
                  <span className="rounded-lg bg-muted px-2 py-0.5 text-xs text-ink-3">
                    Pendiente
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Direct Messages for Accepted Connections */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-12">
        <div className="rounded-xl border border-line bg-surface p-3 md:col-span-4">
          <p className="mb-2 px-1 text-lg font-bold text-ink">
            Conexiones
          </p>
          {accepted.length === 0 ? (
            <p className="px-1 py-4 text-sm text-ink-3">
              Aún no tienes conexiones. Encuentra gente en la pestaña Personas.
            </p>
          ) : (
            <div className="space-y-1">
              {accepted.map((conn) => {
                const peer = profileMap.get(conn.targetProfileId);
                if (!peer) return null;
                const isSelected = activeThread?.id === conn.id;
                return (
                  <button
                    key={conn.id}
                    type="button"
                    onClick={() => setSelectedId(conn.id)}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm ${
                      isSelected
                        ? "bg-muted font-medium text-accent"
                        : "text-ink hover:bg-bg"
                    }`}
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-xs font-semibold">
                      {getInitials(peer.name)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{peer.name}</p>
                      <p className="truncate text-xs text-ink-3">{peer.organization}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex min-h-[320px] flex-col justify-between rounded-xl border border-line bg-surface p-4 md:col-span-8">
          {!activeThread ? (
            <div className="flex h-full items-center justify-center text-sm text-ink-3">
              Elige una conversación.
            </div>
          ) : (
            <>
              <div>
                {(() => {
                  const peer = profileMap.get(activeThread.targetProfileId);
                  return (
                    <div className="mb-3 border-b border-line pb-2.5">
                      <p className="text-base font-semibold text-ink">{peer?.name}</p>
                      <p className="text-sm text-ink-3">{peer?.headline}</p>
                    </div>
                  );
                })()}

                <div className="space-y-2.5">
                  {activeThread.messages.length === 0 ? (
                    <p className="text-sm text-ink-3">
                      Saluda 👋
                    </p>
                  ) : (
                    activeThread.messages.map((m) => (
                      <div
                        key={m.id}
                        className={`rounded-lg p-2.5 text-sm ${
                          m.senderId === currentUser.id
                            ? "ml-8 bg-muted text-ink"
                            : "mr-8 border border-line bg-bg text-ink"
                        }`}
                      >
                        <div className="mb-0.5 flex items-center justify-between text-xs text-ink-3">
                          <span>{m.senderName}</span>
                          <span>{m.sentAt}</span>
                        </div>
                        <p>{m.text}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!messageText.trim()) return;
                  onSendMessage(activeThread.id, messageText.trim());
                  setMessageText("");
                }}
                className="mt-4 flex gap-2 border-t border-line pt-3"
              >
                <input
                  type="text"
                  placeholder="Escribe un mensaje…"
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  className="flex-1 rounded-lg border border-line bg-bg px-3 py-1.5 text-sm text-ink placeholder:text-ink-4 focus:border-accent focus:bg-surface focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-accent px-4 py-1.5 text-sm font-medium text-on-accent hover:bg-accent-hover"
                >
                  Enviar
                </button>
              </form>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
