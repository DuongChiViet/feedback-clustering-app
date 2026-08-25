# Phân loại phản hồi người dùng — K-Means + Text Embedding (PoC)

Ứng dụng Proof of Concept phân loại feedback người dùng tiếng Việt vào 3 nhóm
(**Giao diện**, **Hiệu năng**, **Lỗi hệ thống**) bằng
Text Embedding + K-Means. Không dùng backend — toàn bộ xử lý (kể cả train
K-Means trên file CSV người dùng upload) chạy ngay trên trình duyệt.

## Cấu trúc thư mục

```
src/
  components/             UI components (Header, KanbanBoard, TrainModal, ...)
  hooks/                  useClassifier, useTrainingHistory
  utils/                  embedder, similarity, csvParser, csvExport, kmeansTrain
  workers/                Web Worker chạy train K-Means không chặn UI
```

## Cài đặt

```bash
npm install
```

## Chạy dự án

```bash
# Chạy dev server
npm run dev

# Build static để deploy (Vercel, Netlify, ...)
npm run build
```

Build ra thư mục `dist/` — deploy tĩnh trực tiếp, không cần server riêng.

## Tính năng

- **Kanban Board 4 cột**: Giao diện, Hiệu năng, Lỗi hệ thống, Khác.
- **Phân loại nhanh**: nhập 1 câu feedback mới, hệ thống embed câu đó ngay trên
  trình duyệt và so sánh cosine similarity với centroid của từng nhóm. Nếu điểm
  tương đồng cao nhất dưới ngưỡng, feedback được xếp vào "Khác".
- **Train từ CSV**: upload file CSV của riêng bạn (cột `id`, `feedback`/`text`),
  ứng dụng thực sự chạy Embedding + K-Means (k = 3) trên toàn bộ dữ liệu ngay
  trên trình duyệt, có progress bar theo từng dòng.
- **Xuất CSV**: tải về dữ liệu đang hiển thị trên Kanban board.

## Model embedding

Dùng [`@xenova/transformers`](https://github.com/xenova/transformers.js) với
model `Xenova/paraphrase-multilingual-MiniLM-L12-v2` — chạy hoàn toàn trong
trình duyệt (WASM/ONNX Runtime Web), không gọi API bên ngoài sau lần tải model
đầu tiên (model được cache trong trình duyệt).
