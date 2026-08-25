/**
 * Tính cosine similarity giữa 2 vector cùng chiều dài.
 */
export function cosineSimilarity(a, b) {
  let dot = 0
  let normA = 0
  let normB = 0
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    normA += a[i] * a[i]
    normB += b[i] * b[i]
  }
  if (normA === 0 || normB === 0) return 0
  return dot / (Math.sqrt(normA) * Math.sqrt(normB))
}

/**
 * So sánh 1 vector với tất cả centroid, trả về { category, score } của centroid gần nhất
 * và toàn bộ điểm số cho từng nhãn.
 */
export function findClosestCentroid(vector, centroids) {
  let bestCategory = null
  let bestScore = -Infinity
  const scores = {}

  for (const [category, centroidVec] of Object.entries(centroids)) {
    const score = cosineSimilarity(vector, centroidVec)
    scores[category] = score
    if (score > bestScore) {
      bestScore = score
      bestCategory = category
    }
  }

  return { category: bestCategory, score: bestScore, scores }
}
