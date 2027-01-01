'use strict';
/* Дали и декорации северного пути. Всё строится в родных клетках мира.
   Рисунок привязан к плану конкретной земли. Место для уступа, моста или
   кромки берём из тех же таблиц, по которым шагают герой и противники.
   Горизонт живёт на четырёх скоростях, у земли отдельное движение мелочей. */
function shrinePitch(i){
  // Скат переходит в пологий вынос. Самый край лежит на прогоне.
  const a=Math.abs(i);
  return 12+Math.round(26*(1-a/56)**1.37);
}
const [northArt, northArtBack, northArtFar, fieldBundle, fieldWatcher, swiftTree] = (() => {
  const round = Math.round, { sin, cos, abs, floor, max, min, sqrt, PI } = Math;
  const ink = hex('#0b0b0e'), pearl = hex('#fff0bc'), ice = hex('#b7e5ef');
  const brass = ramp('#231615 #3d2517 #67441f #946533 #bf8d46 #deb063 #f7d88e #fff4c9');
  const silver = ramp('#12161a #212830 #343b41 #495155 #6e7c7b #98a393 #c1ceb6 #ececd3');
  const bone = ramp('#241e1b #413b2b #645741 #877757 #a99972 #c5b88d #dfd6ae #f0edc9');
  const cedar = ramp('#150f0e #221611 #30211a #473025 #5e4230 #806040 #a28456 #c5a674');
  const ember = ramp('#331413 #631c0d #a03915 #d65912 #f6982d #ffd365 #ffeca9 #ffffde');
  const red = ramp('#1b0c0e #321217 #561920 #7b231b #a23a24 #bd5a35 #de8552 #ffaa6a');

  /* В каждой строке небо от вышины к горизонту, затем восемь тонов кладки,
     блик и цвет огоньков. Первые три тёмных тона отделяют планы друг от друга. */
  const climates = {
    harvest: [11, '0d1729 202936 313747 444858 64606a 856360 cc844b f8bd62', '120d08 201509 34220e 513516 734e20 a17530 cca049 f4d68a', 'f6ad4d', 'loam', 'mill scarecrow hay wagon'],
    barrows: [19, '151728 202335 272d3d 374251 435862 63767a 94a69e b5bca4', '0c1010 1b2022 29312e 39413c 52594d 72765f 8a9578 bdc7a6', 'b5efcc', 'loam', 'crypt bell dead cairn'],
    web: [23, '100f1c 161420 211c32 312640 453355 604266 845864 996272', '0c0b10 1c1824 2e2430 44303f 634655 8b6570 b78e8b d7b7ab', 'ff9e7a', 'loam', 'web cocoon dead fungi'],
    prison: [29, '0c1017 151a23 1b2532 253446 334857 4f6770 839a9e aac1bb', '0b0e13 171d23 293036 373d41 505756 68706e 89938b b2baaa', 'ffad43', 'stone', 'cell cage winch gallows'],
    ford: [31, '171e2a 262d39 39414b 545350 92765c bb8355 d99763 f8c27d', '121417 222629 333737 434645 605e53 7a745c 9a916f c0b286', 'ffad4d', 'grit', 'ship stakes camp swords'],
    burrow: [37, '100e0e 1b1612 2b2118 3f2a1c 603b1b 875324 b27631 d5924d', '130c0c 25160f 372017 4c3121 68452c 87613c b18b54 c8ad7b', 'ffb851', 'board', 'jug pantry cauldron meat'],
    pass: [43, '0b1223 101b2c 192b41 264254 35626e 588b91 87abb3 c6ced0', '101523 191f30 253248 354762 546a87 7493ac acd1dd e4f3ef', '86dfed', 'snow', 'pine cairn wolf ribbons'],
    twins: [47, '121326 251e3c 3e3155 5e4964 886471 b48485 dc9f84 e8c196', '12101a 231c26 38313b 51454c 655455 876d60 ba9e82 e2cea2', 'ffce77', 'inlay', 'statue shrine'],
    storm: [53, '101624 18233b 1c304e 2e4469 465b82 6481aa 9daed3 cdd9ef', '0c0e18 171c2a 242d3c 344353 505d68 647687 8e9da8 b9c6c6', 'a3e8ff', 'basalt', 'rod rib dragon cairn'],
    forge: [59, '19141e 24161e 391f24 5c2421 8f311b b84717 e26717 ffaf37', '120c0f 22151a 332129 4e2f2c 6c3e30 985431 c47537 efab53', 'ff8731', 'basalt', 'anvil gears kiln'],
    throne: [61, '10101e 171524 262536 39364c 4e516a 6b7888 9ba6ab d1c9aa', '09080c 171318 29202a 39303a 534441 706053 968778 b3a792', 'c5baf5', 'board', 'bench chandelier throne'],
    isles: [71, '102337 16374a 254d60 356878 52898c 7caea4 b6c7ac f2d893', '0c1213 142022 1e3030 314843 4b6150 738059 98a762 d1ca85', 'ffdd7d', 'isle', 'shrine pine bell'],
    ring: [73, '171621 28202a 3c2832 543236 804534 b25b38 e98a45 ffd079', '120c0c 241918 362420 4d362d 6e5140 957459 b3956c e3cb99', 'ff983f', 'grit', 'gate statue'],
    inn: [79, '0e111c 141b2a 1e2534 2e3844 3e4a57 69606a a97a66 cc925e', '110d0b 211913 33281c 463622 635130 8a7043 aa9258 d8be73', 'ffac49', 'loam', 'inn swords camp fire'],
    wild: [83, '08151a 0e1e28 132c37 1a3e46 2c5055 42615e 607c69 9f9e71', '090e0b 101e13 1e301d 304427 435932 5c7144 839154 b6ba6f', 'ffa949', 'loam', 'ropes pine fire'],
    bone: [89, '0a0c10 12131b 1c2028 272d33 404847 656c5f 889078 b6ad92', '0d0e0e 1b1c1c 2b2e2a 434139 5c574a 767161 9a9277 bdb398', 'ffc473', 'stone', 'bones shields crypt'],
    mine2: [97, '0d0e18 171627 222540 2e3b57 39536a 4f7c8e 779da1 9ed4c2', '0f0d12 191922 2a2a3a 3e414d 555566 747489 9e9a9d b5b7c8', '67f3e5', 'basalt', 'gears gems winch'],
    delta: [101, '10191b 192526 253636 344845 516454 68785d 8d976f b9b684', '0e140e 1a2119 2c3523 3f462d 596139 717643 939652 c6c372', 'c0dd8c', 'dock', 'pier ferry hut'],
    holm2: [103, '141319 1e191e 2c2324 3f2c29 5c4030 83604a a57052 d9925c', '100c0b 211813 34231d 4a3628 63503c 83674b a58d69 cdb190', 'ff9553', 'dock', 'ship hall ruins']
  };
  const colours = s => ramp(s.split(' ').map(a => '#' + a).join(' '));
  const tone = (r, k) => r[clamp(round(k), 0, r.length - 1)];
  const tint = (r, c, t) => r.map(v => mix(v, c, t));
  const wave = (x, y, s, w, pitch) => lerp(vnoise(x / pitch, y, s), vnoise((x - w) / pitch, y, s), smooth(x / w));
  const falloff = t => max(0, 1 - t * t);
  const point = (b, x, y, c) => b.set(round(x), round(y), c);
  const noPits = (l, x, d = 0) => !l.pits.some(p => x > p.x0 - d && x < p.x1 + d);
  const centerY = (l, x) => WORLD_UP - l.y[clamp(round(x), 0, l.w - 1)];
  const light = (l, x, y, r = 62, color = l.lit, a = .67, kind = 'lamp') =>
    l.live.push({ x, y: y - WORLD_UP, kind, color, r, a });

  /* У фонаря светится стекло даже издали. Большой венчик ложится на
     карту света при отрисовке, поэтому касается и бегущего мимо героя. */
  function halo(b, x, y, rx, ry, c, a) {
    for (let j = max(0, floor(y - ry)); j <= min(b.h - 1, y + ry); j++) {
      const t = (j - y) / ry, m = rx * sqrt(max(0, 1 - t * t));
      for (let i = max(0, floor(x - m)); i <= min(b.w - 1, x + m); i++) {
        const f = b.get(i, j); if (!f) continue;
        const u = (i - x) / rx, e = max(0, 1 - t * t - u * u);
        b.set(i, j, mix(f, c, a * floor(24 * e * e * e + ((i + j) & 1) * .32) / 24));
      }
    }
  }

  /* ---------- Небо. Края сводятся на каждом масштабе отдельно. ---------- */
  function vault(l) {
    const w = 620, h = 480, b = new Buf(w, h), s = l.seed, R = rng(s), r = l.sky;
    const night = ['inn','pass','wild','barrows','isles','twins'].includes(l.id);
    const cold = l.id === 'storm', redSky = l.id === 'forge', covered = l.inside;
    for (let y = 0; y < h; y++) {
      const z = (y - 160) / 240, n = clamp(z, 0, 1), base = n * n * 6.7 + .25;
      if (covered) { b.rect(0, y, w, 1, mix(tone(r, base * .84), r[0], .22)); continue; }
      for (let x = 0; x < w; x++) {
        const c = wave(x, y / 30, s, w, 74), q = wave(x, y / 9, s + 3, w, 38), v = wave(x, y / 3.5, s + 13, w, 15);
        const bands = .55 * c + .32 * q + .13 * v, dark = smooth((bands - (night ? .52 : .44)) * 5);
        let k = base + (v - .5) * .36 + (q - .5) * .92 + (c - .5) * 1.1 - dark * (cold ? 3.4 : 2.45) * n;
        if (bands > .47 && bands < .51 && q > .55) k += .45;
        if (redSky) k += .8 * n;
        b.set(x, y, tone(r, k));
      }
    }
    if (!covered && night) for (let j = 0; j < (l.id === 'pass' ? 510 : 180); j++) {
      const x = R.int(0, w - 1), y = R.int(86, 389), k = R();
      b.set(x, y, mix(b.get(x, y), ice, min(.65, k * k * .68)));
      if (k > .971) { b.set(x - 1, y, r[3]); b.set(x + 1, y, r[3]); b.set(x, y - 1, r[4]); b.set(x, y + 1, r[4]); }
    }
    if (l.id === 'pass') for (const [phase, col, mag] of [[1, '#a28dd4', .45],[0,'#52e3bc',.69]]) {
      const a = hex(col);
      // Выбираем оттенок в каждой клетке неба. При прямом сдвиге
      // наклонных лучей на изгибах оставались пустые колонки.
      for (let i=0;i<w;i++){
        for (let y=162;y<408;y++){
          const x=(i+round((333-y)*.34)+w)%w,u=x/w*TAU;
          const shift=sin(u*3+phase)*12+sin(u+phase)*7;
          const j=346-phase*26+shift+(wave(x,2,9+phase,w,63)-.5)*37-y;
          if(j<-4||j>103)continue;
          const k=.74-.2*cos(u*2+phase)+.05*sin(u*10);
          const m=smooth((j+5)/13)*(1-smooth(j/91))*(.32+wave(x,phase+j*.005,63,w,47)*.44+wave(x,phase,10,w,6)*.32);
          b.set(i,y,mix(b.get(i,y),a,floor(m*k*20)*mag/23));
        }
      }
    }
    return b;
  }

  function moon(b, x, y, r, color, eclipse = false, s = 68) {
    const edge = mix(color, pearl, .35);
    (b.moons ||= []).push([x, y, r]);
    for (let v = -r * 3; v <= r * 3; v++) for (let u = -r * 3; u <= r * 3; u++) {
      const d = sqrt(u * u + v * v) / r;
      if (d > 3) continue;
      const n = .7 * vnoise(u / 36, v / 4.2, s) + .3 * vnoise(u / 9, v / 2.6, s + 3);
      let c = color, a = powHalo(d);
      if (d < 1.06) {
        c = d > .96 ? edge : eclipse ? hex('#19151c') : mix(edge, color, clamp(.52 + v / r * .34 + n * .36, 0, 1));
        a = n > .68 && v > -r * .34 ? .38 : n > .57 && v > 0 ? .7 : .98;
      } else if (eclipse && d < 1.36) {
        a += .45 * max(0, 1.28 - d) * (1.3 + sin(Math.atan2(v,u) * 22));
      }
      const q = b.get(x + u, y + v);
      if (a > .01) b.set(x + u, y + v, q ? mix(q, c, min(1,a)) : (c & 0xffffff) | (clamp(round(a * 248),0,255) << 24));
    }
  }
  function powHalo(d) { const a = max(0, (3 - d) / 2.1); return floor(a * a * a * 16) / 32; }

  /* Острый водораздел. Снег седлает наветренный склон,
     ниже остаются только длинные прожилки в руслах ледников. */
  function ridge(b, base, mid, peaks, r, seed, snow = null) {
    const tops = new Float32Array(b.w);
    for (let x = 0; x < b.w; x++) {
      let roof = mid + 10 * (vnoise(x / 45, 1.2, seed) - .5), k = 0, axis = 0, slope = 0;
      for (const p of peaks) {
        const u = x - p[0], m = u < 0 ? p[2] : p[3];
        const e = p[1] - abs(u) * m;
        if (e > roof) { roof = e; axis = u; slope = m; k = p[1]; }
      }
      const d = (vnoise(x / 16, 1, seed) * 12 + vnoise(x / 5, 1, seed + 2) * 5 + hash2(x, 2, seed) * 1.9) * min(1.05, .2 + roof / 84);
      const h = floor(base - roof - d); tops[x] = h;
      for (let y = max(h,0); y < b.h; y++) {
        const t = y - h, z = t + roof * .25;
        const f = vnoise((x + t * (axis > 0 ? -.67 : .64)) / 9, y / 23, seed + 1);
        const g = vnoise((x - t * .31) / 33, y / 35, seed + 8);
        const sun = axis * .57 + z * (.37 - slope * .36) + (g - .5) * 42 + (f - .5) * 12;
        let v = 2.6 + (sun > 0 ? .95 : -.75) + (g - .5) * 2 + (f - .5) * 2.8 - t / 62;
        let c = tone(r, v + (t < 2 ? .72 : 0));
        if (snow && k > mid + 24 && roof + d - t > k * .77 - 3 + (f - .5) * 61 + (g - .5) * 39)
          c = tone(snow, (v - 2) * .85 + (t < 2 ? .8 : 0));
        b.set(x, y, c);
      }
    }
    return tops;
  }

  /* ---------- Далёкие строения. На этом расстоянии властвуют силуэты. ---------- */
  function roof(b, x, y, k, r, lit) {
    const tier = (yy, w, h, i) => {
      b.rect(x - w * .72, yy, w * 1.44, h * 1.25, (a) => r[a > x + w * .2 ? 2 : 1]);
      b.poly([x - w, yy + 1, x - w * .66, yy - h * .42, x - w * .34, yy - h, x + w * .34, yy - h, x + w * .66, yy - h * .42, x + w, yy + 1],
        (a, v) => r[a > x + w * .3 ? 3 : a < x - w * .4 || v > yy - 3 ? 0 : 1]);
      for (const d of [-1,1]) {
        b.path([x + d*w,yy, x+d*(w+3),yy-2, x+d*(w+2),yy-5, x+d*(w+4),yy-7], r[d>0?3:0]);
        b.path([x+d*w*.34,yy-h,x+d*(w*.34+2),yy-h-4],r[1]);
      }
      for (let j = -1; j <= 1; j++) b.rect(x + j * w * .39 - 1, yy + 1, max(1, k * 1.8), i ? 2 : 3, lit && (i + j * j) % 2 ? lit : r[0]);
    };
    for (let i=0; i<3; i++) tier(y - round((12 + i * (17 - i)) * k), (33 - i*10)*k, (14 - i*2)*k, i);
    b.line(x,y-48*k,x,y-60*k,r[0]); b.poly([x, y-60*k, x+12*k, y-58*k, x,y-55*k],r[2]);
  }

  function postFort(b, x, y, k, r, lit, broken = false) {
    const w = round(k*.36), h = round(k*.83), y0 = y-h;
    b.rect(x-w/2, y0, w, h+6, (X,Y) => r[X < x - w*.11 ? 0 : X < x+w*.24 ? 1 : 2]);
    for (let i=0;i<5;i++) {
      const v = y0 + round(i * k * .15), u = max(1,round(w*.16));
      if (i===0 || i===3) b.rect(x - w/2 - 2,v,w+4, u, r[i?1:0]);
      for (let j=0;j<3;j++) b.rect(x + round((j-1)*w*.26),v+u+1, 1, max(1,round(k*.062)), (i+j)%3===1 ? lit : r[0]);
      if (!broken || i%3) b.rect(x-w/2 + i*(w/4)-1, y0-u, max(1,w*.12),u,r[1]);
    }
    b.line(x,y0,x,y-k,r[0]); b.poly([x,y-k, x+k*.18,y-k+2, x,y-k+5],r[1]);
  }

  function cliff(b, x, base, w, h, r, seed, acute = 0) {
    const R=rng(seed), peak=R.range(-.36,.36), step=max(1,w*.075);
    for (let j=0;j<w;j++) {
      const u=j/w, m=abs(u-.5-peak), f=vnoise(j/step, 1,seed), t=clamp(1-abs(u-.5)*1.9,0,1);
      const y0=round(base-h*(1-m*acute)*(1 - .18*(1-t*t)) - f*5);
      const k=2 + (u>.54+peak*.42 ? 1 : -.85) + f*1.6;
      for(let y=max(y0,0);y<=min(base+1,b.h-1);y++) {
        const n=vnoise(j/4 + (y-y0)/63,y/23,seed+7), v=k+(n-.5)*2-(y-y0)*2/h;
        b.set(x+j-w/2,y,tone(r,v+(y<y0+2?1:0)));
      }
    }
  }


  /* Широкое пятно тёмной горы, к плоскому небу насыпаны облака.
     Туман ложится полосой перед подножием, вершины остаются открыты. */
  function cloudBank(b, y0, r, seed, height = 28, alpha = 208) {
    for (let x=0; x<b.w; x++) {
      const t = vnoise(x/80, 2, seed) * height + vnoise(x/25, 1, seed+1)*height*.65;
      const roof = round(y0 - t - vnoise(x/8, 3, seed+2) * 5);
      for (let y=max(0, roof); y<b.h; y++) {
        const d = y-roof, k = vnoise(x/30,y/5,seed+3) + .42*vnoise(x/9,y/2,seed+4);
        const c = tone(r, r.length-1.6+k*2.35-d*.11 - min(1,d*.2));
        const a = clamp((d+2)*.14, 0,1)*alpha/255;
        const prev = b.get(x,y);
        b.set(x,y, prev ? mix(prev,c,a) : c & 0x00ffffff | round(a*255)<<24);
      }
    }
  }

  /* Летучий останец вдали. Базальтовые жилы сходятся к низу;
     на крупных островках остался лес или стена. */
  function wanderingRock(b, x, y, w, h, r, s, tree) {
    const R=rng(s), skew = R.range(-.2,.2), left = round(x-w/2), top = new Map();
    for(let i=0;i<w;i++){
      const u=i/w, q = (u-.5-skew)*2;
      const z= Math.pow(max(.03, 1-abs(q)),.65), n=vnoise(i/6,1,s);
      const H=round(h*(.16+z*.66+n*.18)*(.6 + .4*falloff((u-.5)*2)));
      const Y=round(y - h*(.047 + .081*vnoise(i/22,1,s+1)));
      top.set(left+i, Y);
      for(let j=0;j<H;j++) {
        const k=1.6 + (n-.37)*1.8 + (u>.54 ? 1 : -.28) - j/H*.7 + vnoise(i/5,j/12,s+2)*1.1;
        b.set(left+i,Y+j,tone(r,(j<1?5:j<4?3.5:k)));
      }
    }
    if(tree) {
      for(let i=0;i<w/9;i++){
        const X = left+R.int(2,w-3), Y=top.get(X); if (!Y) continue;
        const h0 = R.int(4,max(6,round(w*.2)));
        b.poly([X-2,Y+2,X,Y-h0,X+2,Y+2], r[i%3===0?1:2]);
      }
      const c = round(x), Y=top.get(c);
      if (Y && w>70) roof(b,c,Y,clamp(w/310,.24,.46),r);
    }
    if (w>38) {
      const x0=left+round(w*.72), y0=top.get(x0);
      for(let j=0;j<h*1.6;j++) {
        const d=j/(h*1.6);
        for(let i=0;i<max(2,w/19);i++) if(d<.4 || hash2(i,j>>2,s)>d*.63) {
          const X=round(x0+i+d*d*11), Y=round(y0+j), f=b.get(X,Y);
          b.set(X,Y,f ? mix(f,r[6],.39) : (r[6]&0xffffff) | round((1-d)*196)<<24);
        }
      }
    }
  }

  function horizon(l, b, y) {
    const {id,sky:S,seed:s} = l, R=rng(s+13), w=b.w;
    const r = tint(l.r,S[6], .40), snow = tint(l.r.slice(4), S[7],.52);
    const cold = ['pass','storm','isles'].includes(id);
    const hot = ['forge','ford','ring','harvest','holm2'].includes(id);
    const shallow = ['web','inn','delta','barrows','ford','harvest'].includes(id);
    if(id==='twins') {
      /* Наклонные цепи вдали сходятся в северной звезде. Светила рисуются
         отдельно: им предстоит поменяться местами посреди боя. */
      for(let x=10; x<w; x+=170) {
        const py = y - 116 - round(27*sin(x/170)), h=42;
        cliff(b,x,y,43,y-py,r,s+x,.6);
        b.line(x-6,py,x,py-h,r[2],4); b.line(x+3,py,x,py-h,r[2],3);
        b.ellipse(x,py-h,2,2,S[7]);
        b.noodle(x,py-h,x+82,py+58,x+170,y-158-round(27*sin((x+170)/170)),.72,.72,r[1]);
      }
      cloudBank(b, y-42,r,s,24); return;
    }
    const cx=round(min(w-100,215 + l.w*.024)), sy = id==='forge'?132 : 127;
    if(id!=='web' && id!=='forge' && id!=='storm' && id!=='harvest')
      moon(b,cx,y-sy, id==='isles'?19:id==='inn'?18:23, hot ? hex('#f0b765') : id==='barrows' ? hex('#c3ddce') : ice, false,s);
    const peaks=[];

    for(let x=-70; x<w+120;x+=R.int(cold?38:56,cold?91:134)) {
      const h=shallow?R.int(52,100):R.int(64,162);
      peaks.push([x, abs(cx-x)<64 && id!=='storm' ? min(88,h) : h,R.range(.46,cold?1.9:1.04),R.range(.44,cold?2.36:1.14)]);
    }
    if(id==='forge') peaks.push([cx,y*.45, .73,.83]);
    if(id==='pass') peaks.push([144,158,1.3,1.52],[213,178,1.7,1.12],[487,155,.94,1.86]);
    const tops = ridge(b,y+20,shallow?21:43,peaks,r,s,cold?snow:null);
    if(id==='isles' || id==='storm') {
      for(let j=0; j<8;j++){
        const x = R.int(0,w-1), h0= R.int(7,25);
        wanderingRock(b,x,y-R.int(98,185),round(h0*.8),h0,r,s+j+6,false);
      }
    }
    if(id==='forge') {
      const gy=y-121, z=clamp(cx+58,30,w-30);
      const slope = x => gy + max(0,abs(x-z)-24)*.51 + sin(x/7)*1.4;
      for(let x=z-268;x<=z+268;x++) {
        const Y=round(slope(x) + vnoise(x/4,2,6)*4), d=max(0,1-abs(x-z)/230), pat=vnoise((x + sin((x-z)/95)*24)/18,0,s);
        b.rect(x,Y,1,y+18-Y,tone(r,1+pat*3));
        if(d && pat>.76) b.rect(x,Y,1,1+R.int(0,2),ember[R.int(2,5)]);
      }
      for(let i=0;i<9;i++){
        const X= z+R.int(-48,48), p=R.range(-1,1), Y=slope(X), H=R.int(46,114);
        for(let j=0;j<H;j++){
          const ex=X+(X-z)*j/58 + sin(j/5+p)*1.5 + (vnoise(j/18,1,i)-.5)*12;
          b.rect(round(ex),Y+j,max(1,3-j/42),2,tone(ember,R.range(2,4.7)-j*.014));
        }
      }
      for(let i=43;i>=0;i--) {
        const q=i*.023, X=z+q*q*120+R.int(-12,12), Y=gy-8-q*154;
        const d=11 + q*21;
        b.ellipse(X,Y,d*1.3,d, tone(S, max(.6, 4-i*.2)+R.range(-.7,.6)));
      }
      halo(b,z,gy,94,58,ember[3],.65);
      for(let j=0;j<46;j++) {
        const X=z+R.int(-27,27),Y=gy+R.int(-45,-1);
        b.rect(X,Y,1,R.int(1,3),tone(ember,R.int(2,4)));
      }
    } else if (['ford','holm2','ring','barrows'].includes(id)) {
      const X=clamp(cx-125, 62,w-65), base=tops[X]+6;
      if(id==='barrows') {
        for(let k=-2; k<3;k++) {
          const x=X+k*16, y0=tops[x], h=k?R.int(16,32):54;
          b.poly([x-6,y0+1,x-5,y0-h+7,x,y0-h,x+5,y0-h+7,x+5,y0+2],r[1]);
          b.line(x+5,y0-h+7,x+5,y0+2,r[4]);
        }
      } else {
        const hi=hex('#fc9e4f'), cr=tint(l.r,S[4],.4);
        roof(b,X,base,1.05,cr,hi);
        for(const d of [-1,1]) {
          const x=X+d*42; b.rect(min(X,x),base-5,42,35,cr[1]);
          postFort(b,x,tops[x]+3,24,cr,hi,true);
        }
      }
    }
    cloudBank(b,y-(cold?38:17),tint(r,S[5],.48),s+9, cold ? 39:24,cold?213:141);
  }

  function lowHills(l,b,j,Y) {
    const {id,sky:S,seed} = l, s=seed+j*171, R=rng(s), w=b.w;
    const far=j===1, mid=j===2, k=far ? .59:mid ? .39:.18;
    const wet=['ford','delta','holm2'].includes(id), woods=['web','wild','barrows','inn'].includes(id);
    const tintTo=id==='harvest'? S[4] : woods? S[5] : wet ? S[5] : S[6], r=tint(l.r,tintTo,k);
    const back=far?50:mid?29:10, amp=far?23:mid?19:14;
    const tree = tint(id==='web'? l.r : HUE.teal, tintTo, k);
    const top = x => Y - back - round(sin(x/52+s)*amp*.24 + sin(x/123+s)*amp*.49 + vnoise(x/40,2,s)*amp + vnoise(x/9,3,s+1)*2.8);
    if (wet && !far) { shoreline(l,b,j,Y,s); return; }
    if (id==='ring' && !far) { stands(l,b,j,Y,s); return; }
    if (woods && (id!=='inn'||far||mid) || wet || id==='harvest' && far) {
      for(let x=-8; x<w+12; x+=R.int(5,far?14:22)) {
        const y=top(x), v=vnoise(x/70,1,s), H=round((.5+v)*R.range(10,far?37:71));
        if(id==='inn'&&x>w*.67||id==='barrows'&&(!far||x>w*.7||R()<.52))continue;
        if(id==='harvest' || wet || id==='inn' && far) {
          if(v<.26) continue;
          for(let n=0;n<3;n++) b.ellipse(x+n*4-4,y-H*.31+n%2*4, R.int(5,14),H*R.range(.12,.34),tone(tree,R.int(0,3)));
          b.rect(x-1,y-H*.32,2,H*.34,tree[1]);
        } else if(v>.2 && id!=='barrows') {
          pine(b,x,y+1,H,s+x,tree,.18);
        } else if(id==='barrows' || id==='web') deadFir(b,x,y+2,H,s+x,{r:tree,moss:tree});
      }
    }
    if (['ford','ring','holm2','delta'].includes(id)) {
      const lit=id==='delta' ? S[7] : ember[4], D=far;
      const f=far?24:mid?46:68;
      if(D) for(let x=16; x<w; x+=R.int(f*1.2,f*2.9)) {
        const Y0=top(x)+5, hi=round(f*R.range(.65,1.35));
        if(id==='holm2' || id==='delta') {
          if(id==='holm2' && R()>.55) farRibs(b,x,Y0,hi,R,r); else farGable(b,x,Y0,hi,R,r,lit);
        } else postFort(b,x,Y0,hi,r,lit,R()>.4);
      }
    }
    if (id==='barrows'&&!far) {
      for(let x=-3; x<w*.86;x+=R.int(15,j*18+18)) {
        if(x>w*.64&&R()>.43||vnoise(x/153,4,s)>.69)continue;
        const h=R.int(5,11)*j, Y0=top(x)+2, lean=R.int(-5,5), w0=round(j*2.3);
        b.poly([x-w0,Y0, x-w0+lean,Y0-h+3, x+lean,Y0-h, x+w0+lean,Y0-h+2,x+w0,Y0],r[R.int(1,3)]);
        b.line(x+w0+lean,Y0-h+2,x+w0,Y0,r[4]);
      }
      if(mid) for(let x=123; x<w*.68;x+=R.int(465,811)){
        const y=top(x);
        b.poly([x-50,y+25,x-47,y-7,x-24,y-25,x+20,y-25,x+48,y-9,x+50,y+25],r[1]);
        b.ellipse(x,y-18,28,12,r[1]);
        b.rect(x-9,y-46,14,25,r[2]);b.rect(x-4,y-56,3,14,r[2]);b.rect(x-9,y-52,14,3,r[2]);
      }
    }
    for(let x=0;x<w;x++){
      const y=top(x);
      for(let n=max(0,y); n<b.h;n++){
        const d=n-y, q=vnoise(x/34,n/8,s+4), z=vnoise(x/8,n/2.5,s+9);
        let v = 2.8+q*1.8+z*.65-d*.055;
        if(id==='harvest') {
          const u = d/(far?6:11)+sin(x/67)*.94;
          v= u-floor(u)<.12 ? 1 : 3.2 + ((floor(u)&1)?1.21:0) + q*1.8 - d*.03;
          if(!far && !mid) v=2.9+vnoise(x/2,n/9,31)*2.2-d*.065;
        }
        b.set(x, n, tone(r, v + (d<2 ? .83:0)));
      }
    }
    if(woods && !far && (id!=='inn'||mid)) {
      const giant = id==='web' || id==='wild', rise=giant?290:148;
      for(let x=R.int(-3,50);x<w;x+=R.int(giant?46:80,giant?132:197)) {
        const y=top(x)+R.int(0,8), h=round(R.range(.77,1.13)*rise), z=s+x*31;
        if(id==='inn'&&(x>w*.65||R()<.52))continue;
        if(id==='wild' || id==='inn') {
          if(R()<.47) scots(b,x,y,h,z,{r:tree,bark:r}); else fir(b,x,y,h,z,{r:tree,bark:r,wide:.21});
        } else if (id==='web') {
          const lean=R.int(-53,53);
          b.noodle(x,y,x-lean,y-h*.5,x+lean,y-h,R.int(9,24),R.int(8,15),wash(r,1,10,31,z));
          for (let i=0;i<12;i++){
            const H=R.int(52,h), d=i%2?1:-1;
            b.noodle(x,y-H,x+d*47, y-H+16, x+d*71, y-H-38,4,0,r[1]);
          }
          if(R()>.25) silk(b,x+24,y-R.int(84,150),R.int(46,86),z,tint(r,S[7],.15),true);
        } else {
          deadFir(b,x,y,h,z,{r:tree,moss:tree});
          b.noodle(x,y,x-R.int(-8,8),y-42,x+R.int(-26,26),y-92,8,2,r[1]);
        }
      }
      if(id==='wild' && !mid) for(let i=0; i<10; i++) {
        const x=R.int(0,w), Y0=top(x);
        b.noodle(x,Y0-133, x+80,Y0-94, x+160,Y0-156, .8,.8,tree[0]);
      }
    }
    if(id==='harvest' && !far){
      const corn = tint(l.r,S[4],mid?.59:.32);
      for(let x=0; x<w; x+=R.int(2,3)){
        const y=top(x), H=mid?R.int(2,6):R.int(7,16), lean=R.int(-3,3);
        b.line(x,y+3,x+lean,y-H,corn[R.int(3,5)]);
        b.line(x+lean,y-H,x+lean*1.3,y-H-(mid?2:4),corn[R.int(4,6)],2);
      }
      for (let x=24; x<w; x+=R.int(54,145)) {
        const y=top(x)-4;
        for(let j=0; j<R.int(1,4);j++) {
          const X=x+j*18,h=R.int(12,21),e=top(X)-4;
          b.poly([X-7,e,X-3,e-h*.5,X-6,e-h,X+6,e-h,X+3,e-h*.5,X+8,e],
            (a,d) => tone(corn,4.3 + (a-X)*.21 - (d>e-h*.3?1:0) + ((a&1)?-.4:.4)));
          b.rect(X-4,e-h*.49,9,2,red[2]);
        }
        if(mid && x>w*.65) for(let k=0;k<44;k++){
          const X=x+k, v=top(X)+4, h0=R.int(2,6);
          b.line(X,v,X+1,v-h0,ember[R.int(1,3)]); b.set(X,v,ember[4]);
        }
      }
    }
  }

  /* Широкое парусное полотнище и дракон. Щиты висят вдоль борта,
     под каждым вторым в свете от воды видна уключина. */
  function longBoat(b, x, y, h, r, sail, s, close = false) {
    const R=rng(s), z=h/96, X=u=>x+u*z, Y=v=>y+v*z, dark=r[0];
    const d = R()<.5?1:-1, path=(p,c,t=1)=>b.path(p.map((q,i)=>i&1?Y(q):X(q*d)),c,max(1,t*z));
    for (const [k,v] of [[-60,-11],[51,-18],[67,-14]]) b.line(x,y-h,X(k),Y(v),r[2]);
    b.line(x,y-h-5,x,y,r[1],max(1,z*4)); b.line(x+z,y-h,x+z,y,r[4]);
    b.poly([x+1,y-h-3,X(30),Y(-96),x+1,Y(-90)],sail[2]);
    b.line(X(-42),Y(-86),X(39),Y(-90),r[2],max(1,z*3));
    for(let i=round(-37*z); i<=round(35*z);i++) {
      const t=i/z, v=Y(-87-t*.05), H=(42+((t+8)/31)**2*4)*z;
      for(let j=0;j<H;j++){
        const f=j/H, skew=sin(f*PI)*z*6, p=(t+38)/9.3, col=floor(p)&1;
        const k=2.3+col*1.95+((vnoise(i/9,j/4,s)-.5)*.8) - f*.77 + ((p-floor(p))>.85?-.74:0);
        const c = j>H-2 || j<1 || abs(t)>34 ? r[2] : tone(sail,k);
        b.set(round(x+i+skew),round(v+j),c);
      }
    }
    for (const a of [-1,1]) {
      b.line(X(a*36),Y(-88-a*2),X(a*60),Y(-21),r[0]);
      b.line(X(a*34),Y(-42),X(a*57),Y(-19),r[1]);
      b.line(X(a*58),Y(-20),X(a*72),Y(-37),r[2],5*z);
    }
    for(let i=-round(71*z); i<=round(71*z); i++) {
      const v=abs(i/(71*z)), dy=(14+v**4*20)*z, low=max(0,(6-v**6*38)*z);
      for(let j=-dy; j<=low;j++){
        const t=(j+dy)/(dy+low), row=floor(t*6), f=t*6-row;
        b.set(x+i,y+j,tone(r,j<-dy+1?6:f<.24?0:4.15-t*3 + (vnoise(i/12,row,s)>.55 ? .7:0)));
      }
    }
    path([57,-20,72,-37,68,-45,72,-53,83,-51,87,-44,74,-46],r[1],6);
    path([58,-20,72,-37,68,-45,72,-53,82,-51,87,-45],r[5],1.6);
    path([75,-50,64,-61,62,-55,74,-45],r[3],2);
    point(b,X(77*d),Y(-49),brass[6]);
    for(let i=0;i<8;i++){
      const u=i*13-45, e=Y(-12-(u/41)**4*1.5);
      if(close) hallShield(b, X(u),e,max(4,6*z),i+(s&3),.12);
      else b.ellipse(X(u),e,3.8*z,3.8*z,r[i&1?4:1]);
      if(i%2) b.line(X(u-6),e,X(u+10),Y(3),dark);
    }
  }

  function shoreline(l,b,j,Y,s) {
    const {id,sky:S} = l, R=rng(s), w=b.w, near=j===3;
    const wet=id==='delta', c = id==='holm2'?hex('#845541'):wet?hex('#587354'):hex('#55586a');
    const r=tint(wet ? l.r: cedar,c,near ? .27:.49), sky=wet ? S[6] : S[5];
    const base=Y-(near?13:43);
    if(!near) for(let x=R.int(-48,56); x<w;x+=R.int(99,212)){
      if (id==='ford') longBoat(b,x,base, R.int(42,82),r,tint(red,S[4],.48),s+x);
      else if (wet) {
        const h=R.int(40,74);
        for(let i=-2; i<=2; i++) b.rect(x+i*12,base-h*.31,4,h*.36,r[1]);
        farGable(b,x,base-h*.24,h,R,r,R()<.37?S[7]:null);
        for(let i=0; i<10; i++) deadFir(b,x+R.int(-80,82),base+6,R.int(44,176),s+x+i,{r,moss:r});
      } else {
        farMast(b,x,base,R.int(45,76),R,r);
        if(R()>.52) farRibs(b,x+58,base,R.int(57,94),R,r);
      }
    }
    if(near) {
      for(let x=0;x<w;x+=R.int(69,217)){
        const n=R.int(3,10), h=R.int(16,65);
        for(let i=0; i<n;i++){
          const u = x+i*R.int(5,11), H=R.range(.33,1.21)*h, Y1=base-H, m=R.int(-5,5);
          b.path([u,base+2,u+m,Y1],r[1],R.int(3,7)); b.path([u+2,base+2,u+2+m,Y1],r[3],1);
          if(!wet && i===2) b.poly([u+m-1,Y1+1,u+m+17,Y1+5,u+m,Y1+14],red[2]);
          if (wet) for(let j=0;j<7;j++){
            const t=R.int(-24,24), k=R.int(8,41);
            b.path([u+t,base,u+t-R.int(-4,1),base-k],r[R.int(2,4)]);
            if(j%2) b.line(u+t+2,base-k+5,u+t+3,base-k,r[3],2);
          }
        }
        b.line(x-2,base-9,x+n*7,base-11,r[2],4);
      }
    }
    /* Перевёрнутый берег живёт в ряби. */
    for(let y=base; y<b.h; y++) {
      const d=y-base, off=round((vnoise(d/2,1,s)-.5)*(3+d*.29));
      for(let x=0;x<w;x++) {
        const i=clamp(x+off,0,w-1), f=vnoise((x+off)/21,y/1.26,s), p=b.get(i,base-2-d);
        const a=p ? mix(p,c,.34) : mix(c,sky,.18);
        let q = f>.77?mix(a,S[7],.39):f<.23?mix(a,r[0],.28):a;
        b.set(x,y,mix(q,r[0],clamp(.17+d/100,0,.7)));
      }
    }
  }

  /* Зрители остаются силуэтами. Контраст бойцов всегда выше, а
     незанятые пролёты между ложами оставляют место для силуэта босса. */
  function stands(l,b,j,Y,s) {
    const R=rng(s), a = j===2, r=tint(cedar,l.sky[4],a ? .32:.17), w=b.w;
    const pitch = a?13:22, g= a?1:1.55, n=a?4:2;
    for(let x=30;x<w;x+=a?92:164) {
      const top=Y-R.int(a?122:84,a?210:141), H=a?48:72;
      b.rect(x,top,a?2:5,Y-top,r[1]);
      b.poly([x+1,top+3,x+H*.55,top+9,x+H*.35,top+H*.44,x+H*.51,top+H*.68,x,top+H*.75],
        (u,y)=>tone(red,1.6+.98*sin((u-x)/6)+(u-x<5 ? .8:0)));
      b.path([x+6,top+9,x+H*.37,top+14,x+11,top+23,x+H*.31,top+H*.54],brass[3],2);
      b.rect(x-2,top-5,6,6,r[5]); b.line(x-1,top-5,x+4,top-5,r[7]);
    }
    for(let row=0;row<n;row++){
      const y0=Y-(a?94:33)+row*pitch, kinds=[r,tint(silver, r[0],.55),tint(red,r[0],.43)];
      b.rect(0,y0+1,w,34,r[1]);
      for(let i=0;i<w+16;i+=R.int(a?7:13,a?11:21)){
        const y=y0-R.int(0,a?4:8), k=R.pick(kinds), H=R.int(5,8)*g;
        b.poly([i-6*g, y0+1,i-4*g,y-H+1,i+4*g,y-H+1,i+5*g,y0+2],k[2]);
        b.ellipse(i,y-H-2*g,2.7*g,3.5*g,k[3]);
        if(!a&&row===0&&hash2(i,1,s)>.34) l.farLive.push({x:i,y:y-H-Y,r:k,k:hash2(i,2,s)});
        b.rect(i-2*g,y-H-4*g,4*g,g,k[4]); b.rect(i-2*g,y-H-1*g,4*g,1,r[0]);
        if(R()<.31) {
          const X=i+R.int(-6,6);
          b.line(i,y-H+5,X,y-H-8,k[2],2);
          if(R()<.65) b.line(X,y-H-6,X+R.int(-6,6),y-H-16,k[4]);
        }
      }
      b.rect(0,y0,w,1,r[4]); b.rect(0,y0+1,w,4,r[1]);
    }
    if(!a) {
      for(let i=0; i<w; i+=26) {
        hallShield(b,i,Y-9,10,R.int(0,14),.6);
        if(i%130===0){b.rect(i-7, Y-88,14,90,r[2]);b.rect(i+5,Y-88,2,90,r[4]);b.rect(i-9,Y-83,18,4,brass[2]);}
      }
    }
  }

  function highlands(l,b,j,Y) {
    const {id,seed,sky:S}=l,s=seed+j*74,w=b.w,R=rng(s);
    const far=j===1, mid=j===2;
    const k=far ? .5:mid ? .34:.17, r=tint(l.r,S[6],k);
    if(id==='isles') {
      const n=far?62:mid?94:140;
      for(let x=R.int(-66,110);x<w+88;x+=R.int(n*1.4,n*3)) {
        const H=R.int(33,n), width=round(H*R.range(.72,1.55)), y0=Y-R.int(far?58:mid?29:-9,far?136:mid?95:53);
        wanderingRock(b,x,y0,width,H,r,s+x,true);
        if(far) wanderingRock(b,x+54,y0+22,13,16,r,s+x+1);
      }
      if(j===3)for(let x=149;x<w;x+=R.int(532,746)) {
        skyTemple(l,b,x,Y-R.int(56,74),s+x,tint(r,S[5],.36),x>550&&x<1290);
      }
      cloudBank(b,Y-(far?19:mid?-6:-23),tint(S.slice(2),r[1],.36),s+9,mid?36:24,far?202:166);
      return;
    }
    if(id==='twins') {
      if(far) {
        for(let x=0;x<w;x+=62) {
          const h=R.int(34,71);
          b.rect(x-5,Y-h,10,h,r[1]); b.rect(x-8,Y-h,16,6,r[3]); b.poly([x-3,Y-h,x,Y-h-28,x+3,Y-h],r[2]);
          b.noodle(x,Y-h,x+28,Y-h+42,x+61,Y-h,1,1,r[2]);
        }
      } else if(mid) {
        for(let x=0;x<w;x+=66){
          b.rect(x-6,Y-27,12,39,r[1]);
          b.rect(x-8,Y-35,16,9,r[3]);
          b.ellipse(x,Y-43,6,8,r[2]); b.ellipse(x+1,Y-44,3,5,r[5]);
        }
      }
      cloudBank(b,Y-(far?13:mid?2:-20),r,s,far?22:14,181); return;
    }
    if(id==='pass') {
      if(far) {
        const p=[]; for(let x=-70;x<w+90;x+=R.int(65,118)) p.push([x,R.int(68,145),R.range(.6,1.88),R.range(.69,2)]);
        ridge(b,Y+32,21,p,r,s,tint(l.r.slice(4),S[6],.44)); return;
      }
      for(let x=0; x<w;x+=R.int(mid?7:63,mid?18:158)) {
        const H=mid?R.int(25,88):R.int(83,136);
        if(mid) {
          fir(b,x,Y-21,H,s+x,{r,bark:r,wide:.17});
        } else {
          const y=Y+R.int(-13,10);
          cliff(b,x,y,R.int(48,130),R.int(37,95),r,s+x,.6);
          if(R() < .62) spruce(b,x-18,y,H,s+x,r);
        }
      }
      cloudBank(b,Y-(mid?12:-12),tint(r,S[5],.3),s,25,206);return;
    }
    const hot=id==='forge', c=hot?hex('#d55422'):hex('#6486aa');
    for(let x=-36;x<w+42;x+=R.int(36,far?83:mid?126:190)){
      const h=R.int(25,far?139:mid?121:86), width=R.int(17,far?67:88);
      const base=Y+R.int(8,29);
      cliff(b,x,base,width,h,r,s+x,hot ? .2:.8);
      for(let i=0; i<3;i++) cliff(b,x+R.int(-46,46), base+8,R.int(7,22),floor(h*R.range(.24,.8)),r,s+i+1,hot ? .2:.81);
      if(h>85 && !far){
        if(hot) {
          b.rect(x-4,base-h+14,9,h-7,r[0]);
          for(let e=-3; e<4;e++) {
            const n=R.int(1,4);
            b.rect(x+e,base-h+15,1,h-8,mix(r[2],ember[n],.75));
          }
          halo(b,x,base-h+30,45,79,ember[3],.38);
        } else {
          b.poly([x-4,base-h*.7,x-2,base-h-32,x+3,base-h*.7],r[1]);
          b.ellipse(x-2,base-h-30,1.4,1.4,S[6]);
        }
      }
    }
    if(id==='storm'&&mid) for(let x=239;x<w;x+=373)stormArc(l,b,x,Y+15,s+x,r);
    if (hot && mid) for(let x=0;x<w;x+=130) {
      const beamY=Y-227, steel=tint(r,ink,.19);
      b.rect(x,beamY,130,9,steel[2]);b.rect(x,beamY,130,2,steel[4]);
      b.path([x,beamY+4,x+67,beamY+31,x+129,beamY+4],steel[1],5);
      b.line(x,beamY,x,Y-157,steel[1],5);
      if(x%390===0) {
        b.rect(x-8,beamY-15,16,243,steel[1]);
        b.rect(x+3,beamY-15,4,236,steel[3]);
        b.path([x-40,beamY+6,x,beamY+54,x+47,beamY+6],steel[1],8);
      }
      chain(b,x,Y-155,x+129,Y-185,61,r,1);
      chain(b,x+64,Y-225,x+64,Y-66,0,r,.69);
    }
    cloudBank(b,Y-(far?13:mid?-6:-16),tint(r,c,.29),s+10,hot?18:24,195);
  }

  function spruce(b,x,y,h,s,r) {
    const R=rng(s), w=h*.29;
    b.poly([x-3, y, x-1, y-h, x+1,y-h,x+4,y],r[2]);
    for(let i=0;i<12;i++){
      const k=(i+.5)/12, by=y-h*(k*.88+.12), width=(1-k)*w;
      for(const d of [-1,1]) {
        const ww=R.range(.77,1.15)*width+1;
        const t=h*.19;
        b.poly([x-d*1,by-t, x+d*ww*.48,by-t*.35, x+d*ww,by+3, x+d*ww*.43,by, x-d*2,by+6],r[d>0?2:1]);
        b.poly([x,by-t, x+d*ww*.5,by-t*.4,x+d*ww,by+1,x+d*ww*.7,by-1,x+d*ww*.45,by-5,x,by-t*.5],r[d>0?5:3]);
        b.line(x,by-t,x+d*ww*.5,by-t*.4,r[d>0?7:5]);
        b.line(x+d*ww*.5,by-t*.4,x+d*ww,by,r[d>0?6:4]);
        for(let j=0;j<7;j++) {
          const a=R(), e=by-t*(1-a)*.65;
          b.line(x+d*ww*a,e,x+d*(ww*a+1),e+R.int(1,5),r[R.int(3,5)]);
        }
      }
    }
  }

  /* ---------- Цепи, пролёты и подвалы ---------- */
  function chain(b,x0,y0,x1,y1,sag,r=silver,k=1) {
    const n=max(1,round((Math.hypot(x1-x0,y1-y0)+abs(sag)*.58)/(5*k)));
    const at = t => [lerp(x0,x1,t),lerp(y0,y1,t)+sag*4*t*(1-t)];
    let [u,v]=at(0);
    for(let i=1;i<=n;i++) {
      const [x,y]=at(i/n), t=i%2;
      if(t && k>.71) {
        b.line(u,v,x,y,r[0],max(3,round(4*k))); b.line(u,v,x,y,r[3],max(2,round(3*k)));
        b.line(u,v,x,y,r[0],max(1,round(k)));
      } else b.line(u,v,x,y,r[1],max(2,round(2*k)));
      b.line(u,v,(x+u)*.5,(y+v)*.5,r[t?4:3],max(1,k));
      u=x;v=y;
    }
  }

  /* Периметр свода, по одному клину за раз. В пустом проёме
     видна следующая галерея. */
  function vaultArch(b, cx, cy, radius, depth, r, seed, sideHeight = 0) {
    const n = max(7,round(radius/6)*2 + 1), out=radius+depth;
    for(let i=0;i<n;i++){
      const a=i*PI/n, z=(i+1)*PI/n, key=i===(n-1)/2;
      const at = (u,d) => [cx-cos(u)*d, cy-sin(u)*d];
      const edge=key?out+3:out, inner=key?radius-3:radius;
      const w=2+(hash2(i,1,seed)>.59?1:0)+(i<n*.63?0:1);
      b.poly([...at(a,inner),...at(z,inner),...at(z,edge),...at(a,edge)],r[w]);
      b.line(...at(a,inner),...at(z,inner),r[1]); b.line(...at(a,edge),...at(z,edge),r[5]);
      b.line(...at(a,edge),...at(a,inner),r[0]);
    }
    if(sideHeight>0) for(const d of [-1,1]){
      const x=round(cx+(d<0?-out:radius));
      for(let j=0;j<sideHeight;j+=13){
        const y=cy+j;
        b.rect(x,y,depth,13,r[2+(j%3===0?1:0)]);
        b.rect(x,y,depth,1,r[0]); b.rect(x+depth-2,y+1,1,12,r[4]);
      }
      b.rect(x-2,cy-2,depth+4,6,r[1]);b.rect(x-2,cy-2,depth+4,1,r[6]);
      b.rect(x-2,cy+sideHeight-6,depth+4,6,r[1]);b.rect(x-2,cy+sideHeight-6,depth+4,1,r[5]);
    }
  }

  function caveRow(l,b,j,Y) {
    const w=b.w, s=l.seed+j*163, R=rng(s);
    const r=tint(l.r,l.sky[4],[.65,.42,.21,.08][j]), gold=tint(brass,l.sky[3],.38);
    if(l.id==='mine2') {
      if(!j) {
        for(let x=0;x<w;x+=R.int(29,86)) {
          const y=Y+7;
          cliff(b,x,y,R.int(37,103),R.int(92,232),r,s+x,.6);
          if(R()<.37) {
            const X=x+R.int(-11,11),Y=y-R.int(61,131),H=R.int(18,42);
            gemFan(b,X,Y+8,H,s+X,tint(R()<.35?crystalB:crystalA,r[3],.34));
            let u=X,v=Y;
            for(let k=0;k<8;k++){
              const a=u+R.int(-5,5),z=v+R.int(3,10);
              b.line(u,v,a,z,tone(crystalA,3.8+R()*1.41));
              if(k%3===0)b.line(u,v,u+R.int(6,16),v+R.int(1,9),crystalA[3]);
              u=a;v=z;
            }
            halo(b,X,Y,29,H+23,l.stone,.33);
          }
        }
      } else if(j===1) {
        for(let x=-32;x<w;x+=R.int(35,97)){
          const h=R.int(46,195), h0=R.int(48,143), e=R.int(19,77);
          const z=R.int(-11,14);
          b.poly([x-e,Y-268,x+z,Y-h0,x+e,Y-268],wash(r,1,13,38,s+x));
          cliff(b,x,Y+15,e,h,r,s+x+89,.75);
        }
      } else if(j===2) {
        for (let x=0; x<w; x+=170) {
          b.rect(x-5,0,10,b.h,r[1]);
          b.path([x,Y+14,x+80,Y-67,x+170,Y+24],r[2],6);
          b.rect(x,Y-70,170,7,r[2]); b.rect(x,Y-63,170,1,r[3]);
          if (x%340===0) {
            b.line(x+10,Y-72,x+155,Y-72,r[1]);
            b.poly([x+22,Y-89,x+55,Y-89,x+50,Y-76,x+28,Y-76],r[0]);
            b.ellipse(x+34,Y-75,3,3,r[1]);b.ellipse(x+46,Y-75,3,3,r[1]);
          }
        }
      } else {
        for(let x=36;x<w;x+=R.int(118,228)){
          chain(b,x,0,x,Y-R.int(64,142),0,r);
          gemFan(b,x,Y+31,R.int(26,79),s+x,tint(crystalA,r[2],.54));
        }
      }
      return;
    }
    if(l.id==='burrow') {
      if(!j) {
        ashlar(b,0,w,b.h,()=>0,s,{r,row:32,w:65});
        for(let x=95; x<w; x+=266) {
          b.ellipse(x,Y-87,56,89, r[0]);b.rect(x-56,Y-87,112,107,r[0]);
          const hot=tint(ember,r[0],.26);
          for(let e=-55;e<56;e++) {
            const h=R.int(2,14)+vnoise(e/12,0,x)*51;
            for(let yy=0;yy<h; yy++) b.set(x+e,Y-yy-31,tone(hot,4.4-yy*.062));
          }
          halo(b,x,Y-72,96,116,ember[3],.72);
        }
      } else if(j===1) {
        for(let x=24; x<w; x+=142) {
          b.rect(x-12,0,24,b.h,r[1]);b.rect(x+8,0,4,b.h,r[4]);
          b.path([x,Y-89,x+65,Y-168,x+142,Y-94],r[1],16);
          b.rect(x,Y-181,148,18,r[1]);
        }
      } else if(j===2) {
        for(let x=58;x<w;x+=R.int(142,247)) {
          const base=Y-R.int(87,136);
          b.rect(x-19,0,38,b.h,r[2]); b.rect(x+11,0,7,b.h,r[4]);
          chain(b,x+62,0,x+62,base,0,r);
          b.ellipse(x+62,base+8,6,9,r[3]);b.ellipse(x+62,base+8,4,6,r[1]);
          if(R()>.5) haunch(b,x+62,base+6,R.int(34,68),s+x,tint(red,r[0],.45));
          else {
            b.ellipse(x+62,base+29,20,20,r[1]);
            b.rect(x+59,base+30,7,43,r[2]);b.rect(x+63,base+30,2,43,r[4]);
            b.ellipse(x+62,base+29,17,17,r[4]);b.ellipse(x+62,base+30,15,15,r[2]);
          }
        }
      } else {
        for(let x=0;x<w;x+=R.int(93,201)) {
          const h=R.int(33,50);
          b.rect(x,Y-h,38,h+34,r[1]);b.rect(x+2,Y-h+3,33,h,r[2]);
          b.rect(x-4,Y-h-8,59,12,r[3]); b.rect(x-4,Y-h-8,59,2,r[4]);
        }
      }
      return;
    }
    const throne=l.id==='throne', vaults=l.id==='bone';
    if(!j) {
      // Узкие окна и дальний зал видны через два ряда арок.
      b.rect(0,0,w,b.h,r[0]); const color=throne ? l.sky[5] : vaults? brass[4] : l.sky[6];
      for(let x=36; x<w; x+=89) {
        const h=R.int(55,125);
        b.ellipse(x,Y-h,12,24,color); b.rect(x-12,Y-h,24,h-12,color);
        for(let xx=-8;xx<10;xx+=5) b.rect(x+xx,Y-h-18,2,h+16,r[1]);
        for(let yy=Y-h-3;yy<Y-17; yy+=24) b.rect(x-15,yy,30,3,r[1]);
        halo(b,x,Y-h*.6,75,h,color,.47);
      }
    } else if (j===1) {
      for(let x=0;x<w+66;x+=78){
        vaultArch(b,x,Y-96,31,9,r,s+x,140);
        if(!throne) vaultArch(b,x,Y-17,30,10,r,s+x+6,64);
        b.rect(x-39,0,78,Y-133,r[2]);
        if (vaults && R()>.5) {
          for(let i=-1;i<=1;i++) b.rect(x+i*7-1,Y-83,3,61,r[2]);
        }
      }
    } else if(j===2) {
      if(throne) {
        for(let x=0;x<w+42;x+=136) {
          hallColumn(b,x,Y+11,19,262,s+x,{dim:.8,rim:.12,bands:[[12,9],[93,8],[143,10]]});
          carvedBeam(b,x,x+136,Y-166,14);
          b.path([x,Y-109,x+62,Y-161,x+138,Y-112],r[1],7);
          for (let k=0;k<6;k++) hallShield(b,x+15+k*21,Y-180,10,k+x,.8);
        }
      } else {
        for(let x=0;x<w+123;x+=122){
          b.rect(x-24,0,48,Y+40,r[2]);b.rect(x+14,0,7,Y+40,r[3]);
          if(vaults) for(let j=0;j<5;j++) hallShield(b,x,Y-20-j*28,13,j+x,.52);
          else for(let j=0;j<6;j++){
            const Y0=Y-24-j*30;
            b.rect(x-22,Y0,42,18,r[0]);
            for(let i=0;i<8;i++) b.rect(x-19+i*5,Y0,2,18,r[2]);
          }
          if(R()>.5) chain(b,x+16,Y-168,x+109,Y-129,R.int(8,38),r,.72);
        }
      }
    } else {
      for(let x=0;x<w;x+=throne?235:194) {
        if (throne) {
          b.rect(x-15,0,30,Y-82,r[1]);
          hallColumn(b,x,Y+7,27,163,s+x,{dim:.55,rim:.16,bands:[[22,8],[96,10],[142,11]]});
          goldSnake(b,x,Y-127,Y-22,27,29,s+x,{dim:.6,s:1,head:1,t:5});
          if(x%470) hallCloth(b,x+31,Y-185,28,97,'rune',.73);
        } else {
          vaultArch(b,x+96,Y-83,80,17,r,s+x,132);
          b.rect(x-11,Y-99,21,161,r[2]);
          b.rect(x-15,Y-97,29,6,r[4]);
          if(vaults) {
            b.rect(x+1,Y-141,190,2,gold[2]);
            for(let i=0;i<6;i++) hallShield(b,x+i*23+34,Y-145,11,x+i,.32);
          } else {
            chain(b,x,Y-147,x+102,Y-178,38,r,.84);
            chain(b,x+102,Y-178,x+198,Y-147,38,r,.84);
          }
        }
      }
    }
  }

  function vista(l,b,j,Y) {
    if(['inn','harvest','barrows'].includes(l.id))return roadDistance.valley(l,b,j,Y,moon);
    if(l.id==='pass')return passRidge(l,b,j,Y);
    if(l.inside) caveRow(l,b,j,Y);
    else if(!j) horizon(l,b,Y);
    else if(['pass','storm','isles','forge','twins'].includes(l.id)) highlands(l,b,j,Y);
    else lowHills(l,b,j,Y);
  }

  /* ---------- Край пути ---------- */
  function veil(l) {
    const b=new Buf(512,70), c=mix(l.sky[5],l.sky[6],.42), s=l.seed;
    for(let y=0;y<70;y++) for(let x=0;x<512;x++) {
      const n=(wave(x,y/14,s,512,61)*.73 + wave(x,y/5,s+4,512,19)*.27)*sin(y/70*PI);
      const a=n>.58?72:n>.47?49:n>.37?30:n>.28?18:n>.19?8:0;
      if(a) b.set(x,y,(c&0xffffff)|(a<<24));
    }
    return b;
  }

  /* Очень близкий кадр почти в тени. Верхушки на всех картах лежат
     ощутимо ниже стоп. У провалов двигатель опустит этот слой ещё ниже. */
  function foreground(l) {
    const b=new Buf(720,170), R=rng(l.seed+683), c=l.r, isles=l.id==='isles', crop=l.id==='harvest';
    const base=isles?102:crop?21:38;
    for(let n=0;n<3;n++) {
      const C=mix(c[3-n],ink,[.54,.66,.82][n]);
      const phase=R.range(0,6);
      const at=x=>base + n*24 + 6*sin(x/720*TAU*(n+2)+phase) + 3*sin(x/720*TAU*7);
      for(let x=0; x<720;x++) {
        const y=round(at(x));
        b.rect(x,y,1,170,C);
        if(l.floor==='loam' || crop || l.floor==='dock') {
          if(R()<.72) {
            const h=R.int(2,crop?23:10), d=R.int(-6,6);
            b.path([x,y+1,x+d*.32,y-h*.51,x+d,y-h],C);
            if(crop && R()<.7) b.line(x+d,y-h,x+d+3,y-h-8,C,2);
          }
          if(R()<.054) b.ellipse(x,y, R.int(4,22),R.int(3,10),C);
        } else if(!isles && R()<.041) {
          const h=R.int(6,22), w=R.int(8,39);
          b.poly([x-w*.5,y+5,x-w*.24,y-h+5,x+w*.26,y-h,x+w*.48,y+4],C);
        }
      }
      if(isles) continue;
      for(let i=0;i<6;i++) {
        const x=R.int(20,693), y=at(x), h=R.int(12,40);
        if(l.id==='prison' || l.id==='mine2' || l.id==='forge') {
          chain(b,x-57,y+22,x,y-h,21,[C,C,C,C,C],1.4);
          b.rect(x-4,y-h-5,8,h+9,C);
        }
        if(['ring','ford','inn','holm2','throne'].includes(l.id)) {
          b.line(x,y+3,x+R.int(-20,25),y-h,C,5);
          b.ellipse(x+10,y+3,17,17,C);
        }
        if(l.id==='delta' || l.id==='wild') for(let j=0;j<5;j++) {
          const dx=R.int(-15,15);b.line(x+dx,y+4,x+dx*1.6,y-h+j*2,C); b.line(x+dx*1.6,y-h+j*2,x+dx*1.7,y-h-8+j*2,C,3);
        }
      }
    }
    return b;
  }

  function depths(l,b) {
    const Y=WORLD_UP, {id,r,seed:s,w}=l, mist=id==='isles'||id==='storm', water=id==='delta'||id==='holm2'||id==='ford', lava=id==='forge';
    const c=water ? (id==='delta'?colours('0c1719 132a2b 243c3b 36544c 4e6953 8a985e aeb67e'):id==='holm2'?colours('14161a 222126 393035 544541 79624d a6754f d98952'):colours('171d22 263134 354447 50595a 786958 988465 d3a371')) :
      lava?colours('2b1110 571913 852710 b94413 de7318 ffad32 ffe487'): mist?tint(l.sky.slice(1),r[2],.18):l.r;
    for(let x=0;x<w;x++){
      const high=Y- l.y[x], cap=mist?-8:water?-7:32;
      const start=LAND.cutPits?high+4:min(Y+2,high+cap);
      const a=mist ? Y-28-round(vnoise(x/80,3,s)*17):water?Y-7: start;
      const y0=water?a:min(a,start), y1=water?Y+148:mist?Y+231:Y+112;
      if(!mist && !water && !l.pits.length && high<=Y+1) continue;
      for(let y=y0; y<y1; y++) {
        const d=y-Y, idx=y*w+x;
        if(mist){
          const q=vnoise(x/39,y/9,s)+vnoise(x/17,y/3,s+2)*.34;
          const k=3.1+(id==='storm'?-.71:0)+q*2.15-max(0,d)*.031;
          const v=d<126?tone(c,k):mix(tone(c,k),ink,smooth((d-126)/85)), m=min(1,(y-y0)/max(1,Y-y0));
          b.d[idx]=(v&0xffffff)|(round(smooth(m)*255)<<24);
        } else if(water) {
          const q=vnoise(x/29,y/1.82,s), a0=vnoise((x+q*7)/37,y/31,s+1);
          const k=3.1-d*.023+(q-.5)*2.1+(a0-.5)*1.6 + (q>.78?1.18:0);
          b.d[idx]=tone(c,k);
        } else if(lava) {
          const q=vnoise(x/16,y/5,s+1), n=vnoise(x/37,y/9,s+2);
          b.d[idx]=tone(c,(d<35 ? .7:3.6)+(q-.5)*2+(n-.5)*2.4 - max(0,d-59)*.045);
        } else {
          const q=vnoise(x/19,y/50,s+9);
          b.d[idx]=tone(r, min(2,2.4+q-d*.042));
        }
      }
    }
    if(mist) {
      for(let i=0;i<w/128;i++) {
        const x=round(hash2(i,1,s)*w), y=Y+round(10+hash2(i,2,s)*82);
        if(y>Y+37)wanderingRock(b,x,y,round(16+hash2(i,3,s)*23),round(16+hash2(i,4,s)*25),tint(r,c[4],.65),s+9+i,false);
      }
    }
  }

  /* Берега гати у воды и мостки. В высокой воде щели остаются видны. */
  function boardwalk(l,f,left,right,s) {
    const {w,y:r}=l, oak=l.id==='delta'?tint(cedar,l.r[3],.24):l.id==='holm2'?tint(cedar,ink,.19):cedar;
    const H=x=>FRONT_UP - r[clamp(round(x),0,w-1)];
    for(let x=left+6;x<right;x+=52) {
      const end=min(x+46,right-4), Y=H(x), Z=H(end);
      if(end>x+11) {
        const heat=hash2(x,7,s);
        if(heat>.28){
          f.line(x,Y+7,end,Z+49,oak[0],6); f.line(x,Y+6,end,Z+48,oak[3],2);
        }
        if(heat<.77){
          f.line(x,Y+52,end,Z+13,oak[1],5); f.line(x,Y+50,end,Z+11,oak[3],2);
        }
        if(heat>.39&&heat<.63){
          const X=round((x+end)*.5),v=round((Y+Z)*.5)+29;
          f.ellipse(X,v,3,3,oak[1]);f.rect(X,v-1,2,2,silver[3]);
        }
      }
      f.rect(x-5,Y+5,9,142,(X,V)=>tone(oak,3+(X-x)*.29-(V-Y)*.029+(vnoise(X/2,V/15,s)-.5)));
      f.rect(x-6,Y+14,11,3,oak[0]);f.rect(x-6,Y+15,11,1,oak[5]);
      for(let z=0;z<3;z++) f.rect(x-7+z,Y+29+z*2,15-z*2,1,l.r[2]);
    }
    for(let x=left; x<right; x++){
      const y=H(x), i=(x-left)%19, q=hash2(floor((x-left)/19),1,s);
      for(let v=-1;v<14;v++){
        const k=v<0?6:v<3?4.8:v===3 ? .6:v<9?3:v===9?1:v===10?4:2;
        f.set(x,y+v,tone(oak,k+(q-.5)*1.2 - (i===0&&v<9?2.2:0) + vnoise(x/6,v,s)-.52));
      }
      if(i===3 || i===15) { f.set(x,y+2,oak[0]);f.set(x+1,y+2,silver[4]); }
    }
  }

  /* Грани плавающих осколков направлены к их острию. Слой корней под
     верхней полкой и кромка в три клетки обозначают реальную ширину. */
  function cliffFloor(l,f,left,right,s) {
    const id=l.id, r=l.r, w=right-left;
    const isles=id==='isles', burning=id==='forge', snow=id==='pass', deep=id==='storm'||id==='mine2';
    const R=rng(s), skew=R.range(.33,.72), size=clamp(w,42,255);
    const moss = id==='delta'?HUE.moss:isles?colours('172412 28441d 456b28 689434 95b343 bacc57'):tint(HUE.moss,r[4],.55);
    const blades = max(3, round(w/(burning?14:22)));
    const ridges = [left];for(let i=1;i<blades;i++)ridges.push(round(left+(i+R.range(-.31,.31))*w/blades));
    ridges.push(right);
    for(let n=0;n<blades;n++){
      const X=ridges[n], Z=ridges[n+1], strength=R.range(.42,1.66), top=R.int(0,4);
      const len = R.range(.75,1.21), rise=R.range(-.23,.23), width=Z-X;
      for(let x=X;x<Z;x++) {
        const u=(x-left)/w, v=(x-X)/width, t=(u-skew)/(u<skew?skew:1-skew);
        const y=FRONT_UP-l.y[x], mantle=5+round(vnoise(x/17,3,s)*8);
        const m=isles && w<237?clamp(.24 + .86*falloff(t),.1,1):1;
        const H=isles ? round((.39*size+28)*m*len + 4*vnoise(x/5,n,s) - abs(v-.5)*10) : 161;
        const lean=round((x-(left+skew*w))*.078);
        for(let j=0;j<H;j++) {
          const q=j/H, V=y+j, k=x-(isles?round(lean*q):0);
          const rib=vnoise(x/3,V/18,s+9);
          const p=v+rise*q+(rib-.5)*.13;
          const seam=p<.095 || p>.972;
          const tone0=p<.18?1.9:p<.66?3.4:p<.86?2.6:1.75;
          const n0=vnoise((x+floor(j/14)*2)/13,V/9,s);
          let a = tone0+strength*.56+n0*1.24-1.6-min(2.6,j*.028)-q*.32;
          if(seam) a-=1.4; if(j<5) a+=.37; if(j<16 && p>.75) a+=.6;
          if(mantle>j && isles) a-=1;
          let c=tone(r,a);
          if(isles && q>.85)c=mix(c,l.sky[4],clamp((q-.85)*2,0,.32));
          if(burning && seam && n0>.48 && j>mantle*.9 && j<95)c=tone(ember,3.8+1.5*(n0-.46)-q);
          if(deep && n0>.74 && p>.66 && p<.75 && j<55)c=mix(c,l.stone,.24);
          if(k>=0 && k<f.w) { f.set(k,V,c); if(isles && k>left && !f.get(k-1,V))f.set(k-1,V,tone(r,a-.64)); }
        }
        if (isles) {
          for(let j=-1;j<3+round(mantle*.41);j++) f.set(x,y+j,tone(moss,4.4-j*.57 + (vnoise(x/5,j/4,s)-.5)*2));
          if(R()<.48) f.line(x,y,x+R.int(-2,2),y-R.int(1,5),moss[R.int(2,4)]);
          if(R()<.08) ivy(f,x,y+3,R.int(7,29),x+s,moss);
        } else if(snow) {
          const k=round(4+vnoise(x/8,5,s)*6);
          for(let j=-1;j<k;j++) f.set(x,y+j,tone(r,7-j*.25+ (vnoise(x/7,j,s)>.63 ? .65:0)));
          if(R()<.12) {
            const h=R.int(6,24);
            f.poly([x,y+k-2,x+R.int(1,2),y+k+h,x+4,y+k-2],r[4]);
            f.line(x+3,y+k-2,x+1,y+k+h,r[6]);
          }
        } else {
          f.rect(x,y,1,4,r[4]); f.set(x,y,r[6]); f.set(x,y+4,r[1]);
          if (v<.04) f.rect(x,y,1,5,r[2]);
        }
      }
    }
    if(isles) for(let j=0;j<round(w/19)+1;j++) {
      const x=R.int(left+3,max(left+4,right-4)), y=FRONT_UP-l.y[x]+R.int(7,16), d=R.int(-9,9), H=R.int(18,45);
      f.noodle(x,y,x+d,y+16,x+d*.5,y+H,1.6,.24,moss[0]);
      for(let i=6;i<H;i+=R.int(4,8)){
        const t=i/H, X=x+d*t*(2-1.5*t);
        f.ellipse(X+(i%2?1:-1),y+i,2,1.6,moss[R.int(0,3)]);
      }
    }
  }

  function pavestones(l,f,left,right,s) {
    const {r,floor:kind}=l, size=kind==='inlay'?29:34, board=kind==='board';
    for(let x=left;x<right;x++) {
      const y=FRONT_UP-l.y[x], n0=vnoise(x/26,2,s);
      for(let j=0;j<132;j++) {
        const row=floor((j-10)/13), i=x+(row&1?size/2:0), d=i%size, v=(j-10)%13;
        const u=hash2(floor(i/size),row,s), n=vnoise(x/9,j/6,s+1);
        let k=2.2+(u-.5)*1.8+(n-.5)*1.74-j*.022;
        if(v===0)k++;
        if(d<1 || v===12)k-=1.6;
        if(j<10)k=(j<2?5.3:j<6?3.7:j===6?1.9:j<9?2.7:1) + (n0-.5)*2 - (x%26===1?2:0);
        f.set(x,y+j,tone(r,k));
      }
      if(kind==='inlay'){
        f.set(x,y+4,brass[4]); f.set(x,y+16+round(sin(x/4)*4),brass[2]);f.set(x,y+16-round(sin(x/4)*4),brass[3]);
        if(x%13===0) f.rect(x-1,y+15,3,3,brass[4]);
      }
      if(board) {
        const d=(x+16)%37;
        for(let i=0;i<13;i++)f.set(x,y+i,tone(cedar,i>.5?(i<7?3.7:2)+(n0-.5)*2-(d===0?2:0):6));
        f.set(x,y+7,cedar[1]); f.set(x,y+9,l.id==='throne'?brass[3]:cedar[4]);
        if(d===3)f.set(x,y+3,ink);
        if(l.id==='throne' && n0>.6) f.set(x,y,r[6]);
      }
    }
  }

  function earthen(l,f,left,right,s) {
    const {r,id}=l, R=rng(s), wood=['inn','wild','barrows','delta'].includes(id), web=id==='web', clay=id==='ford'||id==='ring';
    const turf = id==='wild'?r:id==='inn'||id==='barrows'||id==='delta'?tint(HUE.grass,r[3],.47):r;
    const soil = web ? tint(cedar,r[1],.62) : id==='ford' ? r : tint(cedar,r[0],.25);
    for(let x=left; x<right;x++) {
      const y=FRONT_UP-l.y[x], cap=round(3 + 4*vnoise(x/23,1,s)+1.4*vnoise(x/6,1,s));
      for(let j=0;j<118;j++) {
        const t=vnoise(x/42,j/12,s), k=vnoise(x/12,j/4,s+9);
        const a=2.6+(t-.53)*2.9+(k-.52)*1.38-max(0,j-15)*.027;
        const c=j<cap?tone(turf,(j<1?5:3.7)+k*1.4-j*.34):tone(soil,a-(j===cap?2.4:j===cap+1?1.47:0));
        f.set(x,y+j,c);
      }
      if (!clay && R()<.57) {
        f.line(x,y+2,x+R.int(-3,4),y-R.int(1,5),turf[R.int(2,5)]);
      }
      if(clay && R()<.11) f.ellipse(x,y+R.int(3,10),2,1,soil[R.int(1,4)]);
    }
    if(wood || web) for(let i=0;i<round((right-left)/83);i++) {
      const x=R.int(left+5,right-6), y=FRONT_UP-l.y[x]+6, dx=R.int(-26,30);
      for(let d=-1;d<=1;d++) f.noodle(x+d,y,x-dx*.4+d,y+14,x+dx+d,y+R.int(24,66),3,.25,soil[d+2]);
      if(web) f.noodle(x,y,x+12,y+30,x-17,y+27,.8,.42,l.r[4]);
    }
  }

  function footingArt(l,f,b) {
    if(l.id==='pass')return passGround(l,f,b);
    const spans=[]; let x=0;
    for(const pit of l.pits) {
      const end=min(l.w,floor(pit.x0)+1);
      if(end>x) spans.push([x,end]); x=max(x,Math.ceil(pit.x1));
    }
    if(x<l.w)spans.push([x,l.w]);
    for(const [a,z] of spans){
      const s=l.seed+a*13;
      if(l.floor==='dock') boardwalk(l,f,a,z,s);
      else if(['snow','basalt','isle'].includes(l.floor)) cliffFloor(l,f,a,z,s);
      else if(['board','inlay','stone'].includes(l.floor)) pavestones(l,f,a,z,s);
      else earthen(l,f,a,z,s);
      rim(l,f,a,z,s);
    }
    if(!['dock','isle','snow','basalt'].includes(l.floor)) {
      for(const q of l.pits) for(const [x,d] of [[floor(q.x0),-1],[Math.ceil(q.x1),1]]){
        const y=FRONT_UP-l.y[clamp(x,0,l.w-1)];
        for(let j=0; j<58; j++){
          const n=round(vnoise(j/7,1,x)*3);
          f.rect(x+(d<0?-n:0),y+j,n,1,l.r[j<3?6:j<8?3:1]);
        }
      }
    }
    /* Сделанные вручную и разрушаемые перекрытия добавляет сама земля. */
    for(const e of LEDGES) {
      if(e.off || e.noArt)continue;
      const start=round(e.x0)-4, end=round(e.x1)+4, oak=e.wood||['web','wild','inn','burrow','holm2','delta','mine2'].includes(l.id);
      const r=oak?l.id==='web'?tint(cedar,l.r[3],.38):cedar:l.r, H=x=>WORLD_UP-round(e.at?e.at(clamp(x,e.x0,e.x1)):e.h);
      const s=l.seed+start;
      deckSupports(l,b,start,end,H,s);
      for(const [x,d] of [[start+6,1],[end-6,-1]]) {
        const y=H(x), base=centerY(l,x);
        if(e.hung || l.id==='web' || !noPits(l,x,1)){
          if(l.id==='web') b.noodle(x,y,x+d*6,y-78,x-d*8,y-218,1.3,1,tone(l.r,5));
          else chain(b,x,0,x,y,0,silver,.78);
        } else if(oak) {
          b.rect(x-3,y,6,base-y+3,cedar[2]);b.rect(x+1,y,2,base-y+2,cedar[4]);
          b.line(x,y+28,x+d*15,y+5,cedar[1],4);b.line(x+1,y+28,x+d*15,y+5,cedar[4]);
        } else {
          b.poly([x-6,y+5,x+6,y+5,x-d*3,y+22],r[2]);
          if(l.id==='isles') ivy(b,x,y+9,28,s+x);
        }
      }
      for(let x=start;x<=end;x++){
        const y=H(x), v=vnoise(x/8,1,s), k=round(v*1.4);
        for(let j=0;j<10;j++) b.set(x,y+j,tone(r,[6,4,4,2,3,3,2,2,1,0][j]+k-((x-start)%21<1&&j<7?2:0)));
        if(l.id==='pass') b.rect(x,y,1,2,l.r[7]);
        if(l.id==='isles') b.rect(x,y,1,2,HUE.moss[4]);
      }
      deckDetails(l,b,start,end,H,s);
    }
    for(const e of LADDERS) {
      if(e.off || e.noArt) continue;
      const x=round(e.x), y0=WORLD_UP-min(e.h0,e.h1), y1=WORLD_UP-max(e.h0,e.h1);
      const r=e.k==='chain'?silver:cedar;
      if(l.id==='web') {
        for(const d of [-1,1]) b.noodle(x+d*5,y0,x+d*7,(y0+y1)/2,x+d*5,y1-7,1,1,l.r[6]);
        for(let y=y0-6;y>y1;y-=7)b.noodle(x-6,y,x,y+3,x+6,y,.71,.71,l.r[5]);
      } else timberLadder(b,x,y0,y1,r);
    }
  }

  /* ---------- Декорации ближнего плана ----------
     Знамя, фонарь, опора и кладка встраиваются в разные постройки.
     Блик лежит справа на выступающем ребре бруса. */
  function upright(b,x,y,h,w,r=cedar,s=13) {
    const a=round(x-w/2), z=a+w;
    b.rect(a,y-h,w,h,(i,j)=>tone(r,2.4+(i-a)/w*2 + (vnoise(i/2,j/21,s)-.55)*1.6));
    b.rect(a,y-h,1,h,r[0]); b.rect(z-1,y-h,1,h,r[5]); b.rect(a,y-h,w,1,r[6]);
    for(const dy of [6,h-9]) {
      b.rect(a-1,y-dy-2,w+2,4,r[0]); b.rect(a-1,y-dy-1,w+2,2,r[3]);
      b.rect(z-4,y-dy-1,2,1,r[6]);
    }
  }
  function beam(b,x0,y0,x1,y1,w,r=cedar) {
    const q=Math.hypot(x1-x0,y0-y1)||1, nx=(y1-y0)/q, ny=(x0-x1)/q;
    for(let i=0;i<w;i++){
      const j=i-w/2; b.line(x0+j*nx,y0+j*ny,x1+j*nx,y1+j*ny,r[i===0?0:i===w-1?6:i>w*.66?4:2],2);
    }
  }
  function lintel(b,x,y,w,h,r=cedar) {
    b.rect(x-w/2,y-h,w,h,(i,j)=>tone(r,3.2+(vnoise(i/19,j/3,x)-.5)*2));
    b.rect(x-w/2,y-h,w,1,r[6]); b.rect(x-w/2,y-2,w,2,r[1]);
    for(const d of [-1,1]) {
      b.rect(x+d*(w/2-5),y-h+2,2,2,r[1]); b.set(x+d*(w/2-5)+1,y-h+2,r[6]);
    }
  }
  function pennant(b,x,y,w,h,r=red,mark=0) {
    const s = x*7+y;
    b.rect(x-w/2-5,y-3,w+10,4,cedar[2]); b.rect(x-w/2-5,y-3,w+10,1,brass[4]);
    for (let i=0; i<w; i++) {
      const px=round(x-w/2+i), f=(i+.5)/w, v=sin(f*13+1.6)+sin(f*5)*.24;
      const len=round(h*(.84+.16*abs(f-.5)*2) - vnoise(i/3,1,s)*4 - (hash2(i,1,s)<.09?10:0));
      for(let j=0; j<len;j++){
        const edge=i<2||i>w-3||j===len-4;
        b.set(px,y+j,tone(edge?brass:r,(edge?2.7:2.5)+v-j/h*.63+(j<4?-1:0)));
      }
    }
    const cy=y+h*.42;
    if(mark===7) { // вороново перо
      b.noodle(x-6,cy+9,x+5,cy+2,x+7,cy-11,1,1,brass[5]);
      for(let i=0;i<5;i++){
        b.line(x-2+i*2,cy+5-i*3,x-5+i*2,cy-i*3,brass[4]);
        b.line(x-2+i*2,cy+5-i*3,x+4+i*2,cy+4-i*3,brass[4]);
      }
    } else runeStroke(b,x,cy,mark,min(10,w*.27),brass[4]);
  }
  function lantern(l,b,x,y,radius=52,lit=l.lit) {
    const c=hex(lit);
    b.path([x-7,y-7,x,y-13,x+7,y-7],cedar[1],3);b.line(x-7,y-8,x,y-13,cedar[5]);
    b.rect(x-6,y-7,13,16,silver[1]); b.rect(x-5,y-6,11,12,c);
    b.rect(x-2,y-4,5,9,mix(c,pearl,.65)); b.rect(x-8,y+7,17,3,cedar[1]); b.rect(x-8,y+7,17,1,cedar[5]);
    b.path([x-5,y+5,x-1,y-6,x+5,y+5],silver[2]);
    halo(b,x,y,radius*.65,radius*.68,c,.34);
    light(l,x,y,radius,lit,.94);
  }
  function marker(l,b,x,y,s,r=l.r) {
    const h = 43+round(hash2(x,2,s)*20), d=faceAt(x);
    upright(b,x,y,h,8,r,s);
    b.poly([x-7,y-h,x,y-h-9,x+7,y-h],r[4]);
    const q=y-h+17;
    b.path([x-3*d,q-5,x+16*d,q-5,x+22*d,q,x+17*d,q+5,x-3*d,q+5,x-3*d,q-5],r[1],3);
    b.poly([x-3*d,q-5,x+16*d,q-5,x+22*d,q,x+17*d,q+5,x-3*d,q+5],r[3]);
    b.line(x-3*d,q-5,x+16*d,q-5,r[6]);runeStroke(b,x+10*d,q,8,3,l.stone);
  }
  const faceAt=x=>(x&1)?1:-1;

  /* Дом ветра. Концы парусины разлохмачены, у каждого крыла
     есть своё расположение дыр. Ось прибита точно к заплечику башни. */
  function windmill(l,b,x,y,s) {
    const r=tint(cedar,l.r[2],.24), R=rng(s);
    // Ворот жерновов стоит на каменном нижнем этаже.
    ashlar(b,x-39,x+39,y+3,()=>y-64,s,{r:tint(HUE.carve,r[2],.4),row:9,w:16});
    for(const d of [-1,1])upright(b,x+d*33,y+1,60,8,r,s);
    b.ellipse(x,y-38,16,14,r[1]);b.rect(x-16,y-37,33,38,r[1]);
    for(let i=-2;i<=2;i++)upright(b,x+i*6,y+1,42-Math.abs(i)*2,6,r,15+i);
    for(const z of [8,33])lintel(b,x,y-z,32,4,r);
    // Две створки под лучковой перемычкой. Пятки петель входят
    // в обвязку двери, настил верхнего яруса может обрушиться отдельно.
    for(const d of [-1,1]){
      const u=x+18*d;
      b.rect(u-3,y-40,7,41,r[0]);b.rect(u-2,y-39,5,39,r[4]);b.rect(u+2,y-39,1,39,r[6]);
      beam(b,u,y-38,x+d*7,y-47,6,r);
      for(const h of [9,33]){
        const v=x+(d<0?-19:6);
        b.rect(v,y-h-2,14,4,silver[1]);b.rect(v+1,y-h-2,12,1,silver[4]);
        for(const i of [2,10])b.set(v+i,y-h,brass[5]);
        b.rect(u-1,y-h-3,3,6,silver[2]);b.rect(u,y-h-3,1,5,silver[4]);
      }
    }
    b.rect(x-8,y-50,17,6,r[1]);b.rect(x-7,y-49,15,4,r[4]);b.rect(x,y-44,1,46,r[0]);
    b.rect(x+3,y-25,7,9,silver[1]);b.rect(x+5,y-25,3,4,brass[5]);
    for(const [u,v] of [[4,21],[8,21],[4,20],[8,20],[5,19],[6,19],[7,19]])
      b.set(x+u,y-v,u<6?brass[3]:brass[6]);
    b.rect(x-23,y-3,47,5,silver[1]);b.rect(x-22,y-3,45,2,silver[4]);
    lintel(b,x,y-54,89,6,r);
    y-=57;
    for(let j=0;j<90;j++) {
      const w=round(31-j*.153);
      b.rect(x-w,y-j,w*2,1,(X,Y)=>tone(r,2.8+(X-x)/w*1.6+(j%8===7?-1.5:0)+(vnoise(X/16,j/3,s)-.5)*1.43));
    }
    for(const d of [-1,1]) {
      beam(b,x+d*30,y,x+d*17,y-88,4,r);
      // Оба конца подкоса врублены в несущие брусья галереи.
      beam(b,x+d*26,y-28,x+d*40,y-45,5,r);
      b.rect(x+d*26-2,y-31,5,5,r[1]);b.rect(x+d*26-1,y-30,2,2,r[5]);
    }
    b.poly([x-23,y-87,x-11,y-108,x+6,y-113,x+23,y-87],(X,Y)=>tone(r,X<x?1.5:3.2+(Y%5===0?-.95:0)));
    b.line(x-26,y-86,x+24,y-86,r[1],3);b.line(x+6,y-113,x+23,y-87,r[5]);
    b.rect(x-9,y-32,18,32,r[1]); b.ellipse(x,y-31,9,7,r[1]);
    b.rect(x-6,y-28,12,28,r[2]); b.line(x-6,y-6,x+4,y-22,r[4],2);
    for(const d of [-1,1])for(const i of [6,17,28,40]){
      const u=x+i*d;
      b.rect(u-1,y-58,3,13,r[1]);b.rect(u,y-57,1,11,r[4]);
      if(i===40){
        b.rect(u-2,y-58,5,12,r[1]);b.rect(u-1,y-56,3,9,r[3]);
        b.rect(u+1,y-56,1,8,r[5]);
      }
    }
    lintel(b,x,y-42,89,6,r);lintel(b,x,y-55,89,4,r);
    b.rect(x-42,y-55,85,1,r[1]);
    for(const d of [-1,1]) {
      b.rect(x+d*10-4,y-70,8,11,r[0]); b.rect(x+d*10-3,y-69,6,9,ember[3]);
      b.rect(x+d*10-1,y-69,1,9,r[1]); b.rect(x+d*10-3,y-65,6,1,r[1]);
      light(l,x+d*10,y-64,42,'#efa34b',.48);
    }
    b.rect(x-4,y-96,9,12,r[1]);b.rect(x-3,y-95,7,10,r[3]);
    b.rect(x-1,y-94,3,3,r[1]);b.set(x,y-93,brass[5]);
    ashlar(b,x-33,x+33,y+10,()=>y-4,s,{r:tint(l.r,HUE.carve[3],.38),row:7,w:13});
    // Шатёр и венец над лопастями. Швы внахлёст по дуге, две
    // продольные стойки входят в торцы бруса, несущего жернов.
    for(let i=-29;i<=29;i++){
      const n=abs(i),t=round(120-32*(n/29)**1.35);
      for(let j=87;j<=t;j++){
        const a=j-87;
        b.set(x+i,y-j,tone(cedar,2.1+(i>0?.66:0)+(a%6===0?-1:a%6===1?1.1:0)+
          .6*vnoise(i/6,a/4,s)));
      }
      b.rect(x+i,y-t,1,4,r[1]);b.set(x+i,y-t,r[6]);
    }
    for(const d of [-1,1]){
      beam(b,x,y-117,x+16*d,y-89,4,r);
      endGrain(b,x+20*d,y-85,r,4);
      beam(b,x+24*d,y-20,x+9*d,y-45,4,r);
      const u=x+d*40;
      endGrain(b,u,y-45,r,4);
      endGrain(b,x+d*26,y-28,r,4);
      for(const v of [-40,-51])b.rect(u-1,y+v,3,2,brass[4]);
    }
    lintel(b,x,y-83,57,6,r);
    endGrain(b,x,y-118,r,4);
    b.ellipse(x,y-81,12,12,r[0]);b.ellipse(x,y-81,11,11,r[4]);
    b.ellipse(x,y-81,10,10,silver[1]);
    const p=new Buf(152,152), sail=colours('1f1911 34291b 4f402a 695735 8d7648 a38f5c b19f6e d8b679');
    for(let d=0;d<4;d++){
      const q=d*PI*.5, X=(i,j)=>round(76+cos(q)*i-sin(q)*j), Y=(i,j)=>round(76+sin(q)*i+cos(q)*j);
      for(let i=11;i<70;i++){
        const m=floor((i-11)/10), rag=hash2(d,m,s), t=R.int(0,1);
        for(let j=1; j<=13; j++) {
          if((rag<.22 && j>=3) || (rag<.4 && sin(i*.3)*4+j>10) || j+t>13)continue;
          const k=j===1?1:j<4?3:j<11?4:5;
          p.set(X(i,j),Y(i,j),sail[k+((i%10===3||j===10)?1:0)]);
          // Красная кромка остаётся только на целых частях парусины.
          if(i>58&&i<64)p.set(X(i,j),Y(i,j),red[j<5?2:4]);
        }
        if((i-11)%10===0) p.line(X(i,-1),Y(i,-1),X(i,14),Y(i,14),r[1],2);
      }
      p.line(X(0,0),Y(0,0),X(71,0),Y(71,0),r[1],3);
      p.line(X(11,-1),Y(11,-1),X(71,-1),Y(71,-1),r[4]);
      p.line(X(12,13),Y(12,13),X(71,13),Y(71,13),r[1]);
      p.line(X(70,-1),Y(70,-1),X(70,13),Y(70,13),r[2],2);
      for(const i of [11,21,31,41,51,61,70]){
        p.line(X(i,-1),Y(i,-1),X(i,13),Y(i,13),r[2],2);
        p.line(X(i,0),Y(i,0),X(i,13),Y(i,13),r[4]);
        for(const k of [0,12])p.set(X(i,k),Y(i,k),brass[5]);
      }
      p.line(X(5,0),Y(5,0),X(18,0),Y(18,0),r[1],5);
      p.line(X(5,-1),Y(5,-1),X(18,-1),Y(18,-1),r[4],2);
      for(const i of [12,15])p.line(X(i,-2),Y(i,-2),X(i,2),Y(i,2),brass[5]);
    }
    p.ellipse(76,76,9,9,r[0]);p.ellipse(76,76,8,8,brass[4]);
    p.ellipse(76,76,6,6,r[1]);p.ellipse(76,76,4,4,brass[3]);p.ellipse(76,75,3,3,brass[5]);
    for(const a of [-5,5])for(const h of [-5,5])p.set(76+a,76+h,brass[6]);
    l.live.push({x,y:y-81-WORLD_UP,kind:'turn',v:.28,cv:p.canvas(),radius:76});
  }

  function dummy(l,b,x,y,s) {
    const straw=l.r, coat=colours('191717 302a23 4a4233 655b47 8b7b60 a89468 c4ac78 e6cc96');
    upright(b,x,y,63,4,cedar,s);
    beam(b,x-26,y-31,x+23,y-36,4,cedar);
    const Q=q=>q.map((v,i)=>i%2?y+v:x+v);
    b.poly(Q([-23,-34,-10,-35,-6,-43,6,-44,11,-38,24,-39,23,-29,12,-27,15,-9,10,-11,6,-8,3,-15,-3,-9,-8,-14,-13,-10,-11,-25,-22,-25]),
      (X,Y)=>tone(coat,2.7+(X-x)/16+(vnoise(X/4,Y/8,s)-.5)*2));
    for(let d of [-1,1]) for(let i=0;i<5;i++) {
      b.line(x+21*d,y-32-d+i,x+d*(25+i%3*3),y-37-d+i*2,straw[3+i%3]);
      b.line(x+6*d,y-12+i%2,x+d*(6+i),y-9+i,straw[3+i%3]);
    }
    b.ellipse(x,y-48,8,9,(X,Y)=>tone(coat,4.4+(X-x)*.18-(Y-y+49)*.16));
    b.line(x-4,y-44,x+5,y-45,coat[0]);for(let i=-3;i<=3;i+=2)b.line(x+i,y-46,x+i+1,y-43,coat[1]);
    b.poly(Q([-16,-52,-12,-55,-6,-56,-4,-63,3,-64,10,-55,16,-53,17,-51]),(X,Y)=>tone(straw,2.8+(X-x)*.1-((Y%4===0)?1:0)));
    b.path(Q([-14,-52,11,-53,18,-51]),straw[5]);
    b.rect(x-8,y-41,15,4,red[3]); b.poly(Q([3,-38,13,-34,20,-28,11,-32,7,-31]),red[2]);
    b.rect(x-4,y-49,3,3,ink);b.rect(x+2,y-49,3,3,ink);
    if(l.live)l.live.push({kind:'blink',x,y:y-WORLD_UP-48});
  }

  function fieldHay(b,x,y,s,r) {
    const R=rng(s);
    for(let j=0;j<7;j++){
      const a=x+(j%4)*19-32+(j>3?12:0), h=R.int(21,32), z=y-(j<4?12:0);
      b.poly([a-10,z,a-4,z-h*.51,a-9,z-h+3,a-4,z-h+5,a-2,z-h,a+3,z-h+4,a+8,z-h,a+4,z-h*.46,a+11,z],
        (u,v)=>tone(r,3.7+(u-a)*.16+vnoise(u/1.82,v/9,j)*1.3+(v<z-h*.8 ? .84:0)));
      b.rect(a-5,z-h*.54,11,4,red[2]); b.rect(a-5,z-h*.54,11,1,red[4]);
      for(let i=0;i<7;i++) b.line(a+i-3,z-h*.7,a+R.int(-8,8),z-h-R.int(0,4),r[R.int(4,6)]);
    }
  }

  /* ---------- Погост, тюрьма и костница ---------- */
  function graveDoor(l,b,x,y,s,cell=false) {
    const r=l.r, R=rng(s), h=cell?93:70, w=cell?103:120;
    const a=x-(w>>1), z=x+(w>>1), spring=y-h*.46;
    // Фронтон опирается на сплошную кладку. Над отколотыми краями
    // верхнего ряда до самого ската остаётся тёмный испод кровли.
    if(l.id==='barrows'&&!cell){
      b.poly([x-66,y-54,x,y-91,x+66,y-54,z,y-54,z,y+4,a,y+4,a,y-54],r[2]);
    }
    ashlar(b,a,z,y+6,X=>y-h+(cell?0:abs(X-x)*.32),s,{r,row:10,w:21});
    if(!cell) {
      for(let i=0;i<4;i++) {
        const d=63-i*8;
        b.poly([x-d,y-51-i*5,x,y-88+i*3,x+d,y-51-i*5,x,y-77+i*3],r[i%2?4:3]);
      }
      b.path([x-66,y-54,x,y-91,x+66,y-54],r[6],2);
      if(l.id==='barrows'){
        b.rect(x-53,y-57,107,4,r[1]);b.rect(x-54,y-58,109,3,r[3]);
        b.rect(x-54,y-58,109,1,r[5]);b.rect(x-6,y-92,13,3,r[2]);
      }
      if(l.id==='barrows'){
        const house=YARD_GATES.indexOf(x),mark=[0,5,8][house];
        // Три разных камня над входом. Глухая часть тимпана
        // кончается на той же горизонтали, что капители простенков.
        b.poly([x-51,y-58,x,y-88,x+51,y-58],r[1]);
        for(let i=-49;i<=49;i++){
          const h=round((49-abs(i))*.55);
          b.rect(x+i,y-58-h,1,h+1,(u,v)=>tone(r,2.4+vnoise(u/9,v/9,s)+((v-y+93)%7===0?-.92:0)));
        }
        for(const d of [-1,1]){
          const u=x+52*d;
          b.line(x,y-92,x+d*65,y-55,r[0],6);
          b.line(x,y-93,x+d*65,y-56,r[4],3);
          b.line(x,y-94,x+d*65,y-57,r[6]);
          b.line(x+3*d,y-86,x+d*55,y-57,r[5]);
          for(const [w,z,h] of [[8,55,49],[11,58,5],[9,53,4],[10,12,11],[11,6,8]]){
            b.rect(u-w,y-z,2*w+1,h,r[1]);b.rect(u-w+1,y-z+1,2*w-1,h-2,r[3]);
            b.rect(u-w+1,y-z,2*w-1,1,r[5]);b.rect(u+w-3,y-z+1,3,h-2,r[4]);
          }
          for(let j=0;j<3;j++){
            const i=x+d*(13+8*j);
            b.line(i,y-77+j*4,i,y-64,r[1],3);b.line(i+1,y-76+j*4,i+1,y-64,r[4]);
          }
        }
        b.rect(x-11,y-96,23,9,r[1]);b.rect(x-10,y-94,21,5,r[4]);
        b.rect(x-8,y-104,17,13,r[2]);
        b.ellipse(x,y-101,9,10,r[0]);b.ellipse(x,y-101,8,9,r[5]);b.ellipse(x,y-101,6,7,r[2]);
        runeStroke(b,x,y-101,mark,4,bone[5]);
        b.poly([x-8,y-71,x,y-82,x+8,y-71,x+6,y-59,x-6,y-59],r[1]);
        runeStroke(b,x,y-70,mark,6,r[5],2);
        // Дворы построены разными дружинами. У младших над камнем
        // сомкнуты два крыла, у причала двускатная крыша уступает
        // место двум ступеням с литыми зажимами по обе стороны.
        if(house===1){
          for(const d of [-1,1]){
            for(let i=0;i<3;i++){
              const u=x+d*11,v=y-103+i*5,a=d*(21+i*2);
              b.poly([u,v,u+a,v-6,u+a-5*d,v+1,u,v+5],r[0]);
              b.line(u,v+1,u+a-3*d,v-4,r[5],3);b.line(u,v,u+a-3*d,v-5,r[6]);
            }
            const pin=x+11*d;
            b.rect(pin-4,y-104,9,16,r[0]);b.rect(pin-3,y-103,7,14,r[3]);
            b.rect(pin-2,y-102,4,12,r[4]);
            for(const h of [100,93]){
              b.rect(pin-3,y-h-1,7,3,r[1]);b.set(pin,y-h,brass[5]);
            }
            const u=x+d*49;
            b.rect(u-7,y-71,15,12,r[0]);b.rect(u-6,y-70,13,9,r[3]);
            b.rect(u-8,y-71,17,3,r[1]);b.rect(u-7,y-71,15,1,r[6]);
            b.rect(u-2,y-67,5,5,r[1]);b.set(u,y-65,brass[4]);
          }
        }else if(house===2){
          for(const d of [-1,1])for(let i=0;i<4;i++){
            const u=x+d*(15+i*13),v=y-94+i*8;
            b.rect(u-7,v,15,13,r[1]);b.rect(u-6,v+1,13,10,r[3]);
            b.rect(u-6,v+1,13,2,r[5]);b.rect(u+4,v+3,3,7,r[4]);
            b.rect(u-2,v+2,5,7,silver[1]);b.set(u,v+4,brass[4]);
          }
        }
        for(const d of [-1,1]){
          const u=x+d*52;
          b.rect(u-7,y-54,15,5,r[1]);b.rect(u-7,y-54,15,1,r[6]);
          b.rect(u-5,y-48,11,34,r[2]);b.rect(u+4,y-48,2,34,r[4]);
          for(const v of [y-46,y-17])b.set(u+3,v,brass[5]);
        }
      }else{
        for(let i=0;i<3;i++)runeStroke(b,x+(i-1)*11,y-75+abs(i-1)*5,s+i,4,r[1]);
        b.ellipse(x,y-98,9,10,r[2]);b.ellipse(x,y-98,6.6,7.8,r[5]);runeStroke(b,x,y-98,8,5,r[1]);
      }
    } else lintel(b,x,y-h+6,w+9,12,r);
    b.ellipse(x,spring,23,23,r[0]); b.rect(x-23,spring,46,y-spring+3,r[0]);
    vaultArch(b,x,spring,23,10,r,s,Math.ceil(y-spring));
    if(cell) {
      for(let i=-18; i<=18;i+=6) {
        const n=round(spring-sqrt(23*23-i*i));
        b.rect(x+i-1,n,3,y-n,silver[1]);b.rect(x+i+1,n,1,y-n,silver[4]);
      }
      for(const q of [-38,-15]) {
        b.rect(x-22,y+q,44,4,silver[2]);b.rect(x-22,y+q,44,1,silver[4]);
        for(let i=-18;i<=18;i+=6) b.set(x+i,y+q+2,silver[5]);
      }
      b.rect(x+8,y-29,12,13,silver[0]);b.rect(x+9,y-28,10,10,brass[2]);
      b.ellipse(x+14,y-24,2,2,ink);b.rect(x+13,y-24,2,4,ink);
      for(let j=0;j<7;j++){
        const h0=R.int(19,63);
        b.rect(a+4+floor(j/4)*4,y-h0,1,5,r[5]);
      }
      lantern(l,b,x-39,y-56,65,'#ef973a');
    } else {
      // Каменная полка у входа поднимает свечи над травой.
      const shelf=y-17;
      b.rect(x-20,shelf+2,41,17,r[1]);b.rect(x-19,shelf+4,39,11,r[2]);
      b.rect(x-22,shelf+13,45,6,r[1]);b.rect(x-22,shelf+13,45,1,r[4]);
      for(let d=-1;d<=1;d++)runeStroke(b,x+d*12,shelf+8,s+d,3,r[4]);
      b.rect(x-22,shelf,45,3,r[3]);b.rect(x-22,shelf,45,1,r[5]);
      for(let i=-2;i<=2;i++){
        const X=x+i*8,h0=R.int(7,14),v=shelf-h0;
        b.rect(X-2,shelf-1,5,1,brass[3]);b.set(X+1,shelf-1,brass[5]);
        b.rect(X-1,v,3,h0-1,bone[5]);b.rect(X-1,v,1,h0-1,bone[2]);
        b.rect(X-2,v+1,1,2+abs(i),bone[4]);b.rect(X,v-2,1,2,ink);
        light(l,X,v-4,27,'#ffd77c',.48,'wax');
      }
      for(const d of [-1,1]) {
        for(let i=0;i<4;i++) ivy(b,x+d*(41+i*5),y-57-R.int(0,2),R.int(9,42),s+i*31,HUE.moss);
        b.rect(x+d*44-4,y-40,8,31,r[1]);
        for(let j=0;j<3;j++)runeStroke(b,x+d*44,y-35+j*9,s+j,3,r[5]);
      }
    }
  }

  function bellCup(b,x,y,s){
    b.ellipse(x,y-29,4,6,brass[4]); b.rect(x-1,y-47,2,18,silver[2]);
    const pat=[-20,-30,-16,-36,-13,-53,-9,-62,-4,-67,4,-67,9,-62,13,-53,16,-36,20,-30];
    b.poly(pat.map((a,i)=>i%2?y+a:x+a),(X,Y)=>{
      const u=X-x, k=1.6+3.1*falloff((u-5)/13)+vnoise(X/3,Y/9,s)*.6;
      return tone(brass,k-(Y>y-37?1:0));
    });
    for(const [w,H] of [[17,36],[20,31],[10,58]]) {
      b.rect(x-w,y-H,2*w,2,brass[1]);b.rect(x-w,y-H,2*w,1,brass[4]);
    }
    for(let i=-1;i<=1;i++) runeStroke(b,x+7*i,y-48,i+s,4,brass[1]);
  }
  function bellFrame(l,b,x,y,s) {
    // На Погосте раструб качается между стойками. Внешние укосины
    // не заходят на ограду и подсвечники у основания.
    const r=tint(cedar,l.r[2],.24),yard=l.id==='barrows',span=yard?39:28;
    for(const d of [-1,1]){
      const X=x+d*span;
      upright(b,X,y+5,96,10,r,s);beam(b,X,y-62,x+d*(yard?13:6),y-83,6,r);
      beam(b,X,y-36,x+d*(yard?48:42),y,5,r);
    }
    lintel(b,x,y-82,yard?95:77,11,r);
    b.poly([x-45,y-86,x-20,y-108,x,y-126,x+20,y-108,x+45,y-86],
      (X,Y)=>tone(l.r,2.6+(X-x)*.032+((Y-y+140)%7<2?-1:0)+vnoise(X/9,Y/4,s)));
    for(let d of [-1,1]) {
      beam(b,x,y-126,x+d*45,y-85,5,r);
      if(!yard){
        b.path([x+d*32,y-95,x+d*44,y-94,x+d*48,y-104,x+d*51,y-101],r[3],3);
        continue;
      }
      // Прижимы под прогоном и пяты наружных укосин. Внутренний
      // проём остаётся свободен на всём ходе колокола и верёвки.
      const u=x+d*span;
      b.rect(u-7,y-86,15,7,r[1]);b.rect(u-6,y-85,13,4,r[3]);
      b.rect(u-7,y-86,15,1,r[5]);b.rect(u-5,y-80,11,2,r[2]);
      b.rect(u-6,y-78,12,2,r[1]);
      for(const z of [-83,-63,-35]){
        b.rect(u-2,y+z-2,4,4,r[1]);b.rect(u-1,y+z-1,2,2,r[4]);b.set(u,y+z-1,brass[5]);
      }
      const foot=x+d*(span+4);
      b.rect(foot-8,y-5,17,9,r[0]);b.rect(foot-7,y-4,15,6,r[2]);
      b.rect(foot-8,y-5,17,1,r[5]);
      // Резной клюв продолжает нижнюю доску ската до самого торца.
      b.poly([x+31*d,y-99,x+42*d,y-96,x+47*d,y-103,x+51*d,y-103,
        x+55*d,y-97,x+50*d,y-98,x+46*d,y-88,x+37*d,y-86],r[0]);
      b.poly([x+33*d,y-97,x+42*d,y-94,x+48*d,y-102,x+50*d,y-102,
        x+53*d,y-99,x+49*d,y-100,x+45*d,y-89,x+39*d,y-88],r[3]);
      b.path([x+35*d,y-96,x+42*d,y-94,x+48*d,y-102,x+50*d,y-102,x+53*d,y-99],r[5]);
      b.rect(x+48*d-1,y-101,3,3,r[1]);b.set(x+48*d,y-100,brass[5]);
      b.line(x+41*d,y-90,x+46*d,y-96,r[1]);
    }
    chain(b,x,y-82,x,y-68,0,r);
    if(yard){
      // Резные доски сходятся на одном коньке. Число
      // прорезей в щитке повторяет насечки на бронзовой чаше.
      const k=YARD_BELLS.indexOf(x),pane=tint(l.r,ink,.25);
      for(const d of [-1,1]){
        const u=x+span*d;
        for(let i=3;i<=45;i++){
          const z=y-126+round(i*41/45);
          b.rect(x+i*d,z-6,1,7,r[0]);
          b.rect(x+i*d,z-5,1,4,r[d<0?3:4]);b.set(x+i*d,z-5,r[6]);
          if(i%8===0)b.set(x+i*d,z-3,r[1]);
        }
        beam(b,x,y-119,x+29*d,y-89,4,r);
        b.rect(u-5,y-76,11,65,r[1]);b.rect(u-4,y-76,9,65,r[3]);
        b.rect(u-3,y-73,5,57,r[2]);b.rect(u+3,y-76,1,62,r[5]);
        for(const z of [-62,-36,-13]){
          b.rect(u-6,y+z-2,13,6,silver[0]);b.rect(u-5,y+z-1,11,3,silver[2]);
          b.rect(u-4,y+z-1,9,1,silver[4]);b.set(u,y+z,brass[5]);
        }
        b.rect(u-6,y-12,13,9,l.r[1]);b.rect(u-5,y-11,11,6,l.r[3]);b.rect(u-6,y-12,13,1,l.r[5]);
        endGrain(b,u,y-90,r);
      }
      lintel(b,x,y-84,65,6,r);
      b.poly([x-14,y-90,x-14,y-100,x,y-117,x+14,y-100,x+14,y-90],r[0]);
      b.poly([x-12,y-92,x-12,y-100,x,y-114,x+12,y-100,x+12,y-92],pane[3]);
      for(let j=0;j<=k;j++){
        const a=x+7*j-round(3.5*k),z=y-106+abs(a-x);
        b.rect(a-2,z,5,y-93-z,ink);b.line(a,z,a,y-95,brass[4]);b.set(a,z,brass[6]);
      }
      b.rect(x-3,y-87,7,10,silver[0]);b.rect(x-2,y-86,5,7,silver[3]);b.set(x,y-85,brass[5]);
      b.rect(x-2,y-133,5,11,r[1]);b.rect(x-1,y-132,3,9,r[4]);
      b.rect(x-3,y-130,7,3,r[1]);b.rect(x-2,y-130,5,1,brass[4]);b.set(x,y-125,brass[5]);
      // Оконечность стойки и тесины перекрыты одним колпаком.
      for(const d of [-1,1]){
        for(let i=0;i<3;i++){
          const a=x+d*(8+i*12),v=y-124+i*11;
          b.line(a-d*4,v-3,a+d*5,v+5,r[1],4);
          b.line(a-d*4,v-4,a+d*5,v+4,k===0?pane[5]:brass[3],2);
          b.set(a,v,brass[5]);
        }
        const u=x+span*d;
        b.rect(u-5,y-82,11,8,silver[0]);b.rect(u-4,y-81,9,6,silver[2]);
        b.rect(u-4,y-81,9,1,silver[4]);b.set(u,y-78,brass[5]);
        if(k===0){
          for(let i=0;i<26;i++){
            const h=y-126+round((i+7)*41/45)-6;
            b.rect(x+d*(i+7),h-2,1,3,HUE.moss[2]);b.set(x+d*(i+7),h-2,HUE.moss[4]);
          }
        }else if(k===2){
          b.line(x+d*5,y-125,x+d*27,y-116,r[1],5);
          b.line(x+d*5,y-127,x+d*27,y-118,r[5],2);
          b.line(x+d*27,y-116,x+d*27,y-105,r[2],4);
          endGrain(b,x+d*27,y-116,r,4);
        }
      }
      if(k===1){
        b.rect(x-1,y-149,3,19,silver[1]);b.rect(x,y-149,1,19,silver[4]);
        b.poly([x+2,y-147,x+24,y-144,x+13,y-140,x+21,y-135,x+2,y-137],red[1]);
        b.poly([x+3,y-146,x+20,y-144,x+11,y-141,x+17,y-137,x+3,y-138],red[3]);
        b.rect(x+3,y-145,2,7,brass[4]);b.ellipse(x,y-149,2,2,brass[4]);
      }
      b.rect(x-5,y-133,11,5,r[0]);b.rect(x-4,y-132,9,3,k===1?brass[3]:r[4]);
      b.set(x,y-132,brass[5]);
      b.rect(x+35,y-82,6,7,red[1]);b.rect(x+36,y-81,5,5,red[3]);b.rect(x+37,y-80,2,2,brass[4]);
      l.live.push({x:x+39,y:y-WORLD_UP-81,kind:'cloth',n:3,color:red,span:28});
    }else{
      bellCup(b,x,y,s);
      b.line(x,y-124,x,y-136,r[2],2);
      l.live.push({x:x+33,y:y-WORLD_UP-81,kind:'cloth',n:3,color:red,span:36});
    }
  }

  function pile(l,b,x,y,s,skulls=false) {
    const R=rng(s), r=l.r;
    if(skulls) {
      for(let i=0; i<36; i++){
        const u=R.int(-41,41), a=R.range(-1,1), Y=y-R.int(0,round(falloff(u/42)*23));
        b.line(x+u-7,Y-a*7,x+u+7,Y+a*7,bone[R.int(1,4)],3);
        b.ellipse(x+u-7,Y-a*7,2,2,bone[4]);
      }
      for(let j=0;j<4;j++)for(let i=-4+j;i<=4-j;i++){
        const X=x+i*10+R.int(-2,2), Y=y-4-j*7;
        b.ellipse(X,Y+1,5,5,bone[0]);b.ellipse(X,Y,4.6,4.5,bone[R.int(2,5)]);
        b.rect(X-3,Y-1,2,2,bone[0]);b.rect(X+1,Y-1,2,2,bone[0]); b.rect(X-1,Y+1,1,2,bone[0]);
      }
    } else {
      let v=y;
      for(let i=0;i<7;i++){
        const rw=R.int(36,61)-i*5, h=R.int(5,11), cx=x+R.int(-3,3);
        boulder(b,cx,v,rw,h,s+i,{r,flat:true,moss:0,cracks:0}); v-=h-1;
        if(l.id==='pass') b.ellipse(cx,v,rw*.38,1.5,l.r[6]);
      }
      upright(b,x,v+1,29,4,cedar,s);
      l.live.push({x,y:v-WORLD_UP-28,kind:'cloth',n:2,color:red,span:23});
    }
  }

  function cage(l,b,x,y,s,gallows=false) {
    const r=cedar, cold=l.id==='prison';
    upright(b,x-28,y+4,128,10,r,s);
    beam(b,x-27,y-80,x+6,y-119,8,r);
    lintel(b,x,y-113,82,10,r);
    for(let j=0;j<3;j++) b.rect(x-35,y-109+j*3,16,2,brass[2]);
    if(gallows) {
      b.line(x+18,y-113,x+18,y-79,cedar[4],2);
      b.noodle(x+18,y-79,x+1,y-45,x+18,y-47,1.3,1.3,cedar[4]);
      b.noodle(x+18,y-79,x+32,y-45,x+18,y-47,1.3,1.3,cedar[4]);
      for(let i=0;i<4;i++)b.rect(x+15,y-77+i*3,7,2,cedar[5]);
      hallShield(b,x-22,y-11,12,s%11,.5);
    } else {
      const X=x+11,Y=y-77;
      chain(b,X,y-114,X,Y-9,0,silver,.86);
      const r0=tint(silver,ink,.25);
      b.ellipse(X,Y,20,16,r0[1]);b.rect(X-19,Y,38,47,r0[1]);
      for(let i=-2; i<=2;i++) {
        const dx=i*7; b.line(X+dx,Y,X+dx,Y+46,r0[4],2);
        b.line(X,Y-14,X+dx,Y,r0[4],2);
      }
      for (const j of [-3,31,42]){
        lintel(b,X,Y+j+5,44,6,r0);
        for(const d of [-1,1]) b.rect(X+d*15,Y+j+1,2,2,r0[6]);
      }
      chain(b,X-17,Y+1,X+15,Y+37,8,r0,.7);
      if (cold) {
        b.rect(X+1,Y+16,3,1,brass[5]); b.rect(X+9,Y+16,3,1,brass[5]);
      }
    }
  }

  /* Воронки паутины. Сначала опорные нити, на них провисшие кольца.
     Пропуск секторов даёт старые прорехи, капли висят снизу. */
  function silk(b,x,y,radius,s,r,far=false) {
    const R=rng(s), spokes=R.int(9,13), phase=R.range(0,6), rays=[];
    const xy=(k,f)=>[x+rays[k%spokes][0]*f,y+rays[k%spokes][1]*f];
    const c=tint(r,far?r[2]:silver[6],far ? .26:.17);
    for(let i=0;i<spokes;i++){
      const a=phase+TAU*(i+R.range(-.16,.16))/spokes, len=R.range(.84,1.12)*radius;
      rays.push([len*cos(a),len*sin(a)*.95]);
      const [u,v]=xy(i,1.12);
      b.line(x,y,u,v,c[R.pick([3,3,4,5])]);
      if(!far) b.line(u,v,u+cos(a)*36,v+sin(a)*48,c[4]);
    }
    const hole=R.int(0,spokes-1);
    for(let i=0;i<spokes;i++) {
      const n=R.range(.085,.116);
      for(let j=1; j<=7; j++) {
        if(j>2 && (i===hole || R()<j/32)) continue;
        const f=.076+j*.103, a=xy(i,f), z=xy(i+1,f);
        const mx=(a[0]+z[0])/2, my=(a[1]+z[1])/2;
        const cx=lerp(mx,x,n), cy=lerp(my,y,n)+.045*radius*f;
        b.noodle(...a,cx,cy,...z,.42,.42,c[R.int(3,5)]);
        if(!far&&j>2&&R()<.22){
          const X=(mx+cx)*.5, Y=(my+cy)*.5;
          b.rect(X,Y,1,2,c[7]); b.set(X+1,Y+1,c[4]);
        }
      }
    }
  }

  function silkworm(l,b,x,y,s) {
    const R=rng(s), r=tint(l.r,ice,.13);
    for(let j=0;j<3;j++){
      const X=x+[-26,19,0][j], Y=y-[72,115,49][j]-R.int(-11,11), h=R.int(21,29), w=h*R.range(.39,.55);
      b.noodle(X-47,Y-187,X-9,Y-50,X,Y-h+5,1.7,.76,r[4]);
      b.noodle(X+63,Y-191,X+5,Y-55,X,Y-h+4,1.1,.85,r[3]);
      b.line(X-2,Y-185,X+1,Y-h+3,r[3]);
      for(let v=-h;v<=h;v++){
        const f=v/h, span=round(w*(.95+.13*f)*sqrt(1-f*f));
        for(let i=-span;i<=span;i++) {
          const u=i/max(1,span), cross=sin(i*.18+v*1.7), wrap=sin(v*1.23-i*.6);
          const k=3.25+u*1.4-f*.6+cross*.36+wrap*.48+(vnoise(i/5,v/4,s+j)-.5);
          b.set(X+i,Y+v,tone(r,k));
        }
      }
      for(let i=0;i<3;i++) {
        const a=X+R.int(-6,6), h0=R.int(1,23);
        b.line(a,Y+h-5,a-1,Y+h+h0,r[3]); b.set(a-1,Y+h+h0,r[6]);
      }
      if(j===2){
        b.ellipse(X,Y+1,7,5,r[1]);b.path([X-7,Y+3,X-2,Y-4,X+7,Y-5],r[4]);
        for(let k=0;k<4;k++) b.rect(X-5+k*3,Y+1-(k&1)*2,2,2,red[5]);
        light(l,X,Y+1,19,'#ec6a4f',.57);
      }
    }
  }

  function fungi(l,b,x,y,s,small=false){
    const R=rng(s), c=colours('1b1320 2c1d29 462938 643852 8f4c66 cb7383 e1968e ffd5b6');
    for(let j=0;j<(small?4:9);j++) {
      const scale=small ? .52:1, h=R.range(11,38)*scale, dx=R.range(-27,27)*scale, v=R.range(5,14)*scale;
      const X=x+dx, Y=y-h;
      b.noodle(x+dx*.5,y,x+dx*.82,Y+6,X,Y,v*.27,v*.14,c[3]);
      b.noodle(x+dx*.5+1,y,x+dx*.82+1,Y+6,X+1,Y,.64,.65,c[5]);
      b.ellipse(X,Y,v,v*.28,c[4]);
      for(let i=-round(v);i<=v;i++) {
        const p=1-(i/v)**2, a=sqrt(max(0,p))*(v*.57);
        b.rect(X+i,Y-a,1,1+a,tone(c,3.8+p*1.3+i/v*.78+(i%3===0?-.64:0)));
        if(R()<.4)b.set(X+i,Y-a,c[7]);
      }
    }
    if(!small)light(l,x,y-22,53,'#e88686',.56);
  }

  /* ---------- Норы. Кухня подземных великанов ---------- */
  function haunch(b,x,y,h,s,r) {
    const z=h/54, t=tint(bone,r[0],.17);
    b.line(x-1,y,x+4,y+h*.68,t[3],7*z);b.line(x+1,y,x+6,y+h*.68,t[6],3*z);
    for(const d of [-1,1]) b.ellipse(x+d*z*3,y,4*z,5*z,t[4+(d>0)]);
    b.ellipse(x+3*z,y-z*2,2*z,2*z,t[6]);
    for(let i=0;i<3;i++)b.rect(x-4*z,y+(4+i*3)*z,9*z,max(1,2*z),cedar[3+i%2]);
    for(let i=0;i<h*.75;i++){
      const f=i/h/.75, wid=round((4+18*f)*sqrt(max(0,1-(f*1.7-.64)**2))*z);
      for(let k=-wid;k<=wid;k++){
        const u=k/max(1,wid), v=sin(f*13+u*1.7);
        const X=x+k+f*7*z,Y=y+i+h*.25;
        const c=f>.4&&v>.67?t:r;
        b.set(X,Y,tone(c,3.9+u*1.4-f*.69+v*.45+(vnoise(X/6,Y/7,s)-.5)*2));
      }
    }
  }
  function stein(b,x,y,h,s,foam=true) {
    const r=tint(cedar,brass[3],.24), w=round(h*.41);
    for(const [a,t] of [[7,1],[4,4],[1,6]])b.noodle(x+w-4,y-h*.25,x+w*2.35,y-h*.45,x+w-5,y-h*.86,a*.64,a*.68,brass[t]);
    for(let j=0;j<h;j++) {
      const v=j/h, span=round(w*(1-v*.13)), band=(v>.08&&v<.19)||(v>.78&&v<.9);
      for(let i=-span;i<=span;i++){
        const u=i/span, k=3.15+u*1.6+(vnoise(i/4,j/15,s)-.4)*1.25;
        b.set(x+i,y-j,tone(band?brass:r,k+(i%7===0?-.95:0)+(band ? .52:0)));
      }
    }
    b.ellipse(x,y-h,w*.94,w*.21,brass[5]); b.ellipse(x,y-h,w*.8,w*.17,cedar[0]);
    if(foam) for(let j=0;j<32;j++){
      const a=hash2(j,1,s), v=hash2(j,2,s), X=x+w*(a-.5)*1.6;
      b.ellipse(X,y-h-v*w*.29,w*.27,w*.24,tone(bone,3.7+a*1.5+v));
      if(j%8===0) b.rect(X,y-h,3,v*w*.83,bone[5]);
    }
  }
  function larder(l,b,x,y,s) {
    const R=rng(s);
    for(let d of [-1,1]){
      upright(b,x+d*57,y+4,123,9,cedar,s+d);
      beam(b,x+d*55,y-93,x+d*31,y-115,6);
    }
    for(let j=0;j<3;j++) lintel(b,x,y-32-j*39,130,7);
    for(let j=0;j<5;j++) {
      const u=x-40+j*19, v=y-110, h=R.int(28,39);
      chain(b,u,v,u,v+7,0,silver,.68);
      haunch(b,u,v+6,h,s+j,j%3?red:tint(red,brass[3],.38));
    }
    for(let j=0;j<11;j++) {
      const X=x-42+j%6*16, Y=y-3-floor(j/6)*37;
      if(j%3===2) stein(b,X,Y,R.int(14,24),s+j,false);
      else {
        const c=R.pick([ember,l.r,brass]), h=R.int(7,14);
        b.ellipse(X,Y-h,8,h,(u,v)=>tone(c,2.95+(u-X)*.21+(Y-h-v)*.05+sin((u-X)*1.45)*.55));
        b.rect(X,Y-h*2-4,2,6,cedar[5]);b.set(X+1,Y-h*2-3,cedar[7]);
      }
    }
    stein(b,x+54,y,39,s);
    lantern(l,b,x-53,y-81,53);
  }

  /* ---------- Самоцветы, бронзовые колёса, горн ---------- */
  const crystalA = colours('0f151c 14292e 174443 296260 348c86 52b8a4 83e6c6 d9fff6');
  const crystalB = colours('140f1d 231733 312455 564375 7a61a0 a780d3 d5b2ff f3e0ff');
  function gemFan(b,x,y,h,s,r) {
    const R=rng(s);
    for(let i=0;i<7;i++){
      const X=x+R.range(-.25,.25)*h, d=i<2?R.range(-.25,.25):R.range(-.89,.89);
      const H=h*(1-i*.083)*R.range(.76,1.08), w=H*R.range(.09,.18);
      const q=p=>p.map((v,k)=>(k&1)?y-v*H:X+v*w+d*H*p[k+1]);
      b.poly(q([-1,0,-.8,.74,-.1,1,.86,.75,1,0]),r[2]);
      b.poly(q([-.81,.74,-.1,1,.86,.75,.19,.68]),r[5]);
      b.poly(q([.19,.68,.86,.75,1,0,.2,0]),(u,v)=>tone(r,2.27+(y-v)/H*2.8+vnoise(u/7,v/6,s)));
      b.poly(q([-.72,.74,.1,.68,-.52,.23]),r[3]);
      b.path(q([.14,.3,.19,.68,.86,.75,-.1,1]),r[6]);
      b.path(q([-.8,.73,-.1,1,.19,.68]),r[4]);
      const [u,v]=q([-.1,1]); b.rect(u-1,v,2,2,r[7]);
    }
  }

  /* Вращение сохраняет толщину зубцов в пикселях при любом угле. */
  function gear(l,x,y,radius,s,speed,r) {
    const R=rng(s), rr=radius+8, b=new Buf(rr*2+1,rr*2+1);
    const dot=(u,v)=>[rr+cos(u)*v,rr+sin(u)*v];
    for(let j=0;j<8;j++){
      const a=j*PI*.25;
      beam(b,rr,rr,...dot(a,radius-3),max(3,round(radius*.14)),r);
    }
    for(let i=-rr;i<=rr;i++)for(let j=-rr;j<=rr;j++) {
      const h=Math.hypot(i,j), t=Math.atan2(j,i)/TAU+.5, f=t*24%1, tooth=f>.23&&f<.77;
      const a=tooth?radius+radius*.12:radius, z=h/radius;
      if(h>a || (z<.77&&z>.25))continue;
      const hill=(i-j)/max(1,h)*.61, pipe=z<.25?z/.25:z;
      const k=z<.08?1:pipe>.86&&pipe<.91?5:3.34+hill+(h>a-2 ? .79:0)+(tooth&&f>.61?-.74:0)+(vnoise(i/4,j/4,s)-.7);
      b.set(rr+i,rr+j,tone(r,k));
    }
    for(let j=0;j<8;j++){
      const [X,Y]=dot(j*PI*.25,radius*.84);
      b.ellipse(X,Y,2,2,r[1]);b.rect(X,Y-1,2,2,r[5]);
    }
    l.live.push({x,y:y-WORLD_UP,kind:'turn',v:speed,phase:R()*6,cv:b.canvas(),radius:rr});
  }
  function engine(l,b,x,y,s,k){
    const r=tint(brass,l.r[1],.28);
    upright(b,x-23,y,125,14,cedar,s-2); upright(b,x+23,y,117,13,cedar,s+2);
    lintel(b,x,y-96,84,10,r);
    for(const d of [-1,1]) chain(b,x+37*d,y-100,x+37*d,y-21,0,silver,1.05);
    if(k==='winch') {
      b.rect(x-34,y-76,68,31,(i,j)=>tone(cedar,3.18+(i%4===0?-1:0)+sin(j*.17)));
      for(let d of [-1,1]) b.rect(x+d*27-4,y-81,8,41,r[3]);
      chain(b,x-22,y-45,x,y-9,9,silver,1);
      gear(l,x+13,y-59,24,s,.28,r);
      lantern(l,b,x-29,y-79,42);
    } else {
      gear(l,x-12,y-72,38,s,-.21,r);
      gear(l,x+34,y-29,23,s+3,.342,tint(silver,brass[3],.2));
      gear(l,x-42,y-22,17,s+2,.466,r);
    }
  }
  function kiln(l,b,x,y,s) {
    const r=tint(silver,l.r[1],.54), R=rng(s);
    ashlar(b,x-24,x+24,y+1,()=>y-260,s,{r,row:12,w:23});
    for(let i=0;i<4;i++)lintel(b,x,y-115-36*i,60,8,r);
    ashlar(b,x-53,x+53,y+7,u=>y-118+max(0,abs(u-x)-18)*.9,s+1,{r,row:11,w:19});
    b.rect(x-30,y-49,61,49,ink);b.ellipse(x,y-48,30,30,ink);
    for(let i=-28;i<=28;i++) {
      const f=sqrt(1-(i/28)**2), h=36+f*23+vnoise(i/7,2,s)*9;
      for(let j=0;j<h;j++){
        const t=vnoise(i/5,j/14,s);
        b.set(x+i,y-j,tone(ember,3.58+2*f-j/h*4+(t-.5)*2.5));
      }
    }
    vaultArch(b,x,y-48,30,8,r,s+2,46);
    for(let i=-26;i<=26;i+=8){
      const h=42+round(31*sqrt(1-(i/30)**2));
      b.rect(x+i,y-h,3,h,r[1]);b.rect(x+i+2,y-h,1,h,ember[3]);
    }
    lintel(b,x,y-24,67,6,r); lintel(b,x,y-45,68,4,r);
    for(const d of [-1,1]) chain(b,x+d*20,y-154,x+d*51,y-63,35,r,1.12);
    for(let i=0;i<47;i++) b.ellipse(x+R.int(-47,47),y-R.int(0,7),R.int(1,4),2,R()<.14?ember[5]:r[R.int(0,3)]);
    halo(b,x,y-35,65,68,ember[4],.42);light(l,x,y-31,92,'#ff912a',1.08,'wick');
  }
  function anvil(l,b,x,y,s) {
    const p=q=>q.map((v,i)=>v+(i&1?y:x)), r=tint(silver,red[0],.28);
    upright(b,x,y+3,23,53,cedar,s);
    b.poly(p([-26,-19,-25,-25,-13,-31,-12,-39,-38,-41,-58,-54,29,-54,29,-41,13,-38,12,-30,25,-25,26,-19]),
      (u,v)=>tone(r,3.42+(u-x)/34-vnoise(u/10,v/6,s)*1.43+(v<y-51?1.6:0)));
    b.line(x-57,y-54,x+29,y-54,r[6]); b.line(x-47,y-49,x+25,y-49,r[3],3);
    lintel(b,x,y-19,57,4,r); chain(b,x-21,y-20,x+24,y-18,11,silver,.82);
    beam(b,x+11,y-55,x+43,y-92,5,cedar);beam(b,x+31,y-100,x+52,y-81,12,r);
    b.poly(p([-30,-54,-21,-58,11,-58,17,-56,10,-54]),(u,v)=>tone(ember,(u-x+28)/8+1.9));
    light(l,x+3,y-56,44,'#ef6524',.89,'wick');
  }


  /* ---------- Отроги, перевал, две небесные половины ----------
     Волчья маска вырезана из тех же граней, что обломки её постамента. */
  function wolfFace(l,b,x,y,z,r,fire) {
    for(const d of [-1,1]){
      const A=p=>p.map((v,i)=>i&1?y+v*z:x+d*v*z);
      const facet=(p,k)=>b.poly(A(p),(i,j)=>tone(r,k+(vnoise(i/5,j/5,51)-.5)*.81));
      facet([0,-14,8,-12,21,-24,18,-6,26,6,19,3,21,12,13,9,13,16,5,21,0,20],2.7+.5*d);
      facet([6,-6,20,-22,14,-5,18,-1,7,3],4+.55*d);
      facet([11,-7,18,-18,14,-6],1.3);
      facet([0,-13,7,-11,11,-4,4,0,0,-3],4.6+.5*d);
      facet([0,-2,5,-1,7,8,5,14,0,17],5+.4*d);
      facet([1,4,10,9,17,5,11,13,8,13,3,19],3.7+.4*d);
      facet([2,0,6,-3,14,-5,11,0,6,3],1);
      const flame=fire?l.stone:r[5];
      b.path(A([6,0,9,-2,11,-2]),flame,max(1,z));
      b.path(A([2,-13,8,-11,20,-23]),r[5]);
      b.path(A([0,17,5,14,7,16]),r[1],1.7);
      b.path(A([13,9,13,16,6,19]),r[4]);
    }
    const p=t=>t.map((v,i)=>(i&1?y:x)+v*z);
    b.poly(p([-6,9,-3,8,6,9,1,14,-2,14]),r[1]);
    b.path(p([-5,9,0,9,5,9]),r[3]);b.path(p([0,-8,0,-5,3,-3]),r[5]);
    if(fire)light(l,x,y-2,39,l.lit,.62);
  }

  function wolf(l,b,x,y,s) {
    const r=tint(l.r,HUE.carve[2],.32), snow=l.id==='pass';
    ashlar(b,x-33,x+33,y+9,u=>y-28+abs(u-x)*.35,s,{r,row:9,w:14});
    for(const d of [-1,1]){
      const p=a=>a.map((v,i)=>i&1?y+v:x+d*v);
      b.poly(p([12,-21,18,-56,30,-84,22,-54,28,-19]),r[2]);
      b.path(p([29,-82,22,-54,28,-20]),r[5]);
      b.noodle(...p([16,-18,41,-47,34,-101]),6,1,r[3]);b.noodle(...p([19,-18,43,-47,34,-101]),1.8,.5,r[5]);
      for(let j=0;j<4;j++) b.line(x+d*(30+j*.6),y-66+j*3,x+d*(40+j*.26),y-64+j*3,brass[3],2);
      b.rect(x+d*21-5,y-22,10,3,r[5]);b.rect(x+d*21-4,y-27,8,4,r[4]);
      if(snow) b.ellipse(x+d*23,y-29,9,3,l.r[6]);
    }
    upright(b,x,y-17,54,23,r,s+28);pennant(b,x,y-43,21,25,red,4);
    wolfFace(l,b,x,y-69,1.29,r,true);
    if(snow) {
      b.ellipse(x,y-86,10,3,l.r[6]); b.ellipse(x+3,y-87,5,2,l.r[7]);
      for(let i=0;i<4;i++) b.rect(x-24+i*16,y-28,10,3,l.r[5]);
    }
    l.live.push({x:x+35,y:y-63-WORLD_UP,kind:'cloth',n:2,color:red,span:39});
  }

  // Подвес и колпак доходят до одной и той же серьги. В старом
  // фонаре сквозь крышку было видно небо, а шнур заходил в стекло.
  function shrineLamp(l,b,u,top,m){
    const c=hex(l.lit),y=top+26;
    b.rect(u-1,top-2,3,14,m[0]);
    b.rect(u,top-1,1,13,brass[4]);
    b.rect(u-3,top-3,7,5,m[1]);b.rect(u-2,top-2,5,3,m[3]);
    b.rect(u-1,top-2,2,2,brass[5]);
    for(const dy of [4,9]){
      b.rect(u-1,top+dy,3,2,brass[2]);b.set(u+1,top+dy,brass[5]);
    }
    b.rect(u-2,y-14,5,5,m[0]);b.rect(u-1,y-13,3,3,brass[4]);b.set(u,y-12,m[1]);
    b.rect(u-6,y-6,13,14,m[0]);
    b.rect(u-4,y-5,9,11,c);
    b.rect(u-2,y-4,5,9,mix(c,pearl,.56));
    b.rect(u,y-3,1,7,mix(c,pearl,.86));
    for(const d of [-1,1]){
      b.rect(u+5*d,y-5,1,11,brass[d>0?4:2]);
      b.line(u+4*d,y+4,u+4*d,y-3,mix(c,m[1],.38));
    }
    for(let i=0;i<5;i++){
      const w=i+2;
      b.rect(u-w,y-11+i,2*w+1,1,m[0]);
      b.rect(u-w+1,y-11+i,w,1,m[3]);b.rect(u+1,y-11+i,w-1,1,m[2]);
      b.set(u+w-1,y-11+i,brass[4]);
    }
    for(const v of [y-7,y+6]){
      b.rect(u-7,v,15,3,m[0]);b.rect(u-6,v,13,1,brass[4]);b.rect(u-6,v+1,13,1,m[2]);
      b.rect(u+2,v,3,1,brass[6]);
    }
    b.rect(u-3,y+9,7,1,m[1]);b.rect(u-1,y+10,3,1,brass[3]);
    halo(b,u,y,19,21,c,.28);
    light(l,u,y,37,l.lit,.94);
  }

  function altar(l,b,x,y,s) {
    const tree=l.id==='isles', copper=tree&&x>1900;
    if(tree&&x>1100&&!copper){brokenShrine(l,b,x,y,s);return;}
    const r=copper?tint(red,l.r[2],.32):tint(l.r,l.sky[4],.12), woven=tree?tint(red,l.r[1],.22):red;
    const h=tree?84:77, v=y-h;
    const iron=tint(silver,r[1],.38), wood=tint(cedar,r[3],.24);
    const pin=(u,z)=>{
      b.rect(u-1,z-1,3,3,iron[0]);b.rect(u,z-1,1,2,brass[4]);b.set(u,z-1,brass[6]);
    };
    for(const d of [-1,1]){
      const u=x+d*34;
      // Раскосы входят за стойки. Заплечик под пятой и под прогоном
      // непрерывен, даже если на склоне кладка начинается ниже или выше.
      beam(b,u,v+33,x+d*10,v-1,6,r);
      const base=max(y+6,centerY(l,u)+5);
      ashlar(b,u-10,u+11,base,()=>y-16,s+d,{r,row:7,w:12});
      b.rect(u-6,v,13,h-11,r[0]);
      b.rect(u-5,v,11,h-14,(i,j)=>tone(r,2.4+(i-u+5)*.16+vnoise(i/3,j/18,s)*.6));
      b.rect(u+5,v,1,h-18,r[5]);b.rect(u-4,v+5,1,h-24,r[2]);
      b.rect(u-9,y-17,19,6,r[0]);b.rect(u-8,y-16,17,4,r[3]);
      b.rect(u-9,y-17,19,1,r[5]);b.rect(u+5,y-16,3,3,r[4]);
      b.rect(u-7,y-20,15,3,iron[1]);b.rect(u-6,y-20,13,1,iron[4]);
      runeStroke(b,u,y-28,d<0?6:8,4,brass[5]);
      // Шпонка на видимом конце подкоса.
      b.rect(u-6,v+29,13,6,r[1]);b.rect(u-6,v+29,13,1,r[5]);
      b.rect(u-5,v+30,11,3,iron[2]);pin(u,v+31);
      for(let j=0;j<7;j++){
        const w=11-floor(j*.72);
        b.rect(u-w,v+j,2*w+1,1,r[j===0||j===6?0:j===1?4:j<4?3:2]);
      }
      b.rect(u-8,v+6,17,3,r[0]);b.rect(u-7,v+6,15,1,brass[4]);
      if(tree)ivy(b,u-4,v-3,46,s+d*3);
    }

    // Нижний край кровли утоплен за прогон. Каждый ряд дранки
    // нависает над следующим, светлая кромка остаётся на самом скате.
    const frost=l.id==='pass',rye=l.id==='harvest';
    const slate=frost?ramp('#101321 #172337 #243954 #33516d #486888 #688fb2 #9abbd2'):
      rye?tint(cedar,brass[4],.14):tint(cedar,r[3],.34);
    const edge=frost?tint(cedar,r[2],.32):wood;
    for(let i=-56;i<=56;i++){
      const t=v-shrinePitch(i),u=x+i;
      b.rect(u,t,1,v-t+1,edge[0]);
      for(let j=t+4;j<v-9;j++){
        const row=floor((v-10-j)/7),k=(v-10-j)%7;
        const seam=(i+63+row*4)%9,lit=(i>0?.6:0)+hash2(floor((i+63+row*4)/9),row,s)*.6;
        b.set(u,j,tone(slate,k===0?1:k===6?2:seam===0?1.6:2.25+lit+(k===1?.93:0)));
      }
      b.rect(u,t,1,6,edge[1]);b.rect(u,t+1,1,3,edge[i>0?4:3]);
      b.set(u,t+1,edge[6]);b.set(u,t+4,edge[2]);
      if(tree&&hash2(i,13,s)<.71)b.rect(u,t-2,1,3,HUE.moss[3+i%2]);
    }
    // Коньковое бревно, резной щит и наклонные доски фронтона.
    b.rect(x-5,v-39,11,6,edge[0]);b.rect(x-4,v-38,9,4,edge[4]);
    b.rect(x-4,v-38,9,1,edge[6]);pin(x,v-36);
    for(const d of [-1,1]){
      const U=n=>x+d*n;
      b.path([x,v-29,U(29),v-10],edge[0],5);
      b.path([x,v-29,U(29),v-10],edge[4],3);
      b.line(x,v-30,U(29),v-11,edge[5]);
    }
    b.rect(x-4,v-33,9,26,edge[0]);b.rect(x-2,v-33,5,24,edge[3]);
    lintel(b,x,v+1,113,10,edge);
    b.rect(x-56,v-1,113,3,edge[0]);b.rect(x-54,v-1,109,1,edge[3]);
    b.rect(x-42,v-8,85,1,brass[4]);
    for(const d of [-1,1]){
      const u=x+d*34;
      // Стойки врезаны в торцы продольных лежней, у свесов
      // ступенчатые выпуски держат цепи за наружной гранью столба.
      for(let j=0;j<3;j++){
        const w=15-j*3,z=v+j*3;
        b.rect(u-w,z,2*w+1,4,edge[0]);b.rect(u-w+1,z,2*w-1,2,edge[4-j]);
        b.rect(u-w+1,z,2*w-1,1,j===0?edge[5]:edge[3]);
      }
      b.rect(u-6,v-13,13,14,edge[0]);b.rect(u-5,v-12,11,10,edge[4]);
      b.rect(u-5,v-12,11,1,edge[5]);b.rect(u-4,v-10,9,8,iron[1]);
      b.rect(u-3,v-9,7,5,iron[3]);pin(u,v-6);
      // Резные головы продолжают торец прогона. Основание массивное,
      // клюв выбит из той же доски и лежит ниже надбровья.
      const pt=(...p)=>p.map((a,i)=>i%2?v+a:x+d*a);
      const side=frost?slate:edge;
      b.poly(pt(41,-2,41,-11,53,-16,56,-23,60,-19,64,-15,66,-10,66,-7,61,-10,57,-9,53,-4,50,-2),side[0]);
      b.poly(pt(42,-3,42,-10,53,-14,56,-20,59,-17,62,-14,64,-11,57,-12,54,-8,50,-4),side[3]);
      b.path(pt(43,-10,53,-14,56,-20,59,-17,62,-14),side[5]);
      b.path(pt(45,-6,51,-8,54,-11),side[5],2);
      b.path(pt(59,-14,62,-14,65,-10,65,-9),brass[4]);
      b.rect(x+d*57-2,v-16,4,4,side[0]);b.rect(x+d*57-1,v-15,2,2,brass[5]);
      const band=x+43*d;
      b.rect(band-2,v-14,5,14,iron[0]);b.rect(band-1,v-13,3,12,iron[3]);
      b.rect(band+1,v-13,1,11,iron[5]);pin(band,v-7);
      shrineLamp(l,b,x+d*51,v,iron);
    }
    if(!copper){
      const cy=v-18;
      b.ellipse(x,cy,11,11,edge[0]);b.ellipse(x,cy,10,10,brass[3]);
      b.ellipse(x,cy-1,10,9,brass[5]);b.ellipse(x,cy,9,9,edge[0]);
      const paint=rye?red:frost?slate:edge;
      b.ellipse(x,cy,8,8,paint[2]);b.ellipse(x+1,cy-1,7,7,paint[3]);
      for(const d of [-1,1]){
        b.set(x+9*d,cy,brass[6]);b.set(x,cy+9*d,brass[6]);
        if(frost)b.path([x,cy+2,x+4*d,cy-3,x+6*d,cy-3,x+3*d,cy+1,x,cy+2],silver[6],2);
      }
      if(rye){
        for(let i=0;i<8;i++){
          const a=i*PI/4;
          b.line(x+4*cos(a),cy+4*sin(a),x+6*cos(a),cy+6*sin(a),brass[5]);
        }
        b.ellipse(x,cy,3,3,brass[5]);
      }else runeStroke(b,x,cy,frost?0:8,5,brass[6],2);
    }
    if(copper){
      wolfFace(l,b,x,v-18,.72,brass,true);
      for(const d of [-1,1]){
        b.line(x+d*21,v-24,x+d*21,v-41,cedar[4],2);
        l.live.push({x:x+d*21,y:v-41-WORLD_UP,kind:'cloth',n:2,color:red,span:35});
      }
    }
    // От обоих колец до узелков у лент идёт один провисающий шнур.
    const string=i=>v+14+round(12*(1-(i/34)**2));
    for(let i=-34;i<=34;i++){
      const z=string(i);
      b.rect(x+i,z,1,2,wood[0]);b.set(x+i,z,brass[(i+34)%5?4:3]);
    }
    for(const d of [-1,1]){
      const u=x+d*34,z=string(34);
      b.rect(u-3,z-2,7,5,iron[1]);b.rect(u-2,z-1,5,3,brass[3]);pin(u,z);
    }
    for(let i=-3;i<=3;i++){
      const a=i*8,u=x+a,Y=string(a),cloth=i%2?woven:frost?silver:bone;
      b.rect(u-1,Y-1,3,5,wood[1]);b.rect(u,Y,1,4,brass[5]);
      const len=i===0?12:abs(i)===3?7:9;
      for(let j=0;j<5;j++){
        const z=Y+3+len-abs(2-j);
        b.rect(u+j-2,Y+3,1,z-Y-2,cloth[j<2?3:4]);
        b.set(u+j-2,z,cloth[2]);
      }
      b.rect(u-2,Y+3,5,1,cloth[5]);b.rect(u-1,Y+4,1,4,cloth[4]);
      b.rect(u-2,Y+5,5,1,cloth[2]);b.rect(u-1,Y+5,3,1,brass[5]);
      if(i===0)runeStroke(b,u,Y+9,8,2,brass[6]);
    }
    if(tree){
      boulder(b,x,y+1,45,19,s,{r,flat:true,moss:3});
      boulder(b,x+6,y-11,23,11,s+1,{r,flat:true,moss:2});
      for(let i=-2;i<=2;i++) {
        const u=x+i*7,h0=11-abs(i)*2;
        b.rect(u,y-20-h0,2,h0,bone[5]);b.rect(u,y-22-h0,1,2,ember[5]);
      }
      light(l,x,y-33,49,'#ffb262',.57,'wick');
    } else {
      // Отдельная скамья. Между плитой и тумбами одинаковый просвет.
      for(const d of [-1,1]){
        const u=x+d*13;
        b.rect(u-4,y-15,9,18,r[0]);b.rect(u-3,y-13,7,13,r[3]);
        b.rect(u+2,y-13,2,12,r[4]);b.rect(u-5,y-5,11,6,r[1]);b.rect(u-5,y-5,11,1,r[5]);
      }
      lintel(b,x,y-12,41,7,r);
      b.rect(x-18,y-13,37,2,r[1]);b.rect(x-19,y-14,39,1,brass[4]);
    }
  }

  /* Каменный страж. Глубокий шлем, кольчужная бармица, широкая секира. */
  function sentinel(l,b,x,y,s) {
    const r=tint(l.r,silver[3],.24), d=x>l.w/2?-1:1, ring=l.id==='ring', steel=ring?brass:silver;
    const p=a=>a.map((v,i)=>i&1?y+v:x+d*v);
    const facet=(f,k,t=.045)=>b.poly(p(f),(u,v)=>tone(r,k+(u-x)*t+(vnoise(u/6,v/8,s)-.5)));
    ashlar(b,x-32,x+31,y+4,()=>y-16,s,{r,row:8,w:18});
    lintel(b,x,y-13,74,6,r);
    facet([-29,-15,-24,-48,-27,-73,-12,-88,2,-99,17,-90,26,-76,22,-52,25,-17],2.74);
    facet([-29,-15,-23,-72,-8,-83,-17,-16],3.65);
    facet([-9,-17,-6,-57,13,-63,14,-17],3.22,.07);
    for(let i=-2;i<=3;i++) b.path(p([-3+i*3,-45,-6+i*4,-19]),r[1+(i&1)]);
    for(const v of [-40,-44,-46]) b.path(p([-6,v,9,v-3]),r[4]);
    facet([-17,-82,-14,-102,-5,-112,7,-112,14,-104,17,-89,10,-80,2,-65,-5,-79],3.5);
    facet([-14,-94,-5,-108,9,-106,16,-97,11,-94,8,-76,3,-87,-6,-78],1.72);
    facet([-15,-96,-13,-106,-5,-112,8,-112,16,-105,17,-96],4);
    facet([-23,-72,-26,-79,-17,-87,-11,-85,-5,-75,-1,-64],4.2);
    b.path(p([-14,-96,0,-99,17,-97]),steel[4],2);
    b.path(p([5,-111,6,-97,8,-88]),steel[5],2);
    for(let i=0;i<6;i++)b.path(p([-10+i*4,-87,-7+i*3,-74,2+i*2,-67-i%3]),r[3+i%2]);
    b.path(p([-4,-93,2,-92]),l.stone);b.path(p([9,-92,13,-94]),l.stone);
    if(ring) {
      b.noodle(...p([-12,-101,-29,-101,-31,-126]),4,1,steel[3]);
      b.noodle(...p([10,-101,32,-108,31,-121]),4,1,steel[3]);
      b.noodle(...p([-12,-103,-29,-104,-31,-126]),1.1,.5,steel[5]);
    } else {
      facet([-10,-110,0,-127,3,-120,9,-138,15,-109],4.83);
      b.path(p([0,-124,4,-117,9,-137]),steel[6]);
    }
    beam(b,...p([30,-17,33,-124]),5,steel);
    facet([24,-115,42,-120,51,-130,53,-113,61,-97,45,-96,36,-103,25,-104],4.12,.011);
    b.path(p([50,-129,53,-113,60,-97,47,-97]),steel[6],2);
    facet([9,-74,17,-87,27,-79,33,-70,38,-71,39,-60,19,-59],4.16,.012);
    for(let i=0;i<4;i++)b.path(p([28,-70+i*3,38,-72+i*3]),r[2]);
    hallShield(b,x-13*d,y-53,25,s%12,.71);wolfFace(l,b,x-13*d,y-53,.64,r,false);
    light(l,x+d*3,y-92,38,l.lit,.39);
  }

  // В распадке дерево утоплено в каменный свод. В лагере те же
  // створки навешены на сруб, между постами стрелков.
  function innPortal(l,b,x,y,s){
    const camp=x>3000, r=HUE.wood, m=HUE.iron, a=tint(HUE.carve,HUE.earth[2],.22);
    const spring=y-50, head=y-84;
    const footAt=u=>centerY(l,u)+4;
    const block=(u,v,w,h,p,k=3)=>{
      b.rect(u,v,w,h,p[0]);b.rect(u+1,v+1,w-2,h-2,p[k]);
      b.rect(u+1,v+1,w-3,1,p[k+2]);b.rect(u+1,v+2,1,h-4,p[k+1]);
      b.rect(u+w-3,v+2,2,h-3,p[k-1]);b.rect(u+1,v+h-3,w-3,2,p[1]);
    };
    // Узкая светлая кромка в глубине откоса. Верх каждой доски
    // следует по дуге, торцы снизу скрыты за порогом и травой.
    for(let i=-34;i<=34;i++){
      const u=x+i,w=abs(i),top=camp?head:spring-round(sqrt(max(0,32*32-w*w)));
      const v=footAt(u),k=hash2(floor((w-1)/8)+Math.sign(i)*6,1,s)*.8;
      b.rect(u,top-5,1,v-top+5,r[0]);
      const seam=(w-1)%8;
      if(w>1&&w<=31)b.rect(u,top+3,1,v-top-3,(j,t)=>tone(r,2.4+k+
        (seam===0?-1.8:seam===1?.67:seam===7?-.37:0)+(vnoise(j/3,t/20,s)-.5)*1.44
        -(t<top+8||w>29?1.14:0)));
    }
    if(!camp){
      const on=(t,r)=>[x+round(cos(t)*r),spring-round(sin(t)*r)];
      for(let j=0;j<13;j++){
        const lo=j*PI/13,hi=(j+1)*PI/13,deep=j===6?29:32,edge=j===6?53:48;
        const p=on(lo,deep),q=on(lo,edge),u=on(hi,edge),v=on(hi,deep);
        b.poly([...p,...q,...u,...v],(X,Y)=>tone(a,3+hash2(j,1,s)*1.05+
          .46*sin(lo)+(vnoise(X/6,Y/5,s)-.5)*1.45));
        b.path([...p,...v],a[1],3);b.path([...p,...q,...u],a[0],2);
        b.line(q[0],q[1]+1,u[0],u[1]+1,a[6]);
        if(j<6)b.line(p[0]-1,p[1],q[0]-1,q[1],a[5]);
        if(j!==6&&hash2(j,3,s)<.47){
          const [i,h]=on(lo+.13,47);b.rect(i-2,h,5,2,HUE.moss[1]);b.rect(i,h,3,1,HUE.moss[3]);
        }
      }
      // У выступающего клина видны оба торца над соседними камнями.
      for(const d of [-1,1]){
        b.line(x+6*d,spring-52,x+4*d,spring-30,a[0]);
        b.line(x+5*d,spring-51,x+3*d,spring-32,a[d>0?2:6]);
      }
      // Клеймо каменщика на замке свода.
      const k=spring-42;
      b.path([x,k-5,x+3,k,x,k+5,x-3,k,x,k-5],a[1],2);
      b.path([x,k-4,x+2,k,x,k+4],a[6]);
    }
    for(const d of [-1,1]){
      const u=x+d*41,z=footAt(u);
      if(!camp){
        // Примыкание к склону. Две ступени кладки с общей перевязкой.
        for(let i=0;i<2;i++){
          const start=u+4*d+i*19*d,end=start+19*d,v=spring+(i?27:18)+d*2;
          const lo=min(start,end),hi=max(start,end);
          ashlar(b,lo,hi,max(footAt(lo),footAt(hi))+2,()=>v-1,s+d+i,{r:a,row:9,w:16,lo:3});
          block(lo-1,v-4,21,6,a);
          mossCap(b,lo,hi,v-4,s+i+d,.47,3);
        }
        const rows=max(2,round((z-10-spring)/11));
        for(let i=0;i<rows;i++){
          const v=j=>spring+round((z-10-spring)*j/rows);
          block(u-8,v(i),17,v(i+1)-v(i)+1,a);
        }
        block(u-10,spring-2,21,8,a,4);block(u-10,z-12,21,12,a);
      }else{
        for(let j=0;j<3;j++){
          const px=x+d*(51+j*8),foot=footAt(px),h=y-45;
          b.rect(px-4,h,8,foot-h,r[1]);b.rect(px-3,h,6,foot-h,r[j%2?2:3]);
          b.rect(px-3,h,1,foot-h,r[4]);
          b.rect(px-4,h,8,2,r[1]);b.rect(px-3,h,6,1,r[5]);
        }
        for(const v of [y-39,y-16])lintel(b,x+54*d,v,33,6,r);
        upright(b,u,z-6,z-head+1,17,r,s+d);
        block(u-10,z-11,21,13,a);
        beam(b,u,y-59,x+18*d,head,6,r);
        b.rect(u-2,y-64,5,6,m[1]);b.rect(u-1,y-63,3,3,m[3]);b.set(u,y-63,m[6]);
      }
      // Загнутые полосы проходят от оси петли до кованого конца.
      for(const v of [spring+4,y-15]){
        const left=d<0?x-34:x+10;
        b.rect(left,v-2,25,5,m[0]);b.rect(left,v-1,25,2,m[2]);
        b.rect(left+1,v-1,23,1,m[3]);
        const bolt=x+34*d;
        b.rect(bolt-2,v-4,5,9,m[0]);b.rect(bolt-1,v-3,3,7,m[2]);b.rect(bolt-1,v-3,1,6,m[4]);
        for(const i of [12,25]){b.set(x+d*i,v,m[5]);b.set(x+d*i,v+1,m[1]);}
      }
      const knob=x+7*d,h=y-31;
      b.rect(knob-3,h-5,7,9,m[0]);b.rect(knob-2,h-4,5,6,m[2]);
      b.ellipse(knob,h+2,4,5,m[0]);b.ellipse(knob,h+2,3,4,brass[3]);b.ellipse(knob,h+2,2,3,r[1]);
      b.rect(knob-1,h-3,2,3,brass[4]);b.set(knob-1,h-3,brass[6]);
      // Короткий вынос от стойки, железная скоба и закрытый фонарь.
      // Между огнём и верхом ограды остаётся полоса воздуха.
      // Стенная консоль держится в камне на двух разных высотах.
      const v=camp?head+3:spring-22,px=x+62*d;
      if(!camp){
        beam(b,u,v+20,x+d*54,v,5,r);
        b.rect(u-3,v+16,7,7,m[0]);b.rect(u-2,v+17,5,4,m[3]);
        b.rect(u-1,v+18,2,2,m[1]);b.set(u,v+18,brass[5]);
      }
      lintel(b,x+53*d,v+1,34,5,r);
      b.rect(u-2,v-4,5,5,m[1]);b.rect(u-1,v-3,3,3,m[3]);b.set(u,v-2,m[6]);
      innGateLight(l,b,px,v+1);
    }
    if(camp){
      lintel(b,x,head+2,105,12,r);
      for(const d of [-1,1]){
        const u=x+41*d;
        block(u-4,head-11,9,16,m,2);
        for(const h of [-7,1]){
          b.rect(u-1,head+h-1,3,3,m[0]);b.set(u,head+h-1,brass[5]);
        }
      }
      // Лагерь перекрыт двускатной дранкой. Центральная стойка
      // принимает конёк, петли опираются на обвязку каждой створки.
      const roof=head-9;
      for(let i=-61;i<=61;i++){
        const u=x+i,dy=round((61-abs(i))*.51);
        b.rect(u,roof-dy-4,1,dy+5,r[1]);
        for(let j=0;j<dy;j++){
          const n=floor(j/6);
          b.set(u,roof-j,tone(r,1.8+(i>0?.6:0)+(j%6===1?1.24:j%6?0:-.9)+
            ((i+72+n*5)%11===0?-.75:hash2(floor((i+72+n*5)/11),n,s)*.6)));
        }
        b.rect(u,roof-dy-6,1,7,r[0]);b.rect(u,roof-dy-5,1,4,r[3]);
        b.set(u,roof-dy-5,r[5]);b.set(u,roof-dy-4,r[4]);
      }
      lintel(b,x,roof+3,121,6,r);
      for(const d of [-1,1]){
        const u=x+41*d;
        beam(b,x,roof-30,u,roof,5,r);
        endGrain(b,u,roof,r);
        for(const z of [y-15,spring+4]){
          b.rect(u-7,z-5,15,11,m[0]);b.rect(u-6,z-4,13,8,m[2]);
          b.rect(u-6,z-4,13,1,m[4]);
          b.rect(u-2,z-2,5,5,m[1]);b.rect(u-1,z-1,3,3,brass[4]);b.set(u,z-1,brass[6]);
        }
        beam(b,x+28*d,y-42,x+6*d,y-18,5,tint(r,ink,.29));
        for(const k of [6,28]){
          const v=y-(k===6?18:42);
          b.rect(x+k*d-2,v-2,5,5,m[1]);b.set(x+k*d,v-1,m[5]);
        }
        b.rect(u-9,y-14,19,6,m[0]);b.rect(u-9,y-13,19,3,m[2]);
        b.rect(u-9,y-13,19,1,m[4]);
      }
      upright(b,x,roof+1,36,7,r,s);
      endGrain(b,x,roof-33,r);
      b.ellipse(x,head-16,15,15,r[0]);hallShield(b,x,head-16,13,0,.26);
    }else{
      // На каменной арке второй ряд клинчатых плит перекрывает
      // швы внутреннего ряда. Нижние пяты входят в консоли фонарей.
      for(let j=0;j<14;j++){
        const on=(t,h)=>[x+round(cos(t)*h),spring-round(sin(t)*h)];
        const t0=j*PI/14,t1=(j+1)*PI/14;
        const p=on(t0,46),q=on(t0,52),u=on(t1,52),v=on(t1,46);
        b.poly([...p,...q,...u,...v],a[j%3===0?3:2]);
        b.path([...p,...q,...u,...v],a[1]);
        b.line(q[0],q[1]+1,u[0],u[1]+1,a[j<7?6:5]);b.line(...p,...v,a[0],2);
      }
      for(const d of [-1,1]){
        const u=x+d*41;
        // Задняя ножка консоли уходит в камень, передняя щёчка
        // закрывает край облицовки, через неё виден крепёж.
        const anchor=x+42*d;
        block(anchor-4,spring-26,9,10,a);
        endGrain(b,anchor,spring-22,r,4);
        block(u-12,spring-5,25,7,a,3);block(u-10,spring+1,21,5,a);
        block(u-10,y-15,21,6,a);
        for(const i of [5,13,21]){
          const z=spring+5-round(sqrt(29*29-i*i));
          b.rect(x+i*d-2,z-2,5,5,m[0]);b.rect(x+i*d-1,z-1,3,3,m[3]);b.set(x+i*d,z-1,brass[5]);
        }
      }
      // Замок и знак тракта.
      b.poly([x-9,spring-55,x+9,spring-55,x+6,spring-31,x-6,spring-31],a[0]);
      b.poly([x-7,spring-54,x+7,spring-54,x+5,spring-33,x-5,spring-33],a[4]);
      block(x-10,spring-57,21,5,a);
      b.ellipse(x,spring-43,6,8,a[1]);runeStroke(b,x,spring-43,5,5,brass[5],2);
    }
  }

  function innGateLight(l,b,x,top){
    const r=HUE.iron,Y=top+17;
    b.rect(x-1,top-2,3,10,r[0]);b.rect(x,top-1,1,8,r[4]);
    b.rect(x-2,top-3,5,3,r[1]);b.set(x,top-2,r[5]);
    b.poly([x-7,Y-5,x,Y-11,x+7,Y-5],r[0]);
    b.path([x-6,Y-5,x,Y-10,x+6,Y-5],r[4]);
    b.rect(x-6,Y-6,13,14,r[0]);b.rect(x-4,Y-4,9,10,ember[3]);
    b.rect(x-3,Y-4,7,9,ember[4]);b.rect(x-2,Y-3,5,8,ember[5]);
    b.rect(x-1,Y-2,3,6,ember[7]);
    for(const v of [-6,6]){
      b.rect(x-7,Y+v,15,2,r[1]);b.rect(x-6,Y+v,13,1,brass[4]);
    }
    b.rect(x-2,Y+8,5,2,r[1]);b.set(x,Y+8,r[4]);
    halo(b,x,Y,23,23,ember[5],.26);light(l,x,Y,47,l.lit,.74);
  }

  function fortressGate(l,b,x,y,s){
    if(l.id==='inn')return innPortal(l,b,x,y,s);
    const R=rng(s), ring=l.id==='ring', r=ring?tint(cedar,l.r[1],.29):l.r;
    const span=ring?51:41,h=ring?111:96,v=y-h;
    ashlar(b,x-span-17,x+span+18,y+9,()=>v+2,s,{r:tint(l.r,l.r[1],.35),row:12,w:23});
    b.rect(x-span+8,v+6,span*2-15,h-5,r[0]);
    for(let i=-span+12;i<=span-11;i++){
      const j=floor((i+120)/8), h0=h-R.int(0,2);
      b.rect(x+i,v+8,1,h0,(a,z)=>tone(cedar,2.07+(i+120)%8*.18+vnoise(a/3,z/19,s)*.8-((i+120)%8<1?1.55:0)+hash2(j,3,s)*.5));
    }
    for(const d of [-1,1]){
      const u=x+d*span;
      upright(b,u,y+8,h+31,19,r,s+d);
      lintel(b,u,v-13,28,8,r);lintel(b,u,v-19,32,5,brass);
      b.poly([u-9,v-24,u,v-43,u+9,v-24],r[4]);b.line(u,v-41,u+9,v-25,r[6]);
      beam(b,u,y-44,x+d*19,v,9,r);
      beam(b,x+d*4,y-21,x+d*(span-13),y-65,6,cedar);
      for(const j of [16,74]){
        lintel(b,x+d*(span*.5-5),v+j+9,span-11,7,silver);
        for(let i=0;i<4;i++)b.rect(x+d*(ring?i*8+9:i*7+5),v+j+3,2,2,brass[5]);
      }
      chain(b,u,y-79,x,y-46,11,silver,1.24);
      b.line(u,v+6,u-27*d,v-14,r[2],5); beamWolf(b,u,v-4,d,.93,.49);
      pennant(b,u+d*21,y-83,21,52,red,ring?7:4);
      const a=x+d*(span+21),base=ring?y:centerY(l,a)+2;
      upright(b,a,base,70+base-y,6,r,s);
      lantern(l,b,a,y-75,47);
      if(ring)l.live.push({x:u,y:v-37-WORLD_UP,kind:'cloth',n:3,color:red,span:29});
    }
    lintel(b,x,v+8,span*2+21,13,r);
    for(let i=-3;i<=3;i++) runeStroke(b,x+i*11,v+1,i+5,4,brass[4]);
    b.rect(x-1,v+9,3,h-9,r[0]); b.rect(x-9,y-56,19,18,silver[1]);
    b.ellipse(x,y-47,6,6,brass[4]);b.ellipse(x,y-47,4,4,brass[1]);
    wolfFace(l,b,x,v-3,.93,tint(brass,r[2],.32),true);
  }


  /* ---------- Змеиное гнездо ----------
     Рёбра и череп принадлежат одной кладке, по позвоночнику идёт медь. */
  function cranium(l,b,x,y,s) {
    const d=x>l.w*.5?-1:1, r=tint(l.r,bone[3],.24), R=rng(s);
    const p=t=>t.map((v,i)=>i&1?y+v:x+d*v);
    const facet=(a,k)=>b.poly(p(a),(u,v)=>tone(r,k+(vnoise(u/7,v/6,s)-.5)*1.6+(vnoise(u/23,v/19,s+1)-.5)));
    for(let i=0;i<6;i++)boulder(b,x+R.int(-55,39),y+3,R.int(37,71),R.int(13,54),s+i,{r:tint(l.r,l.r[1],.32),moss:0});
    facet([-29,-24,-61,-64,-47,-86,-75,-112,-88,-146,-73,-121,-42,-116,-17,-83,-7,-66],2);
    facet([-25,-84,-50,-115,-51,-152,-44,-123,-21,-117,-14,-103,4,-83],3.7);
    b.path(p([-51,-151,-44,-123,-21,-117,-14,-103,-1,-83]),r[5],2);
    for(let i=0;i<5;i++){
      const X=-27+i*8,Y=-91+abs(i-2)*4;
      facet([X,Y+6,X-19,Y-23,X+8,Y,X+6,Y+21],2+i%3);
    }
    facet([-61,-26,-55,-56,-46,-78,-25,-91,5,-91,18,-81,27,-66,48,-53,73,-59,80,-44,67,-32,46,-36,23,-34,6,-44,-4,-34,-15,-19,-48,-12],4.22);
    facet([-54,-32,-36,-54,-35,-74,-22,-83,-12,-72,9,-66,-12,-49,-20,-34],3);
    facet([-40,-58,-17,-73,0,-66,9,-52,-2,-43,-21,-51],1.29);
    facet([-15,-60,2,-70,24,-65,39,-58,30,-44,14,-49],3);
    facet([14,-60,37,-50,66,-54,74,-59,71,-49,48,-38,30,-43],5.16);
    facet([48,-48,66,-54,62,-46,50,-42],1);
    facet([-32,-64,-22,-77,4,-79,19,-68,14,-63,-4,-67],5.6);
    facet([-7,-42,8,-40,34,-27,62,-20,74,-24,67,-12,32,-13,-2,-25,-13,-19,-23,-29],3.7);
    facet([-27,-31,10,-32,29,-24,38,-13,-10,-15,-25,-24],2.65);
    b.path(p([-30,-76,-13,-90,5,-90,18,-80,27,-65,47,-52,73,-58]),r[6],2);
    b.path(p([48,-50,59,-53,66,-53]),r[3]);b.path(p([13,-43,32,-33,54,-34,70,-31]),r[1],2);
    for(let i=0;i<9;i++){
      const X=13+i*7, Y=-37+i*.65, h=R.int(5,11)+(i===7?8:0);
      facet([X,Y,X+5,Y,X+3,Y+h],5.43);
      b.path(p([X+5,Y,X+3,Y+h]),r[6]);
      if(i%2===0)facet([X+2,Y+11,X+4,Y+6,X+8,Y+12],4.13);
    }
    for(let i=0;i<5;i++) {
      const X=-61+i*8,Y=-96+i*5;
      b.path(p([X,Y+4,X+7,Y-7,X+14,Y-11]),brass[3],2);
    }
    b.path(p([-13,-58,-3,-58,1,-57,-4,-54,-13,-56]),l.stone,2);
    b.path(p([-14,-59,-6,-54,0,-56]),ice);
    b.path(p([-9,-74,-3,-83,9,-72,7,-66]),r[1]);
    b.path(p([-34,-65,-41,-57,-40,-49,-50,-45]),r[2]);
    for(let i=0;i<12;i++){
      const X=-38+i*5,Y=-19+R.int(-6,4);
      b.path(p([X,Y,X+R.int(4,8),Y-7,X+11,Y+3]),r[2]);
    }
    light(l,x-6*d,y-56,49,'#9bdeff',.82);
    halo(b,x-6*d,y-56,29,25,l.stone,.29);
    chain(b,x-52*d,y-44,x+55*d,y-15,18,brass,.84);
  }
  function ribs(l,b,x,y,s) {
    const R=rng(s), r=tint(l.r,bone[4],.17);
    for(let i=0;i<7;i++){
      const X=x+(i-3)*16, H=round(34+45*max(0,sin((i+.3)/6.7*PI))+R.int(0,21)), z=10+12*(i/6);
      for(const [a,t] of [[-2,1],[0,2],[1,3],[3,4]]){
        b.noodle(X+a,y+1,X+a-z,y-H*.6,X+a+z*.44,y-H,6-a,1,r[t]);
      }
      b.path([X-3,y-17,X-11,y-H*.45,X+z*.15,y-H*.92],r[4]);
      boulder(b,X,y+4,25,16,s+i,{r,flat:true,moss:0});
    }
  }
  function rod(l,b,x,y,s) {
    const r=l.r, h=111, coil=brass;
    boulder(b,x,y+3,57,38,s,{r,moss:0});
    upright(b,x,y-13,h-8,11,silver,s);
    for(const d of [-1,1]){
      const u=x+d*19;
      chain(b,u,y-14,x+d*7,y-50,10,coil,.83);
      b.noodle(u,y-122,x+d*26,y-105,x,y-79,1,5,coil[3]);
      b.noodle(u,y-122,x+d*22,y-105,x,y-79,.7,1,coil[5]);
      b.ellipse(u,y-122,3,3,silver[4]);b.rect(u,y-123,2,2,ice);
    }
    for(let i=0;i<7;i++){
      const Y=y-86+i*6;
      b.line(x-9,Y,x+9,Y+3,coil[2],4); b.line(x-8,Y-1,x+9,Y+2,coil[5]);
    }
    b.poly([x-7,y-h,x,y-h-25,x+7,y-h,x,y-h+9],silver[4]);b.path([x,y-h-22,x+6,y-h,x,y-h+8],ice);
    for(let i=0;i<4;i++)runeStroke(b,x,y-19-i*8,i,3,r[6]);
    halo(b,x,y-123,26,32,l.stone,.34);light(l,x,y-123,42,'#9cceff',.72,'charge');
  }

  /* ---------- Память Чертога ----------
     Узнаваемый престол из пролога. Серебро и медь припорошены пеплом,
     ткань ещё висит на одном плече и на уцелевших балках. */
  function seat(l,b,x,y,s) {
    const r=l.r, p=new Buf(191,160);
    for(const d of [-1,1]){
      const u=x+d*73;
      hallColumn(b,u,y+8,23,206,s+d,{dim:.8,rim:.32,bands:[[12,9],[73,8],[128,11],[169,8]]});
      beamWolf(b,u,y-151,d,1,.6);
      hallCloth(b,u,y-139,29,d>0?77:43,2,1.3);
      if(d<0)lantern(l,b,u,y-57,49,'#d58b4b');
      else chain(b,u-10,y-94,u+8,y-57,17,silver,.8);
    }
    kingSeat(p,95,156);
    b.blit(p,x-95,y-155,false,(c,i,j)=>{
      const dust=!p.get(i,j-1) && hash2(i,j,s)>.29;
      return dust?mix(c,l.sky[6],.44):mix(c,l.r[2],.37);
    });
    const R=rng(s);
    for(let i=0;i<28;i++) {
      const u=x+R.int(-78,78), v=abs(u-x);
      b.rect(u,y-(v<26?22:v<51?18:v<70?12:6),R.int(1,5),1,r[R.int(4,6)]);
    }
    light(l,x,y-98,105,'#dcc391',.41);
  }
  function chandelier(l,b,x,y,s) {
    const R=rng(s), r=tint(brass,l.r[1],.34), drop=R.int(78,123), v=y-drop;
    chain(b,x,0,x,v-45,0,silver,.99);
    for(const d of [-1,1]) chain(b,x,v-45,x+d*44,v,4,silver,.82);
    b.noodle(x-47,v,x,v-19,x+47,v,3,3,r[2]);
    for(let i=0;i<9;i++){
      const u=x-40+i*10,h=R.int(5,13), Y=v+round(10*(1-((u-x)/47)**2));
      b.rect(u-1,Y-h-2,3,h+2,bone[3]);b.rect(u,Y-h-2,1,h+1,bone[5]);
      b.rect(u-3,Y-3,7,3,r[3]);b.rect(u-2,Y-3,5,1,r[5]);
      if(R()<.51) {
        b.ellipse(u,Y-h-5,1.6,3,ember[5]);b.set(u,Y-h-4,pearl);
        halo(b,u,Y-h-6,17,20,ember[4],.53);
        light(l,u,Y-h-5,38,'#fbb658',.53,'wick');
      }
    }
    b.noodle(x-47,v,x,v+22,x+47,v,3.8,3.8,r[2]);
    b.noodle(x-47,v-3,x,v+19,x+47,v-3,.9,.9,r[5]);
    for(const d of [-1,1]){
      beamWolf(b,x+45*d,v,d,.48,.92);
      chain(b,x+d*33,v+7,x,v+14,11,r,.66);
    }
    b.ellipse(x,v+12,5,5,r[4]);b.ellipse(x,v+12,3,3,r[1]);b.rect(x-1,v+10,2,2,r[6]);
  }
  function shields(l,b,x,y,s) {
    for(let j=0;j<2;j++) {
      const a=x-59+(1-j)*14;
      lintel(b,x,y-17-33*j,132,7,cedar);
      for(let i=0;i<4-j;i++) {
        const X=a+i*30+(j?13:0), Y=y-22-j*28;
        beam(b,X-12,y,X+7,Y-24,3,cedar);
        b.poly([X+4,Y-21,X+10,Y-36,X+10,Y-22],silver[4]);
        hallShield(b,X,Y,15,(s+i*3+j)%15,.62);
        if((i+j)%3===1)b.path([X-10,Y-9,X-4,Y-5,X-7,Y,X-3,Y+6],silver[0]);
      }
    }
    if(l.id==='bone')pile(l,b,x-53,y,s,true);
  }

  /* ---------- За околицей ---------- */
  // Бортовая доска от конька до клюва. При повороте профиля
  // подрезаем кровлю за горлом птицы и оставляем светлый просвет.
  // Видимый торец матицы с затёсами по углам и стальным нагелем.
  function endGrain(b,u,v,r=cedar,k=5){
    for(let i=-k;i<=k;i++){
      const n=k-max(0,abs(i)-k+2);
      b.rect(u-n,v+i,2*n+1,1,r[0]);
      if(abs(i)<k)b.rect(u-n+1,v+i,2*n-1,1,r[i===1-k?5:i>0?2:3]);
    }
    b.ellipse(u,v,k-2,k-2,r[1]);b.ellipse(u,v,k-3,k-3,r[4]);
    b.rect(u-1,v-1,3,3,silver[1]);b.set(u,v-1,brass[5]);
  }
  function sillCap(b,u,v,r=cedar){
    for(const [k,z] of [[11,0],[8,4],[6,7]]){
      b.rect(u-k,v+z,2*k+1,5,r[0]);
      b.rect(u-k+1,v+z,2*k-1,3,r[3]);b.rect(u-k,v+z,2*k+1,1,r[z?4:5]);
    }
    endGrain(b,u,v-2,r);
  }
  // Щит на коньке корчмы. Крыло и надбровье вырезаны светлее тени.
  function innCrest(b,x,y){
    b.ellipse(x,y,16,16,cedar[0]);b.ellipse(x,y,15,15,brass[3]);
    b.ellipse(x,y-1,15,14,brass[5]);b.ellipse(x,y,14,14,cedar[0]);
    b.ellipse(x,y,13,13,(u,v)=>tone(red,3.8+(u-x)/13-(v-y)/17-((u-x+15)%5===0?.8:0)));
    for(let j=0;j<8;j++){
      const a=j*PI/4,u=x+round(14*cos(a)),v=y+round(14*sin(a));
      b.set(u,v,brass[7]);b.set(u,v+1,brass[2]);
    }
    const p=(...l)=>l.map((n,i)=>n+(i%2?y:x));
    b.poly(p(-10,6,-5,2,-9,-6,-2,-2,2,-7,7,-6,10,-3,6,-3,4,3,1,6,-4,4,-9,8),ink);
    b.poly(p(-7,-3,1,0,3,-5,6,-5,8,-4,5,-4,3,2,-1,4,-4,3),brass[4]);
    b.path(p(-6,-3,1,0,3,-5,6,-5,8,-4),brass[6]);
    b.line(x-6,y+5,x-1,y+1,brass[5]);b.set(x+4,y-4,ink);
  }

  function innVerge(b,x,y,d){
    const r=cedar;
    const at=a=>a.map((n,i)=>i%2?y+n:x+d*n);
    // Врубка под свесом: нижняя плоскость лежит на венце сруба.
    b.poly(at([59,-10,80,-10,88,-7,84,0,59,0]),r[1]);
    b.poly(at([64,-7,85,-6,82,-1,64,-1]),r[3]);
    const cut=(a,c)=>b.poly(at(a),c);
    const edge=(a,c,w=1)=>b.path(at(a),c,w);
    const peg=(u,v,c)=>b.set(x+d*u,y+v,c);
    cut([0,-68,59,-16,72,-12,80,-13,84,-19,89,-25,97,-27,102,-25,104,-21,
      110,-18,111,-14,111,-12,107,-15,101,-15,98,-16,95,-16,91,-10,
      85,-4,77,-2,64,-4,55,-7,0,-58],r[0]);
    cut([0,-67,58,-15,72,-11,80,-12,85,-19,90,-24,97,-26,101,-24,103,-21,
      99,-18,94,-17,90,-11,84,-5,76,-4,57,-9,0,-60],r[2]);
    cut([0,-67,58,-15,72,-11,81,-12,86,-19,90,-23,97,-25,101,-23,102,-20,
      95,-19,87,-11,80,-7,72,-6,57,-10,0,-62],r[4]);
    edge([0,-67,58,-15,72,-11,81,-12,86,-19,90,-23,97,-25,101,-23],r[6]);
    edge([0,-66,58,-14,72,-10,81,-11],r[5]);
    edge([56,-9,65,-6,77,-5,85,-7,92,-14],r[3]);
    // Два среза шеи переходят в линию скулы. На клюве только один блик.
    edge([76,-8,83,-10,90,-17,93,-20],r[5]);
    edge([86,-11,91,-14,94,-19,98,-20],r[1]);
    cut([101,-21,109,-18,110,-15,107,-16,101,-17,99,-19],r[2]);
    edge([101,-21,108,-18,109,-17],r[5]);
    edge([101,-18,108,-17,110,-15],r[1]);
    b.rect(x+d*97-2,y-22,4,4,r[1]);peg(97,-21,brass[6]);peg(96,-20,brass[4]);
    edge([93,-23,97,-23,100,-22],r[6]);
    // Хомут лежит поперёк нижнего стыка, заклёпка в середине стальной ленты.
    cut([68,-14,73,-13,72,-2,66,-3],r[0]);
    edge([69,-13,68,-4],silver[2],2);
    edge([70,-13,69,-5],silver[4]);edge([69,-13,72,-12],silver[5]);
    peg(69,-9,brass[6]);peg(69,-8,brass[3]);
  }

  function tavern(l,b,x,y,s) {
    const r=cedar, glow='#ec9c4c', w=86, Y=y-72;
    ashlar(b,x-62,x-39,y-44,()=>y-147,s,{r:l.r,row:8,w:14});
    lintel(b,x-51,y-144,31,6,l.r);
    b.rect(x-62,y-151,23,2,l.r[1]);b.rect(x-59,y-151,17,1,l.r[0]);
    b.rect(x-57,y-150,13,1,mix(l.r[1],ember[3],.38));
    l.live.push({x:x-51,y:y-WORLD_UP-152,kind:'innFlue',r:52});
    for(let j=0;j<10;j++){
      const z=y-j*7;
      b.rect(x-w,z-7,w*2,7,(u,v)=>tone(r,3.2+(vnoise(u/14,v/3,s)-.5)*1.5-(v>=z-2?1.6:0)+(v<=z-6 ? .74:0)));
      for(const d of [-1,1]){
        b.ellipse(x+d*(w-5),z-4,4,4,r[1]);b.ellipse(x+d*(w-5),z-5,3,3,r[4]);
      }
    }
    for(const d of [-1,1]){
      const u=x+d*51, v=y-46;
      b.rect(u-16,v-14,32,31,r[1]);b.rect(u-13,v-1,26,2,r[2]);
      for(const [dx,width] of INN_PANES)for(const z of [v-11,v+1]){
        b.rect(u+dx,z,width,10,(a,j)=>tone(ember,3.4+(j-z)*.12+(vnoise(a/3,j/4,s)-.5)*1.4));
      }
      lintel(b,u,v+16,37,5,r);lintel(b,u,v-11,35,3,r);
      l.live.push({x:u,y:v-WORLD_UP,kind:'innWindow',r:69,side:d});
    }
    for(let i=-86;i<=86;i++){
      const f=abs(i)/96, h=min(round((1-f)**.88*57+6+13*f**8),round(25-(abs(i)-72)*1.35));
      for(let j=0;j<h;j++) {
        const v=Y-j;
        const seam=j%5===0, joint=(i+103+(floor(j/5)%2)*4)%9;
        b.set(x+i,v,tone(r,2.52+(vnoise(i/7,j/5,s)-.5)*1.3+(joint===0||seam?-.81:0)+(j%5===2 ? .8:0)+(i>24 ? .5:0)));
      }
    }
    for(const d of [-1,1]){
      innVerge(b,x,Y,d);
      beam(b,x+d*39,Y,x,Y-47,5,r);
    }
    // Сруб держит фронтон на крайних венцах. У дверей отдельно
    // видна глубокая тень под скатом крыльца и его две опоры.
    for(const d of [-1,1]){
      const u=x+d*74;
      upright(b,u,y+1,71,7,r,s+d);
      for(const z of [y-53,y-22]){
        b.rect(u-4,z-2,9,5,silver[0]);b.rect(u-4,z-1,9,2,silver[2]);b.set(u,z-1,brass[5]);
      }
      beam(b,u,y-48,x+d*84,y-69,5,r);
      endGrain(b,u,y-48,r,4);
      b.rect(u-5,y-10,11,11,r[1]);b.rect(u-5,y-10,11,1,r[5]);
      b.rect(u-3,y-9,7,5,r[3]);
      const pane=x+d*51;
      for(const i of [-1,1]){
        const col=pane+16*i;
        b.rect(col-2,y-58,4,26,r[1]);b.rect(col-1,y-58,2,26,r[4]);
        b.rect(col-3,y-32,6,6,r[0]);b.rect(col-2,y-32,4,4,r[3]);
        b.set(col,y-31,brass[4]);
      }
    }
    b.rect(x-35,Y-5,71,7,r[0]);
    for(const d of [-1,1]){
      b.path([x+d*37,Y,x+d*17,Y-25,x,Y-46],r[0],8);
      b.path([x+d*37,Y,x+d*17,Y-25,x,Y-46],r[4],5);
      b.line(x+d*40,Y,x,Y-48,r[6]);
      b.line(x+d*30,Y-3,x+d*14,Y-22,r[2],2);
    }
    innCrest(b,x,Y-19);
    lintel(b,x,Y+6,186,7,r);
    b.rect(x-89,Y+5,179,3,r[0]);b.rect(x-88,Y+5,177,1,r[3]);
    for(const d of [-1,1]){
      sillCap(b,x+d*74,Y+4,r);
      endGrain(b,x+d*37,Y+2,r,4);
    }
    for(let i=-2;i<=2;i++)upright(b,x+i*7,y,59,7,i%2?tint(r,ink,.25):r,s+i);
    for(const d of [-1,1])upright(b,x+d*20,y+4,65,8,r,s);
    lintel(b,x,y-59,65,6,r);
    for(const d of [-1,1]){
      endGrain(b,x+19*d,y-63,r,4);
      for(const j of [16,49]){
        const a=x+d*18;
        b.rect(a-(d>0?12:2),y-j,15,3,silver[1]);
        b.rect(a-(d>0?12:2),y-j,15,1,silver[3]);
        b.set(a-9*d,y-j,brass[5]);
      }
    }
    // У двери места меньше, чем в воротах. Дужки крепятся к выступам
    // притолоки, под ними целиком видны оба колпака и рамы.
    for(const d of [-1,1]){
      const u=x+d*26,v=y-52;
      halo(b,u,v,28,30,hex(glow),.27);light(l,u,v,44,glow,.94);
      b.rect(u-2,v-12,5,5,silver[0]);b.rect(u-1,v-12,3,4,silver[3]);
      b.set(u,v-11,brass[6]);b.rect(u-1,v-8,3,3,brass[2]);b.set(u,v-7,brass[5]);
      b.rect(u-5,v-4,11,11,silver[0]);b.rect(u-4,v-4,9,9,ember[3]);
      b.rect(u-3,v-4,7,9,ember[4]);b.rect(u-2,v-3,5,8,ember[5]);
      b.path([u-1,v+4,u,v,u+1,v+4],ember[7],2);b.set(u+1,v-2,ember[7]);
      b.path([u-6,v-4,u,v-7,u+6,v-4],silver[0],3);
      b.line(u-5,v-5,u,v-7,brass[4]);b.line(u+1,v-7,u+5,v-5,brass[2]);
      b.rect(u-6,v-4,13,1,brass[3]);
      b.rect(u-6,v+5,13,3,silver[0]);b.rect(u-5,v+5,11,1,brass[4]);
      b.set(u-4,v+6,brass[5]);b.set(u+4,v+6,brass[5]);
    }
    b.rect(x+10,y-31,3,7,brass[4]);b.ellipse(x+10,y-25,3,2,brass[3]);
    // Треугольная консоль держит вывеску за пределами окна.
    beam(b,x+75,y-34,x+95,y-66,5,r);lintel(b,x+96,y-65,49,6,r);
    for(const [u,z] of [[75,34],[95,68]])endGrain(b,x+u,y-z,r,4);
    for(const u of [93,109]){
      b.rect(x+u-2,y-71,5,7,silver[1]);b.rect(x+u-1,y-70,3,5,silver[3]);
      b.set(x+u,y-69,brass[6]);
    }
    const sign=new Buf(33,33);
    sign.ellipse(16,16,15,15,r[0]);sign.ellipse(16,16,14,14,brass[3]);sign.ellipse(16,16,13,13,r[2]);
    stein(sign,15,22,11,s);
    for(const i of [8,24]){sign.rect(i-1,4,3,2,brass[1]);sign.set(i,4,brass[5]);}
    l.live.push({x:x+101,y:y-WORLD_UP-65,kind:'innSign',r:24,cv:sign.canvas()});

  }


  function campaignTent(l,b,x,low){
    const t=centerY(l,x-40)+1;
    if(low){
      // Расшитый торец под дозорной площадкой. У полога свои
      // подпорки и растяжки, он стоит и после обвала досок.
      const cloth=tint(HIDE,l.r[3],.24),left=x-51,right=x+27;
      for(const d of [-1,1]){
        const u=x-12+22*d,end=u+29*d,z=centerY(l,end);
        b.line(u,t-39,end,z,cedar[0],2);b.line(u,t-40,end,z-2,bone[3]);
        b.rect(end-2,z-9,5,12,cedar[1]);b.rect(end-1,z-8,3,7,cedar[3]);b.rect(end-2,z-8,5,2,bone[3]);
      }
      b.poly([left,t+4,x-33,t-39,x+11,t-39,right,t+4],cedar[0]);
      for(let j=0;j<=42;j++){
        const w=round(j*.4),u=x-33-w;
        b.rect(u,t-39+j,44+w*2,1,(i,y)=>tone(cloth,2.4+sin((i+w)*.42)*.5+(vnoise(i/6,y/12,29)-.5)));
      }
      b.poly([x-6,t+3,x+11,t-35,right-1,t+3],ink);
      b.poly([x+11,t-35,x+22,t,x+14,t-9],cloth[4]);
      for(const j of [7,11,30])b.line(x-33+j,t-38,x-49+j,t,cloth[j===11?1:4],2);
      beam(b,x-18,t,x+10,t-39,4,cedar);
      beam(b,x+10,t-39,x+30,t,4,cedar);
      for(const [a,d] of [[x-33,-1],[x+10,1]]){
        upright(b,a,t+1,46,5,cedar,a);
        endGrain(b,a,t-40,cedar,4);
        for(let i=0;i<2;i++)b.line(a-3,t-35+i*2,a+3,t-36+i*2,bone[4]);
      }
      b.line(x-35,t-39,x+13,t-39,cedar[0],4);
      b.line(x-35,t-40,x+13,t-40,cedar[5]);
      for(const u of [x-46,x-26,x-10,x+26])boulderOf(b,u,centerY(l,u)+1,9,5,u,{moss:0});
      return;
    }
    hideTent(b,x-40,t);
    // Передняя дуга и задняя развилка несут один конёк.
    beam(b,x-17,t-46,x+21,t-49,4,cedar);
    for(const [u,z] of [[x-17,t-46],[x+21,t-49]]){
      b.rect(u-4,z-3,9,7,cedar[0]);b.rect(u-3,z-3,7,6,cedar[3]);
      for(const i of [-2,0,2])b.line(u-4,z+i,u+3,z+i-1,bone[i===0?5:3]);
    }
    for(const d of [1,-1]){
      const a=x+21+21*d,z=centerY(l,a)+1;
      beam(b,x+21,t-46,a,z,3,cedar);
      b.line(x+21,t-45,a,z-2,bone[4]);
      b.rect(a-2,z-6,5,7,cedar[1]);b.rect(a-2,z-6,5,2,brass[3]);
    }
    // Передняя стенка натянута на вилку входа, швы повторяют
    // наклон ткани. Светлая сторона оттяжки оканчивается на колышке.
    const cloth=x===4277?red:tint(silver,hex('#29434c'),.48);
    for(let i=-16;i<=21;i++){
      const u=x+i,top=t-45-round(3*(i+16)/37);
      for(let j=0;j<39;j++){
        const edge=round(.431*j);
        const shade=2+(i<1?0:1)+(i%9===1?-1:0);
        const tone=j<2?4:j>34?1:shade;
        b.set(u-edge,top+j,cloth[tone]);
        if(i%9===0&&j%6<3)b.set(u-edge,top+j,cloth[4]);
      }
    }
    for(const d of [-1,1]){
      const u=x+21+21*d,z=centerY(l,u)+1;
      b.line(x+21,t-46,u,z-3,cedar[0],4);
      b.line(x+21,t-47,u,z-4,cedar[5]);
      b.rect(u-2,z-9,5,10,cedar[1]);b.rect(u-1,z-8,3,6,cedar[4]);
      b.rect(u-3,z-8,7,2,bone[3]);
    }
    const pin=x+21;
    b.ellipse(pin,t-49,6,6,cedar[0]);b.ellipse(pin,t-49,4,4,brass[3]);
    b.ellipse(pin,t-49,2,2,cedar[1]);b.set(pin,t-50,bone[5]);
    for(const dx of [-17,21]){
      const u=x+dx,z=t-(dx===21?49:46);
      b.line(u,z-1,u,z-14,cedar[1],3);b.line(u+1,z-1,u+1,z-14,cedar[5]);
      b.rect(u-2,z-15,5,4,brass[2]);b.rect(u-1,z-15,3,1,brass[5]);
    }
    b.path([x-9,t-25,x+1,t-33,x+6,t-25,x-5,t-17,x-9,t-25],bone[4],2);
    b.line(x-4,t-25,x+2,t-25,bone[3],2);
    const mark=x===4277?red:silver;
    b.line(x-12,t-42,x-26,t-10,mark[1],5);
    b.line(x-12,t-42,x-26,t-10,mark[4],3);
    b.line(x-7,t-42,x-21,t-10,mark[4]);
    b.path([x-27,t-10,x-26,t-6,x-20,t-10],mark[3],2);
  }

  function palisade(b,x,y,s,hung){
    const R=rng(s);
    for(let i=0;i<8;i++){
      const X=x+(i-3.5)*12, H=R.int(44,79), Y=y-H, d=R.int(-11,11);
      beam(b,X,y+4,X+d,Y,10,cedar);
      b.poly([X+d-5,Y,X+d+1,Y-12,X+d+5,Y],cedar[4]);
      b.path([X+d+1,Y-12,X+d+6,Y,X+d+4,Y+5],cedar[6]);
      b.line(X+d-4,Y+6,X+d+4,Y+6,cedar[2],2);
    }
    const bar=y-(hung?36:31);
    beam(b,x-57,bar,x+54,bar-2,7,cedar);
    if(hung){
      // Щиты над мешками и обломком Рассвета, на кожаных петлях.
      for(const [i,dx] of hung.entries()){
        const u=x+dx,v=y-48;
        upright(b,u,bar,20,7,cedar,s+i);
        bind(b,u-4,v-8,8);
        b.path([u-6,v,u-2,v-6,u+2,v-6,u+6,v],cedar[1],3);
        b.path([u-6,v,u-2,v-6,u+2,v-6,u+6,v],cedar[5]);
        b.set(u,v-6,silver[5]);
        hallShield(b,u,v+9,13,(s+i+2)%14,.49);
      }
      return;
    }
    for(let i=0;i<4;i++){
      const X=x-38+i*25,Y=y-R.int(13,20);
      hallShield(b,X,Y,15,(s+i)%14,.49);
      if(i%2===0) {
        b.line(X+3,Y-6,X+19,Y-27,cedar[5]);
        b.line(X+14,Y-22,X+20,Y-28,bone[3],2);
        b.line(X+15,Y-21,X+17,Y-26,red[3]);
      }
    }
  }

  function prayer(l,b,x,y,s,raft=false){
    const R=rng(s),p=l.id==='pass',h=p?69:raft?55:111;
    for(const d of [-1,1]){
      const X=x+d*49, base=centerY(l,X);
      upright(b,X,base+8,h+9,p?6:9,cedar,s+d);
      if(p) b.ellipse(X,base-h-2,5,3,l.r[7]);
      if(d<0&&!p)lantern(l,b,X,base-h+15,41,raft?'#f69d43':l.lit);
    }
    const a=centerY(l,x-49)-h+6, z=centerY(l,x+49)-h+6;
    b.noodle(x-49,a,x,max(a,z)+48,x+49,z,1.4,1.4,cedar[3]);
    b.noodle(x-49,a-1,x,max(a,z)+46,x+49,z-1,.61,.61,cedar[5]);
    for(let i=0;i<8;i++) {
      const t=(i+1)/9, u=x-49+98*t, v=a*(1-t)**2+z*t*t+(max(a,z)+48)*2*t*(1-t);
      if(p) {
        l.live.push({x:round(u),y:round(v)-WORLD_UP,kind:'cloth',n:1,color:[red,brass,bone][i%3],span:R.int(15,35)});
        b.rect(u,v,2,6,bone[4]);
      } else if(raft) {
        const h0=R.int(13,22);
        b.line(u,v,u+1,v+11,cedar[4]);
        b.poly([u-4,v+h0,u+2,v+6,u+4,v+h0+2,u+1,v+h0+7],tint(silver,l.r[2],.32)[R.int(3,5)]);
        b.set(u+1,v+h0+2,ink);b.line(u-2,v+h0+1,u+1,v+h0-4,silver[4]);
      } else {
        const h0=R.int(8,29);
        b.line(u,v,u+3,v+h0,cedar[5]);
        if(i%3===0) skull(b,u+3,v+h0);
        else {
          b.rect(u,v+h0,6,9,cedar[3]); runeStroke(b,u+3,v+h0+5,i%6,3,bone[4]);
        }
      }
    }
  }
  function funeralFire(l,b,x,y,s){
    const R=rng(s);
    for(let i=0;i<5;i++){
      const q=R.int(-9,9);
      beam(b,x-32+q,y-R.int(0,8),x+27+q,y-R.int(1,11),7,cedar);
    }
    for(let i=0;i<23;i++){
      const a=R.int(-25,26),u=x+a,v=y-9-R.int(0,6);
      b.ellipse(u,v,3,2,ember[R.int(1,4)]);
    }
    light(l,x,y-15,84,'#ed933e',.86,'coal');
    l.live.push({x,y:y-14-WORLD_UP,kind:'smoke',r:65});
  }

  /* Ветер пригибает верхушки в одну сторону: по силуэту издали видно
     направление сквозняка между облачными островами. */
  function skyPine(l,b,x,y,s) {
    const R=rng(s), r=tint(cedar,l.r[1],.19), leaves=colours('0b1413 132823 213f31 30513c 496943 70804e 96a959 c8c87b');
    const d=x%3===0?-1:1, z=R.range(.86,1.13);
    const p=a=>a.map((v,i)=>i&1?y+v*z:x+d*v*z);
    const wood=(a,u,v)=>{
      b.noodle(...p(a),u,v,r[0]);
      const chain=a.map((t,i)=>t+(i&1?-1:1));
      b.noodle(...p(chain),u*.73,v*.78,r[2]);
      b.noodle(...p(a.map((t,i)=>t+(i&1?-2:2))),u*.15,v*.35,r[4]);
    };
    wood([0,5,-21,-44,3,-73],9,4);
    wood([3,-72,17,-96,41,-96],5,1.6);
    wood([-7,-50,-5,-79,-32,-86],4,1.8);
    wood([-8,-32,7,-53,47,-50],4,1.5);
    wood([12,-82,35,-66,66,-81],4,1.8);
    wood([-6,-36,-18,-58,-41,-49],3,1.4);
    for(let i=0;i<7;i++){
      const q=R.int(-30,30);
      wood([0,-15,q*.44,-1,q,2],3.1,.71);
    }
    for(const [a,q,w] of [[-32,-88,23],[41,-99,36],[58,-80,24],[-40,-52,17],[43,-54,21],[14,-66,15],[0,-79,13]]){
      const [u,v]=p([a,q]);
      for(let j=0;j<w*1.6;j++){
        const f=R.range(-1,1), px=u+f*w, py=v-R.range(2,12)*falloff(f)+R.range(-4,4);
        const k=3.12+R.range(-1,1)-(py-v)*.18;
        b.ellipse(px,py,R.int(4,10),R.range(2,4.7),tone(leaves,k-1));
        for(let i=0;i<10;i++){
          const dx=R.int(-6,6), dy=R.int(-5,1);
          b.line(px+dx,py+dy,px+dx+d*R.int(1,5),py+dy-R.int(0,3),tone(leaves,k+R.range(-1.3,1)));
        }
      }
      ivy(b,u,v+3,R.int(9,24),s+a,leaves);
    }
    const [u,v]=p([24,-48]);
    b.line(u,v,u,v+17,cedar[4]);
    lantern(l,b,u,v+21,39,'#ffd475');
  }

  function slopePine(l,b,x,y,s){
    const R=rng(s), h=R.int(94,172);
    if(l.id==='isles'&&x>1550)twilightPine(l,b,x,y,s);
    else if(l.id==='isles') skyPine(l,b,x,y,s);
    else if(l.id==='pass') {
      spruce(b,x-29,y+2,round(h*.56),s+1,tint(l.r,l.r[1],.31));spruce(b,x,y,h,s,l.r);
      b.ellipse(x,y-2,14,4,l.r[5]); b.ellipse(x-2,y-5,9,3,l.r[7]);
    } else {
      const r=tint(l.r,l.sky[1],.21);
      scots(b,x,y,h+56,s,{r,bark:tint(cedar,l.r[0],.36)});
      fir(b,x-19,y,round(h*.42),s+2,{r,bark:r,wide:.17});
    }
  }

  function drift(l,b,s) {
    const R=rng(s),r=l.r;
    for(let x=R.int(2,44);x<l.w;x+=R.int(10,55)){
      if(!noPits(l,x,8))continue;
      const y=centerY(l,x)+2, id=l.id, n=R(), k=x+s;
      if(id==='web') {
        if(n<.37)fungi(l,b,x,y,k,true);
        else if(n<.48)b.noodle(x,y-127,x+R.int(-39,21),y-23,x+R.int(-19,18),y,.41,1.3,r[3]);
      }else if(id==='bone'&&n<.45) {
        skull(b,x,y-6);
        for(let i=0;i<4;i++) b.line(x+R.int(-15,0),y-R.int(0,6),x+R.int(0,16),y-R.int(2,8),bone[R.int(2,4)],2);
      }else if(id==='mine2'&&n<.28) gemFan(b,x,y,R.int(8,22),k,R()<.37?crystalB:crystalA);
      else if(id==='ford'||id==='inn'&&x>=5440) {
        // Скамью, костёр и придорожные находки не пронзают древки.
        if(id==='inn'&&(l.sites.some(q=>abs(q.x-x)<74)||
          LAND.fires.some(q=>abs(q.x-x)<36)||LAND.exits.some(q=>abs(q.x-x)<41)||
          CHESTS.some(q=>abs(q.x-x)<32)||LADDERS.some(q=>abs(q.x-x)<26)||
          PLACES.some(([k,u,o])=>!o?.on&&abs(u-x)<KIND[k].w/2+12)))continue;
        if(n<.54)swordGrave(b,x,y,R.int(-6,7));
        if(n<.24)hallShield(b,x+7,y-4,R.int(9,16),k%13,.57);
        if(n>.6)b.line(x,y,x+R.int(-20,25),y-R.int(17,42),cedar[3],2);
      }else if(id==='harvest'&&n<.38){
        const c=R.pick([hex('#b8442d'),hex('#d2822d'),hex('#d7902d')]);
        for(let i=0;i<3;i++){
          const X=x+R.int(-7,7),Y=y-R.int(4,14);
          b.line(X-2,y,X,Y,HUE.moss[3]);b.ellipse(X,Y,2,1.7,c);b.set(X+1,Y-1,red[5]);b.set(X,Y,r[1]);
        }
      } else if(id==='isles'||id==='wild'||id==='delta'){
        for(let j=0;j<4;j++) {
          const X=x+R.int(-8,8), d=R.int(-9,10), h=R.int(6,id==='delta'?36:18);
          b.noodle(X,y,X+d*.44,y-h*.8,X+d,y-h,1,.41,r[R.int(2,4)]);
          if(id==='delta') b.line(X+d,y-h,X+d+3,y-h-8,cedar[R.int(3,5)],3);
          if(id==='isles'&&R()<.33)b.ellipse(X+d,y-h,1.9,1.8,R.pick([ice,brass[6],pearl]));
        }
      }else if(id==='pass'&&n<.71){
        b.ellipse(x,y-3,R.int(7,22),R.int(3,7),r[4]);
        b.ellipse(x+2,y-6,R.int(6,14),R.int(1,4),r[6]);
      }else if(['ring','throne','prison','twins','burrow'].includes(id)){
        if(n<.20) b.ellipse(x,y-4,R.int(2,8),R.int(2,5),r[2]);
      }else if(n<.52) {
        const w=R.int(9,31),h=R.int(4,15);
        if(id==='inn'&&l.sites.some(q=>abs(q.x-x)<(margins[q.kind]||112)+w/2))continue;
        boulder(b,x,y,w,h,k,{r,moss:0,cracks:0});
      }
    }
  }


  /* Главные вехи имеют свои места на карте. Мелочи только уплотняют
     пустые кадры: новый идол не вырастет рядом с уже стоящим. */
  function landmark(l,b,q) {
    const {x,kind}=q,y=centerY(l,x)+1,s=l.seed+x*19,R=rng(s),p=[l,b,x,y,s];
    switch(kind) {
      case 'mill': windmill(...p); break;
      case 'scarecrow': dummy(...p);break;
      case 'wagon': wagon(b,x-57,y);break;
      case 'hay': fieldHay(b,x,y,s,l.r);break;
      case 'crypt': case 'cell': graveDoor(...p,kind==='cell');break;
      case 'bell':
        if(l.id==='isles'&&x>2000)windBell(...p);else bellFrame(...p);
        break;
      case 'cairn': case 'bones': pile(...p,kind==='bones');break;
      case 'gallows': case 'cage': cage(...p,kind==='gallows');break;
      case 'cocoon': silkworm(...p);break;
      case 'web':
        deadFir(b,x-67,y+2,R.int(136,194),s,{r:l.r,moss:l.r});
        silk(b,x,y-85,93,s,tint(l.r,l.sky[4],.34)); break;
      case 'fungi': fungi(...p);break;
      case 'gear': case 'winch': case 'gears': engine(...p,kind);break;
      case 'anvil':anvil(...p);break;
      case 'kiln':kiln(...p);break;
      case 'gems':{
        const r=x%5===0?crystalB:crystalA;
        gemFan(b,x,y,R.int(59,94),s,r);gemFan(b,x+23,y,31,s+21,r);
        light(l,x,y-41,74,r===crystalA?'#4ed5b5':'#b77adc',.8);break;
      }
      case 'ship': longBoat(b,x,y+1,111,l.id==='barrows'?l.r:cedar,l.id==='barrows'?tint(l.r,bone[3],.24):red,s,true);break;
      case 'stakes':palisade(b,x,y,s);break;
      case 'shields':shields(...p);break;
      case 'swords':
        if(l.id==='inn'){
          for(const offset of [-54,-36,-18,0,15,45,62]){
            const a=x+offset;
            if(CHESTS.some(q=>abs(q.x-a)<25)||PLACES.some(([k,u,o])=>!o?.on&&abs(u-a)<KIND[k].w/2+5))continue;
            swordGrave(b,a,centerY(l,a)+R.int(0,5),R.int(-5,5));
          }
        }else for(let i=0;i<11;i++){
          const a=x+i*11-54;
          swordGrave(b,a,centerY(l,a)+R.int(0,5),R.int(-8,8));
        }
        hallShield(b,x-9,y-7,17,s%12,.51);
        upright(b,x+29,y,96,5,cedar,s);pennant(b,x+28,y-94,26,63,red,7);
        break;
      case 'camp':
        if(l.id==='inn'){
          // На плане отмечена середина полога, колья стоят поодаль за шатром.
          const left=x-54,u=x+104,z=centerY(l,u-48)+3;
          if(LEDGES.some(e=>x>e.x0&&x<e.x1)){
            // У правой оттяжки оставляем место сундуку с настила.
            hallShield(b,x+48,centerY(l,x+48)-13,14,s%14,.49);
          }else palisade(b,u,z,s+8,x===4277?[7,40]:[-6,42]);
          campaignTent(l,b,x,LEDGES.some(e=>x>e.x0&&x<e.x1));
          if(!LADDERS.some(q=>abs(q.x-left)<24))hallShield(b,left,centerY(l,left)-12,15,s%11,.53);
          break;
        }
        hideTent(b,x,y);hallShield(b,x-22,y-13,15,s%11,.53);palisade(b,x+76,y+2,s+8);
        break;
      case 'fire':funeralFire(...p);break;
      case 'cauldron':
        cauldron(b,x,y,1.08,s);
        b.ellipse(x,y-68,32,2.4,HUE.moss[3]);
        for(let i=0;i<11;i++)b.ellipse(x+R.int(-30,30),y-R.int(67,70),R.int(1,3),R.int(1,2),R.pick([HUE.moss[4],brass[5],red[4]]));
        l.live.push({x,y:y-68-WORLD_UP,kind:'steam',r:59});
        light(l,x,y-9,48,'#ec923e',.77,'wick'); break;
      case 'pantry':larder(...p);break;
      case 'jug':greatJug(...p);break;
      case 'meat':
        chain(b,x,0,x,y-109,0,silver,.84);haunch(b,x,y-109,82,s,red);break;
      case 'pine':slopePine(...p);break;
      case 'dead':deadFir(b,x,y,R.int(112,193),s,{r:l.r,moss:l.r});break;
      case 'wolf':wolf(...p);break;
      case 'ribbons':case 'ropes':case 'pier':case 'bridge':prayer(...p,kind==='pier');break;
      case 'statue':sentinel(...p);break;
      case 'shrine':case 'altar':altar(...p);break;
      case 'rod':rod(...p);break;
      case 'rib':ribs(...p);break;
      case 'dragon':cranium(...p);break;
      case 'chandelier':chandelier(...p);break;
      case 'throne':seat(...p);break;
      case 'bench':
        hallTable(b,x,y,129,s);
        hallWreck(b,x-37,y,64,12,s+3,{hot:.05});
        hallShield(b,x+52,y-16,16,s%12,.75);break;
      case 'gate':fortressGate(...p);break;
      case 'inn':tavern(...p);break;
      case 'hut':
        if(l.id==='delta'&&x>1420)fishSmoke(...p);
        else {lodge(b,x,y,s);lantern(l,b,x-24,y-31,49,'#efa34b');}
        break;
      case 'ferry':
        if(l.id==='delta'){skiff(...p,x>2500);break;}
        ferryArt(b,x,y-2);upright(b,x+27,y,39,6,cedar,s);
        lantern(l,b,x+27,y-42,46,'#ffb34e');break;
      case 'hall':
        hallColumn(b,x-37,y,21,114,s,{dim:.64});
        hallColumn(b,x+36,y,21,137,s+1,{dim:.64});
        beam(b,x-50,y-105,x+48,y-126,12);
        hallCloth(b,x-16,y-110,34,72,2,.73);
        hallWreck(b,x,y,143,39,s,{hot:.14});break;
      case 'ruins':hallWreck(b,x,y,149,47,s,{hot:.13});light(l,x+7,y-14,55,'#de5829',.53,'wick');break;
      case 'lamp':
        upright(b,x,y,62,7,cedar,s);beam(b,x-9,y-55,x+19,y-61,4);
        b.line(x+14,y-58,x+14,y-48,brass[2]);lantern(l,b,x+14,y-43,56);break;
      case 'way':marker(...p);break;
    }
  }

  const margins={altar:38,shrine:38,gate:74,ship:63,kiln:51,inn:91,pantry:57,hut:52,pier:51,statue:33,rod:12,
    bell:36,crypt:45,bridge:51,ropes:51,ribbons:51,gear:26,gears:26,rib:44,dragon:46,throne:77,web:57,anvil:24,
    pine:9,ferry:44,cage:33,cauldron:50,cell:43,hay:27,wagon:48,cairn:15,way:7,dead:9,lamp:14};
  function position(l,q) {
    const r=margins[q.kind]||25;
    for(let i=0;i<110;i++)for(const d of [1,-1]) {
      const x=round(q.x)+i*d;
      if(x<r||x>=l.w-r||!noPits(l,x,r)) continue;
      if(['bell','cell','shrine'].includes(q.kind)&&LADDERS.some(e=>abs(e.x-x)<37))continue;
      return {...q,x};
    }
    return null;
  }

  function scenery(l,b) {
    if(l.id==='pass'){
      passBack(l,b);
      altar(l,b,5220,centerY(l,5220)+1,13);
      passRoof(b,5220,centerY(l,5220)+1);
      return;
    }
    depths(l,b);
    const R=rng(l.seed+710), claims=LAND.scenery||[], id=l.id;
    for(const q of claims){
      const site=position(l,q);
      if(site)l.sites.push(site);
    }
    if(!claims.length) {
      let i=0;
      for(let x=247;x<l.w-83;x+=R.int(240,360)){
        const q=position(l,{x,kind:l.defaults[i++%l.defaults.length]});
        if(q)l.sites.push(q);
      }
    }
    if(id==='harvest')ryeRelief(l,b);
    if(id==='delta')bogSlope(l,b);
    const fills={
      harvest:[],barrows:[],web:['fungi','dead'], wild:['pine','dead'],
      prison:['lamp','gallows'],bone:['bones','lamp'],mine2:['winch','lamp'],delta:['lamp','dead'],holm2:['ruins','lamp'],
      inn:[],burrow:['meat','lamp'],storm:['cairn'],forge:['gears'],pass:['ribbons','pine'],
      throne:['chandelier'],isles:['way']
    }[id]||[];
    if(fills.length){
      const keep=(LAND.fires||[]).map(q=>q.x);
      for(let x=R.int(96,201);x<l.w-112;x+=R.int(124,267)){
        const q=position(l,{x,kind:R.pick(fills)});
        if(!q||l.sites.some(v=>abs(v.x-q.x)<(margins[v.kind]||46)+(v.kind===q.kind?329:137))||keep.some(z=>abs(z-q.x)<60)) continue;
        if(LAND.things?.PASS && q.x>LAND.things.ARENA.x0-146)continue;
        if(abs(centerY(l,q.x-42)-centerY(l,q.x+42))>16)continue;
        l.sites.push(q);
      }
    }
    for(const site of l.sites)landmark(l,b,site);
    dressing(l,b,l.seed+72);
    drift(l,b,l.seed+98);
    if(id==='ring')arenaFlame(l,b);
    if(id==='twins')l.sheets.disc=[luminary(false),luminary(true)];
  }


  /* ---------- Движение поверх дальних планов ---------- */
  function luminary(isMoon) {
    const b=new Buf(146,146), x=73, y=73, R=rng(206);
    const main=isMoon?hex('#afd8ff'):hex('#ffb344'), r=isMoon?24:21;
    moon(b,x,y,r,main);
    if(isMoon){
      const rock=hex('#555686');
      for(let j=0;j<17;j++){
        const a=R()*TAU,d=R.range(.21,.85)*r,X=x+cos(a)*d,Y=y+sin(a)*d;
        b.ellipse(X,Y,R.range(1,4),R.range(1,3),mix(main,rock,.13));
      }
      for(let i=-r;i<=r;i++) for(let j=-r;j<=r;j++) {
        const d=Math.hypot(i-9,j+1);
        if(d>22||Math.hypot(i,j)>r) continue;
        const c=b.get(x+i,y+j);
        b.set(x+i,y+j,mix(c,rock,d>20 ? .63:.89));
      }
    } else for(let j=0;j<24;j++) {
      const t=TAU*j/24, len=r+(j%3===0?16:j%2===0?9:6);
      b.line(x+cos(t)*(r+2),y+sin(t)*(r+2),x+cos(t)*len,y+sin(t)*len,(main&0xffffff)|(167<<24),j%3===0?2:1);
    }
    const ink=(main&0xffffff)|(114<<24);
    for(let i=0;i<240;i++){
      const a=i/240*TAU;
      if(i%20!==0)point(b,x+cos(a)*33,y+sin(a)*33,ink);
      if(i%20===10) runeStroke(b,x+cos(a)*41,y+sin(a)*41,i/20|0,3,ink);
    }
    return b.canvas();
  }

  function twinSky(l,ex,w,gy) {
    const t=G.t, moonLeft=typeof sagaMoonLeft==='function' && sagaMoonLeft();
    if(l.lunar!==moonLeft){
      l.change=l.lunar===undefined||G.calm?t-1:t;
      l.lunar=moonLeft;
    }
    const drift=smooth((t-l.change)/.72);
    const axis=LAND.axis??(ARENA.x0+ARENA.x1)*.5;
    const h=round(gy*.34), span=round(min(119,max(45,w*.253))), margin=min(w*.5,span+43);
    const px=round(clamp(w*.5+(axis-(ex+w*.5))*.17,margin,w-margin));
    g.save();
    for(const d of [-1,1]) {
      const night=(d<0)===moonLeft, c=night?'#6c9dff':'#ffb268';
      const x=px+round(d*span*cos((1-drift)*PI)),y=h+round(2.6*sin(t*.4+d)-d*25*sin((1-drift)*PI));
      g.globalCompositeOperation='lighter';
      g.fillStyle=c;
      for(let j=-9;j<10;j++){
        const a=px+j*9;
        g.globalAlpha=.004;
        if(d<0)g.fillRect(0,0,a,gy);else g.fillRect(a,0,w-a,gy);
      }
      for(let i=0;i<5;i++){
        g.globalAlpha=.022;const X=x+d*17*i,Y=y+44;
        g.fillRect(X-7,0,14,Y);
      }
      g.globalCompositeOperation='source-over';g.globalAlpha=.866;
      g.drawImage(l.sheets.disc[night?1:0],x-73,y-73);
      g.globalAlpha=.61;
      for(let j=0;j<3;j++){
        const a=t*.22*d+TAU*j/3;
        g.fillRect(round(x+cos(a)*35),round(y+sin(a)*35),2,2);
      }
    }
    g.restore();
  }

  function flight(l,ex,w,gy) {
    const t=G.t, cloud=l.id==='isles', c=css(mix(l.r[2],l.sky[5],.37));
    const a=cloud?2:1;
    g.save();g.fillStyle=c;
    for(let f=0;f<a;f++){
      const x=(t*(f?11:15)+l.seed*3+f*240-ex*.18)%(w+180), y=round(gy*(f ? .23:.39));
      for(let j=0;j<8;j++){
        const X=round((x<0?x+w+180:x)-48-10*j), Y=y+round(sin(t*.76+j*.3)*4)+floor(j**1.25)*((j&1)?1:-1);
        const flap=sin(t*(4+j*.23)+j*2);
        g.globalAlpha=clamp(.89-j*.059,.33,.79);
        g.fillRect(X,Y,2,1);
        for(let i=1;i<4;i++){
          const v=Y-round(flap*i*.82);
          g.fillRect(X-i,v,1,1);g.fillRect(X+1+i,v,1,1);
        }
      }
    }
    g.restore();
  }
  function distant(l,ex,eh,w,gy) {
    highView(l,ex,eh,w,gy);
    if(l.id==='twins')twinSky(l,ex,w,gy);
    if(l.id==='ring')cheers(l,ex,eh,w,gy);
    if(['isles','harvest','barrows','delta','pass','ford','holm2'].includes(l.id))flight(l,ex,w,gy);
    if(l.id==='isles') {
      fallingCloud(l,ex,eh,w,gy);
      g.save();
      const f=V.gy-29+eh*.31;
      for(let j=0;j<2;j++) {
        const start=((G.t*(8+j*4)-ex*.23)%512+512)%512;
        g.globalAlpha=j ? .37:.55;
        for(let x=start-512;x<w;x+=512)g.drawImage(W.fog,round(x),round(f-j*76));
      }
      g.restore();
    }
  }

  function strip(q,x,y,t){
    const c=q.color;
    for(let j=0;j<q.n;j++){
      const phase=t*5.7+q.x*.64+j*.7;
      const n=round(q.span*(.83+.14*sin(phase*.57)-j*.091));
      for(let i=0;i<n;i++){
        const f=i/n, a=sin(phase-f*5), k=round(x+i), h=round((2-1.42*f)+cos(f*4)*.69);
        const v=round(y+j*2+f*6+j*f*2+f*(3.74*a+sin(phase*1.52-f*10)*1.62));
        g.fillStyle=css(tone(c,3.8+j*.42+a*.84));g.fillRect(k,v,1,max(1,h));
      }
    }
  }
  function smoke(q,x,y,t){
    const steam=q.kind==='steam', c=steam?'#d1c9a1':'#a08c79';
    g.save();g.fillStyle=c;
    for(let j=0;j<13;j++){
      const u=(t*.33+j/13+q.x*.11)%1, h=u*q.r;
      const X=x+round(sin(u*6+t*1.1+j*.2)*7*(q.straw?u:1)+h*.21), Y=y-round(h);
      const n=round(3+u*5);
      g.globalAlpha=clamp(.18*sin(PI*u),0,.19);
      g.fillRect(X-n,Y-n*.5,n*2,n);
      g.fillRect(X-round(n*.74),Y-n,round(n*1.48),n*2);
    }
    g.restore();
  }
  function spark(q,x,y,t){
    g.save();g.fillStyle=q.color;
    for(let k=0;k<6;k++){
      const u=(t*(.94+.08*k)+k*.187)%1;
      const X=x+round((k-2.5)*5.5+sin(k*37+u*5)*3),Y=y-round(22*u+4*cos(k*8));
      g.globalAlpha=1-u*.97;g.fillRect(X,Y,k%2+1,2);
    }
    g.restore();
  }
  function arc(q,x,y,t){
    if(G.calm||sin(t*3+q.x)<.39)return;
    const phase=floor(t*12);
    g.save();g.fillStyle=q.color;g.globalAlpha=.72;
    for(const d of [-1,1]){
      for(let i=0;i<19;i++){
        const v=vnoise(i/3,phase,q.x+d);
        const dy=round((v-.5)*12*sin(i/18*PI));
        g.fillRect(x+d*i,y+dy,1,2);
      }
    }
    g.restore();
  }

  function motesAt(l,X,Y,w,t) {
    const rising=['forge','burrow','throne','holm2'].includes(l.id);
    const fireflies=['wild','delta','web','mine2'].includes(l.id);
    if(!(rising||fireflies||l.id==='isles'))return;
    const lit=l.id==='wild'||l.id==='delta'?'#d5e989':l.lit;
    const off=V.ex, n=floor(off/12);
    g.save();g.fillStyle=lit;
    for(let j=n-3;j<n+w/12+4;j++){
      const a=hash2(j,1,l.seed),v=hash2(j,2,l.seed), h=hash2(j,3,l.seed);
      const life=(a+t*(rising ? .141:.089))%1;
      const drift=sin(t*(v*.8+.36)+a*47);
      const x=j*12+v*15+drift*9, y=centerY(l,x)-WORLD_UP-8-(fireflies?60*h+drift*13:life*136);
      g.globalAlpha=(fireflies ? .83:.51)*sin(life*PI)**2;
      g.fillRect(X(x),Y(y),h>.85?2:1,rising?2:1);
    }
    g.restore();
  }

  function live(l,X,Y,w) {
    const t=G.t;
    g.save();
    for(const q of l.live){
      const x=X(q.x), margin=q.radius||q.r||64;
      if(x<-margin || x>w+margin)continue;
      const y=Y(q.y);
      if(q.kind==='roof'){
        if(!q.e.off)g.drawImage(q.cv,x-q.left,y-q.top);
      } else if(q.kind==='turn'){
        g.save();g.translate(x,y);g.rotate(ryeAngle(l,q,t));g.drawImage(q.cv,-q.radius,-q.radius);g.restore();
      } else if(q.kind==='blink') {
        const awake=abs(P.x-q.x)<154, v=sin(t*3.1+q.x);
        if(awake && v>-.91) {
          g.fillStyle=v>.38?'#ffcd48':'#f5902c';
          g.fillRect(x-4,y,2,1);g.fillRect(x+2,y,2,1);
          addLight(q.x,q.y,24,'#fc7f21',.59);
        }
      } else if(q.kind==='innWindow')innWindow(q,x,y,t);
      else if(q.kind==='innSign')innTankard(q,x,y,t);
      else if(q.kind==='innFlue')innFlue(q,x,y,t);
      else if(q.kind==='cloth')strip(q,x,y,t);
      else if(q.kind==='falls')flowing(q,x,y,t);
      else if(q.kind==='leaves')leafRain(q,x,y,t);
      else if(q.kind==='smoke'||q.kind==='steam')smoke(q,x,y,t);
      else {
        const k=.95+sin(t*6+q.x)*.052+sin(t*14.4+q.y)*.035;
        addLight(q.x,q.y,q.r,q.color,q.a*k,.19);
        if(q.kind==='wax')fireWax.put(x,y+3,q.x/56,.8);
        if(q.kind==='skylamp')fireWax.put(x,y+5,q.phase,.92);
        if(q.kind==='wick'){
          g.fillStyle='#ffdfa1';g.fillRect(x,y-1,1,k>1?2:1);
        }
        if(q.kind==='coal'||q.kind==='bowl'){
          g.drawImage(fireMid.at(q.x),x-13,y-(q.kind==='bowl'?29:17));spark(q,x,y,t);
        }
        if(q.kind==='charge')arc(q,x,y,t);
      }
    }
    if(!G.calm)motesAt(l,X,Y,w,t);
    g.restore();
  }


  /* Ниже ступни. У разных пород вторая кромка остаётся различимой
     даже на маленьком экране. Верхняя непрерывная полоска — граница опоры. */
  function rim(l,f,left,right,s){
    const R=rng(141+s), r=l.r, id=l.id, at=x=>FRONT_UP-l.y[clamp(round(x),left,right-1)];
    if(id==='ring'){
      const m=tint(brass,r[1],.36);
      for(let x=left;x<right;x++){
        const Y=at(x),k=x%31;
        for(let i=0;i<26;i++){
          const joint=(x+5+floor(i/6)*13)%37<1;
          const c=i<5?2.36+vnoise(x/7,i/2,s)*2.1:i===5?1:i===6?4:i<17?2.88+vnoise(x/17,i/2,s)-Number(joint):1;
          f.set(x,Y+i,tone(cedar,c-(i>13 ? .71:0)));
        }
        f.set(x,Y,tone(r,5.6+R()*.92));f.set(x,Y+7,m[2]);f.set(x,Y+19,m[3]);
        f.set(x,Y+18,m[1]); f.set(x,Y+18+round(sin(x/8)*4),m[2]);
        if(k===6||k===9)f.rect(x,Y+9,1,3,m[5]);
      }
      for(let x=left+35;x<right-24;x+=62) {
        const Y=at(x);
        upright(f,x,Y+94,78,13,tint(cedar,ink,.49),s+x);
        f.ellipse(x,Y+20,10,10,brass[1]); f.ellipse(x,Y+20,9,9,m[4]);
        f.ellipse(x,Y+20,8,8,cedar[1]);runeStroke(f,x,Y+20,x%9,5,m[3]);
        if(x+62<right-14)chain(f,x,Y+26,x+62,at(x+62)+26,20,tint(brass,ink,.64),.8);
      }
    } else if(id==='throne'){
      const u=l.sites.find(q=>q.kind==='throne')?.x;
      if(u!==undefined){
        for(let j=0;j<21;j++)for(let i=-22-j*.61;i<22+j*.61;i++){
          const x=round(u+i),y=at(x)+j;
          const k=22+j*.61-abs(i);
          const seam=(j===7||j===16);
          f.set(x,y,tone(k<1||k>3&&k<5?brass:red,(seam?1:3.72)+(vnoise(i/3,j/6,s)-.55)*1.4-j*.066));
        }
      }
      for(let x=left+17;x<right;x+=82){
        const y=at(x)+17;
        f.line(x,y,x+33,at(x+33)+17,brass[2]);f.line(x+47,at(x+47)+17,x+82,at(x+82)+17,brass[2]);
        f.ellipse(x+40,at(x+40)+17,7,7,brass[2]);f.ellipse(x+40,at(x+40)+17,6,6,r[0]);
        runeStroke(f,x+40,at(x+40)+17,s+x,4,brass[3]);
      }
    } else if(id==='bone'||id==='prison'){
      for(let x=left+R.int(54,148);x<right-22;x+=R.int(123,218)){
        const Y=at(x)+39;
        f.rect(x-14,Y-3,28,45,r[0]);f.ellipse(x,Y-4,14,14,r[0]);
        for(let i=-10;i<=10;i+=5) {
          const y=Y-3-round(12*sqrt(1-(i/14)**2));f.rect(x+i,y,2,47,r[2]);f.set(x+i+1,y+4,r[4]);
        }
        vaultArch(f,x,Y-4,14,5,tint(r,ink,.39),s+x,36);
        if(id==='bone'&&R()<.45) {
          f.rect(x-4,Y,2,1,brass[4]);f.rect(x+2,Y,2,1,brass[4]);
        }
      }
    } else if(l.floor==='dock'){
      for(let x=left+18;x<right-54;x+=R.int(80,141)){
        const y=at(x);
        f.noodle(x,y+12,x+16,y+58,x+43,at(x+43)+11,1.3,1.3,cedar[1]);
        f.noodle(x+1,y+12,x+17,y+57,x+44,at(x+43)+11,.51,.51,cedar[4]);
        if(id==='delta')for(let j=0;j<6;j++){
          ivy(f,x+R.int(-14,28),at(x)+10,R.int(7,31),s+x+j,tint(HUE.moss,l.r[1],.42));
        }
      }
    } else if(id==='isles'||id==='storm'||id==='forge'||id==='pass'){
      for(let x=left+4;x<right-3;x+=R.int(5,16)) {
        const y=at(x), h=R.int(3,id==='isles'?9:12);
        const rock=tint(r,ink,id==='isles' ? .26:.18);
        for(let j=0;j<4;j++) {
          const u=R.int(-3,4),Y=y+h+R.int(0,7);
          if(!f.get(x+u,Y))continue;
          f.line(x+u,Y,x+u+R.int(-3,1),Y+R.int(1,5),rock[R.int(1,4)]);
        }
        if(id==='isles'){
          const c=colours('172412 28441d 456b28 689434 95b343 bacc57');
          f.ellipse(x,y+5,R.int(2,5),R.int(1,3),c[R.int(0,2)]);
          if(R()<.31)bush(f,x,y+1,R.int(4,11),R.int(2,6),s+x,c);
        } else if (id==='storm'){
          if(R()<.21) {
            const c=R()<.57?r[3]:r[5],dx=R.int(-10,9);
            f.path([x,y+3,x+dx*.5,y+7,x+dx*.6+3,y+11,x+dx,y+R.int(16,28)],c);
          }
          if(R()<.81)boulder(f,x,y+3,R.int(4,12),R.int(3,6),x+s,{r,flat:true,moss:0,cracks:0});
        } else if (id==='pass'&&R()<.31) {
          for(let j=0;j<3;j++){
            const Y=y+7,h0=R.int(6,23),X=x+j*3;
            f.poly([X-1,Y,X,Y+h0,X+3,Y],r[4]);f.line(X+2,Y,X,Y+h0,r[6]);
          }
        }
      }
    } else if(l.floor==='loam'||l.floor==='grit'){
      const leaves = ['barrows','inn'].includes(id)?tint(HUE.grass,r[4],.37):r;
      for(let x=left+5;x<right-5;x+=R.int(5,11)){
        const Y=at(x), h=R.int(2,7);
        if(id==='ford')boulder(f,x,Y+5,R.int(5,14),h,s+x,{r,moss:0,cracks:0});
        else{
          if(R()<.8)tuft(f,x,Y+2,h,s+x,leaves);
          if(R()<.43)bush(f,x,Y+5,R.int(5,13),h+2,s+x,leaves);
          if(R()<.22)ivy(f,x,Y+3,R.int(5,14),x+s,leaves);
        }
        for(let k=0;k<8;k++){
          const u=x+R.int(-4,4),y0=Y+R.int(5,18);
          f.rect(u,y0,R.int(1,3),1,tone(cedar,2+R()*2.2));
        }
      }
    }
  }

  /* Опорные столбы и обвязка уступов. Под длинным настилом поставлен
     дополнительный подкос, у краёв верёвка пригвождена скобами. */
  function deckSupports(l,b,a,z,H,s){
    const R=rng(s), id=l.id, silken=id==='web', cold=id==='pass', c=tint(cedar,l.r[2],.27);
    const n=max(1,Math.ceil((z-a)/89));
    const joint=[a+7];
    for(let i=1;i<n;i++)joint.push(round(a+(z-a)*i/n));
    joint.push(z-5);
    for(let i=0;i<=n;i++) {
      const x=joint[i], y=H(x), h=centerY(l,x)-y;
      if(i>0&&i<n&&h>27&&!l.sites.some(q=>['cell','crypt','bell','shrine','cauldron'].includes(q.kind)&&abs(q.x-x)<36)){
        if((id==='prison'||id==='mine2'||silken)&&R()>.4) {
          if(silken)b.noodle(x,y,x+R.int(-13,15),y-70,x+R.int(-32,33),y-240,1,.61,l.r[4]);
          else chain(b,x,0,x,y,0,tint(silver,l.r[1],.37),.68);
        } else if(noPits(l,x,11)&&h<128&&!silken){
          upright(b,x,y+h+4,h-1,7,c,s+x);
          for(const d of [-1,1])beam(b,x,y+min(h-4,26),x+d*min(22,h*.58),y+7,4,c);
          b.rect(x-6,y+9,12,4,c[1]);b.rect(x-5,y+10,10,1,c[4]);
        }
      }
      if(!i)continue;
      const lo=joint[i-1], span=x-lo;
      if(span<30)continue;
      const branch=R();
      if(silken) {
        for(let k=0;k<2;k++) b.noodle(lo,y+8,lo+span*.43,y+R.int(15,30),x,y+8,.59,.65,l.r[4]);
        for(let j=0;j<6;j++){
          const u=R.int(lo,x);
          b.line(u,y+9,u+R.int(-4,5),y+R.int(12,21),l.r[4]);
        }
      } else if(branch<.37&&h>28){
        const length=R.int(14,29);
        for(const X of [lo,x]) {
          b.rect(X-2,H(X)-length,5,length+1,c[1]);b.rect(X,H(X)-length,2,length,c[4]);
          b.rect(X-3,H(X)-length-1,7,3,silver[2]);b.rect(X-3,H(X)-length,7,1,silver[4]);
        }
        if(id==='prison'||id==='mine2')chain(b,lo,H(lo)-length+3,x,H(x)-length+3,7,silver,.68);
        else {
          b.noodle(lo,H(lo)-length+3,(x+lo)/2,y-length+18,x,H(x)-length+3,1.2,1.2,c[2]);
          b.noodle(lo,H(lo)-length+2,(x+lo)/2,y-length+17,x,H(x)-length+2,.63,.63,c[5]);
        }
      } else if(branch>.73&&h>41&&!l.sites.some(q=>abs(q.x-(x+lo)/2)<53)) {
        const t=id==='delta'||id==='wild'||id==='harvest';
        if(t)for(let k=0;k<4;k++){
          const X=R.int(lo,x);
          ivy(b,X,H(X)+7,R.int(9,24),s+k+X,tint(HUE.moss,l.r[1],.23));
        }
        else if(!cold) {
          const X=R.int(lo+9,x-8);
          if(!l.live.some(q=>q.kind==='lamp'&&abs(q.x-X)<73)){
            chain(b,X,H(X)+5,X,H(X)+15,0,silver,.54);lantern(l,b,X,H(X)+25,37,'#e99e54');
          }
        }
      }
    }
  }

  function cheers(l,ex,eh,w,gy){
    const t=G.t;
    g.save();
    for(const a of l.farLive){
      const x=round(a.x-ex*.6);if(x<-11||x>w+11)continue;
      const y=round(gy+6+eh*.6+a.y),d=a.k>.51?1:-1;
      const high=sin(t*3.1+a.k*2.7+a.x*.017)*.5+.5, rise=round(high*10)+3;
      g.globalAlpha=.87;g.fillStyle=css(a.r[2]);
      for(let i=1;i<rise;i++)g.fillRect(x+4*d+round(i*.28)*d,y+6-i,3,2);
      g.fillStyle=css(a.r[3]);g.fillRect(x+4*d+round(rise*.28)*d,y+5-rise,3,3);
      if(a.k>.8&&high>.44){g.fillStyle=css(brass[3]);g.fillRect(x+4*d+round(rise*.28)*d,y+3-rise,4,3);}
    }
    g.restore();
  }

  function dressing(l,b,s){
    const R=rng(s), id=l.id, f=(LAND.fires||[]).map(v=>v.x);
    if(!['barrows','wild'].includes(id))return;
    const seen=[...PLACES.filter(([,x,o])=>!o?.on).map(([k,x])=>[x,(KIND[k]?.w||12)/2]),
      ...CHESTS.filter(q=>!q.h).map(q=>[q.x,23]),...LADDERS.map(q=>[q.x,11]),
      ...LAND.exits.map(q=>[q.x,24]),...northPrizes(id).map(q=>[q.x,14])];
    const open=(x,w)=>noPits(l,x,w)&&!f.some(u=>abs(u-x)<w+34)&&!seen.some(([u,r])=>abs(u-x)<w+r)
      &&!l.sites.some(q=>abs(q.x-x)<w+min(52,margins[q.kind]||18));
    for(let x=R.int(17,58);x<l.w-17;x+=R.int(50,121)){
      if(!open(x,26))continue;
      const y=centerY(l,x)+1,n=R(),k=s+x;
      if(id==='wild'||id==='barrows') {
        if(id==='barrows'&&(x>4150||n<.67))continue;
        else if(n>.75)logsArt(b,x,y,k,{big:true});
        else bush(b,x,y,R.int(26,42),R.int(8,19),k,id==='barrows'?l.r:tint(l.r,HUE.grass[3],.19));
      }
    }
  }


  /* ---------- Край бора ----------
     Гать спускается по кромке двух водопадов. На верхнем ярусе
     берёза и папоротник, у последнего сруба только ряска и камыш. */
  const wetStone=colours('0f1716 192422 263632 344439 495843 657456 87936c b6c391');
  const green=colours('102015 1d3019 2c4220 3f5824 58742e 7b963e 9eb956 c0cf75');
  const foam=colours('102422 1e3936 2f504b 456965 5a8b7b 82ae96 bdd2a2 e8e9c2');

  function woodCrown(b,x,y,w,h,r,s) {
    const R=rng(s);
    for(let i=0;i<34;i++){
      const u=R.range(-1,1),v=R.range(-1,1)*sqrt(1-u*u),px=round(x+w*u),py=round(y+h*v);
      const H=R.int(4,max(7,round(h*.58))),W=R.int(5,max(8,round(w*.31)));
      const k=3.54+.71*u-v*1.6+R.range(-1,1);
      b.ellipse(px,py,W,H,tone(r,k-1.11));
      b.ellipse(px+1,py-H*.42,W*.86,H*.58,tone(r,k));
      for(let j=0;j<W*1.44;j++){
        const a=R.range(-1,1),X=px+a*W, Y=py+R.range(-1,.11)*sqrt(1-a*a)*H;
        b.ellipse(X,Y,R.range(1,2.7),R.range(.61,1.42),tone(r,k+R.range(-.31,1.12)));
      }
    }
  }

  function willow(l,b,x,base,s,d=1){
    const R=rng(s),r=tint(cedar,l.r[1],.21), old=x>1800, leaves=old?tint(green,l.sky[4],.27):green;
    const h=old?176:235;
    const spread=u=>x+d*u;
    const stroke=(x0,y0,u,v,x1,y1,w0,w1)=>{
      for(const [k,f] of [[0,1.27],[1,1.04],[2,.89],[3,.54],[4,.29]]) {
        const a=d*(k*.22-.31)*w0;
        b.noodle(spread(x0)+a,base-y0,spread(u)+a*.61,base-v,spread(x1)+a*.2,base-y1,w0*f,w1*f,r[k]);
      }
    };
    stroke(0,-8,-21,h*.72,12,h,18,8);
    stroke(-7,60,8,105,66,119,10,2);
    stroke(-7,80,-28,123,-57,136,9,3);
    stroke(4,119,45,144,82,153,8,1);
    stroke(18,98,24,124,43,143,4,1);
    for(let j=0;j<52;j++){
      const a=R.range(-1,1)*16,t=R.range(.08,.81),Y=base-h*t,X=x+a-7*d;
      b.noodle(X,Y,X+R.int(-6,6),Y-9,X+R.int(-5,5),Y-R.int(12,21),1.1,.39,r[R.int(1,3)]);
    }
    for(const dir of [-1,1]) for(let i=0;i<4;i++){
      const dx=R.int(16,54), H=R.int(25,57);
      stroke(-2,H,dir*dx*.4,4,dir*dx,-1,6.6,1);
    }
    if(!old) {
      stroke(6,176,-16,213,-44,214,7,2);
      stroke(16,190,33,213,51,220,6,2);
      woodCrown(b,spread(-35),base-216,39,19,leaves,s+71);
      woodCrown(b,spread(14),base-239,48,21,leaves,s+57);
      woodCrown(b,spread(51),base-216,31,16,leaves,s+44);
    }
    for(const [X,H,w,h0] of [[67,153,44,21],[14,177,49,22],[-47,141,31,16],[63,120,23,13]]){
      const U=spread(X),V=base-H;
      for(let j=0;j<12;j++) {
        const a=round(U+R.range(-w,w)),height=R.int(23,old?101:59);
        b.noodle(a,V,a+R.int(-6,6),V+height*.4,a-3,V+height,1.1,.42,r[1]);
        ivy(b,a,V,height,s+a+j,tint(leaves,r[1],.31));
      }
      woodCrown(b,U,V,w,h0,leaves,s+X);
    }
    const a=spread(37), v=base-109;
    chain(b,a,v,a,v+34,0,brass,.58);lantern(l,b,a,v+43,42,'#efa651');
    for(let i=0;i<5;i++)bush(b,x+R.int(-28,27),base+1,R.int(14,32),R.int(7,21),s+i,leaves);
    if(old) for(let j=0;j<4;j++)hallShield(b,x+R.int(-8,8),base-24-j*24,R.int(9,13),(s+j)%14,.65);
  }

  function ledgeStone(b,x,y,w,h,s,r) {
    const R=rng(s);
    boulder(b,x,y,w,h,s,{r,moss:0,flat:true,cracks:1});
    for(let i=-round(w*.4);i<w*.4;i++){
      const u=round(x+i), Y=round(y-h*.42);
      let z=Y;
      while(z>y-h-8&&r.includes(b.get(u,z)))z--;
      if(z>Y-2)continue;
      const k=vnoise(u/9,4,s), height=round(2+k*8), tone0=3.65+i/w;
      for(let j=0;j<height;j++)b.set(u,z+j,tone(green,tone0+R.range(-1.22,1.32)-j*.26));
      if(k>.66&&R()<.22)ivy(b,u,z+1,R.int(7,24),s+u,green);
      if(R()<.31)b.line(u,z,u+R.int(-2,3),z-R.int(1,6),green[R.int(2,5)]);
    }
  }

  function cataract(l,b,x,y,w,h,s) {
    const R=rng(s), c=foam;
    const half=round(w/2);
    for(let j=0;j<h;j++) {
      const t=j/h, span=round(half*(1-.16*t+.33*t**6));
      const X=x+round(1.34*sin(t*4.3)+t*t*4);
      for(let i=-span;i<=span;i++){
        const n=vnoise(i/3,1,s), f=vnoise(i/1.76,j/11,s+1);
        const k=3.24+n*2.35+(f-.5)*1.25+(j<4?1.64:0)+(t>.93?1.11:0);
        const old=b.get(X+i,y+j), u=abs(i)/span, alpha=(.75+.13*f)*(u>.78 ? .53:.91);
        const hue=tone(c,k);
        b.set(X+i,y+j,old?mix(old,hue,alpha):hue&0xffffff|round(alpha*254)<<24);
      }
    }
    for(let j=0;j<32;j++){
      const u=R.range(-.82,.82),t=R.range(-.3,.12);
      b.ellipse(x+w*u,y+h+w*t*max(.35,1-abs(u)),R.int(3,10),R.int(2,5),c[R.int(3,6)]);
    }
    for(let i=0;i<16;i++){
      const X=x+R.int(-half*2,half*2), Y=y+h+R.int(-2,8);
      b.rect(X,Y,R.int(3,16),1,c[R.int(3,6)]);
    }
    halo(b,x,y+h,w*1.7,w*.96,c[6],.39);
    l.live.push({x,y:y-WORLD_UP,kind:'falls',r:w+14,width:w,h});
  }

  function cascade(l,b,x,s,high){
    const R=rng(s),bot=centerY(l,x)+2,h=high?147:111, top=bot-h;
    const r=tint(wetStone,l.sky[3],.09);
    for(let j=0;j<2;j++){
      const u=x-R.int(39,70)+j*57;
      if(j===0)birch(b,u,bot-10,h+87,s+j,{});
      else fir(b,u,bot-33,h+69,s+j,{r:green,bark:cedar,wide:.17});
    }
    for(let i=-2;i<=2;i++) {
      const H=h+R.int(8,22)-abs(i)*9;
      cliff(b,x+i*37,bot+28,R.int(47,93),H, r,s+i,.24);
      for(let j=0;j<3;j++){
        const px=x+i*39+R.int(-8,8),Y=bot+15-j*33;
        ledgeStone(b,px,Y,R.int(43,87),R.int(40,70),s+23*i+j,r);
      }
    }
    for(let i=-87;i<=87;i++) {
      const H=round(h+vnoise(i/17,7,s)*18-29*abs(i/87)**2-7);
      for(let j=0;j<=H;j++)if(!b.get(x+i,bot-j))b.set(x+i,bot-j,tone(r,1.52+vnoise(i/11,j/11,s)*2.5));
    }
    const d=high?1:-1;
    for(let i=-2;i<=2;i++){
      const u=x+i*33+d*11*(i===0?1:0),Y=top+21+R.int(-4,7)+abs(i)*5;
      ledgeStone(b,u,Y,R.int(37,84),R.int(24,44),s+73*i,r);
      bush(b,u,Y-31,R.int(18,39),R.int(10,21),s+i,green);
    }
    if(high){
      cataract(l,b,x-24,top+3,31,74,s);
      ledgeStone(b,x-18,top+107,83,40,s+112,r);
      b.ellipse(x-14,top+73,35,3.6,foam[5]);b.ellipse(x-17,top+72,31,2,foam[6]);
      for(let i=0;i<8;i++)b.rect(x-R.int(4,41),top+R.int(69,74),R.int(2,8),1,foam[4]);
      cataract(l,b,x+4,top+72,39,h-77,s+7);
      cataract(l,b,x-39,top+76,11,h-81,s+14);
    }else{
      cataract(l,b,x,top+4,41,h-8,s+21);
      cataract(l,b,x+39,top+39,14,h-43,s+16);
    }
    for(const d of [-1,1]){
      const u=x+d*65,Y=bot-33;
      ledgeStone(b,u,Y+9,R.int(47,91),R.int(37,63),s+d*33,r);
      for(let j=0;j<7;j++){
        const X=u+R.int(-29,27),Z=centerY(l,X);
        bush(b,X,Z,R.int(9,31),R.int(9,22),s+X,green);
      }
      ledgeStone(b,x+d*41,bot+3,44,28,s+d*29,r);
    }
    for(let i=0;i<9;i++){
      const X=x+R.int(-58,61),y0=bot-10+R.int(-3,6);
      b.rect(X,y0,R.int(2,14),1,foam[R.int(3,5)]);
    }
    light(l,x,bot-22,72,'#b1eca6',.51);
  }

  function bogSlope(l,b){
    /* Берега стоят в координатах спуска, от первого хребта до деревни. */
    for(const [x,dir] of [[48,1],[336,-1],[717,-1],[1452,1],[2260,-1],[2870,1],[3533,-1]]) {
      if(x<l.w)willow(l,b,x,centerY(l,x)+1,l.seed+x,dir);
    }
    for(const [x,high] of [[477,true],[898,false]]) if(x<l.w)cascade(l,b,x,x*7+113,high);
    for(const x of [271,391,636,775,1003,1236,1742,2114,2451,3197,3499]){
      if(x>l.w||!noPits(l,x,16))continue;
      for(let j=0;j<8;j++){
        const u=x+j*6, Y=centerY(l,u), d=(j&1)?1:-1;
        b.noodle(u,Y,u+2,Y-13,u+5*d,Y-19-j%3*3,1.1,.69,green[3]);
        b.ellipse(u+5*d,Y-19-j%3*3,2,2,bone[5+(j%2)]);
      }
    }
  }

  function flowing(q,x,y,t){
    const n=q.width, h=q.h;
    g.save();
    for(let j=0;j<26;j++) {
      const f=hash2(j,1,q.x), v=hash2(j,2,q.x), p=(t*(.86+v*.93)+f)%1;
      const z=round(h*p**1.65), u=round(x+(v-.5)*n*.82+sin(p*3)+p*p*4);
      g.fillStyle=j%3===0?'#99ccb2':'#e2edbc';g.globalAlpha=.16+f*.23;
      g.fillRect(u,y+z,1+Number(n>21&&j%6===0),min(h-z,3+round((5+f*10)*p)));
      const a=(t*1.61+v)%1,X=round(x+(f-.5)*(n+9)*a*1.55),Y=round(y+h-1-18*v*a*(1-a));
      g.globalAlpha=(1-a)*.49;
      g.fillRect(X,Y,1+round(f),2);
    }
    g.restore();
  }


  function fishNet(b,x,y,w,h,r=cedar) {
    const at=(u,v)=>[x+w*u,y+h*v+sin(u*PI)*h*.29+v*5*(u-.5)];
    for(let i=0;i<9;i++){
      const n=i/8;
      for(const d of [-1,1]){
        const end=min(d>0?1-n:n,.4)/.4;
        if(!end)continue;
        let p=at(n,0);
        for(let v=.125;v<=end+.001;v+=.125){
          const q=at(n+v*.4*d,v);b.line(...p,...q,r[i%3===0?4:3]);p=q;
        }
      }
      const top=at(n,0);
      b.ellipse(...top,1.66,1.66,i%2?bone[4]:red[3]);
    }
    b.noodle(x,y,x+w/2,y+h*.54,x+w,y,1,1,r[4]);
  }

  function skiff(l,b,x,y,s,open) {
    const r=tint(cedar,l.r[1],.21), R=rng(s), d=open?1:-1, sail=tint(red,l.r[1],.42);
    const Z=t=>t.map((v,i)=>i&1?y+v:x+d*v);
    upright(b,x-d*8,y,open?73:55,6,r,s);
    if(open){
      beam(b,...Z([-37,-63,29,-67]),4,r);
      for(let j=0;j<52;j++){
        const X=x+d*(j-32),Y=y-64-j*.063;
        const h=32+round(4*sin(j/6)-vnoise(j/17,1,s)*6);
        for(let i=0;i<h;i++){
          const u=sin(i/h*PI), col=(j<3||j>48||j%13<2)?sail:bone;
          b.set(X+round(4*u),Y+i,tone(col,3.54+(j%13)/13+vnoise(j/11,i/4,s)*.94-(i>h-3 ? .7:0)));
        }
      }
      b.path(Z([-34,-62,-6,-74,33,-66,46,-12]),r[4]);
      b.line(x-38,y-65,x-57,y-18,r[4]);
    } else {
      b.path(Z([-20,-47,21,-40,32,-14]),r[3],3);
      fishNet(b,x-18,y-41,42,19,r);
      l.live.push({x:x-d*8,y:y-52-WORLD_UP,kind:'cloth',n:2,color:red,span:21});
    }
    for(let i=-54;i<=54;i++){
      const u=i/54, f=u**4,h=round(11+14*f);
      for(let j=0;j<h;j++){
        const v=j/h;
        b.set(x+i,y-j,tone(r,1.36+v*2.7+vnoise(i/9,j/4,s)*.84-((j-round(f*7))%4===0?1.57:0)));
      }
      b.set(x+i,y-h,r[5]);
    }
    for(const dir of [-1,1]) {
      b.path(Z([dir*47,-14,dir*55,-26,dir*55,-31,dir*51,-35]),r[2],4);
      b.path(Z([dir*47,-16,dir*55,-26,dir*55,-31,dir*51,-35]),r[5]);
      for(let i=0;i<3;i++)b.rect(x+dir*(i*15+6),y-13,2,4,brass[3]);
    }
    for(const u of [-21,7]){
      b.line(x+u,y-25,x+u+18,y-4,r[4],2);
      b.line(x+u+13,y-10,x+u+21,y-2,r[4],4);
    }
    const a=x-34*d;upright(b,a,y,37,5,r,s+11);lantern(l,b,a,y-39,39,'#faa444');
    chain(b,x+d*45,y-12,x+d*63,y-25,8,brass,.58);
    upright(b,x+d*63,y+3,33,6,r,s+4);
    if(open) barrelArt(b,x+48,y+1,19,24,s+42);
    else for(let j=0;j<3;j++) b.rect(x+64*d-4,y-22+j*3,9,2,brass[R.int(2,5)]);
  }

  function fishSmoke(l,b,x,y,s){
    const R=rng(s), old=x>2200, r=tint(cedar,l.r[1],.23), roof=old?green:tint(green,cedar[3],.53);
    for(let i=-2;i<=2;i++)upright(b,x+i*27,y+4,old?76:65,8,r,s+i);
    for(let j=0;j<(old?7:4);j++){
      const Y=y-6-j*9;
      lintel(b,x,Y,111,8,r);
      if(j%2===0) for(let d of [-1,1])b.ellipse(x+d*48,Y-4,2,2,r[5]);
    }
    if(old){
      b.rect(x-13,y-48,27,51,r[0]);beam(b,x-12,y-12,x+11,y-26,5,r);beam(b,x-12,y-26,x+12,y-15,4,r);
      for(const d of [-1,1]) {
        const X=x+d*33;
        b.rect(X-8,y-42,16,19,ember[3]);
        b.rect(X-6,y-39,12,13,ember[4]);b.rect(X-1,y-41,2,18,r[2]);b.rect(X-8,y-35,16,2,r[2]);
        lintel(b,X,y-19,21,5,r);light(l,X,y-35,51,'#ffb74e',.58);
      }
    } else{
      fishNet(b,x-54,y-59,46,22,tint(cedar,bone[3],.27));
      barrelArt(b,x-12,y,21,29,s+7);
      crateArt(b,x+16,y,26,17,s+19);
      b.line(x-6,y-49,x+48,y-49,r[5]);
      for(let j=0;j<6;j++){
        const X=x+j*8+3,Y=y-42+R.int(-1,4),h=R.int(9,15);
        b.line(X,y-50,X,Y,brass[2]);b.poly([X-3,Y-3,X+3,Y-3,X+1,Y+3,X+3,Y+9,X,Y+h,X-3,Y+10],silver[R.int(2,4)]);
        b.set(X+1,Y+h-2,bone[4]);
      }
    }
    const H=old?69:59;
    for(let i=-65;i<=65;i++){
      const v=abs(i)/65, h=round((old?36:19)*(1-v)+vnoise(i/7,1,s)*4+4);
      const X=x+i,Y=y-H+round(2.4*sin(i/9));
      b.rect(X,Y-h,1,h,tone(r,2.38+(i+100)%7*.25));
      const cap=round(4+R()*3+vnoise(i/5,1,s)*3);
      for(let j=0;j<cap;j++)b.set(X,Y-h-j,tone(roof,2.47+j*.21+R.range(-1,1.5)));
      if(R()<.31)b.line(X,Y-h-cap,X+2,Y-h-cap-R.int(0,5),roof[R.int(3,5)]);
      if(R()<.061)ivy(b,X,Y-h+5,R.int(8,29),s+X,roof);
    }
    lintel(b,x,y-H+4,131,7,r);
    if(old){
      for(const d of [-1,1])beamWolf(b,x+53*d,y-H,d,.61,.8);
      hallShield(b,x,y-H-6,13,3,.54);
      for(let i=0;i<5;i++)bush(b,x+R.int(-57,57),y,17,R.int(6,16),s+i,green);
    }else{
      l.live.push({x:x-33,y:y-H-13-WORLD_UP,kind:'smoke',r:62});
      lantern(l,b,x+46,y-32,54,'#ffb557');
    }
  }


  /* Вершины не касаются земли. Вдали камни несут развалины арок,
     сбоку вода срывается в свободный полёт и рассыпается в тумане. */
  function skyTemple(l,b,x,y,s,r,broken) {
    const R=rng(s), h=broken?58:44, H=broken?83:67,w=broken?103:87;
    const c=tint(r,l.sky[4],.11);
    wanderingRock(b,x,y,w,H,c,s,false);
    for(let i=0;i<6;i++) {
      const u=x+R.int(-38,38), Y=y-R.int(0,6);
      if(i<2)wanderingRock(b,u-31,Y+R.int(29,63),R.int(6,19),R.int(12,25),c,s+i,false);
      else {
        const d=R.int(3,13);
        b.poly([u-2,Y,u,Y-d,u+2,Y],r[2]);
      }
    }
    const a=broken?3:0;
    for(const dir of [-1,1]) {
      const X=x+dir*22, Y=y-6, h0=broken&&dir>0?22:h;
      b.rect(X-5,Y-h0,10,h0,r[2]);
      b.rect(X+2,Y-h0,2,h0,r[4]);
      for(const j of [0,h0-5]){
        b.rect(X-7,Y-j-5,14,5,r[1]);b.rect(X-7,Y-j-5,14,1,r[5]);
      }
      if(broken&&dir>0) continue;
      b.poly([X-3,Y-h0,X+1,Y-h0-12,X+3,Y-h0],r[3]);
      b.line(X+1,Y-h0-12,X+3,Y-h0,r[5]);
      if(dir<0) {
        b.rect(X-28,Y-h0+22,8,h0-16,r[1]);b.line(X-25,Y-h0+22,X-26,Y,r[4]);
        b.noodle(X-26,Y-h0+22,X-7,Y-14,X,Y-h0+5,1,1,r[1]);
      }
    }
    const base=y-h+9;
    for(let j=0;j<20-a*4;j++) {
      const u=j/20*PI, v=(j+1)/20*PI;
      const at=(d,k)=>[x-cos(d)*k,base-sin(d)*k];
      b.poly([...at(u,18),...at(u,25),...at(v,25),...at(v,18)],r[j%3===0?2:3]);
      b.line(...at(u,25),...at(v,25),r[5]);
    }
    if(!broken){
      b.ellipse(x,base-3,6,6,r[2]);b.ellipse(x,base-3,4,4,l.sky[7]);b.ellipse(x+1,base-4,2,2,r[4]);
      halo(b,x,base-3,19,21,l.sky[7],.3);
    }
    b.rect(x-31,y-8,63,4,r[3]);b.rect(x-31,y-8,63,1,r[4]);
    const len=107, X=x+27, Y=y-6,color=mix(r[7],ice,.48);
    for(let j=0;j<len;j++){
      const d=j/len, u=X+round(d*d*23);
      for(let i=0;i<(broken?5:3);i++){
        const f=.76*(1-d)+R.range(-.16,.16);
        if(f<.068)continue;
        const old=b.get(u+i,Y+j);
        b.set(u+i,Y+j,old?mix(old,color,f):(color&0xffffff)|(round(f*255)<<24));
      }
    }
    l.farLive.push({kind:'cascade',x:X,y:Y-268,w:broken?5:3,h:len});
  }

  function fallingCloud(l,ex,eh,w,gy){
    const t=G.t;
    g.save();
    g.fillStyle='#cefbe7';
    for(const a of l.farLive) {
      if(a.kind!=='cascade')continue;
      const x=round(a.x-ex*.6),y=round(gy+6+eh*.6+a.y);
      if(x<-36||x>w+8)continue;
      for(let i=0;i<9;i++){
        const f=(t*(.86+(i%3)*.14)+i/9)%1, q=f*f;
        g.globalAlpha=.46*(1-q);
        g.fillRect(x+round(q*q*23)+i%a.w,y+round(q*a.h),1,round(1+f*7));
      }
    }
    g.restore();
  }

  /* Остатки пролётов через горное ущелье. Расколотые края, капители
     и кобры на верхних штырях сохраняют силуэт даже за занавесом дождя. */
  function stormArc(l,b,x,y,s,r){
    const R=rng(s), h=R.int(83,131), H=y-h;
    for(let i=-1;i<=1;i++){
      const u=x+i*85, a=i===0?H:H+R.int(13,52);
      const q=R.int(3,6);
      b.poly([u-9,y+8,u-5,a-6,u+6,a-8,u+10,y+13],(a,v)=>tone(r,1.66+(a-u)*.13+vnoise(a/3,v/13,s)));
      b.line(u+5,a-9,u+9,y,r[4]);
      b.rect(u-11,a-5,22,6,r[2]);b.rect(u-11,a-6,22,2,r[4]);
      b.poly([u-q,a-6,u,a-29,u+q,a-6],r[2]);b.rect(u-1,a-30,2,3,l.sky[6]);
      if(i!==0) {
        const c=(x+u)*.5,v=max(H,a)+22, radius=36;
        for(let j=0;j<16;j++){
          if(i>0&&j>=6&&j<12)continue;
          const A=j*PI/16,Z=(j+1)*PI/16;
          const pt=(t,d)=>[c-cos(t)*d,v-sin(t)*d];
          b.poly([...pt(A,radius),...pt(A,radius+8),...pt(Z,radius+8),...pt(Z,radius)],r[(j%5===0?1:2)]);
          b.line(...pt(A,radius+8),...pt(Z,radius+8),r[4]);
        }
        b.noodle(x,H-6,c,v-31,u,a-5,.74,.76,r[2]);
      }
    }
  }

  function fireBowl(l,b,x,y,s){
    const m=tint(brass,l.r[2],.37);
    upright(b,x,y+1,45,13,m,s);
    const v=y-46;
    b.poly([x-17,v-5,x+17,v-5,x+10,v+7,x+4,v+10,x-5,v+10,x-12,v+6],
      (u,q)=>tone(m,2.52+(u-x)*.087+sin((u-x)/2)*.39+vnoise(u/4,q/3,s)));
    lintel(b,x,v-3,37,4,m);lintel(b,x,v+12,21,5,m);
    b.ellipse(x,v-8,14,2.4,ember[3]);
    for(let i=0;i<8;i++)b.rect(x-13+i*3,v-8,2,2,ember[i%3+2]);
    halo(b,x,v-14,32,31,ember[5],.26);
    light(l,x,v-8,76,'#ff9943',.89,'bowl');
  }

  function arenaFlame(l,b) {
    const [a,z]=l.sites.filter(q=>q.kind==='gate').sort((u,v)=>u.x-v.x).map(q=>q.x);
    if(a===undefined || z===undefined)return;
    const r=tint(red,l.r[2],.24);
    for(const [x,d] of [[a,1],[z,-1]]){
      const U=x+d*114,y=centerY(l,U), s=l.seed+U;
      fireBowl(l,b,U,y,s);
      for(let i=0;i<3;i++){
        const X=U+d*(19+i*7),Y=centerY(l,X);
        b.line(X,Y,X+d*(8+i*4),Y-18-i*7,cedar[3],2);
        b.poly([X+d*(7+i*4),Y-14-i*7,X+d*(14+i*4),Y-26-i*7,X+d*(10+i*4),Y-16-i*7],silver[4]);
      }
      hallShield(b,U+d*24,y-12,13,s%15,.68);
      for(let i=0;i<4;i++)b.rect(U+d*14+i*3,y-3-i%2,3,2,r[2]);
    }
  }


  function brokenShrine(l,b,x,y,s){
    const R=rng(s),r=tint(l.r,l.sky[4],.14);
    for(const d of [-1,1]){
      const u=x+d*35,H=d<0?94:51;
      ashlar(b,u-12,u+13,y+4,()=>y-20,s+d,{r,row:7,w:12});
      upright(b,u,y-13,H-8,16,r,s+d);
      for(let j=0;j<4;j++) {
        const Y=y-27-j*9;
        if(Y<y-H+11)break;
        runeStroke(b,u,Y,j+3,4,brass[4]);b.line(u-6,Y+4,u+7,Y+4,r[1]);
      }
    }
    beam(b,x-57,y-97,x-3,y-89,12,r);
    beam(b,x-33,y-63,x-12,y-89,6,r);
    beamWolf(b,x-49,y-96,-1,.78,.62);
    b.poly([x-6,y-94,x+5,y-94,x,y-90,x+8,y-86,x-8,y-85],r[3]);
    beam(b,x+6,y-18,x+29,y-51,10,r);
    ashlar(b,x+27,x+45,y-41,px=>y-58+vnoise(px/4,1,s)*11,s+1,{r,row:6,w:12});
    for(let i=0;i<7;i++){
      const u=x+R.int(-48,-14);
      ivy(b,u,y-96,R.int(16,54),s+u,green);
    }
    for(let j=0;j<8;j++){
      const X=x+R.int(-24,43);
      ledgeStone(b,X,y+2,R.int(9,28),R.int(5,18),s+j,r);
    }
    b.noodle(x-32,y-76,x-17,y-29,x+35,y-55,1.35,1.35,brass[2]);
    for(let j=0;j<5;j++) {
      const t=(j+1)/6,u=(1-t)**2,v=2*t*(1-t), w=t*t;
      const X=round(x-32*u-17*v+35*w),Y=round(y-76*u-29*v-55*w);
      b.line(X,Y,X,Y+8,cedar[4]);
      b.poly([X-3,Y+6,X+2,Y+6,X+3,Y+13,X-4,Y+13],brass[3+(j%2)]);
      b.line(X-4,Y+13,X+3,Y+13,brass[5]);b.rect(X,Y+14,2,2,brass[3]);
    }
    l.live.push({x:x-10,y:y-92-WORLD_UP,kind:'cloth',n:3,color:red,span:51});
    b.line(x-49,y-92,x-49,y-64,brass[4]);lantern(l,b,x-49,y-58,43,'#ffd77d');
  }

  function windBell(l,b,x,y,s){
    const r=tint(cedar,l.r[1],.21),c=tint(silver,brass[3],.24);
    for(const d of [-1,1]){
      const X=x+d*37;
      ashlar(b,X-12,X+12,y+4,()=>y-22,s+d,{r:l.r,row:7,w:13});
      hallColumn(b,X,y-13,13,91,s+d,{dim:.68,rim:.5,bands:[[12,7],[57,8],[82,9]]});
      beam(b,X,y-58,x+d*11,y-94,5,r);
      beamWolf(b,X+d*8,y-98,d,.77,.39);
      ivy(b,X+d*5,y-85,43,s+d,green);
      chain(b,X+d*6,y-87,X+d*11,y-75,2,r,.69);
      lantern(l,b,X+d*11,y-65,39);
    }
    lintel(b,x,y-94,101,9,r);
    for(let i=-48;i<=48;i++) {
      const a=abs(i)/48,Y=y-104-round(7*a**4), H=round(8+23*(1-a)**1.83);
      b.rect(x+i,Y-H,1,H,tone(l.r,(i>0?3.77:2.41)+(i%5===0?-.95:0)));
      b.rect(x+i,Y-H,1,2,HUE.moss[3+(i%2)]);
      b.rect(x+i,Y,1,2,brass[3]);
    }
    b.line(x,y-131,x,y-144,r[4],3);
    l.live.push({x,y:y-142-WORLD_UP,kind:'cloth',n:3,color:red,span:53});
    wolfFace(l,b,x,y-106,.62,brass,true);
    chain(b,x,y-94,x,y-78,0,brass,.84);
    b.ellipse(x,y-57,24,24,c[2]);b.ellipse(x,y-57,23,23,c[5]);
    b.ellipse(x,y-57,20.5,20.5,(u,v)=>tone(c,2.52+(u-x)*.051+(y-57-v)*.025+vnoise(u/4,v/5,s)*.33));
    b.ellipse(x,y-57,12,12,c[2]);b.ellipse(x,y-58,10,10,c[4]);b.ellipse(x,y-58,8,8,brass[2]);
    runeStroke(b,x,y-58,5,6,brass[6]);
    for(let j=0;j<12;j++){
      const a=j*TAU/12;
      runeStroke(b,x+16*cos(a),y-57+16*sin(a),j,2.5,c[5]);
    }
    b.rect(x-1,y-34,2,13,brass[3]);b.ellipse(x,y-20,3,4,brass[4]);
    light(l,x,y-58,44,l.lit,.39);
  }

  function twilightPine(l,b,x,y,s){
    const r=colours('1b1815 322820 503520 75441e 9d5722 b87537 d4a04a e9c164'),bark=tint(cedar,l.r[1],.22);
    const R=rng(s);
    for(let i=0;i<4;i++){
      const v=i*1.6;
      b.noodle(x+v,y+4,x-2+v,y-72,x-53+v,y-91,7-i,1,bark[i+1]);
      b.noodle(x-3+v,y-34,x+17+v,y-75,x+26+v,y-77,4-i,1,bark[i+1]);
      b.noodle(x-13+v,y-51,x-17+v,y-92,x+8+v,y-109,4-i,1,bark[i+1]);
    }
    for(const d of [-1,1])rootOf(b,x+d*4,y,d,26,18,s+d,bark,.29);
    for(const [a,H,w] of [[-53,92,28],[6,108,32],[29,78,27],[-23,101,34],[-36,73,19]]){
      woodCrown(b,x+a,y-H,w,R.int(9,16),r,s+a);
      if(a>0)ivy(b,x+a-6,y-H+4,R.int(10,31),s+a+17,r);
    }
    b.line(x-24,y-73,x-24,y-55,brass[4]);
    lantern(l,b,x-24,y-46,41,'#ffe294');
    for(let i=0;i<34;i++){
      const u=x+R.int(-56,43);if(!noPits(l,u))continue;
      b.ellipse(u,centerY(l,u)-R.int(1,5),2,1.3,r[R.int(2,5)]);
    }
    l.live.push({x:x-23,y:y-80-WORLD_UP,kind:'leaves',r:97});
  }
  function leafRain(q,x,y,t){
    if(G.calm)return;
    const c=['#a65f28','#d49339','#b57d2e'];
    for(let i=0;i<11;i++){
      const p=(t*.22+hash2(i,1,q.x))%1;
      const dx=round((i%5-2)*14+p*38+sin(7*p+i)*8),dy=round(-18+94*p+cos(i+7*p)*4);
      g.fillStyle=c[i%3];g.fillRect(x+dx,y+dy,1+(i&1),1);
      g.fillRect(x+dx+1,y+dy+Math.sign(sin(t*4+i)),1,1);
    }
  }


  function timberLadder(b,x,y0,y1,r) {
    for(const d of [-1,1]){
      const u=x+d*6;
      b.rect(u-1,y1-6,3,y0-y1+7,r[1]);b.rect(u,y1-6,1,y0-y1+7,r[5]);
      for(const v of [y1-5,y0-7]){
        b.rect(u-2,v,5,4,r[3]);b.rect(u-2,v,5,1,r[6]);b.rect(u-2,v+2,5,1,r[1]);
      }
    }
    for(let y=y1; y<y0; y+=7){
      b.rect(x-6,y,13,3,r[1]);b.rect(x-6,y,13,1,r[6]);b.rect(x-5,y+1,11,1,r[3]);
      b.set(x-6,y,r[2]);b.set(x+6,y,r[2]);
    }
  }

  /* За пузатым горшком героя не достаёт камнепад.
     Его наибольшая ширина — те же дважды 27 клеток, что в укрытии. */
  function greatJug(l,b,x,y,s) {
    const R=rng(s), glaze=colours('1c0c0a 30110b 532317 73331f 965031 b96e3f e8a456 f4c978');
    const r=s%3===0?tint(glaze,l.r[6],.11):glaze, h=62, w=27;
    for(let d of [-1,1]) {
      b.noodle(x+d*16,y-46,x+d*47,y-51,x+d*21,y-20,4,4,r[1]);
      b.noodle(x+d*16+1,y-47,x+d*47+1,y-52,x+d*21+1,y-21,2.38,2.38,r[3]);
      b.noodle(x+d*16+1,y-47,x+d*46+1,y-53,x+d*29,y-32,1,1,r[5]);
    }
    for(let j=0;j<h;j++){
      const t=j/h, span=round(w*(t>.74 ? .55+.13*(t-.74):sqrt(max(.31,1-((t-.36)/.47)**2))));
      const edge=j<5||j>54, relief=j>19&&j<35;
      for(let i=-span;i<=span;i++){
        const u=i/max(1,span), a=vnoise(i/6,j/5,s);
        const wave=sin(Math.asin(clamp(u,-1,1))*8.31)*3.9;
        let k=2.06+2.72*falloff((u-.35)*.96)+.25*sin(t*16)+a*.61-(t<.14 ? .95:0)-(i<=-span+1 ? .7:0);
        if(edge)k+=.52;
        if(j===4||j===55||j===19||j===35)k-=1.56;
        if(relief)k-=1.24;
        const embossed=relief&&(abs(j-27-wave)<1.17||abs(j-27+wave)<.85);
        b.set(x+i,y-j,tone(embossed||j===21||j===33?brass:r,k+(embossed?1.35:0)));
      }
    }
    b.ellipse(x,y-h,20,5,r[4]);b.ellipse(x,y-h-1,18,4,r[6]);b.ellipse(x,y-h-1,16,3,r[0]);
    b.path([x+14,y-58,x+15,y-49,x+19,y-46],r[6],2);
    b.path([x+18,y-41,x+22,y-36,x+22,y-32],r[6],1);
    for(let i=0;i<4;i++) b.ellipse(x+R.int(-16,14),y-R.int(7,15),1,1,r[2]);
    stein(b,x-32,y,21,s+33,false);
  }
  function deckDetails(l,b,a,z,H,s){
    const R=rng(s+513), web=l.id==='web', cold=l.id==='pass', mine=l.id==='mine2'||l.id==='prison';
    const pal=web?l.r:mine?silver:cedar;
    for(let i=a+4;i<z-3;i+=R.int(31,53)){
      const y=H(i),k=i-a;
      if(web) {
        for(let j=0;j<3;j++){
          b.line(i-3+j*3,y,i+2+j*3,y+9,l.r[4],2);
          b.line(i-4+j*3,y,i+2+j*3,y+8,l.r[6]);
        }
      } else {
        b.rect(i-2,y+2,5,7,pal[1]);b.rect(i-1,y+2,3,6,pal[3]);
        b.rect(i,y+2,2,6,pal[4]);b.rect(i,y+4,2,2,pal[1]);b.set(i+1,y+4,pal[6]);
      }
      if(cold&&k>9){
        b.ellipse(i,y-1,R.int(5,13),2,l.r[6]);
        for(let j=0;j<4;j++) {
          const X=i-6+j*3, t=R.int(5,14);
          b.line(X,y+8,X-1,y+8+t,l.r[4],2);b.line(X,y+8,X-1,y+7+t,l.r[6]);
        }
      }
      if((l.id==='wild'||l.id==='delta'||l.id==='barrows')&&R()<.43){
        for(let j=0;j<7;j++){
          const X=i+R.int(-8,8);
          b.rect(X,y,3,R.int(1,4),HUE.moss[R.int(1,3)]);
          if(R()<.31)b.line(X,y,X+1,y-R.int(2,5),HUE.moss[3]);
        }
      }
    }
  }


  /* В вертикальном окне виден мир выше стандартного неба. Внешний
     рисунок продолжается тем же шумом на отрицательных ординатах,
     в помещениях за балками стоит следующий ярус свода. */
  function upperSky(l){
    const w=620,h=268,b=new Buf(w,h), s=l.seed,r=l.sky,R=rng(14+s);
    for(let j=0;j<h;j++){
      const y=j-h;
      for(let x=0;x<w;x++){
        const c=wave(x,y/30,s,w,74), q=wave(x,y/9,s+3,w,38), v=wave(x,y/3.5,s+13,w,15);
        const bands=.55*c+.32*q+.13*v;
        const k=.25+(v-.5)*.36+(q-.5)*.92+(c-.5)*1.1 + (bands>.47&&bands<.51&&q>.55 ? .45:0);
        b.set(x,j,mix(tone(r,k),ink,.84*(1-smooth(j/h))));
      }
    }
    const hot=['harvest','forge','holm2','ring','ford'].includes(l.id);
    for(let j=0;j<(hot?46:259);j++){
      const x=R.int(0,w-1),y=R.int(0,h-2),t=R();
      b.set(x,y,mix(b.get(x,y),hot?brass[6]:ice,.61*t*t));
    }
    return soften(b.canvas(),1.42);
  }

  function upperIslands(l){
    const R=rng(l.seed+167),b=new Buf(720,263), c=tint(l.r,l.sky[4],.46);
    for(let j=0;j<8;j++){
      const x=R.int(48,681), y=R.int(28,220),h=R.int(8,28);
      wanderingRock(b,x,y,round(h*R.range(.84,1.21)),h,c,j+91,false);
    }
    for(const [x,y,w,h] of [[85,99,68,59],[404,138,97,64]]) {
      const r=tint(l.r,l.sky[3],.48);
      wanderingRock(b,x,y,w,h,r,131+x,true);
      if(w>70){
        for(let i=0;i<5;i++){
          const u=x+i*11-21, H=R.int(9,24)+(2-abs(i-2))*8;
          b.rect(u-4,y-H,9,H-4,r[1]);b.rect(u+2,y-H,2,H-4,r[3]);
          b.poly([u-5,y-H,u,y-H-10,u+6,y-H],r[2]);
          b.rect(u,y-H+3,1,3,brass[5]);
        }
      }
    }
    return soften(b.canvas(),1.68);
  }

  function upperHall(l){
    const w=720,h=514,b=new Buf(w,h), s=l.seed+267,R=rng(s);
    const cave=l.id==='mine2', wood=l.id==='throne'||l.id==='burrow', web=l.id==='web', trees=l.id==='wild';
    const r=tint(l.r,ink,.29), c=tint(wood?cedar:l.r,l.sky[1],.35);
    const Y=h-59;
    if(trees||web){
      const leaves=trees?tint(green,ink,.64):tint(l.r,ink,.51);
      for(let i=-1;i<=12;i++){
        const x=i*60+17, y=Y-89+R.int(-48,43);
        woodCrown(b,x,y,71,55,leaves,i+s);
        const u=x+R.int(-53,61),v=Y-2+R.int(-36,16);
        b.noodle(u+26,y-52,u-31,y+38,u,v,12,4,r[1]);
        b.noodle(u+31,y-52,u-26,y+38,u+2,v,3,2,r[2]);
        woodCrown(b,u,v-21,61,34,leaves,x+s);
        if(web&&i%3===0)silk(b,u,v-67,53,x+s,c,true);
        for(let j=0;j<7;j++){
          const a=u+R.int(-46,46);
          ivy(b,a,v-19,R.int(13,62),s+a,leaves);
        }
      }
    } else if(cave) {
      b.rect(0,0,w,Y-23,r[1]);
      for(let j=0;j<3;j++){
        for(let x=-13;x<w+43;x+=R.int(7,28)){
          const h=R.int(18,73),m=x+R.int(-7,6),v=Y-j*23;
          b.poly([x-21,v-38,x+13,v-35,m+6,v+h*.42,m,v+h,x-3,v+h*.22],r[1+j%2]);
          b.path([x+13,v-36,m+6,v+h*.42,m,v+h],r[j+2]);
          if(R()<.17)b.line(x+3,v,m,v+h*.88,mix(r[3],crystalA[4],.35));
        }
      }
    }else if(wood) {
      b.rect(0,0,w,Y,r[1]);
      const timber=tint(cedar,r[2],.54);
      for(let i=0;i<6;i++) {
        const x=60+i*120;
        for(let j=0;j<2;j++){
          const a=Y-42-j*136, p=l.id==='throne'?l.sky[5]:brass[4];
          b.rect(x-53,a-118,106,119,r[2]);
          b.rect(x-19,a-78,38,61,p);b.ellipse(x,a-78,19,21,p);
          for(let k=-2;k<3;k++) b.rect(x+7*k-1,a-98,3,83,r[2]);
          for(let k=0;k<4;k++)b.rect(x-21,a-95+k*21,42,3,r[1]);
          halo(b,x,a-58,48,62,p,.43);
          beam(b,x-57,a+4,x,a-122,9,timber);beam(b,x+57,a+4,x,a-122,9,timber);
          beam(b,x-59,a-119,x+61,a-119,12,timber);
        }
        upright(b,x-59,Y+3,Y-13,15,timber,x+s);
      }
      carvedBeam(b,0,w,Y-34,18,{dim:1.67,p:12});
      if(l.id==='throne'){
        for(let j=0;j<28;j++)hallShield(b,j*26+8,Y-6,11,j%12,1.4);
      }else{
        for(let x=67;x<w;x+=155){
          chain(b,x,Y-21,x,Y+8,0,r,.76);haunch(b,x,Y+8,R.int(26,41),s+x,tint(red,r[0],.55));
        }
      }
    }else{
      b.rect(0,0,w,Y,r[1]);
      ashlar(b,0,w,Y+3,()=>7,s,{r,row:18,w:42});
      for(let j=0;j<6;j++){
        const x=j*120+60;
        for(let k=0;k<2;k++){
          const v=Y-97-157*k;
          b.ellipse(x,v,41,40,r[0]);b.rect(x-41,v,82,72,r[0]);
          b.ellipse(x,v,14,18,r[3]);b.rect(x-14,v,28,40,r[3]);
          for(let i=-2;i<3;i++)b.rect(x+i*5,v-21,3,62,r[1]);
          vaultArch(b,x,v,41,12,r,s+x,77);
          if(k===0)halo(b,x,v,75,92,l.sky[5],.23);
        }
        upright(b,x-59,Y,275,14,c,s+x);
        chain(b,x-58,Y-15,x+57,Y-35,R.int(18,46),tint(silver,ink,.45),.88);
      }
      lintel(b,w/2,Y+6,w,14,r);
    }
    if(!trees&&!web)for(let y=0;y<Y-32;y++){
      const a=smooth((Y-y-36)/285)*.91;
      if(a>0)for(let x=0;x<w;x++)b.set(x,y,mix(b.get(x,y),ink,a));
    }
    return soften(b.canvas(),1.36);
  }

  function highView(l,ex,eh,w,gy){
    const trees=l.id==='wild'||l.id==='web', covered=l.inside||trees;
    const seam=farY(gy-464+eh*.03);
    if(seam>-.1 && !l.inside){
      const tile=l.sheets.high||(l.sheets.high=gloomLate(upperSky(l),'skyDusk')), start=(G.t*1.6+ex*.02)%620;
      if(seam>tile.height){
        g.fillStyle=css(mix(l.sky[0],ink,.85));g.fillRect(0,0,w,seam-tile.height+1);
      }
      for(let x=-start;x<w;x+=620)g.drawImage(tile,farX(x),seam-tile.height);
    }
    if(covered && gy+eh*.56>155){
      const tile=l.sheets.roof||(l.sheets.roof=gloomLate(upperHall(l),'mid')),o=((ex*.53)%720+720)%720, y=farY(gy-214+eh*.56+59-tile.height);
      if(!trees&&y>0){g.fillStyle=css(ink);g.fillRect(0,0,w,Math.ceil(y));}
      for(let x=-o;x<w;x+=720)g.drawImage(tile,farX(x),y);
    }else if(l.id==='isles'&&gy>206){
      const tile=l.sheets.islands||(l.sheets.islands=upperIslands(l)), o=((ex*.16)%720+720)%720;
      for(let x=-o;x<w;x+=720)g.drawImage(tile,farX(x),farY(gy-453+eh*.14));
    }
  }

  /* ---------- Сборка земли ---------- */
  async function bake(step) {
    const name = LAND.theme || LAND.id;
    const [seed, sky, rock, lightHex, ground, defaults] = climates[name] || climates.inn;
    const l = {
      id: name, seed, sky: colours(sky), r: colours(rock), lit: '#' + lightHex,
      stone: hex('#' + lightHex), floor: ground, defaults: defaults.split(' '),
      w: LEVEL_W, y: new Int16Array(LEVEL_W), pits: PITS.filter(q => !q.noArt).sort((a,b) => a.x0 - b.x0),
      inside: ['mine2','prison','burrow','throne','bone'].includes(name),
      live: [], farLive: [], sites: [], sheets: {}
    };
    for (let x=0; x<l.w; x++) l.y[x] = round(heightAt(x));
    const a = { north: l };
    const softness = LAND.softness || [1.65,2,1.9,1.65,1.35];
    const focus=(b,j)=>softness[j]<=1?b.canvas():soften(b.canvas(),softness[j]);
    a.sky = a.skyDusk = focus(vault(l),0); await step(.11);
    for (const [j,key] of ['far','near','hill','mid'].entries()) {
      const rate = LAND.lays[j][0], w = Math.ceil(640 + max(0,l.w-620)*rate), y = j ? 268 : 332;
      const b = new Buf(w, y + 80);
      vista(l, b, j, y);
      const c = a[key] = focus(b,j+1);
      c.moons = b.moons; c.base = y; await step(.18 + j*.085);
    }
    /* Верхний ярус готов до первого подъёма на лестницу. При повороте
       телефона недостающее продолжение достроит highView. */
    if(l.inside||name==='wild'||name==='web') l.sheets.roof=gloomLate(upperHall(l),'mid');
    if(!l.inside&&V.gy>451) l.sheets.high=gloomLate(upperSky(l),'skyDusk');
    if(name==='isles'&&V.gy>206) l.sheets.islands=upperIslands(l);
    await step(.49);
    const back = new Buf(l.w, WORLD_UP + 245), front = new Buf(l.w, FRONT_H);
    if(name==='inn')innRelief(back);
    scenery(l, back); await step(.62);
    footingArt(l, front, back);
    if(name==='inn')innFooting(l,front,back);
    await step(.83);
    if(LAND.cutPits)for(const p of l.pits){
      pitBack(back,p,x=>WORLD_UP-round(heightAt(x)));
      pitFront(front,p,x=>FRONT_UP-round(heightAt(x)));
    }
    a.back = back.canvas(); a.front = front.canvas();
    a.dark = a.dark2 = soften(foreground(l).canvas(), 1.4);
    a.fog = veil(l).canvas(); await step(.92);
    return a;
  }

  return [bake, function animate(X, Y, w) {
    const l = W.north; if (!l) return;
    live(l, X, Y, w);
  }, function far(ex, eh, w, gy) { if (W.north) distant(W.north, ex, eh, w, gy); },
    (b,x,y,s)=>fieldHay(b,x,y,s,colours(climates.harvest[2])),
    (b,x,y,s)=>dummy({r:colours(climates.harvest[2])},b,x,y,s),
    (l,b,x,y,s,warm=false)=>(warm?twilightPine:skyPine)(l,b,x,y,s)
  ];
})();
