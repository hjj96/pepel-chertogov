function check(msg,v){if(!v)throw Error(msg+' '+LAND.id+' at '+rn(P.x)+','+rn(P.y)+' '+P.state+' '+G.mode+' '+(G.prompt?.s||''));else console.log('ok',msg);}
function press(k){I.press(k);I.release(k);testStep();}
function use(part){prompts();check('действие '+part,G.prompt&&G.prompt.s.toLowerCase().includes(part.toLowerCase()));press('use');}
function waitFor(fn,n=320){for(let i=0;i<n&&!fn();i++)testStep();return fn();}
async function travelTo(id){
 for(let i=0;i<380&&(LAND.id!==id||G.trans||P.state!=='move');i++){ if(G.travel||G.trans?.wait){await new Promise(r=>setTimeout(r,3));i--;continue;}testStep();}
 check('пришёл '+id,LAND.id===id&&!G.trans&&P.state==='move'&&G.mode==='play');
}
function hereAt(x,h){P.x=x;P.y=h!=null?-h:ground(x);P.face=1;P.safe=x;P.safeY=P.y;P.air=false;P.vx=P.vy=0;P.skip=P.left=null;G.cam.x=camAt(x);G.cam.h=DEEP?-P.y:heightAt(x);P.camH=G.cam.h;P.lag=0;G.banner=null;G.shake=0;G.ft+=.15;pSet('move');testStep(2);prompts();}
function stride(x,n=1300){let dir=Math.sign(x-P.x),last=0;I.kl=dir<0;I.kr=dir>0;for(let i=0;i<n&&dir*(x-P.x)>3;i++){testStep(1);last=i;} I.kl=I.kr=false;testStep(10);check('дошёл '+x,Math.abs(P.x-x)<12&&P.state==='move');}
function clickText(s){let b=[...curUi().querySelectorAll('button')].find(v=>v.textContent.toLowerCase().includes(s.toLowerCase())&&!v.disabled&&!v.hidden);check('кнопка '+s,!!b);b.click();}
function stillShot(n){G.banner=null;G.tip=null;G.hint=null;G.cards=[];for(let i=0;i<3;i++)drawFrame(.045);testShot(n);}
G.god=true;G.calm=false;
function combat(fn,done,n=2800){
  let swings=0;
  for(let i=0;i<n&&!done();i++){
    const f=fn(),d=f?Math.sign(f.x-P.x):0,dist=f?Math.abs(P.x-f.x):0;P.face=d||1;
    I.kl=dist>31&&d<0;I.kr=dist>31&&d>0;
    if(f&&dist<50&&i%19===0&&P.st>20){I.press('light');I.release('light');swings++;}
    testStep();if(i%25===0)drawFrame(.035);
  }
  I.kl=I.kr=false;
  console.log('взмахов',swings);
}
const closest=a=>a.filter(f=>!f.dead).sort((a,b)=>Math.abs(a.x-P.x)-Math.abs(b.x-P.x))[0];

// Связные части запечённого слоя. Прозрачный пиксель разрывает прямую,
// по диагонали достаточно касания угла. Координаты id() — как у героя.
function testParts(cv,up=WORLD_UP,offset=0){
  const w=cv.width,h=cv.height,d=cv.getContext('2d').getImageData(0,0,w,h).data;
  const map=new Int32Array(w*h),colour=(x,y)=>d[4*(y*w+x)+3]>=32;
  const floor=Int32Array.from({length:w},(_,x)=>up+rn(ground(x+offset))-1);
  let m=0,all=[];
  const id=(x,y)=>map[y*w+x],mark=(x,y)=>map[y*w+x]=m;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    if(!colour(x,y)||id(x,y))continue;
    let pile=[x,y],sz=0,x0=x,x1=x,y0=y,y1=y,weighted=0;
    ++m;mark(x,y);
    while(pile.length){
      const b=pile.pop(),a=pile.pop();
      sz++;x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,b);y1=Math.max(y1,b);
      if(b>=floor[a])weighted++;
      for(let j=Math.max(0,b-1);j<=Math.min(h-1,b+1);j++)for(let i=Math.max(0,a-1);i<=Math.min(w-1,a+1);i++)
        if(!id(i,j)&&colour(i,j)){mark(i,j);pile.push(i,j);}
    }
    all.push({m,sz,weighted,x0,x1,y0:y0-up,y1:y1-up});
  }
  return {all,id:(x,y)=>id(x,up+y)};
}
