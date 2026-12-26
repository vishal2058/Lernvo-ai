// The drawing kit every course film uses. The stage is 1280 x 510. A scene is a function (u, D, c) that returns HTML:
// u = seconds since the scene began, D = its length, c = when each spoken sentence begins. Nothing here uses a clock, so any moment can be drawn.
const $=id=>document.getElementById(id),E=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;'),f=n=>+(+n).toFixed(2);
const lin=x=>Math.max(0,Math.min(1,x)),io=x=>{x=lin(x);return x*x*(3-2*x)},eo=x=>1-Math.pow(1-lin(x),3),mix=(a,b,t)=>a+(b-a)*t;
const spr=t=>t<=0?0:t>1.6?1:1-Math.exp(-6.5*t)*(Math.cos(7*t)+.93*Math.sin(7*t));
const rnd=s=>{let a=s*7919+13;return()=>{a=(a*1103515245+12345)&0x7fffffff;return a/0x7fffffff}};
const K={task:'#1a5cff',ctx:'#7a4dff',data:'#0a9a9a',fmt:'#e07f00',ok:'#0fa968',bad:'#e5484d',ink:'#0b1437',dim:'#66759f',line:'#d9e5fb',soft:'#eaf1ff'};
let L='en',U=0;const tx=(e,h)=>L=='hi'?h:e;const hold=fn=>(fn.hold=1,fn);
// ---- one element, by its centre. t = when it arrives (left out: already there), out = when it leaves
function el(x,y,w,h,s,o={}){let a='',op=1,tr='';const {t,out,dx=0,dy=26,k=.9,r=0,cls='',css=''}=o;
 if(t!==undefined){if(U<=t)return'';const p=spr(U-t);op=lin((U-t)*4.5);tr=`translate(${f(dx*(1-p))}px,${f(dy*(1-p))}px) scale(${f(k+(1-k)*p)}) rotate(${f(r*(1-p))}deg)`}
 if(out!==undefined&&U>out){const p=io((U-out)/.35);if(p>=1)return'';op*=1-p;tr+=` scale(${f(1-.12*p)})`}
 if(o.op!==undefined)op*=o.op;if(o.rot)tr+=` rotate(${f(o.rot)}deg)`;if(o.sc)tr+=` scale(${f(o.sc)})`;
 return `<div class="e ${cls}" style="left:${f(x-w/2)}px;top:${f(y-h/2)}px;width:${f(w)}px;height:${f(h)}px;opacity:${f(op)};${tr?`transform:${tr};`:''}${css}">${s}</div>`}
const txt=(x,y,w,s,z=28,c=K.ink,o={})=>el(x,y,w,z*2.9,`<span>${s}</span>`,{...o,css:`font-size:${z}px;color:${c};text-wrap:balance;${o.css??''}`});
const card=(x,y,w,h,s,o={})=>el(x,y,w,h,s,{...o,cls:'card '+(o.cls??''),css:`font-size:${o.z??28}px;padding:${o.pad??14}px;${o.c?`border-color:${o.c};border-width:3px;`:''}${o.bg?`background:${o.bg};`:''}${o.css??''}`});
const pill=(x,y,s,c=K.task,o={})=>el(x,y,900,70,`<span class="pl" style="background:${o.ghost?'#fff':c};color:${o.ghost?c:'#fff'};${o.ghost?`box-shadow:inset 0 0 0 3px ${c};`:`box-shadow:0 12px 24px -14px ${c};`}font-size:${o.z??27}px;padding:${o.p??'11px 22px'}">${s}</span>`,{k:.7,...o});
// ---- text that is typed, with coloured parts: ['Write ',['5 tips','fmt',time?]]. The space is kept from the start, so nothing jumps
const segs=(S,t,cps=30)=>{let n=t===undefined?1e9:(U-t)*cps,caret=0;const total=S.reduce((a,x)=>a+[...(Array.isArray(x)?(x[2]?'':x[0]):x)].length,0);
 let h=S.map(x=>{const [s,c,at]=Array.isArray(x)?x:[x];const ch=[...s];let show;if(at){show=lin((U-at)*3.2)*ch.length}else{show=Math.max(0,Math.min(ch.length,n));n-=ch.length}
  const i=Math.floor(show),done=i>=ch.length,cr=!at&&t!==undefined&&i>0&&!done&&!caret?(caret=1,`<span style="border-right:4px solid ${K.task};margin-right:-4px"></span>`):'';
  const b=E(ch.slice(0,i).join(''))+cr+(done?'':`<span style="opacity:0">${E(ch.slice(i).join(''))}</span>`);
  return c?`<span class="hl" style="color:${done||i?K[c]:'transparent'};background:${done?K[c]+'1f':'transparent'}">${b}</span>`:b}).join('');
 return h.replace(/\n/g,'<br>')};
