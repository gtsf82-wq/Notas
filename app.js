'use strict';
// Parte 1 de 2: armazenamento, biblioteca, editor. Continua em app2.js
const VERSION='1.1.7';
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const norm=s=>(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wait=ms=>new Promise(r=>setTimeout(r,ms));
const mmss=ms=>{const s=Math.floor(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};

/* ---------- ícones ---------- */
const IC={back:'M15 5l-7 7 7 7',undo:'M8 5L4 9l4 4M4 9h10a6 6 0 010 12h-3',redo:'M16 5l4 4-4 4M20 9H10a6 6 0 000 12h3',mic:'M12 3a3 3 0 013 3v5a3 3 0 01-6 0V6a3 3 0 013-3zM5 11a7 7 0 0014 0M12 18v3',pages:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',mark:'M6 3h12v18l-6-5-6 5z',more:'M5 12h.01M12 12h.01M19 12h.01',plus:'M12 5v14M5 12h14',minus:'M5 12h14',
hand:'M7 12V6.5a1.5 1.5 0 013 0V11V4.5a1.5 1.5 0 013 0V11V5.5a1.5 1.5 0 013 0V12v-3a1.5 1.5 0 013 0v6a6 6 0 01-6 6h-1.5a6 6 0 01-5-2.6L4 14a1.6 1.6 0 012.6-1.8L7 13',pen:'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4',hl:'M9 14l-3 3v3h5l2-2M9 14l8-10 4 4-9 9zM3 21h5',era:'M8 20h12M5 16l9-11 6 5-8 10H8z M10 10l6 5',lasso:'M12 4c5 0 9 2.3 9 5.5S17 15 12 15 3 12.700 3 9.500 7 4 12 4zM7 14c-2 1-2 4 0 4s3 1 2 3',shape:'M3 12h9v9H3zM16.500 3a5 5 0 110 10 5 5 0 010-10z',text:'M5 6V4h14v2M12 4v16M9 20h6',img:'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.500 9h.01',laser:'M12 3v3M12 18v3M3 12h3M18 12h3M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2M12 11.500h.01',
book:'M6 3h13v18H6a2 2 0 01-2-2V5a2 2 0 012-2zM8 3v18',star:'M12 3l2.700 5.700 6.300.9-4.500 4.400 1 6.200-5.500-3-5.500 3 1-6.200L3 9.600l6.300-.9z',trash:'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14',folder:'M3 6h6l2 2h10v11H3z',pdf:'M6 3h8l5 5v13H6zM14 3v5h5M12 11v6M9.500 14.500L12 17l2.500-2.500',sort:'M7 4v16M4 17l3 3 3-3M17 20V4M14 7l3-3 3 3',gear:'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',x:'M6 6l12 12M18 6L6 18',play:'M7 4l13 8-13 8z',pause:'M8 5v14M16 5v14',stop:'M6 6h12v12H6z',copy:'M9 9h11v11H9zM5 15H4V4h11v1',down:'M12 4v11M7 11l5 5 5-5M4 20h16',find:'M11 4a7 7 0 110 14 7 7 0 010-14zM16 16l5 5',spark:'M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z',finger:'M9 21v-3l-3-4a1.500 1.500 0 012.500-1.700L10 14V5a1.500 1.500 0 013 0v6l4.500 1a2 2 0 011.500 2l-1 7',up:'M12 19V6M6 11l6-6 6 6',dn:'M12 5v13M6 13l6 6 6-6',cloud:'M7 18a4.500 4.500 0 01-.5-9A6 6 0 0118 10a4 4 0 010 8z',edit:'M4 20h16M6 16l1-4 8-8 3 3-8 8z',line:'M5 19L19 5',arrow:'M5 19L19 5M10 5h9v9',rect:'M4 6h16v12H4z',ell:'M12 5c5 0 9 3 9 7s-4 7-9 7-9-3-9-7 4-7 9-7z',tri:'M12 4l9 16H3z'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"${n==='more'?' stroke-width="3.500"':''}/></svg>`;
const ib=(id,n,l,c='')=>`<button class="ib ${c}" data-a="${id}" aria-label="${l}" title="${l}">${ic(n)}</button>`;

/* ---------- armazenamento local ---------- */
let idb=null;const mem={nb:new Map,pg:new Map,blob:new Map,tx:new Map};
const openDB=()=>new Promise(r=>{try{const q=indexedDB.open('notas',1);q.onupgradeneeded=()=>{for(const s in mem)q.result.createObjectStore(s,{keyPath:'id'})};q.onsuccess=()=>{idb=q.result;r()};q.onerror=()=>r();setTimeout(r,3000)}catch{r()}});
const tx=(s,m,f)=>new Promise((r,j)=>{let v;const t=idb.transaction(s,m);v=f(t.objectStore(s));t.oncomplete=()=>r(v.result);t.onerror=t.onabort=()=>j(t.error)});
let warned=false;
const put=async(s,o)=>{if(!idb)return void mem[s].set(o.id,structuredClone(o));try{await tx(s,'readwrite',t=>t.put(o))}catch(e){mem[s].set(o.id,o);if(!warned){warned=true;toast('O dispositivo não tem espaço para guardar tudo. Faz uma cópia de segurança.')}}};
const get=async(s,i)=>mem[s].get(i)||(idb?await tx(s,'readonly',t=>t.get(i)).catch(()=>undefined):undefined);
const all=async s=>{const a=idb?await tx(s,'readonly',t=>t.getAll()).catch(()=>[]):[];const ids=new Set(a.map(x=>x.id));return a.concat([...mem[s].values()].filter(x=>!ids.has(x.id)))};
const del=async(s,i)=>{mem[s].delete(i);if(idb)await tx(s,'readwrite',t=>t.delete(i)).catch(()=>{})};
const ls={get(k,d){try{return JSON.parse(localStorage.getItem('notas.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('notas.'+k,JSON.stringify(v))}catch{}}};

/* ---------- estado ---------- */
const NB=new Map,TXT=new Map;      // cadernos; texto pesquisável por página
const PG=new Map;                  // páginas em memória do caderno aberto
let nb=null,cur=0,z=1,tabs=[],view={f:'all',q:''},sort=ls.get('sort','u');
const S=Object.assign({tool:'pen',pen:{k:'f',c:'#14172b',w:3},hl:{c:'#ffd60a',w:26},era:{k:'o',w:24},shape:{k:'rect'},text:{s:28,c:'#14172b',b:0},finger:null},ls.get('tools',{}));
const saveS=()=>ls.set('tools',S);
const INK=['#14172b','#2340d9','#d92f1f','#0f8a4b','#f08c00','#8b35c9'],HLC=['#ffd60a','#7ae582','#5ec8ff','#ff8fc7','#ffa94d'];
// capa, elástico e fita marcadora (mesma cor), título
const COV=[['#141413','#9e2a33','#cfc8b8','Preto'],['#6f1a24','#b9975c','#ecd9bd','Bordô'],['#263d31','#b08a3e','#dfe6d3','Verde-mirto'],['#b98428','#2f2a25','#2a2010','Ocre'],['#41324f','#a96f87','#e6dbea','Ameixa'],['#1b3352','#b0463a','#d8e2ee','Azul-tinta'],['#b86252','#ddd0b8','#34140f','Coral'],['#7d7c76','#2a4464','#1d1c18','Cinza-pedra']];
// cores à escolha para o elástico e a fita; sem escolha, seguem a capa
const BAND=[['#9e2a33','Vermelho mate'],['#b0463a','Tijolo'],['#b9975c','Areia'],['#c99a2e','Ocre'],['#3f6b4f','Verde'],['#2a4464','Azul-marinho'],['#a96f87','Rosa-velho'],['#ddd0b8','Marfim'],['#8d8c89','Cinzento'],['#1d1c1b','Preto']];
const hx=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'',bandC=n=>{const e=hx(n.ec)||(COV[n.cv]||COV[0])[1];return[e,hx(n.fc)||e]};
const covV=n=>{const c=COV[n.cv]||COV[0],[e,f]=bandC(n),s=SZ[n.sz]||SZ.a4;return`--c:${c[0]};--e:${e};--f:${f};--t:${c[2]};--ar:${s[1]}/${s[2]};--wd:${Math.round(50+50*(.52+.48*(s[1]-90)/126))}%`};
const PAPERS={w:'#ffffff',i:'#f9f4e6',d:'#1d2030'};
const isPhone=()=>Math.min(screen.width,screen.height)<500;
const fingerOn=()=>S.finger??isPhone();

/* ---------- papéis ---------- */
const TPL={blank:'Liso',lined:'Linhas',grid:'Quadriculado',dots:'Pontos',cornell:'Cornell',todo:'Tarefas',week:'Semana',music:'Pauta',month:'Mês',owner:'Folha de rosto'};
function prims(t,w,h){const L=[],D=[],T=[];const l=(a,b,c,d,k=1)=>L.push([a,b,c,d,k]);
 if(t==='lined')for(let y=130;y<h-40;y+=44)l(0,y,w,y);
 if(t==='grid'){for(let y=40;y<h;y+=40)l(0,y,w,y,.8);for(let x=40;x<w;x+=40)l(x,0,x,h,.8)}
 if(t==='dots')for(let y=40;y<h;y+=40)for(let x=40;x<w;x+=40)D.push([x,y]);
 if(t==='cornell'){for(let y=170;y<h-250;y+=44)l(290,y,w,y);l(0,120,w,120,2);l(270,120,270,h-240,2);l(0,h-240,w,h-240,2);T.push(['Tópicos',40,150],['Notas',300,150],['Resumo',40,h-210])}
 if(t==='todo'){T.push(['Tarefas',60,90]);l(60,110,w-60,110,2);for(let y=160;y<h-60;y+=62){l(60,y,92,y,1.6);l(92,y,92,y+32,1.6);l(92,y+32,60,y+32,1.6);l(60,y+32,60,y,1.6);l(120,y+38,w-60,y+38)}}
 if(t==='week'){const d=['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo','Notas'],c=w/2,r=(h-60)/4;for(let i=0;i<8;i++){const x=i%2*c,y=60+Math.floor(i/2)*r;l(x,y,x+c,y,2);T.push([d[i],x+24,y+38])}l(c,60,c,h,2)}
 if(t==='month'){const g=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'],x0=40,c=(w-80)/7,y0=150,r=(h-190)/6;g.forEach((d,i)=>T.push([d,x0+i*c+8,y0-16]));for(let i=0;i<8;i++)l(x0+i*c,y0,x0+i*c,y0+6*r,1.5);for(let i=0;i<7;i++)l(x0,y0+i*r,w-x0,y0+i*r,1.5)}
 if(t==='owner'){T.push(['Este caderno é de',150,h*.4],['Contacto',150,h*.4+150],['Começado em',150,h*.4+300],['Terminado em',540,h*.4+300]);l(150,h*.4+75,w-150,h*.4+75,1.5);l(150,h*.4+225,w-150,h*.4+225,1.5);l(150,h*.4+375,460,h*.4+375,1.5);l(540,h*.4+375,w-150,h*.4+375,1.5)}
 if(t==='music')for(let y=110;y<h-100;y+=140)for(let i=0;i<5;i++)l(50,y+i*16,w-50,y+i*16);
 return{L,D,T}}
// folhas à escala: linhas de 6 mm, quadrícula e pontos de 5 mm; as restantes ajustam-se ao formato
function sheet(p){if(!p.mm)return prims(p.tpl,p.w,p.h);const{w,h}=p,mm=1/.21,L=[],D=[];
 if(p.tpl==='lined'){for(let y=16*mm;y<h-5*mm;y+=6*mm)L.push([0,y,w,y,.8]);return{L,D,T:[]}}
 if(p.tpl==='grid'){const s=5*mm,ox=w%s/2,oy=h%s/2;for(let y=oy;y<h;y+=s)L.push([0,y,w,y,.6]);for(let x=ox;x<w;x+=s)L.push([x,0,x,h,.6]);return{L,D,T:[]}}
 if(p.tpl==='dots'){const s=5*mm,ox=w%s/2,oy=h%s/2;for(let y=oy;y<h;y+=s)for(let x=ox;x<w;x+=s)D.push([x,y]);return{L,D,T:[]}}
 const k=w/(w>h?1414:1000),q=prims(p.tpl,w/k,h/k);return{L:q.L.map(([a,b,c,d,t])=>[a*k,b*k,c*k,d*k,Math.max(.6,t*k)]),D:q.D.map(([a,b])=>[a*k,b*k]),T:q.T.map(([t,a,b])=>[t,a*k,b*k,k])}}
const lineCol=c=>c==='d'?'#4a5070':c==='i'?'#cdc6b6':'#c3cbe6';
function paper(x,p){x.fillStyle=PAPERS[p.pc]||'#fff';x.fillRect(0,0,p.w,p.h);if(p.bg)return;const q=sheet(p),dr=p.mm?1.3:2;x.strokeStyle=x.fillStyle=lineCol(p.pc);
 for(const[a,b,c,d,k]of q.L){x.lineWidth=k*1.3;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()}
 x.beginPath();for(const[a,b]of q.D){x.moveTo(a+dr,b);x.arc(a,b,dr,0,7)}x.fill();
 x.fillStyle=p.pc==='d'?'#9aa2c8':p.pc==='i'?'#8a8272':'#7480ae';x.textBaseline='alphabetic';for(const[t,a,b,k=1]of q.T){x.font=`600 ${22*k}px Onest,Helvetica,sans-serif`;x.fillText(t,a,b)}}
// formatos clássicos em mm; 1 unidade da página = 0,21 mm (A4 = 1000 de largura), por isso o PDF sai no tamanho real
const SZ={p:['Pocket',90,140],m:['Medium',115,180],l:['Large',130,210],xl:['XL',190,250],a4:['A4',210,297],xxl:['XXL',216,279]};
const cm=v=>String(v/10).replace('.',','),dims=(sz,land)=>{const[,a,b]=SZ[sz]||SZ.a4,w=Math.round(a/.21),h=Math.round(b/.21);return land?{w:h,h:w,mm:1}:{w,h,mm:1}};
const szOf=p=>Object.keys(SZ).find(k=>{const d=dims(k);return Math.abs(d.w-Math.min(p.w,p.h))<4&&Math.abs(d.h-Math.max(p.w,p.h))<4})||'';
const newPage=(n,o={})=>({id:uid(),nb:n.id,...(SZ[n.sz]?dims(n.sz,n.land):{w:1000,h:n.land?707:1414}),tpl:n.tpl,pc:n.pc,st:[],tx:[],im:[],u:Date.now(),...o});

/* ---------- tinta ---------- */
const inkC=(c,pc)=>pc==='d'&&(c==='#14172b'||c==='#000000')?'#f2f3fb':c;
const segC=new WeakMap;
const wAt=(s,p)=>s.k==='f'?s.w*(.4+1.200*p):s.k==='r'?s.w*(.15+2.600*p):s.w;
function segs(s,from=0){ // [[largura, caminho svg]]
 const p=s.p,n=p.length/3,o=[];if(!n)return o;
 if(n===1)return[[Math.max(wAt(s,p[2]),1),`M${p[0]} ${p[1]}L${p[0]+.1} ${p[1]}`]];
 let lw=-1,d='';const f=v=>Math.round(v*100)/100;
 for(let i=Math.max(from,0);i<n;i++){const x=p[i*3],y=p[i*3+1],k=Math.max(.5,Math.round(wAt(s,p[i*3+2])*5)/5);
  const ax=i?(p[i*3-3]+x)/2:x,ay=i?(p[i*3-2]+y)/2:y,bx=i<n-1?(x+p[i*3+3])/2:x,by=i<n-1?(y+p[i*3+4])/2:y;
  if(k!==lw){if(d)o.push([lw,d]);lw=k;d=`M${f(ax)} ${f(ay)}`}
  d+=`Q${f(x)} ${f(y)} ${f(bx)} ${f(by)}`}
 o.push([lw,d]);return o}
function paths(s){let c=segC.get(s);if(!c){c=segs(s).map(([w,d])=>[w,new Path2D(d)]);segC.set(s,c)}return c}
function ink(x,s,pc,a=1){x.strokeStyle=inkC(s.c,pc);x.lineCap=x.lineJoin='round';x.globalAlpha=(s.h?.38:1)*a;for(const[w,p]of paths(s)){x.lineWidth=w;x.stroke(p)}x.globalAlpha=1}
const imgs=new Map;
function image(b){let e=imgs.get(b);if(!e){e={ok:0};imgs.set(b,e);e.p=blobURL(b).then(u=>new Promise((r,j)=>{const i=new Image;i.onload=()=>{e.ok=1;e.i=i;r(i)};i.onerror=j;i.src=u})).catch(()=>{imgs.delete(b)})}return e}
function wrapText(x,t){x.font=`${t.b?700:400} ${t.s}px Onest,Helvetica,sans-serif`;const out=[];for(const line of t.v.split('\n')){let l='';for(const w of line.split(/(\s+)/)){if(l&&x.measureText(l+w).width>t.w){out.push(l);l=w.trimStart()}else l+=w}out.push(l)}return out}
function content(x,p,o={}){ // imagens, marcador, caneta
 const skip=o.skip,T=play.on;
 for(const m of p.im)if(!skip?.has(m)){const e=image(m.b);if(e.ok)x.drawImage(e.i,m.x,m.y,m.w,m.h);else e.p?.then(()=>e.ok&&later(p.id))}
 for(const h of[1,0])for(const s of p.st)if(!!s.h===!!h&&!skip?.has(s))ink(x,s,p.pc,T&&s.a&&s.a[0]===play.id&&s.a[1]>play.t?.18:1);
 if(o.text)for(const t of p.tx){x.fillStyle=inkC(t.c,p.pc);x.textBaseline='top';wrapText(x,t).forEach((l,i)=>x.fillText(l,t.x,t.y+t.s*(.13+i*1.350)))}}

/* ---------- PDF (pdf.js) ---------- */
const libs={};const lib=u=>libs[u]??=new Promise((r,j)=>{const s=document.createElement('script');s.src=u;s.onload=r;s.onerror=()=>{delete libs[u];j(Error('lib'))};document.head.append(s)});
const PJ='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
async function pdfjs(){await lib(PJ+'pdf.min.js');pdfjsLib.GlobalWorkerOptions.workerSrc=PJ+'pdf.worker.min.js';return pdfjsLib}
const docs=new Map;
const pdfDoc=b=>{if(!docs.has(b))docs.set(b,(async()=>{const r=await blobRec(b);const L=await pdfjs();return L.getDocument({data:new Uint8Array(r.buf.slice(0)),isEvalSupported:false}).promise})().catch(e=>{docs.delete(b);throw e}));return docs.get(b)};
async function pdfInto(cv,p,scale){const d=await pdfDoc(p.bg.b),g=await d.getPage(p.bg.p),v0=g.getViewport({scale:1});const c=document.createElement('canvas');c.width=Math.round(p.w*scale);c.height=Math.round(p.h*scale);await g.render({canvasContext:c.getContext('2d'),viewport:g.getViewport({scale:c.width/v0.width})}).promise;return c}
async function raster(p,W,o={}){const c=document.createElement('canvas'),k=W/p.w;c.width=W;c.height=Math.round(p.h*k);const x=c.getContext('2d');await Promise.all(p.im.map(m=>image(m.b).p));if(p.bg){try{x.drawImage(await pdfInto(c,p,k),0,0)}catch{x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height)}}x.setTransform(k,0,0,k,0,0);if(!p.bg)paper(x,p);content(x,p,{text:1});return c}

/* ---------- blobs ---------- */
const urls=new Map;
async function blobRec(id){let r=await get('blob',id);if(r)return r;
 const owner=[...NB.values()].find(n=>n.as?.[id]);const a=owner?.as[id];
 if(a){const q=await fetch('/_blob/'+a);if(!q.ok)throw Error('blob');r={id,buf:await q.arrayBuffer(),type:q.headers.get('content-type')||''};await put('blob',r);return r}
 if(R.db){const n=[...NB.values()].find(n=>n.recs?.some(q=>q.id===id)),m=n?.recs.find(q=>q.id===id);if(m?.n){const parts=[];for(let i=0;i<m.n;i++){const s=await col('au').doc(id+'~'+i).get();if(!s.exists)throw Error('audio');parts.push(Uint8Array.from(atob(s.data().d),c=>c.charCodeAt(0)))}r={id,buf:await new Blob(parts).arrayBuffer(),type:m.type};await put('blob',r);return r}}
 throw Error('Ficheiro ainda não sincronizado')}
async function blobURL(id){if(!urls.has(id)){const r=await blobRec(id);urls.set(id,URL.createObjectURL(new Blob([r.buf],{type:r.type})))}return urls.get(id)}
async function addBlob(blob,type){const id=uid();await put('blob',{id,buf:await blob.arrayBuffer(),type:type||blob.type});return id}

/* ---------- codificação compacta da tinta ---------- */
const AL=[...Array(92)].map((_,i)=>String.fromCharCode(35+i)).filter(c=>c!=='\\').join('');
const en=n=>Math.abs(n)<=45?AL[n+45]:'!'+n.toString(36)+';';
function encP(p){let o='',a=0,b=0,c=0;for(let i=0;i<p.length;i+=3){const x=Math.round(p[i]*10),y=Math.round(p[i+1]*10),q=Math.round(p[i+2]*40);o+=en(x-a)+en(y-b)+en(q-c);a=x;b=y;c=q}return o}
function decP(s){const v=[];for(let i=0;i<s.length;i++)if(s[i]==='!'){const j=s.indexOf(';',i);v.push(parseInt(s.slice(i+1,j),36));i=j}else v.push(AL.indexOf(s[i])-45);let a=0,b=0,c=0;const p=[];for(let i=0;i<v.length;i+=3){a+=v[i];b+=v[i+1];c+=v[i+2];p.push(a/10,b/10,c/40)}return p}
const packPg=p=>{const{_s,...q}=p;return JSON.stringify({...q,st:p.st.map(s=>({...s,p:encP(s.p)}))})};
const unpackPg=s=>{const p=JSON.parse(s);p.st.forEach(q=>q.p=decP(q.p));return p};

/* ---------- gravação + sincronização ---------- */
const R={db:null,assets:null,uid:null,st:'local'};
const col=n=>R.db.collection(`data/users/${R.uid}/lists/${n}`);
const Q=new Map;let qRun=false;
function enqueue(k,f){if(!R.db)return;Q.delete(k);Q.set(k,f);status('sync');runQ()}
async function runQ(){if(qRun)return;qRun=true;let bad=0;while(Q.size&&R.db){const[k,f]=Q.entries().next().value;Q.delete(k);try{await f();bad=0}catch(e){const c=e?.code;if(c==='quota_exceeded'){status('full');Q.clear();qRun=false;return}
  if((c==='unavailable'||c==='resource_exhausted')&&bad<6){bad++;if(!Q.has(k))Q.set(k,f);await wait(1500*bad+Math.random()*800)}else{status('err');if(c==='revoked'||c==='not_granted'){R.db=null}bad=9}}}
 qRun=false;if(bad<9&&R.db)status('ok')}
function status(s){R.st=s;const t={local:'Guardado neste dispositivo',sync:'A sincronizar…',ok:'Sincronizado',full:'Espaço na nuvem cheio',err:'Por sincronizar'}[s];$('sync').innerHTML=ic(s==='local'?'gear':'cloud')+`<span>${t}</span>`;$('sync').title=t+' · Definições'}
async function pushPg(id){const p=PG.get(id)||await get('pg',id);if(!p||p._s===p.u)return;const u=p.u,s=packPg(p),N=110000,n=Math.ceil(s.length/N)||1;
 for(let i=0;i<n;i++)await col('pg').doc(id+'~'+i).set({p:id,nb:p.nb,u,i,n,s:s.slice(i*N,i*N+N)});p._s=u;await put('pg',p)}
async function pullPg(id,min){const d0=await col('pg').doc(id+'~0').get();if(!d0.exists)return;const a=d0.data();let s=a.s;for(let i=1;i<a.n;i++){const d=await col('pg').doc(id+'~'+i).get();if(!d.exists||d.data().u!==a.u)return;s+=d.data().s}
 const l=PG.get(id)||await get('pg',id);if(l&&l.u>=a.u)return;const p=unpackPg(s);p._s=p.u;await put('pg',p);index(p);if(PG.has(id)&&!(draw&&draw.p.id===id)){Object.assign(PG.get(id),p);later(id);texts(id)}else if(nb?.id===p.nb&&pageIx(id)>=0){PG.set(id,p);later(id);texts(id)}}
const strip=({_s,...n})=>n;
async function pushNb(id){const n=NB.get(id);if(!n)return;await uploads(n);const u=n.u;await col('nb').doc(id).set({u,j:JSON.stringify(strip(n))});n._s=u;await put('nb',n)}
async function uploads(n){if(n.x)return;for(const m of n.recs||[])if(!m.n&&m.dur){const r=await get('blob',m.id);if(!r)continue;const b=new Uint8Array(r.buf),K=150000,k=Math.ceil(b.length/K);for(let i=0;i<k;i++){let s='';const c=b.subarray(i*K,i*K+K);for(let j=0;j<c.length;j+=8192)s+=String.fromCharCode(...c.subarray(j,j+8192));await col('au').doc(m.id+'~'+i).set({d:btoa(s)})}m.n=k;n.u=Date.now()}
 if(!R.assets)return;const need=new Set;for(const e of n.pages){const p=PG.get(e.id)||await get('pg',e.id);if(!p)continue;p.im.forEach(m=>need.add(m.b));if(p.bg)need.add(p.bg.b)}
 n.as??={};for(const b of need)if(!n.as[b]){const r=await get('blob',b);if(!r||r.buf.byteLength>32*1048576)continue;try{n.as[b]=(await R.assets.upload(new Blob([r.buf],{type:r.type}))).id;n.u=Date.now()}catch(e){if(e?.code==='unavailable')throw e}}}
function merge(l,r){if(!l)return r;if(r.x||l.x)return r.x?r:l;const[a,b]=r.u>=l.u?[r,l]:[l,r],dp=[...new Set([...(a.dp||[]),...(b.dp||[])])],dr=[...new Set([...(a.dr||[]),...(b.dr||[])])];const bu=new Map(b.pages.map(p=>[p.id,p]));
 const pages=a.pages.map(p=>{const q=bu.get(p.id);bu.delete(p.id);return q&&q.u>p.u?{...p,u:q.u}:p}).concat([...bu.values()]).filter(p=>!dp.includes(p.id));
 const rb=new Map((b.recs||[]).map(m=>[m.id,m]));const recs=(a.recs||[]).map(m=>{const q=rb.get(m.id);rb.delete(m.id);return!m.n&&q?.n?{...m,n:q.n}:m}).concat([...rb.values()]).filter(m=>!dr.includes(m.id));
 return{...a,pages,dp,recs,dr,as:{...(a.as||{}),...Object.fromEntries(Object.entries(b.as||{}).filter(([k])=>!a.as?.[k]))}}}
async function remote(snap){let ch=false;for(const c of snap.docChanges()){if(c.type==='removed')continue;let r;try{r=JSON.parse(c.doc.data().j)}catch{continue}const l=NB.get(r.id);if(l&&l._s===r.u&&l.u===r.u)continue;
  const m=merge(l&&strip(l),r);const dirty=JSON.stringify(m)!==JSON.stringify(r);m._s=dirty?0:r.u;
  if(l){for(const k in l)delete l[k];Object.assign(l,m)}else NB.set(r.id,m);await put('nb',NB.get(r.id));ch=true;
  if(m.x){for(const p of await all('tx'))if(p.nb===m.id){TXT.delete(p.id);del('tx',p.id);del('pg',p.id)}if(nb?.id===m.id)closeNb();continue}
  if(dirty&&!snap.metadata.fromCache)enqueue('n'+r.id,()=>pushNb(r.id));
  for(const p of m.pages){const q=await get('pg',p.id);if(!q||q.u<p.u)enqueue('g'+p.id,()=>pullPg(p.id))}
  if(nb?.id===m.id){await loadPages();buildSheets()}}
 if(ch&&!nb)lib_()}
async function connect(){if(!window.claude?.use)return;const[db,as,us]=await Promise.all(['db','assets','user'].map(n=>claude.use(n).catch(()=>null)));const id=await us?.id?.().catch(()=>null);claude.use('downloads').then(d=>DL=d);claude.use('sample').then(s=>{AI=s;nb&&header()});
 if(!db||!id)return;R.db=db;R.assets=as;R.uid=id;status('sync');let first=true,chain=Promise.resolve();
 col('nb').onSnapshot(s=>{chain=chain.then(()=>remote(s)).then(async()=>{if(!first||s.metadata.fromCache)return;first=false;
   for(const n of NB.values()){if(n.x){if(n._s!==n.u)enqueue('n'+n.id,()=>pushNb(n.id));continue}for(const e of n.pages){const p=await get('pg',e.id);if(p&&p._s!==p.u)enqueue('p'+e.id,()=>pushPg(e.id))}if(n._s!==n.u)enqueue('n'+n.id,()=>pushNb(n.id))}
   if(!Q.size&&!qRun)status('ok')}).catch(()=>status('err'))},()=>{R.db=null;status('err')})}
const timers={},pend={};
function deb(k,ms,f){clearTimeout(timers[k]);pend[k]=f;timers[k]=setTimeout(()=>{delete pend[k];f()},ms)}
function flush(){for(const k in pend){clearTimeout(timers[k]);const f=pend[k];delete pend[k];f()}}
function index(p){const t=[p.tx.map(t=>t.v).join('\n'),p.text||'',p.hw||''].filter(Boolean).join('\n');if((TXT.get(p.id)?.t||'')===t)return;const r={id:p.id,nb:p.nb,t};TXT.set(p.id,r);put('tx',r)}
function touch(p){p.u=Date.now();const e=nb?.id===p.nb?nb.pages.find(q=>q.id===p.id):NB.get(p.nb)?.pages.find(q=>q.id===p.id);if(e)e.u=p.u;deb('l'+p.id,350,()=>{index(p);put('pg',p)});saveNb(NB.get(p.nb));deb('r'+p.id,3500,()=>enqueue('p'+p.id,()=>pushPg(p.id)))}
function saveNb(n){if(!n)return;n.u=Date.now();deb('ln'+n.id,350,()=>put('nb',n));deb('rn'+n.id,4200,()=>enqueue('n'+n.id,()=>pushNb(n.id)))}
addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>document.hidden&&flush());

/* ---------- avisos, menus, diálogos ---------- */
let tt;function toast(m,a,f){const t=$('toast');t.textContent=m;if(a){const b=document.createElement('button');b.textContent=a;b.onclick=()=>{t.hidden=true;f()};t.append(b)}t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,a?7000:3800)}
function menu(at,items){const m=$('menu');items=items.filter(Boolean);m.innerHTML=items.map((i,k)=>i==='-'?'<hr>':`<button data-k="${k}" class="${i[3]||''}">${ic(i[0])}${esc(i[1])}</button>`).join('');m.hidden=false;const r=at.getBoundingClientRect(),w=m.offsetWidth,h=m.offsetHeight;m.style.left=clamp(r.right-w,8,innerWidth-w-8)+'px';m.style.top=(r.bottom+h+8>innerHeight?Math.max(8,r.top-h-4):r.bottom+4)+'px';m.onclick=e=>{const b=e.target.closest('button');if(b){m.hidden=true;items[b.dataset.k][2]()}}}
addEventListener('pointerdown',e=>{if(!$('menu').hidden&&!e.target.closest('#menu'))$('menu').hidden=true},true);
function dialog(html,on={}){const d=$('dlg');d.innerHTML=html;d.onclick=e=>{const b=e.target.closest('[data-d]');if(b){const f=on[b.dataset.d];if(b.dataset.d==='x')d.close();else f?.(b,d)}else if(e.target===d)d.close()};d.onkeydown=e=>{if(e.key==='Enter'&&e.target.matches('input')&&on.ok){e.preventDefault();on.ok(null,d)}e.stopPropagation()};if(!d.open)d.showModal();return d}
const ask=(t,p,a,f)=>dialog(`<h2>${esc(t)}</h2><p>${esc(p)}</p><div class="act"><button class="btn" data-d="x">Cancelar</button><button class="btn pri" data-d="ok">${esc(a)}</button></div>`,{ok:(_,d)=>{d.close();f()}});
const prompt_=(t,v,f)=>{const d=dialog(`<h2>${esc(t)}</h2><input id="pv" aria-label="${esc(t)}" autocomplete="off"><div class="act"><button class="btn" data-d="x">Cancelar</button><button class="btn pri" data-d="ok">Guardar</button></div>`,{ok:(_,d)=>{const s=$('pv').value.trim();if(s){d.close();f(s)}}});$('pv').value=v;$('pv').select()};
let DL=null,AI=null;
async function save(name,data,type){const blob=data instanceof Blob?data:new Blob([data],{type});name=name.replace(/[^\p{L}\d ._-]/gu,'').trim()||'Notas';if(DL)try{await DL.save({filename:name,data:blob});return}catch(e){toast('A transferência foi cancelada ou recusada.');return}
 if(window.claude?.use)return toast('Não é possível transferir ficheiros nesta vista. Abre a app no browser.');const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}

/* ---------- biblioteca ---------- */
const cover=n=>`<span class="cv ${n.th?'pdf':''}" style="${covV(n)}"><span class="pg"></span><span class="rb"></span><span class="cb">${n.th?`<img src="${esc(n.th)}" alt="">`:''}<em>${esc(n.t)}</em></span><span class="el"></span></span>`;
const live=()=>[...NB.values()].filter(n=>!n.x);
const when=u=>{const d=new Date(u),t=new Date;return d.toDateString()===t.toDateString()?'hoje, '+d.toLocaleTimeString('pt-PT',{hour:'2-digit',minute:'2-digit'}):d.toLocaleDateString('pt-PT',{day:'numeric',month:'short',year:d.getFullYear()===t.getFullYear()?undefined:'numeric'})};
function lib_(){const L=live(),A=L.filter(n=>!n.del),fs=[...new Set(A.map(n=>n.f).filter(Boolean))].sort((a,b)=>a.localeCompare(b));if(view.f.startsWith('f:')&&!fs.includes(view.f.slice(2)))view.f='all';
 const nav=(k,i,t,c)=>`<button data-f="${esc(k)}" class="${view.f===k?'on':''}">${ic(i)}<span>${esc(t)}</span><b>${c}</b></button>`;
 $('nav').innerHTML=nav('all','book','Todos',A.length)+nav('fav','star','Favoritos',A.filter(n=>n.fav).length)+(fs.length?'<h3>Pastas</h3>':'')+fs.map(f=>nav('f:'+f,'folder',f,A.filter(n=>n.f===f).length)).join('')+nav('del','trash','Lixo',L.length-A.length);
 $('lt').textContent=view.q?'Resultados':view.f==='all'?'Todos os cadernos':view.f==='fav'?'Favoritos':view.f==='del'?'Lixo':view.f.slice(2);
 if(view.q)return results($('grid'),view.q);
 const N=(view.f==='del'?L.filter(n=>n.del):A.filter(n=>view.f==='all'||(view.f==='fav'?n.fav:n.f===view.f.slice(2)))).sort((a,b)=>sort==='t'?a.t.localeCompare(b.t,'pt'):sort==='c'?b.c-a.c:b.u-a.u);
 if(!N.length){$('grid').innerHTML=view.f==='all'?`<div class="empty">${cover({t:'O teu primeiro caderno',cv:0,sz:'l'})}<h3>Começa a escrever</h3><p>Cria um caderno, ou importa um PDF para anotar com o Apple Pencil, o dedo ou o rato.</p><div><button class="btn pri" data-n="new">Novo caderno</button><button class="btn" data-n="demo">Abrir um exemplo</button></div></div>`:`<div class="empty"><h3>${view.f==='del'?'O lixo está vazio':'Ainda não há nada aqui'}</h3><p>${view.f==='fav'?'Marca um caderno como favorito no menu junto ao título.':view.f==='del'?'Os cadernos apagados ficam aqui até os eliminares de vez.':''}</p></div>`;return}
 $('grid').innerHTML=N.map(n=>`<div><button class="bk" data-o="${n.id}" aria-label="Abrir ${esc(n.t)}">${cover(n)}</button><div class="bm"><button data-o="${n.id}" tabindex="-1"><strong>${esc(n.t)}</strong><small>${n.pages.length} pág. · ${when(n.u)}</small></button><button class="ib" data-m="${n.id}" aria-label="Opções de ${esc(n.t)}">${ic('more')}</button></div></div>`).join('')+(view.f==='del'?'':`<div><button class="add" data-n="new">${ic('plus')}Novo caderno</button></div>`)}
function hits(q,only){const k=norm(q),o=[];for(const n of live()){if(n.del||only&&n.id!==only)continue;if(!only&&norm(n.t).includes(k))o.push([n,0,'']);n.pages.forEach((e,i)=>{const t=TXT.get(e.id)?.t;if(!t)return;const at=norm(t).indexOf(k);if(at>=0)o.push([n,i,t.slice(Math.max(0,at-50),at+90).replace(/\s+/g,' ')])})}return o.slice(0,150)}
function results(el,q,only){const h=hits(q,only);el.innerHTML=h.length?h.map(([n,i,s])=>`<button class="res" data-o="${n.id}" data-p="${i}"><strong>${esc(n.t)}${s?` · pág. ${i+1}`:''}</strong>${s?`<small>…${esc(s)}…</small>`:''}</button>`).join(''):`<div class="empty"><h3>Sem resultados</h3><p>A pesquisa cobre títulos, texto escrito no teclado, PDFs e páginas manuscritas já convertidas em texto.</p></div>`}
$('nav').onclick=e=>{const b=e.target.closest('[data-f]');if(b){view.f=b.dataset.f;view.q=$('lq').value='';lib_()}};
$('lq').oninput=e=>{view.q=e.target.value.trim();lib_()};
$('sortb').innerHTML=ic('sort');$('sortb').onclick=e=>menu(e.currentTarget,[['down','Mais recentes',()=>so('u')],['book','Data de criação',()=>so('c')],['text','Nome',()=>so('t')]]);const so=k=>{sort=k;ls.set('sort',k);lib_()};
$('imp').innerHTML=ic('pdf')+'<span class="t">Importar PDF</span>';$('imp').setAttribute('aria-label','Importar PDF');$('imp').onclick=()=>{pdfTo=null;$('fpdf').click()};
$('newb').innerHTML=ic('plus')+'<span class="t">Novo</span>';$('newb').setAttribute('aria-label','Novo caderno');$('newb').onclick=()=>nbDialog();
$('sync').onclick=()=>settings();
$('grid').onclick=e=>{const o=e.target.closest('[data-o]'),m=e.target.closest('[data-m]'),n=e.target.closest('[data-n]');if(m)return nbMenu(m,NB.get(m.dataset.m));if(n)return n.dataset.n==='demo'?demo():nbDialog();if(o){const x=NB.get(o.dataset.o);if(x.del)return nbMenu(o.parentElement.querySelector('[data-m]')||o,x);openNb(x.id,+o.dataset.p||undefined)}};
function nbMenu(at,n){const up=()=>{saveNb(n);lib_()};if(n.del)return menu(at,[['undo','Restaurar',()=>{delete n.del;up()}],['trash','Eliminar de vez',()=>ask('Eliminar de vez?',`"${n.t}" e as suas gravações deixam de poder ser recuperados.`,'Eliminar',()=>purge(n)),'dan']]);
 menu(at,[['edit','Personalizar caderno',()=>nbDialog(n)],['star',n.fav?'Retirar dos favoritos':'Marcar como favorito',()=>{n.fav=n.fav?0:1;up()}],['copy','Duplicar',()=>dupNb(n)],['pdf','Exportar PDF',()=>exportPDF(n)],'-',['trash','Mover para o lixo',()=>{n.del=1;up();toast('Movido para o lixo','Anular',()=>{delete n.del;up()})},'dan']])}
async function purge(n){const ids=n.pages.map(p=>p.id),as=Object.values(n.as||{}),rs=n.recs||[];for(const i of ids){TXT.delete(i);del('tx',i);const p=await get('pg',i);await del('pg',i);if(R.db)enqueue('d'+i,async()=>{const c=Math.ceil((p?packPg(p).length:1)/110000)+1;for(let k=0;k<c;k++)await col('pg').doc(i+'~'+k).delete()})}
 const shared=new Set(live().filter(q=>q!==n).flatMap(q=>Object.values(q.as||{})));if(R.assets)for(const a of as)if(!shared.has(a))R.assets.delete(a).catch(()=>{});
 for(const m of rs){del('blob',m.id);if(R.db)enqueue('a'+m.id,async()=>{for(let k=0;k<(m.n||0);k++)await col('au').doc(m.id+'~'+k).delete()})}
 const id=n.id;for(const k in n)delete n[k];Object.assign(n,{id,x:1,pages:[]});saveNb(n);tabs=tabs.filter(t=>t!==id);lib_()}
async function dupNb(n){const m={...structuredClone(strip(n)),id:uid(),t:n.t+' (cópia)',c:Date.now(),recs:[],dp:[],dr:[]};m.pages=[];for(const e of n.pages){const p=await get('pg',e.id);if(!p)continue;const q={...p,id:uid(),nb:m.id,u:Date.now(),_s:0,st:p.st.map(({a,...s})=>s)};await put('pg',q);index(q);m.pages.push({id:q.id,u:q.u})}NB.set(m.id,m);saveNb(m);syncPages(m);lib_()}
const syncPages=n=>n.pages.forEach(e=>enqueue('p'+e.id,()=>pushPg(e.id)));
function reform(p,sz,land){if(p.bg)return false;const d=dims(sz,land);if(d.w===p.w&&d.h===p.h)return false;const k=Math.min(d.w/p.w,d.h/p.h),r=v=>Math.round(v*k*10)/10;Object.assign(p,d,{st:p.st.map(s=>({...s,w:s.w*k,p:s.p.map((v,i)=>i%3<2?r(v):v)})),tx:p.tx.map(t=>({...t,x:r(t.x),y:r(t.y),w:r(t.w),s:r(t.s)})),im:p.im.map(m=>({...m,x:r(m.x),y:r(m.y),w:r(m.w),h:r(m.h)}))});return true}
const szPick=v=>`<div class="szs">${Object.entries(SZ).map(([k,[n,a,b]])=>`<button type="button" data-d="sz" data-v="${k}" class="${k===v?'on':''}"><i style="width:${a*.17}px;height:${b*.17}px"></i>${n}<small>${cm(a)} × ${cm(b)}</small></button>`).join('')}</div>`;
function tplPick(sel,no){return`<div class="tpl">${Object.entries(TPL).filter(([k])=>!no||k!=='owner').map(([k,t])=>`<button type="button" data-d="tpl" data-v="${k}" class="${k===sel?'on':''}"><canvas data-tp="${k}" width="168" height="238"></canvas>${t}</button>`).join('')}</div>`}
const drawTpl=(d,o)=>d.querySelectorAll('[data-tp]').forEach(c=>{const p={tpl:c.dataset.tp,pc:o.pc,...dims(o.sz,+o.land)},k=200/p.w;c.width=200;c.height=Math.round(p.h*k);const x=c.getContext('2d');x.setTransform(k,0,0,k,0,0);paper(x,p)});
const pick=(b,o,k)=>{o[k]=b.dataset.v;b.parentElement.querySelectorAll('.on,.sel').forEach(x=>x.classList.remove('on','sel'));b.classList.add(b.classList.contains('btn')?'sel':'on')};
const opt=(d,v,t,s)=>`<button type="button" class="btn ${v==s?'sel':''}" data-d="${d}" data-v="${v}">${t}</button>`;
const bandRow=(k,t,d,v)=>`<div class="lb">${t}</div><div class="row"><button type="button" class="btn ${v?'':'sel'}" data-d="${k}" data-v="">${d}</button>${BAND.map(([c,l])=>`<button type="button" class="sw ${c===v?'on':''}" style="--c:${c}" data-d="${k}" data-v="${c}" aria-label="${t}: ${l}" title="${l}"><i></i></button>`).join('')}<label class="cc sw ${v&&!BAND.some(b=>b[0]===v)?'on':''}" title="Outra cor"><i></i><input id="c_${k}" type="color" value="${v||'#9e2a33'}" aria-label="${t}: outra cor"></label></div>`;
function nbDialog(n){const o=n?{cv:n.cv||0,ec:hx(n.ec),fc:hx(n.fc),sz:SZ[n.sz]?n.sz:'a4',land:+n.land||0,all:1}:{cv:NB.size%COV.length,ec:'',fc:'',ro:1,sz:'l',...ls.get('last2',{tpl:'lined',pc:'i',mode:'p',land:0})};
 const d=dialog(`<h2>${n?'Personalizar caderno':'Novo caderno'}</h2><div id="nd"><div id="cvp"></div><div><label for="nt">Nome</label><input id="nt" placeholder="Sem título" autocomplete="off"><label for="nf">Pasta</label><input id="nf" list="fl" placeholder="Sem pasta" autocomplete="off"><datalist id="fl">${[...new Set(live().map(x=>x.f).filter(Boolean))].map(f=>`<option value="${esc(f)}">`).join('')}</datalist><div class="lb">Capa</div><div class="row">${COV.map((c,i)=>`<button type="button" class="sw ${i===o.cv?'on':''}" style="--c:${c[0]}" data-d="cv" data-v="${i}" aria-label="Capa ${c[3]}" title="${c[3]}"><i></i></button>`).join('')}</div>${bandRow('ec','Elástico','Da capa',o.ec)}${bandRow('fc','Fita marcadora','Igual ao elástico',o.fc)}</div></div>
 <div class="lb">Tamanho (cm)</div>${szPick(o.sz)}<div class="lb">Orientação</div><div class="row">${opt('land',0,'Vertical',o.land)+opt('land',1,'Horizontal',o.land)}</div>${n?`<div class="lb">Aplicar o tamanho</div><div class="row">${opt('all',1,'A todas as páginas',o.all)+opt('all',0,'Só às novas',o.all)}</div>`:''}
 ${n?'':`<div class="lb">Folhas</div>${tplPick(o.tpl,1)}<div class="lb">Folha de rosto</div><div class="row">${opt('ro',1,'Sim',o.ro)+opt('ro',0,'Não',o.ro)}</div><div class="lb">Cor do papel</div><div class="row">${opt('pc','i','Marfim',o.pc)+opt('pc','w','Branco',o.pc)+opt('pc','d','Escuro',o.pc)}</div><div class="lb">Páginas</div><div class="row">${opt('mode','p','Separadas',o.mode)+opt('mode','c','Scroll contínuo',o.mode)}</div>`}
 <div class="act"><button class="btn" data-d="x">Cancelar</button><button class="btn pri" data-d="ok">${n?'Guardar':'Criar'}</button></div>`,{cv:b=>{pick(b,o,'cv');pv()},ec:b=>{pick(b,o,'ec');pv()},fc:b=>{pick(b,o,'fc');pv()},ro:b=>pick(b,o,'ro'),tpl:b=>pick(b,o,'tpl'),pc:b=>{pick(b,o,'pc');drawTpl($('dlg'),o)},mode:b=>pick(b,o,'mode'),land:b=>{pick(b,o,'land');drawTpl($('dlg'),o)},sz:b=>{pick(b,o,'sz');drawTpl($('dlg'),o);pv()},all:b=>pick(b,o,'all'),ok:async(_,d)=>{const t=$('nt').value.trim()||'Sem título',f=$('nf').value.trim();d.close();if(n){n.t=t;n.f=f;n.cv=+o.cv;n.ec=o.ec;n.fc=o.fc;const ch=o.sz!==(SZ[n.sz]?n.sz:'a4')||+o.land!==(+n.land||0);if(ch){n.sz=o.sz;n.land=+o.land;if(+o.all){if(nb===n){endEdit();unsel();undo=[];redo=[]}for(const e of n.pages){const p=(nb===n&&PG.get(e.id))||await get('pg',e.id);if(p&&reform(p,n.sz,n.land))touch(p)}}}saveNb(n);if(nb===n){edCol();header();if(ch){const c=cur;for(const s of sheets)s.r=0;buildSheets();fit();goto(c)}return}return lib_()}
  const{tpl,pc,mode,sz}=o,land=+o.land;ls.set('last2',{tpl,pc,mode,land,sz});const m=await mkNb({t,f,cv:+o.cv,ec:o.ec,fc:o.fc,tpl,pc,mode,land,sz},n=>+o.ro?[newPage(n,{tpl:'owner'}),newPage(n)]:[newPage(n)]);openNb(m.id,0)}});
 const pv=()=>{$('cvp').innerHTML=cover({t:$('nt').value.trim()||'Sem título',cv:+o.cv,ec:o.ec,fc:o.fc,sz:o.sz,th:n?.th})};for(const k of['ec','fc'])$('c_'+k).oninput=e=>{o[k]=e.target.value;const l=e.target.parentElement;l.parentElement.querySelectorAll('.on,.sel').forEach(x=>x.classList.remove('on','sel'));l.classList.add('on');l.querySelector('i').style.background=o[k];pv()};$('nt').oninput=pv;
 $('nt').value=n?.t||'';$('nf').value=n?n.f||'':view.f.startsWith('f:')?view.f.slice(2):'';drawTpl(d,o);pv()}
async function mkNb(o,pages){const m={id:uid(),t:'Sem título',f:'',cv:0,mo:0,tpl:'lined',pc:'i',mode:'p',land:0,c:Date.now(),recs:[],...o};pages=pages?pages(m):[newPage(m)];m.pages=pages.map(p=>({id:p.id,u:p.u}));for(const p of pages){await put('pg',p);index(p)}NB.set(m.id,m);await put('nb',m);saveNb(m);syncPages(m);return m}
async function demo(){const T=(x,y,v,s=28,b=0,c='#14172b',w=880)=>({id:uid(),x,y,w,s,c,b,v});const m=await mkNb({t:'Bem-vindo às Notas',cv:0,mo:0,tpl:'dots',pc:'i',sz:'a4'},n=>{const p=newPage(n),H=(pts,c,w,h)=>({p:dens(pts,0),c,w,k:'b',...(h?{h:1}:{})});
  p.tx=[T(60,70,'Bem-vindo às Notas',56,1),T(60,170,'Esta página é um exemplo: experimenta à vontade.'),T(60,280,'Escrever',34,1,'#2340d9'),T(60,330,'Escreve com o Apple Pencil e faz scroll com o dedo. Mantém a ponta parada no fim de um traço para o transformar numa forma perfeita.',26),T(60,470,'Gravar',34,1,'#d92f1f'),T(60,520,'Toca no microfone e escreve enquanto gravas. Ao ouvir, a tinta aparece no momento em que a escreveste. Com a mão ativa, toca num traço para saltar para esse instante.',26),T(60,700,'Organizar',34,1,'#0f8a4b'),T(60,750,'Cadernos em pastas, separadores para vários documentos abertos, miniaturas, fita marcadora e pesquisa em tudo.',26),T(60,1230,'Zona livre para rabiscar',26,0,'#5b5f78')];
  p.st=[H([[395,190],[655,190]],'#ffd60a',34,1),{p:shape('ell',[180,1000],[430,1160]),c:'#2340d9',w:4,k:'b'},{p:shape('rect',[570,1000],[820,1160]),c:'#d92f1f',w:4,k:'b'},{p:shape('arrow',[440,1080],[560,1080]),c:'#14172b',w:4,k:'b'}];return[p,newPage(n)]});openNb(m.id)}

/* ---------- editor ---------- */
let sheets=[],undo=[],redo=[],draw=null,sel=null,edit=null,clip=null,lastPen=0,pageSide=false;
const page=i=>PG.get(nb.pages[i]?.id),pageIx=id=>nb?nb.pages.findIndex(p=>p.id===id):-1;
async function loadPages(){for(const e of nb.pages)if(!PG.has(e.id)){let p=await get('pg',e.id);if(!p)p={...newPage(nb),id:e.id,u:0};PG.set(e.id,p)}}
async function openNb(id,at){flush();const n=NB.get(id);if(!n||n.x)return;stopAudio();endEdit();nb=n;PG.clear();sheets=[];undo=[];redo=[];sel=null;if(!tabs.includes(id)){tabs.push(id);if(tabs.length>8)tabs.shift()}await loadPages();if(nb!==n)return;$('lib').hidden=true;$('ed').hidden=false;header();tools();buildSheets();fit();const p=at??ls.get('pos',{})[id]??0;cur=clamp(p,0,nb.pages.length-1);goto(cur);audioBar()}
function closeNb(){endEdit();stopAudio();if(rec)stopRec();flush();thumbCover();nb=null;PG.clear();$('ed').hidden=true;$('lib').hidden=false;$('sheets').innerHTML='';sheets=[];lib_()}
async function thumbCover(){const n=nb;if(!n||!n.pdf||n.th)return;try{n.th=(await raster(page(0),240)).toDataURL('image/jpeg',.7);saveNb(n);if(!nb)lib_()}catch{}}
function header(){const b=nb.pages[cur]?.bm;$('eh').innerHTML=ib('close','back','Voltar aos cadernos')+ib('side','pages','Páginas',pageSide?'on':'')+`<button id="et" data-a="ren">${esc(nb.t)}</button>`+ib('undo','undo','Anular')+ib('redo','redo','Refazer')+ib('rec','mic','Áudio',audioOpen?'on':'')+ib('bm','mark',b?'Retirar a fita':'Pôr a fita nesta página','wide '+(b?'on':''))+(AI?ib('ai','spark','Assistente','wide'):'')+ib('exp','pdf','Exportar PDF','wide')+ib('add','plus','Nova página','wide')+ib('more','more','Mais opções');hist();
 $('tabs').hidden=tabs.length<2;$('tabs').innerHTML=tabs.map(t=>`<div class="${t===nb.id?'on':''}"><button role="tab" aria-selected="${t===nb.id}" data-t="${t}">${esc(NB.get(t)?.t)}</button><button data-c="${t}" aria-label="Fechar separador">${ic('x')}</button></div>`).join('')}
const hist=()=>{for(const[a,s]of[['undo',undo],['redo',redo]]){const b=$('eh').querySelector(`[data-a=${a}]`);if(b)b.disabled=!s.length}};
$('tabs').onclick=e=>{const t=e.target.closest('[data-t]'),c=e.target.closest('[data-c]');if(t&&t.dataset.t!==nb.id)openNb(t.dataset.t);if(c){const id=c.dataset.c;tabs=tabs.filter(x=>x!==id);if(id===nb.id)tabs.length?openNb(tabs.at(-1)):closeNb();else header()}};
$('eh').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;({close:closeNb,side:()=>{pageSide=!pageSide;side();header();fit()},ren:()=>prompt_('Nome do caderno',nb.t,v=>{nb.t=v;saveNb(nb);header()}),undo:()=>step(undo,redo),redo:()=>step(redo,undo),rec:()=>{audioOpen=!audioOpen;audioBar();header()},bm:mark,ai:assistant,exp:()=>exportPDF(nb),add:()=>addPage(cur+1),more:()=>moreMenu(b)})[a]?.()};
function ribbons(){nb.pages.forEach((p,i)=>{const s=sheets[i];if(!s)return;let r=s.el.querySelector('.rib');if(p.bm&&!r){r=document.createElement('span');r.className='rib';s.el.append(r)}else if(!p.bm)r?.remove()});nav_()}
function nextRib(){const n=nb.pages.length;for(let k=1;k<=n;k++){const i=(cur+k)%n;if(nb.pages[i].bm)return i===cur?toast('Já estás na página com a fita.'):goto(i,Math.abs(i-cur)<4)}}
function mark(){const p=nb.pages[cur];p.bm=p.bm?0:1;saveNb(nb);header();side();ribbons();toast(p.bm?'Fita colocada nesta página':'Fita retirada')}
function moreMenu(b){menu(b,[['plus','Nova página a seguir',()=>addPage(cur+1)],['edit','Papel e tamanho da página',tplDialog],['book','Personalizar caderno',()=>nbDialog(nb)],['copy','Duplicar página',()=>dupPage(cur)],['mark',nb.pages[cur].bm?'Retirar a fita':'Pôr a fita nesta página',mark],['trash','Apagar página',()=>delPage(cur),'dan'],'-',AI&&['spark','Assistente',assistant],['find','Pesquisar neste caderno',findIn],['pdf','Juntar PDF a este caderno',()=>{pdfTo=nb;$('fpdf').click()}],'-',['down','Exportar PDF',()=>exportPDF(nb)],['img','Exportar página como imagem',async()=>{const c=await raster(page(cur),2000);c.toBlob(x=>save(`${nb.t} - ${cur+1}.png`,x))}],['pages',nb.mode==='c'?'Usar páginas separadas':'Usar scroll contínuo',()=>{nb.mode=nb.mode==='c'?'p':'c';saveNb(nb);buildSheets();goto(cur)}],['gear','Definições',settings]])}
function findIn(){dialog(`<h2>Pesquisar neste caderno</h2><input id="fq" type="search" aria-label="Pesquisar" autocomplete="off"><div id="fr" style="margin-top:12px"></div><div class="act"><button class="btn" data-d="x">Fechar</button></div>`);$('fq').oninput=()=>{const q=$('fq').value.trim();if(q)results($('fr'),q,nb.id);else $('fr').innerHTML=''};$('fr').onclick=e=>{const b=e.target.closest('[data-p]');if(b){$('dlg').close();goto(+b.dataset.p)}};$('fq').focus()}
function tplDialog(){const p=page(cur);if(p.bg)return toast('Esta página vem de um PDF e mantém o seu fundo.');const o={tpl:p.tpl,pc:p.pc,sz:szOf(p)||'a4',land:p.w>p.h?1:0};const d=dialog(`<h2>Papel e tamanho da página</h2><div class="lb">Tamanho (cm)</div>${szPick(o.sz)}<div class="lb">Orientação</div><div class="row">${opt('land',0,'Vertical',o.land)+opt('land',1,'Horizontal',o.land)}</div><div class="lb">Folha</div>${tplPick(o.tpl)}<div class="lb">Cor</div><div class="row">${opt('pc','i','Marfim',o.pc)+opt('pc','w','Branco',o.pc)+opt('pc','d','Escuro',o.pc)}</div><div class="act"><button class="btn" data-d="all">Aplicar a todas</button><button class="btn pri" data-d="ok">Aplicar</button></div>`,{sz:b=>{pick(b,o,'sz');drawTpl($('dlg'),o)},land:b=>{pick(b,o,'land');drawTpl($('dlg'),o)},tpl:b=>pick(b,o,'tpl'),pc:b=>{pick(b,o,'pc');drawTpl($('dlg'),o)},ok:(_,d)=>{d.close();app([p])},all:(_,d)=>{d.close();nb.tpl=o.tpl;nb.pc=o.pc;nb.sz=o.sz;nb.land=+o.land;app(nb.pages.map(e=>PG.get(e.id)).filter(q=>!q.bg))}});
 const full=q=>({...snap(q),w:q.w,h:q.h,mm:q.mm,tpl:q.tpl,pc:q.pc}),app=L=>{endEdit();unsel();for(const q of L){const b=full(q);q.tpl=o.tpl;q.pc=o.pc;reform(q,o.sz,+o.land);push({k:'pg',id:q.id,b,a:full(q)});touch(q);dress(q)}side()};drawTpl(d,o)}
const dress=q=>{const s=sheets.find(s=>s.id===q.id);if(s){s.el.style.setProperty('--w',q.w);s.el.style.setProperty('--h',q.h)}later(q.id,1);texts(q.id)};

/* páginas */
const pagesOp=(f)=>{const b=nb.pages.slice(),bd=(nb.dp||[]).slice();f();push({k:'pages',b,bd,a:nb.pages.slice(),ad:(nb.dp||[]).slice()});saveNb(nb);buildSheets();side();header()};
function addPage(i,p){p??=newPage(nb);PG.set(p.id,p);put('pg',p);deb('r'+p.id,2000,()=>enqueue('p'+p.id,()=>pushPg(p.id)));pagesOp(()=>nb.pages.splice(i,0,{id:p.id,u:p.u}));goto(i,true)}
function dupPage(i){const p=page(i);addPage(i+1,{...p,id:uid(),u:Date.now(),_s:0,st:p.st.slice(),tx:p.tx.map(t=>({...t,id:uid()})),im:p.im.slice()})}
function delPage(i){if(nb.pages.length<2)return toast('Um caderno precisa de pelo menos uma página.');unsel();pagesOp(()=>{const[p]=nb.pages.splice(i,1);nb.dp=[...(nb.dp||[]),p.id]});goto(Math.min(i,nb.pages.length-1));toast('Página apagada','Anular',()=>step(undo,redo))}
function movePage(i,d){const j=i+d;if(j<0||j>=nb.pages.length)return;pagesOp(()=>{const[p]=nb.pages.splice(i,1);nb.pages.splice(j,0,p)});goto(j)}
const edCol=()=>{const s=$('ed').style;s.setProperty('--cov',(COV[nb.cv]||COV[0])[0]);s.setProperty('--rc',bandC(nb)[1])};
function buildSheets(){const W=$('sheets');edCol();unsel();const old=new Map(sheets.map(s=>[s.id,s]));W.className=nb.mode==='c'?'cont':'';W.innerHTML='';sheets=nb.pages.map((e,i)=>{const p=PG.get(e.id);let s=old.get(e.id);if(!s){const el=document.createElement('section');el.className='sh';el.innerHTML='<canvas></canvas><canvas></canvas><div class="tl"></div>';s={id:e.id,el,bg:el.children[0],ink:el.children[1],tl:el.children[2],r:0}}s.el.dataset.i=i;s.el.setAttribute('aria-label','Página '+(i+1));s.el.style.setProperty('--w',p.w);s.el.style.setProperty('--h',p.h);W.append(s.el);return s});const b=document.createElement('button');b.id='addp';b.textContent='Nova página';b.onclick=()=>addPage(nb.pages.length);W.append(b);nb.pages.forEach(e=>texts(e.id));side();ribbons();vis()}
const desk=$('desk');
function setZ(v,cx,cy){v=clamp(v,.15,6);const r=desk.getBoundingClientRect();cx??=r.left+r.width/2;cy??=r.top+r.height/2;const s=sheets.find(s=>{const q=s.el.getBoundingClientRect();return q.bottom>cy})||sheets.at(-1);if(!s)return;const q=s.el.getBoundingClientRect(),fx=(cx-q.left)/z,fy=(cy-q.top)/z;z=v;$('sheets').style.setProperty('--z',z);const n=s.el.getBoundingClientRect();desk.scrollLeft+=n.left+fx*z-cx;desk.scrollTop+=n.top+fy*z-cy;deb('zoom',160,vis);nav_()}
function fit(wide){const P=nb.pages.map(e=>PG.get(e.id)),w=desk.clientWidth-(innerWidth<820?24:56),m=Math.max(...P.map(p=>p.w)),H=PG.get(nb.pages[cur]?.id)?.h||1414;z=clamp(Math.min(w/m,wide?4:Math.max(1.15,(desk.clientHeight-56)/H)),.15,4);$('sheets').style.setProperty('--z',z);vis();nav_()}
function goto(i,sm){const s=sheets[i];if(!s)return;cur=i;desk.scrollTo({top:s.el.offsetTop-(innerWidth<820?12:26),left:Math.max(0,(desk.scrollWidth-desk.clientWidth)/2),behavior:sm&&!matchMedia('(prefers-reduced-motion:reduce)').matches?'smooth':'auto'});vis();nav_()}
function nav_(){$('pn').innerHTML=ib('zo','minus','Reduzir','wide')+`<button data-a="zf" class="wide" style="min-height:44px;min-width:52px">${Math.round(z*100)}%</button>`+ib('zi','plus','Ampliar','wide')+(nb.pages.some(p=>p.bm)?ib('rib','mark','Ir para a página com a fita'):'')+`<b>${cur+1} / ${nb.pages.length}</b>`}
$('pn').onclick=e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(a==='zo')setZ(z/1.250);if(a==='zi')setZ(z*1.250);if(a==='zf'){const o=z,c=cur;fit();if(Math.abs(o-z)<.005)fit(1);goto(c)}if(a==='rib')nextRib()};
const dirty=new Set;let raf=0;
function later(id,bg){const s=sheets.find(s=>s.id===id);if(!s)return;s.d=1;if(bg)s.r=0;if(!raf)raf=requestAnimationFrame(()=>{raf=0;for(const s of sheets)if(s.d&&s.r){s.d=0;paintInk(s)}vis()})}
function scaleOf(p){const k=z*Math.min(devicePixelRatio||1,3);return Math.min(k,Math.sqrt(11e6/(p.w*p.h)))}
function paintInk(s,skip){const p=PG.get(s.id),x=s.ink.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,s.ink.width,s.ink.height);x.setTransform(s.r,0,0,s.r,0,0);content(x,p,{skip})}
async function paintBg(s,k){const p=PG.get(s.id);const x=s.bg.getContext('2d');s.el.style.background=PAPERS[p.pc];if(!p.bg){s.bg.width=Math.round(p.w*k);s.bg.height=Math.round(p.h*k);x.setTransform(k,0,0,k,0,0);paper(x,p);return}
 try{const c=await pdfInto(null,p,k);if(s.r!==k)return;s.bg.width=c.width;s.bg.height=c.height;x.drawImage(c,0,0)}catch{if(!s.w8){s.w8=1;setTimeout(()=>{s.w8=0;s.r=0;nb&&vis()},4000)}}}
function vis(){if(!nb)return;const r=desk.getBoundingClientRect(),m=r.top+r.height*.4;let c=cur;for(let i=0;i<sheets.length;i++){const s=sheets[i],q=s.el.getBoundingClientRect(),on=q.bottom>r.top-300&&q.top<r.bottom+300;if(q.top<=m&&q.bottom>=m)c=i;
  if(on){const p=PG.get(s.id),k=scaleOf(p);if(Math.abs(s.r-k)>1e-4){s.r=k;s.ink.width=Math.round(p.w*k);s.ink.height=Math.round(p.h*k);paintBg(s,k);paintInk(s,sel?.id===s.id&&sel.mv?sel.all:null);s.d=0}else if(s.d){s.d=0;paintInk(s)}}
  else if(s.r&&(q.bottom<r.top-2500||q.top>r.bottom+2500)){s.r=0;s.ink.width=s.bg.width=0}}
 if(c!==cur){cur=c;nav_();const b=$('eh').querySelector('[data-a=bm]');b?.classList.toggle('on',!!nb.pages[cur]?.bm);$('pp').querySelectorAll('.th').forEach((t,i)=>t.classList.toggle('on',i===cur));const ps=ls.get('pos',{});ps[nb.id]=cur;ls.set('pos',ps)}}
desk.addEventListener('scroll',()=>{if(!desk._r)desk._r=requestAnimationFrame(()=>{desk._r=0;vis()})},{passive:true});
let lw=0;new ResizeObserver(()=>{if(nb&&desk.clientWidth!==lw&&desk.clientWidth){const c=cur;lw=desk.clientWidth;fit();goto(c)}}).observe(desk);
let thO;function side(){const P=$('pp');P.hidden=!pageSide;if(!pageSide||!nb)return;const st=P.scrollTop;P.innerHTML=nb.pages.map((e,i)=>`<div class="th ${i===cur?'on':''}"><button data-g="${i}" aria-label="Ir para a página ${i+1}"><canvas data-id="${e.id}" width="180" height="${Math.round(180*PG.get(e.id).h/PG.get(e.id).w)}"></canvas></button>${e.bm?'<i class="bmk"></i>':''}<div><span>${i+1}</span><button class="ib" data-pm="${i}" aria-label="Opções da página ${i+1}">${ic('more')}</button></div></div>`).join('');P.scrollTop=st;thO?.disconnect();thO=new IntersectionObserver(E=>E.forEach(async e=>{if(!e.isIntersecting)return;thO.unobserve(e.target);const p=PG.get(e.target.dataset.id);if(p)try{const c=await raster(p,360);e.target.width=360;e.target.height=c.height;e.target.getContext('2d').drawImage(c,0,0)}catch{}}),{root:P,rootMargin:'300px'});P.querySelectorAll('canvas').forEach(c=>thO.observe(c))}
$('pp').onclick=e=>{const g=e.target.closest('[data-g]'),m=e.target.closest('[data-pm]');if(g){if(innerWidth<820){pageSide=false;side();header()}goto(+g.dataset.g)}if(m){const i=+m.dataset.pm;menu(m,[['plus','Inserir a seguir',()=>addPage(i+1)],['copy','Duplicar',()=>dupPage(i)],['up','Mover para cima',()=>movePage(i,-1)],['dn','Mover para baixo',()=>movePage(i,1)],['trash','Apagar',()=>delPage(i),'dan']])}};

/* histórico: os elementos são imutáveis, guardam-se só as listas */
const snap=p=>({st:p.st,tx:p.tx,im:p.im});
function push(o){undo.push(o);if(undo.length>200)undo.shift();redo=[];hist()}
function commit(p,b){push({k:'pg',id:p.id,b,a:snap(p)});touch(p);if(nb.mode==='c'&&pageIx(p.id)===nb.pages.length-1){const q=newPage(nb);PG.set(q.id,q);put('pg',q);deb('r'+q.id,2000,()=>enqueue('p'+q.id,()=>pushPg(q.id)));nb.pages.push({id:q.id,u:q.u});buildSheets()}if(pageSide)deb('th',900,side)}
function step(A,B){endEdit();const o=A.pop();if(!o)return hist();const v=A===undo?'b':'a';B.push(o);unsel();if(o.k==='pages'){nb.pages=o[v].slice();nb.dp=o[v+'d'].slice();saveNb(nb);buildSheets()}else{const p=PG.get(o.id);Object.assign(p,o[v]);touch(p);o[v].w?dress(p):(later(p.id),texts(p.id));const i=pageIx(p.id);if(i>=0&&Math.abs(i-cur)>1)goto(i)}hist()}

/* ---------- barra de ferramentas ---------- */
const TOOLS=[['hand','hand','Mover e ouvir'],['pen','pen','Caneta'],['hl','hl','Marcador'],['era','era','Borracha'],['lasso','lasso','Laço'],['shape','shape','Formas'],['text','text','Texto'],['img','img','Imagem'],['laser','laser','Ponteiro laser']];
function tool(t){if(t==='img')return $('fimg').click();if(t!=='text')endEdit();if(t!=='lasso')unsel();S.tool=t;saveS();tools()}
function tools(){$('tools').innerHTML=TOOLS.map(([k,i,l])=>ib(k,i,l,S.tool===k?'on':'')).join('')+ib('fing','finger',fingerOn()?'Dedo escreve (toca para fazer scroll)':'Dedo faz scroll (toca para escrever)','wide '+(fingerOn()?'on':''));desk.dataset.t=S.tool;desk.classList.toggle('fing',fingerOn()&&S.tool!=='hand');opts()}
$('tools').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;if(b.dataset.a==='fing'){S.finger=!fingerOn();saveS();tools();return toast(S.finger?'O dedo também escreve. Usa dois dedos para deslocar.':'O dedo só desloca a página. Escreve com o Pencil.')}tool(b.dataset.a)};
const sw=(L,c)=>L.map(k=>`<button class="sw ${k===c?'on':''}" style="--c:${k}" data-c="${k}" aria-label="Cor ${k}"><i></i></button>`).join('')+`<label class="cc sw ${L.includes(c)?'':'on'}" title="Outra cor"><i></i><input id="ccol" type="color" value="${c}" aria-label="Outra cor"></label>`;
const wd=(L,w)=>L.map((k,i)=>`<button class="wd ${k===w?'on':''}" data-w="${k}" aria-label="Espessura ${i+1}"><i style="height:${2+i*3.500}px"></i></button>`).join('');
const sg=(L,k)=>`<div class="seg">${L.map(([v,t,i])=>`<button data-k="${v}" class="${v===k?'on':''}" ${i?`aria-label="${t}" title="${t}"`:''}>${i?ic(i):t}</button>`).join('')}</div>`;
function opts(){const o=$('opts'),t=S.tool,sep='<span class="sep"></span>';
 if(sel)o.innerHTML=INK.map(k=>`<button class="sw" style="--c:${k}" data-sc="${k}" aria-label="Mudar para ${k}"><i></i></button>`).join('')+sep+`<div class="seg"><button data-s="dup">Duplicar</button><button data-s="copy">Copiar</button><button data-s="cut">Cortar</button><button data-s="del" style="color:var(--red)">Apagar</button>${AI?'<button data-s="conv">Converter em texto</button>':''}</div>`;
 else o.innerHTML=t==='pen'?sg([['f','Tinteiro'],['b','Esferográfica'],['r','Pincel']],S.pen.k)+sw(INK,S.pen.c)+sep+wd([1.800,3,5,8,13],S.pen.w):t==='hl'?sw(HLC,S.hl.c)+sep+wd([14,26,40],S.hl.w):t==='era'?sg([['o','Traço inteiro'],['p','Só onde toca']],S.era.k)+wd([12,24,48],S.era.w):t==='shape'?sg([['line','Linha','line'],['arrow','Seta','arrow'],['rect','Retângulo','rect'],['ell','Elipse','ell'],['tri','Triângulo','tri']],S.shape.k)+sw(INK,S.pen.c)+sep+wd([1.800,3,5,8,13],S.pen.w):t==='text'?sg([[20,'Pequeno'],[28,'Médio'],[44,'Grande']],S.text.s)+sg([['B','<b>Negrito</b>']],S.text.b?'B':'')+sw(INK,S.text.c):t==='lasso'?`<p>Rodeia o que queres selecionar.</p>${clip?'<div class="seg"><button data-s="paste">Colar</button></div>':''}`:t==='laser'?'<p>Aponta sem deixar marca.</p>':t==='hand'?'<p>Desloca a página. Com o áudio aberto, toca num traço para o ouvir.</p>':'';
 $('ccol')?.addEventListener('change',e=>{setC(e.target.value)})}
const setC=c=>{const t=S.tool==='hl'?S.hl:S.tool==='text'?S.text:S.pen;t.c=c;if(edit&&S.tool==='text'){edit.t.c=c;edit.el.style.color=inkC(c,edit.p.pc)}saveS();opts()};
$('opts').onpointerdown=e=>{if(edit&&!e.target.closest('input'))e.preventDefault()};
$('opts').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.sc)return recolor(d.sc);if(d.s)return selAct(d.s);if(d.c)return setC(d.c);if(d.w){(S.tool==='hl'?S.hl:S.tool==='era'?S.era:S.pen).w=+d.w}if(d.k){if(S.tool==='text'){if(d.k==='B')S.text.b=S.text.b?0:1;else S.text.s=+d.k;if(edit){Object.assign(edit.t,{s:S.text.s,b:S.text.b});styleT(edit.el,edit.t,edit.p)}}else S[S.tool].k=d.k}saveS();opts()};

