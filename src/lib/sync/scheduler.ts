import cron, { type ScheduledTask } from "node-cron";
import { prisma } from "@/lib/prisma";
import { syncVodafoneCampaigns } from "./campaign-sync";
import { syncVodafoneCatalog } from "./catalog-sync";

const globalForScheduler = globalThis as unknown as {
  campaignCronTask: ScheduledTask | undefined;
};

const SIX_HOURS_MS = 6 * 60 * 60 * 1000;

async function runFullSync(): Promise<void> {
  await Promise.allSettled([syncVodafoneCampaigns(), syncVodafoneCatalog()]);
}

async function syncIfStaleOnStartup(): Promise<void> {
  try {
    const latest = await prisma.campaignSyncLog.findFirst({
      where: { status: { in: ["SUCCESS", "PARTIAL"] } },
      orderBy: { finishedAt: "desc" },
    });

    const lastTime = latest?.finishedAt?.getTime() ?? 0;
    if (Date.now() - lastTime > SIX_HOURS_MS) {
      await runFullSync();
    }
  } catch (error) {
    console.error("[CampaignScheduler] Startup stale check failed:", error);
  }
}

export function startCampaignSyncScheduler(): void {
  if (globalForScheduler.campaignCronTask) {
    return;
  }

  const expression = process.env.CAMPAIGN_SYNC_CRON || "0 */6 * * *";
  if (!cron.validate(expression)) {
    return;
  }

  void syncIfStaleOnStartup();

  globalForScheduler.campaignCronTask = cron.schedule(expression, async () => {
    try {
      await runFullSync();
    } catch (error) {
      console.error("[CampaignScheduler] Scheduled sync failed:", error);
    }
  });
}
