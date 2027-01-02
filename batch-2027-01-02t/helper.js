window.PH={sl:ms=>new Promise(r=>setTimeout(r,ms)),vis:e=>e.getClientRects().length>0,
all(t,pre){return [...document.querySelectorAll('button,p,li,div,a,span')].filter(e=>!e.children.length&&PH.vis(e)&&(pre?e.textContent.trim().startsWith(t):e.textContent.trim()===t))},
leaf(t,pre){const a=PH.all(t,pre);if(!a.length)throw new Error('no '+t);a[a.length-1].click()},
dd(t){const a=[...document.querySelectorAll('.dropdown__selector')].filter(e=>PH.vis(e)&&e.textContent.includes(t));if(!a.length)throw new Error('no dd '+t);a[a.length-1].click()},
set(el,v){el.focus();const p=el.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(p,'value').set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));el.blur()},
async until(f,ms,n){const t=Date.now();while(Date.now()-t<ms){const r=f();if(r)return r;await PH.sl(250)}throw new Error('timeout '+n)}};
window.MV={get B(){return localStorage.getItem('MVbase')},st:'idle',
sizeBtn(z){return [...document.querySelectorAll('button.multi-size-selector__button,.dropdown__menu button')].filter(b=>PH.vis(b)&&(b.textContent.replace(/\s+/g,' ').trim()===z||b.textContent.replace(/\s+/g,'').startsWith(z+'(')))[0]},
async fill(x){const v=q=>document.querySelector(q);
const inp=await PH.until(()=>v('#img-file-input'),15000,'form');const dt=new DataTransfer();
for(let i=1;i<=x.n;i++){const r=await fetch(MV.B+x.id+'/0'+i+'.jpg',{cache:'reload'});if(!r.ok)throw new Error('photo '+r.status);dt.items.add(new File([await r.blob()],'0'+i+'.jpg',{type:'image/jpeg'}))}
inp.files=dt.files;inp.dispatchEvent(new Event('change',{bubbles:true}));await PH.until(()=>PH.all('Apply').length,20000,'apply');await PH.sl(1500);PH.leaf('Apply');await PH.sl(2000);
PH.set(v('[data-vv-name=title]'),x.title);PH.set(v('textarea'),x.description);
PH.dd('Select Category');await PH.sl(800);PH.leaf(x.dept);await PH.sl(1000);PH.leaf(x.cat);await PH.sl(1200);PH.leaf(x.sub);await PH.sl(700);document.body.click();await PH.sl(500);
if(x.size&&[...document.querySelectorAll('.dropdown__selector')].some(e=>PH.vis(e)&&e.textContent.includes('Select Size'))){PH.dd('Select Size');await PH.sl(1000);let b=MV.sizeBtn(x.size);
if(!b&&x.size==='One Size')b=MV.sizeBtn('OS');for(const g of ['Plus','Big & Tall','Juniors'])if(!b&&PH.all(g).length){PH.leaf(g);await PH.sl(600);b=MV.sizeBtn(x.size)}
if(b)b.click();else{PH.leaf('Custom');await PH.sl(700);PH.set(v('[data-vv-name=customSize]'),x.size);await PH.sl(600);PH.leaf('Save');await PH.sl(600)}
await PH.sl(400);try{PH.leaf('Done')}catch(e){}await PH.sl(500)}
PH.dd('Select Condition');await PH.sl(800);PH.leaf({'Like new':'Like New','New with tags':'New With Tags'}[x.condition]||x.condition,true);await PH.sl(700);
if(x.brand){PH.set([...document.querySelectorAll('input')].find(i=>(i.placeholder||'').startsWith('Enter the Brand')),x.brand);await PH.sl(900)}
PH.dd('Select up to 2 colors');await PH.sl(700);for(const c of [x.color,x.color2])if(c){PH.leaf(c);await PH.sl(400)}try{PH.leaf('Done')}catch(e){}await PH.sl(500);
PH.set(v('[data-vv-name=sku]'),x.id);
const vi=p=>[...document.querySelectorAll('input')].filter(i=>PH.vis(i)&&i.placeholder===p).pop();
const e=[...document.querySelectorAll('[data-vv-name=listingPrice]')].find(PH.vis);e.scrollIntoView({block:'center'});e.focus();e.click();await PH.until(()=>vi('Optional'),10000,'price popup');await PH.sl(3000);PH.set(vi('Required'),String(x.price));await PH.sl(2500);
MV.avg=(document.body.innerText.match(/Avg: .[0-9]+/)||[''])[0];const av=+(MV.avg.match(/[0-9]+/)||[0])[0];MV.price=x.price;if(av&&x.price>av*1.25){MV.price=Math.max(10,Math.round(av*1.25));const q=[...document.querySelectorAll('input')].filter(i=>PH.vis(i)&&i.value.replace(/[^0-9]/g,'')===String(x.price)).pop();if(!q)throw new Error('no price box');PH.set(q,String(MV.price));await PH.sl(1200)}PH.set(vi('Optional'),String(x.orig));await PH.sl(1500);PH.dd('Optional');await PH.sl(900);PH.leaf('No Discount');await PH.sl(900);PH.leaf('Done');await PH.sl(1500);
const t=v('[data-vv-name=style-tag-input]');t.scrollIntoView({block:'center'});t.focus()},
snap(x){const v=q=>document.querySelector(q);const d=[...document.querySelectorAll('.dropdown__selector')].filter(PH.vis).map(e=>e.innerText.replace(/\s+/g,' ').trim()).filter(Boolean);return {id:x.id,t:v('[data-vv-name=title]').value===x.title,d:v('textarea').value===x.description,dd:d.join(' / '),b:([...document.querySelectorAll('input')].find(i=>(i.placeholder||'').startsWith('Enter the Brand'))||{}).value,p:v('[data-vv-name=listingPrice]').value,sku:v('[data-vv-name=sku]').value===x.id,avg:MV.avg,was:x.price,want:MV.price}},
X:()=>JSON.parse(localStorage.getItem('MVitems')),
go(id){const x=MV.X().find(i=>i.id===id);MV.x=x;MV.st='filling';MV.fill(x).then(()=>{MV.st='filled'},e=>{MV.st='ERR '+e.message});return 1},
async save(){if(MV.st!=='filled')return [MV.x.id,MV.st];const s=MV.snap(MV.x);if(/Select (Cond|Cat)/.test(s.dd)||!s.dd.includes('No Discount')||!s.t||!s.d||+String(s.p).replace(/[^0-9]/g,'')!==MV.price)return ['BAD',s];
const c=[...document.querySelectorAll('a,button')].filter(b=>PH.vis(b)&&b.textContent.trim()==='Cancel').pop();c.click();await PH.until(()=>PH.all('Save Draft').length,8000,'save dlg');await PH.sl(600);PH.leaf('Save Draft');try{await PH.until(()=>document.body.innerText.includes('To access drafts')||location.pathname!=='/create-listing',15000,'saved');s.saved=1}catch(e){s.saved=e.message}
const R=JSON.parse(localStorage.getItem('MVres')||'{}');R[MV.x.id]=s;localStorage.setItem('MVres',JSON.stringify(R));return s}};

