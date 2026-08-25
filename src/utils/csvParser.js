import Papa from 'papaparse'

/**
 * Parse file CSV upload thành mảng { id, text }.
 * Chấp nhận cột id tùy chọn (tự sinh nếu thiếu) và cột text bắt buộc,
 * chấp nhận các tên cột phổ biến: text, feedback, content, comment, review.
 */
const TEXT_COLUMN_CANDIDATES = ['text', 'feedback', 'content', 'comment', 'review', 'noi_dung']
const ID_COLUMN_CANDIDATES = ['id', 'ID', 'stt']

export function parseCsvFile(file) {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      encoding: 'utf-8',
      complete: (results) => {
        try {
          const fields = results.meta.fields ?? []
          const textField = fields.find((f) =>
            TEXT_COLUMN_CANDIDATES.includes(f.trim().toLowerCase()),
          )
          if (!textField) {
            reject(
              new Error(
                `Không tìm thấy cột nội dung feedback. Các cột hợp lệ: ${TEXT_COLUMN_CANDIDATES.join(', ')}`,
              ),
            )
            return
          }
          const idField = fields.find((f) => ID_COLUMN_CANDIDATES.includes(f.trim().toLowerCase()))

          const items = results.data
            .map((row, idx) => ({
              id: idField ? Number(row[idField]) || idx + 1 : idx + 1,
              text: String(row[textField] ?? '').trim(),
            }))
            .filter((item) => item.text.length > 0)

          if (items.length === 0) {
            reject(new Error('File CSV không có dòng dữ liệu hợp lệ nào.'))
            return
          }
          resolve(items)
        } catch (err) {
          reject(err)
        }
      },
      error: (err) => reject(err),
    })
  })
}
