import { pipeline, env } from '@xenova/transformers'
import { kmeans } from 'ml-kmeans'

// Chạy toàn bộ pipeline train (embedding + K-Means) trong Web Worker riêng, tách khỏi main
// thread. @xenova/transformers dùng WASM đồng bộ cho mỗi lần inference nên dù gọi bằng await,
// nó vẫn chiếm trọn thread đang chạy trong lúc tính toán — nếu chạy trên main thread, hàng trăm
// lượt embed liên tiếp (train từ CSV lớn) sẽ làm UI bị "đứng hình", trình duyệt báo trang không
// phản hồi. Worker có thread JS riêng nên UI (progress bar, toàn bộ app) luôn mượt trong lúc train.

env.allowLocalModels = false
const MODEL_NAME = 'Xenova/paraphrase-multilingual-MiniLM-L12-v2'
const K = 3

const CATEGORY_ANCHORS = {
  'Giao diện': 'giao diện, màu sắc, bố cục, font chữ, thiết kế hiển thị xấu hoặc đẹp',
  'Hiệu năng': 'tốc độ chậm, load lâu, giật lag, đơ máy, tốn pin, hiệu năng kém',
  'Lỗi hệ thống': 'lỗi chức năng, không hoạt động, bị crash, sai kết quả, không đăng nhập được',
}

let embedderPromise = null
function getEmbedder() {
  if (!embedderPromise) {
    embedderPromise = pipeline('feature-extraction', MODEL_NAME)
  }
  return embedderPromise
}

async function embed(text) {
  const embedder = await getEmbedder()
  const output = await embedder(text, { pooling: 'mean', normalize: true })
  return Array.from(output.data)
}

function cosineSimilarity(a, b) {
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

async function trainOnItems(items, onProgress) {
  const total = items.length

  onProgress({ done: 0, total, stage: 'embedding' })
  const vectors = []
  for (let i = 0; i < items.length; i++) {
    vectors.push(await embed(items[i].text))
    onProgress({ done: i + 1, total, stage: 'embedding' })
  }

  onProgress({ done: 0, total: 1, stage: 'clustering' })
  const result = kmeans(vectors, K, { seed: 42 })
  const rawCentroids = result.centroids
  onProgress({ done: 1, total: 1, stage: 'clustering' })

  onProgress({ done: 0, total: 1, stage: 'labeling' })
  const anchorEntries = Object.entries(CATEGORY_ANCHORS)
  const anchorVectors = []
  for (const [, anchorText] of anchorEntries) {
    anchorVectors.push(await embed(anchorText))
  }

  // Ghép mỗi centroid với 1 nhãn duy nhất bằng thuật toán tham lam theo điểm similarity cao nhất
  // trước, tránh 2 centroid cùng map vào 1 nhãn rồi ghi đè lẫn nhau.
  const pairs = []
  rawCentroids.forEach((centroidVec, centroidIdx) => {
    anchorVectors.forEach((anchorVec, labelIdx) => {
      pairs.push({ centroidIdx, labelIdx, score: cosineSimilarity(centroidVec, anchorVec) })
    })
  })
  pairs.sort((a, b) => b.score - a.score)

  const centroidLabels = new Array(rawCentroids.length)
  const usedLabelIdx = new Set()
  const usedCentroidIdx = new Set()
  for (const { centroidIdx, labelIdx } of pairs) {
    if (usedCentroidIdx.has(centroidIdx) || usedLabelIdx.has(labelIdx)) continue
    centroidLabels[centroidIdx] = anchorEntries[labelIdx][0]
    usedCentroidIdx.add(centroidIdx)
    usedLabelIdx.add(labelIdx)
  }

  const centroids = {}
  rawCentroids.forEach((vec, idx) => {
    centroids[centroidLabels[idx]] = vec
  })

  const resultItems = items.map((item, idx) => ({
    id: item.id,
    text: item.text,
    category: centroidLabels[result.clusters[idx]],
  }))

  onProgress({ done: 1, total: 1, stage: 'labeling' })

  return { centroids, items: resultItems }
}

self.onmessage = async (event) => {
  const { items } = event.data
  try {
    const result = await trainOnItems(items, (progress) => {
      self.postMessage({ type: 'progress', progress })
    })
    self.postMessage({ type: 'done', result })
  } catch (err) {
    self.postMessage({ type: 'error', message: err?.message ?? String(err) })
  }
}
