// Кровля не пересекается с нижними зубцами настила. При обрушении
// рамка палатки остаётся на своих опорах, сундук доступен с тропы.
await testPlace("inn",3380);
G.foes=[];G.taken.jump=G.taken.parry=G.taken['guide-inn']=1;
const x=W.north.sites.find(q=>q.kind==='camp'&&q.x===3506).x;
const deck=G.props.find(p=>p.K.deck&&ledge(p.id)?.x0<x&&ledge(p.id)?.x1>x);
const c=G.chests.find(c=>c.x===3594);
check('стоянка под оружейной стойкой',deck&&c?.h);
const layer=W.back.getContext('2d'),y=rn(ground(x-40))+1;
function canopy(){
  const data=layer.getImageData(x-38,WORLD_UP+y-51,55,53).data;
  for(let col=0;col<55;col++){
    let first=0;
    while(first<53&&!data[4*(first*55+col)+3])first++;
    const u=x-38+col;
    if(u>=x-33&&u<=x+10&&first>12)throw Error('Разрыв конька '+u);
    // За частоколом палатку не видно, пока он цел: зубцов над ней больше нет.
    if(!deckPlan(deck.o))for(let j=0;j<deck.raw.h;j++){
      if(deck.raw.get(deck.ax+u-deck.x,j)&&j-deck.ay+rn(deck.y)>=y-51+first-1)
        throw Error('Кровля касается настила '+u);
    }
    if(u===x-33||u===x+10)for(let j=11;j<=51;j++)
      if(!data[4*(j*55+col)+3])throw Error('Обрыв опоры '+[u,j]);
  }
  return data;
}
const old=canopy();
function frame(tag){
  G.cam.x=camAt(x);G.cam.h=heightAt(x);G.prompt=null;
  stillShot('camp-'+tag);
}
hereAt(3397);testStep(30);frame('intact');
smash(deck,1,1.3);testStep(140);frame('fallen');
check('обе стойки и конёк остались на месте',canopy().every((a,i)=>a===old[i]));
hereAt(c.x);
check('сундук с настила доступен на земле',yOf(c)===ground(c.x)&&G.prompt?.s==='Открыть сундук');
