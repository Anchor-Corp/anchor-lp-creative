"use client";
// 勝因メモのAI分析。人が書くメモ（MemoComposer）とは別に保存し、並べて表示する。
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";
import { api, errorMessage } from "@/components/client";
import { useToast } from "@/components/toast";
import { useConfirm } from "@/components/confirm";
import { dateTime } from "@/lib/format";

interface WinAnalysisPanelProps {
  combinationId: string;
  analysis: { body: string; at: string } | null;
  isMiss: boolean;
  canEdit: boolean;
}

export function WinAnalysisPanel({ combinationId, analysis, isMiss, canEdit }: WinAnalysisPanelProps) {
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const [busy, setBusy] = useState(false);
  const run = async () => {
    if (analysis && !(await confirm({ title: "AIで分析し直しますか？", message: "今のAI分析は新しい結果に置き換わります。手動メモは残ります。", confirmLabel: "分析し直す" }))) return;
    setBusy(true);
    try {
      await api(`/api/combinations/${combinationId}/win-analysis`, { method: "POST" });
      router.refresh();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-bold">AI分析</h3>
      {analysis ? (
        <div className="bg-canvas px-4 py-3.5">
          <p className="text-xs font-bold text-ink-3">{isMiss ? "外れた理由" : "勝因"}の分析（AI・{dateTime(analysis.at)}）</p>
          <p className="text-sm mt-1 whitespace-pre-wrap">{analysis.body}</p>
        </div>
      ) : (
        <p className="text-sm text-ink-4">まだ分析していません</p>
      )}
      {canEdit ? (
        <Button size="sm" className="w-fit" onClick={run} disabled={busy}>
          {busy ? "AIが分析しています…" : analysis ? "AIで分析し直す" : `AIで${isMiss ? "外れた理由" : "勝因"}を分析`}
        </Button>
      ) : null}
    </div>
  );
}
