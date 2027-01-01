// Крыса между костром и ножом. FRAMES=1 node run.cjs props-galley
G.taken['guide-burrow']=G.taken['tale-burrow']=1;
const {C:low,rat,mousehole}=LARDER;
await testPlace("burrow",2780,"move",-low);
G.foes=[];G.bossDead=G.inBoss=false;G.passK=1;
const s=northR();
testStep(30);
const r=s.rat;
check('выход из дверцы свободен',r.x===rat&&r.x<SUPPER_HATCH-60);
function clear(){
  hereAt(2780,low);resetLife();s.mews=null;testStep(42);
}
function visit(x,goal,call){
  clear();
  hereAt(x,low);
  if(call)use('ужину');
  const w=206*V.q,h=72*V.q,strip=paper(w*2,h*5),c=strip.getContext('2d');
  const shots=x===3005?[0,2,4,6,8,10,12,16,24,32]:[0,5,10,16,24,32,40,47,56,72];
  let i=0;
  for(let n=0;n<83;n++){
    if((goal-rat)*(r.x-rat)<0||r.x<mousehole-2||r.x>SUPPER_HATCH+2)
      throw Error('крыса покинула комнату '+n+' '+r.x);
    if(shots.includes(n)){
      const ctx=[G.cam.x,G.cam.h,G.mode];
      G.cam.x=2986;G.cam.h=low;G.mode='load';drawFrame(1/60);
      c.drawImage(cv,rn((2883-V.ex)*V.q),rn((V.gy+V.eh-low-64)*V.q),w,h,i%2*w,(i>>1)*h,w,h);
      [G.cam.x,G.cam.h,G.mode]=ctx;
      i++;
    }
    testStep();
  }
  __save(strip,'props-rat-'+x);
  check('скрылась '+x,r.s==='gone'&&goal===r.x);
  if(call)check('поворот к окну',s.mews!=null&&s.time-s.mews>.92);
}
visit(2898,SUPPER_HATCH,false);
visit(3005,mousehole,false);
visit(3083,mousehole,true);
clear();hereAt(2898,low);testStep(16);
check('бежит к двери',r.s==='run'&&r.x>rat&&r.dir>0);
hereAt(3083,low);use('ужину');testStep(50);
check('услышала кота на полпути',r.s==='gone'&&r.x===mousehole);
clear();G.taken.ratking=1;hereAt(3083,low);use('ужину');testStep(87);
stride(2929);testStep(45);stillShot('props-rat-truce');
check('с королём крыс сговорились',r.s==='sit'&&r.x===rat);
stride(2910);testStep(20);stride(3083);check('остался проход',Math.abs(P.x-3083)<10);
