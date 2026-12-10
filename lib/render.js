// Sinh HTML cho các mục động của trang chủ, giữ nguyên class Tailwind của index.html gốc.

export function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Escape rồi cho phép **in đậm** và *in nghiêng*
export function rich(s) {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/\n/g, "<br>");
}

// "Buổi 1 (4 tiết): nội dung" -> phần trước dấu ":" in đậm
export function sessionLine(s) {
  const i = s.indexOf(":");
  if (i === -1 || i > 40) return rich(s);
  return `<strong>${esc(s.slice(0, i + 1))}</strong> ${rich(s.slice(i + 1).trim())}`;
}

export function iconClass(c, fallback) {
  // chỉ cho phép ký tự hợp lệ của class
  return esc((c || fallback).replace(/[^\w\- /:.\[\]]/g, ""));
}

export function courseUrl(c) {
  return `/khoa-hoc/${encodeURIComponent(c.code)}`;
}

const vnd = (n) => (n == null || n === "" ? "" : Number(n).toLocaleString("vi-VN") + " VNĐ");
const searchText = (...parts) =>
  parts
    .filter(Boolean)
    .join(" ")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .toLowerCase();

// Thẻ khóa học dạng gọn: ảnh, danh mục, tiêu đề, mô tả ngắn, giá, nút.
// Nội dung dài (ô AI, lộ trình buổi học) nằm ở trang chi tiết.
function courseCard(c, { preview, hasDetails, url = courseUrl(c), registerUrl = "#dang-ky", fullTitle = preview }) {
  const title = c.card_title || c.title;
  const code = String(c.code).replace(/[^\w-]/g, "");
  const imageTag = hasDetails ? "a" : "div";
  const description = c.description || (!hasDetails && c.audience ? `Dành cho: ${c.audience}` : "");
  const canRegister = !preview && Boolean(registerUrl);
  return `
          <article data-course data-cat="${esc(c.category_slug || "_khac")}"
            data-search="${esc(searchText(title, c.title, c.description, c.tag_label, c.category_name, c.audience, c.badge))}"
            class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 flex flex-col overflow-hidden group">
            <${imageTag}${hasDetails ? ` href="${url}" tabindex="-1" aria-hidden="true"` : ""} class="relative block aspect-[16/9] overflow-hidden bg-slate-100 dark:bg-slate-800">
              ${c.image_url ? `<img src="${esc(c.image_url)}" alt="" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />` : ""}
              <span class="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent"></span>
              ${c.tag_label ? `<span class="absolute top-2.5 left-2.5 inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold ${iconClass(c.tag_color, "bg-blue-600/95")} text-white shadow-sm">
                <i class="${iconClass(c.tag_icon, "fa-solid fa-book")} mr-1"></i> ${esc(c.tag_label)}</span>` : ""}
              ${c.duration ? `<span class="absolute bottom-2.5 right-2.5 text-[11px] font-bold text-white bg-slate-900/75 backdrop-blur px-2 py-0.5 rounded-full">
                <i class="fa-regular fa-clock mr-1"></i>${esc(c.duration)}</span>` : ""}
              ${c.badge ? `<span class="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-purple-600/90 text-white">
                <i class="${iconClass(c.badge_icon, "fa-solid fa-wand-magic-sparkles text-amber-300")}"></i> ${esc(c.badge)}</span>` : ""}
            </${imageTag}>

            <div class="p-4 sm:p-5 flex-1 flex flex-col">
              ${c.category_name ? `<span class="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400 flex items-center gap-1.5">
                <i class="${iconClass(c.category_icon, "fa-solid fa-folder")}"></i> ${esc(c.category_name)}</span>` : ""}
              <h3 class="mt-1.5 text-base sm:text-lg font-bold leading-snug text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition${fullTitle ? "" : " line-clamp-2"}">
                ${hasDetails ? `<a href="${url}">${esc(title)}</a>` : esc(title)}
              </h3>
              ${description ? `<p class="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">${rich(description)}</p>` : ""}

              ${hasDetails ? `<div class="mt-auto pt-4">
                ${c.price_text || c.original_price ? `<div class="mb-3 flex items-baseline gap-2 flex-wrap">
                  <span class="text-lg font-black text-slate-900 dark:text-white">${esc(c.price_text)}</span>
                  ${c.original_price ? `<span class="text-xs text-slate-400 line-through">${esc(vnd(c.original_price))}</span>` : ""}
                </div>` : ""}
                <div class="grid ${canRegister ? "grid-cols-2" : ""} gap-2">
                  <a href="${url}" aria-label="Xem chi tiết: ${esc(title)}" class="text-center text-sm font-bold py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-brand-600 hover:text-brand-600 dark:hover:text-brand-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 transition">Xem chi tiết</a>
                  ${canRegister ? `<a href="${esc(registerUrl)}"${registerUrl === "#dang-ky" ? ` onclick="var s=document.getElementById('course_select');if(s)s.value='${code}'"` : ""}
                    aria-label="Đăng ký: ${esc(title)}" class="text-center text-sm font-bold py-2 rounded-lg bg-brand-600 text-white hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 transition">Đăng ký</a>` : ""}
                </div>
              </div>` : ""}
            </div>
          </article>`;
}

