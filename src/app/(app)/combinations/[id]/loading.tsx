/** 事例詳細を読み込んでいる間の表示。 */
export default function DetailLoading() {
  return (
    <div className="px-4 lg:px-8 pt-7 pb-12 flex flex-col gap-6" role="status" aria-label="読み込み中">
      <div className="skeleton h-5 w-56" />
      <div className="skeleton h-6 w-72" />
      <div className="skeleton h-9 w-2/3" />
      <div className="grid gap-3 grid-cols-2 md:grid-cols-4 xl:grid-cols-7">
        {Array.from({ length: 7 }, (_, i) => <div key={i} className="skeleton h-20" />)}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="skeleton h-96" />
        <div className="skeleton h-96" />
      </div>
    </div>
  );
}
