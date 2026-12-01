import { getPool, sql } from "./db";
import { SECTION_LIST, DEFAULT_DATA, DEFAULT_LAYOUT } from "./section-defaults.mjs";

const KEYS = SECTION_LIST.map((s) => s.key);
const MAX_JSON = 300 * 1024;

function parse(key, json) {
  let data = {};
  try {
    data = json ? JSON.parse(json) : {};
  } catch {
    data = {};
  }
  // giá trị mặc định cho các trường còn thiếu
  return { ...(DEFAULT_DATA[key] || {}), ...data };
}

// Trả về danh sách mục theo thứ tự hiển thị
export async function getSections() {
  const pool = await getPool();
  const r = await pool.request().query("SELECT * FROM dbo.page_sections ORDER BY sort_order, section_key");
  const rows = new Map(r.recordset.map((x) => [x.section_key, x]));
  return SECTION_LIST.map((meta, i) => {
    const row = rows.get(meta.key);
    return {
      ...meta,
      sort_order: row ? row.sort_order : (i + 1) * 10,
      is_visible: row ? !!row.is_visible : true,
      layout: row && (!meta.layouts || meta.layouts.includes(row.layout)) ? row.layout : DEFAULT_LAYOUT[meta.key] || "default",
      data: parse(meta.key, row?.data),
    };
  }).sort((a, b) => a.sort_order - b.sort_order);
}

// Lưu thứ tự + ẩn/hiện (+ bố cục) của tất cả mục
export async function saveLayout(items) {
  if (!Array.isArray(items)) throw new Error("Dữ liệu bố cục không hợp lệ");
  const pool = await getPool();
  const tx = new sql.Transaction(pool);
  await tx.begin();
  try {
    let i = 0;
    for (const it of items) {
      if (!KEYS.includes(it.key)) continue;
      i += 10;
      const meta = SECTION_LIST.find((s) => s.key === it.key);
      const layout = meta.layouts?.includes(it.layout) ? it.layout : DEFAULT_LAYOUT[it.key] || "default";
      await new sql.Request(tx)
        .input("k", sql.NVarChar(50), it.key)
        .input("o", sql.Int, i)
        .input("v", sql.Bit, it.is_visible ? 1 : 0)
        .input("l", sql.NVarChar(50), layout)
        .query(
          `IF EXISTS (SELECT 1 FROM dbo.page_sections WHERE section_key = @k)
             UPDATE dbo.page_sections SET sort_order = @o, is_visible = @v, layout = @l, updated_at = SYSDATETIME() WHERE section_key = @k
           ELSE INSERT INTO dbo.page_sections (section_key, sort_order, is_visible, layout) VALUES (@k, @o, @v, @l)`
        );
    }
    await tx.commit();
  } catch (e) {
    await tx.rollback();
    throw e;
  }
}

// Lưu nội dung (và bố cục) của 1 mục
export async function saveSection(key, { data, layout }) {
  const meta = SECTION_LIST.find((s) => s.key === key);
  if (!meta || !meta.editable) throw new Error("Mục này không chỉnh nội dung ở đây");
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Nội dung không hợp lệ");
  const json = JSON.stringify(data);
  if (json.length > MAX_JSON) throw new Error("Nội dung quá dài");
  const pool = await getPool();
  const req = pool.request().input("k", sql.NVarChar(50), key).input("d", sql.NVarChar(sql.MAX), json);
  let setLayout = "";
  if (layout !== undefined) {
    if (!meta.layouts.includes(layout)) throw new Error("Bố cục không hợp lệ");
    req.input("l", sql.NVarChar(50), layout);
    setLayout = ", layout = @l";
  }
  await req.query(`UPDATE dbo.page_sections SET data = @d${setLayout}, updated_at = SYSDATETIME() WHERE section_key = @k`);
}

export async function resetSection(key) {
  if (!DEFAULT_DATA[key]) throw new Error("Mục này không có nội dung mặc định");
  await saveSection(key, { data: DEFAULT_DATA[key] });
}
