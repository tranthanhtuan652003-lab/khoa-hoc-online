"use client";

import { useId, useRef, useState } from "react";

const MAX = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

// Ô tải ảnh từ máy: bấm để chọn hoặc kéo-thả. Trả về đường dẫn ảnh (/media/<id>) qua onChange.
export default function ImageUpload({ label, value, onChange, onError, shape = "wide" }) {
  const inputRef = useRef(null);
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [err, setErr] = useState("");

  const upload = async (file) => {
    setErr("");
    if (!file) return;
    if (!TYPES.includes(file.type)) return setErr("Chỉ chấp nhận ảnh JPG, PNG, WEBP hoặc GIF");
    if (file.size > MAX) return setErr(`Ảnh nặng ${(file.size / 1024 / 1024).toFixed(1)}MB, tối đa 5MB`);
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/uploads", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw Object.assign(new Error(data.error || `Lỗi ${res.status}`), { status: res.status });
      onChange(data.url);
    } catch (e) {
      setErr(e.message);
      if (e.status === 401 && onError) onError(e);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDrag(false);
    upload(e.dataTransfer.files?.[0]);
  };

  return (
    <div className="field">
      <span id={`${id}-l`}>{label}</span>
      <div
        className={`uploader ${shape} ${drag ? "drag" : ""} ${value ? "has" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={onDrop}
      >
        {value ? (
          <img src={value} alt="Ảnh đã chọn" />
        ) : (
          <button type="button" className="drop" onClick={() => inputRef.current?.click()} disabled={busy} aria-describedby={`${id}-h`}>
            <i className={`fa-solid ${busy ? "fa-circle-notch fa-spin" : "fa-cloud-arrow-up"}`} />
            <b>{busy ? "Đang tải lên…" : "Bấm để chọn ảnh từ máy"}</b>
            <small>hoặc kéo-thả ảnh vào đây</small>
          </button>
        )}
        {value && (
          <div className="uploader-actions">
            <button type="button" className="btn sm" onClick={() => inputRef.current?.click()} disabled={busy}>
              <i className={`fa-solid ${busy ? "fa-circle-notch fa-spin" : "fa-arrows-rotate"}`} /> {busy ? "Đang tải…" : "Đổi ảnh"}
            </button>
            <button type="button" className="btn sm" onClick={() => onChange("")} disabled={busy}>
              <i className="fa-solid fa-xmark" /> Bỏ ảnh
            </button>
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          accept={TYPES.join(",")}
          hidden
          aria-labelledby={`${id}-l`}
          onChange={(e) => upload(e.target.files?.[0])}
        />
      </div>
      <small id={`${id}-h`} className={err ? "upload-err" : "muted"} role={err ? "alert" : undefined}>
        {err || "JPG, PNG, WEBP hoặc GIF · tối đa 5MB"}
      </small>
    </div>
  );
}
