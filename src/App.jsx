import { useMemo, useState } from 'react'
import Header from './components/Header'
import KanbanBoard from './components/KanbanBoard'
import TrainModal from './components/TrainModal'
import { useClassifier } from './hooks/useClassifier'
import { useTheme } from './hooks/useTheme'
import { exportToCsv } from './utils/csvExport'

const EMPTY_DATASET = { centroids: {}, items: [] }

function App() {
  const { theme, toggleTheme } = useTheme()
  const [trainedResult, setTrainedResult] = useState(null) // null = chưa train dữ liệu nào
  const [newItems, setNewItems] = useState([])
  const [isClassifying, setIsClassifying] = useState(false)
  const [isTrainOpen, setIsTrainOpen] = useState(false)

  const activeDataset = trainedResult ?? EMPTY_DATASET
  const hasData = activeDataset.items.length > 0

  const { classify, isModelLoading, modelError } = useClassifier(activeDataset.centroids)

  const baseItems = useMemo(
    () => activeDataset.items.map((item) => ({ ...item, isNew: false })),
    [activeDataset],
  )

  const nextId = useMemo(
    () => Math.max(...baseItems.map((it) => it.id), 0) + 1 + newItems.length,
    [baseItems, newItems.length],
  )

  const allItems = useMemo(() => [...baseItems, ...newItems], [baseItems, newItems])

  const handleClassify = async (text) => {
    setIsClassifying(true)
    try {
      const { category, score } = await classify(text)
      const item = {
        id: nextId,
        text,
        category,
        score,
        isNew: true,
      }
      setNewItems((prev) => [...prev, item])
    } catch (err) {
      console.error('Lỗi khi phân loại feedback:', err)
      alert('Không thể phân loại feedback này, vui lòng thử lại.')
    } finally {
      setIsClassifying(false)
    }
  }

  const handleExportCsv = () => {
    exportToCsv(allItems)
  }

  const handleTrained = (result) => {
    setTrainedResult(result)
    setNewItems([])
    setIsTrainOpen(false)
  }

  return (
    <div className="flex h-screen min-h-0 flex-col bg-slate-50 dark:bg-[#0b0a1a]">
      <Header
        onClassify={handleClassify}
        isModelLoading={isModelLoading}
        isClassifying={isClassifying}
        onExportCsv={handleExportCsv}
        onOpenTrain={() => setIsTrainOpen(true)}
        activeSourceLabel={trainedResult ? trainedResult.fileName : null}
        theme={theme}
        onToggleTheme={toggleTheme}
        hasData={hasData}
      />

      {modelError && (
        <div className="mx-4 mt-3 rounded-md border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          Không thể tải mô hình embedding: {modelError.message}
        </div>
      )}

      {isModelLoading && !modelError && (
        <div className="mx-4 mt-3 rounded-md border border-violet-200 bg-violet-50 px-4 py-2 text-sm text-violet-600 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-300">
          Đang tải mô hình embedding lần đầu (có thể mất vài giây)...
        </div>
      )}

      {trainedResult && (
        <div className="mx-4 mt-3 flex items-center justify-between rounded-md border border-slate-200 bg-white px-4 py-2 text-sm text-slate-500 dark:border-indigo-900/60 dark:bg-[#141130] dark:text-indigo-300">
          <span>
            Đang xem kết quả train từ <strong>{trainedResult.fileName}</strong>
          </span>
          <button
            onClick={() => {
              setTrainedResult(null)
              setNewItems([])
            }}
            className="text-xs font-medium text-violet-600 hover:underline dark:text-violet-300"
          >
            Đóng
          </button>
        </div>
      )}

      {hasData ? (
        <KanbanBoard items={allItems} />
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 text-center">
          <h2 className="text-lg font-semibold text-slate-700 dark:text-indigo-100">
            Chưa có dữ liệu nào được phân loại
          </h2>
          <p className="max-w-sm text-sm text-slate-400 dark:text-indigo-400/60">
            Upload file CSV feedback để chạy Embedding + K-Means ngay trên trình duyệt và bắt
            đầu phân loại.
          </p>
          <button
            onClick={() => setIsTrainOpen(true)}
            className="mt-2 rounded-md bg-violet-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-violet-700"
          >
            Train từ CSV
          </button>
        </div>
      )}

      {isTrainOpen && (
        <TrainModal onClose={() => setIsTrainOpen(false)} onTrained={handleTrained} />
      )}
    </div>
  )
}

export default App
