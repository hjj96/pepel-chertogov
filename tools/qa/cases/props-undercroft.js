// Соляная перегородка. Из tools/qa запускайте с FRAMES=1
// node run.cjs props-undercroft undercroft keeper
const {B,C,saltX,ranveig}=UNDER;
G.taken.jump=1;
await testPlace('undercroft',saltX+42,'move',-B);
G.foes=[];
const wall=wallBy('cellar-salt'),p=G.props.find(p=>p.once==='saltBreach');
const toLeft=()=>blocked(saltX+42,saltX-42,-B);
const shot=name=>{
  G.cam.x=camAt(saltX)+.3;G.cam.h=B+12.6;G.banner=G.tip=G.hint=null;G.cards=[];
  air=roomAir(6);updRooms(.45);
  testShot('props-cellar-'+name);
};
check('преграда и высота',p.s==='ok'&&p.x===saltX&&p.hp===4&&p.y===-wall.h0&&p.h===wall.h1-wall.h0);
check('разрушение без добычи',!p.loot&&p.K.mat==='stone'&&p.K.hp===KIND.wall.hp);
for(let h=1;h<=p.h;h++)if(!p.raw.get(p.ax,p.ay-h))throw Error('разрыв кладки на '+h);
testStep(17);shot('0');
const hit=h=>smite(saltX-1,saltX+1,p.y-h-1,p.y-h,-1,1);
check('над карнизом',hit(p.h+2)===0&&p.hp===4);
for(const [i,h] of [1,p.h-1].entries()){
  check('скол на высоте '+h,hit(h)===1&&p.hp===3-i&&p.s==='ok'&&!wall.off&&toLeft()>wall.x1);
  testStep(28);shot(String(i+1));
}
P.face=-1;I.kl=true;
press('jump');testStep(8);
check('удар в движении',P.air&&P.y<-B-24);
press('light');
for(let i=0;i<34;i++){
  testStep();
  if(i===8||i===19)shot('air-'+i);
  if(!wall.off&&P.x<=wall.x1)throw Error('прошёл раньше времени');
}
I.kl=false;check('пробил стену на лету',p.hp===0&&P.x<saltX);
testStep(56);shot('3');
check('перегородка сломана',p.s==='gone'&&G.taken.saltBreach&&wall.off&&toLeft()===saltX-42);
stride(saltX-59);stride(saltX+60);
check('открытие сохранено',readSave().taken.saltBreach);
await testPlace('undercroft',saltX+45,'move',-B);G.foes=[];
check('после возвращения',wallBy('cellar-salt').off&&!G.props.some(q=>q.once==='saltBreach'));
testStep(22);shot('4');
for(const d of [-1,1]){
  hereAt(ranveig+34*d,C);testStep(5);prompts();
  check('Свечница со стороны '+d,G.prompt?.s==='Свечница'&&G.prompt.x===ranveig);
}