// RD waits for the form to be filled. SV saves the draft and opens the next blank form.
window.RD=async()=>{await PH.until(()=>MV.st!=='filling',28000,'fill');if(MV.st!=='filled')throw new Error(MV.st);return MV.x.id};
window.SV=async()=>{await PH.sl(700);const r=await MV.save();if(r.saved!==1)throw new Error(JSON.stringify(r));setTimeout(()=>location.assign('/create-listing'),300);return [r.dd.slice(0,75),r.b,r.avg,r.was,r.want].join(' | ')};
// CK checks a reopened draft against what was meant to be saved. Run it on /edit-listing/DRAFT_ID.
window.CK=async()=>{const q=s=>document.querySelector(s);await PH.until(()=>q('[data-vv-name=title]')&&q('[data-vv-name=title]').value&&q('[data-vv-name=sku]').value,10000,'draft');await PH.sl(1200);
const id=q('[data-vv-name=sku]').value,x=MV.X().find(i=>i.id===id),r=JSON.parse(localStorage.getItem('MVres'))[id];
const dd=[...document.querySelectorAll('.dropdown__selector')].filter(PH.vis).map(e=>e.innerText.replace(/\s+/g,' ').trim()).filter(Boolean).join(' / ');
return {id,title:q('[data-vv-name=title]').value===x.title,description:q('textarea').value===x.description,price:+q('[data-vv-name=listingPrice]').value.replace(/[^0-9]/g,'')===r.want,buyerPaysShipping:dd.includes('No Discount'),fields:dd.slice(0,90)}};
