# Blindfold Catch 3D — Bản Web Tĩnh cho GitHub Pages

Gói này đã được chuyển đổi sang **web tĩnh thuần (HTML/CSS/JS)** để chạy trực tiếp trên **GitHub Pages** mà không cần máy chủ Node.js.

## Cách đưa lên GitHub Pages
1. Giải nén file ZIP này ra một thư mục trên máy (đảm bảo thấy trực tiếp `index.html`, `app.js`, `models.js`, `audio.js`, `style.css` ngay bên trong thư mục).
2. Tạo một repository mới trên **GitHub** (ví dụ `blindfold-catch-3d`).
3. Upload toàn bộ các file bên trong thư mục vừa giải nén lên nhánh `main` của repository (không nén thành `.zip` khi upload).
4. Vào **Settings → Pages** của repository trên GitHub:
   - Ở mục **Build and deployment → Source**, chọn **Deploy from a branch**.
   - Ở mục **Branch**, chọn **`main`** và thư mục **`/ (root)`**, rồi bấm **Save**.
5. Chờ khoảng 1–2 phút, truy cập địa chỉ `https://<tên-tài-khoản>.github.io/<tên-repo>/` để sử dụng.

## Lưu ý ở bản GitHub Pages
- Danh sách tên, lớp đã lưu và lịch sử lượt bắt được lưu trực tiếp trên trình duyệt (`localStorage`) của từng máy.
- Vì chạy tĩnh trên GitHub Pages nên không có đồng bộ điều khiển từ xa qua mạng LAN giữa nhiều thiết bị như bản Node.js (`server.js`).
