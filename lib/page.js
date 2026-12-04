// Dựng trang HTML từ templates/index.html + dữ liệu SQL Server
import fs from "fs/promises";
import path from "path";
import { listCourses, getSettingsMap, getCourseByCode } from "./content";
import { listCategories } from "./categories";
import { getSections } from "./sections";
import { esc, renderCoursesSection, renderPricingCards, renderCourseOptions } from "./render";
import { renderHero, renderSocial, renderCommitment } from "./render-sections";
import { applyContact } from "./render-contact";
import { renderCourseDetail } from "./render-detail";
import { SECTION_LIST, DEFAULT_DATA, DEFAULT_LAYOUT } from "./section-defaults.mjs";

const html = (body, status = 200) =>
  new Response(body, {
    status,
    // luôn lấy bản mới nhất (tránh trình duyệt dùng trang cũ còn code form cũ)
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });

// Tách khối <!--@@BEGIN:x@@--> ... <!--@@END:x@@--> ra khỏi template
function takeBlock(page, key) {
  const begin = `<!--@@BEGIN:${key}@@-->`;
  const end = `<!--@@END:${key}@@-->`;
  const a = page.indexOf(begin);
  const b = page.indexOf(end);
  if (a === -1 || b === -1) return { page, block: "" };
  return { page: page.slice(0, a) + page.slice(b + end.length), block: page.slice(a + begin.length, b) };
}

async function base() {
  const [template, courses, settings, categories, sections] = await Promise.all([
    fs.readFile(path.join(process.cwd(), "templates", "index.html"), "utf8"),
    listCourses({ activeOnly: true }),
    getSettingsMap(),
    listCategories({ activeOnly: true }),
    getSections(),
  ]);
  let page = template
    .replace("<!--@@PRICING_CARDS@@-->", () => renderPricingCards(settings))
    .replace("<!--@@COURSE_OPTIONS@@-->", () => renderCourseOptions(courses));
  page = applyContact(page, settings);
  const blocks = {};
  for (const key of ["pricing"]) {
    const r = takeBlock(page, key);
    page = r.page;
    blocks[key] = r.block;
  }
  return { page, courses, settings, categories, sections, blocks };
}

const fillMain = (page, content) => page.replace("<!--@@MAIN@@-->", () => content);

const readTemplate = (f) => fs.readFile(path.join(process.cwd(), "templates", f), "utf8");

// Khi chạy thử (next dev) mà chưa có CSDL: dựng khung trang với nội dung mặc định để xem được giao diện.
async function baseOrDevFallback() {
  try {
    return await base();
  } catch (err) {
    if (process.env.NODE_ENV === "production") throw err;
    console.warn("[dev] Không kết nối được CSDL, dùng nội dung mặc định:", err.message);
    const settings = {};
    let page = (await readTemplate("index.html"))
      .replace("<!--@@PRICING_CARDS@@-->", () => renderPricingCards(settings))
      .replace("<!--@@COURSE_OPTIONS@@-->", () => renderCourseOptions([]));
    page = applyContact(page, settings);
    const r = takeBlock(page, "pricing");
    const sections = SECTION_LIST.map((m) => ({ ...m, is_visible: true, layout: DEFAULT_LAYOUT[m.key] || "default", data: { ...(DEFAULT_DATA[m.key] || {}) } }));
    return { page: r.page, courses: [], settings, categories: [], sections, blocks: { pricing: r.block } };
  }
}

// Mục "Lộ trình AI" trên trang chủ: dùng nội dung trang /lo-trinh, bỏ dải kêu gọi cuối (trang chủ đã có form đăng ký)
async function roadmapSection() {
  return (await readTemplate("lo-trinh.html"))
    .replace(/<section class="band cta">[\s\S]*?<\/section>\s*/, "")
    .replace("<h1>", '<h2 class="lt-h1">').replace("</h1>", "</h2>")
    .replaceAll('href="/#dang-ky"', 'href="#dang-ky"');
}

