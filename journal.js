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
  const trivia = el('p','I’ve always been a huge sports fan, whether playing or watching. Through the years, I’ve gained an unnecessary amount of sports knowledge, including knowing where every current NBA player went to college.','journal-copy sports-intro');
  panel.append(el('h3','My teams'),trivia,row,gallery(sports,'sports'));
}
// Original landscape illustrations for the five film picks.
function landscape(index){
  const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const skyline=repeat(32,i=>{
    const y=152-(i*37%68);
    return '<rect x="'+i*21+'" y="'+y+'" width="23" height="145"/>';
  });
  const trees=repeat(15,i=>'<path transform="translate('+i*50+' '+(165+i%4*6)+')" d="M-35 0L0 -95L35 0Z"/>');
  const palettes=[['#95515a','#ffbc74'],['#34688c','#ffd598'],['#366271','#efd8a6'],['#76567b','#ffa85d'],['#050c23','#44627c']];
  const [sky,light]=palettes[index];
  const scenes=[
    '<circle cx="447" cy="97" r="53" fill="#ffe2a2"/><g fill="#733f46" opacity=".62">'+skyline+'</g>'+
    '<path fill="#db925e" d="M0 157H640V220H0Z"/><path stroke="#ffda8c" stroke-width="3" d="M394 161h105m-83 7h90m-99 7h59m-13 8h45"/>'+
    '<path d="M0 195Q240 243 640 171V320H0Z"/><path d="M614 208Q590 105 579 79L494 23L565 53L540 0H573L606 91L640 22V72L617 123L635 206Z"/>'+
    repeat(50,i=>'<circle fill="'+['#9e4327','#c45c24','#712b23','#df7c27'][i%4]+'" cx="'+(355+i*89%300)+'" cy="'+(i*47%57-15)+'" r="'+(9+i%19)+'"/>')+
    '<path stroke="#142032" stroke-width="7" d="M403 150h117m-117 10h117m-117 10h117m-120 12h124m-110-34v57m95-57v52"/>',
    '<circle cx="428" cy="102" r="65" fill="#fff0c5"/><path fill="#546878" d="M0 177L100 109L230 162L280 130L380 180L570 91L640 119V202H0Z"/><path d="M342 165Q430 201 531 156L501 192H374ZM438 167V25H444V167ZM432 39Q389 67 364 150Q412 134 432 146ZM450 45L510 146L450 140Z"/>'+
    repeat(6,i=>'<path transform="translate(0 '+i*14+')" fill="'+['#295167','#17394f','#102436'][Math.min(i,2)]+'" d="M0 171Q80 205 163 181T330 185T500 184T670 189V320H0Z"/>'),
    '<g fill="#375057">'+trees+'</g><path fill="#a25936" d="M305 130H584V220H305Z"/><path d="M280 132L338 83H550L600 132ZM407 113V64L445 4L483 64V113ZM428 64H462V31H428Z" fill-rule="evenodd"/><path fill="#98432f" d="M409 72H481V208H409Z"/><circle cx="445" cy="100" r="14" fill="#ffe6ac"/><path d="M445 89V100H455" stroke="#673527" fill="none" stroke-width="3"/>'+repeat(12,i=>'<rect x="'+(316+i*23)+'" y="145" width="9" height="19" fill="#ffcd85"/>')+'<path d="M0 187H640V320H0Z"/>',
    '<g fill="#584052">'+skyline+'</g><path d="M0 204L300 137L337 220L373 124H396V79H413V54H425V23H430V54H443V79H461V160H495V105H543V32H640V320H0Z"/>'+repeat(60,i=>'<rect fill="#ffcb78" opacity=".65" x="'+(400+i%5*12)+'" y="'+(88+Math.floor(i/5)*11)+'" width="4" height="5"/>'),
    repeat(130,i=>'<circle fill="white" cx="'+i*139%640+'" cy="'+i*i*13%230+'" r="'+(.3+i%4*.3)+'"/>')+'<g transform="translate(428 120) rotate(-14)"><circle r="82" fill="#ffdab1" filter="url(#halo)"/><circle r="72" fill="#ffcf99"/><circle r="66" fill="#050b19"/><ellipse rx="209" ry="14" fill="none" stroke="#ff9b54" stroke-width="15" filter="url(#halo)"/><ellipse rx="206" ry="9" fill="none" stroke="#ffe4b5" stroke-width="4"/></g>'
  ];
  return '<svg aria-hidden="true" viewBox="0 0 640 320" preserveAspectRatio="xMidYMid slice" fill="#142032"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="'+sky+'"/><stop offset=".65" stop-color="'+light+'"/></linearGradient><filter id="halo"><feGaussianBlur stdDeviation="9"/></filter></defs><rect width="640" height="320" fill="url(#sky)"/>'+scenes[index]+'</svg>';
}

function filmShelf(){
  const shelf=el('div','','film-shelf'), stage=el('div','','film-stage');
  shelf.setAttribute('role','group');
  shelf.setAttribute('aria-label','Favorite movies');
  shelf.setAttribute('aria-roledescription','carousel');
  const label=el('div','','film-caption'), controls=el('div','','film-controls');
  label.setAttribute('aria-live','polite');
  label.setAttribute('aria-atomic','true');
  let current=0;
  const dots=films.map((name,i)=>{
    const dot=button('',()=>showFilm(i));
    dot.setAttribute('aria-label',name);
    controls.append(dot);
    return dot;
  });
  for(const direction of [-1,1]){
    const arrow=button('',()=>showFilm(current+direction));
    arrow.className='film-arrow';
    arrow.setAttribute('aria-label',direction===1?'Next movie':'Previous movie');
    arrow.innerHTML='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="'+(direction===1?'M9 5l7 7-7 7':'M15 5l-7 7 7 7')+'"/></svg>';
    controls.append(arrow);
  }
  function showFilm(i){
    current=(i+films.length)%films.length;
    stage.innerHTML=landscape(current);
    label.replaceChildren(el('small','0'+(current+1)+'  /  0'+films.length),el('div',films[current]));
    dots.forEach((dot,n)=>dot.setAttribute('aria-pressed',String(n===current)));
  }
  shelf.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    showFilm(current+(e.key==='ArrowRight'?1:-1));
    if(dots.includes(e.target))dots[current].focus({preventScroll:true});
  };
  let origin;
  shelf.addEventListener('touchstart',e=>{origin=e.touches[0];},{passive:true});
  shelf.addEventListener('touchend',e=>{
    const touch=e.changedTouches[0], dx=touch.clientX-origin.clientX;
    if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(touch.clientY-origin.clientY)*1.5)showFilm(current-Math.sign(dx));
  },{passive:true});
  shelf.append(stage,label,controls);
  showFilm(0);
  return shelf;
}

function hobbies(){
  const layout=el('div','','hobby-layout');
  const movies=el('section'), activities=el('section');
  movies.append(el('h3','My favorite movies'),filmShelf());
  activities.append(el('h3','In my free time'));
  const interests=[
    ['Lifting','M3 9v6 M6 6v12 M6 12h12 M18 6v12 M21 9v6'],
    ['Pickup basketball','M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M3 12h18 M12 3v18 M6 5.3q7 6.7 0 13.4 M18 5.3q-7 6.7 0 13.4'],
    ['Golf','M10 19V3l10 4-10 4 M6 15c-7 2-4 7 4 7s11-5 4-7 M20 17h.1'],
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
