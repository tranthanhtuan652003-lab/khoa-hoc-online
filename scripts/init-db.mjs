// Migrate an toàn (chạy lại nhiều lần được): chỉ THÊM cột / setting còn thiếu, không xóa dữ liệu.
// Chạy: npm run db:init
import sql from "mssql";
import { SECTION_LIST, DEFAULT_DATA, DEFAULT_LAYOUT } from "../lib/section-defaults.mjs";

const pool = await new sql.ConnectionPool({
  server: process.env.DB_SERVER,
  port: Number(process.env.DB_PORT || 1433),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  options: { encrypt: false, trustServerCertificate: true },
}).connect();

const newColumns = {
  card_title: "NVARCHAR(255) NULL",
  image_url: "NVARCHAR(500) NULL",
  tag_label: "NVARCHAR(150) NULL",
  tag_icon: "NVARCHAR(100) NULL",
  tag_color: "NVARCHAR(100) NULL",
  badge_icon: "NVARCHAR(150) NULL",
  ai_icon: "NVARCHAR(100) NULL",
  audience: "NVARCHAR(500) NULL",
  // Trang chi tiết
  detail_intro: "NVARCHAR(MAX) NULL",
  detail_outcomes: "NVARCHAR(MAX) NULL",
  detail_requirements: "NVARCHAR(MAX) NULL",
  detail_faq: "NVARCHAR(MAX) NULL",
  instructor_name: "NVARCHAR(150) NULL",
  instructor_title: "NVARCHAR(255) NULL",
  instructor_bio: "NVARCHAR(MAX) NULL",
  instructor_avatar: "NVARCHAR(500) NULL",
  schedule_text: "NVARCHAR(255) NULL",
};

for (const [col, type] of Object.entries(newColumns)) {
  await pool.request().query(
    `IF COL_LENGTH('dbo.courses', '${col}') IS NULL ALTER TABLE dbo.courses ADD ${col} ${type};`
  );
}
console.log("✔ Đã kiểm tra/thêm cột cho bảng courses");

// Giá trị hiển thị lấy từ index.html gốc – chỉ điền vào ô đang trống
const seed = {
  course_1: {
    card_title: "Phân Tích Số Liệu Với Pivot Table & Excel Nâng Cao",
    image_url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80",
    tag_label: "Khóa 01 • Excel Nâng Cao",
    tag_icon: "fa-solid fa-file-excel",
    tag_color: "bg-emerald-500/95",
    badge_icon: "fa-solid fa-wand-magic-sparkles text-amber-300",
    ai_icon: "fa-solid fa-robot",
    audience: "Kế toán, Sales Admin, Quản lý kho",
  },
  course_2: {
    card_title: "Trực Quan Hóa Dữ Liệu Chuyên Nghiệp Với Power BI",
    image_url: "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=800&q=80",
    tag_label: "Khóa 02 • Business Intelligence",
    tag_icon: "fa-solid fa-chart-pie",
    tag_color: "bg-amber-500/95",
    badge_icon: "fa-solid fa-brain text-amber-300",
    ai_icon: "fa-solid fa-brain",
    audience: "Chuyên viên phân tích, Trưởng phòng, CEO",
  },
  course_3: {
    card_title: "Thiết Kế Landing Page Giới Thiệu Sản Phẩm Tối Ưu Chuyển Đổi",
    image_url: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80",
    tag_label: "Khóa 03 • Digital Marketing",
    tag_icon: "fa-solid fa-pager",
    tag_color: "bg-purple-600/95",
    badge_icon: "fa-solid fa-wand-magic-sparkles text-amber-300",
    ai_icon: "fa-solid fa-wand-magic-sparkles",
    audience: "Marketer, Chủ shop, Freelancer, Khởi nghiệp",
  },
  course_4: {
    card_title: "Tổ Chức & Quản Trị Dữ Liệu Doanh Nghiệp Hiệu Quả",
    image_url: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80",
    tag_label: "Khóa 04 • Vận Hành & Quản Trị",
    tag_icon: "fa-solid fa-database",
    tag_color: "bg-blue-600/95",
    badge_icon: "fa-solid fa-network-wired text-cyan-300",
    ai_icon: "fa-solid fa-shield-halved",
    audience: "Chủ doanh nghiệp, COO, Quản lý dự án, IT lead",
  },
};

// Nội dung mẫu cho trang chi tiết (admin chỉnh lại trong /admin)
const commonFaq = [
  "Tôi có cần mang laptop không? | Có. Lớp học 100% thực hành nên bạn cần mang laptop cài sẵn Microsoft Office/trình duyệt Chrome.",
  "Học online có được hỗ trợ như offline không? | Có. Lớp online tương tác trực tiếp qua Zoom, được chia sẻ màn hình và hỏi đáp như học tại phòng Lab.",
  "Sau khóa học có được cấp chứng nhận không? | Có. Học viên hoàn thành khóa học được cấp chứng nhận hoàn thành.",
].join("\n");
const commonReq = "Biết sử dụng máy tính cơ bản\nCó laptop cá nhân để thực hành\nKhông yêu cầu kiến thức lập trình";