/* ---------- geometria ---------- */
const dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
function dens(P,close){const o=[];if(close)P=[...P,P[0]];for(let i=0;i<P.length-1;i++){const[a,b]=P[i],[c,d]=P[i+1],n=Math.max(1,Math.ceil(dist(a,b,c,d)/5));for(let k=0;k<n;k++)o.push(a+(c-a)*k/n,b+(d-b)*k/n,.5);o.push(c,d,.5)}return o.map(v=>Math.round(v*10)/10)}
function shape(k,a,b){const[x,y]=a,[X,Y]=b;if(k==='line')return dens([a,b]);if(k==='rect')return dens([[x,y],[X,y],[X,Y],[x,Y]],1);if(k==='tri')return dens([[(x+X)/2,y],[X,Y],[x,Y]],1);if(k==='arrow'){const t=Math.atan2(Y-y,X-x),l=clamp(dist(x,y,X,Y)*.25,14,44),h=s=>[X-l*Math.cos(t+s),Y-l*Math.sin(t+s)];return dens([a,b,h(.5),b,h(-.5)])}
 const o=[],cx=(x+X)/2,cy=(y+Y)/2,rx=Math.abs(X-x)/2,ry=Math.abs(Y-y)/2,n=Math.max(24,Math.ceil((rx+ry)/2.500));for(let i=0;i<=n;i++)o.push([cx+rx*Math.cos(i/n*2*Math.PI),cy+ry*Math.sin(i/n*2*Math.PI)]);return dens(o)}