export async function homePage() {
  const [{ page, courses, settings, categories, sections, blocks }, roadmap] = await Promise.all([baseOrDevFallback(), roadmapSection()]);
  const render = {
    hero: (s) => renderHero(s.data, s.layout),
    social: (s) => renderSocial(s.data, s.layout),
    // Lộ trình AI luôn nằm ngay sau mục Khóa học
    courses: () => renderCoursesSection(courses, settings, categories) + "\n" + roadmap,
    pricing: () => blocks.pricing,
    commitment: (s) => renderCommitment(s.data, s.layout),
  };
  const main = sections
    .filter((s) => s.is_visible && render[s.key])
    .map((s) => render[s.key](s))
    .join("\n");
  return html(fillMain(page, main));
}

export async function coursePage(code) {
  const course = await getCourseByCode(code);
  if (!course || course.is_combo) {
    return html(
      `<!doctype html><meta charset="utf-8"><title>Không tìm thấy khóa học</title>
       <div style="font-family:system-ui;text-align:center;padding:80px 20px">
         <h1>Không tìm thấy khóa học</h1><p>Khóa học không tồn tại hoặc đã bị ẩn.</p>
         <a href="/#khoa-hoc">← Xem danh sách khóa học</a></div>`,
      404
    );
  }
  const { page, courses, sections, blocks } = await base();
  // Khóa cùng danh mục lên trước
  const others = courses
    .filter((c) => !c.is_combo && c.id !== course.id)
    .sort((a, b) => (b.category_id === course.category_id) - (a.category_id === course.category_id));
  const title = `${course.card_title || course.title} | Khóa Học Ngắn Hạn`;
  const safeCode = String(course.code).replace(/[^\w-]/g, "");
  const commit = sections.find((s) => s.key === "commitment");

  // Trang chi tiết: nội dung khóa học + Bảng giá/Form đăng ký (luôn có) + Cam kết
  let out = fillMain(page, [renderCourseDetail(course, others), blocks.pricing, commit && commit.is_visible ? renderCommitment(commit.data, commit.layout) : ""].join("\n"));

  out = out
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description"\s+content="[^"]*"/, `<meta name="description" content="${esc(course.description || "")}"`)
    // các anchor trỏ tới mục chỉ có ở trang chủ
    .replace(/href="#(khoa-hoc|social-proof|gioi-thieu|lo-trinh-ai)?"/g, (_m, id) => `href="/${id ? "#" + id : ""}"`)
    // chọn sẵn khóa này trong form đăng ký
    .replace("</body>", `<script>(function(){var s=document.getElementById('course_select');if(s)s.value='${safeCode}';})();</script>\n</body>`);
  return html(out);
}

// Trang lộ trình các khoá học AI: /lo-trinh
// Dùng chung khung trang chính (header, footer, màu chủ đạo, chế độ tối); nội dung tĩnh ở templates/lo-trinh.html.
// Không có CSDL (ví dụ khi chạy thử) thì vẫn hiển thị, chỉ thiếu thông tin liên hệ lấy từ CSDL.
export async function roadmapPage() {
  let page;
  try {
    page = (await base()).page;
  } catch {
    page = takeBlock(applyContact(await readTemplate("index.html"), {}), "pricing").page;
  }
  const content = await readTemplate("lo-trinh.html");
  page = page
    .replace(/<title>[\s\S]*?<\/title>/, "<title>Lộ trình các khoá học AI | Khóa Học Ngắn Hạn</title>")
    .replace(/<meta name="description"\s+content="[^"]*"/, '<meta name="description" content="Lộ trình 8 nhóm khoá, 43 khoá học ứng dụng AI ngắn hạn của Khoa CNTT – Trường Đại học Lạc Hồng, gợi ý theo đối tượng và thứ tự học."')
    // các anchor trỏ tới mục chỉ có ở trang chủ
    .replace(/href="#(khoa-hoc|social-proof|gioi-thieu|bang-gia|cam-ket|dang-ky|lo-trinh-ai)?"/g, (_m, id) => `href="/${id ? "#" + id : ""}"`);
  return html(fillMain(page, content));
}
