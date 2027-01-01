$('b-roam').click();
check('прогулка',G.roam);
function go(id){
  const list=$('roam-index');list.value=id;list.onchange();
  $('north-detail').querySelector('button.kindled').click();
}
go('twins');await travelTo('twins');
hereAt(490);use('туман');check('зашёл',waitFor(()=>G.inBoss));
hereAt(901);const a=P.x;
openAtlas();go('pass');
for(let i=0;i<24;i++)testStep();
check('герой не дёрнулся назад к туману',P.x===a&&G.trans&&G.fade>.6&&LAND.id==='twins');
await travelTo('pass');
check('нет ни захвата, ни печати',!G.inBoss&&!P.held&&!P.rope&&P.x<250);
