const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const EN=document.documentElement.lang==='en',L=(f,e)=>EN?e:f,KEY='cv-'+document.documentElement.lang;
let d={};try{d=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
const COLORS=['#1f3a5f','#2f4f3e','#8a3b5c','#b4532a','#2b2b2f','#5b3f8c','#0f6e74','#9a7b4f','#a32e2e','#3d5a80'];
// disposition, catégorie, nom
const LAYOUTS=[['side','pro','Executive'],['right','pro','Horizon'],['band','student',L('Campus','Campus')],['classic','ats','ATS'],['soft','student',L('Douceur','Soft')],['split','pro','Studio'],['time','student',L('Parcours','Timeline')],['bold','creative',L('Affiche','Poster')],['model','model','Casting'],['wave','creative',L('Courbe','Curve')]];
const CATS={all:L('Tous','All'),pro:L('Professionnels','Professional'),student:L('Étudiants','Students'),model:L('Mannequins','Models'),creative:L('Créatifs','Creative'),ats:L('Sobres (ATS)','Simple (ATS)')};
const SAMPLE={name:'Awa Ndiaye',job:L('Cheffe de projet','Project manager'),contact:'awa@exemple.com\n+221 77 000 00 00\nDakar',summary:L('Organisée et à l’écoute, je mène des projets de bout en bout.','Organised and attentive, I run projects end to end.'),exp:L('Cheffe de projet, 2023-2026\nCoordination d’une équipe et suivi du budget','Project manager, 2023-2026\nLed a team and tracked budget')+'\n\n'+L('Assistante, 2021-2023\nPlanning et relation client','Assistant, 2021-2023\nScheduling and client care'),edu:L('Master en gestion, 2021','Master’s in management, 2021'),skills:L('Gestion de projet\nExcel\nCommunication','Project management\nExcel\nCommunication'),lang:L('Français\nAnglais\nWolof','French\nEnglish\nWolof'),hob:L('Lecture, sport','Reading, sport')};
const box=$('#sections');
(d.order||[]).forEach(k=>{const e=box.querySelector(`[data-s="${k}"]`);if(e)box.append(e)});
if(!d.layout){d.layout='side';d.color=COLORS[0]}
all('[data-k]').forEach(e=>{const k=e.dataset.k;if(d[k]!=null)e.value=d[k];else d[k]=e.value;e.oninput=()=>{d[k]=e.value;render()}});
const titles={};all('.sec').forEach(s=>titles[s.dataset.s]=s.querySelector('label').firstChild.textContent.replace(/ \(.*\)/,''));
function el(tag,text,cls){const n=document.createElement(tag);n.textContent=text||'';if(cls)n.className=cls;return n}
function draw(s,v,order,layout,color){
 s.replaceChildren();s.className='cv '+layout;s.style.setProperty('--c',color);
 const head=el('div','','head'),ph=v.photo?el('img','','ph'):el('div',(v.name||'CV').split(' ').map(w=>w[0]).join('').slice(0,2),'ph');if(v.photo){ph.src=v.photo;ph.alt=''}
 const id=el('div','','id');id.append(el('h2',v.name),el('strong',v.job));head.append(ph,id);
 const side=el('div','','side'),main=el('div','','main');
 const add=(to,k,title,text)=>{if(!text?.trim())return;const b=el('section');b.append(el('h3',title));text.trim().split(/\n\s*\n/).forEach(x=>{const [first,...rest]=x.split('\n'),p=el('p','','e-'+k);if((k==='exp'||k==='edu'||k==='proj')&&rest.length)p.append(el('b',first),el('span','\n'+rest.join('\n')));else p.textContent=x;b.append(p)});to.append(b)};
 add(side,'contact','Contact',v.contact);
 order.forEach(k=>add(['skills','lang','cert','measures','hob'].includes(k)?side:main,k,titles[k],v[k]));
 if(v.book?.length){const g=el('div','','book');v.book.forEach(src=>{const i=el('img');i.src=src;i.alt='';g.append(i)});main.append(g)}
 const body=el('div','','body');body.append(side,main);s.append(head,body);
}
const fit=()=>{const w=$('.preview').clientWidth;$('#sheet').style.zoom=Math.min(1,w/794)};
function render(){
 draw($('#sheet'),d,all('.sec').map(e=>e.dataset.s),d.layout,d.color);fit();
 d.order=all('.sec').map(e=>e.dataset.s);
 try{localStorage.setItem(KEY,JSON.stringify(d))}catch{}
}
const order=['summary','exp','edu','skills','lang','hob'];
LAYOUTS.forEach(([layout,cat,name])=>COLORS.forEach((color,i)=>{
 const b=el('button','','card');b.dataset.cat=cat;b.setAttribute('aria-label',name+' '+(i+1));
 const mini=el('div','','mini'),s=el('article');draw(s,cat==='model'?{...SAMPLE,job:L('Mannequin','Fashion model'),measures:L('Taille 178 cm\nPointure 40','Height 178 cm\nShoe 40')}:SAMPLE,cat==='model'?[...order,'measures']:order,layout,color);
 mini.append(s);b.append(mini,el('span',name+' '+(i+1)));b.dataset.i=i;
 b.onclick=()=>{d.layout=layout;d.color=color;$('[data-k=color]').value=color;render();$('#editor').scrollIntoView({behavior:'smooth'})};
 $('#gallery').append(b)}));
function filter(c){all('.card').forEach(b=>b.hidden=c==='all'?b.dataset.i>1:b.dataset.cat!==c);all('#filters button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===c))}
Object.entries(CATS).forEach(([c,n])=>{const b=el('button',n);b.dataset.c=c;b.onclick=()=>filter(c);$('#filters').append(b)});
const more=el('button',L('Voir les 100 modèles','See all 100 templates'),'more');more.onclick=()=>{all('.card').forEach(b=>b.hidden=false);all('#filters button').forEach(b=>b.setAttribute('aria-pressed',false))};$('#models').append(more);
filter('all');
all('[data-up]').forEach(b=>b.onclick=()=>{const c=b.parentElement;if(c.previousElementSibling)box.insertBefore(c,c.previousElementSibling);render()});
const read=(f,w,h)=>new Promise(res=>{const img=new Image();img.onload=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;const r=Math.max(w/img.width,h/img.height);c.getContext('2d').drawImage(img,(w-img.width*r)/2,(h-img.height*r)/2,img.width*r,img.height*r);URL.revokeObjectURL(img.src);res(c.toDataURL('image/jpeg',.85))};img.src=URL.createObjectURL(f)});
$('#photo').onchange=async e=>{if(e.target.files[0]){d.photo=await read(e.target.files[0],500,500);render()}};
$('#book').onchange=async e=>{d.book=await Promise.all([...e.target.files].slice(0,3).map(f=>read(f,400,560)));render()};
$('#pdf').onclick=async()=>{const f=$('#format').value;
 if(f==='a4'||f==='letter'){const s=el('style',`@page{size:${f==='a4'?'A4':'letter'};margin:0}@media print{#sheet{width:${f==='a4'?794:816}px!important;min-height:${f==='a4'?1122:1055}px!important}}`);document.head.append(s);print();setTimeout(()=>s.remove(),1000);return}
 if(!window.html2canvas){alert(L('Export image indisponible, choisissez PDF.','Image export unavailable, choose PDF.'));return}
 const c=$('#sheet').cloneNode(true);c.style.cssText+=';zoom:1;position:fixed;left:-9999px;top:0';document.body.append(c);
 try{const canvas=await html2canvas(c,{scale:2});const a=el('a');a.download='cv.'+(f==='jpeg'?'jpg':'png');a.href=canvas.toDataURL('image/'+f,.92);a.click()}finally{c.remove()}};
$('#clear').onclick=()=>{if(confirm('OK ?')){try{localStorage.removeItem(KEY)}catch{}location.reload()}};
addEventListener('resize',fit);
render();