const stream=(s,t,wps=7)=>{let i=0;return String(s).split(/( |\n)/).map(w=>w=='\n'?'<br>':w==' '?' ':`<span style="opacity:${f(t===undefined?1:lin((U-t-i++/wps)*6))}">${w}</span>`).join('')};
const prompt=(x,y,w,h,S,o={})=>el(x,y,w,h,`<b><i></i>${o.label??tx('Prompt','Prompt')}</b><p style="font-size:${o.z??30}px">${segs(typeof S=='string'?[S]:S,o.ty,o.cps)}</p>`,{...o,cls:'card pr',css:`${o.c?`border-color:${o.c};`:'border-color:#a9c5ff;'}${o.css??''}`});
const answer=(x,y,w,h,s,o={})=>{const c=o.c??K.dim;return el(x,y,w,h,`<b style="color:${c}"><i></i>${o.label??tx('AI answer','AI का जवाब')}</b><p style="font-size:${o.z??27}px;flex:1">${o.raw?s:stream(s,o.st,o.wps)}</p>`,{...o,cls:'card pr',css:`border-color:${o.c?c:K.line};${o.css??''}`})};
const bars=(n,c='#c9d6f2',t,w=[92,78,86,64,80,55,88,70])=>`<span style="display:grid;gap:13px;padding-top:6px">${[...Array(n)].map((_,i)=>`<span style="height:13px;border-radius:7px;background:${c};width:${f(w[i%8]*(t===undefined?1:eo((U-t-i*.13)/.5)))}%"></span>`).join('')}</span>`;
// ---- lines and pictures
const svg=s=>`<svg class="o" viewBox="0 0 1280 510">${s}</svg>`;
const P=(d,c=K.task,w=5,p=1,ex='')=>p<=0?'':`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${p<1?`pathLength="1" stroke-dasharray="${f(p)} 2"`:''} ${ex}/>`;
const O=(x,y,r,c,ex='')=>`<circle cx="${f(x)}" cy="${f(y)}" r="${f(Math.max(0,r))}" fill="${c}" ${ex}/>`;
const R=(x,y,w,h,r,c,ex='')=>`<rect x="${f(x)}" y="${f(y)}" width="${f(Math.max(0,w))}" height="${f(Math.max(0,h))}" rx="${r}" fill="${c}" ${ex}/>`;
// a link that draws itself and then carries small lights along
const link=(x1,y1,x2,y2,t,c=K.task,o={})=>{const p=io((U-t)/.55);if(p<=0)return'';const v=o.v,mx=(x1+x2)/2,my=(y1+y2)/2,B=v?[x1,y1,x1,my,x2,my,x2,y2]:[x1,y1,mx,y1,mx,y2,x2,y2];
 const at=q=>{const m=1-q,g=i=>m*m*m*B[i]+3*m*m*q*B[2+i]+3*m*q*q*B[4+i]+q*q*q*B[6+i];return[g(0),g(1)]};
 let s=P(`M${B[0]} ${B[1]}C${B.slice(2).join(' ')}`,c+(o.dash?'':'66'),o.w??5,p,o.dash?'stroke-dasharray="2 13"':'');
 if(p>=1&&!o.dash)for(let i=0;i<3;i++){const q=((U-t)*.75+i/3)%1,[x,y]=at(q);s+=O(x,y,6.5*Math.sin(Math.PI*q)+1,c)}
 if(p>=1&&!o.dash&&!o.plain){const d=v?(y2>y1?90:-90):(x2>x1?0:180);s+=`<path d="M-9 -11L9 0L-9 11z" fill="${c}" transform="translate(${x2} ${y2}) rotate(${d})"/>`}return svg(s)};
