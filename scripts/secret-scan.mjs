import {execFileSync} from 'node:child_process';
const files=execFileSync('git',['ls-files','--cached','--others','--exclude-standard'],{encoding:'utf8'}).split(/\r?\n/).filter(Boolean);
const forbidden=/(-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|AKIA[0-9A-Z]{16}|aws_secret_access_key\s*[:=]|(?:api|access|refresh|jwt)[_-]?token\s*[:=]\s*['"][A-Za-z0-9+/=_-]{24,}['"])/i;
const offenders=[];
for(const file of files){if(file.endsWith('.env')||file.includes('node_modules/')||file.startsWith('.git/')){offenders.push(file);continue;}try{let text=await (await import('node:fs/promises')).readFile(file,'utf8');text=text.replaceAll('Demo123!','TEST_FIXTURE').replaceAll('Integration123!','TEST_FIXTURE').replaceAll('password123','TEST_FIXTURE').replaceAll('ci-test-secret-change-me','TEST_FIXTURE');if(forbidden.test(text)&&!file.endsWith('.env.example'))offenders.push(file);}catch{} }
if(offenders.length){console.error(`Potential secrets found in: ${offenders.join(', ')}`);process.exit(1);}console.log(JSON.stringify({status:'ok',filesScanned:files.length,secretsFound:0}));
