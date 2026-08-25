import KanbanColumn from './KanbanColumn'
import { OTHER_CATEGORY } from '../hooks/useClassifier'

const COLUMN_ORDER = [
  'Giao diện',
  'Hiệu năng',
  'Lỗi hệ thống',
  OTHER_CATEGORY,
]

export default function KanbanBoard({ items }) {
  const grouped = COLUMN_ORDER.map((category) => ({
    category,
    items: items.filter((item) => item.category === category),
  }))

  return (
    <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 p-4 sm:grid-cols-2 lg:grid-cols-4">
      {grouped.map(({ category, items: columnItems }) => (
        <KanbanColumn key={category} title={category} items={columnItems} />
      ))}
    </div>
  )
}