const pic=(x,y,w,h,vb,s,o={})=>el(x,y,w,h,`<svg viewBox="${vb}" width="${w}" height="${h}" style="overflow:visible">${s}</svg>`,o);
const GR='<defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b5cff"/><stop offset="1" stop-color="#1a5cff"/></linearGradient></defs>';
// the model: the same small network as in the AI Fundamentals films
const bot=(x,y,k=1,o={})=>{const n=[[-32,-28],[-32,0],[-32,28],[0,-15],[0,15],[32,0]],l=[[0,3],[0,4],[1,3],[1,4],[2,3],[2,4],[3,5],[4,5]],on=o.on??1,b=U*2.2;
 return pic(x,y+Math.sin(U*1.7)*4,170*k,170*k,'-85 -85 170 170',GR+(on?`<g transform="rotate(${f(U*110)})">${P('M0 -82A82 82 0 0 1 71 -41',K.ctx,5)}${P('M0 82A82 82 0 0 1 -71 41','#19b4ff',5)}</g>`:'')+R(-62,-62,124,124,34,'url(#g1)','stroke="#fff" stroke-width="4"')+l.map(([a,c],i)=>P(`M${n[a]}L${n[c]}`,on&&(Math.floor(b*2)+i)%4==0?'#ffd36b':'#ffffff80',3.5)).join('')+n.map(([a,c],i)=>O(a,c,8.5+(on?1.8*Math.max(0,Math.sin(b*2+i)):0),'#fff')).join(''),{k:.5,...o})};
const who=(x,y,k=1,c=K.task,o={})=>pic(x,y,110*k,110*k,'-55 -55 110 110',O(0,-22,22,c)+`<path d="M-42 48Q-42 8 0 8Q42 8 42 48Z" fill="${c}"/>`+(o.x??''),o);
const tick=(x,y,k=1,t,o={})=>pic(x,y,52*k,52*k,'-26 -26 52 52',O(0,0,25,o.c??K.ok)+P('M-11 1L-3 9L12 -8','#fff',6,t===undefined?1:eo((U-t-.12)/.35)),{t,k:.3,...o});
const cross=(x,y,k=1,t,o={})=>pic(x,y,52*k,52*k,'-26 -26 52 52',O(0,0,25,K.bad)+P('M-8.5 -8.5L8.5 8.5M8.5 -8.500L-8.5 8.5','#fff',6),{t,k:.3,...o});
const doc=(x,y,k=1,c=K.data,o={})=>pic(x,y,110*k,136*k,'-55 -68 110 136',`<path d="M-50 -56Q-50 -65 -41 -65H22L50 -37V56Q50 65 41 65H-41Q-50 65 -50 56Z" fill="#fff" stroke="${c}" stroke-width="5"/><path d="M22 -65V-37H50" fill="${c}33" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>`+(o.empty?'':[-16,4,24,44].map((y,i)=>P(`M-30 ${y}H${[30,18,28,4][i]}`,c+'99',6)).join('')),o);
const lens=(x,y,k=1,o={})=>pic(x,y,150*k,150*k,'-60 -60 150 150',O(0,0,44,'#ffffff55',`stroke="${K.fmt}" stroke-width="10"`)+P('M32 32L68 68',K.fmt,15),o);
const gear=(x,y,r,a,c)=>`<g transform="translate(${x} ${y}) rotate(${f(a)})">${[...Array(8)].map((_,i)=>`<rect x="${-r*.18}" y="${-r*1.25}" width="${r*.36}" height="${r*.5}" rx="4" fill="${c}" transform="rotate(${i*45})"/>`).join('')}${O(0,0,r,c)}${O(0,0,r*.42,'#fff')}</g>`;
const count=(a,b,t,d=1)=>Math.round(mix(a,b,io((U-t)/d)));
// ---- the player
let CH,PL,ST;
window.setup=(c,lang,plan,name)=>{CH=c;L=lang;PL=plan;const i=lang=='hi'?1:0;ST=plan.beats.map(b=>b[0][0]-.4);ST.push(plan.long);document.body.className=lang;
 $('ttl').innerHTML=`<b>${E(name)}</b> &nbsp;${E(c.title[i])}`;$('chn').textContent=`${name}, Chapter ${c.n}`;$('h1').textContent=c.title[i];$('dots').innerHTML=c.steps.map(()=>'<i><b></b></i>').join('')};
