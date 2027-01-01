for(const k of Object.keys(REFUGE_FOLK))G.taken['house-'+k]=1;
await testPlace("refuge",570);G.embers=50000;G.taken.ironOre=8;G.taken.offerings=12;
for(const [id,n] of Object.entries(REFUGE_FOLK)){
  hereAt(n.x);use(n.name);check(id+' лавка',G.mode==='saga');if(id==='una'){clickText('перешить');check('плащ',P.L.sewnScarlet);}
  if(id==='gudrun'){clickText('отточить');check('руна',northMaster());}
  if(id==='alvis'){const old=power();clickText('закалить до');check('дамаж',power()>1.07*old);clickText('огонь');check('стихия',northBless()==='fire');}
  if(id==='leiv'){clickText('всех дверей');clickText('кошель');clickText('последнее');clickText('простить');check('лавка Лейва',G.taken.forgive);}
  if(id==='dice'){clickText('до двенадцати');clickText('хватит');clickText('к столу');}
  if(id==='raven'){clickText('хребет');check('хлыст',owns('spine'));}
  if(id==='helga'){clickText('ещё один');check('зелье',flaskMax()===4);}
  sagaClose();check('закрытие',G.mode==='play');testStep(3);drawFrame(.025);
}
const before=G.broke;for(const p of G.props)if(p.s==='ok')batter(p,1,1,{blast:true});testStep(53);check('вещи',G.broke-before>12);
const d=JSON.parse(JSON.stringify(snap()));apply(d);check('сохранения',northBless()==='fire'&&northForge()===1&&northMaster()&&P.L.sewnScarlet);
hereAt(1120);stillShot('court-all');openAtlas();for(const id of Object.keys(NORTH_PINS)){atlasSelect(id);}sagaClose();console.log('вещей',G.broke-before);
