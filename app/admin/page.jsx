"use client";

import { useCallback, useEffect, useState } from "react";
import "./admin.css";
import RegistrationsTab from "./RegistrationsTab";
import CategoriesTab from "./CategoriesTab";
import ImageUpload from "./ImageUpload";
import HomepageTab from "./HomepageTab";

const EMPTY_COURSE = {
  code: "",
  title: "",
  card_title: "",
  select_label: "",
  price: 0,
  price_text: "",
  original_price: "",
  duration: "2 buổi (8 tiết)",
  is_combo: false,
  is_active: true,
  sort_order: 10,
  description: "",
  badge: "",
  badge_icon: "fa-solid fa-wand-magic-sparkles text-amber-300",
  ai_icon: "fa-solid fa-robot",
  ai_highlight: "",
  session1: "",
  session2: "",
  image_url: "",
  tag_label: "",
  category_id: "",
  tag_icon: "fa-solid fa-book",
  tag_color: "bg-blue-600/95",
  audience: "",
};

const TAG_COLORS = [
  ["bg-emerald-500/95", "Xanh lá"],
  ["bg-amber-500/95", "Vàng cam"],
  ["bg-purple-600/95", "Tím"],
  ["bg-blue-600/95", "Xanh dương"],
  ["bg-rose-600/95", "Đỏ hồng"],
  ["bg-cyan-600/95", "Xanh ngọc"],
  ["bg-slate-700/95", "Xám đậm"],
];

async function api(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Lỗi ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export default function AdminPage() {
  const [authed, setAuthed] = useState(null);
  const [tab, setTab] = useState("registrations");
  const [toast, setToast] = useState(null);

  const notify = useCallback((msg, type = "ok") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  useEffect(() => {
    api("/api/admin/me").then((d) => setAuthed(d.authed)).catch(() => setAuthed(false));
  }, []);

  const onAuthError = useCallback(
    (e) => {
      if (e.status === 401) setAuthed(false);
      notify(e.message, "err");
    },
    [notify]
  );

  if (authed === null) return <div className="center muted">Đang tải…</div>;
  if (!authed) return <Login onDone={() => setAuthed(true)} />;

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <img src="/LHU_ASU_VI_Small_Ngang.png" alt="" />
          <span>Quản trị nội dung</span>
        </div>
        <nav className="tabs" role="tablist">
          <button role="tab" aria-selected={tab === "registrations"} className={tab === "registrations" ? "on" : ""} onClick={() => setTab("registrations")}>
            <i className="fa-solid fa-inbox" /> Đăng ký
          </button>
          <button role="tab" aria-selected={tab === "home"} className={tab === "home" ? "on" : ""} onClick={() => setTab("home")}>
            <i className="fa-solid fa-house" /> Trang chủ
          </button>
          <button role="tab" aria-selected={tab === "courses"} className={tab === "courses" ? "on" : ""} onClick={() => setTab("courses")}>
            <i className="fa-solid fa-layer-group" /> Mục Khóa Học
          </button>
          <button role="tab" aria-selected={tab === "categories"} className={tab === "categories" ? "on" : ""} onClick={() => setTab("categories")}>
            <i className="fa-solid fa-folder-tree" /> Danh mục
          </button>
          <button role="tab" aria-selected={tab === "pricing"} className={tab === "pricing" ? "on" : ""} onClick={() => setTab("pricing")}>
            <i className="fa-solid fa-tags" /> Bảng Giá
          </button>
        </nav>
        <div className="actions">
          <a className="btn ghost" href="/" target="_blank" rel="noreferrer">
            <i className="fa-solid fa-arrow-up-right-from-square" /> Xem trang chủ
          </a>
          <button
            className="btn ghost"
            onClick={async () => {
              await api("/api/admin/logout", { method: "POST" });
              setAuthed(false);
            }}
          >
            <i className="fa-solid fa-right-from-bracket" /> Đăng xuất
          </button>
        </div>
      </header>

      <main className={`content ${tab === "home" ? "wide" : ""}`}>
        {tab === "registrations" && <RegistrationsTab notify={notify} onError={onAuthError} />}
        {tab === "home" && <HomepageTab notify={notify} onError={onAuthError} />}
        {tab === "courses" && <CoursesTab notify={notify} onError={onAuthError} />}
        {tab === "categories" && <CategoriesTab notify={notify} onError={onAuthError} />}
        {tab === "pricing" && <PricingTab notify={notify} onError={onAuthError} />}
      </main>

      {toast && <div className={`toast ${toast.type}`} role="status">{toast.msg}</div>}
    </div>
  );
}

function Login({ onDone }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="login-wrap">
      <form
        className="login"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setErr("");
          try {
            await api("/api/admin/login", { method: "POST", body: JSON.stringify({ password: pw }) });
            onDone();
          } catch (e2) {
            setErr(e2.message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <img src="/LHU_ASU_VI_Small_Ngang.png" alt="" />
        <h1>Đăng nhập quản trị</h1>
        <label>
          Mật khẩu
          <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus required />
        </label>
        {err && <p className="error">{err}</p>}
        <button className="btn primary" disabled={busy}>{busy ? "Đang kiểm tra…" : "Đăng nhập"}</button>
      </form>
    </div>
  );
}

/* ---------------- Settings helpers ---------------- */

function useSettings(onError) {
  const [rows, setRows] = useState(null);
  const [values, setValues] = useState({});
  const [dirty, setDirty] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await api("/api/admin/settings");
      setRows(data);
      setValues(Object.fromEntries(data.map((r) => [r.setting_key, r.setting_value])));
      setDirty(false);
    } catch (e) {
      onError(e);
    }
  }, [onError]);

  useEffect(() => {
    load();
  }, [load]);

  const set = (k, v) => {
    setValues((p) => ({ ...p, [k]: v }));
    setDirty(true);
  };

  return { rows, values, set, dirty, setDirty, load };
}

