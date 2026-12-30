import { cacheLife } from "next/cache";
import { connection } from "next/server";
import type { Game } from "@/app/data/games";
import { createPublicClient, QUERY_TIMEOUT_MS } from "./supabase/public";

// Next no admite una lista vacía en generateStaticParams. La página responde a este id con notFound().
export const PLACEHOLDER_ID = "__placeholder__";

// Lanza un error si falla, para que el fallo no quede en caché.
async function readCatalog(): Promise<Game[]> {
  "use cache";
  cacheLife("hours");

  try {
    const { data, error } = await createPublicClient()
      .from("games")
      .select("id, title, short, long, cat, cover, color, controls")
      .order("sort_order")
      .abortSignal(AbortSignal.timeout(QUERY_TIMEOUT_MS));

    if (error) throw new Error(error.message);
    if (data.length === 0) throw new Error("The games table is empty");
    return data as Game[];
  } catch (error) {
    // Se registra aquí porque, en producción, Next oculta el mensaje fuera de "use cache".
    console.error("Failed to read the game catalog:", error);
    throw error;
  }
}

// null: fallo de lectura. Debe llamarse dentro de <Suspense>.
export async function getCatalog(): Promise<Game[] | null> {
  try {
    return await readCatalog();
  } catch {
    // Fuera del HTML estático: el fallo no se fija en el build y se reintenta en cada petición.
    await connection();
    return null;
  }
}

// Para generateStaticParams, donde connection() no está permitido.
export async function getCatalogParams(): Promise<{ id: string }[]> {
  try {
    return (await readCatalog()).map(({ id }) => ({ id }));
  } catch {
    return [{ id: PLACEHOLDER_ID }];
  }
}
