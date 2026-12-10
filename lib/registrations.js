import crypto from "crypto";
import { getPool, sql } from "./db";
import { getAiCourse } from "./ai-courses.mjs";

export const STATUSES = ["Mới đăng ký", "Đã liên hệ", "Đã xác nhận", "Đã thanh toán", "Đã hủy"];

const LEARNING_MODES = {
  online: "Online Tương Tác Qua Zoom",
  offline: "Offline Tại Phòng Lab (ĐH Lạc Hồng)",
};

export class ValidationError extends Error {
  constructor(errors) {
    super(Object.values(errors)[0]);
    this.errors = errors;
  }
}

const clean = (v, max) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);

export function validateRegistration(input) {
  const data = {
    fullname: clean(input.fullname, 200),
    phone: clean(input.phone, 30).replace(/[\s.\-()]/g, ""),
    email: clean(input.email, 200).toLowerCase(),
    course_code: clean(input.course_code, 50),
    learning_mode: clean(input.learning_mode, 20),
  };
  const errors = {};
  if (data.fullname.length < 2) errors.fullname = "Vui lòng nhập họ và tên";
  else if (/[0-9<>{}]/.test(data.fullname)) errors.fullname = "Họ tên không hợp lệ";
  if (!/^(\+?84|0)(3|5|7|8|9)\d{8}$/.test(data.phone)) errors.phone = "Số điện thoại không hợp lệ (VD: 0912345678)";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) errors.email = "Email không hợp lệ";
  if (!data.course_code) errors.course_code = "Vui lòng chọn khóa học";
  if (!LEARNING_MODES[data.learning_mode]) errors.learning_mode = "Vui lòng chọn hình thức học";
  if (Object.keys(errors).length) throw new ValidationError(errors);
  return data;
}

