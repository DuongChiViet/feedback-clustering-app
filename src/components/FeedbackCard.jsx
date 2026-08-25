export default function FeedbackCard({ item }) {
  return (
    <div
      className={`rounded-md border p-3 text-sm ${
        item.isNew
          ? 'border-amber-400 bg-amber-50 dark:border-amber-400/60 dark:bg-amber-400/10'
          : 'border-slate-200 bg-white dark:border-indigo-900/60 dark:bg-[#1a1640]'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="leading-snug text-slate-700 dark:text-indigo-100">{item.text}</p>
        {item.isNew && (
          <span className="shrink-0 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-semibold text-amber-900 dark:bg-amber-400/80 dark:text-amber-950">
            Mới thêm
          </span>
        )}
      </div>
      <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400 dark:text-indigo-400/50">
        <span>#{item.id}</span>
        {typeof item.score === 'number' && (
          <span title="Độ tương đồng cosine với centroid">
            sim: {item.score.toFixed(2)}
          </span>
        )}
      </div>
    </div>
  )
}
