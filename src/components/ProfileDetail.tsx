"use client";

import { getInitials, getRoleMeta } from "@/data/seed";
import { useProfiles } from "@/lib/profileStore";
import { Profile } from "@/types/community";

// Shows the seed profile on the server, then any locally saved edits.
export function ProfileDetail({ seed }: { seed: Profile }) {
  const profile = useProfiles().find((p) => p.id === seed.id) ?? seed;
  const roleMeta = getRoleMeta(profile.role);
  const details = roleMeta.roleSpecificFields.filter((f) => profile.roleDetails[f.key]);

  return (
    <div className="rounded-xl border border-line bg-surface p-6 sm:p-8">
      <div className="mb-5 flex items-center gap-4">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-muted text-lg font-bold text-ink">
          {getInitials(profile.name)}
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-ink">{profile.name}</h1>
            <span className="rounded-full bg-muted px-2.5 py-0.5 text-sm text-ink-2">
              {roleMeta.shortLabel}
            </span>
          </div>
          <p className="text-base text-ink-3">
            {profile.organization} · {profile.location}
          </p>
        </div>
      </div>

      <p className="mb-2 text-lg font-semibold text-ink">{profile.headline}</p>
      <p className="mb-6 text-base leading-relaxed text-ink-2">{profile.bio}</p>

      <div className="grid grid-cols-1 gap-5 border-t border-line pt-5 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-sm font-bold text-ink-3">Can help with</p>
          <div className="flex flex-wrap gap-1.5">
            {profile.offers.map((item) => (
              <span key={item} className="rounded-full bg-muted px-3 py-1 text-sm text-ink">
                {item}
              </span>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 text-sm font-bold text-ink-3">Looking for</p>
          <div className="flex flex-wrap gap-1.5">
            {profile.needs.map((item) => (
              <span
                key={item}
                className="rounded-full border border-line px-3 py-1 text-sm text-ink-2"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>

      {details.length > 0 && (
        <dl className="mt-6 space-y-2 border-t border-line pt-5 text-base">
          {details.map((field) => (
            <div key={field.key} className="flex justify-between gap-4">
              <dt className="text-ink-3">{field.label}</dt>
              <dd className="text-right font-medium text-ink">{profile.roleDetails[field.key]}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
