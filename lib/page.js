// Dựng trang HTML từ templates/index.html + dữ liệu SQL Server
import fs from "fs/promises";
import path from "path";
import { listCourses, getSettingsMap, getCourseByCode } from "./content";
import { listCategories } from "./categories";
import { getSections } from "./sections";
import { esc, renderCoursesSection, renderFeaturedAiCards, renderPricingCards, renderCourseOptions } from "./render";
import { renderHero, renderSocial, renderCommitment } from "./render-sections";
import { applyContact, telOf } from "./render-contact";
import { renderCourseDetail } from "./render-detail";
import { renderAiRegistration } from "./render-ai-registration";
import { AI_COURSES, getAiCourse } from "./ai-courses.mjs";
import { LEGACY_CATEGORIES, LEGACY_COURSE_DATA, LEGACY_COURSE_SETTINGS, withCoreCourseCover } from "./legacy-course-defaults.mjs";
import { SECTION_LIST, DEFAULT_DATA, DEFAULT_LAYOUT } from "./section-defaults.mjs";

const aiCourseCodes = new Set(AI_COURSES.map(({ code }) => code));
const featuredAiCourses = [
  { code: "LHU-AI-0001", tag_label: "AI văn phòng", tag_icon: "fa-solid fa-file-lines", tag_color: "bg-blue-700/95", image_url: "/ai-course-covers/van-phong.webp", description: "Thực hành viết email, tóm tắt tài liệu và kiểm tra số liệu ngay trong công việc hằng ngày." },
  { code: "LHU-AI-0009", tag_label: "Chấm công và lương", tag_icon: "fa-solid fa-table", tag_color: "bg-emerald-700/95", image_url: "/ai-course-covers/cham-cong.webp", description: "Giao AI Agent tổng hợp dữ liệu chấm công, xử lý bảng tính và đối chiếu báo cáo lương." },
  { code: "LHU-AI-0021", tag_label: "Báo cáo với n8n", tag_icon: "fa-solid fa-chart-line", tag_color: "bg-purple-700/95", image_url: "/ai-course-covers/bao-cao.webp", description: "Dựng quy trình tổng hợp doanh thu và gửi báo cáo đúng lịch bằng n8n." },
  { code: "LHU-AI-0026", tag_label: "Chatbot bán hàng", tag_icon: "fa-solid fa-comments", tag_color: "bg-indigo-700/95", image_url: "/ai-course-covers/chatbot.webp", description: "Kết nối chatbot với Messenger để tư vấn sản phẩm và chuyển những cuộc trò chuyện cần người hỗ trợ." },
].map((course) => ({ ...getAiCourse(course.code), ...course }));
const defaultContact = { hotline_phone: "0251.395.2251", contact_email: "cntt@lhu.edu.vn", contact_website: "https://cs.lhu.edu.vn" };
const aiCatalogJson = JSON.stringify(AI_COURSES).replace(/</g, "\\u003c");
const legacyOfferBlocks = ["legacy_offer_banner", "legacy_offer_menu", "legacy_offer_nav", "legacy_offer_mobile", "legacy_registration_toast"];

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

const withoutLegacyOffers = (page) => legacyOfferBlocks.reduce((result, key) => takeBlock(result, key).page, page);

async function base() {
  const [template, activeCourses, settings, categories, sections] = await Promise.all([
    fs.readFile(path.join(process.cwd(), "templates", "index.html"), "utf8"),
    listCourses({ activeOnly: true }),
    getSettingsMap(),
    listCategories({ activeOnly: true }),
    getSections(),
  ]);
  const isAiCourse = ({ code }) => aiCourseCodes.has(String(code).trim().toUpperCase());
  const courses = activeCourses.filter((course) => !isAiCourse(course)).map((course) => withCoreCourseCover(course));
  const openAiCourses = activeCourses.filter(isAiCourse);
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
  return { page, courses, settings, categories, sections, blocks, openAiCourses };
}

const fillMain = (page, content) => page.replace("<!--@@MAIN@@-->", () => content);

const readTemplate = (f) => fs.readFile(path.join(process.cwd(), "templates", f), "utf8");

async function readLocalSiteContent() {
  try {
    const json = await fs.readFile(path.join(process.cwd(), ".local", "site-content.json"), "utf8");
    const { source } = JSON.parse(json);
    const origin = new URL(source);
    if (origin.protocol !== "https:") throw new Error("Nguồn bản sao phải dùng HTTPS");
    const snapshot = JSON.parse(json, (_key, value) => (
      typeof value === "string" && /^\/media\/\d+$/.test(value) ? new URL(value, origin).href : value
    ));
    return {
      courses: snapshot.courses
        .filter(({ code, is_active }) => is_active && !aiCourseCodes.has(String(code).toUpperCase()))
        .map((course) => withCoreCourseCover(course, origin)),
      categories: snapshot.categories.filter(({ is_active }) => is_active),
      settings: Object.fromEntries(snapshot.settings.map(({ setting_key, setting_value }) => [setting_key, setting_value])),
      sections: snapshot.sections,
      date: new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(snapshot.exportedAt)),
    };
  } catch (error) {
    if (error.code !== "ENOENT") console.warn("[dev] Không đọc được bản sao nội dung:", error.message);
    return null;
  }
}

