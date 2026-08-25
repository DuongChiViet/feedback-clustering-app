import TrainWorker from '../workers/trainWorker.js?worker'

/**
 * Chạy toàn bộ pipeline train (embedding + K-Means + gán nhãn) trong Web Worker,
 * để không chặn main thread / UI khi xử lý dataset lớn (hàng trăm - hàng nghìn dòng).
 *
 * @param {{id:number,text:string}[]} items
 * @param {(info:{done:number,total:number,stage:string})=>void} onProgress
 */
export function trainOnItems(items, onProgress) {
  return new Promise((resolve, reject) => {
    const worker = new TrainWorker()

    worker.onmessage = (event) => {
      const { type } = event.data
      if (type === 'progress') {
        onProgress?.(event.data.progress)
      } else if (type === 'done') {
        worker.terminate()
        resolve(event.data.result)
      } else if (type === 'error') {
        worker.terminate()
        reject(new Error(event.data.message))
      }
    }

    worker.onerror = (err) => {
      worker.terminate()
      reject(err)
    }

    worker.postMessage({ items })
  })
}
