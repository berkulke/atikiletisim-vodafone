import { NextResponse } from "next/server";
import { syncVodafoneCampaigns } from "@/lib/sync/campaign-sync";
import { syncVodafoneCatalog } from "@/lib/sync/catalog-sync";

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const authHeader = request.headers.get("authorization");
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Yetkisiz cron isteği" }, { status: 401 });
    }
  }

  const [campaigns, catalog] = await Promise.all([
    syncVodafoneCampaigns(),
    syncVodafoneCatalog(),
  ]);

  return NextResponse.json({ campaigns, catalog });
}
