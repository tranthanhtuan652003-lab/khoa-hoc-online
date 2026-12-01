// Nội dung mặc định của các mục trang chủ (lấy từ index.html gốc).
// Dùng để tạo dữ liệu ban đầu trong bảng page_sections và làm giá trị dự phòng.

export const SECTION_LIST = [
  { key: "hero", name: "Giới thiệu (Hero)", editable: true, layouts: ["image_right", "image_left", "centered"] },
  { key: "social", name: "Kết quả & Đánh giá học viên", editable: true, layouts: ["slider", "grid"] },
  { key: "courses", name: "Danh sách khóa học", editable: false, note: "Sửa ở tab Mục Khóa Học" },
  { key: "pricing", name: "Bảng giá & Form đăng ký", editable: false, note: "Sửa ở tab Bảng Giá. Ẩn mục này sẽ ẩn luôn form đăng ký" },
  { key: "commitment", name: "Cam kết", editable: true, layouts: ["cards", "list"] },
];

export const DEFAULT_LAYOUT = { hero: "image_right", social: "slider", courses: "default", pricing: "default", commitment: "cards" };

const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=120&h=120&q=80`;

export const DEFAULT_DATA = {
  commitment: {
    kicker: "An Tâm Đầu Tư Kiến Thức",
    title: "Cam Kết 4 Tiêu Chuẩn Vàng",
    subtitle: "Đảm bảo quyền lợi cao nhất cho từng học viên và doanh nghiệp cử nhân sự theo học.",
    columns: 4,
    items: [
      { icon: "fa-solid fa-award", color: "brand", title: "Chứng Nhận Chuẩn Hóa", desc: "Cấp chứng nhận hoàn thành khóa học có mã định danh để làm đẹp CV và Portfolio nghề nghiệp." },
      { icon: "fa-solid fa-headset", color: "purple", title: "Hỗ Trợ 1-1 Chuyên Gia", desc: "Hỗ trợ giải đáp trực tiếp mọi vướng mắc trong thực tế công việc cùng giảng viên sau khóa học." },
      { icon: "fa-solid fa-money-bill-transfer", color: "emerald", title: "Hoàn Tiền 100%", desc: "Cam kết hoàn trả 100% học phí nếu sau buổi đầu tiên học viên cảm thấy không đúng như cam kết." },
      { icon: "fa-solid fa-arrows-rotate", color: "amber", title: "Học Lại Miễn Phí", desc: "Được quyền tham gia học lại hoàn toàn miễn phí trong khóa kế tiếp nếu chưa nắm vững kiến thức." },
    ],
  },

  hero: {
    top_badges: [
      { text: "KHOA CNTT ĐẠT CHUẨN KIỂM ĐỊNH QUỐC TẾ ABET (HOA KỲ)", icon: "", style: "abet" },
      { text: "ĐANG KHAI GIẢNG TUẦN NÀY", icon: "fa-solid fa-fire", style: "live" },
      { text: "TÍCH HỢP AI & COPILOT THỰC CHIẾN 2026", icon: "fa-solid fa-wand-magic-sparkles", style: "ai" },
      { text: "Thời lượng: 2 buổi (4 tiết/buổi)", icon: "fa-solid fa-bolt-lightning", style: "soft", color: "blue" },
      { text: "100% Thực hành trên Case Study thực tế", icon: "fa-solid fa-check-double", style: "soft", color: "emerald" },
      { text: "4.9/5★ (3.500+ Học viên tin chọn)", icon: "fa-solid fa-star", style: "soft", color: "amber" },
    ],
    headline_before: "NÂNG CẤP KỸ NĂNG CỐT LÕI &",
    headline_highlight: "ỨNG DỤNG AI ĐỘT PHÁ",
    headline_after: "- BỨT PHÁ HIỆU SUẤT TRONG 2 BUỔI!",
    description:
      "Bộ 4 khóa học ngắn hạn thực chiến chuẩn quốc tế từ **Khoa CNTT - Trường Đại học Lạc Hồng (Powered by ASU)**: Kết hợp **Pivot Table, Power BI, Landing Page, Quản trị Dữ liệu** cùng trợ lý **AI Copilot & ChatGPT**. Tinh gọn **2 buổi (4 tiết/buổi)** - Học xong làm chủ công cụ và áp dụng ngay vào công việc!",
    features: [
      { icon: "fa-solid fa-wand-magic-sparkles", title: "Trợ lý AI Copilot", subtitle: "Tăng 2x-5x hiệu suất", color: "purple" },
      { icon: "fa-solid fa-database", title: "Dữ liệu thật 100%", subtitle: "Case study thực tế", color: "emerald" },
      { icon: "fa-solid fa-graduation-cap", title: "Học liệu chuẩn ASU (Hoa Kỳ)", subtitle: "Khoa CNTT - LHU", color: "red" },
      { icon: "fa-solid fa-clock", title: "Tiết kiệm 70%", subtitle: "2 buổi (8 tiết)", color: "amber" },
      { icon: "fa-solid fa-headset", title: "Kèm cặp 1-1 Chuyên Gia & Trợ Giảng LHU", subtitle: "Hỗ trợ trọn đời sau khóa học", color: "brand" },
    ],
    cta_primary: { text: "ĐĂNG KÝ GIỮ CHỖ - ƯU ĐÃI 40%", link: "#dang-ky", icon: "fa-solid fa-fire" },
    cta_secondary: { text: "Xem chi tiết 4 khóa", link: "#khoa-hoc", icon: "fa-solid fa-list-check" },
    trust_badges: [
      { text: "Khoa CNTT kiểm định ABET (Hoa Kỳ)", icon: "", color: "orange" },
      { text: "Hoàn tiền 100% nếu không hài lòng", icon: "fa-solid fa-shield-halved", color: "emerald" },
      { text: "Cấp chứng nhận LHU & ASU uy tín", icon: "fa-solid fa-certificate", color: "brand" },
    ],
    image_url:
      "https://d3njjcbhbojbot.cloudfront.net/api/utilities/v1/imageproxy/https://coursera_assets.s3.amazonaws.com/images/01acd8c8b5c7dfb639e0cd1a1c5998c7.png?auto=format%2Ccompress&dpr=2&w=592",
    image_alt: "Lớp học thực chiến - Khoa Công nghệ Thông tin Trường Đại học Lạc Hồng",
    show_overlays: true,
    overlay_left_label: "🏛️ LHU",
    overlay_left_tags: "ASU, ABET",
    overlay_right_label: "AI 2026",
    stat_card: { icon: "fa-solid fa-arrow-trend-up", title: "+80% Tốc Độ", subtitle: "Tự động với AI" },
    mentor_card: { icon: "fa-solid fa-user-tie", title: "Giảng Viên LHU", subtitle: "18+ Năm kinh nghiệm" },
    float_card: { icon: "fa-solid fa-award", title: "Chứng Nhận Chuẩn ASU", subtitle: "Cấp bởi Khoa CNTT - LHU" },
    show_banner: true,
    banner: {
      icon: "fa-solid fa-shield-halved",
      title: "Chương Trình Đào Tạo Chuẩn EdTech • LHU & ASU",
      subtitle: "2 buổi (8 tiết) • Tích hợp công nghệ AI & Copilot thực chiến",
      tag: "Cấp Tốc",
    },
  },

  social: {
    kicker: "Hiệu Quả Được Đo Lường Thực Tế",
    kicker_icon: "fa-solid fa-chart-line",
    title_before: "Những Con Số Biết Nói Từ",
    title_highlight: "3.500+ Học Viên",
    subtitle:
      "Chương trình đào tạo thực chiến ngắn hạn của **Khoa Công nghệ thông tin - Đại học Lạc Hồng (hợp tác ASU)** giúp tối ưu hóa ngay 80% thời gian xử lý công việc và báo cáo số liệu.",
    show_stats: true,
    stats_columns: 3,
    stats: [
      { icon: "fa-solid fa-users", value: "3.500+", label: "Học viên là Nhân viên & Manager đã hoàn thành", note: "Khắp các doanh nghiệp toàn quốc", color: "brand", star: false },
      { icon: "fa-solid fa-chart-line", value: "98%", label: "Học viên áp dụng thành công vào công việc thực tế", note: "Đo lường sau 14 ngày tốt nghiệp", color: "emerald", star: false },
      { icon: "fa-solid fa-star", value: "4.9/5", label: "Đánh giá chất lượng đào tạo & độ hài lòng", note: "Dựa trên hơn 2.400+ khảo sát ẩn danh", color: "amber", star: true },
    ],
    show_testimonials: true,
    testimonials_kicker: "Cảm Nhận Thực Tế Từ Người Học",
    testimonials_title: "Học Viên Nói Gì Sau 2 Buổi Thực Chiến?",
    testimonials_subtitle:
      "Hơn 3.500+ học viên là sinh viên các ngành, nhân viên văn phòng và quản lý doanh nghiệp đã chuyển đổi hiệu suất công việc.",
    testimonials: [
      { rating: 5, tag: "Power BI & Excel", color: "brand", quote: "Chỉ sau 2 buổi, tôi tự tay dựng được Dashboard báo cáo tự động cho sếp, tiết kiệm 80% thời gian làm báo cáo hàng tuần! Học xong áp dụng được ngay.", name: "Chị Minh Châu", role: "Trưởng nhóm Kế toán Tổng hợp", course: "Đã tốt nghiệp Combo 4 khóa", avatar: img("photo-1573496359142-b8d87734a5a2") },
      { rating: 5, tag: "Landing Page", color: "purple", quote: "Dân Marketing không biết lập trình như tôi mà tự tay thiết kế được Landing Page chuyển đổi cao cho chiến dịch mở bán. Tỷ lệ điền form tăng gấp đôi!", name: "Anh Hoàng Nam", role: "Digital Marketing • Chuỗi Bán lẻ", course: "Khóa Landing Page", avatar: img("photo-1507003211169-0a1dd7228f2d") },
      { rating: 5, tag: "Pivot Table & Excel", color: "emerald", quote: "Nhờ làm chủ Pivot Table và phân tích số liệu nâng cao mà mình đã tự tin pass phỏng vấn vị trí Trợ lý Giám đốc. Kiến thức thực tế hơn trường rất nhiều.", name: "Bạn Thu Trang", role: "SV Quản trị Kinh doanh LHU", course: "Khóa Excel Nâng Cao", avatar: img("photo-1534528741775-53994a69daeb") },
      { rating: 5, tag: "Quản Trị Dữ Liệu", color: "blue", quote: "Doanh nghiệp tôi trước đây dữ liệu phân tán khắp nơi. Sau 2 buổi được thầy hướng dẫn kiến trúc phân luồng, hệ thống nội bộ giờ chạy cực kỳ mượt!", name: "Anh Quốc Huy", role: "Trưởng phòng Vận hành • Đồng Nai", course: "Khóa Quản Trị Data", avatar: img("photo-1500648767791-00dcc994a43e") },
      { rating: 5, tag: "Power BI Nâng Cao", color: "amber", quote: "Trước đây làm báo cáo tài chính cuối tháng mất 3 ngày, giờ kết nối Power BI chỉ cần bấm Refresh là số liệu tự động đồng bộ. Quá tiện lợi.", name: "Chị Thảo Linh", role: "Kế toán Tài chính • KCN Amata", course: "Khóa Power BI", avatar: img("photo-1544005313-94ddf0286df2") },
      { rating: 5, tag: "Combo 4 Khóa", color: "brand", quote: "Là cựu sinh viên Đông Phương học làm cho cty Nhật, kỹ năng số giúp tôi tự tin trình bày biểu đồ báo cáo và quản lý dữ liệu đối tác chuẩn xác.", name: "Bạn Đức Trọng", role: "Điều phối Dự án • Cty Nhật Bản", course: "Đã tốt nghiệp Combo 4 khóa", avatar: img("photo-1519085360753-af0119f7cbe7") },
      { rating: 5, tag: "Landing Page", color: "purple", quote: "Khóa học giúp mình tự làm được Landing Page bán hàng riêng, kết nối thẳng về Google Sheet chốt đơn. Tiết kiệm hàng chục triệu tiền thuê agency!", name: "Chị Kim Ngân", role: "Chủ shop Thời trang • TP. Biên Hòa", course: "Khóa Landing Page", avatar: img("photo-1580489944761-15a19d654956") },
      { rating: 5, tag: "In-House Doanh Nghiệp", color: "amber", quote: "Tôi cử 6 nhân viên phòng kinh doanh và kế toán học Combo 4 khóa. Tác phong làm việc số hóa và tư duy báo cáo của anh em thay đổi vượt bậc.", name: "Anh Tuấn Anh", role: "Giám đốc Công ty XNK • Đồng Nai", course: "Đăng ký In-House DN", avatar: img("photo-1472099645785-5658abf4ff4e") },
      { rating: 5, tag: "Pivot Table & Power BI", color: "emerald", quote: "Giảng viên Khoa CNTT hướng dẫn cực kỳ tận tình, cầm tay chỉ việc 1-1 trên số liệu thật. Học 2 buổi mà hiệu quả hơn tự mò trên mạng cả tháng.", name: "Bạn Mai Phương", role: "SV Ngành Kế toán • LHU", course: "Khóa Pivot & Power BI", avatar: img("photo-1567532939604-b6b5b0db2604") },
      { rating: 5, tag: "Combo 4 Khóa", color: "brand", quote: "Bộ 4 khóa này là combo vàng cho bất kỳ ai muốn nâng cấp kỹ năng số trong thời đại AI. Rất hài lòng về chất lượng giảng dạy và sự hỗ trợ sau khóa!", name: "Anh Hải Đăng", role: "Data & Business Analyst • TP.HCM", course: "Đã tốt nghiệp Combo 4 khóa", avatar: img("photo-1522075469751-3a6694fb2f61") },
    ],
    show_partners: true,
    partners_title: "Được tin tưởng bởi nhân sự & chuyên viên đến từ các thương hiệu hàng đầu",
    partners: [
      { icon: "fa-solid fa-building-columns", name: "TECHCOM", highlight: "BANK", color: "red" },
      { icon: "fa-solid fa-signal", name: "VIETTEL ", highlight: "TELECOM", color: "emerald" },
      { icon: "fa-solid fa-leaf", name: "VINA", highlight: "MILK", color: "blue" },
      { icon: "fa-solid fa-microchip", name: "FPT ", highlight: "SOFTWARE", color: "blue" },
      { icon: "fa-solid fa-bag-shopping", name: "SHOPEE ", highlight: "VN", color: "brand" },
    ],
  },
};
