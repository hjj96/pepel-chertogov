// Из tools/qa запустить FRAMES=1 node run.cjs props-mill-caravan harvest
G.god=false;
await testPlace('harvest',1510);
const spot=()=>refugeVisitors().find(([k])=>k==='snorri')[1];
const x=spot(),goat=refugeHitch(x,ground(x),false),board=ledge('harvest-deck1');
const cross=G.props.find(p=>p.k==='cross'&&p.x>x);
const chest=G.chests.find(c=>c.x===1428);
check('короб и Грохотун',x-34>board.x1+5&&goat[2]===-1&&goat[0]-40>x+34&&goat[0]+34<cross.x-7);
const wolves=G.foes.filter(f=>f.rye);
function visit(i){
  for(const d of [-1,1]){
    hereAt(x+d*25);P.face=-d;testStep(90);
    const ok=G.prompt?.x===x&&!wolves.some(f=>f.aware||f.sees())&&!G.foes.some(f=>f.aware);
    check('Снорри '+[i,d],ok);
    stillShot('props-mill-caravan-'+i+'-'+(d<0?1:2));
  }
}
visit(0);
use('Снорри');clickText('позвать');sagaClose();
check('место при следующей встрече',refugeHere('snorri')&&spot()===x);
visit(1);use('Торговать');sagaClose();
// Теперь под навесом нет лучника. При падении его сундука купец остаётся на месте.
G.foes=wolves;
smash(G.props.find(p=>p.id===board.id),1,1.3);
testStep(130);
check('на земле',!chest.h);
hereAt(chest.x+20);
stillShot('props-mill-caravan-box');
use('сундук');testStep(110);
check('открыли сундук',chest.open&&G.taken[chest.id]);
visit(2);use('Торговать');sagaClose();
stillShot('props-mill-caravan-opened');
