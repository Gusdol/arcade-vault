import { MissingSupabaseEnvError } from "@/app/lib/supabase/env";
import { createClient } from "@/app/lib/supabase/server";

type HealthResponse = { ok: true } | { ok: false; reason: "missing-env" | "connection-failed" };

const TIMEOUT_MS = 5000;
// PostgREST: la tabla no existe. Solo responde así si la URL y la clave son válidas.
const TABLE_NOT_FOUND = "PGRST205";

function respond(body: HealthResponse, status: number) {
  return Response.json(body, { status });
}

export async function GET() {
  if (process.env.NODE_ENV !== "development") {
    return new Response(null, { status: 404 });
  }

  try {
    const supabase = await createClient();
    const { error, status } = await supabase
      .from("__health_check")
      .select()
      .limit(1)
      .abortSignal(AbortSignal.timeout(TIMEOUT_MS));

    if (!error || error.code === TABLE_NOT_FOUND) {
      return respond({ ok: true }, 200);
    }

    console.error("[supabase] Health check failed", {
      code: error.code,
      status,
      message: error.message,
    });
    return respond({ ok: false, reason: "connection-failed" }, 503);
  } catch (error) {
    if (error instanceof MissingSupabaseEnvError) {
      console.error(`[supabase] ${error.message}`);
      return respond({ ok: false, reason: "missing-env" }, 500);
    }
    console.error("[supabase] Health check failed", error);
    return respond({ ok: false, reason: "connection-failed" }, 503);
  }
}
