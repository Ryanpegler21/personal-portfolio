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
    const img=el('img'); img.src=url(key,480);const [thumb,full] = ['cabo','alaska'].includes(key) ? [360,900] : [480,1200];
    img.srcset=url(key,480)+' '+thumb+'w, '+url(key,1200)+' '+full+'w';img.sizes='(max-width: 660px) 85vw, 440px';img.loading='lazy';img.alt=photos[key];
    photo.setAttribute('aria-label','Enlarge photo: '+photos[key]);photo.append(img);grid.append(photo);
  });return grid;
}
close.onclick=()=>viewer.close();prev.onclick=()=>show(current-1);next.onclick=()=>show(current+1);
viewer.onclose=()=>opener?.focus({preventScroll:true});
viewer.onkeydown=e=>{if(e.key==='ArrowRight')next.click();if(e.key==='ArrowLeft')prev.click();};
let start;
viewer.ontouchstart=e=>{start=e.touches[0].clientX;};
viewer.ontouchend=e=>{const delta=e.changedTouches[0].clientX-start;if(Math.abs(delta)>45)show(current+(delta<0?1:-1));};
const tabs=document.querySelector('#journal-tabs'),panel=document.querySelector('#journal-panel');
const names=['Sports','Family','Travel','Hobbies','Life Lately'];
function intro(title,copy){return [el('h3',title),el('p',copy,'journal-copy')];}
function travel(){
  const map=el('div','','travel-map'), detail=el('div','','destination'), list=el('div','','trip-list');
  const pins=new Map(), choices=[];
  function choose(stop, group){
    const [city,country,,,images]=stop;
    choices.forEach(([item,entry])=>item.setAttribute('aria-pressed',String(entry===stop)));
    pins.forEach((pin,key)=>pin.setAttribute('aria-pressed',String(key===city)));
    if(group)group.open=true;
    detail.replaceChildren(el('h3',city),el('p',country,'journal-copy'));
    if(city==='Milan')detail.append(el('p','Spring 2025 · Bocconi University','journal-copy'));
    if(images)detail.append(gallery(images));
  }
  function addPin(stop,group){
    const [city,,lat,lon]=stop;
    const pin=button('',()=>choose(stop,group));
    pin.title=group?city:'Chicago · Home';
    pin.setAttribute('aria-label',pin.title);
    pin.style.left=(lon+180)/3.6+'%';
    pin.style.top=(90-lat)/1.8+'%';
    pins.set(city,pin);
    map.append(pin);
    return pin;
  }
  addPin(['Chicago','Illinois · Home',41.8781,-87.6298],null).className='home-pin';
  trips.forEach(([title,stops])=>{
    const group=el('details');group.open=true;group.append(el('summary',title));list.append(group);
    stops.forEach((stop)=>{
      const [city,,,,images]=stop;
      const item=button(city,()=>choose(stop,group));
      if(images){
        item.setAttribute('aria-label',city+' · View photos');
        item.insertAdjacentHTML('beforeend','<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" ><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m4 18 5-4 3 2 5-6 4 5"/></svg>');
      }
      group.append(item);choices.push([item,stop]);
      addPin(stop,group);
    });
  });
  pins.get('Bangkok').click();
  const countryNames = {'England':'UK','Alaska, USA':'USA'};
  const countries = new Set(choices.map(([, [,country]])=>countryNames[country] || country));
  const totals = el('small',choices.length+' destinations · '+countries.size+' countries','travel-totals');
  const home=button('Chicago · Home',()=>pins.get('Chicago').click());
  home.className='home-key';
  panel.append(map,home,detail,el('h4','Places I’ve visited'),totals,list);
}
function sportsPanel(){
  const row=el('div','','team-list');
  teams.forEach(([name,path])=>{
    const item=el('span',name),logo=el('img');logo.alt='';logo.loading='lazy';logo.src='https://a.espncdn.com/i/teamlogos/'+path+'.png';logo.onerror=()=>logo.remove();item.prepend(logo);row.append(item);
  });
  const trivia = el('p','I’m a massive sports fan and a bit of a sports trivia nerd. Name almost any NBA player and I can probably tell you where they went to college, along with an unnecessary amount of other sports knowledge.','journal-copy sports-intro');
  panel.append(el('h3','My teams'),trivia,row,gallery(sports,'sports'));
}
function hobbies(){
  const layout=el('div','','hobby-layout');
  const movies=el('section'), activities=el('section');
  const list=el('ol','','film-list');
  films.forEach(name=>list.append(el('li',name)));
  movies.append(el('h3','My favorite movies'),list);
  activities.append(el('h3','In my free time'));
  const interests=[
    ['Lifting','M3 9v6 M6 6v12 M6 12h12 M18 6v12 M21 9v6'],
    ['Pickup basketball','M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M3 12h18 M12 3v18 M6 5.3q7 6.7 0 13.4 M18 5.3q-7 6.7 0 13.4'],
    ['Music','M3 14v-2a9 9 0 0 1 18 0v2 M3 13h4v7H5a2 2 0 0 1-2-2z M21 13h-4v7h2a2 2 0 0 0 2-2z']
  ];
  const cards=el('ul','','activity-list');
  interests.forEach(([name,path])=>{
    const item=el('li',name);
    const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
    icon.setAttribute('viewBox','0 0 24 24');
    icon.setAttribute('aria-hidden','true');
    const drawing=document.createElementNS(icon.namespaceURI,'path');
    drawing.setAttribute('d',path);
    icon.append(drawing);
    item.prepend(icon);
    cards.append(item);
  });
  activities.append(cards);
  layout.append(movies,activities);
  panel.append(layout);
}
function select(i){
  const oldHeight=panel.getBoundingClientRect().height;
  [...tabs.children].forEach((b,n)=>{b.setAttribute('aria-selected',String(n===i));b.tabIndex=n===i?0:-1;});
  panel.setAttribute('aria-labelledby','interest-'+i);panel.replaceChildren();
  if(i===0)sportsPanel();
  if(i===1)panel.append(...intro('The youngest of five','I’m the youngest of five siblings. At home, one dog and two cats round out the family.'),gallery(family,'family'));
  if(i===2)travel();
  if(i===3)hobbies();
  if(i===4)panel.append(el('h3','Life lately'),gallery(journal,'lately'));
  if(oldHeight && !matchMedia('(prefers-reduced-motion: reduce)').matches)panel.animate([{height:oldHeight+'px',opacity:.55},{height:panel.scrollHeight+'px',opacity:1}],{duration:240,easing:'ease-out'});
}
names.forEach((name,i)=>{const b=button(name,()=>select(i));b.id='interest-'+i;b.setAttribute('role','tab');b.setAttribute('aria-controls',panel.id);b.onkeydown=e=>{const n={ArrowRight:(i+1)%5,ArrowLeft:(i+4)%5,Home:0,End:4}[e.key];if(n!==undefined){e.preventDefault();tabs.children[n].focus();select(n);}};tabs.append(b);});select(0);
