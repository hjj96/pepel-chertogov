await testPlace("burrow",96,"move",-LARDER.A);
const s=northR(),T=G.taken,{A,B,C:low}=LARDER;
G.foes=[];T.jump=T.parry=1;G.banner=null;
function hop(d,h){
  I.kl=d<0;I.kr=d>0;I.press('jump');testStep(2);I.release('jump');
  waitFor(()=>!P.air&&(P.state==='land'||P.state==='move'),104);
  I.kl=I.kr=false;testStep(13);
  check('прыжок '+h,P.state==='move'&&!P.air&&rn(P.y)===-h);
}
function descend(h){use("Спуститься");check("внизу "+h,waitFor(()=>P.state==='move'&&rn(P.y)===-h,420));}
function up(h){use("Подняться");check("наверху "+h,waitFor(()=>P.state==='move'&&rn(P.y)===-h,420));}
function chest(){use("Открыть сундук");testStep(135);check('вещи',G.chests.some(c=>c.open&&Math.abs(c.x-P.x)<25));}
function cut(x,d=1){
  stride(x);P.face=d;press('light');testStep(74);
}
stride(416);hop(1,A+31);stride(491);hop(1,A+64);
cut(547);check('сухарь',T['dish-loaf']);
stride(682);chest();stillShot('larder-bread');
stride(1248);use("Поднять крышку");check('заперта лестница',LADDERS[1].shut);
stride(1520);testStep(84);stillShot('larder-rain');
stride(2023);hop(1,A+33);stride(2090);hop(1,A+65);stride(2154);use('дар');
stride(2364);descend(B);stride(2452);stillShot('larder-cord');
cut(2456);check("петля",T.openPantry&&wallBy('dry-room').off);
stride(2641);use('Лейв');clickText("позвать");sagaClose();testStep(56);check('Лейв',T['house-leiv']);stillShot('larder-closet');
cut(2581,-1);check('сливы',T['dish-plum']);
stride(1420);use('разжечь');testStep(128);check('огонь коптильни',G.fires[northFires('burrow')[1].i]);
stride(1248);up(A);descend(B);
stride(1088);use('поднять крышку');check('заперт второй люк',LADDERS[3].shut);
stride(732);hop(1,B+32);stride(799);hop(1,B+64);stride(856);chest();stillShot('larder-fish');
cut(688,-1);check('соль',T['dish-cellar']&&larderList().length===0);
stride(361);use('заглянуть');testStep(17);stillShot('larder-kitten');testStep(54);use('погладить');check('кот',T['tale-burrow']);
stride(150);descend(low);
cut(541);testStep(136);check('укатился',s.cheese.gone);
stride(1088);up(B);descend(low);
stride(1517);hop(1,low+30);stride(1618);hop(1,low+61);stride(1712);hop(1,low+62);stride(1826);chest();stillShot('larder-spices');
stride(1961);hop(-1,low+30);stride(1886);hop(-1,low+62);stride(2347);use('руду');stride(2821);use('испечь');check('пирог',T.plumSupper);use('разделить');testStep(67);stillShot('larder-pie');
stride(2910);use('разжечь');testStep(130);check('огонь',G.fires[northFires('burrow')[2].i]);
stride(3140);stillShot("larder-doom");
check('люки',LADDERS.every(l=>!l.shut));
check("дошёл до Поварихи",G.prompt.s.includes('туман'));
for(const r of ROOMS)G.taken['r.'+r.id]=1;
showChart('burrow');__save(CHART.cv,'larder-map');check('материалы',VMAT.length<256);