export function renderFeaturedAiCards(courses, openCourses = []) {
  const openCodes = new Set(openCourses.filter((course) => !course.is_combo).map(({ code }) => String(code).trim().toUpperCase()));
  return courses.map((course) => courseCard({ ...course, duration: `${course.sessions} buổi` }, {
    hasDetails: true,
    fullTitle: true,
    url: `/lo-trinh#${encodeURIComponent(course.code)}`,
    registerUrl: openCodes.has(course.code) ? `/dang-ky/${encodeURIComponent(course.code)}` : null,
  })).join("\n");
}

function chip(value, label, count, icon, pressed) {
  return `<button type="button" data-filter="${esc(value)}" aria-pressed="${pressed}"
            class="inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-bold border transition whitespace-nowrap
              border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-brand-600 hover:text-brand-600
              aria-pressed:bg-brand-600 aria-pressed:border-brand-600 aria-pressed:text-white dark:aria-pressed:text-white">
            ${icon ? `<i class="${iconClass(icon, "fa-solid fa-folder")} text-xs"></i>` : ""}${esc(label)}
            <span class="text-[11px] font-black px-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">${count}</span>
          </button>`;
}

export function renderCoursesSection(courses, s, categories = [], { preview = false, date } = {}) {
  const list = courses.filter((c) => !c.is_combo);
  const cards = list.map((course) => courseCard(course, { preview, hasDetails: !preview || Boolean(date) })).join("\n");
  const previewNote = date ? `Bản sao từ trang gốc ngày ${date}.` : "Danh sách xem trước từ nội dung mặc định.";

  // Chỉ hiện danh mục đang có khóa học
  const counts = {};
  for (const c of list) counts[c.category_slug || "_khac"] = (counts[c.category_slug || "_khac"] || 0) + 1;
  const chips = [
    chip("all", "Tất cả", list.length, "fa-solid fa-border-all", true),
    ...categories.filter((cat) => counts[cat.slug]).map((cat) => chip(cat.slug, cat.name, counts[cat.slug], cat.icon, false)),
    ...(counts._khac ? [chip("_khac", "Khác", counts._khac, "fa-solid fa-ellipsis", false)] : []),
  ].join("\n");

  return `
    <section id="khoa-hoc" class="py-16 sm:py-20 bg-slate-50 dark:bg-slate-950 transition-colors duration-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-3xl mx-auto mb-10">
          <span
            class="text-brand-600 dark:text-brand-400 font-extrabold text-sm uppercase tracking-wider bg-blue-100/70 dark:bg-blue-950/60 px-3.5 py-1 rounded-full">
            ${esc(s.courses_kicker)}
          </span>
          <h2 class="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white mt-3 tracking-tight">
            ${esc(s.courses_title)}
          </h2>
          <p class="text-slate-600 dark:text-slate-300 text-base sm:text-lg mt-3">
            ${rich(s.courses_subtitle)}
          </p>
          ${preview ? `<p class="mt-3 text-sm text-slate-500 dark:text-slate-400">${esc(previewNote)}</p>` : ""}
        </div>

        <div class="flex flex-col lg:flex-row lg:items-center gap-3 mb-6">
          <div class="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 lg:flex-wrap" role="group" aria-label="Lọc theo danh mục">
            ${chips}
          </div>
          <label class="relative lg:ml-auto lg:w-72 flex-shrink-0">
            <span class="sr-only">Tìm khóa học</span>
            <i class="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
            <input type="search" data-course-search placeholder="Tìm khóa học..."
              class="w-full pl-10 pr-4 py-2.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-brand-600 focus:border-brand-600 outline-none transition">
          </label>
        </div>

        <p class="text-sm text-slate-500 dark:text-slate-400 mb-4" aria-live="polite" data-course-count>Hiển thị ${list.length} khóa học</p>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
${cards}
        </div>

        <div data-course-empty class="hidden text-center py-14 text-slate-500 dark:text-slate-400">
          <i class="fa-regular fa-folder-open text-3xl opacity-60"></i>
          <p class="mt-3 font-semibold">Không tìm thấy khóa học phù hợp.</p>
          <button type="button" data-course-reset class="mt-3 text-sm font-bold text-brand-600 dark:text-brand-400 hover:underline">Xem tất cả khóa học</button>
        </div>
      </div>
      <script>
      (function () {
        var root = document.getElementById('khoa-hoc');
        if (!root) return;
        var chips = root.querySelectorAll('[data-filter]');
        var cards = root.querySelectorAll('[data-course]');
        var input = root.querySelector('[data-course-search]');
        var empty = root.querySelector('[data-course-empty]');
        var countEl = root.querySelector('[data-course-count]');
        var norm = function (s) { return (s || '').normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').replace(/đ/g, 'd').toLowerCase().trim(); };
        var params = new URLSearchParams(location.search);
        var current = params.get('danh-muc') || 'all';
        if (!root.querySelector('[data-filter="' + current.replace(/"/g, '') + '"]')) current = 'all';

        function apply() {
          var q = norm(input.value), shown = 0;
          cards.forEach(function (c) {
            var ok = (current === 'all' || c.dataset.cat === current) && (!q || c.dataset.search.indexOf(q) !== -1);
            c.classList.toggle('hidden', !ok);
            if (ok) shown++;
          });
          chips.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.filter === current ? 'true' : 'false'); });
          empty.classList.toggle('hidden', shown > 0);
          countEl.textContent = 'Hiển thị ' + shown + ' khóa học';
          var p = new URLSearchParams(location.search);
          if (current === 'all') p.delete('danh-muc'); else p.set('danh-muc', current);
          history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : '') + location.hash);
        }
        chips.forEach(function (b) { b.addEventListener('click', function () { current = b.dataset.filter; apply(); }); });
        input.addEventListener('input', apply);
        root.querySelector('[data-course-reset]').addEventListener('click', function () { current = 'all'; input.value = ''; apply(); });
        apply();
      })();
      </script>
    </section>`;
}