const detailSeed = {
  course_1: {
    detail_outcomes:
      "Làm sạch và chuẩn hóa dữ liệu thô nhanh chóng\nThành thạo Pivot Table, Slicer, Calculated Field\nDùng hàm XLOOKUP, SUMIFS và hàm logic nâng cao\nDùng Copilot/ChatGPT viết công thức bằng tiếng Việt\nTự xây dựng báo cáo quản trị tự động cập nhật",
  },
  course_2: {
    detail_outcomes:
      "Kết nối và làm sạch dữ liệu đa nguồn với Power Query\nXây dựng mô hình dữ liệu chuẩn Star Schema\nViết công thức DAX phân tích (YoY, MoM, Running Total)\nThiết kế Dashboard tương tác chuẩn UX\nXuất bản và chia sẻ báo cáo online",
  },
  course_3: {
    detail_outcomes:
      "Nắm cấu trúc Landing Page có tỷ lệ chuyển đổi cao\nViết nội dung bán hàng AIDA/PAS với AI\nTạo hình ảnh minh họa bằng Generative AI\nTối ưu hiển thị trên điện thoại\nTích hợp form thu thập khách hàng và đo lường chuyển đổi",
  },
  course_4: {
    detail_outcomes:
      "Thiết kế kiến trúc lưu trữ dữ liệu cho phòng ban/doanh nghiệp\nXây dựng quy tắc đặt tên và phân quyền dữ liệu\nPhòng chống rò rỉ dữ liệu khi dùng công cụ AI\nTự động hóa luồng cập nhật dữ liệu\nBan hành SOP chuẩn hóa dữ liệu thực tế",
  },
};
for (const code of Object.keys(detailSeed)) {
  detailSeed[code].detail_requirements = commonReq;
  detailSeed[code].detail_faq = commonFaq;
  seed[code] = { ...seed[code], ...detailSeed[code] };
}

for (const [code, values] of Object.entries(seed)) {
  for (const [col, val] of Object.entries(values)) {
    await pool
      .request()
      .input("code", sql.NVarChar, code)
      .input("val", sql.NVarChar, val)
      .query(`UPDATE dbo.courses SET ${col} = @val WHERE code = @code AND (${col} IS NULL OR ${col} = N'')`);
  }
}
console.log("✔ Đã điền dữ liệu hiển thị mặc định cho 4 khóa học (ô trống)");

const settings = [
  ["courses_kicker", "courses_section", "Nhãn nhỏ phía trên tiêu đề", "Nội Dung Đào Tạo Chuẩn Doanh Nghiệp", "text", 5],
  ["courses_title", "courses_section", "Tiêu đề mục khóa học", "Bộ 4 Khóa Học Cốt Lõi - Giải Quyết Triệt Để Nỗi Đau Vận Hành", "text", 6],
  [
    "courses_subtitle",
    "courses_section",
    "Mô tả mục khóa học (bọc **chữ** để in đậm)",
    "Thiết kế đồng nhất: **2 buổi / khóa (mỗi buổi 4 tiết = 8 tiết thực hành)**. Tập trung giải quyết công việc ngay tại lớp học, không lan man lý thuyết hàn lâm.",
    "textarea",
    7,
  ],
];
// Thông tin liên hệ (hộp Hotline + footer)
settings.push(
  ["hotline_label", "contact", "Nhãn hộp Hotline nổi", "Hotline Tư Vấn 24/7", "text", 29],
  ["contact_phone2", "contact", "Số điện thoại phụ (footer)", "0251.395.2251", "text", 32],
  ["contact_email", "contact", "Email liên hệ", "cntt@lhu.edu.vn", "text", 33],
  ["contact_website", "contact", "Website", "https://cs.lhu.edu.vn", "text", 34],
  ["contact_address", "contact", "Địa chỉ", "Số 10 Huỳnh Văn Nghệ, P. Trấn Biên, TP. Đồng Nai", "text", 35],
  ["social_facebook", "contact", "Link Facebook (để trống để ẩn)", "", "text", 36],
  ["social_youtube", "contact", "Link YouTube (để trống để ẩn)", "", "text", 37],
  ["social_tiktok", "contact", "Link TikTok (để trống để ẩn)", "", "text", 38],
  ["social_zalo", "contact", "Link Zalo (để trống để ẩn)", "", "text", 39]
);
for (const [key, group, label, value, type, order] of settings) {
  await pool
    .request()
    .input("k", key).input("g", group).input("l", label).input("v", value).input("t", type).input("o", order)
    .query(`IF NOT EXISTS (SELECT 1 FROM dbo.site_settings WHERE setting_key = @k)
            INSERT INTO dbo.site_settings (setting_key, setting_group, label, setting_value, input_type, sort_order, updated_at)
            VALUES (@k, @g, @l, @v, @t, @o, SYSUTCDATETIME())`);
}
console.log("✔ Đã kiểm tra/thêm setting cho mục khóa học");

