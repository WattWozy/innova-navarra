"use client";

import { useState } from "react";
import type { ProfileInput } from "@/app/actions";
import {
  COMMON_FIELDS,
  defaultVisibility,
  getInitials,
  getRoleMeta,
  ROLES,
  VISIBILITY_LABELS,
  VISIBILITY_ORDER,
} from "@/lib/roles";
import { OwnProfile, RoleId, VisibilityLevel } from "@/types/community";

interface ProfileEditorViewProps {
  profile: OwnProfile;
  pending: boolean;
  onSaveProfile: (input: ProfileInput, onSaved: () => void) => void;
}

const input =
  "w-full rounded-lg border border-line bg-surface px-3 py-1.5 text-base text-ink placeholder:text-ink-4 focus:border-accent focus:outline-none";

function splitList(value: string): string[] {
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function ProfileEditorView({ profile, pending, onSaveProfile }: ProfileEditorViewProps) {
  const [draft, setDraft] = useState<ProfileInput>({
    name: profile.name,
    role: profile.role,
    headline: profile.headline,
    organization: profile.organization,
    location: profile.location,
    bio: profile.bio,
    offers: profile.offers,
    needs: profile.needs,
    roleDetails: profile.roleDetails,
    contactEmail: profile.contactEmail,
    // Saved choices win; anything never saved starts at the role's default.
    visibility: { ...defaultVisibility(profile.role), ...profile.visibility },
  });
  const [offersText, setOffersText] = useState(profile.offers.join(", "));
  const [needsText, setNeedsText] = useState(profile.needs.join(", "));
  const [savedNotice, setSavedNotice] = useState(false);

  const activeRoleMeta = getRoleMeta(draft.role);

  function set<K extends keyof ProfileInput>(key: K, value: ProfileInput[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  function setVisibility(key: string, level: VisibilityLevel) {
    setDraft((prev) => ({ ...prev, visibility: { ...prev.visibility, [key]: level } }));
  }

  function handleRoleChange(nextRole: RoleId) {
    const nextMeta = getRoleMeta(nextRole);
    const nextDetails: Record<string, string> = {};
    for (const field of nextMeta.roleSpecificFields) {
      nextDetails[field.key] = draft.roleDetails[field.key] ?? "";
    }
    setDraft((prev) => ({
      ...prev,
      role: nextRole,
      roleDetails: nextDetails,
      // Common-field choices carry over; new role fields start at their defaults.
      visibility: { ...defaultVisibility(nextRole), ...pick(prev.visibility, COMMON_FIELDS) },
    }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSaveProfile({ ...draft, offers: splitList(offersText), needs: splitList(needsText) }, () => {
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    });
  }

  // Called as a plain function (not <Field/>) so inputs keep focus across renders.
  function field({
    id,
    label,
    children,
  }: {
    id: string;
    label: string;
    children: React.ReactNode;
  }) {
    return (
      <div>
        <div className="mb-1 flex items-center justify-between gap-2">
          <label htmlFor={`f-${id}`} className="block text-sm font-medium text-ink">
            {label}
          </label>
          <VisibilitySelect
            label={label}
            value={draft.visibility[id] ?? "members"}
            onChange={(level) => setVisibility(id, level)}
          />
        </div>
        {children}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-line bg-surface p-4 sm:p-5 lg:col-span-7"
      >
        <div className="flex items-center justify-between border-b border-line pb-3">
          <h1 className="text-xl font-bold text-ink">Tu perfil</h1>
          {savedNotice && <span className="text-sm text-accent">Guardado</span>}
        </div>

        <p className="text-sm text-ink-3">
          Junto a cada campo eliges quién lo ve: <strong>Público</strong> (cualquiera),{" "}
          <strong>Miembros</strong> (usuarios registrados), <strong>Conexiones</strong> (solo
          conexiones aceptadas) o <strong>Solo yo</strong>. Tu nombre y tu perfil siempre son
          públicos.
        </p>

        {/* Role Selector */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink-3">Soy…</label>
          <div className="flex flex-wrap gap-1.5">
            {ROLES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => handleRoleChange(r.id)}
                className={`rounded-lg px-3 py-1.5 text-sm ${
                  draft.role === r.id
                    ? "bg-accent font-medium text-on-accent"
                    : "bg-muted text-ink-3 hover:text-ink"
                }`}
              >
                {r.shortLabel}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-sm text-ink-3">{activeRoleMeta.summary}</p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <label htmlFor="f-name" className="block text-sm font-medium text-ink">
                Nombre
              </label>
              <span className="text-xs text-ink-4">{VISIBILITY_LABELS.public}</span>
            </div>
            <input
              id="f-name"
              type="text"
              required
              maxLength={120}
              value={draft.name}
              onChange={(e) => set("name", e.target.value)}
              className={input}
            />
          </div>
          {field({
            id: "organization",
            label: "Organización",
            children: (
              <input
                id="f-organization"
                type="text"
                maxLength={160}
                value={draft.organization}
                onChange={(e) => set("organization", e.target.value)}
                className={input}
              />
            ),
          })}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {field({
            id: "headline",
            label: "Titular",
            children: (
              <input
                id="f-headline"
                type="text"
                maxLength={200}
                value={draft.headline}
                onChange={(e) => set("headline", e.target.value)}
                className={input}
              />
            ),
          })}
          {field({
            id: "location",
            label: "Ubicación",
            children: (
              <input
                id="f-location"
                type="text"
                maxLength={160}
                value={draft.location}
                onChange={(e) => set("location", e.target.value)}
                className={input}
              />
            ),
          })}
        </div>

        {field({
          id: "bio",
          label: "Biografía",
          children: (
            <textarea
              id="f-bio"
              rows={3}
              maxLength={2000}
              value={draft.bio}
              onChange={(e) => set("bio", e.target.value)}
              className={input}
            />
          ),
        })}

        {field({
          id: "contactEmail",
          label: "Correo de contacto",
          children: (
            <input
              id="f-contactEmail"
              type="email"
              maxLength={254}
              placeholder="Opcional"
              value={draft.contactEmail}
              onChange={(e) => set("contactEmail", e.target.value)}
              className={input}
            />
          ),
        })}

        {/* Role-specific fields */}
        <div className="space-y-3 border-t border-line pt-3">
          <p className="text-sm font-medium text-ink-3">Detalles</p>
          {activeRoleMeta.roleSpecificFields.map((rf) => (
            <div key={rf.key}>
              {field({
                id: rf.key,
                label: rf.label,
                children: (
                  <input
                    id={`f-${rf.key}`}
                    type="text"
                    maxLength={300}
                    placeholder={rf.placeholder}
                    value={draft.roleDetails[rf.key] ?? ""}
                    onChange={(e) =>
                      set("roleDetails", { ...draft.roleDetails, [rf.key]: e.target.value })
                    }
                    className={input}
                  />
                ),
              })}
            </div>
          ))}
        </div>

        {/* Offers & Needs */}
        <div className="grid grid-cols-1 gap-3 border-t border-line pt-3 sm:grid-cols-2">
          {field({
            id: "offers",
            label: "Puedo ayudar con",
            children: (
              <input
                id="f-offers"
                type="text"
                value={offersText}
                placeholder="Separa con comas"
                onChange={(e) => setOffersText(e.target.value)}
                className={`${input} text-sm`}
              />
            ),
          })}
          {field({
            id: "needs",
            label: "Busco",
            children: (
              <input
                id="f-needs"
                type="text"
                value={needsText}
                placeholder="Separa con comas"
                onChange={(e) => setNeedsText(e.target.value)}
                className={`${input} text-sm`}
              />
            ),
          })}
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-on-accent hover:bg-accent-hover disabled:opacity-60"
          >
            {pending ? "Guardando…" : "Guardar perfil"}
          </button>
        </div>
      </form>

      {/* Live Preview */}
      <div className="space-y-4 lg:col-span-5">
        <div className="rounded-xl border border-line bg-surface p-4 sm:p-5">
          <p className="mb-3 text-sm font-medium text-ink-3">Vista previa (lo que ves tú)</p>
          <div className="mb-3 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-muted text-sm font-semibold text-ink">
              {getInitials(draft.name)}
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-semibold text-ink">{draft.name}</span>
                <span className="rounded-lg bg-muted px-2 py-0.5 text-xs text-ink-2">
                  {activeRoleMeta.shortLabel}
                </span>
              </div>
              <p className="text-sm text-ink-3">
                {[draft.organization, draft.location].filter(Boolean).join(" · ")}
              </p>
            </div>
          </div>
          <p className="mb-2 text-sm font-medium text-ink">{draft.headline}</p>
          <p className="mb-3 text-sm leading-relaxed text-ink-3">{draft.bio}</p>

          <dl className="space-y-1.5 border-t border-line pt-3 text-sm">
            {activeRoleMeta.roleSpecificFields.map((f) => (
              <div key={f.key} className="flex justify-between gap-2">
                <dt className="text-xs text-ink-3">{f.label}</dt>
                <dd className="text-right text-ink">{draft.roleDetails[f.key] || "—"}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}

function pick(obj: Record<string, VisibilityLevel>, keys: readonly string[]) {
  return Object.fromEntries(keys.filter((k) => k in obj).map((k) => [k, obj[k]]));
}

function VisibilitySelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: VisibilityLevel;
  onChange: (level: VisibilityLevel) => void;
}) {
  return (
    <select
      aria-label={`Quién ve: ${label}`}
      value={value}
      onChange={(e) => onChange(e.target.value as VisibilityLevel)}
      className="rounded-md border border-line bg-surface px-1.5 py-0.5 text-xs text-ink-3 focus:border-accent focus:outline-none"
    >
      {VISIBILITY_ORDER.map((level) => (
        <option key={level} value={level}>
          {VISIBILITY_LABELS[level]}
        </option>
      ))}
    </select>
  );
}
