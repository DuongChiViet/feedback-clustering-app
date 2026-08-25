import { pipeline, env } from '@xenova/transformers'

// Luôn tải model từ CDN (không cần bundle model theo app), cache lại trong IndexedDB của trình duyệt.
env.allowLocalModels = false

const MODEL_NAME = 'Xenova/paraphrase-multilingual-MiniLM-L12-v2'

let embedderPromise = null

/**
 * Singleton loader: model chỉ được tải 1 lần cho toàn bộ session.
 */
function getEmbedder() {
  if (!embedderPromise) {
    embedderPromise = pipeline('feature-extraction', MODEL_NAME)
  }
  return embedderPromise
}

/**
 * Chuyển 1 đoạn text thành vector embedding (mean pooling + normalize),
 * cùng cấu hình với script xử lý offline để đảm bảo cùng không gian vector.
 */
export async function embedText(text) {
  const embedder = await getEmbedder()
  const output = await embedder(text, { pooling: 'mean', normalize: true })
  return Array.from(output.data)
}

export { MODEL_NAME }
