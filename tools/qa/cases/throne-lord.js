G.taken.jump=G.taken.parry=G.taken['guide-throne']=G.taken['house-snorri']=1;
G.fires.fill(true);G.lv={hp:7,st:5,str:4};
G.taken.watchRest=G.taken["tale-throne"]=1;await testPlace("throne",116);BAG.arms.push("dawn");wield("dawn");G.god=false;P.hp=P.chip=maxHp();P.st=maxSt();P.flasks=flaskMax();
const A=LASTHALL,T=G.taken,s=northR(),v=s.watch,N=NIGHTWATCH;

const k=G.foes.find(f=>f.boss);
function tap(key){I.press(key);I.release(key);}
hereAt(FOGX-38);
check('сам король',k instanceof RuneKing&&!KF.k&&!KF.on&&k.state==='back');
use("Войти");check("вошёл",waitFor(()=>G.inBoss));

let rolls=0,swings=0,last='',hp=maxHp(),seen=new Set(),drinks=0,p=0;
function snap(tag){if(!seen.has(tag)){seen.add(tag);stillShot('throne-fight-'+tag);}}
for(let i=0;i<11000&&!k.dead&&P.hp>0;i++){
 const a=k.atk,range=Math.abs(P.x-k.x),d=Math.sign(k.x-P.x)||1,state=k.state,m=P.state==='move'&&!P.air&&!P.drag;
 const hazard=KFX.pil.find(q=>q.t<q.T+.16&&P.x>=q.a-5&&P.x<=q.z+5);
 const danger=KFX.arr.some(q=>!q.back&&!q.hit&&(P.x-q.x)*q.vx>0&&Math.abs(q.x-P.x)<74)||
    KFX.wave.some(q=>!q.back&&!q.hit&&(P.x-q.x)*q.dir>0&&Math.abs(q.x-P.x)<65)||
    KFX.quake.some(q=>!q.hit&&Math.abs(q.x-P.x)<33&&q.dir*(P.x-q.x)>0)||
    KFX.hail.some(q=>!q.s&&Math.abs(q.x-P.x)<29&&q.T-q.t<.21)||
    KFX.mine.some(q=>q.boom>.14&&Math.abs(q.x-P.x)<36)||KFX.chain?.s==='fly'&&range<127;
 const threat=state==='atk'&&((a.from<4&&range<(a.hi||135)+50&&a.from-k.t<.19&&k.t<a.to&&a!==KRA.stance)||
   a===KRA.pulse&&range<97&&k.t>.30&&k.t<.57||a===KRA.chain&&range<200&&k.t>.52&&k.t<.65);
 let walk=range>35?d:0;
 if(state==='soar'){
   walk=hazard&&!k.aid?(hazard.a<ARENA.x0+13?1:hazard.z>ARENA.x1-13?-1:P.x>=(hazard.a+hazard.z)/2?1:-1):0;
   if(hazard&&k.t>1.55)snap('sky');
   if(k.saved)snap('aid');
 }else if(state==='wrath'&&k.t>1.3&&k.t<1.78)walk=d;
 I.kr=walk>0;I.kl=walk<0;
 if(m)P.face=d;
 if(m&&P.st>0&&(threat||danger||state==='wrath'&&k.t>1.56&&k.t<1.8&&range<151)){
   I.kr=d>0;I.kl=d<0;tap('roll');rolls++;
 }else if(m&&P.hp<maxHp()*.62&&P.flasks&&(state==='wrath'&&k.t<.62||state==='soar'&&k.t<.86||state==='reel'||state==='kneel'&&k.t<1.18||state==='recoil'&&k.t<.39||range>177&&!danger)){
    tap("heal");drinks++;
 }else if((m||/^atk/.test(P.state))&&P.st>(k.stunned()?1:42)&&i%4===0){
   if(range<55&&['write','recoil','reel','kneel'].includes(state)){tap('light');swings++;}
   else if(m&&state==='idle'&&range<51&&P.st>53&&k.cool>.13){tap('heavy');swings++;}
   else if(m&&state==='atk'&&range<52&&k.t>(a.to||5)+.1&&!k.plan.length&&a!==KRA.stance&&P.st>57){tap('light');swings++;}
 }
 testStep();
 if(i%19===0)drawFrame(.045);
 if(k.wr?.echo&&k.wr.u>.51)snap("echo");
 if(k.state==='wrath'&&k.t>1.81)snap('wrath');
 if(KFX.pil.some(q=>q.t>q.T))snap('pillars');
 if(P.hp!==hp||i%420===0){
   console.log(i,'герой',P.hp|0,P.st|0,P.flasks,P.state,P.x|0,'король',k.hp,k.phase,k.state,k.atk?.id,k.wr?.k,k.x|0,k.breaks,k.replies);
   hp=P.hp;
 }
}
I.kl=I.kr=false;
console.log(rolls,'перекатов',swings,'взмахов',drinks,'из рога;',k.breaks,'рун сорвано',k.replies,'ответов');
snap("last");
check("три фазы без бессмертия",!G.god&&k.dead&&k.phase===3&&P.hp>0);
check("письмо и ответ",k.breaks>=1&&k.replies>=1);
check("победа",!KF.won&&!KF.over&&G.won.throne&&T.lastKing&&T["slain-lordking"]);
testStep(165);snap('gems');testStep(162);snap("seat");
check("свободный трон",!G.inBoss&&k.gone&&KFX.k===null&&P.inv<3);
stride(A.seat);use("Судьба Чертога");check("выбор",G.mode==='saga'&&SAGA_SHEET.kind==='north-vow'&&curUi().textContent.includes('Остаться у огня'));