function rdp(P,e){if(P.length<3)return P;const[a,b]=[P[0],P.at(-1)],L=dist(...a,...b)||1e-6;let m=0,k=0;for(let i=1;i<P.length-1;i++){const d=L<1e-3?dist(...P[i],...a):Math.abs((b[0]-a[0])*(a[1]-P[i][1])-(a[0]-P[i][0])*(b[1]-a[1]))/L;if(d>m){m=d;k=i}}return m>e?[...rdp(P.slice(0,k+1),e).slice(0,-1),...rdp(P.slice(k),e)]:[a,b]}
function recognise(p){const P=[];for(let i=0;i<p.length;i+=3)P.push([p[i],p[i+1]]);let len=0;for(let i=1;i<P.length;i++)len+=dist(...P[i],...P[i-1]);if(len<40)return null;const a=P[0],b=P.at(-1),g=dist(...a,...b);
 if(g>len*.9)return Math.abs(a[1]-b[1])<g*.05?dens([a,[b[0],a[1]]]):Math.abs(a[0]-b[0])<g*.05?dens([a,[a[0],b[1]]]):dens([a,b]);
 if(g>len*.22)return null;const X=P.map(q=>q[0]),Y=P.map(q=>q[1]),x=Math.min(...X),y=Math.min(...Y),w=Math.max(...X)-x,h=Math.max(...Y)-y;
 let A=0;P.forEach((q,i)=>{const r=P[(i+1)%P.length];A+=q[0]*r[1]-r[0]*q[1]});const f=Math.abs(A/2)/(w*h||1);
 // começar no ponto mais afastado do centro para apanhar um canto
 const cx=x+w/2,cy=y+h/2;let s=0;P.forEach((q,i)=>{if(dist(...q,cx,cy)>dist(...P[s],cx,cy))s=i});const C=rdp([...P.slice(s),...P.slice(0,s+1)],(w+h)*.055).slice(0,-1);
 if(f>.87)return shape('rect',[x,y],[x+w,y+h]);if(C.length===3&&f<.68)return dens(C,1);if(C.length===4&&f<.72)return dens(C,1);const eq=Math.abs(w-h)<(w+h)*.08,r=(w+h)/4;return eq?shape('ell',[cx-r,cy-r],[cx+r,cy+r]):shape('ell',[x,y],[x+w,y+h])}
const inside=(x,y,P)=>{let c=false;for(let i=0,j=P.length-2;i<P.length;j=i,i+=2)if((P[i+1]>y)!==(P[j+1]>y)&&x<(P[j]-P[i])*(y-P[i+1])/(P[j+1]-P[i+1])+P[i])c=!c;return c};
const bb=new WeakMap;function box(s){let b=bb.get(s);if(!b){let x=1e9,y=1e9,X=-1e9,Y=-1e9;for(let i=0;i<s.p.length;i+=3){x=Math.min(x,s.p[i]);X=Math.max(X,s.p[i]);y=Math.min(y,s.p[i+1]);Y=Math.max(Y,s.p[i+1])}b=[x,y,X,Y];bb.set(s,b)}return b}
function hit(p,x,y,r){for(let k=p.st.length-1;k>=0;k--){const s=p.st[k],b=box(s),m=r+s.w/2;if(x<b[0]-m||x>b[2]+m||y<b[1]-m||y>b[3]+m)continue;for(let i=0;i<s.p.length;i+=3)if(dist(s.p[i],s.p[i+1],x,y)<m)return s}return null}

