import fs from 'fs';
import path from 'path';
import { closePool, getPool } from '../../src/server/db';

async function initDatabase() {
  const sql = fs.readFileSync(path.join(process.cwd(), 'scripts/db/schema.sql'), 'utf-8');
  console.log('Dang tao bang tren Supabase...');
  await getPool().query(sql);
  console.log('Tao bang thanh cong!');
}

initDatabase()
  .catch((err) => {
    console.error('Loi tao bang:', err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(closePool);
