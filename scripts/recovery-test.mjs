import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const run=promisify(execFile); const api=process.env.AGRISENSE_HEALTH||'http://localhost:3000/api/health';
const waitForHealth=async()=>{for(let i=0;i<30;i++){try{const response=await fetch(api);if(response.ok)return true;}catch{}await new Promise(resolve=>setTimeout(resolve,2000));}return false;};
if(!await waitForHealth())throw new Error(`API is not healthy before recovery test: ${api}`);
await run(process.env.COMPOSE_BIN||'docker',['compose','restart','mysql'],{stdio:'inherit'});
if(!await waitForHealth())throw new Error('API did not recover after the MySQL restart');
console.log(JSON.stringify({status:'ok',checks:['health-before','mysql-restart','health-after']}));
