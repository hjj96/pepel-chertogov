const fs=require('node:fs'),vm=require('node:vm');
const {JSDOM}=require('jsdom'),napi=require('@napi-rs/canvas');
const path=require("node:path");
const root=path.join(__dirname,'..','..');
const dir=process.env.FRAMES_DIR?path.resolve(process.env.FRAMES_DIR):path.join(__dirname,'frames');
const game=process.env.GAME_DIR?path.resolve(process.env.GAME_DIR):root;
const plan=process.argv[2]==='plan-frames.js';
process.chdir(plan?path.join(game,'plan'):game);
if(process.env.FRAMES)fs.mkdirSync(dir,{recursive:true});
const query={'impact-yard.js':'?practice=maul&target=shield','fires.js':'?free=1','roam-link.js':'?free=wild&fire=3&test=skip#start','arsenal-journey.js':'?free=harvest&fire=2&staff=ice'}[process.argv[2]]||'';
const dom=new JSDOM(fs.readFileSync('index.html','utf8'),{url:'https://test.local/'+query,runScripts:'outside-only',pretendToBeVisual:true});
const w=dom.window, d=w.document, W=+(process.env.WIDTH||1320),H=+(process.env.HEIGHT||720);
Object.assign(w,{innerWidth:W,innerHeight:H,ImageData:class {constructor(data,w,h){this.src=[data,w,h];this.data=data;this.width=w;this.height=h}},Path2D:napi.Path2D,console,
 matchMedia(q){return {matches:q.includes('coarse')&&!!process.env.TOUCH,addEventListener(){}}},requestAnimationFrame:()=>1,
 ResizeObserver:class {observe(){}disconnect(){}},structuredClone});
w.HTMLElement.prototype.getBoundingClientRect=function(){return {x:0,y:0,left:0,top:0,width:W,height:H,right:W,bottom:H}};
// В плане иллюстрации открываются при прокрутке.
const visible=[];
if(plan){
  Object.defineProperties(w.HTMLElement.prototype,{clientWidth:{get:()=>W},clientHeight:{get:()=>H}});
  w.IntersectionObserver=class {
    constructor(call){this.call=call}
    observe(target){visible.push(()=>this.call([{target,isIntersecting:true}]))}
    unobserve(){}
  };
}
let random=Number(process.env.SEED||1717);
w.Math.random=()=>((random=(Math.imul(random,1664525)+1013904223)>>>0)/4294967296);
const cvproto=w.HTMLCanvasElement.prototype;
for(let key of ['width','height']){
 const prop=Object.getOwnPropertyDescriptor(cvproto,key);
 Object.defineProperty(cvproto,key,{get(){return prop.get.call(this)},set(v){prop.set.call(this,v);if(this.__bitmap)this.__bitmap[key]=v||1}})
}
cvproto.getContext=function(){
 if(!this.__bitmap){
  const c=this.__bitmap=napi.createCanvas(this.width||1,this.height||1),ctx=c.getContext('2d');
  const put=ctx.putImageData.bind(ctx);ctx.putImageData=(s,...a)=>put(s.src?new napi.ImageData(...s.src):s,...a);
  for(const key of ['drawImage','createPattern']){const f=ctx[key].bind(ctx);ctx[key]=(s,...a)=>{
    // drawImage принимает и ещё не заполненный холст (первый кадр).
    if(s instanceof w.HTMLCanvasElement&&!s.__bitmap)s.getContext('2d');
    return f(s?.__bitmap||s,...a);
  }}
 }
 return this.__bitmap.getContext('2d')
};
cvproto.toDataURL=function(){return this.__bitmap.toDataURL()};
const ctx=dom.getInternalVMContext(),run=(v,file='qa')=>vm.runInContext(v,ctx,{filename:file});
// Обычные <script> делят одно пространство имён. Повторное объявление
// функции не вызывает синтаксической ошибки, а отключает действие из другой земли.
const globals=new Map();
for(const node of d.scripts) {
 const file=node.getAttribute('src'); if(!file)continue;
 let s=fs.readFileSync(file,'utf8');
 for(const [,name] of s.matchAll(/^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/gm)){
   const old=globals.get(name);
   if(old)throw Error('Повторная функция '+name+' в '+old+' и '+file);
   globals.set(name,file);
 }
 if(file==='js/main.js'||file.startsWith('assets/main-'))s=s.replace('else start(hot?.data','else self.__start=start(hot?.data');
 run(s,file)
}
const wait=async()=>{
 if(plan){while(visible.length)visible.shift()();return}
 await w.__start;for(let i=0;i<5000&&d.getElementById('load');i++)await new Promise(r=>setTimeout(r,5));run('AU.on=false;G.calm=true;gov.held=true;');};
w.__details=!!process.env.DETAILS;
w.__areas=(process.env.AREAS||'').trim().split(/[, ]+/).filter(Boolean);
w.__save=(c,n)=>process.env.FRAMES&&fs.writeFileSync(path.join(dir,n+'.png'),(c.__bitmap||c).toBuffer('image/png'));
run(`async function testPlace(id,x,state='move',y) { G.fall=null;await enterLand(id,true);setMode('play');atFire(0);P.x=x;P.y=y??ground(x);P.face=1;P.hp=P.chip=maxHp();P.safe=x;G.cam.x=camAt(x);G.cam.h=DEEP?-P.y:heightAt(x);P.camH=G.cam.h;P.air=false;G.trans=null;G.banner=null;G.fade=0;G.hint=0;G.travel=null;G.shake=0;P.vx=P.vy=0;pSet(state); }
function testStep(t=1){for(let i=0;i<t;i++){step(1/60)}}
function testShot(n,dt=.016){drawFrame(dt); __save(cv,n)}`);
wait().then(async()=>{
  const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
  if(!plan)run(read('helpers.js'),'helpers.js');
  const file=path.join('cases',path.basename(process.argv[2]));
  await run('(async()=>{\n'+read(file)+'\n})()',file);
  w.close();
}).catch(e=>{console.error(e);process.exit(1)});
