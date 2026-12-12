// Local QA evidence only. Never accept arbitrary server messages or token values.
export const testNames=['signin','role','upload-valid','upload-corrupt','upload-truncated','upload-oversize','upload-png','upload-jpeg','upload-mime','upload-anonymous','upload-nonadmin','storage-invariants','contact-valid','contact-sequential','contact-concurrent','contact-fresh-control','contact-fresh-race','nonadmin-read','nonadmin-write','nonadmin-api','wrong-password','auth-throttle','refresh-rotation','refresh-replay','global-logout','logout-replay','token-expiry','session-cap','cleanup'];
export const reasons=['accepted','expected-rejection','baseline-missing','baseline-not-attempted','replay-not-run','inbox-unverified','contact-count-mismatch','contact-rejected','payload-mismatch','fresh-control-missing','administrator-sign-in-required','administrator-role-required','administrator-role-unverified','captcha-token-missing','captcha-token-expired','refresh-reuse-unconfirmed','current-refresh-not-rejected','rate-limited','network','unexpected-response','needs-time','insufficient-budget','failed-prerequisite','unexpected-authorization','validation','wrong-origin','token-unavailable','expired','backend','sanitized'];
export const authErrorCodes=['refresh_token_already_used','refresh_token_not_found','session_not_found','session_expired','over_request_rate_limit'];
const invalidatedRefreshCodes=['refresh_token_already_used','refresh_token_not_found','session_not_found'];
export function safeEvidence(value){
 if(!value||Object.keys(value).some(k=>!['test','role','result','reason','httpStatus','count','authErrorCode','currentAuthErrorCode','currentHttpStatus','accessHttpStatus','evidenceSource'].includes(k)))throw Error('Invalid evidence');
 if(!testNames.includes(value.test)||!['administrator','non-admin','signed-out','public','unknown'].includes(value.role)||!['PASS','FAIL','PENDING'].includes(value.result)||!reasons.includes(value.reason))throw Error('Invalid evidence');
 if(value.evidenceSource!==undefined&&!['browser-harness','hosted-auth-log-correlation'].includes(value.evidenceSource))throw Error('Invalid evidence');
 for(const [key,min,max] of [['httpStatus',100,599],['currentHttpStatus',100,599],['accessHttpStatus',100,599],['count',0,10000]])if(value[key]!==undefined&&(!Number.isInteger(value[key])||value[key]<min||value[key]>max))throw Error('Invalid evidence');
 for(const key of ['authErrorCode','currentAuthErrorCode'])if(value[key]!==undefined&&!authErrorCodes.includes(value[key]))throw Error('Invalid evidence');
 return {...value,at:new Date().toISOString()};
}
export function sanitizedAuthErrorCode(body){
 const code=body?.code??body?.error_code;
 return authErrorCodes.includes(code)?code:undefined;
}
export function refreshReplayVerdict({grandparentStatus,grandparentCode,currentStatus,currentCode,accessStatus,accessData}){
 if(grandparentStatus===429||currentStatus===429)return {result:'PENDING',reason:'rate-limited'};
 if(grandparentStatus===0||currentStatus===0)return {result:'PENDING',reason:'network'};
 if(grandparentStatus===200||currentStatus===200)return {result:'FAIL',reason:'unexpected-authorization'};
 if(grandparentStatus!==400||grandparentCode!=='refresh_token_already_used')return {result:'PENDING',reason:'refresh-reuse-unconfirmed'};
 if(currentStatus!==400||!invalidatedRefreshCodes.includes(currentCode))return {result:'PENDING',reason:'current-refresh-not-rejected'};
 if(accessStatus===200&&accessData===true)return {result:'FAIL',reason:'unexpected-authorization'};
 if(!adminDenied(accessStatus,accessData))return {result:'PENDING',reason:'unexpected-response'};
 return {result:'PASS',reason:'expected-rejection'};
}
export function contactVerdict({status,ok,expectedError=false,baseline=false,samePayload=false,countVerified=false,freshControl=false}){
 if(status===429)return {result:'PENDING',reason:'rate-limited'};
 if(!baseline)return {result:'PENDING',reason:'baseline-missing'};
 if(status===201&&ok===true)return {result:'FAIL',reason:'unexpected-authorization'};
 if(status!==400||!expectedError)return {result:'PENDING',reason:status===0?'network':'unexpected-response'};
 if(!samePayload)return {result:'PENDING',reason:'payload-mismatch'};
 if(!countVerified)return {result:'PENDING',reason:'inbox-unverified'};
 if(!freshControl)return {result:'PENDING',reason:'fresh-control-missing'};
 return {result:'PASS',reason:'expected-rejection'};
}
export function contactRoleReason(role){
 if(role==='signed-out')return 'administrator-sign-in-required';
 if(role==='non-admin')return 'administrator-role-required';
 return 'administrator-role-unverified';
}
export function contactResponseReason(status,accepted,count){
 if(status===429)return 'rate-limited';
 if(status===0)return 'network';
 if(status===400)return 'contact-rejected';
 if(!accepted)return 'unexpected-response';
 if(count===null)return 'inbox-unverified';
 if(count!==1)return 'contact-count-mismatch';
 return 'accepted';
}
export function adminDenied(status,data){return (status===200&&data===false)||[401,403].includes(status);}
