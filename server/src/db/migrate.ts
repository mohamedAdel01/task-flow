import fs from 'fs';
import path from 'path';
import { pool } from './index';

async function migrate() {
  if (!pool) {
    console.log('Skipping SQL migration (using in-memory store)');
    return;
  }

  try {
    const sqlPath = path.join(__dirname, 'migrations', '001_initial.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    console.log('Running database migration...');
    await pool.query(sql);
    console.log('Migration completed successfully!');
  } catch (err) {
    console.error('Migration failed:', err);
  } finally {
    await pool.end();
  }
}

if (require.main === module) {
  migrate();
}
