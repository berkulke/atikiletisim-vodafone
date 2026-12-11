import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { syncVodafoneCatalog } from "@/lib/sync/catalog-sync";

export async function POST() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Yetkisiz erişim" }, { status: 401 });
  }

  const result = await syncVodafoneCatalog();
  return NextResponse.json(result, {
    status: result.fetchedCount === 0 && result.errors.length > 0 ? 502 : 200,
  });
}
