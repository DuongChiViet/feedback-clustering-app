import { useCallback, useEffect, useRef, useState } from 'react'
import { embedText } from '../utils/embedder'
import { findClosestCentroid } from '../utils/similarity'

// Threshold cố định, thấp, để ưu tiên không chặn nhầm feedback thật. Model embedding nhẹ
// (MiniLM) cho similarity "nền" khá cao và chồng lấn nhiều giữa câu thật (đặc biệt câu ngắn,
// khác văn phong dataset gốc) và câu vô nghĩa/spam — không có threshold nào (kể cả tính động
// theo từng dataset) tách hoàn hảo 2 nhóm này. Một số thử nghiệm với threshold tự tính theo
// percentile của từng dataset vẫn chặn nhầm câu thật ngắn gọn, nên chọn số cố định thấp, dễ
// dự đoán, chấp nhận một số câu vô nghĩa ngắn có thể lọt vào cụm chính.
const SIMILARITY_THRESHOLD = 0.3
export const OTHER_CATEGORY = 'Khác'

/**
 * Hook quản lý việc load model embedding (1 lần) và phân loại feedback mới bằng cosine
 * similarity so với bộ centroid hiện hành (kết quả train từ CSV).
 */
export function useClassifier(centroids) {
  const [isModelLoading, setIsModelLoading] = useState(true)
  const [modelError, setModelError] = useState(null)
  const centroidsRef = useRef(centroids)
  centroidsRef.current = centroids

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        // Warm up: tải model ngay khi app mở để lần phân loại đầu tiên không bị chờ lâu.
        await embedText('khởi tạo mô hình')
        if (!cancelled) setIsModelLoading(false)
      } catch (err) {
        if (!cancelled) {
          setModelError(err)
          setIsModelLoading(false)
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const classify = useCallback(async (text) => {
    const vector = await embedText(text)
    const { category, score, scores } = findClosestCentroid(vector, centroidsRef.current)

    if (score < SIMILARITY_THRESHOLD) {
      return { category: OTHER_CATEGORY, score, scores }
    }
    return { category, score, scores }
  }, [])

  return { classify, isModelLoading, modelError }
}
