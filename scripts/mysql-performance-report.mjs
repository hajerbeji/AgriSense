import mysql from '../backend/node_modules/mysql2/promise.js';
import {mkdir, writeFile} from 'node:fs/promises';

const db = await mysql.createConnection({host:process.env.DB_HOST||'127.0.0.1',port:Number(process.env.DB_PORT||3307),user:process.env.DB_USER||'agrisense',password:process.env.DB_PASSWORD||'agrisense_dev',database:process.env.DB_NAME||'agrisense'});
try {
  const [indexes] = await db.query("SELECT TABLE_NAME, INDEX_NAME, COLUMN_NAME, SEQ_IN_INDEX FROM information_schema.statistics WHERE table_schema = DATABASE() ORDER BY TABLE_NAME, INDEX_NAME, SEQ_IN_INDEX");
  const [plan] = await db.query("EXPLAIN FORMAT=JSON SELECT deviceId, recordedAt, soilMoisture FROM readings WHERE organizationId = 'performance-check' AND recordedAt >= NOW() - INTERVAL 7 DAY ORDER BY recordedAt ASC LIMIT 500");
  const report={generatedAt:new Date().toISOString(),database:process.env.DB_NAME||'agrisense',indexes,queryPlan:plan};
  await mkdir('artifacts',{recursive:true}); await writeFile('artifacts/mysql-performance-report.json',JSON.stringify(report,null,2)); console.log(JSON.stringify({status:'ok',file:'artifacts/mysql-performance-report.json'}));
} finally { await db.end(); }
