"use client";

import { useCallback, useEffect, useState } from "react";

const EMPTY = { id: null, name: "", slug: "", icon: "fa-solid fa-folder", description: "", sort_order: 10, is_active: true };

const ICONS = [
  "fa-solid fa-chart-line",
  "fa-solid fa-bullhorn",
  "fa-solid fa-sitemap",
  "fa-solid fa-laptop-code",
  "fa-solid fa-robot",
  "fa-solid fa-file-excel",
  "fa-solid fa-palette",
  "fa-solid fa-briefcase",
  "fa-solid fa-language",
  "fa-solid fa-folder",
];

async function api(url, options = {}) {
  const res = await fetch(url, { ...options, headers: { "Content-Type": "application/json" } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || `Lỗi ${res.status}`), { status: res.status });
  return data;
}

const slugify = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export default function CategoriesTab({ notify, onError }) {
  const [rows, setRows] = useState(null);
  const [form, setForm] = useState(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setRows(await api("/api/admin/categories"));
    } catch (e) {
      onError(e);
    }
  }, [onError]);

  useEffect(() => {
    load();
  }, [load]);

  const open = (row) => {
    setForm(row ? { ...EMPTY, ...row, description: row.description || "", icon: row.icon || "" } : { ...EMPTY });
    setSlugTouched(!!row);
  };

  const set = (k) => (e) => {
    const v = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [k]: v, ...(k === "name" && !slugTouched ? { slug: slugify(v) } : {}) }));
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { id, name, slug, icon, description, sort_order, is_active } = form;
      const body = JSON.stringify({ name, slug, icon, description, sort_order, is_active });
      if (id) await api(`/api/admin/categories/${id}`, { method: "PUT", body });
      else await api("/api/admin/categories", { method: "POST", body });
      notify(id ? "Đã lưu danh mục" : "Đã thêm danh mục");
      setForm(null);
      load();
    } catch (err) {
      onError(err);
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (row) => {
    try {
      await api(`/api/admin/categories/${row.id}`, { method: "PUT", body: JSON.stringify({ is_active: !row.is_active }) });
      notify(row.is_active ? "Đã ẩn danh mục" : "Đã hiện danh mục");
      load();
    } catch (e) {
      onError(e);
    }
  };

  const remove = async (row) => {
    const extra = row.course_count ? `\n${row.course_count} khóa học trong danh mục sẽ chuyển về "Chưa phân loại".` : "";
    if (!confirm(`Xóa vĩnh viễn danh mục "${row.name}"?${extra}\nThao tác này không thể hoàn tác.`)) return;
    try {
      await api(`/api/admin/categories/${row.id}`, { method: "DELETE" });
      notify("Đã xóa danh mục");
      load();
    } catch (e) {
      onError(e);
    }
  };

  return (
    <>
      <div className="page-head row">
        <div>
          <h2>Danh mục khóa học</h2>
          <p className="muted">Dùng để nhóm khóa học và hiện thanh lọc “Tất cả / theo danh mục” trên trang chủ. Danh mục không có khóa học nào sẽ tự ẩn khỏi thanh lọc.</p>
        </div>
        <button className="btn primary" onClick={() => open(null)}>
          <i className="fa-solid fa-plus" /> Thêm danh mục
        </button>
      </div>

      {form && (
        <form className="card cat-form" onSubmit={save}>
          <h3><i className="fa-solid fa-folder-plus" /> {form.id ? `Sửa danh mục: ${form.name}` : "Danh mục mới"}</h3>
          <div className="grid-2 tight">
            <label className="field">
              <span>Tên danh mục <em className="req">*</em></span>
              <input value={form.name} onChange={set("name")} required autoFocus placeholder="VD: Phân tích dữ liệu" />
            </label>
            <label className="field">
              <span>Đường dẫn (slug)</span>
              <input value={form.slug} onChange={(e) => { setSlugTouched(true); set("slug")(e); }} placeholder="phan-tich-du-lieu" />
              <small className="muted">Dùng trong link lọc: /?danh-muc={form.slug || "…"}</small>
            </label>
          </div>
          <div className="field">
            <span>Biểu tượng</span>
            <div className="icon-pick" role="radiogroup" aria-label="Chọn biểu tượng">
              {ICONS.map((ic) => (
                <button type="button" key={ic} role="radio" aria-checked={form.icon === ic} className={form.icon === ic ? "on" : ""} onClick={() => setForm((f) => ({ ...f, icon: ic }))} title={ic}>
                  <i className={ic} />
                </button>
              ))}
              <input value={form.icon} onChange={set("icon")} placeholder="hoặc nhập class Font Awesome" aria-label="Class biểu tượng" />
            </div>
          </div>
          <div className="grid-2 tight">
            <label className="field">
              <span>Mô tả ngắn (tùy chọn)</span>
              <input value={form.description} onChange={set("description")} />
            </label>
            <label className="field">
              <span>Thứ tự hiển thị</span>
              <input type="number" value={form.sort_order} onChange={set("sort_order")} />
            </label>
          </div>
          <div className="checks">
            <label><input type="checkbox" checked={!!form.is_active} onChange={set("is_active")} /> Hiển thị trên trang chủ</label>
          </div>
          <div className="right" style={{ gap: 8 }}>
            <button type="button" className="btn ghost" onClick={() => setForm(null)}>Hủy</button>
            <button className="btn primary" disabled={busy}><i className="fa-solid fa-floppy-disk" /> {busy ? "Đang lưu…" : "Lưu danh mục"}</button>
          </div>
        </form>
      )}

      {!rows ? (
        <div className="muted">Đang tải…</div>
      ) : rows.length === 0 ? (
        <div className="card muted" style={{ textAlign: "center" }}>Chưa có danh mục nào. Bấm “Thêm danh mục” để tạo.</div>
      ) : (
        <div className="cat-list">
          {rows.map((r) => (
            <article key={r.id} className={`cat-row ${r.is_active ? "" : "inactive"}`}>
              <span className="cat-icon"><i className={r.icon || "fa-solid fa-folder"} /></span>
              <div className="info">
                <h4>{r.name} {!r.is_active && <span className="pill gray">Đang ẩn</span>}</h4>
                <p className="muted small">
                  <code>{r.slug}</code> · {r.course_count} khóa học{r.course_count !== r.active_count ? ` (${r.active_count} đang hiện)` : ""}
                  {r.description ? ` · ${r.description}` : ""}
                </p>
              </div>
              <div className="row-actions">
                {r.is_active && r.active_count > 0 && (
                  <a className="btn ghost sm" href={`/?danh-muc=${encodeURIComponent(r.slug)}#khoa-hoc`} target="_blank" rel="noreferrer">
                    <i className="fa-solid fa-arrow-up-right-from-square" /> Xem
                  </a>
                )}
                <button className="btn ghost sm" onClick={() => open(r)}><i className="fa-solid fa-pen" /> Sửa</button>
                <button className="btn ghost sm" onClick={() => toggle(r)}>
                  <i className={`fa-solid ${r.is_active ? "fa-eye-slash" : "fa-eye"}`} /> {r.is_active ? "Ẩn" : "Hiện"}
                </button>
                <button className="btn danger sm" onClick={() => remove(r)} aria-label={`Xóa danh mục ${r.name}`}><i className="fa-solid fa-trash" /></button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
