import mysql from '../backend/node_modules/mysql2/promise.js';
import {randomUUID} from 'node:crypto';

const retentionDays=Number(process.env.TELEMETRY_RETENTION_DAYS||365);
const db=await mysql.createConnection({host:process.env.DB_HOST||'127.0.0.1',port:Number(process.env.DB_PORT||3307),user:process.env.DB_USER||'agrisense',password:process.env.DB_PASSWORD||'agrisense_dev',database:process.env.DB_NAME||'agrisense'});
try {
  const [devices]=await db.query('SELECT id, zoneId, organizationId FROM devices LIMIT 1');
  const device=devices[0]; if(!device) throw new Error('No device fixture exists; seed the database first');
  const id=randomUUID(); const oldDate=new Date(Date.now()-(retentionDays+2)*86400000);
  await db.query('INSERT INTO readings (id,deviceId,zoneId,organizationId,recordedAt,soilMoisture,airTemperature,airHumidity,waterFlow,reservoirLevel) VALUES (?,?,?,?,?,?,?,?,?,?)',[id,device.id,device.zoneId,device.organizationId,oldDate,50,25,50,10,80]);
  const [deleted]=await db.query(`DELETE FROM readings WHERE id=? AND recordedAt < NOW() - INTERVAL ${retentionDays} DAY`,[id]);
  if(deleted.affectedRows!==1) throw new Error('Retention assertion failed: old telemetry was not deleted');
  console.log(JSON.stringify({status:'ok',retentionDays,oldTelemetryDeleted:true}));
} finally { await db.end(); }
