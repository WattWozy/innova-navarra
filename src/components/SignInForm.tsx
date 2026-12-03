"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { sendMagicLink } from "@/app/actions";

export function SignInForm() {
  const [state, formAction, pending] = useActionState(sendMagicLink, null);
  const linkError = useSearchParams().get("error") === "enlace";

  if (state?.ok) {
    return (
      <p className="mt-5 rounded-lg bg-muted p-3 text-base text-ink">
        Revisa tu correo: te hemos enviado un enlace para entrar.
      </p>
    );
  }

  return (
    <form action={formAction} className="mt-5 space-y-3">
      <input
        type="email"
        name="email"
        required
        autoComplete="email"
        placeholder="tu@correo.com"
        className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-base text-ink placeholder:text-ink-4 focus:border-accent focus:outline-none"
      />
      {(state && !state.ok) || linkError ? (
        <p className="text-sm text-red-600">
          {state && !state.ok ? state.error : "El enlace no es válido o ha caducado. Pide uno nuevo."}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-accent px-4 py-2 text-base font-semibold text-on-accent hover:bg-accent-hover disabled:opacity-60"
      >
        {pending ? "Enviando…" : "Enviarme el enlace"}
      </button>
    </form>
  );
}
