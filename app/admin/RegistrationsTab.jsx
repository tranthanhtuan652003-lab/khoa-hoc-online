"use client";

import { useCallback, useEffect, useState } from "react";

const STATUS_STYLE = {
  "Mới đăng ký": "st-new",
  "Đã liên hệ": "st-contact",
  "Đã xác nhận": "st-confirm",
  "Đã thanh toán": "st-paid",
  "Đã hủy": "st-cancel",
};

async function api(url, options = {}) {
  const res = await fetch(url, { ...options, headers: { "Content-Type": "application/json" } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || `Lỗi ${res.status}`), { status: res.status });
  return data;
}

// created_at do SQL Server (múi giờ VN) ghi bằng SYSDATETIME(); driver mssql đọc nó như UTC,
// nên hiển thị với timeZone "UTC" để ra đúng giờ Việt Nam.
const fmtTime = (t) =>
  new Date(t).toLocaleString("vi-VN", { timeZone: "UTC", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

export default function RegistrationsTab({ notify, onError }) {
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [open, setOpen] = useState(null); // id đang mở ghi chú

  const query = new URLSearchParams({ q: search, status, page: String(page), pageSize: "20" }).toString();

  const load = useCallback(async () => {
    try {
      setData(await api(`/api/admin/registrations?${query}`));
    } catch (e) {
      onError(e);
    }
  }, [query, onError]);

  useEffect(() => {
    load();
  }, [load]);

  // tìm kiếm sau khi ngừng gõ 350ms
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(q.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [q]);

  const update = async (r, patch, msg) => {
    try {
      const row = await api(`/api/admin/registrations/${r.id}`, { method: "PUT", body: JSON.stringify(patch) });
      setData((d) => ({ ...d, rows: d.rows.map((x) => (x.id === r.id ? row : x)) }));
      notify(msg);
      if (patch.status) load(); // cập nhật số liệu thống kê
    } catch (e) {
      onError(e);
    }
  };

  const remove = async (r) => {
    if (!confirm(`Xóa vĩnh viễn đăng ký ${r.reg_code} của ${r.fullname}? Thao tác này không thể hoàn tác.`)) return;
    try {
      await api(`/api/admin/registrations/${r.id}`, { method: "DELETE" });
      notify("Đã xóa đăng ký");
      load();
    } catch (e) {
      onError(e);
    }
  };

  const statuses = data?.statuses || Object.keys(STATUS_STYLE);
  const total = data ? Object.values(data.stats).reduce((a, b) => a + b, 0) : 0;
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <>
      <div className="page-head row">
        <div>
          <h2>Đăng ký học</h2>
          <p className="muted">Thông tin học viên gửi từ form “Điền thông tin đăng ký học” trên trang chủ và trang chi tiết.</p>
        </div>
        <a className="btn ghost" href={`/api/admin/registrations?${new URLSearchParams({ q: search, status, format: "csv" })}`}>
          <i className="fa-solid fa-file-csv" /> Xuất Excel (CSV)
        </a>
      </div>

      <div className="stats">
        <button className={`stat ${status === "" ? "on" : ""}`} onClick={() => { setStatus(""); setPage(1); }}>
          <span>Tất cả</span>
          <b>{total}</b>
        </button>
        {statuses.map((s) => (
          <button key={s} className={`stat ${status === s ? "on" : ""}`} onClick={() => { setStatus(s); setPage(1); }}>
            <span><i className={`dot ${STATUS_STYLE[s]}`} /> {s}</span>
            <b>{data?.stats[s] || 0}</b>
          </button>
        ))}
      </div>

      <div className="toolbar">
        <div className="search">
          <i className="fa-solid fa-magnifying-glass" />
          <input placeholder="Tìm theo tên, SĐT, email, mã đăng ký…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Tìm kiếm" />
        </div>
        <button className="btn ghost" onClick={load}><i className="fa-solid fa-rotate" /> Làm mới</button>
      </div>

      <div className="table-wrap">
        <table className="reg-table">
          <thead>
            <tr>
              <th>Học viên</th>
              <th>Khóa học</th>
              <th>Hình thức</th>
              <th>Thời gian</th>
              <th>Trạng thái</th>
              <th aria-label="Thao tác" />
            </tr>
          </thead>
          <tbody>
            {!data && (
              <tr><td colSpan={6} className="muted empty">Đang tải…</td></tr>
            )}
            {data && data.rows.length === 0 && (
              <tr>
                <td colSpan={6} className="empty">
                  <i className="fa-regular fa-folder-open" />
                  <p>{search || status ? "Không có đăng ký nào khớp bộ lọc." : "Chưa có đăng ký nào. Khi học viên gửi form, thông tin sẽ hiện ở đây."}</p>
                </td>
              </tr>
            )}
            {data?.rows.map((r) => (
              <FragmentRow key={r.id} r={r} open={open === r.id} setOpen={setOpen} statuses={statuses} update={update} remove={remove} />
            ))}
          </tbody>
        </table>
      </div>

      {data && data.total > data.pageSize && (
        <div className="pager">
          <button className="btn ghost sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            <i className="fa-solid fa-chevron-left" /> Trước
          </button>
          <span className="muted">Trang {page}/{pages} · {data.total} đăng ký</span>
          <button className="btn ghost sm" disabled={page >= pages} onClick={() => setPage(page + 1)}>
            Sau <i className="fa-solid fa-chevron-right" />
          </button>
        </div>
      )}
    </>
  );
}

function FragmentRow({ r, open, setOpen, statuses, update, remove }) {
  const [note, setNote] = useState(r.note || "");
  useEffect(() => setNote(r.note || ""), [r.note]);
  return (
    <>
      <tr>
        <td>
          <div className="who">
            <b>{r.fullname}</b>
            <a href={`tel:${r.phone}`}>{r.phone}</a>
            <a href={`mailto:${r.email}`} className="muted">{r.email}</a>
            <code>{r.reg_code}</code>
          </div>
        </td>
        <td>
          <div>{r.course_name}</div>
          <div className="muted small">{r.price_text}</div>
        </td>
        <td className="small">{r.learning_mode}</td>
        <td className="small nowrap">{fmtTime(r.created_at)}</td>
        <td>
          <select
            className={`status-select ${STATUS_STYLE[r.status] || ""}`}
            value={r.status}
            onChange={(e) => update(r, { status: e.target.value }, `Đã chuyển sang “${e.target.value}”`)}
            aria-label={`Trạng thái của ${r.fullname}`}
          >
            {!statuses.includes(r.status) && <option value={r.status}>{r.status}</option>}
            {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </td>
        <td className="nowrap">
          <button className={`btn ghost sm ${r.note ? "has-note" : ""}`} onClick={() => setOpen(open ? null : r.id)} aria-expanded={open}>
            <i className="fa-regular fa-note-sticky" /> Ghi chú
          </button>{" "}
          <button className="btn danger sm" onClick={() => remove(r)} aria-label={`Xóa đăng ký ${r.reg_code}`}>
            <i className="fa-solid fa-trash" />
          </button>
        </td>
      </tr>
      {open && (
        <tr className="note-row">
          <td colSpan={6}>
            <div className="note-edit">
              <textarea rows={2} value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} placeholder="VD: Đã gọi lúc 9h, hẹn chuyển khoản chiều nay" autoFocus />
              <button className="btn primary sm" disabled={note === (r.note || "")} onClick={() => update(r, { note }, "Đã lưu ghi chú")}>
                Lưu ghi chú
              </button>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
