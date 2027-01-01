(() => {
 const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
 const get=k=>{try{return localStorage.getItem('shiguang2000.'+k)}catch{return null}};
 const save=(k,v)=>{try{localStorage.setItem('shiguang2000.'+k,v)}catch{}};
 const root=document.documentElement;
 let bg=get('bg')||'paper',face=get('face')||'song',sz=+get('sz')||(matchMedia('(max-width:680px)').matches?19:20),lh=get('lh')||'1.95';
 const apply=()=>{
  root.dataset.theme=bg;root.dataset.face=face;root.style.setProperty('--sz',(sz/16)+'rem');root.style.setProperty('--lh',lh);
  if(!$('#size'))return;
  $('#size').textContent=sz;$('#small').disabled=sz<=16;$('#large').disabled=sz>=32;
  const values={bg,face,lh};
  for(const key in values)all('[data-'+key+']').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[key]===values[key])));
  const meta=$('meta[name=theme-color]');if(meta)meta.content=getComputedStyle(root).getPropertyValue('--paper').trim()
 };
 apply();
 addEventListener('DOMContentLoaded',()=>{
  apply();
  let timer;
  const num=Number(document.body.dataset.chapter);
  const notify=s=>{$('#notice').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('#notice').textContent='',1900)};
  const share=async()=>{
   const link=location.origin+'/shiguang-2000'+(num?'/'+num+'/':'/');
   try{await navigator.clipboard.writeText(link);notify(num?'已复制本章链接':'已复制全书链接')}
   catch{
    const fld=$('#address');fld.value=link;$('#copybox').showModal();fld.select();
    try{if(document.execCommand('copy')){$('#copybox').close();notify('链接已复制')}}catch{}
   }
  };
  all('.share').forEach(button=>button.addEventListener('click',share));
  all('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
  all('[data-open]').forEach(b=>b.onclick=()=>{const d=$('#'+b.dataset.open);d.showModal();const a=d.querySelector('[aria-current]');if(a)d.scrollTop=Math.max(0,a.offsetTop-(d.clientHeight-a.offsetHeight)/2)});
  all('dialog').forEach(d=>d.addEventListener('click',e=>{
    if(e.target!==d)return;
    const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()
  }));
  if(!num){
   function resume(){
    const n=+get('last');
    if(Number.isInteger(n)&&n>=1&&n<=document.querySelectorAll('.entries a').length){$('#begin').href='/shiguang-2000/'+n+'/#continue';$('#begin').textContent='继续阅读 · 第'+document.querySelector('.entries a[href="/shiguang-2000/'+n+'/"] span').textContent.slice(1,-1)+'章'}
   }
   resume();addEventListener('pageshow',resume);
   $('#order').onclick=()=>{
    const b=$('#order'),rev=b.getAttribute('aria-pressed')==='true';b.setAttribute('aria-pressed',String(!rev));
    b.lastChild.textContent=rev?'倒序':'正序';b.querySelector('svg').style.transform=rev?'':'scaleY(-1)';
    const list=$('.entries');[...list.children].reverse().forEach(a=>list.appendChild(a))
   };
   return;
  }
  const paras=all('article>p');
  const position=()=>{if(scrollY<160)return -1;let l=0,h=paras.length-1;while(l<h){let m=(l+h)>>1;if(paras[m].getBoundingClientRect().bottom<70)l=m+1;else h=m}return l};
  const keep=()=>{save('last',num);save('p'+num,position())};
  if(location.hash==='#continue'){
   const n=Number(get('p'+num));if(n>=0&&n<paras.length)paras[n].scrollIntoView();
   history.replaceState(null,'',location.pathname)
  }
  let scrollTimer;
  function progress(){
    const max=root.scrollHeight-innerHeight;
    $('#progress').style.transform='scaleX('+Math.max(0,Math.min(1,max?scrollY/max:0))+')';
    clearTimeout(scrollTimer);scrollTimer=setTimeout(keep,450)
  }
  addEventListener('scroll',progress,{passive:true});addEventListener('resize',progress);addEventListener('pagehide',keep);addEventListener('pageshow',progress);progress();
  const change=f=>{const p=position();const y=p<0?0:paras[p].getBoundingClientRect().top;f();apply();if(p>=0)scrollBy(0,paras[p].getBoundingClientRect().top-y);progress()};
  all('[data-face],[data-bg],[data-lh]').forEach(b=>b.onclick=()=>change(()=>{
    if(b.dataset.bg)save('bg',bg=b.dataset.bg);
    if(b.dataset.face)save('face',face=b.dataset.face);
    if(b.dataset.lh)save('lh',lh=b.dataset.lh)
  }));
  $('#small').onclick=()=>change(()=>save('sz',sz=Math.max(16,sz-1)));
  $('#large').onclick=()=>change(()=>save('sz',sz=Math.min(32,sz+1)));
  $('#up').onclick=()=>scrollTo(0,0);
  addEventListener('keydown',e=>{
   if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey||$('dialog[open]')||e.repeat)return;
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    const a=$(e.key==='ArrowLeft'?'a[rel=prev]':'a[rel=next]');if(a){e.preventDefault();a.click()}
   }
  })
 })
})();
