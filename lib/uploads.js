import { getPool, sql } from "./db";

export const MAX_BYTES = 5 * 1024 * 1024; // 5MB

// Chỉ nhận ảnh raster phổ biến, kiểm tra cả "chữ ký" đầu file (không tin đuôi file / mime trình duyệt gửi).
// Không nhận SVG vì có thể chứa mã JavaScript.
function detectMime(buf) {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buf.length >= 6 && /^GIF8[79]a$/.test(buf.subarray(0, 6).toString("ascii"))) return "image/gif";
  if (buf.length >= 12 && buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") return "image/webp";
  return null;
}

export async function saveUpload(file) {
  if (!file || typeof file.arrayBuffer !== "function") throw new Error("Chưa chọn file ảnh");
  if (file.size > MAX_BYTES) throw new Error("Ảnh quá lớn (tối đa 5MB)");
  const buf = Buffer.from(await file.arrayBuffer());
  const mime = detectMime(buf);
  if (!mime) throw new Error("Chỉ chấp nhận ảnh JPG, PNG, WEBP hoặc GIF");

  const name = String(file.name || "anh").replace(/[^\w.\-() ]+/g, "_").slice(0, 200);
  const pool = await getPool();
  const r = await pool
    .request()
    .input("name", sql.NVarChar(255), name)
    .input("mime", sql.NVarChar(100), mime)
    .input("size", sql.Int, buf.length)
    .input("data", sql.VarBinary(sql.MAX), buf)
    .query("INSERT INTO dbo.uploads (file_name, mime_type, size_bytes, data) OUTPUT INSERTED.id VALUES (@name, @mime, @size, @data)");
  const id = r.recordset[0].id;
  return { id, url: `/media/${id}`, size: buf.length, mime };
}

export async function getUpload(id) {
  const pool = await getPool();
  const r = await pool.request().input("id", sql.Int, id).query("SELECT mime_type, data FROM dbo.uploads WHERE id = @id");
  return r.recordset[0] || null;
}
