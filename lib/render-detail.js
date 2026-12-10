// HTML phần thân trang chi tiết khóa học (dùng class Tailwind giống trang chủ)
import { esc, rich, sessionLine, iconClass, courseUrl } from "./render";

const lines = (t) =>
  String(t || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

function faqItems(text) {
  return lines(text).map((l) => {
    const i = l.indexOf("|");
    return i === -1 ? { q: l, a: "" } : { q: l.slice(0, i).trim(), a: l.slice(i + 1).trim() };
  });
}

function initials(name) {
  return String(name || "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(-2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

const vnd = (n) => (n == null ? "" : Number(n).toLocaleString("vi-VN") + " VNĐ");

function sectionTitle(icon, title) {
  return `<h2 class="text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-3 mb-5">
            <span class="w-9 h-9 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 flex items-center justify-center text-base"><i class="${icon}"></i></span>
            ${esc(title)}
          </h2>`;
}

export function renderCourseDetail(c, others, { preview = false } = {}) {
  const title = c.card_title || c.title;
  const outcomes = lines(c.detail_outcomes);
  const reqs = lines(c.detail_requirements);
  const faqs = faqItems(c.detail_faq);
  const sessions = [c.session1, c.session2].filter(Boolean);
  const code = String(c.code).replace(/[^\w-]/g, "");

  const hero = `
    <section class="relative overflow-hidden bg-gradient-to-br from-slate-900 via-brand-950 to-slate-900 text-white">
      ${c.image_url ? `<img src="${esc(c.image_url)}" alt="" class="absolute inset-0 w-full h-full object-cover opacity-20" />` : ""}
      <div class="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/80 to-slate-950/40"></div>
      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 grid lg:grid-cols-5 gap-10 items-center">
        <div class="lg:col-span-3">
          <nav aria-label="Breadcrumb" class="text-xs sm:text-sm text-slate-400 mb-5 flex items-center gap-2 flex-wrap">
            <a href="/" class="hover:text-white transition">Trang chủ</a>
            <i class="fa-solid fa-chevron-right text-[10px]"></i>
            <a href="/#khoa-hoc" class="hover:text-white transition">Khóa học</a>
            <i class="fa-solid fa-chevron-right text-[10px]"></i>
            ${c.category_slug ? `<a href="/?danh-muc=${encodeURIComponent(c.category_slug)}#khoa-hoc" class="hover:text-white transition">${esc(c.category_name)}</a>
            <i class="fa-solid fa-chevron-right text-[10px]"></i>` : ""}
            <span class="text-slate-200 truncate max-w-[60vw]" aria-current="page">${esc(title)}</span>
          </nav>
          <div class="flex flex-wrap gap-2 mb-4">
            ${c.tag_label ? `<span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${iconClass(c.tag_color, "bg-blue-600/95")} text-white shadow-sm"><i class="${iconClass(c.tag_icon, "fa-solid fa-book")} mr-1.5"></i> ${esc(c.tag_label)}</span>` : ""}
            ${c.badge ? `<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-purple-600/90 text-white border border-purple-400/30"><i class="${iconClass(c.badge_icon, "fa-solid fa-wand-magic-sparkles text-amber-300")}"></i> ${esc(c.badge)}</span>` : ""}
          </div>
          <h1 class="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">${esc(title)}</h1>
          ${c.description ? `<p class="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">${rich(c.description)}</p>` : ""}
          <div class="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-300">
            ${c.duration ? `<span class="flex items-center gap-2"><i class="fa-regular fa-clock text-accent-400"></i> ${esc(c.duration)}</span>` : ""}
            ${c.schedule_text ? `<span class="flex items-center gap-2"><i class="fa-regular fa-calendar text-accent-400"></i> ${esc(c.schedule_text)}</span>` : ""}
            <span class="flex items-center gap-2"><i class="fa-solid fa-laptop text-accent-400"></i> Online Zoom / Offline phòng Lab</span>
          </div>
          ${c.audience ? `<p class="mt-4 text-sm text-slate-400"><i class="fa-solid fa-user-group mr-2 text-accent-400"></i>Phù hợp: <span class="text-slate-200">${esc(c.audience)}</span></p>` : ""}
        </div>

        <aside class="lg:col-span-2">
          <div class="bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-3xl shadow-2xl overflow-hidden border border-white/10">
            ${c.image_url ? `<img src="${esc(c.image_url)}" alt="${esc(title)}" class="w-full h-44 object-cover" />` : ""}
            <div class="p-6">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Học phí ưu đãi</p>
              <div class="mt-1 flex items-baseline gap-3 flex-wrap">
                <span class="text-3xl font-black text-brand-600 dark:text-accent-400">${esc(c.price_text)}</span>
                ${c.original_price ? `<span class="text-slate-400 line-through">${esc(vnd(c.original_price))}</span>` : ""}
              </div>
              ${preview ? "" : `<a href="#dang-ky" onclick="var s=document.getElementById('course_select');if(s)s.value='${code}'"
                class="btn-shine mt-5 w-full inline-flex items-center justify-center py-3.5 px-6 rounded-xl font-black text-slate-900 bg-accent-400 hover:bg-accent-300 shadow-lg shadow-amber-500/30 transition">
                <i class="fa-solid fa-pen-to-square mr-2"></i> Đăng ký khóa này
              </a>`}
              <a href="#bang-gia" class="mt-3 w-full inline-flex items-center justify-center py-3 px-6 rounded-xl font-bold text-brand-600 dark:text-brand-400 border border-brand-200 dark:border-brand-800 hover:bg-brand-50 dark:hover:bg-brand-950/50 transition">
                Xem gói Combo tiết kiệm hơn
              </a>
              <ul class="mt-5 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <li class="flex gap-2"><i class="fa-solid fa-check text-emerald-500 mt-1"></i> Giáo trình & file thực hành đầy đủ</li>
                <li class="flex gap-2"><i class="fa-solid fa-check text-emerald-500 mt-1"></i> Hỗ trợ hỏi đáp trong nhóm lớp</li>
                <li class="flex gap-2"><i class="fa-solid fa-check text-emerald-500 mt-1"></i> Chứng nhận hoàn thành khóa học</li>
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </section>`;

  const outcomesHtml = outcomes.length
    ? `<div>
          ${sectionTitle("fa-solid fa-bullseye", "Bạn sẽ đạt được gì?")}
          <div class="grid sm:grid-cols-2 gap-3">
            ${outcomes
              .map(
                (o) => `<div class="flex gap-3 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <i class="fa-solid fa-circle-check text-emerald-500 mt-0.5"></i>
              <span class="text-sm text-slate-700 dark:text-slate-300">${rich(o)}</span>
            </div>`
              )
              .join("")}
          </div>
        </div>`
    : "";

  const aiHtml = c.ai_highlight
    ? `<div class="p-6 rounded-2xl bg-purple-50/80 dark:bg-purple-950/30 border border-purple-200/80 dark:border-purple-800/40">
          <p class="font-black text-purple-900 dark:text-purple-300 flex items-center gap-2 mb-2">
            <i class="${iconClass(c.ai_icon, "fa-solid fa-robot")} text-purple-600 dark:text-purple-400"></i> ỨNG DỤNG AI &amp; COPILOT THỰC CHIẾN
          </p>
          <p class="text-slate-700 dark:text-slate-300 leading-relaxed">${rich(c.ai_highlight)}</p>
        </div>`
    : "";

  const introHtml = c.detail_intro
    ? `<div>
          ${sectionTitle("fa-solid fa-circle-info", "Giới thiệu khóa học")}
          <div class="text-slate-700 dark:text-slate-300 leading-relaxed space-y-3">${lines(c.detail_intro)
            .map((p) => `<p>${rich(p)}</p>`)
            .join("")}</div>
        </div>`
    : "";

  const curriculumHtml = sessions.length
    ? `<div>
          ${sectionTitle("fa-solid fa-list-ol", "Lộ trình học")}
          <ol class="relative border-l-2 border-brand-100 dark:border-slate-800 ml-4 space-y-6">
            ${sessions
              .map(
                (s, i) => `<li class="pl-8 relative">
              <span class="absolute -left-[17px] top-0 w-8 h-8 rounded-full bg-brand-600 text-white text-sm font-black flex items-center justify-center ring-4 ring-slate-50 dark:ring-slate-950">${i + 1}</span>
              <div class="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">${sessionLine(s)}</div>
            </li>`
              )
              .join("")}
          </ol>
        </div>`
    : "";

  const reqHtml = reqs.length
    ? `<div class="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <h3 class="font-black text-slate-900 dark:text-white mb-3 flex items-center gap-2"><i class="fa-solid fa-clipboard-check text-brand-600 dark:text-brand-400"></i> Yêu cầu đầu vào</h3>
          <ul class="space-y-2 text-sm text-slate-700 dark:text-slate-300">
            ${reqs.map((r) => `<li class="flex gap-2"><i class="fa-solid fa-angle-right text-brand-500 mt-1 text-xs"></i> <span>${rich(r)}</span></li>`).join("")}
          </ul>
        </div>`
    : "";

  const instructorHtml = c.instructor_name
    ? `<div class="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <h3 class="font-black text-slate-900 dark:text-white mb-4 flex items-center gap-2"><i class="fa-solid fa-chalkboard-user text-brand-600 dark:text-brand-400"></i> Giảng viên</h3>
          <div class="flex items-center gap-4">
            ${
              c.instructor_avatar
                ? `<img src="${esc(c.instructor_avatar)}" alt="${esc(c.instructor_name)}" class="w-16 h-16 rounded-full object-cover ring-2 ring-brand-100" />`
                : `<span class="w-16 h-16 rounded-full bg-gradient-to-br from-brand-600 to-indigo-700 text-white font-black flex items-center justify-center text-lg">${esc(initials(c.instructor_name))}</span>`
            }
            <div>
              <p class="font-bold text-slate-900 dark:text-white">${esc(c.instructor_name)}</p>
              ${c.instructor_title ? `<p class="text-xs text-slate-500 dark:text-slate-400">${esc(c.instructor_title)}</p>` : ""}
            </div>
          </div>
          ${c.instructor_bio ? `<p class="mt-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">${rich(c.instructor_bio)}</p>` : ""}
        </div>`
    : "";

  const faqHtml = faqs.length
    ? `<div>
          ${sectionTitle("fa-solid fa-circle-question", "Câu hỏi thường gặp")}
          <div class="space-y-3">
            ${faqs
              .map(
                (f) => `<details class="group rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 open:shadow-md">
              <summary class="cursor-pointer list-none flex items-center justify-between gap-4 p-4 font-bold text-slate-900 dark:text-white">
                ${esc(f.q)} <i class="fa-solid fa-chevron-down text-xs text-slate-400 transition group-open:rotate-180"></i>
              </summary>
              ${f.a ? `<p class="px-4 pb-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">${rich(f.a)}</p>` : ""}
            </details>`
              )
              .join("")}
          </div>
        </div>`
    : "";

  const othersHtml = others.length
    ? `<section class="py-16 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 class="text-2xl font-black text-slate-900 dark:text-white mb-8">Các khóa học khác</h2>
        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          ${others
            .map(
              (o) => `<a href="${courseUrl(o)}" class="group rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:shadow-xl transition flex flex-col">
            <div class="h-36 bg-slate-200 dark:bg-slate-800 overflow-hidden">${o.image_url ? `<img src="${esc(o.image_url)}" alt="" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />` : ""}</div>
            <div class="p-5 flex-1 flex flex-col">
              ${o.tag_label ? `<span class="text-xs font-bold text-brand-600 dark:text-brand-400">${esc(o.tag_label)}</span>` : ""}
              <h3 class="mt-1 font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition">${esc(o.card_title || o.title)}</h3>
              <span class="mt-auto pt-4 text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">${esc(o.price_text)} <i class="fa-solid fa-arrow-right text-xs text-brand-600 group-hover:translate-x-1 transition"></i></span>
            </div>
          </a>`
            )
            .join("")}
        </div>
      </div>
    </section>`
    : "";

  return `${hero}
    <section class="py-16 bg-slate-50 dark:bg-slate-950">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-3 gap-10">
        <div class="lg:col-span-2 space-y-12">
          ${introHtml}
          ${outcomesHtml}
          ${aiHtml}
          ${curriculumHtml}
          ${faqHtml}
        </div>
        <div class="space-y-6 lg:sticky lg:top-28 self-start">
          ${reqHtml}
          ${instructorHtml}
        </div>
      </div>
    </section>
    ${othersHtml}`;
}
