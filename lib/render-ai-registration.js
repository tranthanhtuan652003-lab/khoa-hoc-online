import { esc } from "./render.js";
import { safeUrl } from "./render-sections.js";

const inputClass = "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-3 text-base text-slate-900 placeholder:text-slate-500 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/35 disabled:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-400 dark:disabled:bg-slate-900";
const linkClass = "inline-flex min-h-11 items-center gap-2 rounded-md font-semibold text-brand-700 underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600 dark:text-brand-300";

function registrationField({ id, label, type, autocomplete, placeholder, maxLength }) {
  return `<div class="min-w-0">
    <label for="${id}" class="mb-1.5 block text-sm font-semibold text-slate-800 dark:text-slate-200">${label} <span aria-hidden="true" class="text-red-700 dark:text-red-400">*</span></label>
    <div class="relative">
      <input type="${type}" id="${id}" name="${id}" autocomplete="${autocomplete}" placeholder="${placeholder}" maxlength="${maxLength}" required class="${inputClass}">
    </div>
  </div>`;
}

export function renderAiRegistration(course, { available, priceText, contactUrl } = {}) {
  const code = esc(course.code);
  const title = esc(course.title);
  const detailUrl = `/lo-trinh#${esc(encodeURIComponent(course.code))}`;
  const consultationUrl = safeUrl(contactUrl, "/lo-trinh#tu-van-lo-trinh");
  const unavailable = !available;
  const status = unavailable ? `<div id="ai-registration-status" class="mb-5 rounded-lg border border-amber-300/70 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-700/70 dark:bg-amber-950/40 dark:text-amber-100">
    <p class="font-semibold">Khóa học chưa mở đăng ký trực tuyến.</p>
    <p class="mt-1">Bạn có thể liên hệ Khoa để hỏi về đợt khai giảng.</p>
    <a class="${linkClass} mt-1" href="${consultationUrl}">Liên hệ tư vấn</a>
  </div>` : "";
  const price = available && priceText ? `<div>
    <dt class="text-sm font-medium text-slate-600 dark:text-slate-300">Học phí</dt>
    <dd class="mt-0.5 font-semibold text-slate-900 dark:text-white">${esc(priceText)}</dd>
  </div>` : "";

  return `
<section id="dang-ky" class="scroll-mt-24 border-b border-slate-200 dark:border-slate-800" aria-labelledby="ai-course-title">
  <div class="mx-auto max-w-6xl px-4 pb-12 pt-5 sm:px-8 sm:pb-16 sm:pt-7">
    <a class="${linkClass} mb-3 text-sm" href="${detailUrl}">
      <span aria-hidden="true">←</span> Quay lại chi tiết khóa học
    </a>
    <div class="grid items-start gap-5 lg:grid-cols-[5fr_7fr] lg:gap-8">
      <div class="min-w-0 rounded-2xl border border-slate-200 bg-brand-50/70 p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-7">
        <p class="text-sm font-semibold text-brand-700 dark:text-brand-300">Đăng ký khóa học</p>
        <h1 id="ai-course-title" class="mt-2 break-words text-2xl font-extrabold leading-tight tracking-tight text-slate-950 dark:text-white sm:text-3xl">${title}</h1>
        <dl class="mt-5 space-y-3 border-t border-slate-200 pt-4 dark:border-slate-700">
          <div>
            <dt class="text-sm font-medium text-slate-600 dark:text-slate-300">Mã khóa học</dt>
            <dd class="mt-0.5 font-mono font-semibold text-slate-900 dark:text-white">${code}</dd>
          </div>
          <div>
            <dt class="text-sm font-medium text-slate-600 dark:text-slate-300">Thời lượng</dt>
            <dd class="mt-0.5 font-semibold text-slate-900 dark:text-white">${esc(course.sessions)} buổi · 3 giờ mỗi buổi</dd>
          </div>
          <div>
            <dt class="text-sm font-medium text-slate-600 dark:text-slate-300">Hình thức học</dt>
            <dd class="mt-0.5 font-semibold text-slate-900 dark:text-white">Trực tiếp tại phòng máy của Khoa CNTT, Trường Đại học Lạc Hồng</dd>
          </div>
          ${price}
        </dl>
      </div>

      <form id="courseRegisterForm" data-ai-registration method="post" action="/api/register" onsubmit="handleFormSubmit(event)" aria-labelledby="ai-student-info"${unavailable ? ' aria-describedby="ai-registration-status"' : ""} class="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
        <h2 id="ai-student-info" class="mb-4 text-xl font-bold text-slate-950 dark:text-white">Thông tin học viên</h2>
        ${status}
        <fieldset class="min-w-0 space-y-4"${unavailable ? " disabled" : ""}>
          <legend class="sr-only">Họ tên và thông tin liên hệ</legend>
          <div hidden>
            <label for="course_select">Khóa học</label>
            <select id="course_select" name="course_select">
              <option value="${code}" data-price="${esc(priceText)}" selected>${title}</option>
            </select>
            <label><input type="radio" name="learning_mode" value="offline" checked> Học trực tiếp</label>
          </div>
          <div aria-hidden="true" class="absolute -left-[10000px] h-px w-px overflow-hidden">
            <label>Website <input type="text" name="website" tabindex="-1" autocomplete="off"></label>
          </div>
          ${registrationField({ id: "fullname", label: "Họ và tên", type: "text", autocomplete: "name", placeholder: "Nguyễn Văn An", maxLength: 200 })}
          <div class="grid gap-4 sm:grid-cols-2">
            ${registrationField({ id: "phone", label: "Số điện thoại (Zalo)", type: "tel", autocomplete: "tel", placeholder: "0912 345 678", maxLength: 30 })}
            ${registrationField({ id: "email", label: "Email", type: "email", autocomplete: "email", placeholder: "email@vidu.com", maxLength: 200 })}
          </div>
          <button type="submit"${unavailable ? " disabled" : ""} class="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-800 px-5 py-3 font-bold text-white hover:bg-brand-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-600 dark:bg-brand-700 dark:hover:bg-brand-600 dark:disabled:bg-slate-800 dark:disabled:text-slate-300">
            Gửi đăng ký
          </button>
        </fieldset>
        <div id="formErrorMessage" role="alert" tabindex="-1" class="hidden mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200"></div>
        <div id="formSuccessMessage" role="status" class="hidden mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"></div>
      </form>
    </div>
  </div>
</section>`;
}
