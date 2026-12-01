"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Text, Toggle, IconInput, ColorPick, Select, Image, ListEditor, COLORS } from "./fields";

async function api(url, options = {}) {
  const res = await fetch(url, { ...options, headers: { "Content-Type": "application/json" } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || `Lỗi ${res.status}`), { status: res.status });
  return data;
}

const LAYOUT_LABEL = {
  image_right: ["Ảnh bên phải", "fa-solid fa-table-columns"],
  image_left: ["Ảnh bên trái", "fa-solid fa-table-columns fa-flip-horizontal"],
  centered: ["Canh giữa, không ảnh", "fa-solid fa-align-center"],
  slider: ["Đánh giá dạng trượt", "fa-solid fa-left-right"],
  grid: ["Đánh giá dạng lưới", "fa-solid fa-table-cells-large"],
  cards: ["Thẻ dọc", "fa-solid fa-grip"],
  list: ["Danh sách ngang", "fa-solid fa-list"],
};
const ANCHOR = { hero: "gioi-thieu", social: "social-proof", courses: "khoa-hoc", pricing: "bang-gia", commitment: "cam-ket" };

export default function HomepageTab({ notify, onError }) {
  const [sections, setSections] = useState(null);
  const [order, setOrder] = useState(null); // bản nháp thứ tự/ẩn hiện
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(true);
  const [previewKey, setPreviewKey] = useState(0);
  const [anchor, setAnchor] = useState("");
  const dragFrom = useRef(null);

  const load = useCallback(async () => {
    try {
      const s = await api("/api/admin/sections");
      setSections(s);
      setOrder(s.map(({ key, name, is_visible, layout, layouts, editable, note }) => ({ key, name, is_visible, layout, layouts, editable, note })));
    } catch (e) {
      onError(e);
    }
  }, [onError]);

  useEffect(() => {
    load();
  }, [load]);

  const dirty = sections && order && JSON.stringify(order.map((o) => [o.key, o.is_visible, o.layout])) !== JSON.stringify(sections.map((o) => [o.key, o.is_visible, o.layout]));

  const move = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[i], next[j]] = [next[j], next[i]];
    setOrder(next);
  };
  const patch = (i, p) => setOrder(order.map((o, j) => (j === i ? { ...o, ...p } : o)));

  const saveOrder = async () => {
    setBusy(true);
    try {
      const s = await api("/api/admin/sections", { method: "PUT", body: JSON.stringify({ items: order }) });
      setSections(s);
      setPreviewKey((k) => k + 1);
      notify("Đã lưu bố cục trang chủ");
    } catch (e) {
      onError(e);
    } finally {
      setBusy(false);
    }
  };

  const afterSave = (sec) => {
    setSections((list) => list.map((s) => (s.key === sec.key ? sec : s)));
    setOrder((list) => list.map((o) => (o.key === sec.key ? { ...o, layout: sec.layout } : o)));
    setAnchor(ANCHOR[sec.key] || "");
    setPreviewKey((k) => k + 1);
  };

  if (!sections || !order) return <div className="muted">Đang tải…</div>;

  const current = editing && sections.find((s) => s.key === editing);

  return (
    <div className={`home-wrap ${preview ? "with-preview" : ""}`}>
      <div className="home-main">
        {current ? (
          <SectionEditor
            key={current.key}
            section={current}
            onBack={() => setEditing(null)}
            onSaved={(sec, msg) => {
              afterSave(sec);
              notify(msg);
            }}
            onError={onError}
          />
        ) : (
          <>
            <div className="page-head row">
              <div>
                <h2>Giao diện trang chủ</h2>
                <p className="muted">Kéo-thả (hoặc dùng mũi tên) để đổi thứ tự các mục, bật/tắt để ẩn hiện, chọn kiểu bố cục, rồi bấm <b>Lưu bố cục</b>.</p>
              </div>
              <button className="btn ghost" onClick={() => setPreview((p) => !p)}>
                <i className={`fa-solid ${preview ? "fa-eye-slash" : "fa-eye"}`} /> {preview ? "Ẩn xem trước" : "Xem trước"}
              </button>
            </div>

            <ol className="sec-list">
              {order.map((o, i) => (
                <li
                  key={o.key}
                  className={`sec-row ${o.is_visible ? "" : "off"}`}
                  draggable
                  onDragStart={() => (dragFrom.current = i)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    const from = dragFrom.current;
                    if (from === null || from === i) return;
                    const next = [...order];
                    const [m] = next.splice(from, 1);
                    next.splice(i, 0, m);
                    setOrder(next);
                    dragFrom.current = null;
                  }}
                >
                  <span className="grip" aria-hidden="true"><i className="fa-solid fa-grip-vertical" /></span>
                  <span className="sec-num">{i + 1}</span>
                  <div className="sec-info">
                    <b>{o.name}</b>
                    {o.note && <small className="muted">{o.note}</small>}
                    {o.layouts && (
                      <div className="layout-pick" role="radiogroup" aria-label={`Bố cục ${o.name}`}>
                        {o.layouts.map((l) => (
                          <button key={l} type="button" role="radio" aria-checked={o.layout === l} className={o.layout === l ? "on" : ""} onClick={() => patch(i, { layout: l })}>
                            <i className={LAYOUT_LABEL[l][1]} /> {LAYOUT_LABEL[l][0]}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="sec-tools">
                    <button type="button" className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Đưa ${o.name} lên`}><i className="fa-solid fa-arrow-up" /></button>
                    <button type="button" className="icon-btn" onClick={() => move(i, 1)} disabled={i === order.length - 1} aria-label={`Đưa ${o.name} xuống`}><i className="fa-solid fa-arrow-down" /></button>
                    <label className="toggle compact" title={o.is_visible ? "Đang hiện" : "Đang ẩn"}>
                      <input type="checkbox" role="switch" checked={o.is_visible} onChange={(e) => patch(i, { is_visible: e.target.checked })} aria-label={`Hiện ${o.name}`} />
                      <span className="track" aria-hidden="true" />
                    </label>
                    {o.editable && (
                      <button type="button" className="btn ghost sm" onClick={() => setEditing(o.key)} disabled={dirty} title={dirty ? "Lưu bố cục trước" : ""}>
                        <i className="fa-solid fa-pen" /> Sửa nội dung
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ol>
            <ContactCard notify={notify} onError={onError} onSaved={() => { setAnchor(""); setPreviewKey((k) => k + 1); }} />
            {order.find((o) => o.key === "pricing" && !o.is_visible) && (
              <p className="warn"><i className="fa-solid fa-triangle-exclamation" /> Mục “Bảng giá & Form đăng ký” đang tắt: trang chủ sẽ không còn form đăng ký (trang chi tiết khóa học vẫn có).</p>
            )}

            <div className={`savebar ${dirty ? "show" : ""}`}>
              <span>Bố cục có thay đổi chưa lưu</span>
              <div>
                <button className="btn ghost" onClick={load} disabled={busy}>Hoàn tác</button>
                <button className="btn primary" onClick={saveOrder} disabled={busy}>
                  <i className="fa-solid fa-floppy-disk" /> {busy ? "Đang lưu…" : "Lưu bố cục"}
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {preview && (
        <aside className="preview-pane" aria-label="Xem trước trang chủ">
          <div className="preview-bar">
            <span><i className="fa-solid fa-display" /> Xem trước (sau khi lưu)</span>
            <div>
              <button type="button" className="icon-btn" onClick={() => setPreviewKey((k) => k + 1)} aria-label="Tải lại xem trước"><i className="fa-solid fa-rotate" /></button>
              <a className="icon-btn" href={`/${anchor ? "#" + anchor : ""}`} target="_blank" rel="noreferrer" aria-label="Mở tab mới"><i className="fa-solid fa-arrow-up-right-from-square" /></a>
            </div>
          </div>
          <iframe key={previewKey} src={`/?preview=${previewKey}${anchor ? "#" + anchor : ""}`} title="Xem trước trang chủ" />
        </aside>
      )}
    </div>
  );
}

/* ---------------- Trình sửa nội dung 1 mục ---------------- */

function SectionEditor({ section, onBack, onSaved, onError }) {
  const [data, setData] = useState(section.data);
  const [layout, setLayout] = useState(section.layout);
  const [busy, setBusy] = useState(false);
  const dirty = JSON.stringify(data) !== JSON.stringify(section.data) || layout !== section.layout;
  const set = (k) => (v) => setData((d) => ({ ...d, [k]: v }));
  const setIn = (k, sub) => (v) => setData((d) => ({ ...d, [k]: { ...(d[k] || {}), [sub]: v } }));

  const save = async () => {
    setBusy(true);
    try {
      const sec = await api(`/api/admin/sections/${section.key}`, { method: "PUT", body: JSON.stringify({ data, layout }) });
      onSaved(sec, "Đã lưu “" + section.name + "”");
    } catch (e) {
      onError(e);
    } finally {
      setBusy(false);
    }
  };
  const reset = async () => {
    if (!confirm(`Khôi phục toàn bộ nội dung “${section.name}” về bản gốc ban đầu? Nội dung bạn đã sửa sẽ mất.`)) return;
    setBusy(true);
    try {
      const sec = await api(`/api/admin/sections/${section.key}`, { method: "PUT", body: JSON.stringify({ reset: true }) });
      setData(sec.data);
      setLayout(sec.layout);
      onSaved(sec, "Đã khôi phục nội dung gốc");
    } catch (e) {
      onError(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="page-head row">
        <div>
          <button type="button" className="link" onClick={() => (!dirty || confirm("Bỏ các thay đổi chưa lưu?")) && onBack()}>
            <i className="fa-solid fa-arrow-left" /> Quay lại bố cục
          </button>
          <h2>Sửa: {section.name}</h2>
        </div>
        <button className="btn ghost sm" onClick={reset} disabled={busy}><i className="fa-solid fa-clock-rotate-left" /> Khôi phục bản gốc</button>
      </div>

      <section className="card">
        <h3><i className="fa-solid fa-table-columns" /> Bố cục</h3>
        <div className="layout-pick big" role="radiogroup" aria-label="Bố cục">
          {section.layouts.map((l) => (
            <button key={l} type="button" role="radio" aria-checked={layout === l} className={layout === l ? "on" : ""} onClick={() => setLayout(l)}>
              <LayoutThumb kind={l} />
              <span>{LAYOUT_LABEL[l][0]}</span>
            </button>
          ))}
        </div>
      </section>

      {section.key === "hero" && <HeroForm d={data} set={set} setIn={setIn} onError={onError} />}
      {section.key === "social" && <SocialForm d={data} set={set} onError={onError} />}
      {section.key === "commitment" && <CommitmentForm d={data} set={set} layout={layout} />}

      <div className={`savebar ${dirty ? "show" : ""}`}>
        <span>{dirty ? "Có thay đổi chưa lưu" : "Đã lưu"}</span>
        <div>
          <button className="btn ghost" onClick={() => { setData(section.data); setLayout(section.layout); }} disabled={!dirty || busy}>Hoàn tác</button>
          <button className="btn primary" onClick={save} disabled={!dirty || busy}>
            <i className="fa-solid fa-floppy-disk" /> {busy ? "Đang lưu…" : "Lưu & xem trước"}
          </button>
        </div>
      </div>
    </>
  );
}

function LayoutThumb({ kind }) {
  const block = (style) => <i style={style} />;
  return (
    <span className={`lt lt-${kind}`} aria-hidden="true">
      {kind === "image_right" && (<>{block({ flex: 3 })}{block({ flex: 2, background: "var(--brand)" })}</>)}
      {kind === "image_left" && (<>{block({ flex: 2, background: "var(--brand)" })}{block({ flex: 3 })}</>)}
      {kind === "centered" && block({ flex: 1, margin: "0 22%" })}
      {kind === "slider" && (<>{block({ flex: 1 })}{block({ flex: 1 })}{block({ flex: 1 })}{block({ flex: 0.4, opacity: 0.4 })}</>)}
      {kind === "cards" && (<>{block({ flex: 1 })}{block({ flex: 1 })}{block({ flex: 1 })}{block({ flex: 1 })}</>)}
      {kind === "list" && (<span className="lt-list">{[...Array(4)].map((_, i) => <i key={i} />)}</span>)}
      {kind === "grid" && (<span className="lt-grid">{[...Array(8)].map((_, i) => <i key={i} />)}</span>)}
    </span>
  );
}

// Kiểu huy hiệu: 3 kiểu nền dùng bảng màu + 3 kiểu đặc biệt có màu cố định
const BADGE_STYLES = [
  ["soft", "Nền nhạt"],
  ["solid", "Nền đậm"],
  ["outline", "Chỉ viền"],
  ["abet", "ABET (logo cam)"],
  ["live", "Đang khai giảng"],
  ["ai", "Gradient AI"],
];
const SPECIAL_BG = {
  abet: "linear-gradient(90deg,#F37021,#FA5A00,#E65100)",
  live: "linear-gradient(90deg,#012a5e,#013d88,#c99a2e)",
  ai: "linear-gradient(90deg,#9333ea,#4f46e5,#013d88)",
};
const LEGACY_BADGE = { blue: ["soft", "blue"], green: ["soft", "emerald"], amber: ["soft", "amber"], red: ["soft", "red"], dark: ["solid", "slate"] };
function normBadge(b) {
  if (LEGACY_BADGE[b.style]) return { ...b, style: LEGACY_BADGE[b.style][0], color: b.color || LEGACY_BADGE[b.style][1] };
  if (BADGE_STYLES.some(([k]) => k === b.style)) return b;
  return { ...b, style: "soft", color: b.color || "blue" };
}
const hexOf = (c) => (/^#[0-9a-f]{6}$/i.test(c || "") ? c : COLORS[c]?.[1] || COLORS.brand[1]);

// Xem trước gần đúng huy hiệu như trên trang chủ
function BadgeChip({ b: raw }) {
  const b = normBadge(raw);
  const h = hexOf(b.color);
  const style = SPECIAL_BG[b.style]
    ? { background: SPECIAL_BG[b.style], color: "#fff", borderColor: "transparent" }
    : b.style === "solid"
      ? { background: h, color: "#fff", borderColor: h }
      : b.style === "outline"
        ? { background: "#fff", color: h, borderColor: h, borderWidth: 2 }
        : { background: h + "1f", color: h, borderColor: h + "55" };
  return (
    <span className="badge-chip" style={style}>
      {b.style === "abet" && <b className="abet-dot">ABET</b>}
      {b.icon && <i className={b.icon} />}
      <span>{b.text || "(trống)"}</span>
    </span>
  );
}

function BadgeFields({ b: raw, up }) {
  const b = normBadge(raw);
  const special = !!SPECIAL_BG[b.style];
  return (
    <>
      <Text label="Nội dung" value={b.text} onChange={(v) => up({ text: v })} />
      <div className="field">
        <span>Kiểu</span>
        <div className="badge-styles" role="radiogroup" aria-label="Kiểu huy hiệu">
          {BADGE_STYLES.map(([k, l]) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={b.style === k}
              className={b.style === k ? "on" : ""}
              onClick={() => up({ style: k, color: b.color || "blue" })}
            >
              <BadgeChip b={{ ...b, style: k, text: l, icon: "" }} />
            </button>
          ))}
        </div>
      </div>
      {special ? (
        <p className="muted small">Kiểu này có màu cố định. Chọn “Nền nhạt”, “Nền đậm” hoặc “Chỉ viền” để tự chọn màu.</p>
      ) : (
        <ColorPick value={b.color} onChange={(v) => up({ style: b.style, color: v })} />
      )}
      <IconInput value={b.icon} onChange={(v) => up({ icon: v })} />
    </>
  );
}

function HeroForm({ d, set, setIn, onError }) {
  return (
    <div className="grid-2">
      <div className="stack">
        <section className="card">
          <h3><i className="fa-solid fa-heading" /> Tiêu đề & mô tả</h3>
          <Text label="Tiêu đề – phần đầu" value={d.headline_before} onChange={set("headline_before")} />
          <Text label="Tiêu đề – phần tô màu nổi bật" value={d.headline_highlight} onChange={set("headline_highlight")} />
          <Text label="Tiêu đề – phần cuối" value={d.headline_after} onChange={set("headline_after")} />
          <Text label="Mô tả" area={4} value={d.description} onChange={set("description")} hint="Bọc **chữ** để in đậm" />
        </section>

        <section className="card">
          <h3><i className="fa-solid fa-tags" /> Huy hiệu phía trên</h3>
          <ListEditor label="Huy hiệu" items={d.top_badges} onChange={set("top_badges")} newItem={() => ({ text: "Huy hiệu mới", icon: "fa-solid fa-star", style: "soft", color: "blue" })} titleOf={(b) => <BadgeChip b={b} />}>
            {(b, up) => <BadgeFields b={b} up={up} />}
          </ListEditor>
        </section>

        <section className="card">
          <h3><i className="fa-solid fa-table-cells" /> Ô tính năng</h3>
          <ListEditor label="Tính năng" items={d.features} onChange={set("features")} max={9} newItem={() => ({ icon: "fa-solid fa-check", title: "Tính năng mới", subtitle: "", color: "brand" })} titleOf={(f) => f.title}>
            {(f, up) => (
              <>
                <div className="grid-2 tight">
                  <Text label="Tiêu đề" value={f.title} onChange={(v) => up({ title: v })} />
                  <Text label="Dòng phụ" value={f.subtitle} onChange={(v) => up({ subtitle: v })} />
                </div>
                <IconInput value={f.icon} onChange={(v) => up({ icon: v })} />
                <ColorPick value={f.color} onChange={(v) => up({ color: v })} />
              </>
            )}
          </ListEditor>
        </section>

        <section className="card">
          <h3><i className="fa-solid fa-hand-pointer" /> Nút bấm</h3>
          <div className="grid-2 tight">
            <Text label="Nút chính – chữ" value={d.cta_primary?.text} onChange={setIn("cta_primary", "text")} />
            <Text label="Nút chính – liên kết" value={d.cta_primary?.link} onChange={setIn("cta_primary", "link")} hint="#dang-ky, #khoa-hoc, /khoa-hoc/course_1 …" />
            <Text label="Nút phụ – chữ" value={d.cta_secondary?.text} onChange={setIn("cta_secondary", "text")} hint="Để trống để ẩn nút" />
            <Text label="Nút phụ – liên kết" value={d.cta_secondary?.link} onChange={setIn("cta_secondary", "link")} />
          </div>
          <ListEditor label="Dòng cam kết nhỏ dưới nút" items={d.trust_badges} onChange={set("trust_badges")} max={6} newItem={() => ({ text: "Cam kết mới", icon: "fa-solid fa-check", color: "brand" })} titleOf={(t) => t.text}>
            {(t, up) => (
              <>
                <Text label="Nội dung" value={t.text} onChange={(v) => up({ text: v })} />
                <IconInput value={t.icon} onChange={(v) => up({ icon: v })} />
                <ColorPick value={t.color} onChange={(v) => up({ color: v })} />
              </>
            )}
          </ListEditor>
        </section>
      </div>

      <div className="stack">
        <section className="card">
          <h3><i className="fa-solid fa-image" /> Ảnh minh họa</h3>
          <Image label="Ảnh chính" value={d.image_url} onChange={set("image_url")} onError={onError} />
          <Text label="Mô tả ảnh (cho người khiếm thị & SEO)" value={d.image_alt} onChange={set("image_alt")} />
          <Toggle label="Hiện các nhãn nổi trên ảnh" checked={d.show_overlays} onChange={set("show_overlays")} />
          {d.show_overlays && (
            <div className="sub">
              <div className="grid-2 tight">
                <Text label="Nhãn góc trái trên" value={d.overlay_left_label} onChange={set("overlay_left_label")} />
                <Text label="Thẻ nhỏ cạnh nhãn" value={d.overlay_left_tags} onChange={set("overlay_left_tags")} hint="Cách nhau bằng dấu phẩy" />
                <Text label="Nhãn góc phải trên" value={d.overlay_right_label} onChange={set("overlay_right_label")} />
              </div>
              <MiniCard label="Thẻ góc trái dưới" v={d.stat_card} on={(k, v) => set("stat_card")({ ...(d.stat_card || {}), [k]: v })} />
              <MiniCard label="Thẻ góc phải dưới" v={d.mentor_card} on={(k, v) => set("mentor_card")({ ...(d.mentor_card || {}), [k]: v })} />
              <MiniCard label="Thẻ nổi bên trái (màn hình lớn)" v={d.float_card} on={(k, v) => set("float_card")({ ...(d.float_card || {}), [k]: v })} />
            </div>
          )}
        </section>

        <section className="card">
          <h3><i className="fa-solid fa-rectangle-ad" /> Dải thông tin dưới ảnh</h3>
          <Toggle label="Hiện dải thông tin" checked={d.show_banner} onChange={set("show_banner")} />
          {d.show_banner && (
            <div className="sub">
              <Text label="Tiêu đề" value={d.banner?.title} onChange={setIn("banner", "title")} />
              <Text label="Dòng phụ" value={d.banner?.subtitle} onChange={setIn("banner", "subtitle")} />
              <div className="grid-2 tight">
                <Text label="Nhãn bên phải" value={d.banner?.tag} onChange={setIn("banner", "tag")} />
                <IconInput value={d.banner?.icon} onChange={setIn("banner", "icon")} />
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function MiniCard({ label, v = {}, on }) {
  return (
    <fieldset className="mini">
      <legend>{label}</legend>
      <div className="grid-2 tight">
        <Text label="Tiêu đề" value={v.title} onChange={(x) => on("title", x)} hint="Để trống để ẩn" />
        <Text label="Dòng phụ" value={v.subtitle} onChange={(x) => on("subtitle", x)} />
      </div>
      <IconInput value={v.icon} onChange={(x) => on("icon", x)} />
    </fieldset>
  );
}

function SocialForm({ d, set, onError }) {
  return (
    <div className="grid-2">
      <div className="stack">
        <section className="card">
          <h3><i className="fa-solid fa-heading" /> Tiêu đề mục</h3>
          <div className="grid-2 tight">
            <Text label="Nhãn nhỏ" value={d.kicker} onChange={set("kicker")} />
            <IconInput label="Icon nhãn" value={d.kicker_icon} onChange={set("kicker_icon")} />
          </div>
          <Text label="Tiêu đề – phần thường" value={d.title_before} onChange={set("title_before")} />
          <Text label="Tiêu đề – phần tô màu" value={d.title_highlight} onChange={set("title_highlight")} />
          <Text label="Mô tả" area={3} value={d.subtitle} onChange={set("subtitle")} hint="Bọc **chữ** để in đậm" />
        </section>

        <section className="card">
          <h3><i className="fa-solid fa-chart-simple" /> Ô thống kê</h3>
          <Toggle label="Hiện ô thống kê" checked={d.show_stats} onChange={set("show_stats")} />
          {d.show_stats && (
            <div className="sub">
              <Select label="Số cột" value={String(d.stats_columns || 3)} onChange={(v) => set("stats_columns")(Number(v))} options={[["2", "2 cột"], ["3", "3 cột"], ["4", "4 cột"]]} />
              <ListEditor label="Thống kê" items={d.stats} onChange={set("stats")} max={8} newItem={() => ({ icon: "fa-solid fa-chart-line", value: "100+", label: "Mô tả", note: "", color: "brand", star: false })} titleOf={(s) => `${s.value} – ${s.label}`}>
                {(s, up) => (
                  <>
                    <div className="grid-2 tight">
                      <Text label="Con số" value={s.value} onChange={(v) => up({ value: v })} />
                      <IconInput value={s.icon} onChange={(v) => up({ icon: v })} />
                    </div>
                    <Text label="Mô tả" value={s.label} onChange={(v) => up({ label: v })} />
                    <Text label="Ghi chú nhỏ" value={s.note} onChange={(v) => up({ note: v })} />
                    <ColorPick value={s.color} onChange={(v) => up({ color: v })} />
                    <Toggle label="Thêm ngôi sao sau con số" checked={s.star} onChange={(v) => up({ star: v })} />
                  </>
                )}
              </ListEditor>
            </div>
          )}
        </section>

        <section className="card">
          <h3><i className="fa-solid fa-building" /> Logo đối tác</h3>
          <Toggle label="Hiện dải đối tác" checked={d.show_partners} onChange={set("show_partners")} />
          {d.show_partners && (
            <div className="sub">
              <Text label="Dòng tiêu đề" value={d.partners_title} onChange={set("partners_title")} />
              <Toggle
                label="Logo luôn hiện màu"
                hint="tắt thì logo xám, chỉ hiện màu khi rê chuột"
                checked={d.partners_grayscale === false}
                onChange={(v) => set("partners_grayscale")(!v)}
              />
              <ListEditor label="Đối tác" items={d.partners} onChange={set("partners")} max={12} newItem={() => ({ icon: "fa-solid fa-building", name: "TÊN", highlight: "", color: "brand" })} titleOf={(p) => `${p.name}${p.highlight || ""}`}>
                {(p, up) => (
                  <>
                    <div className="grid-2 tight">
                      <Text label="Tên" value={p.name} onChange={(v) => up({ name: v })} />
                      <Text label="Phần tô màu" value={p.highlight} onChange={(v) => up({ highlight: v })} />
                    </div>
                    <IconInput value={p.icon} onChange={(v) => up({ icon: v })} />
                    <ColorPick value={p.color} onChange={(v) => up({ color: v })} />
                  </>
                )}
              </ListEditor>
            </div>
          )}
        </section>
      </div>

      <div className="stack">
        <section className="card">
          <h3><i className="fa-solid fa-comments" /> Đánh giá học viên</h3>
          <Toggle label="Hiện phần đánh giá" checked={d.show_testimonials} onChange={set("show_testimonials")} />
          {d.show_testimonials && (
            <div className="sub">
              <Text label="Nhãn nhỏ" value={d.testimonials_kicker} onChange={set("testimonials_kicker")} />
              <Text label="Tiêu đề" value={d.testimonials_title} onChange={set("testimonials_title")} />
              <Text label="Mô tả" area={2} value={d.testimonials_subtitle} onChange={set("testimonials_subtitle")} />
              <ListEditor label="Đánh giá" items={d.testimonials} onChange={set("testimonials")} max={30} newItem={() => ({ rating: 5, tag: "", color: "brand", quote: "", name: "Học viên mới", role: "", course: "", avatar: "" })} titleOf={(t) => `${t.name}${t.tag ? " · " + t.tag : ""}`}>
                {(t, up) => (
                  <>
                    <div className="testi-top">
                      <Image label="Ảnh" shape="square" value={t.avatar} onChange={(v) => up({ avatar: v })} onError={onError} />
                      <div>
                        <Text label="Họ tên" value={t.name} onChange={(v) => up({ name: v })} />
                        <Text label="Chức vụ / nơi làm" value={t.role} onChange={(v) => up({ role: v })} />
                      </div>
                    </div>
                    <Text label="Nội dung đánh giá" area={3} value={t.quote} onChange={(v) => up({ quote: v })} />
                    <div className="grid-2 tight">
                      <Text label="Nhãn khóa học (góc phải)" value={t.tag} onChange={(v) => up({ tag: v })} />
                      <Text label="Dòng xác nhận" value={t.course} onChange={(v) => up({ course: v })} hint="VD: Đã tốt nghiệp Combo 4 khóa" />
                      <Select label="Số sao" value={String(t.rating ?? 5)} onChange={(v) => up({ rating: Number(v) })} options={[5, 4, 3, 2, 1].map((n) => [String(n), "★".repeat(n)])} />
                    </div>
                    <ColorPick value={t.color} onChange={(v) => up({ color: v })} />
                  </>
                )}
              </ListEditor>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

/* ---------------- Cam kết ---------------- */

function CommitmentForm({ d, set, layout }) {
  return (
    <div className="grid-2">
      <section className="card">
        <h3><i className="fa-solid fa-heading" /> Tiêu đề mục</h3>
        <Text label="Nhãn nhỏ phía trên" value={d.kicker} onChange={set("kicker")} />
        <Text label="Tiêu đề" value={d.title} onChange={set("title")} />
        <Text label="Mô tả" area={2} value={d.subtitle} onChange={set("subtitle")} hint="Bọc **chữ** để in đậm" />
        {layout !== "list" && (
          <Select label="Số cột (màn hình lớn)" value={String(d.columns || 4)} onChange={(v) => set("columns")(Number(v))} options={[["2", "2 cột"], ["3", "3 cột"], ["4", "4 cột"]]} />
        )}
      </section>
      <section className="card">
        <h3><i className="fa-solid fa-medal" /> Các cam kết</h3>
        <ListEditor
          label="Cam kết"
          items={d.items}
          onChange={set("items")}
          max={12}
          newItem={() => ({ icon: "fa-solid fa-circle-check", color: "brand", title: "Cam kết mới", desc: "" })}
          titleOf={(it) => (
            <span className="commit-title">
              <i className={it.icon || "fa-solid fa-check"} style={{ color: hexOf(it.color) }} /> {it.title || "(chưa có tiêu đề)"}
            </span>
          )}
        >
          {(it, up) => (
            <>
              <Text label="Tiêu đề" value={it.title} onChange={(v) => up({ title: v })} />
              <Text label="Mô tả" area={3} value={it.desc} onChange={(v) => up({ desc: v })} />
              <IconInput value={it.icon} onChange={(v) => up({ icon: v })} />
              <ColorPick value={it.color} onChange={(v) => up({ color: v })} />
            </>
          )}
        </ListEditor>
      </section>
    </div>
  );
}

/* ---------------- Số điện thoại & liên hệ ---------------- */

const telOf = (s) => String(s || "").trim().replace(/(?!^\+)[^\d]/g, "");

function ContactCard({ notify, onError, onSaved }) {
  const [rows, setRows] = useState(null);
  const [vals, setVals] = useState({});
  const [saved, setSaved] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api("/api/admin/settings")
      .then((all) => {
        // hotline_tel được tạo tự động từ số hiển thị nên không cần nhập
        const list = all.filter((r) => r.setting_group === "contact" && r.setting_key !== "hotline_tel");
        const v = Object.fromEntries(list.map((r) => [r.setting_key, r.setting_value]));
        setRows(list);
        setVals(v);
        setSaved(v);
      })
      .catch(onError);
  }, [onError]);

  if (!rows) return null;
  const dirty = JSON.stringify(vals) !== JSON.stringify(saved);
  const phoneBad = vals.hotline_phone && telOf(vals.hotline_phone).replace("+", "").length < 8;

  const save = async () => {
    setBusy(true);
    try {
      await api("/api/admin/settings", { method: "PUT", body: JSON.stringify({ ...vals, hotline_tel: telOf(vals.hotline_phone) }) });
      setSaved(vals);
      notify("Đã lưu thông tin liên hệ");
      onSaved();
    } catch (e) {
      onError(e);
    } finally {
      setBusy(false);
    }
  };

  const field = (r) => (
    <label key={r.setting_key} className="field">
      <span>{r.label}</span>
      <input value={vals[r.setting_key] ?? ""} onChange={(e) => setVals((v) => ({ ...v, [r.setting_key]: e.target.value }))} aria-invalid={r.setting_key === "hotline_phone" && phoneBad ? true : undefined} />
      {r.setting_key === "hotline_phone" && (
        <small className={phoneBad ? "upload-err" : "muted"}>
          {phoneBad ? "Số điện thoại chưa đủ chữ số" : `Bấm gọi tới: tel:${telOf(vals.hotline_phone)} · hiện ở nút gọi nổi góc trái và footer`}
        </small>
      )}
    </label>
  );
  const main = rows.filter((r) => !r.setting_key.startsWith("social_"));
  const social = rows.filter((r) => r.setting_key.startsWith("social_"));

  return (
    <details className="card collapsible contact-card" open={dirty || undefined}>
      <summary>
        <h3>
          <i className="fa-solid fa-phone" /> Số điện thoại & liên hệ
          <span className="muted small">{saved.hotline_phone}</span>
        </h3>
      </summary>
      <div className="grid-2 tight">{main.map(field)}</div>
      <p className="muted small" style={{ margin: "4px 0 10px" }}>Mạng xã hội (icon ở footer) — dán đường dẫn bắt đầu bằng https://, để trống thì ẩn icon</p>
      <div className="grid-2 tight">{social.map(field)}</div>
      <div className="right">
        <button className="btn primary" onClick={save} disabled={!dirty || busy || phoneBad}>
          <i className="fa-solid fa-floppy-disk" /> {busy ? "Đang lưu…" : "Lưu liên hệ"}
        </button>
      </div>
    </details>
  );
}
