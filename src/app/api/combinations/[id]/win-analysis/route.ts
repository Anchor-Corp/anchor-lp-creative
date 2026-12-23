import { handler, ok } from "@/server/http";
import { requireUser } from "@/server/auth";
import { analyzeWinFactors } from "@/server/services/win-analysis";

/** 勝因メモの「AIで分析」(detail page). */
export const POST = handler(async (_req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const user = await requireUser("register");
  return ok(await analyzeWinFactors(user, (await params).id));
});
