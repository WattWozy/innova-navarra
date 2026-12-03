"use client";

import { useState } from "react";
import { getInitials, getRoleMeta, ROLES } from "@/data/seed";
import { Profile, RoleId } from "@/types/community";

interface ProfileEditorViewProps {
  profile: Profile;
  onSaveProfile: (updated: Profile) => void;
}

export function ProfileEditorView({ profile, onSaveProfile }: ProfileEditorViewProps) {
  const [draft, setDraft] = useState<Profile>(profile);
  const [offersText, setOffersText] = useState(profile.offers.join(", "));
  const [needsText, setNeedsText] = useState(profile.needs.join(", "));
  const [savedNotice, setSavedNotice] = useState(false);

  const activeRoleMeta = getRoleMeta(draft.role);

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
    }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const updated: Profile = {
      ...draft,
      offers: offersText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      needs: needsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };
    setDraft(updated);
    onSaveProfile(updated);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-line bg-surface p-4 sm:p-5 lg:col-span-7"
      >
        <div className="flex items-center justify-between border-b border-line pb-3">
          <h1 className="text-xl font-bold text-ink">Your profile</h1>
          {savedNotice && (
            <span className="text-sm text-accent">Saved</span>
          )}
        </div>

        {/* Role Selector */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink-3">
            I am a…
          </label>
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
            <label className="mb-1 block text-sm font-medium text-ink">Name</label>
            <input
              type="text"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              className="w-full rounded-lg border border-line bg-surface px-3 py-1.5 text-base text-ink focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Organization</label>
            <input
              type="text"
              value={draft.organization}
              onChange={(e) => setDraft({ ...draft, organization: e.target.value })}
              className="w-full rounded-lg border border-line bg-surface px-3 py-1.5 text-base text-ink focus:border-accent focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Headline</label>
            <input
              type="text"
              value={draft.headline}
              onChange={(e) => setDraft({ ...draft, headline: e.target.value })}
              className="w-full rounded-lg border border-line bg-surface px-3 py-1.5 text-base text-ink focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Location</label>
            <input
              type="text"
              value={draft.location}
              onChange={(e) => setDraft({ ...draft, location: e.target.value })}
              className="w-full rounded-lg border border-line bg-surface px-3 py-1.5 text-base text-ink focus:border-accent focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-ink">Bio</label>
          <textarea
            rows={3}
            value={draft.bio}
            onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
            className="w-full rounded-lg border border-line bg-surface px-3 py-1.5 text-base text-ink focus:border-accent focus:outline-none"
          />
        </div>

        {/* Role-specific fields */}
        <div className="space-y-3 border-t border-line pt-3">
          <p className="text-sm font-medium text-ink-3">
            Details
          </p>
          {activeRoleMeta.roleSpecificFields.map((field) => (
            <div key={field.key}>
              <label className="mb-1 block text-sm font-medium text-ink">{field.label}</label>
              <input
                type="text"
                placeholder={field.placeholder}
                value={draft.roleDetails[field.key] ?? ""}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    roleDetails: { ...draft.roleDetails, [field.key]: e.target.value },
                  })
                }
                className="w-full rounded-lg border border-line bg-surface px-3 py-1.5 text-base text-ink placeholder:text-ink-4 focus:border-accent focus:outline-none"
              />
            </div>
          ))}
        </div>

        {/* Offers & Needs */}
        <div className="grid grid-cols-1 gap-3 border-t border-line pt-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">
              I can help with
            </label>
            <input
              type="text"
              value={offersText}
              placeholder="Separate with commas"
              onChange={(e) => setOffersText(e.target.value)}
              className="w-full rounded-lg border border-line bg-surface px-3 py-1.5 text-sm text-ink focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">
              I am looking for
            </label>
            <input
              type="text"
              value={needsText}
              placeholder="Separate with commas"
              onChange={(e) => setNeedsText(e.target.value)}
              className="w-full rounded-lg border border-line bg-surface px-3 py-1.5 text-sm text-ink focus:border-accent focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-on-accent hover:bg-accent-hover"
          >
            Save profile
          </button>
        </div>
      </form>

      {/* Live Preview */}
      <div className="space-y-4 lg:col-span-5">
        <div className="rounded-xl border border-line bg-surface p-4 sm:p-5">
          <p className="mb-3 text-sm font-medium text-ink-3">Preview</p>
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
                {draft.organization} · {draft.location}
              </p>
            </div>
          </div>
          <p className="mb-2 text-sm font-medium text-ink">{draft.headline}</p>
          <p className="mb-3 text-sm leading-relaxed text-ink-3">{draft.bio}</p>

          <dl className="space-y-1.5 border-t border-line pt-3 text-sm">
            {activeRoleMeta.roleSpecificFields.map((f) => (
              <div key={f.key} className="flex justify-between gap-2">
                <dt className="text-xs text-ink-3">{f.label}</dt>
                <dd className="text-right text-ink">
                  {draft.roleDetails[f.key] || "—"}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
