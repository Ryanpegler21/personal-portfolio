import {photos, destinations, sports, family, journal, films, music} from './journal-data.js';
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
  viewer.querySelector('p').textContent=(current+1)+' / '+sequence.length+' · '+photos[key];
  prev.disabled=next.disabled=sequence.length<2;
}
function gallery(keys,cls='') {
  const grid=el('div','', 'photo-grid '+cls);
  keys.forEach((key,i)=>{
    const photo=button('',()=>{opener=photo;sequence=keys;show(i);viewer.showModal();});
    const img=el('img'); img.src=url(key,480);img.srcset=url(key,480)+' 480w, '+url(key,1200)+' 1200w';img.sizes='(max-width: 660px) 85vw, 440px';img.loading='lazy';img.alt=photos[key];
    photo.setAttribute('aria-label','Enlarge photo: '+photos[key]);photo.append(img,el('span',photos[key]));grid.append(photo);
  });return grid;
}
close.onclick=()=>viewer.close();prev.onclick=()=>show(current-1);next.onclick=()=>show(current+1);
viewer.onclose=()=>opener?.focus({preventScroll:true});
viewer.onkeydown=e=>{if(e.key==='ArrowRight')next.click();if(e.key==='ArrowLeft')prev.click();};
let start;
viewer.ontouchstart=e=>{start=e.touches[0].clientX;};
viewer.ontouchend=e=>{const delta=e.changedTouches[0].clientX-start;if(Math.abs(delta)>45)show(current+(delta<0?1:-1));};
document.querySelectorAll('[data-school]').forEach(slot=>slot.append(gallery([slot.dataset.school])));
const tabs=document.querySelector('#journal-tabs'),panel=document.querySelector('#journal-panel');
const names=['Sports','Family','Travel','Hobbies','Life Lately'];
function intro(title,copy){return [el('h3',title),el('p',copy,'journal-copy')];}
function travel(){
  const map=el('div','','travel-map'), list=el('div','','city-list'), detail=el('div','','destination');
  function choose(d){
    [...list.children,...map.children].forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.city===d.city)));
    detail.replaceChildren(...intro(d.city+' · '+d.country,d.story),gallery(d.images));
  }
  destinations.forEach(d=>{
    const pin=button('',()=>choose(d)), item=button(d.city,()=>choose(d));
    pin.dataset.city=item.dataset.city=d.city;pin.setAttribute('aria-label',d.city);
    pin.style.left=(d.lon+180)/3.6+'%';pin.style.top=(90-d.lat)/1.8+'%';
    map.append(pin);list.append(item);
  });choose(destinations[0]);panel.append(map,list,detail);
}
function collection(title,items){
  if(!items.length)return;
  panel.append(el('h4',title));items.forEach(({title,note},i)=>{const row=el('details');row.append(el('summary',(i+1)+'. '+title),el('p',note));panel.append(row);});
}
function select(i){
  const oldHeight=panel.getBoundingClientRect().height;
  [...tabs.children].forEach((b,n)=>{b.setAttribute('aria-selected',String(n===i));b.tabIndex=n===i?0:-1;});
  panel.setAttribute('aria-labelledby','interest-'+i);panel.replaceChildren();
  if(i===0)panel.append(...intro('From Champaign to Chicago','I root for the Fighting Illini and the Chicago Bears. These are a few views from the stands, including a match in Milan.'),gallery(sports,'sports'));
  if(i===1)panel.append(...intro('The youngest of five','I’m the youngest of five siblings. At home, one dog and two cats round out the family.'),gallery(family,'family'));
  if(i===2)travel();
  if(i===3){panel.append(...intro('Pickup games, lifting and a good movie','Outside of work, I make time for the gym, pickup games, movies and music.'));collection('My top five films',films.slice(0,5));collection('On repeat',music);}
  if(i===4)panel.append(...intro('Life lately','A few moments with family and friends, at home and on the road.'),gallery(journal,'lately'));
  if(oldHeight && !matchMedia('(prefers-reduced-motion: reduce)').matches)panel.animate([{height:oldHeight+'px',opacity:.55},{height:panel.scrollHeight+'px',opacity:1}],{duration:240,easing:'ease-out'});
}
names.forEach((name,i)=>{const b=button(name,()=>select(i));b.id='interest-'+i;b.setAttribute('role','tab');b.setAttribute('aria-controls',panel.id);b.onkeydown=e=>{const n={ArrowRight:(i+1)%5,ArrowLeft:(i+4)%5,Home:0,End:4}[e.key];if(n!==undefined){e.preventDefault();tabs.children[n].focus();select(n);}};tabs.append(b);});select(0);
