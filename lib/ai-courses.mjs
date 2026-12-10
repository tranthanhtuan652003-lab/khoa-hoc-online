const groups = [
  ["CB", "AI cho công việc hằng ngày", [
    ["0001", "01", "Soạn thư, đọc tài liệu và xử lý bảng tính với trợ lý AI", 2],
    ["0002", "02", "Tóm tắt và đối chiếu tài liệu có trích nguồn với NotebookLM", 2],
    ["0003", "03", "Tạo hình minh họa và slide thuyết trình bằng AI", 2],
    ["0004", "04", "Biến bảng số liệu thành biểu đồ và báo cáo nhanh với AI", 2],
    ["0005", "05", "Dựng công cụ tính tiền và trò chơi ôn tập bằng AI", 2],
  ]],
  ["04", "AI Agent văn phòng với Antigravity", [
    ["0006", "01", "Giao việc cho AI Agent và kiểm tra tệp kết quả", 2],
    ["0007", "02", "Tạo hợp đồng, báo giá và slide hàng loạt với AI Agent", 3],
    ["0008", "03", "Chuẩn hóa việc lặp lại thành Skill cho AI Agent", 2],
    ["0009", "04", "Tự động hóa bảng chấm công và báo cáo lương với AI Agent", 3],
    ["0010", "05", "Tạo tài liệu và cập nhật bảng tính Google Workspace với AI Agent", 2],
    ["0011", "06", "Dựng quy trình văn phòng tự chạy có bước kiểm duyệt", 3],
  ]],
  ["06", "Làm việc với Claude Cowork", [
    ["0012", "01", "Tổ chức thư mục làm việc và giao tác vụ đầu tiên cho Claude Cowork", 2],
    ["0013", "02", "Tạo văn bản hàng loạt từ mẫu và dữ liệu với Claude Cowork", 2],
    ["0014", "03", "Đóng gói quy trình của phòng ban thành Skill dùng chung cho Claude", 2],
    ["0015", "04", "Dựng bảng tính nhiều bước có công thức với Claude Cowork", 3],
    ["0016", "05", "Thiết lập Claude Project dùng tài liệu và quy định nội bộ", 3],
    ["0017", "06", "Làm báo cáo, dashboard và slide từ số liệu với Claude Cowork", 2],
    ["0018", "07", "Lên lịch công việc và thao tác trình duyệt với Claude Cowork", 2],
  ]],
  ["05", "Tự động hóa công việc với n8n", [
    ["0019", "01", "Dựng workflow đầu tiên với n8n", 2],
    ["0020", "02", "Tự lưu tệp đính kèm và phân loại email đến bằng n8n và AI", 3],
    ["0021", "03", "Tự động lập và gửi báo cáo doanh thu định kỳ với n8n", 2],
    ["0022", "04", "Dựng chatbot tư vấn trên Zalo và Fanpage với n8n", 3],
    ["0023", "05", "Tạo nội dung đa kênh và đưa qua quy trình duyệt với n8n", 2],
    ["0024", "06", "Xây trợ lý điều hành tự gọi các workflow với n8n", 2],
  ]],
  ["CH", "Chatbot bán hàng trên Fanpage", [
    ["0025", "01", "Dựng chatbot trả lời câu hỏi về sản phẩm với n8n", 2],
    ["0026", "02", "Kết nối chatbot bán hàng với Messenger và vận hành trên Fanpage", 2],
  ]],
  ["07", "Phân tích dữ liệu với AI và Power BI", [
    ["0027", "01", "Đặt câu hỏi và kiểm chứng phân tích dữ liệu với AI Agent", 2],
    ["0028", "02", "Làm sạch và ghép bảng để khám phá dữ liệu với AI Agent", 2],
    ["0029", "03", "Tìm nguyên nhân biến động và viết kết luận từ dữ liệu", 3],
    ["0030", "04", "Dự báo số liệu và xây kịch bản ra quyết định với AI Agent", 2],
    ["0031", "05", "Dựng dashboard nhanh và trình bày câu chuyện từ dữ liệu", 2],
    ["0032", "06", "Nạp, làm sạch và dựng mô hình dữ liệu trong Power BI", 3],
    ["0033", "07", "Viết chỉ số DAX và dựng báo cáo một trang trong Power BI", 3],
  ]],
  ["14", "Triển khai bản vẽ AutoCAD với AI", [
    ["0034", "01", "Kết nối AI Agent để vẽ, chỉnh sửa và thống kê trong AutoCAD", 2],
    ["0035", "02", "Đóng gói tiêu chuẩn bản vẽ AutoCAD thành Skill cho AI Agent", 2],
    ["0036", "03", "Triển khai bản vẽ xây dựng trong AutoCAD với AI Agent", 2],
    ["0037", "04", "Triển khai bản vẽ nội thất trong AutoCAD với AI Agent", 2],
    ["0038", "05", "Triển khai bản vẽ chi tiết cơ khí trong AutoCAD với AI Agent", 2],
  ]],
  ["03", "Phát triển website với AI", [
    ["0039", "01", "Làm trò chơi web đầu tiên bằng cách giao việc cho AI", 2],
    ["0040", "02", "Dựng website giới thiệu cửa hàng bằng HTML, CSS và AI", 3],
    ["0041", "03", "Chuyển website sang Next.js và quản lý phiên bản với GitHub", 3],
    ["0042", "04", "Thêm dữ liệu, đăng nhập và phân quyền bằng Supabase", 3],
    ["0043", "05", "Kiểm thử và triển khai website lên Vercel", 2],
  ]],
];

// Keep assigned numbers stable when adding or reordering courses.
export const AI_COURSES = groups.flatMap(([groupKey, group, courses]) =>
  courses.map(([number, legacyNumber, title, sessions]) => ({
    code: `LHU-AI-${number}`,
    legacyCode: `AI-${groupKey}-${legacyNumber}`,
    title,
    group,
    sessions,
  }))
);

export function getAiCourse(code) {
  const normalized = String(code ?? "").trim().toUpperCase();
  return AI_COURSES.find((course) => course.code === normalized || course.legacyCode === normalized) ?? null;
}
