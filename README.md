# khoa-hoc-ngan-han

Landing page khóa học + trang quản trị, viết bằng **Next.js 16** (frontend + backend) kết nối **SQL Server**.

## Chạy dự án

```bash
npm install
npm run db:init   # chỉ cần chạy 1 lần: thêm cột/setting còn thiếu (an toàn, chạy lại được)
npm run dev       # http://localhost:3000
```

- Trang chủ: `http://localhost:3000/`
- Trang admin: `http://localhost:3000/admin` (mật khẩu = `ADMIN_PASSWORD` trong `.env.local`)

## Cấu hình `.env.local`

```
DB_SERVER=...
DB_PORT=1433
DB_USER=...
DB_PASSWORD=...
DB_NAME=...
ADMIN_PASSWORD=...   # đổi mật khẩu này trước khi đưa lên mạng
```

## Cấu trúc

| Đường dẫn | Vai trò |
|---|---|
| `templates/index.html` | Khung trang (header, footer, script); `<!--@@MAIN@@-->` được ghép các mục theo thứ tự trong bảng `page_sections` |
| `lib/sections.js`, `lib/render-sections.js`, `lib/section-defaults.mjs` | Bố cục & nội dung mục Giới thiệu, Kết quả/Đánh giá (lưu JSON trong `page_sections`) |
| `lib/uploads.js`, `app/media/[id]` | Ảnh tải lên từ admin (bảng `uploads`) |
| `app/route.js` | Render trang chủ: chèn mục Khóa học, Bảng giá, ô chọn khóa từ CSDL |
| `app/admin/` | Giao diện quản trị (tab **Đăng ký**, **Trang chủ**, **Mục Khóa Học**, **Danh mục**, **Bảng Giá**) |
| `app/api/register` | API công khai nhận form “Điền thông tin đăng ký học” → bảng `registrations` |
| `app/api/admin/*` | API: đăng nhập, CRUD khóa học, cập nhật setting, quản lý đăng ký (+ xuất CSV) |
| `app/khoa-hoc/[code]` | Trang chi tiết khóa học |
| `app/lo-trinh`, `templates/lo-trinh.html` | Trang lộ trình các khoá học AI (`/lo-trinh`, chi tiết từng khoá `/lo-trinh#AI-04-04`); trang tĩnh, dữ liệu khoá nằm trong khối `<script>` cuối tệp |
| `lib/db.js`, `lib/content.js` | Kết nối & truy vấn SQL Server (`courses`, `site_settings`) |
| `lib/categories.js` | Danh mục khóa học (bảng `course_categories`) |
| `lib/render.js` | Sinh HTML các mục động (giữ nguyên class Tailwind gốc) |
| `public/` | Logo, `email-template-preview.html` |
| `apps-script/google-apps-script.js` | Mã Google Apps Script (dán vào Google Sheets, không chạy trong Next.js) |
"# khoa-hoc-online" 
