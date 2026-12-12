import test from 'node:test';
import assert from 'node:assert/strict';
import {safeEvidence,contactVerdict,contactRoleReason,contactResponseReason,refreshReplayVerdict,sanitizedAuthErrorCode,adminDenied} from '../tools/security-test-results.mjs';
test('replay evidence requires a successful baseline, unchanged payload, inbox count and fresh control',()=>{
 const proof={status:400,expectedError:true,baseline:true,samePayload:true,countVerified:true,freshControl:true};
 assert.equal(contactVerdict(proof).result,'PASS');
 assert.equal(contactVerdict({...proof,samePayload:false}).reason,'payload-mismatch');
 assert.equal(contactVerdict({...proof,countVerified:false}).reason,'inbox-unverified');
 assert.equal(contactVerdict({...proof,freshControl:false}).reason,'fresh-control-missing');
 assert.equal(contactVerdict({...proof,status:400,expectedError:false}).reason,'unexpected-response');
 for(const key of ['expectedError','baseline'])assert.equal(contactVerdict({...proof,[key]:false}).result,'PENDING');
 for(const status of [0,401,403,429,500])assert.equal(contactVerdict({...proof,status}).result,'PENDING');
 assert.equal(contactVerdict({...proof,status:201,ok:true}).result,'FAIL');
});
test('contact prerequisites and responses map to sanitized diagnostic categories',()=>{
 assert.equal(contactRoleReason('signed-out'),'administrator-sign-in-required');
 assert.equal(contactRoleReason('non-admin'),'administrator-role-required');
 assert.equal(contactRoleReason('unknown'),'administrator-role-unverified');
 for(const reason of ['administrator-sign-in-required','administrator-role-required','administrator-role-unverified','captcha-token-missing','captcha-token-expired','contact-rejected','contact-count-mismatch','fresh-control-missing'])assert.equal(safeEvidence({test:'contact-valid',role:'public',result:'PENDING',reason}).reason,reason);
 assert.equal(contactResponseReason(429,false,null),'rate-limited');
 assert.equal(contactResponseReason(0,false,null),'network');
 assert.equal(contactResponseReason(400,false,null),'contact-rejected');
 assert.equal(contactResponseReason(201,true,null),'inbox-unverified');
 assert.equal(contactResponseReason(201,true,0),'contact-count-mismatch');
 assert.equal(contactResponseReason(201,true,1),'accepted');
});
test('refresh replay requires the Supabase token-reuse code and confirmed session denial',()=>{
 const proof={grandparentStatus:400,grandparentCode:'refresh_token_already_used',currentStatus:400,currentCode:'session_not_found',accessStatus:403,accessData:null};
 assert.deepEqual(refreshReplayVerdict(proof),{result:'PASS',reason:'expected-rejection'});
 assert.equal(refreshReplayVerdict({...proof,grandparentCode:'refresh_token_not_found'}).reason,'refresh-reuse-unconfirmed');
 assert.equal(refreshReplayVerdict({...proof,currentCode:'invalid_credentials'}).reason,'current-refresh-not-rejected');
 assert.equal(refreshReplayVerdict({...proof,currentCode:'session_expired'}).reason,'current-refresh-not-rejected');
 assert.equal(refreshReplayVerdict({...proof,currentStatus:200}).result,'FAIL');
 assert.equal(refreshReplayVerdict({...proof,accessStatus:200,accessData:true}).result,'FAIL');
 assert.equal(refreshReplayVerdict({...proof,accessStatus:500,accessData:null}).reason,'unexpected-response');
 assert.equal(refreshReplayVerdict({...proof,grandparentStatus:429}).reason,'rate-limited');
 assert.equal(sanitizedAuthErrorCode({code:'refresh_token_already_used'}),'refresh_token_already_used');
 assert.equal(sanitizedAuthErrorCode({error_code:'session_not_found'}),'session_not_found');
 assert.equal(sanitizedAuthErrorCode({code:'unexpected arbitrary server text'}),undefined);
 assert.equal(safeEvidence({test:'refresh-replay',role:'administrator',result:'PENDING',reason:'refresh-reuse-unconfirmed',httpStatus:400,authErrorCode:'refresh_token_already_used'}).authErrorCode,'refresh_token_already_used');
 assert.equal(safeEvidence({test:'refresh-replay',role:'administrator',result:'PENDING',reason:'unexpected-response',evidenceSource:'hosted-auth-log-correlation'}).evidenceSource,'hosted-auth-log-correlation');
 for(const code of ['raw refresh token','arbitrary server text'])assert.throws(()=>safeEvidence({test:'refresh-replay',role:'administrator',result:'PENDING',reason:'unexpected-response',authErrorCode:code}));
 assert.throws(()=>safeEvidence({test:'refresh-replay',role:'administrator',result:'PENDING',reason:'unexpected-response',evidenceSource:'arbitrary text'}));
});
test('revocation can return false with HTTP 200; unrelated failures are not authorization proof',()=>{
 assert.ok(adminDenied(200,false));assert.ok(adminDenied(401,null));
 for(const status of [0,400,429,500])assert.equal(adminDenied(status,null),false);
 assert.equal(adminDenied(200,true),false);
});
test('evidence rejects arbitrary messages and secret-bearing fields',()=>{
 assert.equal(safeEvidence({test:'contact-valid',role:'public',result:'PASS',reason:'accepted',httpStatus:201}).result,'PASS');
 for(const extra of [{token:'not-a-real-token'},{password:'synthetic'},{message:'anything'},{reason:'arbitrary server text'},{httpStatus:0}])assert.throws(()=>safeEvidence({test:'signin',role:'unknown',result:'FAIL',reason:'sanitized',...extra}));
});
