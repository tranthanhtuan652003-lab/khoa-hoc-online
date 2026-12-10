export const LEGACY_COURSE_DATA = {
  course_1: {
    card_title: "Phân Tích Số Liệu Với Pivot Table & Excel Nâng Cao",
    image_url: "/core-course-covers/excel-pivot.webp",
    tag_label: "Khóa 01 • Excel Nâng Cao",
    tag_icon: "fa-solid fa-file-excel",
    tag_color: "bg-emerald-500/95",
    badge_icon: "fa-solid fa-wand-magic-sparkles text-amber-300",
    ai_icon: "fa-solid fa-robot",
    audience: "Kế toán, Sales Admin, Quản lý kho",
  },
  course_2: {
    card_title: "Trực Quan Hóa Dữ Liệu Chuyên Nghiệp Với Power BI",
    image_url: "/core-course-covers/power-bi.webp",
    tag_label: "Khóa 02 • Business Intelligence",
    tag_icon: "fa-solid fa-chart-pie",
    tag_color: "bg-amber-500/95",
    badge_icon: "fa-solid fa-brain text-amber-300",
    ai_icon: "fa-solid fa-brain",
    audience: "Chuyên viên phân tích, Trưởng phòng, CEO",
  },
  course_3: {
    card_title: "Thiết Kế Landing Page Giới Thiệu Sản Phẩm Tối Ưu Chuyển Đổi",
    image_url: "/core-course-covers/landing-page.webp",
    tag_label: "Khóa 03 • Digital Marketing",
    tag_icon: "fa-solid fa-pager",
    tag_color: "bg-purple-600/95",
    badge_icon: "fa-solid fa-wand-magic-sparkles text-amber-300",
    ai_icon: "fa-solid fa-wand-magic-sparkles",
    audience: "Marketer, Chủ shop, Freelancer, Khởi nghiệp",
  },
  course_4: {
    card_title: "Tổ Chức & Quản Trị Dữ Liệu Doanh Nghiệp Hiệu Quả",
    image_url: "/core-course-covers/quan-tri-du-lieu.webp",
    tag_label: "Khóa 04 • Vận Hành & Quản Trị",
    tag_icon: "fa-solid fa-database",
    tag_color: "bg-blue-600/95",
    badge_icon: "fa-solid fa-network-wired text-cyan-300",
    ai_icon: "fa-solid fa-shield-halved",
    audience: "Chủ doanh nghiệp, COO, Quản lý dự án, IT lead",
  },
};

// Đổi ảnh đang dùng của bộ 4 khóa và giữ các ảnh khác do quản trị viên chọn.
const replacedCoreCovers = new Map([
  ["course_1", ["/media/5", "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80"]],
  ["course_2", ["https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=800&q=80"]],
  ["course_3", ["https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80"]],
  ["course_4", ["https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80"]],
]);

export function withCoreCourseCover(course, source) {
  if (!course) return course;
  const code = String(course.code).trim().toLowerCase();
  const previousCovers = replacedCoreCovers.get(code);
  if (!previousCovers) return course;
  const image = course.image_url?.trim();
  const wasReplaced = previousCovers.some((url) => url === image || (source && url.startsWith("/") && new URL(url, source).href === image));
  return !image || wasReplaced ? { ...course, image_url: LEGACY_COURSE_DATA[code].image_url } : course;
}

export const LEGACY_COURSE_SETTINGS = [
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

export const LEGACY_CATEGORIES = [
  ["Phân tích dữ liệu", "phan-tich-du-lieu", "fa-solid fa-chart-line", 1, ["course_1", "course_2"]],
  ["Marketing số", "marketing-so", "fa-solid fa-bullhorn", 2, ["course_3"]],
  ["Quản trị & Vận hành", "quan-tri-van-hanh", "fa-solid fa-sitemap", 3, ["course_4"]],
];
