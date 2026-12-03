"use client";

import { useActionState, useState } from "react";
import { useSearchParams } from "next/navigation";
import { requestPasswordReset, signIn, signUp } from "@/app/actions";

type Mode = "entrar" | "registro" | "recuperar";

const inputClass =
  "w-full rounded-lg border border-line bg-surface px-3 py-2 text-base text-ink placeholder:text-ink-4 focus:border-accent focus:outline-none";
const submitClass =
  "w-full rounded-lg bg-accent px-4 py-2 text-base font-semibold text-on-accent hover:bg-accent-hover disabled:opacity-60";

export function SignInForm() {
  const [mode, setMode] = useState<Mode>("entrar");
  const linkError = useSearchParams().get("error") === "enlace";

  return (
    <div className="mt-5">
      {mode !== "recuperar" && (
        <div className="mb-4 grid grid-cols-2 gap-1 rounded-lg bg-muted p-1 text-sm">
          {(["entrar", "registro"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-md py-1.5 font-semibold ${
                mode === m ? "bg-surface text-ink" : "text-ink-3 hover:text-ink"
              }`}
            >
              {m === "entrar" ? "Entrar" : "Crear cuenta"}
            </button>
          ))}
        </div>
      )}

      {linkError && (
        <p className="mb-3 text-sm text-red-600">El enlace no es válido o ha caducado. Pide uno nuevo.</p>
      )}

      {/* key remounts each form so its state resets when switching mode */}
      {mode === "entrar" && <SignIn key="entrar" onForgot={() => setMode("recuperar")} />}
      {mode === "registro" && <SignUp key="registro" />}
      {mode === "recuperar" && <Reset key="recuperar" onBack={() => setMode("entrar")} />}
    </div>
  );
}

function ErrorText({ error }: { error?: string }) {
  return error ? <p className="text-sm text-red-600">{error}</p> : null;
}

function Notice({ children }: { children: React.ReactNode }) {
  return <p className="rounded-lg bg-muted p-3 text-base text-ink">{children}</p>;
}

function SignIn({ onForgot }: { onForgot: () => void }) {
  const [state, action, pending] = useActionState(signIn, null);
  return (
    <form action={action} className="space-y-3">
      <input type="email" name="email" required autoComplete="email" placeholder="tu@correo.com" className={inputClass} />
      <input
        type="password"
        name="password"
        required
        autoComplete="current-password"
        placeholder="Contraseña"
        className={inputClass}
      />
      <ErrorText error={state && !state.ok ? state.error : undefined} />
      <button type="submit" disabled={pending} className={submitClass}>
        {pending ? "Entrando…" : "Entrar"}
      </button>
      <button type="button" onClick={onForgot} className="w-full text-center text-sm text-ink-3 hover:text-accent">
        ¿Has olvidado tu contraseña?
      </button>
    </form>
  );
}

function SignUp() {
  const [state, action, pending] = useActionState(signUp, null);
  if (state?.ok) {
    return <Notice>Cuenta creada. Revisa tu correo y pulsa el enlace para confirmarla.</Notice>;
  }
  return (
    <form action={action} className="space-y-3">
      <input type="email" name="email" required autoComplete="email" placeholder="tu@correo.com" className={inputClass} />
      <input
        type="password"
        name="password"
        required
        minLength={8}
        maxLength={72}
        autoComplete="new-password"
        placeholder="Contraseña (mínimo 8 caracteres)"
        className={inputClass}
      />
      <ErrorText error={state && !state.ok ? state.error : undefined} />
      <button type="submit" disabled={pending} className={submitClass}>
        {pending ? "Creando cuenta…" : "Crear cuenta"}
      </button>
    </form>
  );
}

function Reset({ onBack }: { onBack: () => void }) {
  const [state, action, pending] = useActionState(requestPasswordReset, null);
  return (
    <div className="space-y-3">
      {state?.ok ? (
        <Notice>Si existe una cuenta con ese correo, te hemos enviado un enlace para cambiar la contraseña.</Notice>
      ) : (
        <form action={action} className="space-y-3">
          <p className="text-sm text-ink-3">Te enviaremos un enlace para elegir una contraseña nueva.</p>
          <input type="email" name="email" required autoComplete="email" placeholder="tu@correo.com" className={inputClass} />
          <ErrorText error={state && !state.ok ? state.error : undefined} />
          <button type="submit" disabled={pending} className={submitClass}>
            {pending ? "Enviando…" : "Enviar enlace"}
          </button>
        </form>
      )}
      <button type="button" onClick={onBack} className="w-full text-center text-sm text-ink-3 hover:text-accent">
        ← Volver a entrar
      </button>
    </div>
  );
}
