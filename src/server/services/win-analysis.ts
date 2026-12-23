import "server-only";
import { ulid } from "ulid";
import { getRawClient } from "../db/client";
import { ApiError } from "../http";
import type { CurrentUser } from "../auth";
import { blockLabel, mediaLabel } from "@/lib/domain/constants";
import { buildWinAnalysisText, formatWinAnalysis, hasAnalysisMaterial, type WinAnalysisSource } from "@/lib/domain/win-analysis";
import { deliveryPeriod, int, pct, yen } from "@/lib/format";
import { lightJson, material, MATERIAL_RULE } from "./ai";
import { getCombinationDetail, type CombinationDetail } from "./combination-detail";

const MATERIAL_MAX = 9000;
const MAX_TOKENS = 2000;

function toSource(d: CombinationDetail): WinAnalysisSource {
  const t = d.totals;
  const metrics = d.origin === "own"
    ? [
        { label: "消化金額", value: yen(d.articleSpend ?? t.spend) },
        { label: "CPA", value: yen(t.cpa) },
        { label: "CV数", value: int(t.cv) },
        { label: "mCVR", value: pct(t.mcvr) },
        { label: "CVR", value: pct(t.cvr) },
      ]
    : [
        { label: "推定消化額", value: yen(d.market?.estSpend) },
        { label: "配信日数", value: int(d.market?.deliveryDays) },
        { label: "推定再生数", value: int(d.market?.views) },
      ];
  const hook = d.creative.analysis?.hook;
  return {
    isMiss: d.judge === "miss",
    media: mediaLabel(d.media),
    period: deliveryPeriod(d.startDate, d.endDate),
    product: {
      name: d.product.name,
      target: [d.product.targetAge, d.product.targetGender, d.product.targetPain].filter(Boolean).join(" "),
      usp: d.product.usp ?? "",
      offer: d.product.offer ?? "",
    },
    metrics,
    mainCopy: d.creative.mainCopy ?? "",
    hook: [hook?.type, hook?.text].filter(Boolean).join("："),
    script: d.creative.script.map((s) => [s.telop, s.narration].filter(Boolean).join(" ")).filter(Boolean).join("\n"),
    articleTitle: d.article.title ?? "",
    blocks: d.article.blocks.map((b) => `${blockLabel(b.type)}：${b.heading}`).join(" → "),
    body: d.article.bodyText ?? "",
    memos: d.memos.map((m) => m.body),
  };
}

/** Writes (or rewrites) the AI analysis shown in 勝因メモ. Human memos are never touched. */
export async function analyzeWinFactors(user: CurrentUser, combinationId: string): Promise<{ body: string; at: string }> {
  const source = toSource(await getCombinationDetail(combinationId));
  if (!hasAnalysisMaterial(source)) {
    throw new ApiError("UNPROCESSABLE", "分析の材料がありません。先に動画の解析か記事LPの分析をしてください");
  }
  const subject = source.isMiss ? "外れた理由" : "勝因";
  const raw = await lightJson(
    `あなたは広告クリエイティブと記事LPの分析担当です。${MATERIAL_RULE}\n動画と記事LPの組み合わせについて${subject}を分析します。資料にある事実（コピー・台本・構成・実績）を根拠として示し、資料に無いことは書かないでください。担当者のメモがあれば、言い換えで終わらせず別の観点を補ってください。JSONだけを出力してください。`,
    `${material("事例", buildWinAnalysisText(source), MATERIAL_MAX)}\n\n${subject}を重要な順に2〜4個挙げてください。冒頭フック、動画から記事LPへのつながり、記事の構成、ターゲットとの一致などの観点で見てください。\n{"points": [{"title": "要点（30字以内）", "detail": "根拠と、なぜ効いた・効かなかったか（120字以内）"}]} だけを出力してください。`,
    MAX_TOKENS,
    "win-analysis",
  );
  const body = formatWinAnalysis(raw);
  if (!body) throw new ApiError("UPSTREAM_ERROR", "AIの分析結果を解釈できませんでした。もう一度お試しください");
  const at = new Date().toISOString();
  // updated_at is the edit form's lock; leaving it alone keeps an edit in progress savable.
  await getRawClient().batch([
    { sql: "UPDATE combinations SET emotion_relay_ai = ?, emotion_relay_ai_at = ? WHERE id = ? AND deleted_at IS NULL", args: [body, at, combinationId] },
    {
      sql: "INSERT INTO audit_logs (id, at, user_id, action, target_type, target_id, after_json) VALUES (?, ?, ?, 'update', 'combination', ?, ?)",
      args: [ulid(), at, user.id, combinationId, JSON.stringify({ winAnalysis: body })],
    },
  ], "write");
  return { body, at };
}
