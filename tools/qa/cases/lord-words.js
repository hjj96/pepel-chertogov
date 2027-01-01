// Речи в ряду имени. Реальные перекрытия ищем по холстам движка,
// включая тень букв, пять значков, одновременный урон и вторую шкалу.
G.taken.jump=G.taken.parry=G.taken['guide-twins']=1;
await testPlace("twins",486);G.met=false;G.god=true;
const s=northR(),sol=G.foes.find(v=>v.saga==='sol'),mani=G.foes.find(v=>v.saga==='mani');
use('туман');check('Диалог',waitFor(()=>G.inBoss&&sol.state==='move'&&mani.state==='move',415));
check('Первой говорит Соль',s.speech?.f===sol&&s.speech.key==='meet');
testStep(16);stillShot('twins-word');
check('Брат не перебивает',!lordSpeak(mani,'turn')&&!lordSpeak(sol,'meet'));
const line=s.speech;
testStep(115);check('Реплика погасла',G.time-line.at>line.life&&!lordSpeak(sol,'meet'));
northWound(sol,9999);
check('Тишина после утраты',s.speech?.f===mani&&s.speech?.key==='loss'&&!lordSpeak(mani,'turn')&&!lordSpeak(sol,'double'));
testStep(22);stillShot('twins-lost');
testStep(80);stillShot('twins-last');
sol.dead=false;sol.gone=false;G.foes=[sol,mani];sol.rouse();check('Сброс на новом выходе',!s.speech&&!mani.spoken.size);
check('Снова на ногах',waitFor(()=>sol.state==='move'&&mani.state==='move',100));
check('Помнит встречу',s.speech?.key==='again');
const original=g.drawImage;
let tiles=[],n=0,lines=0;
g.drawImage=function(src,x,y,...args){
  if(!args.length)tiles.push({x,y,w:src.width,h:src.height});
  return original.call(this,src,x,y,...args);
};
try{
  for(const [id,dic] of Object.entries(LORD_WORDS)){
    const dual=id==='sol'||id==='mani';
    const name=dual?id==='sol'?'Соль':'Мани':SAGA_TITLES[id];
    const f={saga:id,dual,aware:true};
    for(const key in dic){
      s.speech=null;f.spoken=null;
      if(!lordSpeak(f,key)||lordSpeak(f,key))throw Error('Повтор '+key);
      s.speech.at-=.42;lines++;
      for(const width of dual?[80,94,115,164,258]:[146,176,206,237,274])for(const count of [0,1,3,5])for(const damage of [0,987,1325]){
        tiles=[];n++;
        f.dmgT=G.t;f.lastDmg=damage;
        f.el=Object.fromEntries(ELEMS.slice(0,count).map(k=>[k,{n:.73,at:0}]));
        const y=70;
        lordCaption(f,0,y,width,name,CREAM,{elY:width<106?y-14:y-3});
        for(const [i,t] of tiles.entries()){
          const fail=(msg)=>{throw Error([id,key,width,count,damage,msg,JSON.stringify(tiles)].join(' '))};
          if(t.x<0||t.x+t.w>width)fail('Граница камня');
          if(tiles.slice(i+1).some(u=>u.y<t.y+t.h&&u.y+u.h>t.y&&u.x<t.x+t.w&&u.x+u.w>t.x))fail('Наложение');
        }
        if(width>=(dual?115:176)&&count<=1&&tiles.length<count+2+!!damage)throw Error('Пропала фраза '+id+' '+key+' '+width);
      }
    }
  }
}finally{g.drawImage=original;}
console.log(lines,'реплик и',n,'сочетаний');check('У всех есть ответ',lines>=44);
