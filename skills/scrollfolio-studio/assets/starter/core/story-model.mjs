export const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
export const progress=(y,travel)=>clamp(y/Math.max(1,travel));
export const mode=p=>p<=0?'intro':p>=.98?'outro':'main';
export const sampleTime=(p,duration,fps=24)=>clamp(p*duration,0,Math.max(0,duration-1/fps));
export const ease=(from,to,ms)=>from+(to-from)*(1-Math.exp(-Math.min(ms,100)/85));
export function publicLink(value,base){
 if(typeof value!=='string'||!value.trim()||/^[a-z]:[\\/]/i.test(value))return null;
 try{const url=new URL(value,base);return ['http:','https:','mailto:'].includes(url.protocol)&&!url.username&&!url.password?url.href:null;}catch{return null;}
}
export function localMedia(value,base){const link=publicLink(value,base);if(!link)return null;const u=new URL(link);return u.origin===new URL(base).origin&&['http:','https:'].includes(u.protocol)?u.href:null;}