// Mỗi dòng 1 quyền lợi; dòng bắt đầu bằng [x] = gạch ngang (không có)
function featureLines(text) {
  return String(text || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => (l.startsWith("[x]") ? { off: true, text: l.slice(3).trim() } : { off: false, text: l }));
}

export function renderPricingCards(s, { preview = false } = {}) {
  const single = featureLines(s.single_features)
    .map((f) =>
      f.off
        ? `
                <li class="flex items-center gap-3 text-slate-400 dark:text-slate-500 line-through">
                  <i class="fa-solid fa-xmark text-slate-400 dark:text-slate-500"></i>
                  <span>${rich(f.text)}</span>
                </li>`
        : `
                <li class="flex items-center gap-3">
                  <i class="fa-solid fa-check text-emerald-500"></i>
                  <span>${rich(f.text)}</span>
                </li>`
    )
    .join("");

  const combo = featureLines(s.combo_features)
    .map((f) => {
      const gift = /quà tặng/i.test(f.text);
      // "Tiêu đề: nội dung" ở dòng đầu -> in đậm phần tiêu đề (giống bản gốc)
      const i = f.text.indexOf(":");
      const body = !gift && i > 0 && i < 40 ? `<strong>${esc(f.text.slice(0, i + 1))}</strong> ${rich(f.text.slice(i + 1).trim())}` : rich(f.text);
      return gift
        ? `
                <li class="flex items-center gap-3">
                  <i class="fa-solid fa-gift text-accent-400 animate-pulse"></i>
                  <span class="text-accent-300 font-bold">${body}</span>
                </li>`
        : `
                <li class="flex items-center gap-3${f.off ? " line-through opacity-60" : ""}">
                  <i class="fa-solid fa-circle-check text-accent-400"></i>
                  <span>${body}</span>
                </li>`;
    })
    .join("");

  return `
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch max-w-5xl mx-auto">
          <div
            class="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-md flex flex-col justify-between hover:shadow-xl transition">
            <div>
              <div class="flex justify-between items-center mb-4">
                <span
                  class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full">
                  ${esc(s.single_badge)}
                </span>
                ${s.single_discount_badge ? `<span
                  class="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded">
                  ${esc(s.single_discount_badge)}
                </span>` : ""}
              </div>
              <h3 class="text-2xl font-black text-slate-900 dark:text-white">${esc(s.single_title)}</h3>
              <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">${rich(s.single_subtitle)}</p>

              <div class="mt-6 flex items-baseline gap-3">
                ${preview && !s.single_price_number ? '<p class="text-sm font-semibold text-slate-600 dark:text-slate-300">Chưa tải học phí</p>' : `<span class="text-4xl font-black text-slate-900 dark:text-white tracking-tight">${esc(s.single_price_number)} <span
                    class="text-lg font-bold">VNĐ</span></span>`}
                ${s.single_original_price ? `<span class="text-slate-400 line-through text-base">${esc(s.single_original_price)}</span>` : ""}
              </div>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">${esc(s.single_duration_note)}</p>

              <ul class="mt-8 space-y-3.5 text-sm text-slate-700 dark:text-slate-300">${single}
              </ul>
            </div>

            ${preview ? "" : `<div class="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
              <a href="#dang-ky" onclick="selectCourse('single')"
                class="w-full inline-flex items-center justify-center py-3.5 px-6 rounded-xl font-bold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950/50 hover:bg-brand-100 dark:hover:bg-brand-900/60 border border-brand-200 dark:border-brand-800 transition text-center">
                ${esc(s.single_cta_text)}
              </a>
            </div>`}
          </div>

          <div
            class="bg-gradient-to-b from-brand-900 to-indigo-950 text-white rounded-3xl p-8 border-2 border-accent-400 shadow-2xl flex flex-col justify-between relative overflow-hidden transform lg:-translate-y-2">
            ${s.combo_ribbon ? `<div
              class="absolute -right-12 top-7 bg-accent-500 text-slate-900 text-xs font-black py-1.5 px-12 rotate-45 shadow-md">
              ${esc(s.combo_ribbon)}
            </div>` : ""}

            <div>
              <div class="flex justify-between items-center mb-4">
                <span
                  class="text-xs font-bold uppercase tracking-wider text-amber-300 bg-amber-400/20 px-3 py-1 rounded-full border border-amber-400/30">
                  ${esc(s.combo_badge)}
                </span>
              </div>
              <h3 class="text-2xl sm:text-3xl font-black text-white">${esc(s.combo_title)}</h3>
              <p class="text-sm text-brand-200 mt-1">${rich(s.combo_subtitle)}</p>

              <div class="mt-6 flex items-baseline gap-3">
                ${preview && !s.combo_price_number ? '<p class="text-sm font-semibold text-slate-200">Chưa tải học phí</p>' : `<span class="text-4xl sm:text-5xl font-black text-accent-400 tracking-tight">${esc(s.combo_price_number)} <span
                    class="text-lg font-bold">VNĐ</span></span>`}
                ${s.combo_original_price ? `<span class="text-slate-400 line-through text-base">${esc(s.combo_original_price)}</span>` : ""}
              </div>
              ${s.combo_savings_text ? `<p class="text-xs text-emerald-400 font-bold mt-1">${esc(s.combo_savings_text)}</p>` : ""}

              <ul class="mt-8 space-y-3.5 text-sm text-slate-200">${combo}
              </ul>
            </div>

            ${preview ? "" : `<div class="mt-8 pt-6 border-t border-indigo-800/80">
              <a href="#dang-ky" onclick="selectCourse('combo')"
                class="btn-shine w-full inline-flex items-center justify-center py-4 px-6 rounded-xl font-black text-slate-900 bg-accent-400 hover:bg-accent-300 shadow-xl shadow-amber-500/30 transition text-center text-lg animate-pulse-subtle">
                <i class="fa-solid fa-cart-shopping mr-2"></i> ${esc(s.combo_cta_text)}
              </a>
            </div>`}
          </div>
        </div>`;
}

export function renderCourseOptions(courses) {
  const firstCombo = courses.find((c) => c.is_combo);
  return courses
    .map(
      (c) =>
        `                  <option value="${esc(c.code)}" data-price="${esc(c.price_text)}"${c.is_combo ? ' data-combo="1"' : ""}${c === firstCombo ? " selected" : ""}>${esc(c.select_label)}</option>`
    )
    .join("\n");
}
