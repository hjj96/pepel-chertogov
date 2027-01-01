await testPlace("prison",110,"move",-GAOL.A);
const s=northR(),T=G.taken,{A,B,C:low,D}=GAOL;
G.foes=[];T.jump=T.parry=1;G.banner=null;
function leap(d,h){
  I.kl=d<0;I.kr=d>0;I.press('jump');testStep(2);I.release('jump');
  waitFor(()=>!P.air&&(P.state==='land'||P.state==='move'),104);
  I.kl=I.kr=false;testStep(13);
  check('прыжок '+h,P.state==='move'&&!P.air&&rn(P.y)===-h);
}
function descend(h){use("Спуститься");check("внизу "+h,waitFor(()=>P.state==='move'&&rn(P.y)===-h,420));}
function up(h){use("Подняться");check("наверху "+h,waitFor(()=>P.state==='move'&&rn(P.y)===-h,420));}
function chest(){use("Открыть сундук");testStep(135);check('вещи',G.chests.some(c=>c.open&&Math.abs(c.x-P.x)<25));}
stride(377);use("Поднять крышку");check('заперто',LADDERS[1].shut);
stride(611);use("Прочитать приказ");stride(646);use("взять ключ");
stride(846);leap(1,A+31);stride(914);leap(1,A+63);stride(974);chest();stillShot('gaol-upper');
stride(1092);testStep(32);stillShot('gaol-cells');stride(1122);use("Эгиль");testStep(65);stillShot('gaol-egil');check('лучник на свободе',T.freed===1&&!T.rustKeys);
stride(1764);descend(B);
stride(1555);use('ключ');stride(1341);use('воду');stride(985);use('Сигне');check('плотница',T.freed===2);stride(960);
leap(-1,B+31);stride(887);leap(-1,B+58);stride(818);chest();stillShot('gaol-store');
stride(563);stride(480);stride(377);up(A);descend(B);stride(148);descend(low);
stride(311);use("ключ");stride(494);use("воду");use('Забить клин');check('клин в нижнем пазу',T.sluicePin===low);
stride(679);for(let i=0;i<3;i++)use('Постучать');check('стена отвечает',T['tale-prison']&&T.rustKeys===2);
stride(1062);use("Торир");stride(1217);use("ключ");check('все три узника',T.freed===3&&T.rustKeys===2);
stride(1501);up(B);descend(low);
stride(1529);leap(1,low+32);stride(1587);leap(1,low+62);stride(1666);testStep(13);stillShot('gaol-gudrun');stride(1701);
use("Гудрун");clickText("Открыть камеру");sagaClose();testStep(84);check("спасена Гудрун",T['house-gudrun']&&T.rustKeys===1);
stride(1335);stride(950);descend(D);
stride(468);P.face=-1;
for(let i=0;i<6&&!T.coinWall;i++){press('heavy');testStep(88);}
check('тонкая перегородка',T.coinWall&&wallBy('coin-wall').off);stride(374);use('руду');stride(330);use('зарубки');stride(254);chest();
stride(110);up(low);descend(D);
check('открыли люки',LADDERS.every(l=>!l.shut));stride(1730);
use('разжечь');testStep(120);check("третий огонь",G.fires[northFires('prison')[2].i]);
stride(1937);stillShot("gaol-court");
check("дошёл до суда",G.prompt.s.includes('туман'));
for(const r of ROOMS)G.taken['r.'+r.id]=1;
showChart('prison');__save(CHART.cv,'gaol-map');check('материалы',VMAT.length<256);
