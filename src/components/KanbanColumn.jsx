import FeedbackCard from './FeedbackCard'

const THEME = {
  'Giao diện': {
    header: 'bg-violet-100 text-violet-800 border-violet-200 dark:bg-violet-500/10 dark:text-violet-300 dark:border-violet-500/30',
    dot: 'bg-violet-500 dark:bg-violet-400',
  },
  'Hiệu năng': {
    header: 'bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-500/10 dark:text-sky-300 dark:border-sky-500/30',
    dot: 'bg-sky-500 dark:bg-sky-400',
  },
  'Lỗi hệ thống': {
    header: 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/30',
    dot: 'bg-rose-500 dark:bg-rose-400',
  },
  'Khác': {
    header: 'bg-slate-200 text-slate-600 border-slate-300 dark:bg-indigo-500/10 dark:text-indigo-300 dark:border-indigo-500/30',
    dot: 'bg-slate-400 dark:bg-indigo-400',
  },
}

export default function KanbanColumn({ title, items }) {
  const theme = THEME[title] ?? THEME['Khác']

  return (
    <div className="flex h-full min-h-0 min-w-[260px] flex-1 flex-col rounded-md bg-slate-100/70 dark:bg-[#141130]">
      <div className={`flex items-center justify-between rounded-t-md border-b px-4 py-3 ${theme.header}`}>
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${theme.dot}`} />
          <h2 className="text-sm font-semibold">{title}</h2>
        </div>
        <span className="rounded-full bg-white/70 px-2 py-0.5 text-xs font-medium dark:bg-white/10">
          {items.length}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-3">
        {items.length === 0 && (
          <p className="mt-6 text-center text-xs text-slate-400 dark:text-indigo-400/40">
            Chưa có feedback nào
          </p>
        )}
        {items.map((item) => (
          <FeedbackCard key={item.id} item={item} />
        ))}
      </div>
    </div>
  )
}
