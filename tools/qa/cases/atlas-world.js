/* Обзор и лупа. У jsdom нет раскладки CSS, поэтому подаём размеры
   самой рамы. Все жесты ниже даны в координатах экрана. */
const story=JSON.stringify(snap());
localStorage.setItem(KEY,story);
roamStart('pass');
const before=JSON.stringify(snap()),q=SAGA_SHEET,v=q.view,m=q.map,ids=Object.keys(NORTH_PINS);
const detail=$('north-detail');
v.view.setPointerCapture=()=>{};
const key=(code,target=document.activeElement)=>target.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true,cancelable:true}));
function shot(tag,zoom=2) {
  const c=paper(MAPW*zoom,MAPH*zoom),g=c.getContext('2d');
  g.imageSmoothingEnabled=false;g.drawImage(m.cv,0,0,c.width,c.height);
  __save(c,'atlas-world-'+tag);
}
function frame(w,h,tag){
  v.view.getBoundingClientRect=()=>({left:18,top:21,width:w,height:h});
  atlasZoom(0);
  shotView(tag);
}
function shotView(tag) {
  const c=paper(v.bw,v.bh),g=c.getContext('2d');
  g.imageSmoothingEnabled=false;g.drawImage(m.cv,v.a,v.b,v.w,v.h);
  __save(c,'atlas-view-'+tag);
}
const screen=([x,y])=>[x*v.w/MAPW+v.a,y*v.h/MAPH+v.b];
function point(type,[x,y],pointerId=1){
  const e={pointerId,type:'pointer'+type,pointerType:'touch',button:0,clientX:x+18,clientY:y+21,preventDefault(){}};
  v.view['on'+e.type](e);
}
function tap(p){point('down',p);point('up',p);}
check('ссылка на перевал',q.selected==='pass'&&q.ids.length===ids.length&&$('roam-index').value==='pass');
check('один фокус на листе',v.frame.querySelectorAll('button[tabindex="0"]').length===1);
shot('pass');
for(const [w,h,tag] of [[420,608,'desktop'],[302,358,'portrait'],[214,206,'landscape'],[232,180,'small']]){
  frame(w,h,tag);
  for(const id of ids) {
    const [x,y]=screen(NORTH_PINS[id]);
    for(const [a,b] of [[0,0],[4,2],[-4,-3],[3,-4]]){
      if(atlasHit(v,x+a,y+b)!==id)throw Error('Промах · '+id+' · '+tag);
    }
    const [u,z]=atlasProject(v,x,y);
    if(Math.hypot(u-NORTH_PINS[id][0],z-NORTH_PINS[id][1])>.01)throw Error('Сдвиг · '+id);
  }
  check('все знаки доступны · '+tag,v.w<=w&&v.h<=h);
}
v.zoom=null;atlasPosition(v,...NORTH_PINS[q.selected]);
check('на низком экране сначала показаны окрестности',v.zoom>1&&v.w>=MAPW);
shotView('initial-small');
frame(354,390,'touch');
const center=[v.bw/2,v.bh/2],focus=atlasProject(v,...center);
v.view.onwheel({clientX:center[0]+18,clientY:center[1]+21,deltaY:-60,preventDefault(){}});
check('лупа остаётся под указателем',v.zoom>1&&Math.hypot(v.cx-focus[0],v.cy-focus[1])<2);
atlasZoom(0);
let count=0;
for(const id of ids) {
  tap(screen(NORTH_PINS[id]));
  if(q.selected!==id||$('roam-index').value!==id||q.places[id].pin.tabIndex!==0)throw Error('Выбор · '+id);
  if(q.origin!==id&&q.path.at(-1)?.to!==id)throw Error('Нет дороги · '+id);
  const c=detail.querySelector('.north-mini'),page=q.pages[id],fires=q.places[id].fires;
  if(!c||!page||page.id!==id)throw Error('Нет местной карты · '+id);
  c.getBoundingClientRect=()=>({left:18,top:22,width:292,height:292*c.height/c.width});
  const rect=c.getBoundingClientRect();
  for(const [j,f] of fires.entries()) {
    const mark=page.marks.find(m=>m.fire===f.i);
    c.dispatchEvent(new MouseEvent('click',{clientX:rect.left+mark.x*rect.width/c.width,clientY:rect.top+(mark.y-4)*rect.height/c.height}));
    const button=detail.querySelectorAll('.kindled')[j];
    if(page.selected?.x!==f.x||!button.classList.contains('aimed')||button!==document.activeElement||
       !button.textContent.includes(f.name)||button.disabled)throw Error('Малый лист · '+id+' · '+f.name);
    count++;
  }
  if(['undercroft','shipcrypt','road','refuge','throne','holm','ford','prison','isles','harvest'].includes(id))shot(id);
  __save(c,'atlas-mini-'+id);
  const u=q.captions[id],r=m.ribbons[id];
  if(!u||u[0]<6||u[1]<6||u[0]+r.width>MAPW-6||u[1]+r.height>MAPH-6)throw Error('Надпись за полями · '+id);
  for(const k of ids) {
    const [x,y]=NORTH_PINS[k];
    if(x>=u[0]-3&&x<=u[0]+r.width+3&&y>=u[1]-3&&y<=u[1]+r.height+3)throw Error('Закрыт знак '+id+' → '+k);
    if(k!==id&&atlasWalk(q.graph,k,id).at(-1)?.to!==id)throw Error('Тупик '+k+' → '+id);
  }
}
check('отмечены все огни · '+count,count===FIRES.length);
check('земля на листе не меняет снаряжение и прогресс',JSON.stringify(snap())===before&&!northStats());
v.key.click();
check('знаки',q.legend&&!!detail.querySelector('.north-signs'));
v.key.click();
check('назад с легенды',!q.legend&&!!detail.querySelector('.north-fires'));
check('у берега пока пусто',!atlasWhale()&&atlasHit(v,...screen(atlasNoteSpot(ATLAS_NOTES.length)))===null);
for(let i=0;i<ATLAS_NOTES.length;i++){
  tap(screen(atlasNoteSpot(i)));
  if(q.note!==i||!detail.textContent.includes(ATLAS_NOTES[i][3]))throw Error('Приписка '+i);
}
shot('ship');
tap(screen(atlasNoteSpot(ATLAS_NOTES.length)));
check('кит в южном море',atlasWhale()&&detail.textContent.includes(ATLAS_WHALE[3]));
shot('whale');
check('найдены записки',q.map.scribbles.size===ATLAS_NOTES.length&&JSON.stringify(snap())===before);
key('Home');check('к последнему огню',q.selected===q.origin&&!q.legend&&document.activeElement===q.places[q.origin].pin);
key('ArrowRight');check('к соседней земле',q.selected!==q.origin);
const previous=q.selected;
key('PageDown');key('PageUp');check('назад на один лист',q.selected===previous);
key('Enter');check('с клавиатуры к огню',document.activeElement===detail.querySelector('.kindled'));
key('ArrowLeft');check('назад к рисунку',document.activeElement===q.places[q.selected].pin);
key('Equal');key('Equal');check('масштаб',v.zoom>2);
shotView('zoom');
key('Digit0');
check('сброс масштаба',v.zoom===1&&v.minus.disabled);
point('down',[130,163]);point('down',[210,204],2);
point('move',[285,249],2);point('move',[72,129]);point('up',[72,129]);point('up',[285,249],2);
check('двумя пальцами',v.zoom>2&&q.selected===previous);
const y0=v.cy;
point('down',[108,140]);point('move',[96,190]);point('up',[96,190]);
check('перетаскивание',v.cy<y0&&q.selected===previous);
shotView('drag');
atlasZoom(0);
for(let i=0;i<20;i++)atlasFrame(.05);
shot('warm');
G.calm=true;
const t=m.t;
atlasFrame(.05);
check('спокойная карта',m.t===t);
key('Escape');
check('назад к заглавию',!G.roam&&G.mode==='title'&&localStorage.getItem(KEY)===story);
