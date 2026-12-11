export const projectOrigin='https://wyymhlrjmugyvgbxqbkd.supabase.co';
export const csp="default-src 'self'; script-src 'self' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: "+projectOrigin+"; font-src 'self'; connect-src 'self' "+projectOrigin+" https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";
export const securityHeaders={
 'Content-Security-Policy':csp,
 'X-Content-Type-Options':'nosniff',
 'Referrer-Policy':'strict-origin-when-cross-origin',
 'Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
 'X-Frame-Options':'DENY'
};
export function responseHeaders(file,{production=false}={}){
 return {...securityHeaders,
  ...(production?{'Strict-Transport-Security':'max-age=31536000'}:{}),
  'Cache-Control':file.startsWith('assets/')?'public, max-age=3600, must-revalidate':'no-store',
  ...(file.startsWith('admin/')?{'X-Robots-Tag':'noindex, nofollow, noarchive'}:{})};
}
export const vercelConfig={
 $schema:'https://openapi.vercel.sh/vercel.json',framework:null,
 buildCommand:'npm run build',outputDirectory:'dist',installCommand:'npm ci',
 headers:[{source:'/(.*)',headers:Object.entries({...securityHeaders,'Content-Security-Policy':csp+'; upgrade-insecure-requests','Strict-Transport-Security':'max-age=31536000','Cache-Control':'no-store'}).map(([key,value])=>({key,value}))},
 {source:'/assets/(.*)',headers:[{key:'Cache-Control',value:'public, max-age=3600, must-revalidate'}]},
 {source:'/admin/:path*',headers:[{key:'X-Robots-Tag',value:'noindex, nofollow, noarchive'}]}],
 redirects:[{source:'/admin/login',destination:'/admin/login/',permanent:true},{source:'/admin',destination:'/admin/',permanent:true}]
};
