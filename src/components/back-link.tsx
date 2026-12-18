"use client";
// 「戻る」リンク: 直前にアプリ内の戻り先（ギャラリーなど）を見ていたらブラウザの「戻る」を使う。
// 戻るだとNext.jsのクライアントキャッシュから即座に復元され、サーバーで一覧を作り直さずに済む（スクロール位置も戻る）。
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, type ReactNode } from "react";

let current: string | null = null;
let previous: string | null = null;

/** アプリ内の直前のURL（パス名だけ）を覚えておく。layoutに1つだけ置く。 */
export function NavigationTracker(): null {
  const pathname = usePathname();
  const search = useSearchParams();
  useEffect(() => {
    const url = `${pathname}?${search.toString()}`;
    if (url === current) return;
    previous = current;
    current = url;
  }, [pathname, search]);
  return null;
}

interface BackLinkProps {
  href: string;
  /** 直前のページのパス名がこれなら history.back() する。 */
  backIfFrom: string;
  className?: string;
  children: ReactNode;
}

export function BackLink({ href, backIfFrom, className, children }: BackLinkProps) {
  const router = useRouter();
  return (
    <Link
      href={href}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        if (previous && previous.split("?")[0] === backIfFrom) {
          e.preventDefault();
          router.back();
        }
      }}
    >
      {children}
    </Link>
  );
}