function makeRegCode() {
  const d = new Date(Date.now() + 7 * 3600 * 1000); // giờ Việt Nam
  const ymd = d.toISOString().slice(2, 10).replace(/-/g, "");
  return `DK${ymd}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function createRegistration(input) {
  const data = validateRegistration(input);
  const pool = await getPool();

  // Lấy tên khóa & giá từ CSDL (không tin dữ liệu giá do trình duyệt gửi lên)
  const c = await pool
    .request()
    .input("code", sql.NVarChar(50), data.course_code)
    .query("SELECT code, title, price_text, is_combo FROM dbo.courses WHERE code = @code AND is_active = 1");
  const course = c.recordset[0];
  if (!course) throw new ValidationError({ course_code: "Khóa học không tồn tại hoặc đã đóng đăng ký" });
  const aiCourse = getAiCourse(course.code);
  const isRoadmapCourse = aiCourse?.code === String(course.code).trim().toUpperCase();
  if (isRoadmapCourse && course.is_combo) {
    throw new ValidationError({ course_code: "Khóa học không tồn tại hoặc đã đóng đăng ký" });
  }
  if (isRoadmapCourse && data.learning_mode !== "offline") {
    throw new ValidationError({ learning_mode: "Khóa này học trực tiếp tại phòng lab của ĐH Lạc Hồng" });
  }
  const courseName = isRoadmapCourse ? aiCourse.title : course.title;

  // Chặn gửi trùng: cùng SĐT + cùng khóa trong 10 phút
  const dup = await pool
    .request()
    .input("phone", sql.NVarChar(30), data.phone)
    .input("code", sql.NVarChar(50), course.code)
    .query(
      `SELECT TOP 1 reg_code FROM dbo.registrations
       WHERE phone = @phone AND course_code = @code AND created_at > DATEADD(MINUTE, -10, SYSDATETIME())`
    );
  const courseDetails = { course_code: isRoadmapCourse ? aiCourse.code : course.code, course_name: courseName, price_text: course.price_text };
  if (dup.recordset[0]) return { reg_code: dup.recordset[0].reg_code, duplicate: true, ...courseDetails };

  for (let attempt = 0; attempt < 3; attempt++) {
    const reg_code = makeRegCode();
    try {
      await pool
        .request()
        .input("reg_code", sql.NVarChar(30), reg_code)
        .input("fullname", sql.NVarChar(200), data.fullname)
        .input("phone", sql.NVarChar(30), data.phone)
        .input("email", sql.NVarChar(200), data.email)
        .input("course_code", sql.NVarChar(50), course.code)
        .input("course_name", sql.NVarChar(255), courseName)
        .input("price_text", sql.NVarChar(50), course.price_text)
        .input("learning_mode", sql.NVarChar(150), LEARNING_MODES[data.learning_mode])
        .input("note", sql.NVarChar(500), isRoadmapCourse ? "Chờ Khoa liên hệ xác nhận" : "Chờ liên hệ xác nhận trong 15p")
        .query(
          `INSERT INTO dbo.registrations (reg_code, fullname, phone, email, course_code, course_name, price_text, learning_mode, note)
           VALUES (@reg_code, @fullname, @phone, @email, @course_code, @course_name, @price_text, @learning_mode, @note)`
        );
      return { reg_code, duplicate: false, ...courseDetails, learning_mode: LEARNING_MODES[data.learning_mode] };
    } catch (e) {
      if (e.number !== 2627 && e.number !== 2601) throw e; // trùng mã -> thử mã khác
    }
  }
  throw new Error("Không tạo được mã đăng ký, vui lòng thử lại");
}

/* ---------- Admin ---------- */

export async function listRegistrations({ q = "", status = "", page = 1, pageSize = 20 } = {}) {
  const pool = await getPool();
  const where = [];
  const bind = (req) => {
    if (q) req.input("q", sql.NVarChar(200), `%${q}%`);
    if (status) req.input("status", sql.NVarChar(100), status);
    return req;
  };
  if (q) where.push("(fullname LIKE @q OR phone LIKE @q OR email LIKE @q OR reg_code LIKE @q)");
  if (status) where.push("status = @status");
  const w = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const size = Math.min(Math.max(Number(pageSize) || 20, 1), 500);
  const p = Math.max(Number(page) || 1, 1);

  const r = await bind(pool.request())
    .input("off", sql.Int, (p - 1) * size)
    .input("size", sql.Int, size)
    .query(
      `SELECT COUNT(*) AS total FROM dbo.registrations ${w};
       SELECT * FROM dbo.registrations ${w} ORDER BY created_at DESC, id DESC OFFSET @off ROWS FETCH NEXT @size ROWS ONLY;`
    );
  const stats = await pool.request().query("SELECT status, COUNT(*) AS n FROM dbo.registrations GROUP BY status");
  return {
    total: r.recordsets[0][0].total,
    page: p,
    pageSize: size,
    rows: r.recordsets[1],
    stats: Object.fromEntries(stats.recordset.map((s) => [s.status, s.n])),
  };
}

export async function updateRegistration(id, { status, note }) {
  const sets = [];
  const pool = await getPool();
  const req = pool.request().input("id", sql.Int, id);
  if (status !== undefined) {
    if (!STATUSES.includes(status)) throw new Error("Trạng thái không hợp lệ");
    sets.push("status = @status");
    req.input("status", sql.NVarChar(100), status);
  }
  if (note !== undefined) {
    sets.push("note = @note");
    req.input("note", sql.NVarChar(500), String(note).slice(0, 500));
  }
  if (!sets.length) throw new Error("Không có dữ liệu để cập nhật");
  const r = await req.query(
    `UPDATE dbo.registrations SET ${sets.join(", ")}, updated_at = SYSDATETIME() OUTPUT INSERTED.* WHERE id = @id`
  );
  return r.recordset[0] || null;
}

export async function deleteRegistration(id) {
  const pool = await getPool();
  const r = await pool.request().input("id", sql.Int, id).query("DELETE FROM dbo.registrations WHERE id = @id");
  return r.rowsAffected[0];
}
