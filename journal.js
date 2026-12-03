import {photos, trips, teams, sports, family, journal, films} from './journal-data.js';
const el = (tag, text, cls) => Object.assign(document.createElement(tag), {textContent:text || '', className:cls || ''});
const button = (text, action) => { const b=el('button',text); b.type='button'; b.onclick=action; return b; };
const url = (id,size) => 'assets/journal/'+id+'-'+size+'.webp';
const viewer=document.querySelector('#viewer');
const [close,prev,next]=viewer.querySelectorAll('button');
let sequence=[], current=0, opener;
function show(index) {
  current=(index+sequence.length)%sequence.length;
  const key=sequence[current], img=viewer.querySelector('img');
  img.src=url(key,1200); img.alt=photos[key];
  viewer.querySelector('p').textContent=(current+1)+' / '+sequence.length;
  prev.disabled=next.disabled=sequence.length<2;
}
function gallery(keys,cls='') {
  const grid=el('div','', 'photo-grid '+cls);
  keys.forEach((key,i)=>{
    const photo=button('',()=>{opener=photo;sequence=keys;show(i);viewer.showModal();});
    const img=el('img'); img.src=url(key,480);img.srcset=url(key,480)+' 480w, '+url(key,1200)+' 1200w';img.sizes='(max-width: 660px) 85vw, 440px';img.loading='lazy';img.alt=photos[key];
    photo.setAttribute('aria-label','Enlarge photo: '+photos[key]);photo.append(img);grid.append(photo);
  });return grid;
}
close.onclick=()=>viewer.close();prev.onclick=()=>show(current-1);next.onclick=()=>show(current+1);
viewer.onclose=()=>opener?.focus({preventScroll:true});
viewer.onkeydown=e=>{if(e.key==='ArrowRight')next.click();if(e.key==='ArrowLeft')prev.click();};
let start;
viewer.ontouchstart=e=>{start=e.touches[0].clientX;};
viewer.ontouchend=e=>{const delta=e.changedTouches[0].clientX-start;if(Math.abs(delta)>45)show(current+(delta<0?1:-1));};
document.querySelectorAll('[data-school]').forEach(slot=>slot.append(gallery(slot.dataset.school==='quad'?['quad','football','basketball','snow']:['duomo','match'])));
const tabs=document.querySelector('#journal-tabs'),panel=document.querySelector('#journal-panel');
const names=['Sports','Family','Travel','Hobbies','Life Lately'];
function intro(title,copy){return [el('h3',title),el('p',copy,'journal-copy')];}
function travel(){
  const map=el('div','','travel-map'), detail=el('div','','destination'), list=el('div','','trip-list');
  const pins=new Map(), choices=[];
  function choose(stop, group){
    const [city,country,,,score,images]=stop;
    choices.forEach(([item,entry])=>item.setAttribute('aria-pressed',String(entry===stop)));
    pins.forEach((pin,key)=>pin.setAttribute('aria-pressed',String(key===city)));
    group.open=true;
    detail.replaceChildren(el('h3',city),el('p',country+(score?' · '+score+'/100':''),'journal-copy'));
    if(city==='Milan')detail.append(el('p','Spring 2025 · Bocconi University','journal-copy'));
    if(images)detail.append(gallery(images));
  }
  trips.forEach(([title,stops],index)=>{
    const group=el('details');group.append(el('summary',title));list.append(group);
    stops.forEach((stop,n)=>{
      const [city,,lat,lon,score]=stop;
      const item=button(city,()=>choose(stop,group));item.append(el('small',score?String(score):''));group.append(item);choices.push([item,stop]);
      if(!pins.has(city)){
        const pin=button('',()=>choose(stop,group));pin.setAttribute('aria-label',city);pin.title=city;
        pin.style.left=(lon+180)/3.6+'%';pin.style.top=(90-lat)/1.8+'%';pins.set(city,pin);map.append(pin);
      }
      if(index===0 && n===0)item.click();
    });
  });
  panel.append(map,detail,el('h4','Study abroad rankings & grad trip'),list);
}
function sportsPanel(){
  const row=el('div','','team-list');
  teams.forEach(([name,path])=>{
    const item=el('span',name),logo=el('img');logo.alt='';logo.loading='lazy';logo.src='https://a.espncdn.com/i/teamlogos/'+path+'.png';logo.onerror=()=>logo.remove();item.prepend(logo);row.append(item);
  });
  panel.append(el('h3','My teams'),row,gallery(sports,'sports'));
}
function hobbies(){
  const deck=el('div','','film-deck'), title=el('h4'),rank=el('small'), picks=el('div','','film-picks');
  const stage=el('div','','film-stage');stage.setAttribute('aria-live','polite');stage.append(rank,title);
  function pick(i){rank.textContent='MY TOP FIVE  /  '+String(i+1).padStart(2,'0');title.textContent=films[i];deck.dataset.pick=i;[...picks.children].forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));}
  films.forEach((name,i)=>{const b=button(String(i+1).padStart(2,'0'),()=>pick(i));b.setAttribute('aria-label','Show number '+(i+1)+': '+name);picks.append(b);});
  deck.append(stage,picks);pick(0);
  panel.append(...intro('At the movies','My five favorite films, in order.'),deck,el('p','Also in the rotation: lifting, pickup games and music.','journal-copy'));
}
function select(i){
  const oldHeight=panel.getBoundingClientRect().height;
  [...tabs.children].forEach((b,n)=>{b.setAttribute('aria-selected',String(n===i));b.tabIndex=n===i?0:-1;});
  panel.setAttribute('aria-labelledby','interest-'+i);panel.replaceChildren();
  if(i===0)sportsPanel();
  if(i===1)panel.append(...intro('The youngest of five','I’m the youngest of five siblings. At home, one dog and two cats round out the family.'),gallery(family,'family'));
  if(i===2)travel();
  if(i===3)hobbies();
  if(i===4)panel.append(...intro('Life lately','A few moments with family and friends, at home and on the road.'),gallery(journal,'lately'));
  if(oldHeight && !matchMedia('(prefers-reduced-motion: reduce)').matches)panel.animate([{height:oldHeight+'px',opacity:.55},{height:panel.scrollHeight+'px',opacity:1}],{duration:240,easing:'ease-out'});
}
names.forEach((name,i)=>{const b=button(name,()=>select(i));b.id='interest-'+i;b.setAttribute('role','tab');b.setAttribute('aria-controls',panel.id);b.onkeydown=e=>{const n={ArrowRight:(i+1)%5,ArrowLeft:(i+4)%5,Home:0,End:4}[e.key];if(n!==undefined){e.preventDefault();tabs.children[n].focus();select(n);}};tabs.append(b);});select(0);
