// Thông tin liên hệ trong footer + hộp Hotline nổi (lấy từ site_settings nhóm "contact")
import { esc } from "./render";

// "0911.132.826" -> "0911132826" (giữ dấu + ở đầu nếu có)
export const telOf = (s) => String(s || "").trim().replace(/(?!^\+)[^\d]/g, "");

const httpUrl = (u) => (/^https?:\/\/[^\s"'<>]+$/i.test(String(u || "").trim()) ? String(u).trim() : "");
const hostOf = (u) => u.replace(/^https?:\/\//i, "").replace(/\/$/, "");
const isEmail = (e) => /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(String(e || "").trim());

function item(iconCls, label, body) {
  return `<li class="flex items-start gap-2.5">
              <i class="${iconCls} mt-0.5"></i>
              <div>
                <span class="block text-slate-300 font-bold">${label}</span>
                ${body}
              </div>
            </li>`;
}

export function renderContactList(c) {
  const phones = [
    c.hotline_phone && telOf(c.hotline_phone)
      ? `<a href="tel:${esc(telOf(c.hotline_phone))}" class="hover:text-white transition font-mono font-bold text-accent-400">${esc(c.hotline_phone)}</a>`
      : "",
    c.contact_phone2 && telOf(c.contact_phone2)
      ? `<a href="tel:${esc(telOf(c.contact_phone2))}" class="hover:text-white transition font-mono">${esc(c.contact_phone2)}</a>`
      : "",
  ].filter(Boolean);
  const site = httpUrl(c.contact_website);
  const rows = [
    phones.length ? item("fa-solid fa-phone text-accent-400", "Hotline &amp; Điện thoại:", phones.join('\n                <span class="text-slate-500"> / </span>\n                ')) : "",
    isEmail(c.contact_email)
      ? item("fa-regular fa-envelope text-brand-400", "Email Tuyển Sinh / Học Vụ:", `<a href="mailto:${esc(c.contact_email.trim())}" class="hover:text-white transition">${esc(c.contact_email.trim())}</a>`)
      : "",
    site
      ? item("fa-solid fa-globe text-cyan-400", "Website Chính Thức:", `<a href="${esc(site)}" target="_blank" rel="noopener noreferrer" class="hover:text-white text-brand-300 underline">${esc(hostOf(site))}</a>`)
      : "",
    c.contact_address ? item("fa-solid fa-location-dot text-emerald-400", "Địa Chỉ:", `<span>${esc(c.contact_address)}</span>`) : "",
  ].filter(Boolean);
  return `<ul class="space-y-2.5 text-xs">
            ${rows.join("\n            ")}
          </ul>`;
}

export function renderSocialLinks(c) {
  const links = [
    [httpUrl(c.contact_website), "fa-solid fa-globe", "Website"],
    [httpUrl(c.social_facebook), "fa-brands fa-facebook-f", "Facebook"],
    [httpUrl(c.social_youtube), "fa-brands fa-youtube", "YouTube"],
    [httpUrl(c.social_tiktok), "fa-brands fa-tiktok", "TikTok"],
    [httpUrl(c.social_zalo), "fa-solid fa-comment-dots", "Zalo"],
  ].filter(([u]) => u);
  if (!links.length) return "";
  return `<div class="flex items-center gap-3 text-slate-400 pt-1">
            ${links
              .map(
                ([u, ic, name]) =>
                  `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer" aria-label="${name}" class="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-brand-600 hover:text-white transition"><i class="${ic} text-xs"></i></a>`
              )
              .join("\n            ")}
          </div>`;
}

export function renderCopyrightWebsite(c) {
  const site = httpUrl(c.contact_website);
  return site ? `<span>Website: <a href="${esc(site)}" class="text-brand-400 underline">${esc(hostOf(site))}</a></span>` : "";
}

// Thay các chỗ chèn liên hệ trong template
export function applyContact(page, c) {
  const tel = telOf(c.hotline_phone);
  return page
    .replace("<!--@@CONTACT_LIST@@-->", () => renderContactList(c))
    .replace("<!--@@SOCIAL_LINKS@@-->", () => renderSocialLinks(c))
    .replace("<!--@@COPYRIGHT_WEBSITE@@-->", () => renderCopyrightWebsite(c))
    .replaceAll("@@C:hotline_label@@", esc(c.hotline_label || "Hotline"))
    .replaceAll("@@C:hotline_phone@@", esc(c.hotline_phone || ""))
    .replaceAll("@@C:hotline_tel@@", esc(tel));
}
