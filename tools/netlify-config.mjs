import {securityHeaders,csp} from './security-headers.mjs';
import {publicFiles} from './public-files.mjs';

// One cache rule per non-asset URL avoids overlapping no-store/public values.
const block=(url,values)=>`[[headers]]\nfor = ${JSON.stringify(url)}\n[headers.values]\n${Object.entries(values).map(([k,v])=>`${JSON.stringify(k)} = ${JSON.stringify(v)}`).join('\n')}\n`;
const pages=['/',...publicFiles.map(file=>'/'+file),'/admin','/admin/','/admin/login','/admin/login/'];
export const netlifyConfig=`# Generated policy: keep in sync with tools/netlify-config.mjs.
# Hosting stays blocked until critical live security gates pass.
[build]
command = "npm run build"
publish = "dist"

[build.environment]
NODE_VERSION = "24"
NPM_FLAGS = "--ignore-scripts"

# Netlify normalizes trailing slashes before redirect matching. Do not copy
# Vercel's slash-only redirects: Pretty URLs canonicalizes real directories.
[build.processing]
skip_processing = false
[build.processing.html]
pretty_urls = true

${block('/*',{...securityHeaders,'Content-Security-Policy':csp+'; upgrade-insecure-requests','Strict-Transport-Security':'max-age=31536000'})}
${block('/assets/*',{'Cache-Control':'public, max-age=3600, must-revalidate'})}
${pages.map(url=>block(url,{'Cache-Control':'no-store',...(url.startsWith('/admin')?{'X-Robots-Tag':'noindex, nofollow, noarchive'}:{})})).join('\n')}`;

export function requireHostingApproval(environment=process.env){
 if(environment.NETLIFY==='true'&&environment.UNFOLD_HOSTING_APPROVED!=='true'){
  throw Error('Netlify publishing blocked: resolve critical security gates before explicitly setting UNFOLD_HOSTING_APPROVED=true.');
 }
}
