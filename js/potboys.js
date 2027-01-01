'use strict';
/* Дежурные по кухне. Риг и мимика лесного тролля. Колпаки, столярные
   рукояти, рукава, пояс и деревянные пуговицы строятся теми же гранями,
   что плечи и пальцы. Голова вращается под убором вместе с завязками. */
const POTBOY_MESH=(()=>{
  const C=Object.fromEntries(['milk','iron','bronze','ham','woad','patina','oak','coal'].map(k=>[k,vmat(KITCH[k].slice(1))]));
  const coat=[C.milk,C.woad,C.ham,C.patina,C.coal],cap=[C.milk,C.bronze,C.ham,C.woad,C.iron];
  function capOf(c){
    moHead(c);
    const n=c.L.shift,hat=cap[n],B=c.at,r=n===0?17:n===1?19:16;
    const ring=(y,w,a,b=0)=>({c:B(a,y,b),p:Array.from({length:14},(_,j)=>{
      const t=TAU*j/14;
      return B(a+w*Math.cos(t),y+.86*Math.cos(t),b+w*Math.sin(t)*.83);
    })});
    const p=n===0?[[0,15,0],[-7,17,0],[-11,21,-4],[-18,19,-7],[-20,11,-8],[-21,3,-8]]:
      n===1||n===4?[[0,r,-1],[-2,17,-1],[-9,15,-3],[-13,11,-3],[-14,4,-3]]:
      [[0,r,0],[-6,16,-3],[-12,14,-4],[-17,8,-9],[-18,2,-14]];
    volLoft(p.map(([v,w,u])=>ring(v-14,w,u,3)),hat,{jit:.37,seed:147});
    for(const [v,k] of [[-13,C.iron],[-14,hat],[-17,n?C.bronze:C.ham]]){
      const size=r+(v===-17?0:1);
      volLoft([ring(v,size,0,3),ring(v-1.6,size+.5,0,3)],k,{v:v===-17?.8:0});
    }
    if(n===0){
      for(const i of [-12,-6,1,7,12])volStrand(B(i,-21,18),B(i-3,-31,17),1,.7,C.milk,.7);
    }else if(n===2||n===3){
      const anchor=B(-15,-13,7),t=G.ft;
      for(const d of [-1,1]){
        const v=B(-19+d*2,-8,8),q=B(-22+d*4+Math.sin(t*2)*2,6+d*3,11);
        volBar(anchor,v,3,2.5,hat);volBar(v,q,2,1.3,hat);
      }
    }else for(let j=0;j<4;j++){
      const a=B(j*7-13,-15,18);
      volStrand(a,[a[0]+1,a[1]+1,a[2]],1,1,MO.i,.7);
    }
  }
  function apron(c){
    const {B,L,p}=c,n=L.shift,thread=n===0?C.ham:C.milk;
    const ring=(u,z)=>({c:B(u,0,0),p:RING8.map(([a,b])=>B(u,a*7*z,b*8.46*z))});
    volKilt(c,coat[n],{t:.05,r:[7.1,7.3,8.2],len:6.8,long:3,mid:.4,wide:.3,
      rag:1,seed:9+n,fold:.61,thigh:5,sway:[Math.sin(G.ft)*1.5,0]});
    volLoft([ring(-.11,.96),ring(-.1,1),ring(.06,1),ring(.08,.99)],C.oak,{v:-.1});
    for(const t of [-.09,.055])volLoft([ring(t,1.012),ring(t+.017,1.014)],C.bronze);
    const patch=[B(.19,7,6),B(.45,6.6,6),B(.54,5.6,8),B(.26,5.4,8)];
    const z=patch[2][2]+1.5;
    volSlab(patch,z,1.3,.51,n?C.milk:C.patina);
    for(const t of [.18,.4,.65,.82]){
      const q=B(t,t<.5?8:6.5,3.8);
      volStrand(q,[q[0]+1.6,q[1]+.5,q[2]+2.5],1.6,1.96,C.bronze,.5);
    }
    for(const d of [-1,1]){
      const row=[B(.03,6,d*6),B(.29,8,d*5.2),B(.53,7.8,d*5.6),B(.89,5,d*6),B(1.14,0,d*7)];
      for(let j=0;j<row.length-1;j++)volBar(row[j],row[j+1],.86,.86,thread);
    }
    if(p.rock){
      const {E2,H2}=c.R,dx=H2[0]-E2[0],dy=H2[1]-E2[1],l=Math.hypot(dx,dy)||1;
      const a=H2[0]+lerp(dx/l*9,7,p.gk||0),b=H2[1]+lerp(dy/l*9,p.dishY,p.gk||0),z=c.zh2;
      const glaze=[C.woad,C.patina,C.iron][(n+2)%3];
      for(const [u,w,k] of [[0,11,glaze],[2,13,C.milk],[3,10.5,glaze],[4,8,C.milk],[5,7,glaze],[6,2,C.milk]]){
        const edge=Array.from({length:14},(_,j)=>[a+Math.cos(j*TAU/14)*w,b+Math.sin(j*TAU/14)*w]);
        volSlab(edge,z+u,1,.6,k);
      }
    }
  }
  function tool(c,H,wa,wl,z){
    const n=c.L.shift,s=Math.sin(wa),f=Math.cos(wa);
    const P=(u,j=0,d=0)=>[H[0]+u*wl*f-s*j,H[1]+u*wl*s+f*j,z+d];
    volBar(P(-13),P(61),2.95,2.4,C.oak);volBar(P(-14),P(-11),4,4,C.bronze);
    for(const i of [6,10,14,18])volBar(P(i),P(i+1.6),3.1,3.1,MO.c);
    if(n===0||n===3){
      const a=(u,r)=>({c:P(u),p:Array.from({length:12},(_,i)=>P(u,Math.cos(i*TAU/12)*r,Math.sin(i*TAU/12)*r))});
      volLoft([a(19,5),a(21,9),a(54,9),a(56,5)],n===0?MO.c:C.oak);
      for(const i of [24,51])volLoft([a(i,9.3),a(i+2,9.3)],C.bronze);
      for(const j of [1,3,6])volLine([P(28,j,Math.sqrt(81-j*j)),P(48,j,Math.sqrt(81-j*j))],MO.w,3,.83);
      volBar(P(59),P(65),3.4,4.4,MO.c);
    }else if(n===1){
      for(const [v,w,h,k] of [[0,15,4,C.iron],[3,16,2,C.bronze],[5,14,2,C.iron],[6,10,2,MO.i]]){
        const edge=Array.from({length:17},(_,j)=>P(53+Math.cos(j*TAU/17)*w,Math.sin(j*TAU/17)*w));
        volSlab(edge,z+v,h,1.3,k);
      }
    }else{
      const k=n===2?MO.i:C.bronze;
      volSlab([P(30,-3),P(65,-3),P(65,13),P(47,15),P(30,11)],z,4,1.6,k);
      volSlab([P(30,9),P(48,13),P(65,11),P(66,15),P(47,17),P(30,13)],z+3,1,.64,C.milk);
      for(const j of [36,56,61])volStrand(P(j,1,5),P(j,2,5),1.25,1.25,C.bronze,.51);
    }
  }
  return coat.map((material,shift)=>{
    const mesh={...LOOK.mosstroll.mesh,seed:123+shift,head:capOf,dress:apron,tool,
      skin:material,moss:null,hide:false,armMoss:null,armSkin:i=>i<=3?material:MO.s};
    return {...LOOK.mosstroll,shift,k:[2.19,2.14,1.98,2.07,2.25][shift],headX:4,mesh};
  });
})();

