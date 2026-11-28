import { NextResponse } from "next/server";
import { syncVodafoneCampaigns } from "@/lib/sync/campaign-sync";

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const authHeader = request.headers.get("authorization");
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Yetkisiz cron isteği" }, { status: 401 });
    }
  }

  const result = await syncVodafoneCampaigns();
  return NextResponse.json(result, {
    status: result.status === "FAILED" ? 502 : 200,
  });
}
