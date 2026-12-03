"use client";

import Link from "next/link";
import { useState } from "react";
import { getInitials, getRoleMeta, ROLES } from "@/lib/roles";
import { filterProfiles } from "@/lib/store";
import { ConnectionStatus, Profile, RoleId } from "@/types/community";

interface DirectoryViewProps {
  profiles: Profile[];
  /** null for anonymous visitors. */
  currentUserId: string | null;
  getConnectionStatus: (targetId: string) => ConnectionStatus;
  onOpenIntroModal: (targetProfile: Profile) => void;
  onRespondToIntro: () => void;
}

export function DirectoryView({
  profiles,
  currentUserId,
  getConnectionStatus,
  onOpenIntroModal,
  onRespondToIntro,
}: DirectoryViewProps) {
  const [roleFilter, setRoleFilter] = useState<RoleId | "all">("all");
  const [query, setQuery] = useState("");

  const matches = filterProfiles(profiles, { roleFilter, query });

  const chip = (active: boolean) =>
    `rounded-full px-3 py-1 text-sm transition-colors ${
      active ? "bg-accent font-semibold text-on-accent" : "bg-muted text-ink-3 hover:text-ink"
    }`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setRoleFilter("all")} className={chip(roleFilter === "all")}>
          Todos
        </button>
        {ROLES.map((role) => (
          <button
            key={role.id}
            type="button"
            onClick={() => setRoleFilter(role.id)}
            className={chip(roleFilter === role.id)}
          >
            {role.shortLabel}
          </button>
        ))}
        <input
          type="search"
          placeholder="Buscar personas, habilidades…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full rounded-lg border border-line bg-surface px-3 py-1.5 text-sm text-ink placeholder:text-ink-4 focus:border-accent focus:outline-none sm:ml-auto sm:w-64"
        />
      </div>

      {matches.length === 0 && (
        <div className="rounded-xl border border-line bg-surface p-8 text-center text-base text-ink-3">
          Nadie coincide con esa búsqueda.
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {matches.map((profile) => {
          const roleMeta = getRoleMeta(profile.role);
          const status = getConnectionStatus(profile.id);
          const isSelf = profile.id === currentUserId;

          return (
            <div
              key={profile.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-line bg-surface p-4 sm:p-5"
            >
              <div>
                <div className="mb-3 flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-bold text-ink">
                    {getInitials(profile.name)}
                  </span>
                  <div className="min-w-0">
                    <Link
                      href={`/profiles/${profile.id}`}
                      className="block truncate text-lg font-bold text-ink hover:text-accent"
                    >
                      {profile.name}
                    </Link>
                    <p className="truncate text-sm text-ink-3">
                      {[roleMeta.shortLabel, profile.organization].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                </div>

                <p className="mb-3 text-base text-ink-2">{profile.headline}</p>

                {profile.offers.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {profile.offers.map((item) => (
                      <span key={item} className="rounded-full bg-muted px-2.5 py-0.5 text-sm text-ink">
                        {item}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end">
                {!currentUserId ? (
                  <Link
                    href="/entrar"
                    className="rounded-lg border border-line px-4 py-1.5 text-sm font-semibold text-accent hover:border-accent"
                  >
                    Entra para conectar
                  </Link>
                ) : isSelf ? (
                  <span className="text-sm text-ink-4">Eres tú</span>
                ) : status === "accepted" ? (
                  <span className="text-sm font-semibold text-ink-3">Conectado</span>
                ) : status === "pending_outgoing" ? (
                  <span className="text-sm text-ink-4">Solicitud enviada</span>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      status === "pending_incoming" ? onRespondToIntro() : onOpenIntroModal(profile)
                    }
                    className="rounded-lg bg-accent px-4 py-1.5 text-sm font-semibold text-on-accent hover:bg-accent-hover"
                  >
                    {status === "pending_incoming" ? "Responder solicitud" : "Conectar"}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
