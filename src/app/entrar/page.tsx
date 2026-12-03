import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SignInForm } from "@/components/SignInForm";

export const metadata: Metadata = { title: "Entrar · INNOVA Navarra" };

export default function SignInPage() {
  return (
    <div className="min-h-screen bg-bg">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between px-4 sm:px-6">
          <Link href="/" className="text-base font-medium text-ink-3 hover:text-ink">
            ← Volver
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto max-w-md px-4 py-12">
        <div className="rounded-xl border border-line bg-surface p-6">
          <h1 className="text-2xl font-bold text-ink">Entrar en Innova Navarra</h1>
          <p className="mt-1 text-base text-ink-3">
            Entra con tu correo y tu contraseña, o crea una cuenta nueva.
          </p>
          <Suspense>
            <SignInForm />
          </Suspense>
          <p className="mt-5 text-xs text-ink-4">
            Al entrar aceptas que guardemos tu correo para identificarte. Tú decides qué datos de tu
            perfil ve cada persona.
          </p>
        </div>
      </main>
    </div>
  );
}
