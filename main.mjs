import {hologram,plinth,flare,motes,palette,tau,ease} from './light.mjs'
import {names,layers,notes,tree,trials,questions,journeyNotes} from './study.mjs'
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s))
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
const refLinks=refs=>refs.map(r=>'<button data-ref="'+r+'">'+icon('book')+r+'</button>').join('')
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp=t=>Math.max(0,Math.min(1,t))
const size=c=>{
 const r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.8,1460/Math.max(r.width,r.height))
 let w=Math.round(r.width*d),h=Math.round(r.height*d)
 if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 return [c.getContext('2d'),w,h,d]
}
let ctx,master,enabled=false
function tone(hz,len=.75,level=.065){
 if(!enabled)return
 let now=ctx.currentTime,o=ctx.createOscillator(),v=ctx.createGain()
 o.frequency.value=hz;o.connect(v);v.connect(master)
 v.gain.setValueAtTime(0,now);v.gain.linearRampToValueAtTime(level,now+.03);v.gain.exponentialRampToValueAtTime(.0001,now+len)
 o.start();o.stop(now+len+.01)
}
$('#sound').onclick=async()=>{
 if(!ctx){
 ctx=new AudioContext();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination)
 for(let [i,hz] of [73.42,110,146.83,220.3,293.66,369.99,440].entries()){
  const wave=ctx.createOscillator(),mod=ctx.createOscillator(),g=ctx.createGain(),a=ctx.createGain()
  wave.frequency.value=hz;g.gain.value=.032/(1+i*.36);mod.frequency.value=.043+i*.013;a.gain.value=g.gain.value*.99
  mod.connect(a);a.connect(g.gain);wave.connect(g);g.connect(master);wave.start();mod.start()
 }
 }
 await ctx.resume();enabled=!enabled;master.gain.setTargetAtTime(enabled?.85:0,ctx.currentTime,.25)
 $('#audioText').textContent=enabled?'Sound on':'Sound off'
 $('#sound').setAttribute('aria-pressed',enabled);$('#sound').setAttribute('aria-label',enabled?'Turn sound off':'Turn sound on')
 tone(587.33,2)
}
function menu(open){
 $('#bar').classList.toggle('open',open);$('#menu').setAttribute('aria-expanded',open)
}
$('#menu').onclick=()=>menu(!$('#bar').classList.contains('open'))
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
document.addEventListener('click',e=>{
 if(!e.target.closest('#menu'))menu(false)
 const b=e.target.closest('button,a')
 if(!b)return
 if(b.id!=='sound')tone(440,.48,.042)
 if(b.dataset.ref){$('#sheet').close();query.value='';filter='all';$$('[data-filter]').forEach(n=>n.setAttribute('aria-pressed',n.dataset.filter==='all'));search();showVerse(b.dataset.ref,true)}
 if(b.classList.contains('close'))b.closest('dialog').close()
})
const movie=$('#movie'),film=$('#film'),scrub=$('#scrub'),journey=$('#journey')
$$('[data-film]').forEach(b=>b.onclick=()=>{
 film.showModal();movie.currentTime=0;movie.play().catch(()=>{})
})
film.addEventListener('close',()=>movie.pause())
$$('[data-time]').forEach(b=>b.onclick=()=>{movie.currentTime=+b.dataset.time;movie.play().catch(()=>{})})
let beat=-1
movie.ontimeupdate=()=>{
 const id=Math.min(2,Math.floor(movie.currentTime/6))
 if(id===beat)return
 beat=id;$$('[data-time]').forEach((b,i)=>b.classList.toggle('active',i===id))
 tone([220,293.66,440][id],2)
}
const nav=$$('nav a'),anchors=nav.map(a=>$(a.hash))
const scenes=[['Genesis 2:7','The breath of life'],['1 Thessalonians 5:23','Three distinct parts'],['Psalms 1:3','A tree by the water']]
let seekTo=0,lastScene=-1,ready=false
function seek(){
 if(scrub.readyState>=1&&!scrub.seeking&&Math.abs(scrub.currentTime-seekTo)>.045)scrub.currentTime=seekTo
}
scrub.onseeked=seek;scrub.onloadedmetadata=seek
let mouseX=0,mouseY=0
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mouseX=e.clientX/innerWidth-.5;mouseY=e.clientY/innerHeight-.5}})
function layout(){
 $('#bar').classList.toggle('scrolled',scrollY>45)
 let current=0
 anchors.forEach((s,i)=>{if(s.getBoundingClientRect().top<=innerHeight*.43)current=i})
 nav.forEach((a,i)=>{if(i===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
 let r=journey.getBoundingClientRect()
 if(r.top<innerHeight*1.35&&!ready){ready=true;scrub.preload='auto'}
 if(!reduced&&r.top<innerHeight&&r.bottom>0){
  let progress=clamp(-r.top/(r.height-$('.screen').clientHeight))
  seekTo=progress*16.95;seek()
  $('.track i').style.width=progress*100+'%'
  let id=Math.floor(seekTo/6)
  if(id!==lastScene){
   lastScene=id;$('#sceneRef').textContent=scenes[id][0];$('#sceneTitle').textContent=scenes[id][1]
   scrub.classList.toggle('wide',id===0)
  }
 }
}
if(reduced){scrub.controls=true;$('.scene').hidden=true}
addEventListener('scroll',layout,{passive:true});addEventListener('resize',layout);layout()
let draw
const idx={body:0,soul:1,spirit:2,flesh:3,ground:5,holy:4}
let chapter=-1,chapterTime=0,verseRot=0,verseSwipe=null;let selected='all',split=true,spread=1,angle=0,velocity=0,swipe=null,rotation=null,highlight=[],focusTag=''
const figure=$('#figure')
const human=['body','soul','spirit']
function modelMode(){
 $('#split').innerHTML=icon('layers')+(split?'Unite layers':'Separate layers')
 $('#split').setAttribute('aria-pressed',split)
 $('#labels').innerHTML=(split?human:[selected==='all'?'all':selected]).map(k=>'<button data-layer="'+k+'" style="color:'+(k==='all'?'#f4dfb2':palette[idx[k]])+'">'+(k==='all'?'Living soul':k)+'</button>').join('')
}
function layer(k){
 chapter=-1;pathway()
 selected=k
 const [title,desc,deep,...refs]=layers[k]
 $('#partTitle').textContent=title;$('#partCopy').textContent=desc;$('#partDeep').textContent=deep;$('#partRefs').innerHTML=refLinks(refs)
 $$('[data-part]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.part===k))
 split=k!=='flesh';modelMode()
 if(k!=='all')tone([293.66,369.99,440,146.83][idx[k]])
}
$$('[data-part]').forEach(b=>b.onclick=()=>layer(b.dataset.part))
$('#labels').onclick=e=>{let k=e.target.dataset.layer;if(k)layer(k===selected?'all':k)}
$('#split').onclick=()=>{if(chapter>=0)return layer(selected);if(!split&&selected==='flesh')return layer('all');split=!split;modelMode()}
$('#spin').onclick=()=>{velocity=0;rotation={from:angle,start:performance.now()}}
figure.onpointerdown=e=>{
 if(!e.isPrimary)return
 rotation=null;velocity=0;swipe={x:e.clientX,first:e.clientX,t:performance.now()}
 figure.setPointerCapture(e.pointerId)
}
figure.onpointermove=e=>{
 if(!swipe||!e.isPrimary)return
 let dx=e.clientX-swipe.x,now=performance.now(),delta=dx*6.28/figure.clientWidth
 angle+=delta;velocity=delta/Math.max(8,now-swipe.t);swipe.x=e.clientX;swipe.t=now
}
figure.onpointerup=e=>{
 if(!swipe)return
 if(Math.abs(e.clientX-swipe.first)<6){
  if(split){let pct=(e.clientX-figure.getBoundingClientRect().left)/figure.clientWidth,k=human[pct<.34?0:pct<.66?1:2];layer(selected===k?'all':k)}
  else $('#split').click()
 }else if(performance.now()-swipe.t>75)velocity=0
 swipe=null
}
figure.onpointercancel=()=>{swipe=null;velocity=0}
figure.onkeydown=e=>{
 if(['ArrowLeft','ArrowRight'].includes(e.key)){rotation=null;velocity=0;angle+=e.key==='ArrowLeft'?-.3:.3;e.preventDefault()}
 if(e.key==='Enter'||e.key===' '){e.preventDefault();$('#split').click()}
}
layer('all')

function renderModel(t,dt,now){
 let [c,w,h,d]=size(figure)
 c.clearRect(0,0,w,h);motes(c,w,h,t,145)
 if(!draw)return
 spread+=(Number(split)-spread)*(reduced?1:Math.min(dt/135,1))
 if(Math.abs(spread-Number(split))<.003)spread=Number(split)
 if(rotation){
  let p=clamp((now-rotation.start)/2450);angle=rotation.from+ease(p)*tau
  if(p===1)rotation=null
 }else if(!swipe){angle+=velocity*dt;velocity*=Math.exp(-dt/210)}
 let s=Math.min(h*.766,w/(.76+spread*1.09)),cy=h*.452
 let labels=$$('#labels button')
 let ty=(cy+s*.584)/d
 if(spread<.001){
  let id=selected==='all'?1:idx[selected]
  plinth(c,w/2,cy+s*.526,s,t,palette[id])
  if(selected==='all'){
   draw(c,w/2,cy,s*1.027,angle,0,t,.68)
   draw(c,w/2,cy,s*.98,angle,2,t,.38)
  }
  const shift=reduced?1:ease((now-chapterTime)/1350)
  draw(c,w/2,cy,s,angle,id,t,.95,chapter<0?0:.59*(1-shift))
  if(chapter>=0){
    c.save();c.globalCompositeOperation='lighter'
    const flame=chapter===3?.425:.225
    flare(c,w/2,cy-s*flame,s*(.18+.04*Math.sin(t*4)),chapter===0?'#62c6ff':'#ffce87',.8)
    for(let i=0;i<32;i++){
     let u=(t*.46+i/32)%1
     flare(c,w/2+Math.cos(i*5+u*5)*s*u*.13,cy-s*(flame+u*.16),s*.013,palette[id],1-u)
    }
    c.restore()
  }
 }else{
  for(let i=0;i<3;i++){
   let x=w*.5+(i-1)*Math.min(w*.32,s*.65)*spread,active=selected==='all'||i===idx[selected]
   let col=palette[i],a=active?1:.27,scale=active?1:.94
   plinth(c,x,cy+s*.526,s*scale,t,col,a)
   draw(c,x,cy+Math.sin(t*1.2+i)*s*.007,s*scale,angle+(1-i)*spread*.17,i,t,a*(.54+.46*spread),.26*Math.sin(spread*Math.PI))
   if(split)labels[i].style.left=x/d+'px'
  }
 }
 if(!split)labels[0].style.left='50%'
 labels.forEach(b=>b.style.top=Math.min(ty,h/d-29)+'px')
}
const mapped=$('#verseModel')
mapped.onpointerdown=e=>{verseSwipe=e.clientX;mapped.setPointerCapture(e.pointerId)}
mapped.onpointermove=e=>{if(verseSwipe===null)return;verseRot+=(e.clientX-verseSwipe)*tau/mapped.clientWidth;verseSwipe=e.clientX}
mapped.onpointerup=mapped.onpointercancel=()=>verseSwipe=null
mapped.onkeydown=e=>{
 if(['ArrowLeft','ArrowRight'].includes(e.key)){verseRot+=e.key==='ArrowLeft'?-.3:.3;e.preventDefault()}
}
function pathway(){
 let el=$('#pathway')
 if(chapter<0){
  el.innerHTML='<button id="born">'+icon('spark')+'Trace the new birth</button>'
  $('#born').onclick=()=>openStage(0)
  return
 }
 el.innerHTML='<button id="leave">End study</button><small>'+(chapter+1)+' / 4</small><button id="forward">'+(chapter===3?'Return to the three':'Continue')+'</button>'
 $('#leave').onclick=()=>layer('all')
 $('#forward').onclick=()=>chapter===3?layer('all'):openStage(chapter+1)
}
function openStage(i){
 const [k,title,first,second,...refs]=journeyNotes[i]
 chapter=i;chapterTime=performance.now();selected=k;split=false;angle=0;rotation=null;velocity=0
 $('#partTitle').textContent=title;$('#partCopy').textContent=first;$('#partDeep').textContent=second;$('#partRefs').innerHTML=refLinks(refs)
 $$('[data-part]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.part===k))
 tone([220,293.66,369.99,440][i],1.7)
 modelMode();pathway()
 if(innerWidth<=900)$('#anatomy').scrollIntoView()
}
function renderVerse(t){
 let [c,w,h]=size($('#verseModel'))
 c.clearRect(0,0,w,h)
 if(!draw)return
 let tags=focusTag?[focusTag]:highlight
 let s=Math.min(h*.78,w*1.5),x=w/2,y=h*.44,a=verseRot+.36*Math.sin(t*.6)
 plinth(c,x,y+s*.53,s,t,'#c29d6d')
 draw(c,x,y,s,a,2,t,tags.length?.14:.43)
 let unique=[...new Set(tags.map(k=>idx[k]))]
 for(let i of unique){
  c.save()
  if(unique.length>1){
   let band=[2,1,0,2,0,1][i],top=unique.length===2?(band===Math.min(...unique.map(x=>[2,1,0,2,0,1][x]))?0:.41):[0,.21,.43][band]
   let end=unique.length===2?(top===0?.41:1):[.21,.43,1][band]
   c.beginPath();c.rect(0,y-s*.5+top*s-2,w,s*(end-top)+4);c.clip()
  }
  draw(c,x,y,s,a,i,t,.88);c.restore()
 }
}
const visible=new Set()
const vis=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?visible.add(e.target.id):visible.delete(e.target.id)))
for(const el of [$('#home'),figure,$('#verseModel')])vis.observe(el)
let last=-100,x=0,y=0
function animate(now){
 requestAnimationFrame(animate)
 if(document.hidden||now-last<(visible.has('figure')?30:40))return
 let dt=Math.min(60,now-last),t=reduced?0:now/1000;last=now
 if(visible.has('home')){
 let [c,w,h]=size($('#dust'));c.clearRect(0,0,w,h);motes(c,w,h,t,115,'#ffd28c',.48)
 if(!reduced){
  x+=(-mouseX*11-x)*.075;y+=(-mouseY*9-y)*.075
  $('.painting img').style.transform='translate3d('+x+'px,'+(y+Math.min(scrollY,innerHeight)*.075)+'px,0) scale('+(1.026+.009*Math.sin(t*.42))+')'
 }
 }
 if(visible.has('figure'))renderModel(t,dt,now)
 if(visible.has('verseModel'))renderVerse(t)
}
fetch('art/form.bin').then(r=>r.arrayBuffer()).then(buf=>{
 draw=hologram(buf,(w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c})
}).catch(()=>{$('.model').innerHTML='<img src="art/three.jpg" alt="The three layers" style="width:100%;margin:auto">';vis.unobserve(figure);visible.delete('figure')})
requestAnimationFrame(animate)
let round=0
function scenario(answer){
 let [q,a,b,first,second,ref]=trials[round],answered=answer!==undefined
 $('#situation').innerHTML='<p>'+(answered?(answer?second:first):q)+'</p>'
 $('#choices').innerHTML=answered?refLinks([ref])+'<button id="another">Next situation</button>':'<button>'+a+'</button><button>'+b+'</button>'
 $('#choice img').style.filter=answered?(answer?'brightness(1.3) saturate(1.14)':'saturate(.55) sepia(.6) brightness(.66)'):''
 if(answered)$('#another').onclick=()=>{round=(round+1)%trials.length;scenario()}
 else $$('#choices button').forEach((b,i)=>b.onclick=()=>scenario(i))
}
scenario()

let selectedBible=await (await fetch('selected.json')).json(),bible=selectedBible,refs=Object.keys(bible),currentRef='Genesis 2:7',filter='all'
const list=$('#verseList'),query=$('#query')
function hitWords(r){
 if(notes[r])return notes[r][1]
 const text=bible[r],tags={}
 const words={body:/\b(?:body|bodies)\b/gi,soul:/\bsouls?\b/gi,spirit:/\b(?:my|your|our|man's|his|her) spirit\b/g,holy:/\b(?:Holy Spirit|Holy Ghost|Spirit of God|Spirit of the Lord)\b/g}
 for(let k in words){
  let m=text.match(words[k]);if(m)tags[k]=[...new Set(m)].join('|')
 }
 return tags
}
function colorText(r){
 const raw=bible[r],keys=hitWords(r)
 let parts=[]
 for(const k in keys)for(let phrase of keys[k].split('|')){
  for(let m of raw.matchAll(new RegExp('\\b'+phrase+'\\b','g')))parts.push([m.index,m.index+phrase.length,k])
 }
 if(!notes[r]){
  for(let m of raw.matchAll(/\b(?:[Ff]lesh|[Ss]pirits?)\b/g))parts.push([m.index,m.index+m[0].length,'word'])
 }
 parts.sort((a,b)=>a[0]-b[0]||b[1]-a[1])
 let s='',end=0
 for(let [i,j,k] of parts){
  if(i<end)continue
  s+=raw.slice(end,i)+'<mark style="--tint:var(--'+k+',#f2e7ca)" data-tag="'+k+'">'+raw.slice(i,j)+'</mark>';end=j
 }
 return s+raw.slice(end)
}
function updateMap(){
 let tags=focusTag?[focusTag]:highlight
 $('#mapNames').innerHTML=tags.map(k=>'<span style="--tint:var(--'+k+')">'+names[k]+'</span>').join('')
 $$('#key button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tag===focusTag))
 $$('#verse mark').forEach(m=>m.style.opacity=!focusTag||m.dataset.tag===focusTag?'1':'.38')
}
function toggleTag(k){
 if(!k||k==='word')return
 focusTag=focusTag===k?'':k
 updateMap()
}
$('#verse').onclick=e=>toggleTag(e.target.dataset.tag)
function showVerse(r,scroll=false){
 if(!bible[r])return
 currentRef=r;focusTag=''
 const study=notes[r],keys=hitWords(r);highlight=Object.keys(keys)
 $('#reference').textContent=r
 $('#verse').innerHTML='“'+colorText(r)+'”'
 $('#key').innerHTML=highlight.map(k=>'<button data-tag="'+k+'" style="--tint:var(--'+k+')">'+names[k]+'</button>').join('')
 $$('#key button').forEach(b=>b.onclick=()=>toggleTag(b.dataset.tag))
 let note=study?study[0]:highlight.length?'The colours mark words in the text. Read the surrounding verses to decide how the writer uses them.':'This verse has no assigned layer. Read the surrounding verses to see the thought in context.'
 if(!study&&/\bflesh\b/i.test(bible[r]))note='“Flesh” can describe physical life, kinship or sinful desire. The word is marked without assigning a meaning. Compare John 1:14 with Galatians 5:17.'
 if(!study&&/\bspirit\b/i.test(bible[r])&&!keys.spirit&&!keys.holy)note+=' The word “spirit” can have more than one referent.'
 $('#note').innerHTML='<small>'+(study?'Study note':'Word guide')+'</small>'+note
 updateMap()
 $$('#verseList button').forEach(b=>b.classList.toggle('selected',b.dataset.verse===r))
 $('#prev').disabled=r===refs[0];$('#next').disabled=r===refs.at(-1)
 if(scroll){
  const el=innerWidth<=900?$('#passage'):$('#scripture')
  window.scrollTo({top:window.scrollY+el.getBoundingClientRect().top-(el.id==='passage'?94:0),behavior:reduced?'instant':'smooth'})
 }
}
function step(n){showVerse(refs[refs.indexOf(currentRef)+n],innerWidth<=900)}
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1)
function normal(s){return s.toLowerCase().replace(/^psalm /,'psalms ').replace(/[^a-z0-9:]/g,'')}
let catalog=[],results=[],shown=0
function more(){
 const f=document.createDocumentFragment()
 results.slice(shown,shown+36).forEach(r=>{
 let b=document.createElement('button');b.dataset.verse=r;b.textContent=r
 if(r===currentRef)b.className='selected'
 let summary=document.createElement('span');summary.textContent=bible[r].slice(0,95);b.append(summary);f.append(b)
 })
 shown+=36;list.append(f)
}
function search(){
 let q=normal(query.value)
 results=q?catalog.filter(row=>row[1].includes(q)||row[2].includes(q)).sort((a,b)=>Number(b[1]===q)-Number(a[1]===q)).map(row=>row[0]):Object.keys(notes)
 if(filter!=='all')results=results.filter(r=>{
  let tags=hitWords(r)
  return tags[filter]||(filter==='spirit'&&tags.holy)
 })
 list.replaceChildren();list.scrollLeft=0;list.scrollTop=0;shown=0
 $('#count').textContent=results.length+' '+(q?'search results':'guided passages')
 more()
 if(!results.length)list.textContent='Try a different word or layer.'
}
function indexBible(){catalog=refs.map(r=>[r,normal(r),normal(bible[r])]);search()}
list.onscroll=()=>{
 if(shown<results.length&&(innerWidth<=900?list.scrollLeft+list.clientWidth>list.scrollWidth-240:list.scrollTop+list.clientHeight>list.scrollHeight-200))more()
}
list.onclick=e=>{let b=e.target.closest('button');if(b)showVerse(b.dataset.verse,innerWidth<=900)}
query.oninput=search
query.onkeydown=e=>{if(e.key==='Enter'&&results.length){query.blur();showVerse(results[0],innerWidth<=900)}}
$$('[data-filter]').forEach(b=>b.onclick=()=>{
 filter=b.dataset.filter
 $$('[data-filter]').forEach(n=>n.setAttribute('aria-pressed',b===n))
 search()
 if(results.length)showVerse(results[0])
})
indexBible();showVerse(currentRef)
async function loadKJV(){
 try{
  const packed=await fetch('kjv.bin')
  const stream=packed.body.pipeThrough(new DecompressionStream('gzip'))
  const full=await new Response(stream).json()
  bible=full;refs=Object.keys(full);indexBible();showVerse(currentRef)
 }catch{
  query.placeholder='Search guided passages'
  $('#prev').hidden=$('#next').hidden=true
  $('#count').insertAdjacentHTML('beforebegin','<p>Full Bible unavailable. Showing guided passages.</p>')
 }
}
loadKJV()
let found=new Set()
try{found=new Set(JSON.parse(localStorage.unveiledTree||'[]'))}catch{}
const seedBtns=$('#seeds')
seedBtns.innerHTML=tree.map(([name,x,y],i)=>'<button data-seed="'+i+'" style="left:'+x+'%;top:'+y+'%">'+name+'</button>').join('')
function treeState(id=-1){
 if(id>=0){found.add(id);try{localStorage.unveiledTree=JSON.stringify([...found])}catch{}}
 $('#progress').textContent=found.size+' of 6 discovered'
 $$('[data-seed]').forEach((b,i)=>{b.setAttribute('aria-pressed',id===i);b.classList.toggle('found',found.has(i))})
 let [,,,title,text,...links]=tree[id]||[0,0,0,'What makes a tree fruitful?','Touch a point on the tree to trace the journey from hearing the word to bearing fruit.','Psalms 1:3']
 $('#treeCopy').innerHTML='<h3>'+title+'</h3><p>'+text+'</p>'
 $('#treeLinks').innerHTML=refLinks(links)+(found.size===6?'<button id="finish">Complete the study</button>':'')
 if($('#finish'))$('#finish').onclick=()=>sheet('<small>Six discoveries</small><h3>Abide in me</h3><blockquote>“'+bible['John 15:5']+'”</blockquote><p>John 15:5 · KJV</p><p>Think of one place where patience has been hard to practise. Which word will you hold on to there? What could that look like in your next conversation?</p><button id="restart" class="gold">Explore again</button>')
}
seedBtns.onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 const i=+b.dataset.seed;treeState(i)
 tone([293.66,329.63,369.99,440,493.88,587.33][i],1.6)
 $('.canopy img').style.filter='brightness('+(1+.037*found.size)+')'
}
treeState()
function sheet(html){
 $('#content').innerHTML=html
 const dialog=$('#sheet')
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
let score=0
function question(i=0){
 if(i===0)score=0
 if(i===questions.length){
  sheet('<small>Study complete</small><h3>'+score+' of '+i+' correct</h3><p>Keep asking who is speaking, what the word means in this sentence, and how the next verse develops the thought.</p><button class="gold" id="again">Try again</button>')
  return
 }
 const [r,q,opts,right]=questions[i]
 sheet('<small>Question '+(i+1)+' of '+questions.length+'</small><h3>'+r+'</h3><blockquote>“'+bible[r]+'”</blockquote><p>'+q+'</p><div class="answers">'+opts.map(o=>'<button>'+o+'</button>').join('')+'</div><div id="feedback" aria-live="polite"></div>')
 $$('#content .answers button').forEach((b,n)=>b.onclick=()=>{
  if(n===right){score++;tone(587.33,.85)}else b.classList.add('wrong')
  $$('#content .answers button').forEach((b,j)=>{b.disabled=true;if(j===right)b.classList.add('right')})
  $('#feedback').innerHTML='<small>'+(n===right?'Correct':'Look again')+'</small><p>'+notes[r][0]+'</p><button class="gold" id="advance">'+(i===questions.length-1?'View result':'Next question')+'</button>'
  $('#advance').onclick=()=>question(i+1);$('#advance').focus()
 })
}
$('#quizOpen').onclick=()=>question()
$('#content').addEventListener('click',e=>{
 if(e.target.id==='restart'){found.clear();treeState();$('#sheet').close();$('.canopy img').style.filter=''}
 if(e.target.id==='again')question()
})
$('#about').onclick=()=>sheet('<small>Unveiled 2</small><h3>About this study</h3><p>Unveiled reads body, soul and spirit as distinct in one living person. The study notes present this Christian reading. The quotations are from the King James Version. The colours and positions on the figure are illustrations.</p><p>Guided passages include interpretations. Other search results mark words for further reading. An unmarked verse has no assigned layer. Use the surrounding verses for context.</p><p>The tree remembers your discoveries on this device. Sound is optional.</p><div class="refs">'+refLinks(['2 Corinthians 3:18','1 Thessalonians 5:23'])+'</div>')


