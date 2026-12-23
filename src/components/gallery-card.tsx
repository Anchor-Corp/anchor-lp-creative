import Link from "next/link";
import type { CardRow } from "@/server/services/combination-list";
import { deliveryPeriod, int, pct, yen } from "@/lib/format";
import { JudgeBadge, MarketJudgeBadge, MediaBadge, SourceBadge } from "./ui";
import { DriveThumb } from "./drive-embed";
import { youtubeIdFromUrl } from "@/lib/domain/dpro-items";
import { articleTypeLabel } from "@/lib/domain/constants";

const THUMB_FRAME = "relative w-full overflow-hidden";

function ThumbLabel({ children }: { children: string }) {
  return <span className="absolute left-2.5 bottom-2.5 text-xs font-bold text-ink-2 bg-white/70 px-1">{children}</span>;
}

/** Top of the LP at card width: one capture, or the sliced first-view images stacked as on the page. */
function LpThumb({ images }: { images: readonly string[] }) {
  return (
    <div className={`${THUMB_FRAME} h-[260px] bg-thumb-2 border border-dashed border-line-2`}>
      {images.map((src) => (
        // eslint-disable-next-line @next/next/no-img-element -- external LP images and private R2 files
        <img key={src} src={src} alt="" className="block w-full h-auto" loading="lazy" referrerPolicy="no-referrer" />
      ))}
      <ThumbLabel>記事LP</ThumbLabel>
    </div>
  );
}

function CreativeThumb({ src, label, driveUrl }: { src: string | null; label: string; driveUrl: string | null }) {
  return (
    <div className={`${THUMB_FRAME} h-[193px] bg-thumb`}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- private R2 files served via authenticated route
        <img src={src} alt="" className="absolute inset-0 w-full h-full object-cover object-top" loading="lazy" referrerPolicy="no-referrer" />
      ) : youtubeIdFromUrl(driveUrl) ? (
        // eslint-disable-next-line @next/next/no-img-element -- external YouTube poster
        <img src={`https://img.youtube.com/vi/${youtubeIdFromUrl(driveUrl)}/hqdefault.jpg`} alt="" className="absolute inset-0 w-full h-full object-cover" loading="lazy" referrerPolicy="no-referrer" />
      ) : driveUrl ? (
        <DriveThumb url={driveUrl} className="absolute inset-0 w-full h-full object-cover" />
      ) : null}
      <ThumbLabel>{label}</ThumbLabel>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="@container flex-1 min-w-0">
      <p className="text-xs text-ink-3">{label}</p>
      <p className="text-[clamp(0.75rem,12cqw,1rem)] leading-tight font-bold break-all">{value}</p>
    </div>
  );
}

/** Gallery card (Figma "Gallery card"); metrics per spec S-01. */
export function GalleryCard({ row }: { row: CardRow }) {
  const capture = row.screenshotKey ?? row.fvKey;
  const kindLabel = row.kind === "video" ? `動画${row.durationSec ? ` ${Math.round(row.durationSec)}秒` : ""}` : "バナー";
  return (
    <Link href={`/combinations/${row.id}`} className="bg-white border border-line p-4 flex flex-col gap-3.5 hover:border-ink transition-colors">
      <div className="flex gap-2 items-start">
        <div className="flex-1 min-w-0 flex flex-col gap-1.5 items-start">
          <CreativeThumb src={row.thumbnailKey ? `/api/files/${row.thumbnailKey}` : null} driveUrl={row.sourceUrl} label={kindLabel} />
          {row.extraVideos > 0 ? <span className="text-xs font-bold px-1.5 py-0.5 bg-ink text-white">+{row.extraVideos}動画</span> : null}
        </div>
        <div className="flex-1 min-w-0">
          <LpThumb images={capture ? [`/api/files/${capture}`] : row.lpImages} />
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <SourceBadge origin={row.origin} long />
        {row.origin === "market" ? <MarketJudgeBadge /> : <JudgeBadge judge={row.judge} manual={row.judgeManual} />}
        <MediaBadge media={row.media} />
        {row.articleType ? <span className="text-xs font-bold px-1.5 py-0.5 border border-line-2 bg-canvas">{articleTypeLabel(row.articleType)}</span> : null}
        {row.analysis === "analyzing" ? <span className="inline-flex items-center gap-1 text-xs font-bold px-1.5 py-0.5 bg-orange-tint border border-orange" role="status"><span className="inline-block size-2 rounded-full bg-orange animate-pulse" aria-hidden />AI分析中</span> : null}
        {row.analysis === "failed" ? <span className="text-xs font-bold px-1.5 py-0.5 border border-red text-red">AI分析できませんでした</span> : null}
      </div>
      <p className="text-base font-bold leading-normal line-clamp-2">
        {row.productName} × 記事「{row.articleTitle ?? "（無題）"}」
      </p>
      <p className="text-[13px] text-ink-3 -mt-1.5">配信期間 {deliveryPeriod(row.startDate, row.endDate)}</p>
      <div className="flex gap-2 border-t border-line-3 pt-3">
        {row.origin === "own" ? (
          <>
            <Metric label="配信金額" value={yen(row.spend)} />
            <Metric label="CPA" value={yen(row.cpa)} />
            <Metric label="mCVR" value={pct(row.mcvr)} />
          </>
        ) : (
          <>
            <Metric label="推定消化額" value={yen(row.estSpend)} />
            <Metric label="配信日数" value={row.deliveryDays !== null ? `${row.deliveryDays}日` : "—"} />
            <Metric label="再生数" value={int(row.views)} />
          </>
        )}
      </div>
      {row.origin === "market" ? <p className="text-[11px] text-ink-4 -mt-2">※ 推定値</p> : null}
    </Link>
  );
}

export function GalleryCardSkeleton() {
  return (
    <div className="bg-white border border-line p-4 flex flex-col gap-3.5">
      <div className="flex gap-2">
        <div className="skeleton flex-1 h-[193px]" />
        <div className="skeleton flex-1 h-[260px]" />
      </div>
      <div className="skeleton h-5 w-40" />
      <div className="skeleton h-6 w-full" />
      <div className="skeleton h-10 w-full" />
    </div>
  );
}