const LARDER_CRIES=['Где моя опара?','Не шурши!','Кто сел на лук?','Ещё пять крошек…','Размелю в муку!'];
class Potboy extends SleepTroll{
  constructor(x,on,n,state,face,keepTo){
    super(x,{on,state,face,keepTo,northKind:'troll',hpMax:[342,249,236,295,390][n],
      slow:1.13,speed:[28,32,36,32,39][n],mid:40,high:101,souls:[330,250,242,300,410][n],
      throwT:1.8+n*.26,poiseMax:[65,49,41,58,77][n],sight:199,
      title:['Пекарь','Старший брат','Младший брат','Подмастерье','Мельник'][n]});
    this.galley=n;this.L=POTBOY_MESH[n];this.ear=0;this.quip=0;this.pace=n===3?1.31:1;
    northTrollRig(this,[65,69,66,65,66][n],[57,59,54,55,61][n],[10,16,17,10,17][n]);
    this.t=n===3?2.16:0;
  }
  sees(){return this.state!=='row'&&!larderCover()&&super.sees();}
  called(){if(this.state==='row'||this.rowTarget)return;super.called();}
  rouse(){
    if(this.state!=='sleep')return;
    this.aware=true;this.set('getoff');this.ear=1;
    snd('growlB',this.x,.92);shake(1.7);
    larderDust(this.x,this.y-41,this.galley?KITCH.chive:KITCH.milk);
    FX.text(this.x,this.y-75,LARDER_CRIES[this.galley],C.gold[2]);
  }
  faceOff(){
    if(this.dead)return;
    this.aware=true;this.rowTarget=null;this.quip=0;this.vx=0;this.face=this.toP();
    this.set('alert');this.t=this.galley===1?.63:0;
    this.cool=this.galley===1?.3:2;
  }
  returnedDish(){
    // Уже выпустил тарелку. Бросок брата и посуда с потолка
    // сюда не попадают. Слово за каждым братом лишь однажды.
    this.duckDish=G.t;
    const n=this.galley;
    if(this.protested||n!==1&&n!==2||!northAside(this,'plate-'+n))return;
    this.protested=true;
    FX.text(this.x,this.y-123-(this.up||0),n===1?'Я ж её вымыл!':'Я больше не буду!',C.gold[2]);
    snd('mumble',this.x,n===1?.79:1.13);
  }
  trim(p,s){
    super.trim(p,s);
    const n=this.galley;
    if((s==='hurl'&&this.done)||s==='chase'){
      const age=G.t-(this.duckDish??-9);
      if(age>=0&&age<.69){
        const k=smooth(age/.19)*(1-smooth((age-.45)/.24));
        // Старший тянется поймать блюдо, младший прикрывает
        // нос локтем. Остальные инстинктивно зажмуриваются.
        p.nod+=k*[16,-12,28,21,-9][n];p.ln-=k*[3,0,9,6,2][n];
        p.jaw=lerp(p.jaw,n===3?.15:.85,k);
        p.lid=1-k*(n===1?.21:.96);
        p.bx=lerp(p.bx,n===1?17:14,k);p.by=lerp(p.by,n===1?1:-2,k);
      }
    }
    if(s==='atk'&&!this.done&&this.atk.anim==='mSmash'&&this.t>this.atk.to){
      // Из расколотой доски тесак мельника выходит со второго рывка.
      const t=this.t-this.atk.to;
      if(n===4){
        const k=smooth(t/.12)*(1-smooth((t-.58)/.28)),pull=.5-.5*Math.cos(t*21);
        p.ln+=k*6;p.nod+=k*16;p.ax+=k*3;p.wa=lerp(p.wa,9-pull*13,k);
        p.ay+=k*(4-2*pull);p.jaw+=k*pull*.68;
      }
    }
    if(s==='chase'&&this.lost>0&&n===3){
      // Подмастерье клюёт носом, едва рыцарь скрылся за кувшином.
      const k=smooth(this.lost/.49);
      p.lid=1-k;p.nod+=k*31;p.ln+=k*5;p.jaw+=k*.34;
    }
    if(s!=='hurl')return;
    // Поднимает тарелку за обод, перед броском доворачивает кисть.
    // При разном росте центр всё равно проходит через (39, −78).
    const t=this.t,near=t<.8;
    const w=near?smooth((t-.25)/.17)*(1-smooth((t-.54)/.16)):
      smooth((t-1.08)/.10)*(1-smooth((t-1.2)/.13));
    p.dishY=near?-2:-7;
    p.gk=w;p.g2x=near?36:32;p.g2y=near?-12:-71;p.up2=w;
    if(!near)p.hy-=w*(2.3-this.L.k)*2;
  }
  hurt(o){
    const was=this.state==='row'||this.rowTarget;
    if(was)larderFeud(northR(),this);
    return super.hurt(o);
  }
  attackTick(a){
    super.attackTick(a);
    if(this.state!=='atk'||this.done||this.t<=a.to||this.flour)return;
    if(this.galley===0&&a.anim==='mSmash'){
      this.flour=true;
      larderDust(this.x+this.face*(a.reach-17),this.y-6,KITCH.milk);
    }
    if(this.galley===2)this.plan.length=0;
  }
  begin(a,...rest){
    // Стоящего за щитом мельник пробует достать тесаком сверху.
    // Первый замах длиннее, второй удар в связку не добавляем.
    if(this.galley===4&&P.state==='block'&&a===MT.sweep)super.begin(MT.smash);
    else super.begin(a,...rest);
  }
  start(a){
    this.flour=false;
    // Утварь короче лесной палицы. Дробит посуду, но не пускает
    // сквозь пол земляную волну с верхнего яруса на нижний.
    super.start(a===MT.kick?{...a,dmg:14}:{...a,dmg:a===MT.sweep?19:28,
      reach:[116,117,107,111,125][this.galley],dash:a===MT.sweep?[.7,.88,131]:[1,1.2,142]});
  }
  tossAt(f){
    this.vx=0;this.rowTarget=f;this.throwT=5.1;this.set('hurl');
  }
  update(dt){
    if(this.dead){super.update(dt);return;}
    this.quip=Math.max(0,this.quip-dt);
    if(this.state==='row'){
      this.base(dt);this.vx=0;
      const d=this.dist();
      if(!larderCover()&&Math.abs(P.y-this.y)<69&&
        (d<43||d<92&&noisy()||d<68&&P.air))larderFeud(northR(),this);
      return;
    }
    if(this.state==='sleep'){
      this.base(dt);this.vx=0;
      if(this.state!=='sleep'||P.state==='die'||this.dist()>340)return;
      const c=this.t*this.pace%3.8,d=this.dist();
      if(c<this.pace*dt)snd('snoreIn',this.x,.38);
      if(c>=1.94&&c<1.94+dt*this.pace)snd('snoreOut',this.x,.34);
      if(c>1.82&&c<2.66&&Math.random()<dt*11){
        const h=this.head||[this.ox+25,this.oy-31];
        part(this.wx(h[0])+this.face*14,this.wy(h[1])+6,this.face*rnd(8,24),rnd(-17,-6),rnd(.5,1.1),
          KITCH.milk[5],{g:-9,drag:1.4,floor:false,s:1});
      }
      const close=d<96&&Math.abs(P.y-this.y)<60&&!larderCover();
      const loud=close&&(noisy()||P.air||P.state==='art');
      this.ear=clamp(this.ear+dt*(loud?(MOD.hush?.71:2.1):close&&Math.abs(P.vx)>60&&!MOD.hush?.26:-.57),0,1);
      if(this.ear>=1)this.rouse();
      return;
    }
    if(this.state==='hurl'){
      this.base(dt);this.vx*=.79;
      const other=this.rowTarget;
      if(this.t<.98)this.face=other?Math.sign(other.x-this.x):this.toP();
      if(!this.g1&&this.t>.42){this.g1=true;snd('clang',this.x,.48);}
      if(!this.done&&this.t>=1.2){
        this.done=true;
        const x=other?other.x:clamp(P.x+P.vx*.21,this.keepTo[0]-107,this.keepTo[1]+107);
        larderFlight(northR(),this,x,other);
      }
      if(this.t>1.88){if(other){this.rowTarget=null;this.set('row');}else this.rest(.49,.82);}
      return;
    }
    if(this.state==='chase'){
      const d=this.dist(),buried=larderCover();
      if(d>320||Math.abs(this.y-P.y)>88||walled(this.x,P.x,this.y,P.y)||buried&&d>65){
        this.lost=(this.lost||0)+dt;
        if(this.lost>1.24){this.aware=false;this.set('back');}
        this.vx*=.85;this.base(dt);return;
      }
      this.lost=0;
      if(!token(this))this.cool=Math.max(this.cool,.26);
    }
    super.update(dt);
  }
  draw(){
    if(this.state==='row'){
      const a=this.quip>0?Math.sin(this.quip*2.35):0;
      const p={...M_IDLE};this.life(p,1.74);
      p.jaw=a*(.59+.42*Math.sin(this.quip*23));
      p.wa-=a*17;p.ax-=a*1.6;p.bx+=a*6;p.by-=a*10;
      p.nod+=a*8*Math.cos(this.quip*12);p.hdx+=a*3;p.ln+=a*5;
      this.paint(p,'row');return;
    }
    if(this.state==='sleep'){
      const p=sample('mSnooze',this.t*this.pace%3.8);
      p.ear=0;p.lid=this.ear*.54;p.nod-=this.ear*14;
      if(this.galley===0){
        p.bx=lerp(p.bx,15,this.ear);p.by=lerp(p.by,-1,this.ear);p.nod-=this.ear*13;
      }
      if(this.galley===3){p.ax+=4;p.ay+=1;p.wa-=8;p.f1x-=7;p.ln+=5;}
      this.paint(p,'sleep');this.eyes=[];return;
    }
    super.draw();
  }
}
