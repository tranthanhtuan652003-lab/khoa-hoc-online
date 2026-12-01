import { getPool, sql } from "./db";

// Các nhóm setting mà trang admin được phép sửa
export const EDITABLE_GROUPS = ["courses_section", "pricing_single", "pricing_combo", "contact"];

// Cột của bảng courses mà admin được sửa (key -> kiểu SQL)
export const COURSE_FIELDS = {
  code: sql.NVarChar(50),
  title: sql.NVarChar(255),
  select_label: sql.NVarChar(255),
  price: sql.Decimal(18, 0),
  price_text: sql.NVarChar(50),
  original_price: sql.Decimal(18, 0),
  duration: sql.NVarChar(100),
  is_combo: sql.Bit,
  is_active: sql.Bit,
  sort_order: sql.Int,
  description: sql.NVarChar(sql.MAX),
  badge: sql.NVarChar(100),
  ai_highlight: sql.NVarChar(sql.MAX),
  session1: sql.NVarChar(sql.MAX),
  session2: sql.NVarChar(sql.MAX),
  card_title: sql.NVarChar(255),
  image_url: sql.NVarChar(500),
  tag_label: sql.NVarChar(150),
  tag_icon: sql.NVarChar(100),
  tag_color: sql.NVarChar(100),
  badge_icon: sql.NVarChar(150),
  ai_icon: sql.NVarChar(100),
  audience: sql.NVarChar(500),
  detail_intro: sql.NVarChar(sql.MAX),
  detail_outcomes: sql.NVarChar(sql.MAX),
  detail_requirements: sql.NVarChar(sql.MAX),
  detail_faq: sql.NVarChar(sql.MAX),
  instructor_name: sql.NVarChar(150),
  instructor_title: sql.NVarChar(255),
  instructor_bio: sql.NVarChar(sql.MAX),
  instructor_avatar: sql.NVarChar(500),
  schedule_text: sql.NVarChar(255),
  category_id: sql.Int,
};

const REQUIRED = ["code", "title", "select_label", "price_text"];

export async function listCourses({ activeOnly = false } = {}) {
  const pool = await getPool();
  const where = activeOnly ? "WHERE c.is_active = 1" : "";
  const r = await pool.request().query(
    `SELECT c.*, cat.name AS category_name, cat.slug AS category_slug, cat.icon AS category_icon
     FROM dbo.courses c LEFT JOIN dbo.course_categories cat ON cat.id = c.category_id
     ${where} ORDER BY c.sort_order, c.id`
  );
  return r.recordset;
}

export async function getCourseByCode(code) {
  const pool = await getPool();
  const r = await pool
    .request()
    .input("code", sql.NVarChar(50), code)
    .query(
      `SELECT c.*, cat.name AS category_name, cat.slug AS category_slug, cat.icon AS category_icon
       FROM dbo.courses c LEFT JOIN dbo.course_categories cat ON cat.id = c.category_id
       WHERE c.code = @code AND c.is_active = 1`
    );
  return r.recordset[0] || null;
}

export async function getSettings(groups = EDITABLE_GROUPS) {
  const pool = await getPool();
  const req = pool.request();
  const names = groups.map((g, i) => {
    req.input(`g${i}`, sql.NVarChar(50), g);
    return `@g${i}`;
  });
  const r = await req.query(
    `SELECT setting_key, setting_group, label, setting_value, input_type, sort_order
     FROM dbo.site_settings WHERE setting_group IN (${names.join(",")}) ORDER BY sort_order`
  );
  return r.recordset;
}

export async function getSettingsMap() {
  const rows = await getSettings();
  return Object.fromEntries(rows.map((r) => [r.setting_key, r.setting_value]));
}

export async function updateSettings(values) {
  const pool = await getPool();
  const tx = new sql.Transaction(pool);
  await tx.begin();
  try {
    let updated = 0;
    for (const [key, value] of Object.entries(values)) {
      const r = await new sql.Request(tx)
        .input("k", sql.NVarChar(100), key)
        .input("v", sql.NVarChar(sql.MAX), String(value ?? ""))
        .query(
          `UPDATE dbo.site_settings SET setting_value = @v, updated_at = SYSDATETIME()
           WHERE setting_key = @k AND setting_group IN ('${EDITABLE_GROUPS.join("','")}')`
        );
      updated += r.rowsAffected[0];
    }
    await tx.commit();
    return updated;
  } catch (e) {
    await tx.rollback();
    throw e;
  }
}

function cleanCourse(input) {
  const data = {};
  for (const key of Object.keys(COURSE_FIELDS)) {
    if (!(key in input)) continue;
    let v = input[key];
    if (key === "is_combo" || key === "is_active") v = v ? 1 : 0;
    else if (key === "price" || key === "original_price" || key === "sort_order" || key === "category_id") {
      v = v === "" || v === null || v === undefined ? null : Number(v);
      if (v !== null && !Number.isFinite(v)) throw new Error(`Trường "${key}" phải là số`);
    } else v = v === null || v === undefined ? null : String(v).trim();
    data[key] = v;
  }
  return data;
}

function bindAll(req, data) {
  for (const [k, v] of Object.entries(data)) req.input(k, COURSE_FIELDS[k], v);
  return req;
}

export async function createCourse(input) {
  const data = cleanCourse(input);
  for (const k of REQUIRED) if (!data[k]) throw new Error(`Thiếu trường bắt buộc: ${k}`);
  if (data.price == null) data.price = 0;
  const pool = await getPool();
  const cols = Object.keys(data);
  const r = await bindAll(pool.request(), data).query(
    `INSERT INTO dbo.courses (${cols.join(",")}) OUTPUT INSERTED.* VALUES (${cols.map((c) => "@" + c).join(",")})`
  );
  return r.recordset[0];
}

export async function updateCourse(id, input) {
  const data = cleanCourse(input);
  for (const k of REQUIRED) if (k in data && !data[k]) throw new Error(`Trường bắt buộc không được để trống: ${k}`);
  if ("price" in data && data.price == null) throw new Error("Giá không được để trống");
  const cols = Object.keys(data);
  if (!cols.length) throw new Error("Không có dữ liệu để cập nhật");
  const pool = await getPool();
  const r = await bindAll(pool.request(), data)
    .input("id", sql.Int, id)
    .query(`UPDATE dbo.courses SET ${cols.map((c) => `${c} = @${c}`).join(", ")} OUTPUT INSERTED.* WHERE id = @id`);
  return r.recordset[0] || null;
}

export async function deleteCourse(id) {
  const pool = await getPool();
  const r = await pool.request().input("id", sql.Int, id).query("DELETE FROM dbo.courses WHERE id = @id");
  return r.rowsAffected[0];
}
