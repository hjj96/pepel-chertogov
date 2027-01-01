/* Измеряем саму ближнюю стену в области шлема и корпуса на каждом такте
   перехода. Рябь, туман и след за щитом в эту маску не попадают. */
function wallCover(){
  const w=23,h=48;
  g.save();g.resetTransform();g.clearRect(0,0,w,h);
  drawHomes(x=>rn(x)-rn(P.x)+11,y=>rn(y)-rn(P.y)+h,w);
  const p=g.getImageData(0,0,w,h).data;g.restore();
  let cover=0,head=0;
  for(let i=3;i<p.length;i+=4){
    cover+=p[i];if(i<20*w*4)head+=p[i];
  }
  return Math.max(cover/(255*w*h),head/(255*w*20));
}
function move(dir,sprint=true){
  I.kr=dir>0;I.kl=dir<0;I.down.roll=!!dir&&sprint;
}
for(const id of ['delta','holm2']){
  await testPlace(id,northFires(id)[0].x);G.foes=[];G.taken.jump=1;
  for(const r of HOMES.filter(r=>r.land===LAND.id)){
    for(const dir of [-1,1]){
      const x=dir>0?r.x0:r.x1;
      for(const mode of ['run','sprint','roll','jump','turn']){
        const jump=mode==='jump',turn=mode==='turn',roll=mode==='roll';
        const start=x-dir*(jump&&x!==1147?100:43);
        hereAt(start,id==='delta'?18:undefined);testStep(45);P.st=maxSt();
        check('снаружи '+x+' '+mode,!r.k&&!r.was);
        move(dir,mode!=='run');
        let peak=0,takeoff=false,action=false,land=0,ran=false,entered=false,phase=0,count=0,shot=false;
        for(let i=0;i<140;i++){
          const u=dir*(P.x-x);
          if(!takeoff&&(jump&&u>=(x===1147?-19:-77)||roll&&u>=-30)){
            const k=jump?'jump':'roll';I.release(k);I.press(k);I.release(k);takeoff=true;
          }
          if(turn&&phase===0&&u>=3){move(-dir);phase++;}
          if(turn&&phase===1&&u<=-17){move(dir);phase++;}
          testStep();
          if(P.sprint)ran=true;
          if(takeoff&&P.state===(jump?'jump':'roll'))action=true;
          if(action&&jump&&!P.air&&!land)land=rn(P.x);
          if(r.was)entered=true;
          if(Math.abs(u)<31&&-P.y<r.under(P.x)){
            peak=Math.max(peak,wallCover());count++;
            if(__details&&!shot&&u>=-7){
              G.cards=[];G.prompt=G.banner=null;drawFrame(.016);
              __save(cv,'threshold-'+x+'-'+mode);shot=true;
            }
          }
          if(u>33&&(!jump||land))break;
        }
        move(0);testStep(47);
        check('просвет '+x+' '+mode+' '+rn(100*peak)+'%',count>8&&peak<.2&&entered);
        check('манёвр '+x+' '+mode,(ran||mode==='run')&&(!(jump||roll)||action)&&
          (!jump||Math.abs(land-x)<29)&&(!turn||phase===2));
      }
      const u=x+dir*4,ledge=LEDGES.find(l=>l.x0<u&&l.x1>u&&l.h>64);
      hereAt(u,ledge.h);testStep(44);
      check('закрыто на кровле '+u,!r.k&&!r.was);press('drop');
      let peak=0;
      for(let n=0;n<40;n++){testStep();peak=Math.max(peak,wallCover());}
      check('спрыгнул за стену '+u,peak<.2&&r.was&&r.k===1&&!P.air);
    }
  }
  for(const l of LADDERS){
    if(!HOMES.some(r=>r.land===LAND.id&&Math.min(Math.abs(l.x-r.x0),Math.abs(l.x-r.x1))<40))continue;
    hereAt(l.x,l.h0);testStep(34);
    check('у лестницы снаружи '+l.x,HOMES.every(r=>r.land!==LAND.id||!r.k));
  }
}
