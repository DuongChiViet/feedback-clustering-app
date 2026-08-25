/**
 * Chuyển danh sách feedback đã phân loại thành CSV và trigger tải file về máy người dùng.
 */
function escapeCsvField(field) {
  const str = String(field ?? '')
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export function exportToCsv(items, filename = 'feedback_phan_loai.csv') {
  const header = ['id', 'text', 'category']
  const sortedItems = [...items].sort((a, b) => a.category.localeCompare(b.category, 'vi'))
  const rows = sortedItems.map((item) => [item.id, item.text, item.category])

  const csvContent = [header, ...rows]
    .map((row) => row.map(escapeCsvField).join(','))
    .join('\n')

  // BOM để Excel đọc đúng tiếng Việt có dấu
  const blob = new Blob(['﻿' + csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
