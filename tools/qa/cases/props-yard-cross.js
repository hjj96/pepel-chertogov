// Из tools/qa запустить FRAMES=1 node run.cjs props-yard-cross yard-board barrows
await testPlace("barrows",4455);
G.foes=[];northR().bands=[];
const D=CHLAND.barrows,T=G.taken,[x,,,title]=NORTH_TALES.barrows;
const [u,v]=chSpot('barrows',x,0);
const canvas=$id('chart');
Object.defineProperty(canvas.parentElement,'clientWidth',{value:1080,configurable:true});
G.walk.barrows=[0,LEVEL_W];G.known.barrows=1;
function page(n){
  showChart('barrows');drawChart(.05);__save(canvas,'props-yard-cross-page-'+n);
  const a=CHART.marks.find(m=>m.s==='yardCross');
  if(!northTaleSeen('barrows')){
    check('тайна не отпечатана заранее',!a);return;
  }
  const b=CHART.marks.find(m=>m.x===u&&m.s===(northTaleDone('barrows')?'tale':'trail'));
  check('звезда над перекладиной · '+n,a?.x===u&&b&&b.y<a.y-CHSIGN.yardCross.h);
  const pos=chKnightSpot(CHART,[u,v]);
  check('шлем не заслоняет крест · '+n,pos.reverse?pos.y>a.y:pos.y<b.y-CHSIGN[b.s].h);
}
function pick(h){
  const q=D.tap(u,v-h);
  northChartTap('barrows',x,0,q,false);
  return CHART.selected;
}
function view(n,dx=-49){
  hereAt(x+dx);P.face=-Math.sign(dx)||1;
  G.cam.x=camAt(x)+.4;G.cam.h=heightAt(x)+.4;
  stillShot('props-yard-cross-'+n);
}
page('unknown');
check('могила ещё не найдена',!northTaleSeen('barrows')&&!pick(10));
view(0);
for(const d of [-18,18]){
  view('read'+d,d);
  use('зарубки');
  check('путь звонаря',T['track-barrows']&&!northTaleDone('barrows'));
}
page('found');
check('крест и звезда идут к одной могиле',[4,18,28].every(h=>pick(h)?.x===x&&CHART.tap.includes(title)));
chWords();drawChart(.05);__save(canvas,'props-yard-cross-page-read');
const box=document.createElement('div');
northChartActions('barrows',box);box.querySelector('button').click();
check('метка',northPin().x===x);
page('pin');
hereAt(4290);page('far');northMark();
for(let i=0;i<3;i++){
  const a=YARD_BELLS[i];
  hereAt(a);use('колокол');testStep(56);
  view(i+1);
  check('черта '+(i+1),T.bellCount===i+1);
}
check('три колокола',northTaleDone('barrows'));
page('end');
check('награда на листе',pick(28)?.label.includes(NORTH_TALES.barrows[6]));
