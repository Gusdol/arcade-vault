export class MissingSupabaseEnvError extends Error {
  constructor(missing: string[]) {
    super(`Missing Supabase environment variables: ${missing.join(", ")}`);
    this.name = "MissingSupabaseEnvError";
  }
}

export function getSupabaseEnv(): { url: string; publishableKey: string } {
  // Next.js solo sustituye en el navegador las lecturas con el nombre completo.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    const missing: string[] = [];
    if (!url) missing.push("NEXT_PUBLIC_SUPABASE_URL");
    if (!publishableKey) missing.push("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
    throw new MissingSupabaseEnvError(missing);
  }

  return { url, publishableKey };
}