/* ---------- Danh mục khóa học ---------- */
await pool.request().query(`
IF OBJECT_ID('dbo.course_categories', 'U') IS NULL
CREATE TABLE dbo.course_categories (
  id INT IDENTITY(1,1) PRIMARY KEY,
  name NVARCHAR(150) NOT NULL,
  slug NVARCHAR(150) NOT NULL UNIQUE,
  icon NVARCHAR(100) NULL,
  description NVARCHAR(500) NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_active BIT NOT NULL DEFAULT 1,
  created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);
IF COL_LENGTH('dbo.courses', 'category_id') IS NULL
  ALTER TABLE dbo.courses ADD category_id INT NULL;
`);
await pool.request().query(`
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_courses_category')
  ALTER TABLE dbo.courses ADD CONSTRAINT FK_courses_category
  FOREIGN KEY (category_id) REFERENCES dbo.course_categories(id) ON DELETE SET NULL;
`);

// Danh mục mặc định – chỉ tạo khi bảng còn trống
const catCount = (await pool.request().query("SELECT COUNT(*) n FROM dbo.course_categories")).recordset[0].n;
if (catCount === 0) {
  const cats = [
    ["Phân tích dữ liệu", "phan-tich-du-lieu", "fa-solid fa-chart-line", 1, ["course_1", "course_2"]],
    ["Marketing số", "marketing-so", "fa-solid fa-bullhorn", 2, ["course_3"]],
    ["Quản trị & Vận hành", "quan-tri-van-hanh", "fa-solid fa-sitemap", 3, ["course_4"]],
  ];
  for (const [name, slug, icon, order, codes] of cats) {
    const r = await pool
      .request()
      .input("name", sql.NVarChar, name).input("slug", sql.NVarChar, slug)
      .input("icon", sql.NVarChar, icon).input("o", sql.Int, order)
      .query("INSERT INTO dbo.course_categories (name, slug, icon, sort_order) OUTPUT INSERTED.id VALUES (@name, @slug, @icon, @o)");
    const id = r.recordset[0].id;
    for (const code of codes) {
      await pool.request().input("id", sql.Int, id).input("code", sql.NVarChar, code)
        .query("UPDATE dbo.courses SET category_id = @id WHERE code = @code AND category_id IS NULL");
    }
  }
  console.log("✔ Đã tạo 3 danh mục mặc định và gán cho 4 khóa học");
}
console.log("✔ Đã kiểm tra bảng danh mục");

/* ---------- Ảnh tải lên từ trang admin (lưu trong CSDL) ---------- */
await pool.request().query(`
IF OBJECT_ID('dbo.uploads', 'U') IS NULL
CREATE TABLE dbo.uploads (
  id INT IDENTITY(1,1) PRIMARY KEY,
  file_name NVARCHAR(255) NOT NULL,
  mime_type NVARCHAR(100) NOT NULL,
  size_bytes INT NOT NULL,
  data VARBINARY(MAX) NOT NULL,
  created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);`);
console.log("✔ Đã kiểm tra bảng uploads");

/* ---------- Bố cục & nội dung các mục trang chủ ---------- */
await pool.request().query(`
IF OBJECT_ID('dbo.page_sections', 'U') IS NULL
CREATE TABLE dbo.page_sections (
  section_key NVARCHAR(50) NOT NULL PRIMARY KEY,
  sort_order INT NOT NULL DEFAULT 0,
  is_visible BIT NOT NULL DEFAULT 1,
  layout NVARCHAR(50) NOT NULL DEFAULT N'default',
  data NVARCHAR(MAX) NULL,
  updated_at DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);`);
let order = 0;
for (const sec of SECTION_LIST) {
  order += 10;
  const data = DEFAULT_DATA[sec.key] ? JSON.stringify(DEFAULT_DATA[sec.key]) : null;
  await pool.request()
    .input("k", sql.NVarChar(50), sec.key).input("o", sql.Int, order)
    .input("l", sql.NVarChar(50), DEFAULT_LAYOUT[sec.key] || "default")
    .input("d", sql.NVarChar(sql.MAX), data)
    .query("IF NOT EXISTS (SELECT 1 FROM dbo.page_sections WHERE section_key = @k) INSERT INTO dbo.page_sections (section_key, sort_order, layout, data) VALUES (@k, @o, @l, @d)");
}
console.log("✔ Đã kiểm tra bảng page_sections (bố cục trang chủ)");

await pool.close();
console.log("Hoàn tất.");
