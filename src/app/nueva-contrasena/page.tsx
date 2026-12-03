import type { Metadata } from "next";
import { NewPasswordForm } from "@/components/NewPasswordForm";

export const metadata: Metadata = { title: "Nueva contraseña · INNOVA Navarra" };

// Reached from the password-reset email via /auth/confirm, which signs the user in first.
export default function NewPasswordPage() {
  return (
    <main className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-xl border border-line bg-surface p-6">
        <h1 className="text-2xl font-bold text-ink">Elige una contraseña nueva</h1>
        <NewPasswordForm />
      </div>
    </main>
  );
}
