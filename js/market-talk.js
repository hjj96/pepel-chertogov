'use strict';
/* Двор говорит тем же голосом, что и Старый тракт. Реплика принадлежит
   человеку, а не всему двору. Отошёл от собеседника — снова слышно озеро. */
const COURT_SAY={
  ferrier:['Носом к волне, рыцарь.','Чуть ниже причала стучат.'],
  helga:['Пахнет дымом. И морошкой.','Зелье будет к рассвету.'],
  una:['Не тяни за нитку, всё распустишь.','Шов с изнанки крепче.'],
  snorri:['Тише. Коза сдачу считает.','Железо беру на вес.'],
  gudrun:['Ледяная руна звенит. Слышишь?','Рука запомнит этот знак.'],
  ranveig:['Ближе к свету.','Чья-то свеча опять погасла.'],
  alvis:['Береги глаза, летит окалина.','Сталь поёт, пока горячая.'],
  tumi:['Пробуешь услышать седьмой?','Эхо идёт от самой воды.'],
  yorunn:['Имена на камне живут дольше.','Вечер нынче тихий.'],
  dice:['Кто следующий?','Твоя кость, твой бросок.'],
  leiv:['Что смотришь? Руки-то вот они.','Дырявый карман зашить?'],
  raven:['Дай медяшку!','Блестит! Нес-с-си!']
};
const courtGathered=()=>G.roam&&!!G.taken?.roamGather;
const courtVisit=k=>LAND.id==='refuge'&&courtGathered()&&typeof COURT_SAY[k]!=='undefined';
const courtAddresses=()=>[
  ...Object.entries(REFUGE_FOLK).map(([k,n])=>[k,n.x,n.name]),
  ['ranveig',CANDLE_SEAT,'Ранвейг'],['tumi',TUMI_SEAT,'Туми']
];
function courtGossip(k,i){
  const t=G.taken;
  if(k==='leiv'&&t.lies>=3&&!t.forgive)return i%2?'Все девяносто. Пересчитай.':'Знаю, знаю. Я тебе должен.';
  if(!i)switch(k){
    case 'una':if(!t.courtHatch)return 'Слышишь стук? У ящика на пристани.';
      if(t.scarlet)return 'Идёт тебе этот шов.';break;
    case 'ferrier':if(t.courtSong)return 'Зажжём сегодня лодочки?';
      if(!t.pierCut)return 'Кто повесил медь на мою сеть?';
      if(!t.courtHatch)return 'Кто стучит под настилом?';break;
    case 'helga':if(P.hp<maxHp()/2)return 'Сядь. Дай на рану глянуть.';
      if(t['tale-refuge'])return 'Кот-то твой опять сметану слизал.';break;
    case 'ranveig':if(G.stain?.n)return 'Вижу огни, что ты потерял.';break;
    case 'alvis':if(northForge()>=4)return 'Красиво поёт твой клинок.';break;
    case 'tumi':if(t.pierTongue&&!t.courtSong)return 'Дай-ка сюда эту медяшку!';
      if(t.lastOar)return 'Всех семерых теперь слышно.';break;
    case 'yorunn':if(t.lastOar)return 'Вот и дошла ладья.';break;
    case 'dice':if(t.ringBest===9)return 'С арены? Посмотрим, как бросаешь.';break;
    case 'leiv':if(t.forgive)return 'Больше у тебя не возьму. Честно.';break;
    case 'raven':if(t.hoodGift&&wears('head:raven'))return 'Наш! Кар-р! Свой!';
      if(northRelics())return 'Блестит! Моя доля!';break;
  }
  const lines=COURT_SAY[k];return lines[i%lines.length];
}
function courtSpeaker(s,k,bark,talk=3.45){
  s.saying={k,bark,talk};s.waitTalk=Math.max(talk+2.55,5.5);
}
function courtSpeakStep(s,dt){
  if(!s.homes)s.homes=courtAddresses();
  if(!s.chats)s.chats={};
  if(s.saying){
    s.saying.talk-=dt;
    if(s.saying.talk<=0)s.saying=null;
  }
  s.waitTalk=Math.max(0,(s.waitTalk||0)-dt);
  const a=s.homes.filter(([k,x])=>refugeHere(k)&&Math.abs(P.x-x)<71)
    .sort((a,b)=>Math.abs(a[1]-P.x)-Math.abs(b[1]-P.x))[0];
  const k=a?.[0];
  if(s.ear!==k||P.state!=='move'||P.air||Math.abs(P.vx)>40){
    s.heard=0;
    if(s.ear!==k){s.ear=k;s.greet=false;}
    return;
  }
  if(s.guest||s.befriend>0)return;
  if(!k||s.greet||s.waitTalk>0||s.saying||s.legendT>0||G.banner||G.tip||G.offer||G.cards.length)return;
  if((s.heard+=dt)<.43)return;
  s.greet=true;
  const i=s.chats[k]||0;s.chats[k]=i+1;
  courtSpeaker(s,k,courtGossip(k,i));
}
function courtVoices(){
  const s=northR();
  if(!s?.homes||G.mode!=='play'||G.banner||G.trans||P.state==='rest'||P.state==='wake')return [];
  const voices=[];
  for(const [k,x,name] of s.homes){
    if(!refugeHere(k)||Math.abs(P.x-x)>141||s.guest&&Math.abs(P.x-x)<61)continue;
    const talk=s.saying?.k===k?s.saying:null,y=ground(x),tall=k==='raven'?81:k==='dice'?47:k==='tumi'?50:k==='gudrun'?55:56;
    const u=x-V.ex,v=V.gy+V.eh+y-tall;
    if(u<textWidth(name)/2+4||u>V.w-textWidth(name)/2-4)continue;
    const n={name,x,y,tall,who:'court-'+k,talk:0,say:[],win:[]};
    if(talk&&s.legendT<=0&&!G.tip&&!G.cards.length){
      const lines=wrapText(talk.bark,128),bottom=lines.length*11+12;
      const stone=(HS.low||39)+(G.shelf||0)+4;
      if(v-bottom>=stone)Object.assign(n,{talk:talk.talk,bark:talk.bark});
    }
    voices.push(n);
  }
  // Низкая скамья и близкие лавки не должны попадать в чью-то реплику.
  const owner=voices.find(n=>n.talk>0);
  return voices.filter(n=>!owner||n===owner||Math.abs(n.x-owner.x)>=80+textWidth(n.name)/2||
    n.tall-n.y<=owner.tall-owner.y+3);
}
LANDS.refuge.voices=courtVoices;
function courtFair(desc){
  if(!G.roam)return;
  const on=courtGathered();
  desc.append(sagaBtn(on?'Распустить гостей':'Собрать всех жителей',()=>{
    if(!G.roam)return;
    G.taken.roamGather=on?0:1;
    SAGA_SHEET.pages={};
    if(LAND.id==='refuge'&&northR()){
      const s=northR();s.saying=null;s.greet=false;s.heard=0;s.chats={};
    }
    saveGame();atlasSelect('refuge');
  }),sagaNode('north-clue',on?'Все двенадцать у огня. В дороге каждый ждёт тебя на своём месте.':
    'Можно позвать на вечер и тех, кого ещё не встретил. Только в прогулке.'));
}
