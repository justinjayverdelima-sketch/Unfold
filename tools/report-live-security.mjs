import fs from 'node:fs';
import {safeEvidence,testNames} from './security-test-results.mjs';
const file='.checks/live-security-events.jsonl',latest=new Map();
if(fs.existsSync(file))for(const line of fs.readFileSync(file,'utf8').trim().split('\n').filter(Boolean)){
 const {at,...entry}=JSON.parse(line);safeEvidence(entry);
 if(!Number.isFinite(Date.parse(at)))throw Error('Invalid evidence time');
 latest.set(entry.test,{...entry,at});
}
const summary={at:new Date().toISOString(),project:'wyymhlrjmugyvgbxqbkd',scope:'Sanitized manual-assisted browser events and explicit hosted Auth log correlations; no raw credentials, tokens or content',checks:testNames.map(test=>latest.get(test)||{test,result:'PENDING',reason:'not-run'})};
fs.writeFileSync('.checks/live-security-summary.json',JSON.stringify(summary,null,2));
console.log(JSON.stringify(summary));
