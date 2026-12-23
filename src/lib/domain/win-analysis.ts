// 勝因メモのAI分析: 事例の実績・動画・記事LPを材料にまとめ、AIの返答を保存用の文章に整える純粋関数.
import { z } from "zod";

export interface WinAnalysisSource {
  isMiss: boolean;
  media: string;
  period: string;
  product: { name: string; target: string; usp: string; offer: string };
  /** 表示用に整形済みの実績。値の無い指標は「—」. */
  metrics: { label: string; value: string }[];
  mainCopy: string;
  hook: string;
  script: string;
  articleTitle: string;
  blocks: string;
  body: string;
  /** 人が書いたメモ. */
  memos: string[];
}

const SCRIPT_MAX = 2000;
const BODY_MAX = 3000;
const MAX_POINTS = 4;

/** 動画・記事LPの中身が何も無ければ、実績だけから勝因は語れない. */
export function hasAnalysisMaterial(s: WinAnalysisSource): boolean {
  return [s.mainCopy, s.script, s.blocks, s.body].some((v) => v.trim().length > 0);
}

export function buildWinAnalysisText(s: WinAnalysisSource): string {
  const metrics = s.metrics.filter((m) => m.value !== "—").map((m) => `${m.label} ${m.value}`).join("／");
  const rows: [string, string][] = [
    ["媒体", s.media],
    ["配信期間", s.period],
    ["商材", s.product.name],
    ["ターゲット", s.product.target],
    ["強み", s.product.usp],
    ["オファー", s.product.offer],
    ["実績", metrics],
    ["メインコピー", s.mainCopy],
    ["動画の冒頭フック", s.hook],
    ["動画の台本", s.script.slice(0, SCRIPT_MAX)],
    ["記事タイトル", s.articleTitle],
    ["記事の構成", s.blocks],
    ["記事本文", s.body.slice(0, BODY_MAX)],
    ["担当者のメモ", s.memos.join("\n")],
  ];
  return rows.filter(([, v]) => v.trim().length > 0).map(([k, v]) => `${k}: ${v}`).join("\n");
}

const resultSchema = z.object({
  points: z.array(z.object({ title: z.string().trim().min(1), detail: z.string().trim().min(1) })).min(1),
});

/** AIの返答を箇条書きの文章にする. 形式が違えば null. */
export function formatWinAnalysis(raw: unknown): string | null {
  const parsed = resultSchema.safeParse(raw);
  if (!parsed.success) return null;
  return parsed.data.points
    .slice(0, MAX_POINTS)
    .map((p) => `・${p.title.slice(0, 60)}\n　${p.detail.slice(0, 300)}`)
    .join("\n");
}
