await testPlace("road",520);hereAt(523);stillShot('road-sign');
hereAt(555);use('Три');await travelTo("inn");testStep(96);
const s=northR();
stride(462);stillShot('inn-entry');
use('Халль');clickText('бульона');testStep(12);stride(550);
use('Зажечь');testStep(22);use('Зажечь');testStep(14);stillShot('inn-light');
check('две свечи, никто не напал',s.lamps===2&&!s.ambush);
use('Зажечь');testStep(145);stillShot('inn-night');check('засада',s.ambush&&s.ambush.foes.length===2&&!northTaleDone('inn'));
// Вплотную к краю дороги копейщик успевает закрыться от одиночных
// взмахов. Оставляем ему штатную защиту, меняем приём игрока.
combat(()=>closest(s.ambush.foes),()=>!s.ambush,900);
for(let i=0;s.ambush&&i<1900;i++){
  const f=closest(s.ambush.foes),dx=f?f.x-P.x:0;
  I.kl=dx<-28;I.kr=dx>28;
  if(f&&P.state==='move'&&Math.abs(dx)<43&&P.st>37){
    P.face=Math.sign(dx)||1;
    I.press('heavy');I.release('heavy');
  }
  testStep();
  if(i%25===0)drawFrame(.035);
}
I.kl=I.kr=false;
check('трое разбиты',!s.ambush&&northTaleDone('inn')&&owns('head:raven'));testStep(108);stillShot('inn-won');
hereAt(6005);use('осмотреть');testStep(12);stillShot('inn-amulet');use('оберег');check('оберег',G.taken.sonToken);
hereAt(479);use('Халль');clickText('Вернуть');check('вернул оберег',G.taken.sonHome&&northOre()>=2);

hereAt(2014);G.foes=[];northR().toss=.01;testStep(44);stillShot('inn-rock');hereAt(2220);stillShot('inn-height');hereAt(2960);stillShot('inn-goat');hereAt(7323);use('Золотое');await travelTo("harvest");
