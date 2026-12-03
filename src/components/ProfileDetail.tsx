import Link from "next/link";
import { getInitials, getRoleMeta } from "@/lib/roles";
import { Profile } from "@/types/community";

/** Read-only profile, already filtered server-side to what the viewer may see. */
export function ProfileDetail({ profile, signedIn }: { profile: Profile; signedIn: boolean }) {
  const roleMeta = getRoleMeta(profile.role);
  const details = roleMeta.roleSpecificFields.filter((f) => profile.roleDetails[f.key]);
  const subtitle = [profile.organization, profile.location].filter(Boolean).join(" · ");
  const hiddenCount = profile.hiddenFields.length;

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
          {subtitle && <p className="text-base text-ink-3">{subtitle}</p>}
        </div>
      </div>

      {profile.headline && <p className="mb-2 text-lg font-semibold text-ink">{profile.headline}</p>}
      {profile.bio && <p className="mb-6 text-base leading-relaxed text-ink-2">{profile.bio}</p>}

      {(profile.offers.length > 0 || profile.needs.length > 0) && (
        <div className="grid grid-cols-1 gap-5 border-t border-line pt-5 sm:grid-cols-2">
          {profile.offers.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-bold text-ink-3">Puede ayudar con</p>
              <div className="flex flex-wrap gap-1.5">
                {profile.offers.map((item) => (
                  <span key={item} className="rounded-full bg-muted px-3 py-1 text-sm text-ink">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          )}
          {profile.needs.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-bold text-ink-3">Busca</p>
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
          )}
        </div>
      )}

      {(details.length > 0 || profile.contactEmail) && (
        <dl className="mt-6 space-y-2 border-t border-line pt-5 text-base">
          {details.map((field) => (
            <div key={field.key} className="flex justify-between gap-4">
              <dt className="text-ink-3">{field.label}</dt>
              <dd className="text-right font-medium text-ink">{profile.roleDetails[field.key]}</dd>
            </div>
          ))}
          {profile.contactEmail && (
            <div className="flex justify-between gap-4">
              <dt className="text-ink-3">Contacto</dt>
              <dd className="text-right font-medium text-ink">
                <a href={`mailto:${profile.contactEmail}`} className="hover:text-accent">
                  {profile.contactEmail}
                </a>
              </dd>
            </div>
          )}
        </dl>
      )}

      {hiddenCount > 0 && (
        <p className="mt-6 border-t border-line pt-4 text-sm text-ink-4">
          {signedIn ? (
            "Algunos datos solo son visibles para sus conexiones."
          ) : (
            <>
              Algunos datos solo son visibles para miembros.{" "}
              <Link href="/entrar" className="font-semibold text-accent">
                Entra
              </Link>{" "}
              para ver más.
            </>
          )}
        </p>
      )}
    </div>
  );
}
