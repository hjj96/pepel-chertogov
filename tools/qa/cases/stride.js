G.taken.jump=G.taken.parry=1;
await testPlace("road",835);
G.foes=[];G.god=true;
const pad=$('pad');
pad.getBoundingClientRect=()=>({left:0,right:240,top:0,bottom:200});
const touch=(type,x,y,id=91,stamp,points)=>{
  const e=new Event('pointer'+type,{bubbles:true});
  Object.assign(e,{pointerId:id,clientX:x,clientY:y,pointerType:'touch'});
  if(stamp!=null)Object.defineProperty(e,'timeStamp',{value:stamp});
  if(points)e.getCoalescedEvents=()=>points;
  pad.dispatchEvent(e);
};
function reset(){I.clear();P.st=maxSt();P.stLock=0;P.coyote=0;hereAt(835);}
reset();
touch('down',100,110,91,1050);touch('move',102,82,91,1460);touch('up',102,82,91,1525);testStep();
check('Медленный снос после задержки кадра',!P.air);
reset();
touch('down',62,314,91,1100);touch('move',90,283,91,1253);touch('up',90,283,91,1308);testStep();
check('Размашистый взмах на редком кадре',P.air&&P.vx>0);
reset();
touch('down',100,110,91,2100);
touch('move',110,99,91,2280,[{clientX:104,clientY:106,timeStamp:2220},
  {clientX:107,clientY:83,timeStamp:2250},{clientX:110,clientY:99,timeStamp:2280}]);
touch('up',110,99,91,2300);testStep();
check('Короткий взмах между отсчётами одного кадра',P.air&&!I.has('drop'));
for(const d of [1,-1]){
  reset();touch('down',100,110);touch('move',100+28*d,90);
  touch('up',100+28*d,90);testStep();
  check('Свайп по диагонали '+d,P.air&&P.state==='jump'&&P.vx*d>110);
  testStep(5);I.kl=d>0;I.kr=d<0;testStep(5);
  check('Поправка в полёте '+d,P.vx*d<0&&P.vy<0);
  I.kl=I.kr=false;
  check('Приземлился',waitFor(()=>!P.air,45));
  reset();touch('down',100,110);touch('up',100+d*14,94);testStep();
  check('Скачок между двумя кадрами '+d,P.air&&P.vx*d>110);
  reset();touch('down',100,95);touch('move',100+44*d,83);touch('cancel',100,32);testStep();
  check('Горизонтальный бег и отмена касания',!P.air&&!I.stick);
}
reset();P.st=0;P.stLock=.067;press('jump');check('Ждёт дыхания',!P.air&&I.has('jump'));
check('Не потерян',waitFor(()=>P.air,8));testStep(27);press('jump');
check('Повторного толчка в воздухе нет',P.vy>0);
check('Следующий прыжок при касании земли',waitFor(()=>P.vy< -250,14));
testStep(52);check('Только два прыжка',!P.air&&!I.has('jump'));
reset();P.st=0;P.stLock=.46;press('jump');testStep(46);
check('Старое касание не оживает',!P.air&&!I.has('jump'));
reset();P.air=true;P.y-=45;P.coyote=.13;pSet('jump');testStep(6);press('jump');
check('Поздний шаг',P.vy< -270&&!P.coyote);
reset();P.air=true;P.y-=45;P.coyote=.13;pSet('jump');testStep(10);press('jump');
check('После отрыва не взлетает',P.vy>0);
reset();I.press('heavy');testStep(5);press('jump');I.release('heavy');testStep(2);
check('Прерван ранний замах',P.state==='jump'&&P.vy<0);
