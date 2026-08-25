# Feedback Clustering App

Ứng dụng phân loại phản hồi khách hàng vào 3 nhóm vấn đề — **Giao diện**,
**Hiệu năng**, **Lỗi hệ thống** — bằng text embedding và K-Means. Không có
backend, mọi thứ chạy trên trình duyệt của người dùng, kể cả bước train mô
hình.

## Ý tưởng chung

Máy tính không hiểu được "câu này đang than phiền về cái gì" theo nghĩa
ngôn ngữ, nhưng có thể so sánh được các câu với nhau nếu chuyển chúng thành
vector số (embedding) — 2 câu càng gần nghĩa nhau thì vector càng gần nhau
trong không gian đó.

Từ đó bài toán phân loại feedback trở thành bài toán hình học: embed hết
feedback, gom các điểm gần nhau lại (K-Means), rồi đặt tên cho từng cụm dựa
vào việc nó gần với mô tả nào nhất trong 3 mô tả mẫu (Giao diện / Hiệu năng
/ Lỗi hệ thống). Sau khi có "tâm" của mỗi nhóm rồi, feedback mới chỉ cần so
sánh với 3 cái tâm đó là biết nên xếp vào đâu, không cần train lại từ đầu.

## Pipeline

**Train từ file CSV** (khi upload dữ liệu feedback gốc):

1. Đọc file CSV, lấy ra cột chứa nội dung feedback (chấp nhận vài tên cột
   phổ biến như `text`, `feedback`, `content`...).
2. Embed từng dòng bằng model đa ngôn ngữ
   `paraphrase-multilingual-MiniLM-L12-v2`.
3. Chạy K-Means với k = 3 trên toàn bộ vector, được 3 cụm chưa có tên.
4. Đặt tên cho từng cụm: so tâm cụm với vector của 3 câu mô tả mẫu, cụm nào
   gần câu mô tả nào nhất thì nhận tên đó.
5. Trả kết quả (feedback đã gán nhãn + tâm của từng nhóm) ra để hiển thị
   lên Kanban board.

Việc embed hàng trăm dòng liên tiếp khá tốn thời gian và chiếm trọn CPU, nếu
làm ngay trên thread chính thì cả trang sẽ bị đơ trong lúc train. Nên bước
2–4 được đẩy hết vào một Web Worker, chạy song song và chỉ báo tiến trình về
để cập nhật progress bar.

**Phân loại nhanh 1 câu feedback mới** (sau khi đã có kết quả train):

1. Embed câu vừa nhập.
2. So cosine similarity với tâm của 3 nhóm, chọn nhóm gần nhất.
3. Nếu điểm gần nhất vẫn quá thấp — tức câu này không thực sự giống nhóm
   nào trong dữ liệu đã train — thì xếp vào nhóm **Khác** thay vì gán ép.

```
CSV upload ─▶ đọc file ─▶ embed (Worker) ─▶ K-Means k=3 ─▶ đặt tên cụm ─▶ Kanban board
                                                                 │
Feedback mới ─▶ embed ─▶ so cosine similarity với tâm nhóm ─────┘
```

## Cấu trúc thư mục

```
src/
├── components/
│   ├── Header.jsx          Ô nhập feedback nhanh, nút train/xuất CSV, đổi theme
│   ├── KanbanBoard.jsx     Bố cục 4 cột theo danh mục
│   ├── KanbanColumn.jsx    Một cột: tiêu đề, màu, danh sách feedback
│   ├── FeedbackCard.jsx    Một thẻ feedback
│   └── TrainModal.jsx      Popup upload CSV, hiển thị tiến trình train
├── hooks/
│   ├── useClassifier.js    Load model, phân loại 1 câu feedback mới
│   └── useTheme.js         Light/dark mode
├── utils/
│   ├── csvParser.js        Đọc CSV, chuẩn hóa thành { id, text }
│   ├── csvExport.js        Xuất dữ liệu đang hiển thị ra CSV
│   ├── embedder.js         Load model, chuyển text thành vector
│   ├── kmeansTrain.js      Cầu nối giữa UI và Web Worker train
│   └── similarity.js       Cosine similarity, tìm tâm cụm gần nhất
├── workers/
│   └── trainWorker.js      Embed + K-Means + đặt tên cụm, chạy trong thread riêng
└── App.jsx                 Ghép state: dữ liệu đã train, feedback mới, đóng/mở modal
```

## Cài đặt và chạy

```bash
npm install

npm run dev      # dev server
npm run build    # build tĩnh, xuất ra dist/
```

`dist/` là một trang tĩnh thuần túy, deploy lên Vercel/Netlify/GitHub Pages
đều được, không cần backend đi kèm.

## Tính năng

- **Kanban board 4 cột**: Giao diện, Hiệu năng, Lỗi hệ thống, Khác.
- **Train từ CSV**: upload dữ liệu feedback thật, ứng dụng tự embed và phân
  cụm ngay trên trình duyệt, có progress bar theo từng dòng.
- **Phân loại nhanh**: gõ thử một câu bất kỳ để xem nó rơi vào nhóm nào.
- **Xuất CSV**: tải dữ liệu đang hiển thị, đã sắp theo danh mục.
- **Light/Dark mode**.

## Model embedding

Dùng [`@xenova/transformers`](https://github.com/xenova/transformers.js)
với model `Xenova/paraphrase-multilingual-MiniLM-L12-v2`, chạy bằng
WASM/ONNX Runtime Web trong trình duyệt. Model tải về và cache lại ở lần
đầu tiên, những lần sau dùng lại luôn, không gọi ra ngoài.
