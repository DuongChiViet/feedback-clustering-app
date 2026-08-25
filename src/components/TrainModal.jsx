import { useRef, useState } from 'react'
import { parseCsvFile } from '../utils/csvParser'
import { trainOnItems } from '../utils/kmeansTrain'

const STAGE_LABELS = {
  embedding: 'Đang tạo embedding cho từng feedback',
  clustering: 'Đang chạy K-Means (k = 3)',
  labeling: 'Đang gán nhãn cụm theo ngữ nghĩa',
}

export default function TrainModal({ onClose, onTrained }) {
  const fileInputRef = useRef(null)
  const [fileName, setFileName] = useState(null)
  const [status, setStatus] = useState('idle') // idle | parsing | training | done | error
  const [progress, setProgress] = useState({ done: 0, total: 0, stage: '' })
  const [error, setError] = useState(null)
  const [itemCount, setItemCount] = useState(0)

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setFileName(file.name)
    setError(null)
    setStatus('parsing')

    try {
      const items = await parseCsvFile(file)
      setItemCount(items.length)
      setStatus('training')

      const result = await trainOnItems(items, (info) => setProgress(info))

      setStatus('done')
      onTrained({
        fileName: file.name,
        itemCount: items.length,
        timestamp: Date.now(),
        centroids: result.centroids,
        items: result.items,
      })
    } catch (err) {
      console.error('Lỗi khi train:', err)
      setError(err.message ?? 'Có lỗi xảy ra khi xử lý file.')
      setStatus('error')
    }
  }

  const isBusy = status === 'parsing' || status === 'training'
  const percent =
    progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 dark:bg-black/70">
      <div className="w-full max-w-md rounded-md border border-slate-200 bg-white p-6 dark:border-indigo-900/60 dark:bg-[#161233]">
        <div className="flex items-start justify-between">
          <h3 className="text-base font-bold text-slate-800 dark:text-indigo-100">
            Train từ file CSV
          </h3>
          {!isBusy && (
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 dark:text-indigo-400 dark:hover:text-indigo-200"
              aria-label="Đóng"
            >
              ✕
            </button>
          )}
        </div>
        <p className="mt-1 text-xs text-slate-400 dark:text-indigo-400/60">
          Upload file CSV (cột <code className="rounded bg-slate-100 px-1 dark:bg-white/10">id</code>,{' '}
          <code className="rounded bg-slate-100 px-1 dark:bg-white/10">feedback</code>) để chạy
          Embedding + K-Means thật ngay trên trình duyệt.
        </p>

        {status === 'idle' && (
          <div className="mt-4">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-violet-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-violet-700 dark:text-indigo-300 dark:file:bg-violet-600 dark:hover:file:bg-violet-500"
            />
          </div>
        )}

        {status === 'parsing' && (
          <div className="mt-4 text-sm text-slate-500 dark:text-indigo-300">
            Đang đọc file <span className="font-medium">{fileName}</span> ...
          </div>
        )}

        {status === 'training' && (
          <div className="mt-4">
            <div className="mb-1 flex items-center justify-between text-xs text-slate-500 dark:text-indigo-300">
              <span>{STAGE_LABELS[progress.stage] ?? 'Đang xử lý'}</span>
              {progress.stage === 'embedding' && (
                <span>
                  {progress.done}/{progress.total}
                </span>
              )}
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
              <div
                className="h-full rounded-full bg-violet-500 transition-all duration-150 dark:bg-violet-500"
                style={{ width: `${percent}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-slate-400 dark:text-indigo-400/50">
              {itemCount} feedback · quá trình chạy thật trên trình duyệt, có thể mất vài phút.
            </p>
          </div>
        )}

        {status === 'error' && (
          <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
            {error}
          </div>
        )}

        {status === 'error' && (
          <button
            onClick={() => {
              setStatus('idle')
              setError(null)
              if (fileInputRef.current) fileInputRef.current.value = ''
            }}
            className="mt-4 rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-indigo-800 dark:text-indigo-200 dark:hover:bg-white/5"
          >
            Thử lại
          </button>
        )}
      </div>
    </div>
  )
}