// Khi chạy thử (next dev) mà chưa có CSDL: dựng khung trang với nội dung mặc định để xem được giao diện.
async function baseOrDevFallback() {
  if (process.env.NODE_ENV === "production") return base();
  if (process.env.DB_SERVER) {
    try {
      return await base();
    } catch (err) {
      console.warn("[dev] Không tải được nội dung từ SQL Server:", err.message);
    }
  }
  const [shell, snapshot] = await Promise.all([readTemplate("index.html"), readLocalSiteContent()]);
  const template = takeBlock(shell, "pricing").page;
  if (snapshot) {
    const page = withoutLegacyOffers(applyContact(template, { ...defaultContact, ...snapshot.settings }));
    return {
      ...snapshot,
      page,
      preview: true,
      blocks: { pricing: previewPricing(snapshot.settings, snapshot.date) },
    };
  }
  const settings = Object.fromEntries(LEGACY_COURSE_SETTINGS.map(([key, , , value]) => [key, value]));
  const categories = LEGACY_CATEGORIES.map(([name, slug, icon]) => ({ name, slug, icon }));
  const courses = LEGACY_CATEGORIES.flatMap(([name, slug, icon, , codes]) => codes.map((code) => ({
    code,
    ...LEGACY_COURSE_DATA[code],
    category_name: name,
    category_slug: slug,
    category_icon: icon,
    duration: "2 buổi (8 tiết)",
  })));
  const page = withoutLegacyOffers(applyContact(template, defaultContact));
  const sections = SECTION_LIST.map((m) => ({ ...m, is_visible: true, layout: DEFAULT_LAYOUT[m.key] || "default", data: { ...(DEFAULT_DATA[m.key] || {}) } }));
  return { page, courses, settings, categories, sections, blocks: { pricing: previewPricing() }, preview: true };
}

function previewPricing(settings = { single_badge: "Học lẻ", single_title: "Một khóa học", combo_badge: "Combo", combo_title: "Trọn bộ 4 khóa học" }, date) {
  const status = date
    ? `Học phí theo bản sao từ trang gốc ngày ${date}. Đăng ký tại bản local cần kết nối SQL Server.`
    : "Bản xem trước chưa kết nối cơ sở dữ liệu. Cần kết nối SQL Server để tải học phí và nhận đăng ký.";
  return `<section id="bang-gia" class="scroll-mt-24 bg-slate-50 px-4 py-16 dark:bg-slate-950 sm:px-6">
      <div id="dang-ky" class="mx-auto mb-10 max-w-3xl scroll-mt-24 text-center">
        <h2 class="text-3xl font-extrabold text-slate-900 dark:text-white">Học phí và đăng ký</h2>
        <p class="mt-3 text-slate-600 dark:text-slate-300">${esc(status)}</p>
      </div>
      ${renderPricingCards(settings, { preview: true })}
    </section>`;
}

