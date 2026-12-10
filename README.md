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

Khi chạy `next dev` và chưa kết nối SQL Server, các trang công khai có thể đọc bản sao nội dung từ `.local/site-content.json`. Bản sao gồm `source`, `exportedAt` và các danh sách `courses`, `categories`, `settings`, `sections` từ API quản trị. Nội dung chỉ dùng để xem trước. Đăng ký, đăng nhập quản trị và cập nhật dữ liệu vẫn cần cấu hình máy chủ. Thư mục `.local/` được Git bỏ qua.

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
| `app/lo-trinh`, `templates/lo-trinh.html` | Lộ trình và đề cương các khóa AI. Ví dụ chi tiết `/lo-trinh#LHU-AI-0009`. Link cũ như `/lo-trinh#AI-04-04` vẫn mở được khóa tương ứng. |
| `lib/ai-courses.mjs` | Danh mục mã, tên, nhóm và thời lượng khóa AI. Giữ mã đã cấp khi đổi tên, nhóm hoặc thứ tự học. |
| `app/dang-ky/[code]` | Biểu mẫu đăng ký theo mã khóa AI, ví dụ `/dang-ky/LHU-AI-0009`. Khi chưa kết nối SQL Server hoặc khóa chưa mở, trang hiển thị thông tin và liên hệ tư vấn. |
| `lib/db.js`, `lib/content.js` | Kết nối & truy vấn SQL Server (`courses`, `site_settings`) |
| `lib/categories.js` | Danh mục khóa học (bảng `course_categories`) |
| `lib/render.js` | Sinh HTML các mục động (giữ nguyên class Tailwind gốc) |
| `public/` | Logo, `email-template-preview.html` |
| `apps-script/google-apps-script.js` | Mã Google Apps Script (dán vào Google Sheets, không chạy trong Next.js) |

## Mở đăng ký cho các khóa AI

1. Sau khi nhận `.env.local`, trên cơ sở dữ liệu đã có các bảng của ứng dụng, chạy `npm run db:init` để cập nhật lược đồ.
2. Chạy `npm run db:ai` để xem trước danh sách sẽ thêm. Nếu báo trùng mã AI cũ, đối chiếu bản ghi và lịch sử đăng ký trước khi chuyển sang mã mới. Script tự bỏ qua các bản ghi đó.
3. Chạy `npm run db:ai -- --apply` để thêm các mã còn thiếu. Khóa mới ở trạng thái chưa mở. Cấu hình học phí và bật đăng ký từng khóa trong `/admin`.
4. Nếu sử dụng đồng bộ Google Sheets và email theo luồng hiện tại, cập nhật bản triển khai Google Apps Script từ `apps-script/google-apps-script.js` để nhận đúng mã khóa và mã đăng ký từ API.
