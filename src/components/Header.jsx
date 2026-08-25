import { useState } from 'react'

export default function Header({
  onClassify,
  isModelLoading,
  isClassifying,
  onExportCsv,
  onOpenTrain,
  activeSourceLabel,
  theme,
  onToggleTheme,
  hasData,
}) {
  const [text, setText] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    const trimmed = text.trim()
    if (!trimmed) return
    onClassify(trimmed)
    setText('')
  }

  return (
    <header className="border-b border-slate-200 bg-white px-4 py-3 sm:px-6 dark:border-indigo-950 dark:bg-[#0f0c29]">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-base font-semibold text-slate-800 dark:text-indigo-100">
              VietMusic <span className="font-normal text-slate-400 dark:text-indigo-400/60">· Phân loại phản hồi</span>
            </h1>
            <p className="text-xs text-slate-400 dark:text-indigo-400/50">
              K-Means + Text Embedding · Client-side inference
              {activeSourceLabel && <span className="ml-1">· Đang xem: {activeSourceLabel}</span>}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onOpenTrain}
              className="rounded-md border border-violet-600 px-3 py-1.5 text-sm font-medium text-violet-600 transition hover:bg-violet-50 dark:border-violet-400 dark:text-violet-300 dark:hover:bg-violet-500/10"
            >
              Train từ CSV
            </button>
            <button
              type="button"
              onClick={onExportCsv}
              disabled={!hasData}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-indigo-800 dark:text-indigo-300 dark:hover:bg-indigo-500/10"
            >
              Xuất CSV
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Đổi giao diện sáng/tối"
              className="rounded-md border border-slate-300 px-2.5 py-1.5 text-sm transition hover:bg-slate-50 dark:border-indigo-800 dark:hover:bg-indigo-500/10"
            >
              {theme === 'dark' ? '☀' : '☾'}
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={
              isModelLoading
                ? 'Đang tải mô hình embedding...'
                : hasData
                  ? "Nhập feedback mới, VD: 'load lâu quá'"
                  : 'Train dữ liệu trước khi phân loại'
            }
            disabled={isModelLoading || !hasData}
            className="min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 disabled:bg-slate-50 disabled:text-slate-400 dark:border-indigo-800 dark:bg-[#161233] dark:text-indigo-100 dark:placeholder:text-indigo-400/40 dark:focus:border-violet-400 dark:disabled:bg-[#12102a] dark:disabled:text-indigo-500/40"
          />
          <button
            type="submit"
            disabled={isModelLoading || isClassifying || !text.trim() || !hasData}
            className="shrink-0 rounded-md bg-violet-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:bg-slate-300 dark:disabled:bg-indigo-900 dark:disabled:text-indigo-500/50"
          >
            {isClassifying ? 'Đang phân loại...' : 'Phân loại nhanh'}
          </button>
        </form>

        {hasData && (
          <p className="-mt-1 text-[11px] text-slate-400 dark:text-indigo-400/40">
            Feedback ngắn gọn có thể bị xếp vào "Khác" nếu văn phong khác dataset gốc
          </p>
        )}
      </div>
    </header>
  )
}
