const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const KEY='cv-'+document.documentElement.lang;
let d={};try{d=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
const box=$('#sections');
(d.order||[]).forEach(k=>{const e=box.querySelector(`[data-s="${k}"]`);if(e)box.append(e)});
all('[data-k]').forEach(e=>{if(d[e.dataset.k]!=null)e.value=d[e.dataset.k];else d[e.dataset.k]=e.value;e.oninput=()=>{d[e.dataset.k]=e.value;render()}});
function el(tag,text,cls){const n=document.createElement(tag);n.textContent=text||'';if(cls)n.className=cls;return n}
function render(){
 const s=$('#sheet');s.replaceChildren();s.className=d.tpl;s.style.setProperty('--c',d.color);s.style.fontFamily=d.font;
 const head=el('div','','head');
 if(d.photo){const i=el('img');i.src=d.photo;i.alt='';head.append(i)}
 head.append(el('h2',d.name),el('strong',d.job),el('p',d.contact));s.append(head);
 all('.sec').forEach(sec=>{const k=sec.dataset.s;if(!d[k]?.trim())return;
  const b=el('section');b.append(el('h3',sec.querySelector('label').firstChild.textContent));
  d[k].trim().split(/\n\s*\n/).forEach(x=>b.append(el('p',x)));s.append(b)});
 d.order=all('.sec').map(e=>e.dataset.s);
 try{localStorage.setItem(KEY,JSON.stringify(d))}catch{}
}
all('[data-up]').forEach(b=>b.onclick=()=>{const c=b.parentElement;if(c.previousElementSibling)box.insertBefore(c,c.previousElementSibling);render()});
$('#photo').onchange=e=>{const f=e.target.files[0];if(!f)return;const img=new Image();img.onload=()=>{const c=document.createElement('canvas'),m=Math.min(img.width,img.height);c.width=c.height=300;c.getContext('2d').drawImage(img,(img.width-m)/2,(img.height-m)/2,m,m,0,0,300,300);d.photo=c.toDataURL('image/jpeg',.85);URL.revokeObjectURL(img.src);render()};img.src=URL.createObjectURL(f)};
$('#pdf').onclick=()=>print();
$('#clear').onclick=()=>{if(confirm('OK ?')){try{localStorage.removeItem(KEY)}catch{}location.reload()}};
render();
