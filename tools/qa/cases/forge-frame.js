/* В прыжке, на замахе и под струёй лавы глаза, волосы и клинок Сурта остаются в кадре, в обе стороны. */
G.taken.jump=G.taken.parry=G.taken['guide-forge']=1;
G.fires.fill(true);G.lv={hp:9,st:5,str:8};
await testPlace("forge",2922);G.roam=true;
const s=northR(),f=G.foes.find(v=>v.saga==='surt');
G.foes=[f];BAG.arms.push('winter');
use('Войти');check('арена',waitFor(()=>G.inBoss&&P.state==='move'&&f.state==='move',290));
wield('winter');
const draw=g.drawImage;let head,tip,crown,dark=1;
g.drawImage=function(src,x,y,...args){
 const a=sagaLordArt.rig(f)?.a;
 if(src===HS.cv&&!args.length)dark=Math.min(dark,g.globalAlpha);
 if(a&&src===a.cv){
  const m=g.getTransform(),Y=q=>(m.b*(x+q[0])+m.d*(y+q[1])+m.f)/V.q;
  head=Y(a.head);tip=a.tip?Y(a.tip):99;
  const at=a.buf.d.findIndex(c=>c!==0);crown=at<0?99:Y([at%a.buf.w,Math.floor(at/a.buf.w)]);
 }
 return draw.call(this,src,x,y,...args);
};
const tight=V.h<160;
for(const face of [-1,1])for(const [key,two,far] of [['chop',0,70],['wrench',0,70],['hop',0,40],['dip',0,150],['cutC',1,80],['wheel',1,170],['crown',1,120],['relight',1,90]]){
  const x=face<0?3331:3198;duelClear();
  Object.assign(f,{x,y:ground(x),face,phase:two?2:1,snapped:!!two,flame:two&&key!=='relight'?1:0,brand:two&&key!=='relight'?1:0,barehand:false,temp:.3,rimeUntil:0,poise:f.poiseMax,lift:0,outAt:f.duelT});
  f.begin('recover',2);hereAt(x+face*far);P.face=-face;P.inv=99;testStep(50);f.begin('move',1);
  duelGo(f,key);f.surge=9;let eyes=999,blade=999,hair=999,left=false;
  for(let i=0;i<300;i++){testStep();if(i>8&&f.state==='move'){left=true;break;}head=tip=crown=undefined;drawFrame(1/60);if(head===undefined)continue;eyes=Math.min(eyes,head);blade=Math.min(blade,tip);hair=Math.min(hair,crown);if(hair===crown&&i%7===0)__save(cv,'forge-frame-'+key+face);}
  check('приём окончен '+key,left);
  check('глаза в кадре '+key+' '+face+' '+rn(eyes),tight||eyes>14);
  check('клинок и волосы в кадре '+key+' '+face+' '+rn(blade)+' '+rn(hair),tight||blade>=-3&&hair>=-2);
}
check('надписи боя просвечивают',dark>.3);
g.drawImage=draw;
