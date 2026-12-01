// Render mục Hero và mục Kết quả/Đánh giá từ dữ liệu JSON (bảng page_sections).
// Màu sắc chỉ lấy từ bảng màu cố định bên dưới để không chèn được class/HTML tùy ý.
import { esc, rich, iconClass } from "./render";

const arr = (v) => (Array.isArray(v) ? v : []);

// Chỉ cho phép link nội bộ (#..., /...) hoặc http(s)
export function safeUrl(u, fallback = "#") {
  const s = String(u || "").trim();
  if (!s) return fallback;
  if (/^(#|\/(?!\/)|https?:\/\/)/i.test(s)) return esc(s);
  return fallback;
}

const icon = (c, extra = "") => (c ? `<i class="${iconClass(c, "")}${extra ? " " + extra : ""}"></i>` : "");

/* ---------------- HERO ---------------- */

// Kiểu huy hiệu đặc biệt (màu cố định, có hiệu ứng riêng)
const TOP_BADGE = {
  abet: "bg-gradient-to-r from-[#F37021] via-[#FA5A00] to-[#E65100] text-white font-black shadow-md shadow-orange-500/25 border border-orange-300/40",
  live: "bg-gradient-to-r from-brand-800 via-brand-700 to-accent-600 text-white font-extrabold shadow-md shadow-brand-800/30",
  ai: "bg-gradient-to-r from-purple-600 via-indigo-600 to-brand-600 text-white font-black shadow-md shadow-purple-500/20",
};

// Dữ liệu cũ (kiểu = tên màu) -> kiểu nền + màu
const LEGACY_BADGE = { blue: ["soft", "blue"], green: ["soft", "emerald"], amber: ["soft", "amber"], red: ["soft", "red"], dark: ["solid", "slate"] };
export function normBadge(b) {
  if (LEGACY_BADGE[b.style]) {
    const [style, color] = LEGACY_BADGE[b.style];
    return { ...b, style, color: b.color || color };
  }
  if (TOP_BADGE[b.style] || ["soft", "solid", "outline"].includes(b.style)) return b;
  return { ...b, style: "soft", color: b.color || "blue" };
}

// Màu: tên 1 dải màu Tailwind trong danh sách cho phép, hoặc mã màu "#rrggbb" tự chọn.
const FAMILIES = new Set(["brand", "slate", "red", "rose", "pink", "fuchsia", "purple", "violet", "indigo", "blue", "sky", "cyan", "teal", "emerald", "green", "lime", "yellow", "amber", "orange"]);
const HEX = /^#[0-9a-f]{6}$/i;

// Trả về chuỗi thuộc tính class (+ style nếu là màu tự chọn)
function tone(color, kind, extra = "") {
  const c = String(color || "");
  if (HEX.test(c)) {
    const h = c.toLowerCase();
    const style = {
      soft: `background-color:${h}1f;color:${h}`,
      text: `color:${h}`,
      ring: `border-color:${h}`,
      trust: `background-color:${h}14;color:${h};border-color:${h}55`,
      badgeSoft: `background-color:${h}1f;color:${h};border-color:${h}55`,
      badgeSolid: `background-color:${h};color:#fff`,
      badgeOutline: `color:${h};border-color:${h}`,
    }[kind];
    const base = { badgeSoft: "border font-bold shadow-sm", badgeSolid: "font-bold shadow-md", badgeOutline: "border-2 font-bold bg-white/70 dark:bg-slate-900/60" }[kind] || "";
    return `class="${extra} ${base}" style="${style}"`;
  }
  const f = FAMILIES.has(c) ? c : "brand";
  const cls = {
    soft: `bg-${f}-100 dark:bg-${f}-950/60 text-${f}-600 dark:text-${f}-400`,
    text: `text-${f}-600 dark:text-${f}-400`,
    ring: `border-${f}-500`,
    trust: `bg-${f}-50 dark:bg-${f}-950/40 text-${f}-700 dark:text-${f}-300 border-${f}-200 dark:border-${f}-800/60`,
    badgeSoft: `bg-${f}-100 dark:bg-${f}-950/60 text-${f}-800 dark:text-${f}-300 border border-${f}-200 dark:border-${f}-800 font-bold shadow-sm`,
    badgeSolid: `bg-${f}-600 text-white font-bold shadow-md shadow-${f}-600/25`,
    badgeOutline: `border-2 border-${f}-500 text-${f}-700 dark:text-${f}-300 bg-white/70 dark:bg-slate-900/60 font-bold`,
  }[kind];
  return `class="${extra} ${cls}"`;
}

function topBadge(raw) {
  const b = normBadge(raw);
  const base = "inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs tracking-wide";
  if (TOP_BADGE[b.style]) {
    const lead =
      b.style === "abet"
        ? `<span class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-white text-[#F37021] font-black text-[9px] tracking-tight flex-shrink-0">ABET</span>`
        : b.style === "live"
          ? `<span class="w-2 h-2 rounded-full bg-white animate-ping"></span>`
          : "";
    const ic = b.icon ? icon(b.icon, b.style === "live" ? "text-accent-300" : b.style === "ai" ? "text-amber-300" : "") : "";
    return `<div class="${base} ${TOP_BADGE[b.style]}">${lead}${ic}<span>${esc(b.text)}</span></div>`;
  }
  const kind = { soft: "badgeSoft", solid: "badgeSolid", outline: "badgeOutline" }[b.style];
  return `<div ${tone(b.color, kind, base)}>${b.icon ? icon(b.icon) : ""}<span>${esc(b.text)}</span></div>`;
}

function featureBox(f, i, total) {
  const highlight = f.color === "purple" ? "bg-purple-50/70 dark:bg-purple-950/40 border-purple-200 dark:border-purple-800/60" : "bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800";
  // ô cuối cùng chiếm 2 cột nếu bị lẻ trên hàng 3 cột
  const span = i === total - 1 && total % 3 === 2 ? " col-span-2" : "";
  return `<div class="flex items-center gap-2 p-2 sm:p-2.5 rounded-xl border shadow-xs hover:border-brand-400 transition ${highlight}${span}">
                <div ${tone(f.color, "soft", "w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center text-xs sm:text-sm flex-shrink-0")}>${icon(f.icon || "fa-solid fa-check")}</div>
                <div class="leading-tight">
                  <span class="block text-[11px] sm:text-xs font-bold text-slate-900 dark:text-white">${esc(f.title)}</span>
                  ${f.subtitle ? `<span class="text-[9px] sm:text-[10px] ${f.color === "purple" ? "text-purple-700 dark:text-purple-300 font-semibold" : "text-slate-500 dark:text-slate-400"}">${esc(f.subtitle)}</span>` : ""}
                </div>
              </div>`;
}

function smallCard(c, iconCls, extra = "") {
  if (!c || !c.title) return "";
  return `<div class="${extra} bg-white/95 dark:bg-slate-900/95 backdrop-blur-md text-slate-900 dark:text-white px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-[10px] sm:text-xs font-extrabold flex items-center gap-2 shadow-xl border border-slate-100 dark:border-slate-800">
                  <div class="w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center text-xs sm:text-sm ${iconCls}">${icon(c.icon || "fa-solid fa-star")}</div>
                  <div>
                    <span class="block font-black">${esc(c.title)}</span>
                    ${c.subtitle ? `<span class="text-[9px] sm:text-[10px] text-slate-500 dark:text-slate-400 font-medium">${esc(c.subtitle)}</span>` : ""}
                  </div>
                </div>`;
}

function heroVisual(d) {
  if (!d.image_url && !d.show_banner) return "";
  const tags = String(d.overlay_left_tags || "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t, i) => `<span class="text-[9px] sm:text-[10px] px-1.5 rounded font-black text-white ${i % 2 ? "bg-[#F37021]" : "bg-maroon-600"}">${esc(t)}</span>`)
    .join("");
  const overlays = d.show_overlays
    ? `
                ${d.overlay_left_label || tags ? `<div class="absolute top-2.5 left-2.5 sm:top-4 sm:left-4 bg-slate-900/95 backdrop-blur-md text-white px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-[10px] sm:text-xs font-black flex items-center gap-1.5 sm:gap-2 shadow-xl border border-slate-700">
                  <span class="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-maroon-500 animate-ping"></span>
                  ${d.overlay_left_label ? `<span class="text-accent-400">${esc(d.overlay_left_label)}</span>` : ""}${tags}
                </div>` : ""}
                ${d.overlay_right_label ? `<div class="absolute top-2.5 right-2.5 sm:top-4 sm:right-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-[10px] sm:text-xs font-black flex items-center gap-1 sm:gap-1.5 shadow-xl border border-purple-400 animate-pulse">
                  <i class="fa-solid fa-wand-magic-sparkles text-amber-300"></i><span>${esc(d.overlay_right_label)}</span>
                </div>` : ""}
                ${smallCard(d.stat_card, "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400", "absolute bottom-2.5 left-2.5 sm:bottom-4 sm:left-4 animate-float-slow")}
                ${smallCard(d.mentor_card, "bg-brand-100 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400", "absolute bottom-2.5 right-2.5 sm:bottom-4 sm:right-4")}`
    : "";

  const float =
    d.show_overlays && d.float_card?.title
      ? `<div class="hidden xl:flex absolute -left-10 top-1/3 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-3 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 items-center gap-3 animate-float-reverse z-20">
                <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 text-white flex items-center justify-center font-black text-base shadow-sm">${icon(d.float_card.icon || "fa-solid fa-award")}</div>
                <div class="text-left pr-2">
                  <p class="text-xs font-black text-slate-900 dark:text-white">${esc(d.float_card.title)}</p>
                  ${d.float_card.subtitle ? `<p class="text-[10px] text-slate-500 dark:text-slate-400 font-medium">${esc(d.float_card.subtitle)}</p>` : ""}
                </div>
              </div>`
      : "";

  const b = d.banner || {};
  const banner =
    d.show_banner && b.title
      ? `<div class="mt-3 sm:mt-4 bg-gradient-to-r from-brand-900 via-indigo-950 to-slate-900 text-white p-3 sm:p-4 rounded-xl border border-indigo-700/80 dark:border-slate-700 shadow-lg flex items-center justify-between gap-3">
                <div class="flex items-center gap-2.5 sm:gap-3">
                  <div class="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-white/10 text-accent-400 flex items-center justify-center font-bold text-sm sm:text-lg flex-shrink-0">${icon(b.icon || "fa-solid fa-shield-halved")}</div>
                  <div>
                    <p class="text-xs sm:text-sm font-bold text-white leading-tight">${esc(b.title)}</p>
                    ${b.subtitle ? `<p class="text-[10px] sm:text-xs text-brand-200 mt-0.5">${esc(b.subtitle)}</p>` : ""}
                  </div>
                </div>
                ${b.tag ? `<span class="inline-flex px-2 sm:px-2.5 py-1 bg-accent-500 text-slate-950 text-[10px] sm:text-xs font-black rounded-lg shadow-sm flex-shrink-0">${esc(b.tag)}</span>` : ""}
              </div>`
      : "";

  return `
            <div class="relative mx-auto max-w-md lg:max-w-none">
              ${d.image_url ? `<div class="absolute -inset-2 bg-gradient-to-r from-brand-600 via-indigo-500 to-accent-500 rounded-3xl blur-md opacity-35 animate-glow-pulse"></div>
              <div class="relative bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-2xl border-2 border-white/80 dark:border-slate-800">
                <img src="${safeUrl(d.image_url, "")}" alt="${esc(d.image_alt)}" class="w-full h-64 sm:h-80 md:h-96 object-cover">
                ${overlays}
              </div>
              ${float}` : ""}
              ${banner}
            </div>`;
}

export function renderHero(d, layout = "image_right") {
  const centered = layout === "centered" || (!d.image_url && !d.show_banner);
  const align = centered ? "text-center" : "text-center lg:text-left";
  const justify = centered ? "justify-center" : "justify-center lg:justify-start";
  const mx = centered ? "mx-auto" : "mx-auto lg:mx-0";
  const features = arr(d.features);

  const copy = `
          <div class="${centered ? "max-w-4xl mx-auto" : "lg:col-span-7"} space-y-4 sm:space-y-6 ${align}">
            <h1 class="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.25] sm:leading-[1.2]">
              ${esc(d.headline_before)} ${d.headline_highlight ? `<span class="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 via-indigo-600 to-purple-600 dark:from-brand-400 dark:via-indigo-400 dark:to-accent-400">${esc(d.headline_highlight)}</span>` : ""} ${esc(d.headline_after)}
            </h1>
            ${d.description ? `<p class="text-sm sm:text-base lg:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl ${mx} [&_strong]:text-slate-900 dark:[&_strong]:text-white">${rich(d.description)}</p>` : ""}
            ${features.length ? `<div class="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5 pt-1 sm:pt-2 max-w-xl ${mx} text-left">
              ${features.map((f, i) => featureBox(f, i, features.length)).join("\n              ")}
            </div>` : ""}
            <div class="pt-3 sm:pt-4 flex flex-col sm:flex-row items-center ${justify} gap-3 sm:gap-4">
              ${d.cta_primary?.text ? `<a href="${safeUrl(d.cta_primary.link, "#dang-ky")}"
                class="btn-shine w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 sm:px-8 py-3.5 sm:py-4 rounded-xl text-base sm:text-lg font-black text-white bg-accent-500 hover:bg-accent-600 shadow-xl shadow-amber-500/30 transition duration-200 animate-pulse-subtle">
                ${icon(d.cta_primary.icon, "text-white")}<span>${esc(d.cta_primary.text)}</span>
              </a>` : ""}
              ${d.cta_secondary?.text ? `<a href="${safeUrl(d.cta_secondary.link, "#khoa-hoc")}"
                class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3.5 sm:py-4 rounded-xl text-sm sm:text-base font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 shadow-xs transition">
                ${icon(d.cta_secondary.icon, "text-brand-600 dark:text-brand-400")}<span>${esc(d.cta_secondary.text)}</span>
              </a>` : ""}
            </div>
            ${arr(d.trust_badges).length ? `<div class="pt-1 sm:pt-2 flex flex-wrap items-center ${justify} gap-2 sm:gap-3 text-[11px] sm:text-xs">
              ${arr(d.trust_badges)
                .map(
                  (t) => `<span ${tone(t.color, "trust", "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border shadow-xs font-semibold")}>${
                    t.icon ? icon(t.icon) : t.color === "orange" ? `<span class="w-4 h-4 rounded-full bg-[#F37021] text-white flex items-center justify-center text-[7.5px] font-black">A</span>` : ""
                  } ${esc(t.text)}</span>`
                )
                .join("\n              ")}
            </div>` : ""}
          </div>`;

  const visual = centered ? "" : `<div class="lg:col-span-5 relative mt-4 lg:mt-0 ${layout === "image_left" ? "lg:order-first" : ""}">${heroVisual(d)}</div>`;

  return `
    <section id="gioi-thieu"
      class="relative overflow-hidden bg-gradient-to-b from-brand-50/80 via-slate-50 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 pt-8 pb-16 sm:pt-10 sm:pb-20 lg:pt-14 lg:pb-28 transition-colors duration-200">
      <div class="absolute -top-32 -left-32 w-96 h-96 bg-brand-200/50 dark:bg-brand-900/30 rounded-full blur-3xl pointer-events-none animate-glow-pulse"></div>
      <div class="absolute top-1/3 -right-32 w-96 h-96 bg-amber-200/40 dark:bg-amber-900/20 rounded-full blur-3xl pointer-events-none animate-glow-pulse"></div>
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        ${arr(d.top_badges).length ? `<div class="flex flex-wrap items-center ${justify} gap-2.5 mb-6">
          ${arr(d.top_badges).map(topBadge).join("\n          ")}
        </div>` : ""}
        ${centered ? copy : `<div class="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">${copy}${visual}</div>`}
      </div>
    </section>`;
}

/* ---------------- SOCIAL PROOF ---------------- */

const STAT_COLS = { 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" };

function testimonialCard(t, slider) {
  const n = Math.max(0, Math.min(5, Math.round(Number(t.rating) || 5)));
  const stars = `${'<i class="fa-solid fa-star"></i>'.repeat(n)}${'<i class="fa-regular fa-star"></i>'.repeat(5 - n)}`;
  const size = slider ? "snap-start flex-shrink-0 w-[85%] sm:w-[calc(50%-10px)] md:w-[calc(33.333%-14px)] lg:w-[calc(25%-15px)]" : "";
  const initials = String(t.name || "?").split(/\s+/).filter(Boolean).slice(-2).map((w) => w[0]).join("").toUpperCase();
  return `<div class="${size} bg-slate-50 hover:bg-white dark:bg-slate-800/80 dark:hover:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between gap-2 mb-3">
                <div class="text-accent-400 text-xs flex gap-0.5" aria-label="${n}/5 sao">${stars}</div>
                ${t.tag ? `<span ${tone(t.color, "soft", "text-[10px] font-bold px-2 py-0.5 rounded")}>${esc(t.tag)}</span>` : ""}
              </div>
              <p class="text-xs sm:text-sm text-slate-700 dark:text-slate-300 italic leading-relaxed">&ldquo;${esc(t.quote)}&rdquo;</p>
            </div>
            <div class="mt-4 pt-4 border-t border-slate-200/80 dark:border-slate-700 flex items-center gap-3">
              ${t.avatar
                ? `<img src="${safeUrl(t.avatar, "")}" alt="${esc(t.name)}" loading="lazy" ${tone(t.color, "ring", "w-10 h-10 rounded-full object-cover border-2")}>`
                : `<span class="w-10 h-10 rounded-full bg-gradient-to-br from-brand-600 to-indigo-700 text-white font-black text-xs flex items-center justify-center flex-shrink-0">${esc(initials)}</span>`}
              <div class="overflow-hidden">
                <p class="text-xs font-black text-slate-900 dark:text-white truncate">${esc(t.name)}</p>
                ${t.role ? `<p class="text-[10px] text-slate-500 dark:text-slate-400 truncate">${esc(t.role)}</p>` : ""}
                ${t.course ? `<p class="text-[10px] text-emerald-600 font-semibold truncate"><i class="fa-solid fa-circle-check text-[9px]"></i> ${esc(t.course)}</p>` : ""}
              </div>
            </div>
          </div>`;
}

export function renderSocial(d, layout = "slider") {
  const stats = arr(d.stats);
  const tests = arr(d.testimonials);
  const partners = arr(d.partners);
  const slider = layout !== "grid";

  const statsHtml =
    d.show_stats && stats.length
      ? `<div class="grid grid-cols-1 ${STAT_COLS[d.stats_columns] || STAT_COLS[3]} gap-6 lg:gap-8">
          ${stats
            .map((s) => {
              return `<div class="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 text-center hover:shadow-lg transition group">
            <div ${tone(s.color, "soft", "w-12 h-12 mx-auto rounded-xl flex items-center justify-center text-xl mb-4 group-hover:scale-110 transition")}>${icon(s.icon || "fa-solid fa-chart-line")}</div>
            <div class="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center justify-center gap-1">${esc(s.value)}${s.star ? '<span class="text-accent-500 text-2xl"><i class="fa-solid fa-star"></i></span>' : ""}</div>
            ${s.label ? `<p class="text-slate-600 dark:text-slate-300 font-medium text-sm mt-1">${esc(s.label)}</p>` : ""}
            ${s.note ? `<span ${tone(s.color, "soft", "inline-block mt-3 text-xs font-bold px-2.5 py-1 rounded-full")}>${esc(s.note)}</span>` : ""}
          </div>`;
            })
            .join("\n          ")}
        </div>`
      : "";

  const testsHtml =
    d.show_testimonials && tests.length
      ? `<div class="${statsHtml ? "mt-14" : ""} mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            ${d.testimonials_kicker ? `<div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 text-xs font-bold mb-2">
              <i class="fa-solid fa-comments text-accent-500"></i><span>${esc(d.testimonials_kicker)}</span>
            </div>` : ""}
            <h3 class="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">${esc(d.testimonials_title)}</h3>
            ${d.testimonials_subtitle ? `<p class="text-sm text-slate-500 dark:text-slate-400 mt-1">${esc(d.testimonials_subtitle)}</p>` : ""}
          </div>
          ${slider && tests.length > 1 ? `<div class="flex items-center gap-2 self-end md:self-auto">
            <span class="text-xs font-bold text-slate-400 dark:text-slate-500 mr-2 hidden sm:inline">Trượt để xem thêm (${tests.length} đánh giá)</span>
            <button type="button" onclick="scrollTestimonials('prev')" aria-label="Đánh giá trước"
              class="w-10 h-10 rounded-full bg-white dark:bg-slate-800 hover:bg-brand-600 text-slate-700 dark:text-slate-200 hover:text-white border border-slate-200 dark:border-slate-700 shadow-sm transition flex items-center justify-center text-sm font-bold active:scale-95"><i class="fa-solid fa-chevron-left"></i></button>
            <button type="button" onclick="scrollTestimonials('next')" aria-label="Đánh giá tiếp theo"
              class="w-10 h-10 rounded-full bg-white dark:bg-slate-800 hover:bg-brand-600 text-slate-700 dark:text-slate-200 hover:text-white border border-slate-200 dark:border-slate-700 shadow-sm transition flex items-center justify-center text-sm font-bold active:scale-95"><i class="fa-solid fa-chevron-right"></i></button>
          </div>` : ""}
        </div>
        ${slider
          ? `<div id="testimonialsTrack" class="flex gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-6 pt-2 select-none" style="scrollbar-width: thin; scrollbar-color: #cbd5e1 transparent;">
          ${tests.map((t) => testimonialCard(t, true)).join("\n          ")}
        </div>`
          : `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          ${tests.map((t) => testimonialCard(t, false)).join("\n          ")}
        </div>`}`
      : "";

  const partnersHtml =
    d.show_partners && partners.length
      ? `<div class="mt-14 text-center">
          ${d.partners_title ? `<p class="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-6">${esc(d.partners_title)}</p>` : ""}
          <div class="flex flex-wrap items-center justify-center gap-8 sm:gap-12 transition-all duration-300 ${d.partners_grayscale === false ? "" : "opacity-75 grayscale hover:grayscale-0"}">
            ${partners
              .map(
                (p) =>
                  `<span class="text-lg sm:text-xl font-black text-slate-700 dark:text-slate-300 tracking-tighter">${icon(p.icon, "mr-1 text-brand-600 dark:text-brand-400")} ${esc(p.name)}${p.highlight ? `<span ${tone(p.color, "text")}>${esc(p.highlight)}</span>` : ""}</span>`
              )
              .join("\n            ")}
          </div>
        </div>`
      : "";

  return `
    <section id="social-proof" class="py-16 bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          ${d.kicker ? `<span class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-blue-100/80 dark:bg-blue-950/60 text-brand-700 dark:text-brand-300 border border-blue-200/80 dark:border-brand-800/50 shadow-xs">
            ${icon(d.kicker_icon, "text-brand-600 dark:text-brand-400")} ${esc(d.kicker)}
          </span>` : ""}
          <h2 class="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 dark:text-white mt-3.5 tracking-tight leading-tight">
            ${esc(d.title_before)} ${d.title_highlight ? `<span class="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 via-indigo-600 to-accent-500">${esc(d.title_highlight)}</span>` : ""}
          </h2>
          ${d.subtitle ? `<p class="text-slate-600 dark:text-slate-300 text-sm sm:text-base mt-2.5 max-w-2xl mx-auto leading-relaxed">${rich(d.subtitle)}</p>` : ""}
        </div>
        ${statsHtml}
        ${testsHtml}
        ${partnersHtml}
      </div>
    </section>`;
}

/* ---------------- CAM KẾT ---------------- */

const COMMIT_COLS = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" };

// Ô icon trên nền tối: màu nhạt trong suốt + chữ sáng
function darkIcon(color, extra) {
  const c = String(color || "");
  if (HEX.test(c)) return `class="${extra}" style="background-color:${c.toLowerCase()}33;color:${c.toLowerCase()}"`;
  const f = FAMILIES.has(c) ? c : "brand";
  return `class="${extra} bg-${f}-500/20 text-${f}-400"`;
}

export function renderCommitment(d, layout = "cards") {
  const items = arr(d.items);
  const list = layout === "list";
  const cards = items
    .map((it) =>
      list
        ? `<div class="flex items-start gap-4 p-5 rounded-2xl bg-slate-800/60 border border-slate-700/80 hover:border-brand-500 transition">
            <div ${darkIcon(it.color, "w-11 h-11 rounded-xl flex items-center justify-center text-lg flex-shrink-0")}>${icon(it.icon || "fa-solid fa-check")}</div>
            <div>
              <h4 class="text-base font-bold text-white">${esc(it.title)}</h4>
              ${it.desc ? `<p class="text-sm text-slate-400 leading-relaxed mt-1">${rich(it.desc)}</p>` : ""}
            </div>
          </div>`
        : `<div class="p-6 rounded-2xl bg-slate-800/80 border border-slate-700/80 hover:border-brand-500 transition">
            <div ${darkIcon(it.color, "w-10 h-10 rounded-xl flex items-center justify-center text-lg mb-4")}>${icon(it.icon || "fa-solid fa-check")}</div>
            <h4 class="text-base font-bold text-white mb-2">${esc(it.title)}</h4>
            ${it.desc ? `<p class="text-xs text-slate-400 leading-relaxed">${rich(it.desc)}</p>` : ""}
          </div>`
    )
    .join("\n          ");

  return `
    <section id="cam-ket" class="py-16 bg-slate-900 text-slate-300 border-t border-slate-800">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-2xl mx-auto mb-12">
          ${d.kicker ? `<span class="text-accent-400 font-black text-xs uppercase tracking-widest">${esc(d.kicker)}</span>` : ""}
          ${d.title ? `<h2 class="text-2xl sm:text-3xl font-black text-white mt-2">${esc(d.title)}</h2>` : ""}
          ${d.subtitle ? `<p class="text-slate-400 text-sm mt-1">${rich(d.subtitle)}</p>` : ""}
        </div>
        ${items.length ? `<div class="grid grid-cols-1 ${list ? "md:grid-cols-2 max-w-5xl mx-auto gap-4" : `${COMMIT_COLS[d.columns] || COMMIT_COLS[4]} gap-6`} mb-16">
          ${cards}
        </div>` : ""}
      </div>
    </section>`;
}
