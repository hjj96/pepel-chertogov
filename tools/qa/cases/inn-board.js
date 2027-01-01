/* На листе виден тот же счёт свечей и тот же стяг, что в дороге.
   Метка на крышке опускается вместе с сундуком при обрушении. */
await testPlace("inn",840);
const id='inn',D=CHLAND.inn,M=D.M,T=G.taken,c=$id('chart');
G.foes=[];northR().bands=[];
Object.defineProperty(c.parentElement,'clientWidth',{value:1080,configurable:true});
const shot=name=>{showChart(id);drawChart(.05);__save(c,'inn-board-'+name);};
const at=(x,dy=3,h=0)=>{
  const [u,v]=chSpot(id,x,h);
  const a=D.tap(u,v-dy);
  northChartTap(id,x,h,a,false);
  return CHART.selected;
};
G.walk.inn=[0,945];
shot('start');
check('за краем бумаги',!at(2022,10)&&!at(2964)&&!at(6022,31)&&!at(7000,17));
G.roam=true;G.fires.fill(true);
check('три ворона',at(525,32)?.x===557&&at(478,7)?.x===478);
check('Виг пока не назван',!at(INN_SWORD,21).label.includes('Виг'));
check('укрытие до обвала',at(2022,11).label.includes('Укрытие'));
T.sonTold=1;innLight(northR());innLight(northR());
shot('wait');
check('две свечи',at(557,51).label.includes('2 из 3'));
check('второе знамя',at(INN_SWORD,38)?.label.includes('Осмотреть кости'));
check('Снорри',at(2964,10)?.label.includes('Снорри'));
for(const q of northPrizes(id)){
  check('добыча '+q.x,at(q.x,trackStar(id,q)+3,q.h)?.x===q.x);
}
for(const f of northFires(id)){
  const [x,y]=chSpot(id,f.x,0);
  check(f.name,!D.tap(x,y-4)&&chHitFire(CHART,x,y-4,9)===f.i);
}
for(const l of D.lists.LADDERS){
  const u=chX(M,l.x),v=M.y-(l.h1+l.h0)/2/M.k;
  const p=D.tap(u,v)?.target;
  check('лестница '+l.x,p?.x===l.x&&p.h===l.h1);
}
function grounded(){
  const marks=chMarks(id).filter(m=>m.s==='chest');
  for(const q of G.chests){
    const [u,v]=chSpot(id,q.x,q.h),mark=marks.find(m=>m.x===u),pick=at(q.x,3,q.h);
    if(mark?.y!==v||pick?.chest!==q.id||pick.h!==q.h)throw Error('смещение '+[q.x,q.h,v,mark?.y,pick?.x,pick?.h]);
  }
}
grounded();
const obj=G.chests[2],box=document.createElement('div');
at(obj.x,3,obj.h);northChartActions(id,box);box.querySelector('button').click();
check('на крышке',northPin().chest===obj.id);
for(const q of G.props.filter(a=>a.k==='deck'))smash(q,-1,1.3);
for(let i=0;i<60;i++){
  testStep();grounded();
  if(northPin().h!==obj.h)throw Error('метка оторвалась от крышки');
}
check('сундуки опустились',G.chests.length===5&&G.chests.every(q=>!q.h));
check('укрытие рухнуло',D.lists.LEDGES.every(q=>q.off)&&D.lists.LADDERS.every(q=>q.off)&&at(2022,11).label.includes('Открытая осыпь'));
innLight(northR());
check('засада',at(525,34)?.label.includes('дружина'));
shot('dark');
northR().ambush=null;
T['tale-inn']=T.sonFound=T.sonToken=1;
check('оберег вернётся в корчму',at(478,21)?.label.includes('Вернуть'));
T.sonHome=1;
check('вторая миска',at(478,7)?.label.includes('Второе'));
shot('morning');
