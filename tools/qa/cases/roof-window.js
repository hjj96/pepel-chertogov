// Меняем размер сцены в той же сессии, в том числе при повороте телефона.
const stage=document.getElementById('stage'),bounds=stage.getBoundingClientRect;
try{
  for(const [width,height] of [[720,320],[844,390],[1280,720],[667,375],[1170,540],[390,844],[1024,432],[2732,2048],[2960,1080]]){
    stage.getBoundingClientRect=()=>({width,height,top:0,left:0});
    resize();
    const tag=width+'×'+height;
    check('ширина мира и целая отрисовка '+tag,V.w<=620&&Number.isInteger(V.q)&&V.q>=1);
    check('весь экран '+tag,[[V.w,width],[V.h,height]].every(([n,k])=>n*V.css>=k-1e-5&&n*V.css<k+V.css+1e-5));
    const fit=Math.min(236,Math.floor(620*height/width));
    if(V.land)check('высота сцены с коньком '+tag,V.h>=fit);
  }
}finally{
  stage.getBoundingClientRect=bounds;resize();
}
