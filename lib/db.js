import sql from "mssql";

const config = {
  server: process.env.DB_SERVER,
  port: Number(process.env.DB_PORT || 1433),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  options: { encrypt: false, trustServerCertificate: true },
  pool: { max: 10, min: 0, idleTimeoutMillis: 30000 },
};

// Giữ 1 pool duy nhất kể cả khi Next.js hot-reload ở chế độ dev
const g = globalThis;

export function getPool() {
  if (!g.__mssqlPool) {
    g.__mssqlPool = new sql.ConnectionPool(config).connect().catch((err) => {
      g.__mssqlPool = null;
      throw err;
    });
  }
  return g.__mssqlPool;
}

export { sql };
