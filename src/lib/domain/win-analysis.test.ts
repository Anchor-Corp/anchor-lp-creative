import { describe, expect, it } from "vitest";
import { buildWinAnalysisText, formatWinAnalysis, hasAnalysisMaterial, type WinAnalysisSource } from "./win-analysis";

const source = (over: Partial<WinAnalysisSource> = {}): WinAnalysisSource => ({
  isMiss: false,
  media: "Meta",
  period: "2026/04/19〜2026/05/18",
  product: { name: "美容液", target: "40代 女性", usp: "", offer: "" },
  metrics: [{ label: "CPA", value: "¥12,185" }, { label: "mCVR", value: "—" }],
  mainCopy: "首に縦ジワ入って",
  hook: "",
  script: "",
  articleTitle: "",
  blocks: "",
  body: "",
  memos: ["首のシワが新しい"],
  ...over,
});

describe("buildWinAnalysisText", () => {
  it("lists known facts and memos, and omits empty fields and missing metrics", () => {
    const text = buildWinAnalysisText(source());
    expect(text).toContain("実績: CPA ¥12,185");
    expect(text).toContain("担当者のメモ: 首のシワが新しい");
    expect(text).not.toContain("mCVR");
    expect(text).not.toContain("オファー");
  });

  it("caps long scripts and bodies", () => {
    expect(buildWinAnalysisText(source({ script: "あ".repeat(9000), body: "い".repeat(9000) })).length).toBeLessThan(5500);
  });
});

describe("hasAnalysisMaterial", () => {
  it("needs creative or article content, not just numbers", () => {
    expect(hasAnalysisMaterial(source())).toBe(true);
    expect(hasAnalysisMaterial(source({ mainCopy: " " }))).toBe(false);
  });
});

describe("formatWinAnalysis", () => {
  it("renders points as a bullet list, at most four", () => {
    const points = Array.from({ length: 6 }, (_, i) => ({ title: `要因${i + 1}`, detail: "根拠" }));
    const body = formatWinAnalysis({ points });
    expect(body).toContain("・要因1\n　根拠");
    expect(body).not.toContain("要因5");
  });

  it("rejects malformed replies", () => {
    expect(formatWinAnalysis(null)).toBeNull();
    expect(formatWinAnalysis({ points: [] })).toBeNull();
    expect(formatWinAnalysis({ points: [{ title: "x" }] })).toBeNull();
  });
});