const draw=(k,u)=>{U=u;const b=PL.beats[k];return window.S[CH.slug][k](u,ST[k+1]-ST[k],b.map(x=>x[0]-ST[k]))};
window.seek=t=>{let k=0;for(let i=1;i<CH.steps.length;i++)if(t>=ST[i])k=i;const u=t-ST[k],D=ST[k+1]-ST[k],fn=window.S[CH.slug][k];
 // opening card: a network that gathers around the title
 if(t<2){const p=eo((t+.35)/1),o=io((t-1.3)/.55),g=rnd(9);U=t;let s='';const N=[...Array(26)].map((_,i)=>{const a=g()*6.28,r=70+g()*190,x=1010+Math.cos(a+t*.12)*r*(1.9-.9*p),y=360+Math.sin(a+t*.12)*r*(1.9-.9*p);return[x,y,3+g()*7]});
  N.forEach((a,i)=>N.slice(i+1).forEach(b=>{const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d<125)s+=P(`M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`,'#ffffff',2,1,`opacity="${f((1-d/125)*.6*p)}"`)}));s+=N.map(a=>O(a[0],a[1],a[2],'#fff','opacity=".9"')).join('');
  s+=`<g transform="translate(1010 360) scale(${f(.6+.4*spr(t+.3))})">${R(-98,-98,196,196,54,'#fff')}${P('M-52 -30H52M-52 6H28',K.task,17)}${P('M-52 42H-14','#19b4ff',17)}${Math.sin(t*9)>-.2?R(2,30,12,26,3,K.ctx):''}</g>`;
  $('mark').innerHTML=s;$('intro').style.cssText=`display:block;clip-path:circle(${f((1-o)*1500)}px at 1010px 360px)`;[$('chn'),$('h1')].forEach((e,i)=>e.style.cssText=`transform:translateY(${f((1-eo((t+.3-i*.08)/.6))*36)}px);opacity:${f(1-io((t-1.2)/.3))}`)}else $('intro').style.display='none';
 $('sky').innerHTML=[['#cfe0ff',1080,40,430,.11],['#d9f3ff',120,640,400,.09],['#e8deff',240,60,300,.13]].map(([c,x,y,r,s],i)=>`<i style="width:${r*2}px;height:${r*2}px;left:${f(x-r+Math.sin(t*s*2+i)*40)}px;top:${f(y-r+Math.cos(t*s*2+i*2)*28)}px;background:radial-gradient(${c},transparent 68%)"></i>`).join('');
 [...$('dots').children].forEach((d,i)=>d.firstChild.style.width=(i<k?100:i>k?0:lin(u/D)*100).toFixed(1)+'%');
 const old=k&&u<.4&&!fn.hold;if(old){const p=io(u/.4);$('st0').innerHTML=draw(k-1,ST[k]-ST[k-1]+u);$('st0').style.cssText=`opacity:${f(1-p)};transform:translateX(${f(-90*p)}px)`}else $('st0').innerHTML='';
 const end=k==CH.steps.length-1?1-io((t-PL.long+.3)/.3)*0:1;$('st').innerHTML=draw(k,u);$('st').style.opacity=end;
 const b=PL.beats[k],i=L=='hi'?1:0;let j=0;b.forEach((x,n)=>{if(t>=x[0]-.18)j=n});const cu=t-b[j][0]+.18;$('cap').textContent=CH.steps[k][i][j];$('cap').style.cssText=`opacity:${f(lin(cu/.22))};transform:translateY(${f((1-eo(cu/.35))*10)}px)`;return k};
// text that does not fit its card, for the film check
window.misfits=()=>[...document.querySelectorAll('#st .e')].filter(e=>e.classList.contains('card')&&(e.scrollHeight>e.clientHeight+3||e.scrollWidth>e.clientWidth+3)||(()=>{const s=e.querySelector('.pl');if(!s)return false;const r=s.getBoundingClientRect();return r.left<8||r.right>1272})()).map(e=>e.textContent.slice(0,60)+` [${e.scrollWidth}x${e.scrollHeight} in ${e.clientWidth}x${e.clientHeight}]`);
