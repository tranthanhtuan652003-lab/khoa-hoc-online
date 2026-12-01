"use client";

// Các ô nhập dùng chung cho trình sửa mục trang chủ
import { useState } from "react";
import ImageUpload from "./ImageUpload";

// Bảng màu: tên dải màu Tailwind (khớp với lib/render-sections.js) -> [tên hiển thị, mã màu mẫu]
export const COLORS = {
  brand: ["Xanh thương hiệu", "#013d88"],
  indigo: ["Chàm", "#4f46e5"],
  blue: ["Xanh dương", "#2563eb"],
  sky: ["Xanh da trời", "#0284c7"],
  cyan: ["Xanh lơ", "#0891b2"],
  teal: ["Xanh mòng két", "#0d9488"],
  emerald: ["Xanh ngọc", "#059669"],
  green: ["Xanh lá", "#16a34a"],
  lime: ["Xanh nõn chuối", "#65a30d"],
  yellow: ["Vàng", "#ca8a04"],
  amber: ["Vàng cam", "#d97706"],
  orange: ["Cam", "#ea580c"],
  red: ["Đỏ", "#dc2626"],
  rose: ["Đỏ hồng", "#e11d48"],
  pink: ["Hồng", "#db2777"],
  fuchsia: ["Hồng tím", "#c026d3"],
  purple: ["Tím", "#9333ea"],
  violet: ["Tím violet", "#7c3aed"],
  slate: ["Xám", "#475569"],
};
const HEX = /^#[0-9a-f]{6}$/i;

export function Text({ label, value, onChange, area, hint, placeholder }) {
  return (
    <label className="field">
      <span>{label}</span>
      {area ? (
        <textarea rows={area} value={value ?? ""} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      ) : (
        <input value={value ?? ""} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      )}
      {hint && <small className="muted">{hint}</small>}
    </label>
  );
}

export function Toggle({ label, checked, onChange, hint }) {
  return (
    <label className="toggle">
      <input type="checkbox" role="switch" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="track" aria-hidden="true" />
      <span>
        {label}
        {hint && <small className="muted"> — {hint}</small>}
      </span>
    </label>
  );
}

export function IconInput({ label = "Biểu tượng", value, onChange }) {
  return (
    <label className="field">
      <span>{label}</span>
      <div className="icon-input">
        <span className="icon-prev" aria-hidden="true">{value ? <i className={value} /> : "—"}</span>
        <input value={value ?? ""} onChange={(e) => onChange(e.target.value)} placeholder="fa-solid fa-star" />
      </div>
      <small className="muted">
        Tên icon Font Awesome, tra tại{" "}
        <a href="https://fontawesome.com/search?o=r&m=free" target="_blank" rel="noreferrer">fontawesome.com</a>
      </small>
    </label>
  );
}

export function ColorPick({ label = "Màu", value, onChange }) {
  const custom = HEX.test(String(value || ""));
  const name = custom ? `Màu tự chọn ${value}` : COLORS[value]?.[0];
  return (
    <div className="field">
      <span>
        {label}
        {name && <em className="color-name"> · {name}</em>}
      </span>
      <div className="swatches" role="radiogroup" aria-label={label}>
        {Object.entries(COLORS).map(([k, [title, hex]]) => (
          <button
            type="button"
            key={k}
            role="radio"
            aria-checked={value === k}
            title={title}
            aria-label={title}
            className={value === k ? "on" : ""}
            style={{ "--c": hex }}
            onClick={() => onChange(k)}
          />
        ))}
        <label className={`swatch-custom ${custom ? "on" : ""}`} title="Chọn màu khác" style={custom ? { "--c": value } : undefined}>
          <input type="color" value={custom ? value : "#0ea5e9"} onChange={(e) => onChange(e.target.value)} aria-label="Chọn màu khác" />
          <i className="fa-solid fa-eye-dropper" aria-hidden="true" />
          <span>Màu khác</span>
        </label>
      </div>
    </div>
  );
}

export function Select({ label, value, onChange, options }) {
  return (
    <label className="field">
      <span>{label}</span>
      <select value={value ?? ""} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, l]) => (
          <option key={v} value={v}>{l}</option>
        ))}
      </select>
    </label>
  );
}

export function Image({ label, value, onChange, onError, shape }) {
  return <ImageUpload label={label} value={value} onChange={onChange} onError={onError} shape={shape} />;
}

// Danh sách lặp lại: thêm / xóa / đổi thứ tự / thu gọn từng mục
export function ListEditor({ label, items, onChange, newItem, titleOf, children, max = 30, hint }) {
  const list = Array.isArray(items) ? items : [];
  const [open, setOpen] = useState(null);
  const update = (i, patch) => onChange(list.map((it, j) => (j === i ? { ...it, ...patch } : it)));
  const move = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
    setOpen(open === i ? j : open);
  };
  return (
    <div className="list-editor">
      <div className="list-head">
        <span>
          {label} <em className="count">{list.length}</em>
        </span>
        {hint && <small className="muted">{hint}</small>}
      </div>
      {list.map((it, i) => (
        <div key={i} className={`list-item ${open === i ? "open" : ""}`}>
          <div className="list-bar">
            <button type="button" className="list-title" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
              <i className={`fa-solid fa-chevron-${open === i ? "down" : "right"}`} />
              <span>{titleOf(it, i) || <em className="muted">(trống)</em>}</span>
            </button>
            <div className="list-tools">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Lên trên"><i className="fa-solid fa-arrow-up" /></button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === list.length - 1} aria-label="Xuống dưới"><i className="fa-solid fa-arrow-down" /></button>
              <button type="button" className="del" onClick={() => { onChange(list.filter((_, j) => j !== i)); setOpen(null); }} aria-label="Xóa mục này"><i className="fa-solid fa-trash" /></button>
            </div>
          </div>
          {open === i && <div className="list-body">{children(it, (patch) => update(i, patch))}</div>}
        </div>
      ))}
      {list.length < max && (
        <button type="button" className="btn ghost sm add-item" onClick={() => { onChange([...list, newItem()]); setOpen(list.length); }}>
          <i className="fa-solid fa-plus" /> Thêm
        </button>
      )}
    </div>
  );
}
