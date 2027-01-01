G.won.throne=true;
G.lastFire=northFires('throne')[1].i;G.fires[G.lastFire]=true;
G.taken.jump=G.taken.parry=G.taken.lastKing=1;
await testPlace("throne",LASTHALL.seat);
hereAt(LASTHALL.seat);G.god=false;

const options=[['keep','Остаться у огня'],['ash','Дать огню'],['dawn','Разомкнуть венец']];
for(const [k,s] of options){
  G.taken.ending=null;G.taken.crown=k==='dawn';G.ended=false;
  use('Судьба Чертога');taleFrame(2);
  check('нужен осколок',curUi().textContent.includes('Разомкнуть венец')===G.taken.crown);
  check('книга судьбы',G.mode==='saga'&&SAGA_SHEET.kind==='north-vow');
  if(k==='keep'){
    __save(curUi().querySelector('canvas'),'throne-choose');
    clickText('Отойти');check('не выбрал',G.mode==='play'&&!G.ended&&!G.taken.ending);
    use('Судьба Чертога');
  }
  clickText(s);
  check(k,G.mode==='end'&&G.ended&&readSave().taken.ending===k&&readSave().won.throne&&$('b-retell').hidden);
  const c=$('end-art').querySelector('canvas');
  check('формат',c&&c.width===292&&c.height===122&&c.getAttribute('aria-label'));
  for(let i=0;i<80;i++)taleFrame(.05);
  __save(c,'throne-' + k);
  check("название",curUi().querySelector('h2').textContent===NORTH_ENDS[k][0]);
  clickText('Вернуться');hereAt(LASTHALL.seat-76);stillShot('throne-aftermath-'+k);
  check('реликвия',W.hall.outcome===k&&P.hp>0&&watchPages().some(q=>q.label===NORTH_ENDS[k][0]));
  G.taken.watchRest=1;hereAt(NIGHTWATCH.ka-24);use("Проститься");
  check("прощание",NPCS[0].bark.includes(({keep:"Хранитель",ash:"весны",dawn:"Асмунд"})[k]));
  testStep(25);stillShot("throne-farewell-"+k);
  await begin(readSave());
  check('не воскрес',LAND.id==='throne'&&!G.foes.some(f=>f.boss)&&G.ended&&G.taken.ending===k);
  hereAt(LASTHALL.seat);use("Судьба");
  check('одна судьба',G.mode==='end'&&TAILPIECE.tag===k);
  clickText('Вернуться');testStep(3);
}
