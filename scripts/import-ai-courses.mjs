import sql from "mssql";
import { AI_COURSES } from "../lib/ai-courses.mjs";

const args = process.argv.slice(2);
if (args.length > 1 || (args.length === 1 && args[0] !== "--apply")) {
  throw new Error("Cách dùng: npm run db:ai [-- --apply]");
}
const apply = args[0] === "--apply";

const pool = await new sql.ConnectionPool({
  server: process.env.DB_SERVER,
  port: Number(process.env.DB_PORT || 1433),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  options: { encrypt: false, trustServerCertificate: true },
}).connect();

async function planCourses(connection) {
  const codes = AI_COURSES.flatMap(({ code, legacyCode }) => [code, legacyCode]);
  const request = new sql.Request(connection);
  const parameters = codes.map((code, index) => {
    const parameter = `code${index}`;
    request.input(parameter, sql.NVarChar(50), code);
    return `@${parameter}`;
  });
  const { recordset } = await request.query(`SELECT code FROM dbo.courses WHERE code IN (${parameters.join(", ")})`);
  const existing = new Set(recordset.map(({ code }) => code.trim().toUpperCase()));
  return AI_COURSES.map((course) => {
    if (existing.has(course.code)) return { course, status: "exists" };
    if (existing.has(course.legacyCode)) return { course, status: "legacy" };
    return { course, status: "insert" };
  });
}

async function importCourses(transaction) {
  await transaction.begin(sql.ISOLATION_LEVEL.SERIALIZABLE);
  try {
    const plan = await planCourses(transaction);
    for (const { course, status } of plan) {
      if (status !== "insert") continue;
      await new sql.Request(transaction)
        .input("code", sql.NVarChar(50), course.code)
        .input("title", sql.NVarChar(255), course.title)
        .input("duration", sql.NVarChar(100), `${course.sessions} buổi`)
        .input("sortOrder", sql.Int, Number(course.code.split("-").at(-1)))
        .query(`INSERT INTO dbo.courses (code, title, select_label, price, price_text, duration, is_combo, is_active, sort_order)
                VALUES (@code, @title, @title, 0, N'Liên hệ tư vấn', @duration, 0, 0, @sortOrder)`);
    }
    await transaction.commit();
    return plan;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}

try {
  const plan = apply ? await importCourses(new sql.Transaction(pool)) : await planCourses(pool);
  for (const { course, status } of plan) {
    if (status === "legacy") console.warn(`Cần đối chiếu ${course.legacyCode} trước khi thêm ${course.code} — ${course.title}`);
    if (status === "insert") console.log(`${apply ? "Đã thêm" : "Sẽ thêm"} ${course.code} — ${course.title}`);
  }
  const inserted = plan.filter(({ status }) => status === "insert").length;
  const countExisting = plan.filter(({ status }) => status === "exists").length;
  const countLegacy = plan.filter(({ status }) => status === "legacy").length;
  console.log(`${apply ? "Đã thêm" : "Sẽ thêm"} ${inserted} khóa ở trạng thái ngừng đăng ký. Đã có ${countExisting} mã mới, cần đối chiếu ${countLegacy} mã cũ.`);
} finally {
  await pool.close();
}
