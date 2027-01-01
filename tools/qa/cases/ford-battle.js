G.roam=true;G.taken['guide-ford']=1;
for(const k of Object.keys(REFUGE_FOLK).concat(['tumi','ranveig']))G.taken['house-'+k]=1;
for(const a of GAOL_GUESTS)G.taken['find-prison-'+a.id]=1;
for(const a of SPINDLES)G.taken['find-web-'+a.n]=1;
G.taken.saltWidow=1;G.taken.silkSaved=3;G.taken.freed=3;await testPlace("ford",115);G.fires=FIRES.map(()=>true);
hereAt(258);
use("трубить");
const s=northR(),b=s.battle;
let calls=0,swept=0,sweptBase=0,record=0,peak=0,shots=0,crashes=0,slams=0,actors=new Set(),stood=0,stuck=0;
const seen=new Set(),shot=(key)=>{
  if(seen.has(key))return;
  seen.add(key);stillShot("ford-"+key);
};
for(let i=0;i<42000&&b.active;i++){
 const live=G.foes.filter(f=>f.waveUnit&&!f.dead);
 const f=closest(live),distance=f?Math.abs(P.x-f.x):0;
 const t=f?clamp(f.x-32,302,593):454;
 if(P.state==='move')P.face=f?Math.sign(f.x-P.x)||1:1;
 I.kl=P.x>t+15;I.kr=P.x<t-6;
 if(P.state==='move'&&f&&distance<54&&i%7===0&&P.st>20){I.press('light');I.release('light');}
 if(b.ram&&!b.ram.smash&&b.ram.x-P.x<59&&b.ram.x>P.x-34&&P.st>19&&i%8===0){I.press('light');I.release('light');}
 if(blueReady(b)&&live.length>=5&&G.prompt&&/строй/.test(G.prompt.s)){G.prompt.run();calls++;}
 if(s.line)swept=Math.max(swept,sweptBase+s.line.n);else sweptBase=swept;
 testStep();
 if(!Number.isFinite(P.x+P.y))throw Error("сбился герой");
 if(b.n>record){record=b.n;console.log('отряд',b.n,Math.floor(b.clock),b.slain,b.cracked,'чел.',b.arrived.size);}
 peak=Math.max(peak,live.length);
 if(i%300===0)drawFrame(.035);
 if(b.ram&&!b.ram.smash&&Math.abs(b.ram.x-P.x)<120){shot("chariot");slams++;}
 if(b.weather.some(q=>q.t/q.delay>.83&&q.t/q.delay<.91)){shot("rain");shots++;}
 if(b.boat>2.91&&b.boat<3){shot("sail");crashes++;}
 if(b.n===6&&b.deck.some(t=>t.u.alt>16)){shot("board");}
 if(b.n===1&&b.slain===1&&live.length>1)shot('watch');
 if(b.n===10&&live.length>=2)shot('last');
 for(const a of s.force.relief)actors.add(a.key);
 if(b.count===stood)stuck++;else{stuck=0;stood=b.count;}
 if(stuck>2400){console.log('остановка',b.count,b.n,b.spawn,P.state,P.x,live.map(f=>[f.type,Math.floor(f.x),f.state,Math.round(f.hp)]));break;}
}
I.kl=I.kr=false;
console.log('бой',b.total,b.count,b.slain,b.cracked,peak,[...actors],b.clock);
check('десять натисков, триста павших',!b.active&&b.slain===300&&b.n===10&&G.taken.fordHeld);
check('на берегу толпа',peak>=10);
check('синий строй прошёл брод',calls>=3&&swept>=12);
check('весь двор вышел на помощь',s.force.list.every(a=>b.arrived.has(a)));
console.log('видели',shots,slams,crashes,[...seen].join(' '));
check('ладья, залпы, таран, десант',shots&&slams&&crashes&&seen.has('board'));
testStep(160);stride(695);shot('after');check('близко к огню',G.prompt?.x===695);