export async function homePage() {
  const [{ page, courses, settings, categories, sections, blocks, preview, date, openAiCourses }, roadmapTemplate] = await Promise.all([
    baseOrDevFallback(),
    readTemplate("lo-trinh-tom-tat.html"),
  ]);
  const roadmap = roadmapTemplate
    .replace("<!--@@FEATURED_AI_CARDS@@-->", () => renderFeaturedAiCards(featuredAiCourses, openAiCourses))
    .replace("@@AI_COURSE_COUNT@@", String(AI_COURSES.length));
  const render = {
    hero: (s) => renderHero(s.data, s.layout),
    social: (s) => renderSocial(s.data, s.layout),
    // Lộ trình AI luôn nằm ngay sau mục Khóa học
    courses: () => renderCoursesSection(courses, settings, categories, { preview, date }) + "\n" + roadmap,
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
  const view = process.env.NODE_ENV === "production" ? null : await baseOrDevFallback();
  const course = view?.preview
    ? view.date && view.courses.find((record) => record.code.toLowerCase() === code.toLowerCase())
    : withCoreCourseCover(await getCourseByCode(code));
  if (!course || course.is_combo) {
    return html(
      `<!doctype html><meta charset="utf-8"><title>Không tìm thấy khóa học</title>
       <div style="font-family:system-ui;text-align:center;padding:80px 20px">
         <h1>Không tìm thấy khóa học</h1><p>Khóa học không tồn tại hoặc đã bị ẩn.</p>
         <a href="/#khoa-hoc">← Xem danh sách khóa học</a></div>`,
      404
    );
  }
  const { page, courses, sections, blocks, preview } = view || await base();
  // Khóa cùng danh mục lên trước
  const others = courses
    .filter((c) => !c.is_combo && c.id !== course.id)
    .sort((a, b) => (b.category_id === course.category_id) - (a.category_id === course.category_id));
  const title = `${course.card_title || course.title} | Khóa Học Ngắn Hạn`;
  const safeCode = String(course.code).replace(/[^\w-]/g, "");
  const commit = sections.find((s) => s.key === "commitment");

  // Trang chi tiết: nội dung khóa học + Bảng giá/Form đăng ký (luôn có) + Cam kết
  let out = fillMain(page, [renderCourseDetail(course, others, { preview }), blocks.pricing, commit && commit.is_visible ? renderCommitment(commit.data, commit.layout) : ""].join("\n"));

  out = out
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description"\s+content="[^"]*"/, `<meta name="description" content="${esc(course.description || "")}"`)
    // các anchor trỏ tới mục chỉ có ở trang chủ
    .replace(/href="#(khoa-hoc|social-proof|gioi-thieu|lo-trinh-ai)?"/g, (_m, id) => `href="/${id ? "#" + id : ""}"`)
    // chọn sẵn khóa này trong form đăng ký
    .replace("</body>", `<script>(function(){var s=document.getElementById('course_select');if(s)s.value='${safeCode}';})();</script>\n</body>`);
  return html(out);
}

async function aiShell(title, description) {
  const [template, settings] = await Promise.all([
    readTemplate("index.html"),
    process.env.DB_SERVER ? getSettingsMap().catch(() => ({})) : {},
  ]);
  const contact = {
    ...settings,
    hotline_phone: [settings.hotline_phone, settings.contact_phone2].find((phone) => telOf(phone)) || defaultContact.hotline_phone,
    contact_email: settings.contact_email || defaultContact.contact_email,
    contact_website: settings.contact_website || defaultContact.contact_website,
  };
  const page = withoutLegacyOffers(applyContact(takeBlock(template, "pricing").page, contact))
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(title)}</title>`)
    .replace(/<meta name="description"\s+content="[^"]*"/, () => `<meta name="description" content="${esc(description)}"`)
    .replaceAll('href="#lo-trinh-ai"', 'href="/lo-trinh"')
    .replace(/href="#(khoa-hoc|social-proof|gioi-thieu|bang-gia|cam-ket|dang-ky)?"/g, (_m, id) => `href="/${id ? "#" + id : ""}"`);
  return { page, contactUrl: `tel:${telOf(contact.hotline_phone)}` };
}

export async function roadmapPage() {
  const [{ page, contactUrl }, template] = await Promise.all([
    aiShell("Lộ trình các khoá học AI | Khóa Học Ngắn Hạn", `Lộ trình ${AI_COURSES.length} khóa học ứng dụng AI ngắn hạn của Khoa CNTT – Trường Đại học Lạc Hồng, gợi ý theo đối tượng và thứ tự học.`),
    readTemplate("lo-trinh.html"),
  ]);
  const content = template
    .replace("<!--@@AI_CATALOG@@-->", () => aiCatalogJson)
    .replace("<!--@@AI_CONTACT_LINK@@-->", () => esc(contactUrl));
  return html(fillMain(page, content));
}

export async function aiRegistrationPage(code) {
  const course = getAiCourse(code);
  if (!course) {
    const { page } = await aiShell("Không tìm thấy khóa AI | Đại học Lạc Hồng", "Chọn khóa học ứng dụng AI trong lộ trình của Đại học Lạc Hồng.");
    return html(fillMain(page, `<section class="mx-auto max-w-3xl px-6 py-20 text-center">
      <h1 class="mb-5 text-3xl font-bold">Không tìm thấy khóa AI</h1>
      <a class="font-semibold text-brand-700 underline dark:text-brand-300" href="/lo-trinh">Xem lộ trình AI</a>
    </section>`), 404);
  }
  if (code !== course.code) {
    return new Response(null, { status: 308, headers: { Location: `/dang-ky/${course.code}` } });
  }

  const [{ page }, record] = await Promise.all([
    aiShell(`Đăng ký ${course.title} | Đại học Lạc Hồng`, `Đăng ký khóa ${course.code} – ${course.title} của Khoa CNTT, Trường Đại học Lạc Hồng.`),
    process.env.DB_SERVER ? getCourseByCode(course.code).catch(() => null) : null,
  ]);
  const content = renderAiRegistration(course, {
    available: Boolean(record && !record.is_combo),
    priceText: record?.price_text,
    contactUrl: "/lo-trinh#tu-van-lo-trinh",
  });
  return html(fillMain(page, content));
}
