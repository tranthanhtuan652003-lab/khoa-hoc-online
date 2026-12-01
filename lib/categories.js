import { getPool, sql } from "./db";

// "Quản trị & Vận hành" -> "quan-tri-van-hanh"
export function slugify(s) {
  return String(s || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 140);
}

export async function listCategories({ activeOnly = false } = {}) {
  const pool = await getPool();
  const r = await pool.request().query(`
    SELECT c.*,
      (SELECT COUNT(*) FROM dbo.courses x WHERE x.category_id = c.id AND x.is_combo = 0) AS course_count,
      (SELECT COUNT(*) FROM dbo.courses x WHERE x.category_id = c.id AND x.is_combo = 0 AND x.is_active = 1) AS active_count
    FROM dbo.course_categories c
    ${activeOnly ? "WHERE c.is_active = 1" : ""}
    ORDER BY c.sort_order, c.id`);
  return r.recordset;
}

function clean(input, partial) {
  const d = {};
  if (!partial || "name" in input) {
    d.name = String(input.name ?? "").trim().slice(0, 150);
    if (!d.name) throw new Error("Tên danh mục không được để trống");
  }
  if (!partial || "slug" in input || "name" in input) {
    d.slug = slugify(input.slug || input.name);
    if (!d.slug) throw new Error("Đường dẫn (slug) không hợp lệ");
  }
  if ("icon" in input) d.icon = String(input.icon || "").trim().slice(0, 100) || null;
  if ("description" in input) d.description = String(input.description || "").trim().slice(0, 500) || null;
  if ("sort_order" in input) d.sort_order = Number(input.sort_order) || 0;
  if ("is_active" in input) d.is_active = input.is_active ? 1 : 0;
  return d;
}

const TYPES = {
  name: sql.NVarChar(150),
  slug: sql.NVarChar(150),
  icon: sql.NVarChar(100),
  description: sql.NVarChar(500),
  sort_order: sql.Int,
  is_active: sql.Bit,
};

function bind(req, d) {
  for (const [k, v] of Object.entries(d)) req.input(k, TYPES[k], v);
  return req;
}

function friendly(e) {
  if (e.number === 2627 || e.number === 2601) return new Error("Đường dẫn (slug) đã tồn tại, hãy đặt tên khác");
  return e;
}

export async function createCategory(input) {
  const d = clean(input, false);
  const pool = await getPool();
  const cols = Object.keys(d);
  try {
    const r = await bind(pool.request(), d).query(
      `INSERT INTO dbo.course_categories (${cols.join(",")}) OUTPUT INSERTED.* VALUES (${cols.map((c) => "@" + c).join(",")})`
    );
    return r.recordset[0];
  } catch (e) {
    throw friendly(e);
  }
}

export async function updateCategory(id, input) {
  const d = clean(input, true);
  const cols = Object.keys(d);
  if (!cols.length) throw new Error("Không có dữ liệu để cập nhật");
  const pool = await getPool();
  try {
    const r = await bind(pool.request(), d)
      .input("id", sql.Int, id)
      .query(`UPDATE dbo.course_categories SET ${cols.map((c) => `${c} = @${c}`).join(", ")} OUTPUT INSERTED.* WHERE id = @id`);
    return r.recordset[0] || null;
  } catch (e) {
    throw friendly(e);
  }
}

// Xóa danh mục: các khóa học thuộc danh mục sẽ chuyển về "Chưa phân loại" (FK ON DELETE SET NULL)
export async function deleteCategory(id) {
  const pool = await getPool();
  const r = await pool.request().input("id", sql.Int, id).query("DELETE FROM dbo.course_categories WHERE id = @id");
  return r.rowsAffected[0];
}
