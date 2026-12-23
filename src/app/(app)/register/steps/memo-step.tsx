"use client";
// STEP5 勝因メモ (Figma 5-5).
import { Field, Textarea } from "@/components/ui";
import type { FormState } from "../form-state";
import { Note, type StepProps } from "./shared";

interface MemoStepProps extends StepProps {
  isMiss: boolean;
}

export function MemoStep({ state, update, errors, isMiss }: MemoStepProps) {
  const memo = state.tags;
  const set = (patch: Partial<FormState["tags"]>) => update((s) => ({ ...s, tags: { ...s.tags, ...patch } }));
  return (
    <div className="flex flex-col gap-5">
      <Field label={isMiss ? "外れた理由メモ（何が効かなかったと思うか）" : "勝因メモ（何が効いたと思うか）"} error={errors.winMemo} hint="2,000文字以内">
        <Textarea value={memo.winMemo} maxLength={2000} onChange={(e) => set({ winMemo: e.target.value })} rows={4} />
      </Field>
      <Field label="次に試したいこと">
        <Textarea value={memo.nextMemo} maxLength={2000} onChange={(e) => set({ nextMemo: e.target.value })} rows={3} />
      </Field>
      <Note>登録すると詳細画面に移ります。続けて「同じ商材の外れた組み合わせ」も登録すると、何が効いたかを比べられます。</Note>
    </div>
  );
}
