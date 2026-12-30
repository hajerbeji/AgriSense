import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import * as mysql from 'mysql2/promise';

export async function runProductionMigrations() {
  if (process.env.RUN_MIGRATIONS !== 'true') return;
  const databaseUrl = process.env.DATABASE_URL ? new URL(process.env.DATABASE_URL) : undefined;
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || databaseUrl?.hostname || 'mysql',
    port: Number(process.env.DB_PORT || databaseUrl?.port || 3306),
    user: process.env.DB_USER || (databaseUrl?.username ? decodeURIComponent(databaseUrl.username) : 'agrisense'),
    password: process.env.DB_PASSWORD || (databaseUrl?.password ? decodeURIComponent(databaseUrl.password) : 'agrisense_dev'),
    database: process.env.DB_NAME || databaseUrl?.pathname?.replace(/^\//, '') || 'agrisense',
    multipleStatements: true,
    ssl: process.env.DB_SSL === 'true' ? {} : undefined,
    allowPublicKeyRetrieval: process.env.NODE_ENV !== 'production' && process.env.DB_SSL !== 'true'
  });
  try {
    await connection.query(`CREATE TABLE IF NOT EXISTS schema_migrations (filename varchar(255) NOT NULL PRIMARY KEY, applied_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6))`);
    const [rows] = await connection.query('SELECT filename FROM schema_migrations');
    const applied = new Set((rows as Array<{filename:string}>).map(row => row.filename));
    const files = (await readdir(join(__dirname, 'migrations'))).filter(file => file.endsWith('.sql')).sort();
    for (const file of files) {
      if (applied.has(file)) continue;
      const sql = await readFile(join(__dirname, 'migrations', file), 'utf8');
      for (const statement of sql.split(';').map(item => item.trim()).filter(Boolean)) {
        try {
          await connection.query(statement);
        } catch (error) {
          const code = (error as { errno?: number }).errno;
          if (code !== 1061 && code !== 1826) throw error;
        }
      }
      await connection.query('INSERT INTO schema_migrations (filename) VALUES (?)', [file]);
      console.log(JSON.stringify({ action: 'database_migration', migration: file, status: 'applied' }));
    }
  } finally {
    await connection.end();
  }
}
