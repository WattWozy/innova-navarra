import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

// Landing point of email links (sign-up confirmation, password reset). Handles both the PKCE `code` flow (default
// email template) and the `token_hash` flow (custom templates).
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  // Only same-site relative paths, so the link can't redirect off-site.
  const nextParam = searchParams.get("next");
  const next = nextParam?.startsWith("/") && !/^\/[\/\\]/.test(nextParam) ? nextParam : "/";

  const supabase = await createSupabaseServerClient();
  const { error } = code
    ? await supabase.auth.exchangeCodeForSession(code)
    : tokenHash && type
    ? await supabase.auth.verifyOtp({ type, token_hash: tokenHash })
    : { error: new Error("missing token") };

  return NextResponse.redirect(new URL(error ? "/entrar?error=enlace" : next, origin));
}
