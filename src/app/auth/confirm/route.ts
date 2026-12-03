import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

// Landing point of the magic link. Handles both the PKCE `code` flow (default
// email template) and the `token_hash` flow (custom templates).
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  const supabase = await createSupabaseServerClient();
  const { error } = code
    ? await supabase.auth.exchangeCodeForSession(code)
    : tokenHash && type
    ? await supabase.auth.verifyOtp({ type, token_hash: tokenHash })
    : { error: new Error("missing token") };

  return NextResponse.redirect(new URL(error ? "/entrar?error=enlace" : "/", origin));
}
