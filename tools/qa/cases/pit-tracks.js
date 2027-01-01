await testPlace("mine2",2526,"move",-LOWER_PIT.B);
const s=northR(),T=G.taken,{A,B,C:low,D,rail,gaps}=LOWER_PIT,foes=G.foes,q=s.cart;
T.jump=T.parry=1;G.foes=[];G.banner=null;
hereAt(2526,B);use('вагонетку');check('заперт привод',P.state==='move'&&northPin()?.x===1360);
T.rayWound=1;use('сесть');check('в вагонетке',P.state==='ride');
function run(finesse,pfx){
  const was=P.hp,d=q.turn;
  let n=0,done=new Set();
  for(let i=0;i<1200&&P.state==='ride';i++){
    if(finesse){
      for(const [a,z] of gaps){
        const dist=((d>0?a:z)-q.x)*d;
        if(dist>29&&dist<43&&!done.has(a)){
          done.add(a);I.press('jump');I.release('jump');
        }
      }
      for(const a of s.snags){
        const dist=(a.x-q.x)*d,bag=a.k==='sack',when=bag?58:66;
        if(dist>when-10&&dist<=when&&!a.off&&!done.has(a)){
          done.add(a);const action=bag?'light':'block';I.press(action);I.release(action);
        }
      }
    }
    testStep();
    if(i%27===0)drawFrame(.045);
    if(!Number.isFinite(P.x+P.y+q.a+q.v))throw Error('вагонетка');
    if([14,57,144,211,274,333,417,484,561,622].includes(i))testShot(pfx+'-'+n++);
    if(q.s==='go'&&!q.air&&!inGap(gaps,q.x)&&Math.abs(q.h-rail.at(q.x))>3)throw Error('колесо висит');
  }
  console.log('поездка',P.x,P.y,q.mistakes,was-P.hp,q.bags);
  check('прибытие на другую станцию',P.state==='move'&&rn(P.y)===-B&&Math.abs(q.x-RAIL_STOPS[d>0?1:0])<2);
  if(finesse)check('все препятствия пройдены',!q.mistakes&&P.hp===was&&T.fineRail);
  else check('два обрыва, две балки и живой рыцарь',q.mistakes===4&&P.hp<was&&P.hp>0);
}
run(false,'rail-miss');
check('мост зарисован при проезде',been(LOWER_PIT.rooms[6]));
stride(322);use('сесть');run(true,'rail-run');
check('срезаны все мешки',q.bags===3);
hereAt(322,B);use('вызвать');testStep(335);check('вызван состав',q.s==='rest'&&q.end===0&&q.x===322);
hereAt(2526,B);use('вызвать');testStep(336);
check('отозван',q.end===1);
hereAt(2282,B);use('спуститься');check('под эстакадой',waitFor(()=>P.state==='move'&&rn(P.y)===-D,189));
stride(1298);stillShot('rail-cache');stride(554);use('подняться');
check('вышел на запад',waitFor(()=>P.state==='move'&&rn(P.y)===-B,248));stride(322);
for(const [a,z] of gaps)for(const d of [1,-1]){
  const x=d>0?a-9:z+9;
  hereAt(x,rail.at(x));
  I.kl=d<0;I.kr=d>0;I.press('jump');testStep(2);I.release('jump');
  waitFor(()=>!P.air&&(P.state==='land'||P.state==='move'),101);
  I.kl=I.kr=false;
  check('пешком через пролом '+x,!P.air&&Math.abs(rail.at(P.x)+P.y)<4&&(d>0?P.x>z:P.x<a));
}
hereAt(1819,rail.at(1819));I.kr=true;testStep(51);I.kr=false;testStep(24);check('падение на нижний путь',P.y===-D&&!P.air);
