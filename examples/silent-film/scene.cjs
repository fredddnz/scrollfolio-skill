// Original vector practice actor. No personal portrait, generator asset or live AI.
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const clamp=n=>Math.max(0,Math.min(1,n));
const ease=n=>1-(1-clamp(n))**3;
const blue='#235dff',ink='#111927',grey='#697585',light='#d4dce7';
const text=(s,x,y,size=44,color=ink,weight=600,extra='')=>`<text x="${x}" y="${y}" font-family="Arial,Helvetica,sans-serif" font-size="${size}" font-weight="${weight}" fill="${color}" ${extra}>${esc(s)}</text>`;
const line=(d,color=blue,dash='')=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" ${dash?'stroke-dasharray="'+dash+'"':''}/>`;
function file(x,y,color=blue){return `<g transform="translate(${x},${y})" fill="white" stroke="${color}" stroke-width="5"><path d="M0 0H61L86 25V116H0Z M61 0V25H86"/></g>`;}
function folder(x,y,label,color=grey){return `<g transform="translate(${x},${y})" fill="white" stroke="${color}" stroke-width="5"><path d="M0 35V10H55L78 35H170V130H0Z"/><path d="M0 47H170"/></g>`+text(label,x+85,y+186,34,color,600,'text-anchor="middle"');}
function actor(x,y,scale,pose,phase){
 const float=pose==='float',work=pose==='work',look=Math.sin(phase*2.5)*9;
 const turn=float?-12*Math.sin(phase*2):0;
 return `<g transform="translate(${x},${y+(float?-Math.sin(phase*1.7)*45:0)}) rotate(${turn}) scale(${scale})">
 <ellipse cx="0" cy="159" rx="109" ry="17" fill="#eef1f7"/>
 <path d="M-49 83L-57 151H-17L-5 87M13 87L19 151H59L51 83" fill="#252d40"/>
 <rect x="-63" y="-11" width="126" height="121" rx="29" fill="${blue}"/>
 ${float?'<path d="M-57 8L-127 -59M57 8L116 -45" stroke="#235dff" stroke-width="27" stroke-linecap="round"/>':'<path d="M-57 13L-76 75M57 13L76 75" stroke="#235dff" stroke-width="27" stroke-linecap="round"/>'}
 <circle cx="0" cy="-78" r="65" fill="#f2c397"/>
 <path d="M-64 -91C-84 -165 90 -165 62 -92L39 -114L11 -101L-13 -122L-42 -102Z" fill="${ink}"/>
 <g transform="translate(${look},0)" fill="none" stroke="${ink}" stroke-width="4"><rect x="-50" y="-95" width="43" height="30" rx="10"/><rect x="7" y="-95" width="43" height="30" rx="10"/><path d="M-7 -82H7 M-14 -45Q0 -35 14 -45"/></g>
 <circle cx="${-27+look}" cy="-80" r="4" fill="${ink}"/><circle cx="${27+look}" cy="-80" r="4" fill="${ink}"/>
 ${work?'<rect x="-82" y="17" width="164" height="92" rx="7" fill="#30394d"/><path d="M-94 110H94" stroke="#697585" stroke-width="8"/>':''}
 ${float?'<g transform="translate(-134,-84) rotate(-17)"><rect width="92" height="62" rx="5" fill="#30394d"/><path d="M-4 64H96" stroke="#697585" stroke-width="6"/></g>':''}
 </g>`;
}
const stages=[{start:0,end:2,label:'WORK'},{start:2,end:5,label:'STEP IN'},{start:5,end:9,label:'TRACE'},{start:9,end:15,label:'CHOOSE'},{start:15,end:20,label:'FIX'},{start:20,end:25,label:'HANDOVER'},{start:25,end:30,label:'YOUR TEAM'}];
function scene(t,labels={}){
 t=Math.max(0,Math.min(29.999,t));const stage=stages.find(s=>t>=s.start&&t<s.end),a=t-stage.start;
 let b='';
 if(t<5){
  b+=actor(265,1065,1.25,'head',t);
  if(t<2){b+=text('Make AI',530,610,73)+text('WORK.',520,785,145,t>1?blue:ink,900);b+=file(605,925,grey)+line('M735 988H947')+text('Review',867,1080,38);}
  else if(t<3){b+=file(620,800,grey)+text('Paused',665,1000,47,'#bc3f44');}
  else b+=text('I STEP',515,600,110,ink,900)+text('IN.',515,755,145,ink,900)+file(625,870)+text('Find the cause.',530,1100,44);
 }else if(t<9){
  b+=text('TRACE',62,500,143,t>7?blue:ink,900)+folder(160,690,'expected/')+folder(670,690,'saved/',t>7?blue:grey)+text('≠',510,790,72,'#bc3f44');
  const x=245+ease(a/3)*510;b+=`<circle cx="${x}" cy="760" r="35" fill="none" stroke="${blue}" stroke-width="5"/>`+line(`M${x+23} 785l31 31`)+actor(820,1130,.8,'work',t);
 }else if(t<15){
  b+=text('CHOOSE',62,500,143,ink,900)+line('M210 658H975',light);
  for(const [i,name]of ['Model','Path','Human'].entries()){
   const x=200+i*260,active=i===1&&a>1.3;
   b+=`<rect x="${x-50}" y="690" width="210" height="95" rx="14" fill="${active?blue:'white'}" stroke="${light}" stroke-width="4"/>`+text(name,x+55,751,39,active?'white':grey,600,'text-anchor="middle"');
  }
  b+=actor(785,1120,1.03,'float',t);
  if(a>1.3){const q=ease((a-1.3)/1),x=515+(610-515)*q,y=738+(975-738)*q;b+=line(`M${x} ${y}L667 1027`,blue)+`<rect x="${x-57}" y="${y-27}" width="114" height="54" rx="8" fill="${blue}"/>`+text('Path',x,y+12,31,'white',700,'text-anchor="middle"');}
 }else if(t<20){
  b+=text('FIX',62,500,178,ink,900)+folder(160,650,'drafts/')+folder(160,1030,'handover/',blue)+line('M245 860V1000',a>1?blue:grey)+text('↧',216,950,72,blue)+actor(790,1120,1,'work',t);
  if(a>1)b+=line('M720 1160C555 1160 490 935 245 935');if(a>3)b+=file(200,1060);
 }else if(t<25){
  b+=text('HANDOVER',62,500,124,ink,900)+actor(260,1120,1,'head',t);
  for(const [i,label]of ['Brief','Checks','Human review'].entries()){
   const y=640+i*210,active=i<2&&(i===0||a>1.2);
   b+=`<circle cx="650" cy="${y+47}" r="42" fill="white" stroke="${active?blue:grey}" stroke-width="5"/>`+text(i<2&&active?'✓':i===2?'?':'·',650,y+65,52,active?blue:grey,600,'text-anchor="middle"')+text(label,723,y+62,i===2?35:42,active?ink:grey);
   if(i<2)b+=line(`M650 ${y+98}V${y+153}`,i===0&&a>1.2?blue:grey,i===1?'9 9':'');
  }
 }else{
  b+=actor(265,1065,1.25,'head',t)+text('Put AI to work',520,610,65)+text('for your team.',520,720,66,a>1?blue:ink,700)+line('M530 757H1005')+text('Show your evidence.',540,1015,36);
 }
 return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350"><rect width="1080" height="1350" fill="white"/>${text(labels.name||'Alex.',64,170,132,ink,700)}${text(labels.location||'Your city',1016,96,33,grey,500,'text-anchor="end"')}${text(labels.role||'AI Integration & Automation',64,250,43)}${line('M64 290H1016',light)}${b}<rect y="1307" width="1080" height="43" fill="white"/>${text('SAMPLE · PREPARED INPUT · NO MODEL RUN',64,1337,25,grey,500)}</svg>`;
}
module.exports={scene,stages};
