import { GalleryCardSkeleton } from "@/components/gallery-card";

/** ギャラリーを読み込んでいる間の表示。遷移した瞬間に出るので、待っている間も画面が固まらない。 */
export default function GalleryLoading() {
  return (
    <div className="flex gap-8 px-4 lg:px-8 pt-8 pb-12" role="status" aria-label="読み込み中">
      <aside className="hidden lg:flex flex-col gap-3 w-60 shrink-0">
        {Array.from({ length: 8 }, (_, i) => <div key={i} className="skeleton h-8 w-full" />)}
      </aside>
      <div className="flex-1 min-w-0 flex flex-col gap-5">
        <div className="skeleton h-9 w-80" />
        <div className="skeleton h-10 w-full" />
        <div className="grid gap-5 [grid-template-columns:repeat(auto-fill,minmax(300px,1fr))]">
          {Array.from({ length: 6 }, (_, i) => <GalleryCardSkeleton key={i} />)}
        </div>
      </div>
    </div>
  );
}