function SettingField({ row, value, onChange }) {
  const id = `s_${row.setting_key}`;
  return (
    <label className="field" htmlFor={id}>
      <span>{row.label}</span>
      {row.input_type === "textarea" ? (
        <textarea id={id} rows={Math.max(3, String(value || "").split("\n").length + 1)} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input id={id} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  );
}

function SaveBar({ dirty, busy, onSave, onReset, label = "Lưu thay đổi" }) {
  return (
    <div className={`savebar ${dirty ? "show" : ""}`}>
      <span>{dirty ? "Có thay đổi chưa lưu" : "Đã lưu"}</span>
      <div>
        {onReset && (
          <button className="btn ghost" onClick={onReset} disabled={!dirty || busy}>Hoàn tác</button>
        )}
        <button className="btn primary" onClick={onSave} disabled={!dirty || busy}>
          <i className="fa-solid fa-floppy-disk" /> {busy ? "Đang lưu…" : label}
        </button>
      </div>
    </div>
  );
}

/* ---------------- Pricing tab ---------------- */

function PricingTab({ notify, onError }) {
  const { rows, values, set, dirty, setDirty, load } = useSettings(onError);
  const [busy, setBusy] = useState(false);

  if (!rows) return <div className="muted">Đang tải dữ liệu…</div>;

  const group = (g) => rows.filter((r) => r.setting_group === g);

  const save = async () => {
    setBusy(true);
    try {
      const keys = rows.filter((r) => r.setting_group.startsWith("pricing_")).map((r) => r.setting_key);
      await api("/api/admin/settings", { method: "PUT", body: JSON.stringify(Object.fromEntries(keys.map((k) => [k, values[k]]))) });
      setDirty(false);
      notify("Đã lưu bảng giá");
    } catch (e) {
      onError(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <h2>Bảng Giá</h2>
        <p className="muted">
          Danh sách quyền lợi: mỗi dòng một mục. Thêm <code>[x]</code> ở đầu dòng để hiển thị gạch ngang (quyền lợi không có).
          Dùng <code>**chữ**</code> để in đậm.
        </p>
      </div>
      <div className="grid-2">
        <section className="card">
          <h3><i className="fa-solid fa-user" /> Gói học lẻ</h3>
          {group("pricing_single").map((r) => (
            <SettingField key={r.setting_key} row={r} value={values[r.setting_key]} onChange={(v) => set(r.setting_key, v)} />
          ))}
        </section>
        <section className="card featured">
          <h3><i className="fa-solid fa-crown" /> Gói Combo</h3>
          {group("pricing_combo").map((r) => (
            <SettingField key={r.setting_key} row={r} value={values[r.setting_key]} onChange={(v) => set(r.setting_key, v)} />
          ))}
        </section>
      </div>
      <p className="muted small">
        Lưu ý: giá hiển thị trong ô chọn khóa ở form đăng ký lấy từ tab <b>Mục Khóa Học</b> (trường “Nhãn trong form đăng ký” và “Giá dạng chữ”).
      </p>
      <SaveBar dirty={dirty} busy={busy} onSave={save} onReset={load} />
    </>
  );
}

/* ---------------- Courses tab ---------------- */

function CoursesTab({ notify, onError }) {
  const settings = useSettings(onError);
  const [courses, setCourses] = useState(null);
  const [categories, setCategories] = useState([]);
  const [catFilter, setCatFilter] = useState("all");
  const [editing, setEditing] = useState(null); // course object being edited (id null = new)
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [cs, cats] = await Promise.all([api("/api/admin/courses"), api("/api/admin/categories")]);
      setCourses(cs);
      setCategories(cats);
    } catch (e) {
      onError(e);
    }
  }, [onError]);

  useEffect(() => {
    load();
  }, [load]);

  const saveHeader = async () => {
    setBusy(true);
    try {
      const keys = settings.rows.filter((r) => r.setting_group === "courses_section").map((r) => r.setting_key);
      await api("/api/admin/settings", { method: "PUT", body: JSON.stringify(Object.fromEntries(keys.map((k) => [k, settings.values[k]]))) });
      settings.setDirty(false);
      notify("Đã lưu tiêu đề mục khóa học");
    } catch (e) {
      onError(e);
    } finally {
      setBusy(false);
    }
  };

  const toggleActive = async (c) => {
    try {
      await api(`/api/admin/courses/${c.id}`, { method: "PUT", body: JSON.stringify({ is_active: !c.is_active }) });
      notify(c.is_active ? "Đã ẩn khóa học" : "Đã hiển thị khóa học");
      load();
    } catch (e) {
      onError(e);
    }
  };

  const remove = async (c) => {
    if (!confirm(`Xóa vĩnh viễn "${c.card_title || c.title}"? Thao tác này không thể hoàn tác.\n(Muốn tạm ẩn thì dùng nút "Ẩn".)`)) return;
    try {
      await api(`/api/admin/courses/${c.id}`, { method: "DELETE" });
      notify("Đã xóa khóa học");
      load();
    } catch (e) {
      onError(e);
    }
  };

  if (editing) {
    return (
      <CourseForm
        initial={editing}
        categories={categories}
        onCancel={() => setEditing(null)}
        onSaved={(msg) => {
          notify(msg);
          setEditing(null);
          load();
        }}
        onError={onError}
      />
    );
  }

  return (
    <>
      <div className="page-head row">
        <div>
          <h2>Mục Khóa Học</h2>
          <p className="muted">Tiêu đề mục và các thẻ khóa học hiển thị trên trang chủ.</p>
        </div>
        <button className="btn primary" onClick={() => setEditing({ ...EMPTY_COURSE, id: null })}>
          <i className="fa-solid fa-plus" /> Thêm khóa học
        </button>
      </div>

      <details className="card collapsible">
        <summary><h3><i className="fa-solid fa-heading" /> Tiêu đề mục <span className="muted small">(bấm để chỉnh)</span></h3></summary>
        {settings.rows ? (
          settings.rows
            .filter((r) => r.setting_group === "courses_section")
            .map((r) => (
              <SettingField key={r.setting_key} row={r} value={settings.values[r.setting_key]} onChange={(v) => settings.set(r.setting_key, v)} />
            ))
        ) : (
          <div className="muted">Đang tải…</div>
        )}
        <div className="right">
          <button className="btn primary" onClick={saveHeader} disabled={!settings.dirty || busy}>
            <i className="fa-solid fa-floppy-disk" /> Lưu tiêu đề
          </button>
        </div>
      </details>

      {!courses ? (
        <div className="muted">Đang tải danh sách khóa học…</div>
      ) : (
        <>
        <div className="chips" role="group" aria-label="Lọc theo danh mục">
          {[["all", "Tất cả", courses.length], ...categories.map((k) => [String(k.id), k.name, courses.filter((c) => c.category_id === k.id).length]), ["none", "Chưa phân loại", courses.filter((c) => !c.category_id && !c.is_combo).length]]
            .filter(([v, , n]) => v === "all" || n > 0)
            .map(([v, label, n]) => (
              <button key={v} className={`chip ${catFilter === v ? "on" : ""}`} aria-pressed={catFilter === v} onClick={() => setCatFilter(v)}>
                {label} <span>{n}</span>
              </button>
            ))}
        </div>
        <div className="course-list">
          {courses
            .filter((c) => catFilter === "all" || (catFilter === "none" ? !c.category_id && !c.is_combo : String(c.category_id) === catFilter))
            .map((c) => (
            <article key={c.id} className={`course-row ${c.is_active ? "" : "inactive"}`}>
              <div className="thumb" style={c.image_url ? { backgroundImage: `url("${c.image_url}")` } : undefined}>
                {c.is_combo && <span className="pill gold">COMBO</span>}
              </div>
              <div className="info">
                <div className="meta">
                  <code>{c.code}</code>
                  {c.category_name ? <span className="pill cat"><i className="fa-solid fa-folder" /> {c.category_name}</span> : !c.is_combo && <span className="pill gray">Chưa phân loại</span>}
                  {!c.is_active && <span className="pill gray">Đang ẩn</span>}
                </div>
                <h4>{c.card_title || c.title}</h4>
                <p className="muted small">
                  <b>{c.price_text}</b>
                  {c.duration ? ` · ${c.duration}` : ""}
                  {c.is_combo ? " · không hiển thị thẻ, chỉ dùng trong form đăng ký" : ""}
                </p>
              </div>
              <div className="row-actions">
                {!c.is_combo && c.is_active && (
                  <a className="btn ghost sm" href={`/khoa-hoc/${encodeURIComponent(c.code)}`} target="_blank" rel="noreferrer">
                    <i className="fa-solid fa-arrow-up-right-from-square" /> Xem trang
                  </a>
                )}
                <button className="btn ghost sm" onClick={() => setEditing(c)}>
                  <i className="fa-solid fa-pen" /> Sửa
                </button>
                <button className="btn ghost sm" onClick={() => toggleActive(c)}>
                  <i className={`fa-solid ${c.is_active ? "fa-eye-slash" : "fa-eye"}`} /> {c.is_active ? "Ẩn" : "Hiện"}
                </button>
                <button className="btn danger sm" onClick={() => remove(c)} aria-label="Xóa">
                  <i className="fa-solid fa-trash" />
                </button>
              </div>
            </article>
          ))}
        </div>
        </>
      )}
    </>
  );
}

function CourseForm({ initial, categories = [], onCancel, onSaved, onError }) {
  const [c, setC] = useState(() => {
    const o = { ...EMPTY_COURSE, ...initial };
    for (const k of Object.keys(o)) if (o[k] === null) o[k] = "";
    return o;
  });
  const [busy, setBusy] = useState(false);
  const isNew = !initial.id;
  const set = (k) => (e) => setC((p) => ({ ...p, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { id, created_at, ...body } = c;
      if (isNew) await api("/api/admin/courses", { method: "POST", body: JSON.stringify(body) });
      else await api(`/api/admin/courses/${id}`, { method: "PUT", body: JSON.stringify(body) });
      onSaved(isNew ? "Đã thêm khóa học" : "Đã lưu khóa học");
    } catch (err) {
      onError(err);
    } finally {
      setBusy(false);
    }
  };

  const F = ({ k, label, hint, type = "text", area, req }) => (
    <label className="field">
      <span>
        {label} {req && <em className="req">*</em>}
      </span>
      {area ? (
        <textarea rows={area} value={c[k]} onChange={set(k)} required={req} />
      ) : (
        <input type={type} value={c[k]} onChange={set(k)} required={req} />
      )}
      {hint && <small className="muted">{hint}</small>}
    </label>
  );

  return (
    <form onSubmit={submit}>
      <div className="page-head row">
        <div>
          <button type="button" className="link" onClick={onCancel}>
            <i className="fa-solid fa-arrow-left" /> Quay lại danh sách
          </button>
          <h2>{isNew ? "Thêm khóa học" : `Sửa: ${initial.card_title || initial.title}`}</h2>
        </div>
      </div>

      <div className="grid-2">
        <div className="stack">
        <section className="card">
          <h3><i className="fa-solid fa-id-card" /> Thông tin thẻ khóa học</h3>
          {F({ k: "card_title", label: "Tiêu đề hiển thị trên thẻ", hint: "Để trống sẽ dùng Tên khóa học" })}
          {F({ k: "description", label: "Mô tả ngắn", area: 3, hint: "Dùng **chữ** để in đậm, *chữ* để in nghiêng" })}
          {F({ k: "ai_highlight", label: "Ô “Ứng dụng AI & Copilot thực chiến”", area: 3 })}
          {F({ k: "session1", label: "Nội dung Buổi 1", area: 2, hint: "Phần trước dấu “:” sẽ được in đậm" })}
          {F({ k: "session2", label: "Nội dung Buổi 2", area: 2 })}
          {F({ k: "audience", label: "Đối tượng phù hợp" })}
        </section>

        <section className="card">
          <h3><i className="fa-solid fa-file-lines" /> Trang chi tiết</h3>
          {F({ k: "detail_intro", label: "Giới thiệu khóa học", area: 4, hint: "Mỗi dòng là một đoạn văn" })}
          {F({ k: "detail_outcomes", label: "Bạn sẽ đạt được gì (mỗi dòng 1 ý)", area: 5 })}
          {F({ k: "detail_requirements", label: "Yêu cầu đầu vào (mỗi dòng 1 ý)", area: 3 })}
          {F({ k: "detail_faq", label: "Câu hỏi thường gặp", area: 5, hint: "Mỗi dòng: Câu hỏi | Câu trả lời" })}
          {F({ k: "schedule_text", label: "Lịch khai giảng", hint: "VD: Khai giảng 15/12 · Tối thứ 3 & thứ 5" })}
        </section>

        <section className="card">
          <h3><i className="fa-solid fa-chalkboard-user" /> Giảng viên</h3>
          <p className="muted small" style={{ marginTop: -8 }}>Để trống tên giảng viên thì trang chi tiết sẽ không hiện mục này.</p>
          <div className="grid-2 tight">
            {F({ k: "instructor_name", label: "Họ tên" })}
            {F({ k: "instructor_title", label: "Chức danh" })}
          </div>
          <ImageUpload label="Ảnh đại diện" shape="square" value={c.instructor_avatar} onChange={(v) => setC((p) => ({ ...p, instructor_avatar: v }))} onError={onError} />
          {F({ k: "instructor_bio", label: "Giới thiệu giảng viên", area: 3 })}
        </section>
        </div>

        <div className="stack">
          <section className="card">
            <h3><i className="fa-solid fa-image" /> Ảnh & nhãn</h3>
            <ImageUpload label="Ảnh bìa" value={c.image_url} onChange={(v) => setC((p) => ({ ...p, image_url: v }))} onError={onError} />
            <div className="grid-2 tight">
              {F({ k: "tag_label", label: "Nhãn góc trái", hint: "VD: Khóa 01 • Excel Nâng Cao" })}
              <label className="field">
                <span>Màu nhãn</span>
                <select value={c.tag_color} onChange={set("tag_color")}>
                  {TAG_COLORS.map(([v, n]) => (
                    <option key={v} value={v}>{n}</option>
                  ))}
                  {!TAG_COLORS.some(([v]) => v === c.tag_color) && <option value={c.tag_color}>{c.tag_color || "(mặc định)"}</option>}
                </select>
              </label>
              {F({ k: "tag_icon", label: "Icon nhãn", hint: "Class Font Awesome, VD: fa-solid fa-file-excel" })}
              {F({ k: "duration", label: "Thời lượng" })}
              {F({ k: "badge", label: "Huy hiệu AI (góc dưới ảnh)" })}
              {F({ k: "badge_icon", label: "Icon huy hiệu" })}
              {F({ k: "ai_icon", label: "Icon ô Ứng dụng AI" })}
            </div>
          </section>

          <section className="card">
            <h3><i className="fa-solid fa-money-bill" /> Giá & đăng ký</h3>
            <div className="grid-2 tight">
              <label className="field" style={{ gridColumn: "1 / -1" }}>
                <span>Danh mục</span>
                <select value={c.category_id ?? ""} onChange={set("category_id")}>
                  <option value="">— Chưa phân loại —</option>
                  {categories.map((k) => (
                    <option key={k.id} value={k.id}>{k.name}{k.is_active ? "" : " (đang ẩn)"}</option>
                  ))}
                </select>
                <small className="muted">Quản lý danh sách ở tab “Danh mục”</small>
              </label>
              {F({ k: "code", label: "Mã khóa", req: true, hint: "Không dấu, VD: course_5" })}
              {F({ k: "sort_order", label: "Thứ tự hiển thị", type: "number" })}
              {F({ k: "title", label: "Tên khóa học", req: true })}
              {F({ k: "price_text", label: "Giá dạng chữ", req: true, hint: "VD: 699.000 VNĐ" })}
              {F({ k: "price", label: "Giá (số)", type: "number" })}
              {F({ k: "original_price", label: "Giá gốc (số)", type: "number" })}
            </div>
            {F({ k: "select_label", label: "Nhãn trong form đăng ký", req: true })}
            <div className="checks">
              <label><input type="checkbox" checked={!!c.is_active} onChange={set("is_active")} /> Hiển thị trên trang chủ</label>
              <label><input type="checkbox" checked={!!c.is_combo} onChange={set("is_combo")} /> Là gói Combo (không hiện thẻ)</label>
            </div>
          </section>
        </div>
      </div>

      <div className="savebar show">
        <span>{isNew ? "Khóa học mới" : "Đang chỉnh sửa"}</span>
        <div>
          <button type="button" className="btn ghost" onClick={onCancel}>Hủy</button>
          <button className="btn primary" disabled={busy}>
            <i className="fa-solid fa-floppy-disk" /> {busy ? "Đang lưu…" : "Lưu khóa học"}
          </button>
        </div>
      </div>
    </form>
  );
}
