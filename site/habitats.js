// The normal scene for each primary type follows the PokéAPI type order (1–18).
// The overrides are art direction for this guide, not canonical encounter locations.
const defaults = [null, 'prairie', 'dojo', 'sky', 'mire', 'canyon', 'peak', 'dew', 'haunt',
  'alloy', 'hearth', 'lagoon', 'meadow', 'charge', 'prism', 'aurora', 'summit', 'eclipse', 'petals'];

// National numbers choose a setting for the species. IDs above 10000 select specific forms.
// A form with a different primary type cannot inherit an incompatible setting.
const settings = {
  grove: [19,20,52,53,108,133,161,162,190,216,217,234,263,264,288,300,301,327,352,424,427,428,
    504,505,572,573,585,586,659,676,731,732,733,734,735,759,760,765,819,820,899,924,925,10205],
  sleep: [39,40,143,163,164,174,287,289,293,431,432,446,648,775,10206,10238,10239],
  sky: [16,17,18,21,83,276,277,333,351,396,397,441,519,520,521,627,661,931],
  gale: [22,398,628,641,714,715,823,962,10212],
  impact: [57,67,68,107,297,448,532,533,534,675,701,739,740,766,802,870,889,979,992,1007,10170,
    10201,10226,10250,10251,10308],
  sludge: [88,89,109,110,316,317,434,435,568,569,944,945,10112,10113,10167,10207],
  dunes: [27,28,50,51,104,105,328,329,330,343,344,449,450,551,552,553,843,844,867,984,10218],
  geode: [74,75,76,95,299,337,338,377,476,524,525,526,703,719,774,793,805,932,933,934,969,970,10109,10110,10111],
  silk: [46,47,48,49,167,168,268,269,292,313,314,402,414,543,544,545,595,596,617,736,737,738,795,824,825,826,
    917,918,954,988,10213],
  spirit: [92,93,200,355,356,425,426,442,477,607,608,609,708,709,781,854,855,864,897,987,10125,10173],
  foundry: [208,304,305,306,436,437,599,600,601,679,680,681,801,808,809,863,878,879,965,966,968,1000,10161,10224],
  // Fire ranges from small woodland campfires to volcanic eruptions, sun flares and spectral blue flame.
  volcano: [5,6,126,156,157,218,219,244,257,322,323,324,392,467,485,500,555,631,721,727,776,851,910,936,
    1020,10078,10196,10229,10230,10274],
  solar: [59,77,78,146,250,256,391,514,662,663,668,741,815,994,10013,10035,10210],
  soulfire: [38,655,806,911,937,10034,10115,10149,10233],
  // Freshwater, inshore shallows, coral depths and rough open water.
  brook: [54,55,60,61,62,79,80,118,119,129,158,159,160,183,184,186,194,195,199,245,258,259,260,270,271,272,
    318,339,340,341,342,349,350,418,419,501,515,516,535,536,537,550,580,581,647,656,657,658,751,752,
    816,817,833,912,913,914,977,1009,10273],
  reef: [72,73,90,91,116,117,120,121,170,171,211,222,223,224,226,230,366,367,368,369,370,456,457,458,
    489,490,564,565,592,593,594,692,693,746,771,779,846,847,960,961,976],
  breaker: [9,87,99,130,131,279,319,320,321,382,395,503,730,788,818,834,882,883,902,964,10014,10116,10117,
    10127,10197,10203,10236,10294],
  // Flower-bearing plants, grassland seedlings, tropical creepers and ancient trees.
  bloom: [2,44,45,153,154,182,188,189,192,315,406,407,420,421,492,547,548,549,753,754,761,762,763,829,830,
    907,908,10282],
  jungle: [3,69,70,71,103,114,252,253,254,274,275,285,286,357,388,389,455,465,497,511,512,590,591,597,598,652,
    722,723,724,755,756,787,810,811,812,930,986,1012,1013,1017,1019,10195],
  storm: [26,125,135,145,181,243,309,310,404,405,466,523,642,785,807,836,880,881,894,923,940,941,1021,
    10011,10199,10304],
  grid: [81,82,100,101,137,233,462,474,479,602,603,604,777,796,848,849,871,989,1008,10080,10083,10305],
  charge: [10100,10231,10232],
  mind: [65,96,97,150,201,386,475,561,574,575,576,605,606,678,720,789,790,792,800,10169],
  dawn: [63,64,177,178,196,249,251,358,433,480,481,482,494,786,791,898,955,956,10155,10157,10240],
  prism: [10044,10156],
  glacier: [124,238,361,362,378,471,478,582,583,584,615,712,713,866,872,991,10101,10102,10168,10178,10243],
  aurora: [459,460,698,699,10103,10104,10193],
  rift: [380,381,384,483,484,487,643,644,646,718,885,886,887,895,1005,1024,10309],
  vortex: [147,148,704,705,706,978,10041,10077],
  summit: [149,334,493,10006,10275],
  neon: [198,215,430,461,509,510,559,560,624,625,827,828,862,942,943,983,993,10091,10092,10093,10107,10108,10174,10175],
  moonpool: [35,36,173,176,468,716,888,985,1006,10278],
  // Habitats shared across types still use each form's own moving weather.
  lagoon: [399,400,852,853,10252],
  prairie: [10069],
  dojo: [10191,10227],
  mire: [10253],
  peak: [10244],
  haunt: [10194],
  alloy: [486,649,772,773,995,1010,1022,10241,10242],
  dew: [10198],
  petals: [10162,10163],
};
const byId = new Map();
for (const [scene, ids] of Object.entries(settings)) {
  for (const id of ids) byId.set(id, scene);
}
export function sceneFor(species, form) {
  const main = form.types[0];
  return byId.get(form.id) || (main === species.types[0] && byId.get(species.id)) || defaults[main];
}

// Coordinates use a square of 480 logical pixels. The canvas stays behind the still artwork.
const TAU = Math.PI * 2;
const { sin, cos, PI } = Math;
const wrap = n => n - Math.floor(n);

// Sample three scales of rising, wind-distorted noise into a small transparent heat map.
// Only fire-bearing forms allocate it. Interpolation on the main canvas softens the flame tips.
function fireField(random, scene, secondary) {
  const width=192, height=96;
  const layer=document.createElement('canvas');
  layer.width=width;
  layer.height=height;
  const ctx=layer.getContext('2d');
  const frame=ctx.createImageData(width,height);
  const pixels=frame.data;
  const field=Float32Array.from({length:256*256},random);
  function noise(x,y) {
    const i=Math.floor(x), j=Math.floor(y);
    const left=i & 255, right=(i+1) & 255, top=(j & 255)<<8, bottom=((j+1) & 255)<<8;
    const a=x-i, b=y-j;
    const near=field[top+left]*(1-a)+field[top+right]*a;
    const far=field[bottom+left]*(1-a)+field[bottom+right]*a;
    return near+(far-near)*b;
  }

  const blue=scene==='soulfire';
  const power=secondary ? .44 : scene==='hearth' ? .68 : scene==='solar' ? .73 : 1;
  const heights=Float32Array.from({length:width},(_,x)=>{
    const u=x/width;
    const left=Math.exp(-(((u-.075)/.19)**2));
    const right=Math.exp(-(((u-.95)/.18)**2));
    return power*(.22+.91*left+(scene==='hearth' ? .42 : .78)*right);
  });

  return time=>{
    let i=0;
    for(let y=0;y<height;y++) {
      const rise=(height-y)/height;
      const drift=sin(time*2+rise*6)*rise*9;
      const fade=Math.min(1,rise*6,(1-rise)*9);
      for(let x=0;x<width;x++,i+=4) {
        const u=x+drift;
        const curl=noise(u*.045,y*.03+time*1.37)-.5;
        const n=noise(u*.104+curl*1.5,y*.039+time*2.2);
        const detail=noise(u*.24+curl*2.8,y*.093+time*5.1);
        const heat=(.35+n*.69+detail*.23+curl*.45-rise/heights[x]);
        if(heat<=0) { pixels[i+3]=0; continue; }
        pixels[i]=blue ? 28+heat*heat*190 : 255;
        pixels[i+1]=blue ? 78+heat*280 : 24+heat*265;
        pixels[i+2]=blue ? 255 : 4+heat*heat*122;
        pixels[i+3]=Math.min(208,heat*405)*fade;
      }
    }
    ctx.putImageData(frame,0,0);
    return layer;
  };
}

function weather(ctx, scene, form) {
  // Stable phases and trajectories keep the same form recognizable on return.
  let seed = form.id * 2654435761 >>> 0;
  const random = () => (seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296;
  const particles = Array.from({length:64}, () => ({
    x:random(), y:random(), a:random()*TAU, speed:0.6+random()*0.85, size:0.52+random()*0.75,
  }));
  const [main, secondary] = form.types;
  const energy = Math.min(1.4, 0.7 + form.stats[5]/250 + form.stats[1]/450);
  const blue = scene === 'soulfire';
  const gold = scene === 'solar' || scene === 'dawn' || scene === 'summit';
  const fire = blue ? '#208aff' : '#ff5b0a';
  const heat = blue ? '#9bfaff' : '#ffcf4b';
  const lights = new Map();

  // Cache the soft light sprites. Rendering many large shadow blurs every frame is expensive on phones.
  function light(x,y,r,color,opacity) {
    if (!lights.has(color)) {
      const sprite = document.createElement('canvas');
      sprite.width = sprite.height = 96;
      const brush = sprite.getContext('2d');
      const ramp = brush.createRadialGradient(48,48,0,48,48,48);
      ramp.addColorStop(0,color);
      ramp.addColorStop(.38,color+'73');
      ramp.addColorStop(1,color+'00');
      brush.fillStyle = ramp;
      brush.fillRect(0,0,96,96);
      lights.set(color, sprite);
    }
    ctx.globalAlpha = opacity;
    ctx.drawImage(lights.get(color),x-r,y-r,r*2,r*2);
  }
  function dot(x,y,r,color,opacity) {
    ctx.beginPath();
    ctx.arc(x,y,r,0,TAU);
    ctx.fillStyle = color;
    ctx.globalAlpha = opacity;
    ctx.fill();
  }
  function line(color,width,alpha) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.globalAlpha = alpha;
    ctx.stroke();
  }
  function glowLine(color,alpha,width=1.5) {
    line(color,width*9,alpha*.09);
    line(color,width*4,alpha*.3);
    line(color,width*1.8,alpha*.65);
    line('#fff',width,alpha);
  }
  function sparkle(x,y,r,color,alpha) {
    light(x,y,r*2.4,color,alpha*.8);
    ctx.beginPath();
    ctx.moveTo(x-r*.7,y);
    ctx.quadraticCurveTo(x,y,x,y-r);
    ctx.quadraticCurveTo(x,y,x+r*.7,y);
    ctx.quadraticCurveTo(x,y,x,y+r);
    ctx.quadraticCurveTo(x,y,x-r*.7,y);
    ctx.fillStyle = '#fff';
    ctx.globalAlpha = alpha;
    ctx.fill();
  }

  function sparks(t,n,color,twinkle=false) {
    for (let i=0;i<n;i++) {
      const p = particles[i];
      const v = wrap(p.y+t*p.speed*(twinkle ? .065 : .21));
      const x = p.x*480 + sin(t*p.speed+p.a)*21;
      const y = 448-v*440;
      const alpha = sin(PI*v)*(.67+.32*sin(t*3+p.a));
      if (twinkle && i%3===0) sparkle(x,y,p.size*9,color,alpha);
      else {
        light(x,y,p.size*11,color,alpha);
        dot(x,y,p.size*1.85,'#fff7d8',alpha);
      }
    }
  }

  const burning = main===10 || secondary===10 ? fireField(random,scene,main!==10) : null;
  function flames(t,small) {
    ctx.globalCompositeOperation='screen';
    const strength=small ? .42 : .72;
    for (let i=0;i<6;i++) {
      const x=i%2 ? 474-26*i : 18+28*i;
      light(x,355+17*cos(t*3.1+i),96+16*sin(i+t*4),fire,strength*(.7+.2*sin(i+t*4)));
    }
    ctx.globalAlpha=small ? .72 : .98;
    ctx.drawImage(burning(t),0,166,480,260);
    sparks(t,small ? 12 : 47,heat);
  }

  function bubbles(t,n,color,toxic=false) {
    for (let i=0;i<n;i++) {
      const p = particles[i];
      const rise = wrap(p.y+t*p.speed*(toxic ? .14 : .17));
      const y = 438-rise*(toxic ? 320 : 470);
      const x = p.x*480 + 14*sin(p.a+t*1.7+rise*5);
      const radius = (2+7*p.x)*p.size*(.56+rise)*(toxic ? 1.6 : 1);
      const a = sin(rise*PI);
      light(x,y,radius*2,color,a*.52);
      ctx.beginPath();
      ctx.arc(x,y,radius,0,TAU);
      line(color,1.15,a*.79);
      ctx.beginPath();
      ctx.arc(x,y,radius*.71,3.8,4.95);
      line('#eeffff',1.65,a);
      dot(x+.4*radius,y+.45*radius,1,'#fff',a*.8);
    }
  }
  function water(t,small) {
    const deep = scene==='reef';
    const rough = scene==='breaker' || scene==='vortex';
    ctx.globalCompositeOperation='screen';
    if (!small && deep) {
      for (let i=0;i<5;i++) {
        const x = 140+i*60+28*sin(t+i);
        const band = ctx.createLinearGradient(0,0,0,380);
        band.addColorStop(0,'#a4ffff85');
        band.addColorStop(1,'#6ae9ff00');
        ctx.beginPath();
        ctx.moveTo(x,-10);ctx.lineTo(x+24,-10);
        ctx.lineTo(x-115+60*sin(t*.75+i),380);ctx.lineTo(x-235+60*sin(t*.75+i),380);
        ctx.fillStyle=band;ctx.globalAlpha=.4;ctx.fill();
      }
    }
    const amp = small ? 6 : rough ? 21 : deep ? 5 : 11;
    for (let j=0;j<(small ? 2 : 4);j++) {
      const y = 328 + j*19;
      ctx.beginPath();
      for (let x=-5;x<=490;x+=5) {
        const wave = sin(x*.026+t*(1.65+j*.35)+j)*amp + cos(x*.047-t*1.6+j)*amp*.48;
        ctx.lineTo(x,y+wave);
      }
      glowLine('#4adfff',deep ? .23 : .57,1.1+j*.27);
      ctx.lineTo(490,435);ctx.lineTo(-5,435);
      const surface = ctx.createLinearGradient(0,y-amp,0,y+35);
      surface.addColorStop(0,'#48dfff');
      surface.addColorStop(1,'#068eff00');
      ctx.fillStyle=surface;ctx.globalAlpha=deep ? .12 : .45;ctx.fill();
    }
    if (!small && !deep) {
      for (let i=0;i<8;i++) {
        const p=particles[i], a=wrap(t*.56+p.y);
        ctx.beginPath();
        ctx.ellipse(p.x*480,320+p.size*54,5+64*a,2+10*a,0,0,TAU);
        line('#ceffff',1.9-a,sin(PI*a)*.8);
      }
    }
    bubbles(t,small ? 8 : deep ? 46 : 23,'#92efff');
  }

  // Leaves tumble around two axes while crosswinds displace each falling path.
  function foliage(t,n,petals=false) {
    const colors = petals ? ['#ff91c8','#fff0e7','#ff7cad'] :
      scene==='dojo' ? ['#ff521a','#fca424','#ff924c'] : ['#cdf743','#6cdb41','#c2ee87'];
    for (let i=0;i<n;i++) {
      const p = particles[i];
      const v = wrap(p.y+t*.155*p.speed);
      const sway = sin(p.a+t*1.55+v*4);
      const x = wrap(p.x+v*.34)*520 - 20 + sway*34;
      const y = v*474 - 20;
      const size = (petals ? 9 : 14)*p.size;
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(p.a + t*p.speed*1.85 + sway*.6);
      ctx.scale(size,size*(.22+.78*Math.abs(sin(p.a+t*2))));
      ctx.globalAlpha = Math.min(1,sin(PI*v)*2.5);
      ctx.beginPath();ctx.moveTo(-1,0);
      ctx.quadraticCurveTo(.15,-.95,1,0);
      ctx.quadraticCurveTo(-.15,.94,-1,0);
      ctx.fillStyle=colors[i%3];ctx.fill();
      ctx.beginPath();ctx.moveTo(-1,0);ctx.quadraticCurveTo(.15,.22,1,0);
      ctx.quadraticCurveTo(-.15,.94,-1,0);
      ctx.fillStyle=petals ? '#e846974f' : '#0a590d80';ctx.fill();
      ctx.restore();
    }
  }
  function grass(t,small) {
    if (!small && ['meadow','bloom','jungle','grove','prairie'].includes(scene)) {
      const blades = ctx.createLinearGradient(0,335,0,429);
      blades.addColorStop(0,'#d7fa49');blades.addColorStop(.6,'#52a927');blades.addColorStop(1,'#14500d00');
      ctx.fillStyle=blades;ctx.globalAlpha=.72;
      ctx.beginPath();
      for (let i=0;i<96;i++) {
        const p=particles[i%64],x=i*5,y=425-p.y*20;
        const bend=14+sin(x*.02+t*2)*14;
        const h=32+p.speed*23;
        ctx.moveTo(x-4,y);
        ctx.quadraticCurveTo(x,y-h*.58,x+bend,y-h);
        ctx.quadraticCurveTo(x+8,y-h*.58,x+5,y);
      }
      ctx.fill();
    }
    foliage(t,small ? 7 : 24);
    if (scene==='bloom') foliage(t+.85,14,true);
    sparks(t,small ? 5 : 14,'#edff77',true);
  }
  function psychic(t,small) {
    const tint = gold ? '#ffd277' : scene==='mind' ? '#a584ff' : '#fe79df';
    ctx.globalCompositeOperation='screen';
    for (let j=0;j<(small ? 3 : 6);j++) {
      const q=wrap(t*(scene==='mind' ? .36 : .27)+j/(small ? 3 : 6));
      const r=41+q*288;
      const tilt=sin(t*.72+j)*.19;
      ctx.beginPath();
      ctx.ellipse(240,208,r,r*(.8+.11*cos(t*.9+j)),tilt,0,TAU);
      glowLine(tint,sin(PI*q)*(small ? .43 : .82),1.2+q);
    }
    for(let j=0;j<3;j++) {
      ctx.beginPath();
      for (let x=0;x<=480;x+=4) {
        const y=230+74*sin(x*.013+t*1.6+j*.38)+40*cos(x*.021-t*1.17+j*.12);
        ctx.lineTo(x,y);
      }
      glowLine(tint,.55-j*.13,1.35);
    }
    sparks(t,small ? 6 : 26,tint,true);
  }

  // Lightning follows a branching path and a soft pulse envelope, without flashing the whole card.
  function storm(t,small) {
    const color = scene==='grid' ? '#76edff' : '#ffd83a';
    ctx.globalCompositeOperation='screen';
    const period=scene==='storm' ? 2.35 : 2.9;
    for(let j=0;j<(small ? 1 : 3);j++) {
      const phase=(t/period+j*.36);
      const a=wrap(phase);
      if(a>.44) continue;
      const opacity=sin(PI*a/.44)**2;
      const start=particles[(Math.floor(phase)*7+j*11)%64];
      const sx=(j%2 ? 480 : 0) + (j%2 ? -1 : 1)*(32+start.x*124);
      const sy=j===2 ? 365 : -10;
      ctx.beginPath();ctx.moveTo(sx,sy);
      for(let k=1;k<=14;k++) {
        const p=particles[(k*5+j+Math.floor(phase))%64];
        const x=sx+(p.x-.5)*63+sin(p.a+t*7)*6;
        const y=sy+(j===2 ? -1 : 1)*k*(14+p.size*2);
        ctx.lineTo(x,y);
        if (k%4===0) {
          const b=x+(p.x>.5 ? 42 : -42);
          ctx.lineTo(b,y+12);ctx.lineTo(b-11,y+30);ctx.lineTo(b+15,y+58);
          ctx.moveTo(x,y);
        }
      }
      glowLine(color,opacity,2.3);
      light(sx,sy+90,130,color,opacity*.43);
    }
    sparks(t,small ? 8 : 25,color,true);
  }

  function gust(t,small,color='#ddf5ff') {
    for (let i=0;i<(small ? 4 : 10);i++) {
      const p=particles[i], u=wrap(t*p.speed*.36+p.x);
      const x=860*u-210, y=38+p.y*315+30*sin(t+p.a);
      ctx.beginPath();ctx.moveTo(x,y);
      ctx.quadraticCurveTo(x-83,y+49,x-196,y+4);
      line(color,1.2*p.size,sin(PI*u)*.67);
      ctx.quadraticCurveTo(x-64,y+37,x,y);
      ctx.fillStyle=color;ctx.globalAlpha=sin(PI*u)*.17;ctx.fill();
    }
  }
  function shards(t,n,color,ice=false) {
    for(let i=0;i<n;i++) {
      const p=particles[i];
      const v=wrap(t*.12*p.speed+p.y);
      const x=p.x*490+19*sin(t+p.a),y=ice ? v*470 : 415-370*v;
      ctx.save();
      ctx.translate(x,y);ctx.rotate(t*.95*p.speed+p.a);
      ctx.scale(p.size,p.size);
      ctx.globalAlpha=sin(PI*v)*.92;
      ctx.beginPath();ctx.moveTo(0,-13);ctx.lineTo(7,-2);ctx.lineTo(1,11);
      ctx.lineTo(-5,3);ctx.closePath();ctx.fillStyle=color;ctx.fill();
      ctx.beginPath();ctx.moveTo(0,-13);ctx.lineTo(1,11);ctx.lineTo(-5,3);
      ctx.fillStyle=ice ? '#fbffff' : '#2a243890';ctx.fill();
      ctx.restore();
    }
  }
  function snow(t,n) {
    for(let i=0;i<n;i++) {
      const p=particles[i], a=wrap(p.y+t*.14*p.speed);
      const x=wrap(p.x+a*.18)*500+sin(t+p.a)*16-10;
      dot(x,a*467,2.8*p.size,'#fff',sin(PI*a)*.92);
      if(i%5===0) light(x,a*467,12*p.size,'#b6eaff',.62*sin(PI*a));
    }
  }
  function streaks(t,n,color,radial) {
    for (let i=0;i<n;i++) {
      const p=particles[i];
      const k=wrap(p.x+t*(radial ? .87 : .38)*p.speed);
      const a=p.a+t*.05;
      const x=radial ? 240+cos(a)*(45+k*340) : 650*p.y+140-k*560;
      const y=radial ? 230+sin(a)*(45+k*340) : k*460-60;
      const len=p.size*(radial ? 96 : 68);
      ctx.beginPath();ctx.moveTo(x,y);
      ctx.lineTo(x+(radial ? -cos(a)*len : len),y+(radial ? -sin(a)*len : -len*.82));
      glowLine(color,sin(PI*k)*.75,p.size*1.4);
      light(x,y,10,color,sin(PI*k)*.95);
    }
  }

  function spirits(t,n) {
    ctx.globalCompositeOperation='screen';
    for(let i=0;i<n;i++) {
      const p=particles[i], k=wrap(p.y+t*.12);
      const x=p.x*480+36*sin(t*1.5+p.a),y=410-k*386;
      light(x,y,45*p.size,'#9e66ff',.89*sin(PI*k));
      ctx.beginPath();ctx.moveTo(x,y);
      ctx.bezierCurveTo(x-28,y-19,x+28,y-29,x+20*sin(t*3+p.a),y-72);
      ctx.bezierCurveTo(x+12,y-24,x-2,y-10,x,y);
      ctx.globalAlpha=.82*sin(PI*k);ctx.fillStyle='#79dfff';ctx.fill();
      light(x,y-5,13,'#bcffff',sin(PI*k));
    }
  }
  function shadow(t,n) {
    if (scene==='neon') {
      for(let i=0;i<n;i++) {
        const p=particles[i], y=wrap(p.y+t*.78*p.speed)*500;
        const x=p.x*520-y*.074;
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+2,y-26);
        line('#97caff',1.2,p.size*.5);
      }
    } else {
      for(let i=0;i<n/2;i++) {
        const p=particles[i],y=wrap(p.y+t*.095)*400;
        light(p.x*480+sin(t+p.a)*32,424-y,98*p.size,'#130b23',sin(PI*y/400)*.85);
      }
    }
    sparks(t,n/2,scene==='neon' ? '#fe4fb9' : '#ff3861');
  }
  function effect(type,t,small) {
    ctx.save();
    switch(type) {
      case 1:
        if (scene==='grove') foliage(t*.7,8);
        else if (scene==='prairie') gust(t*.62,true,'#ffe298');
        sparks(t,small ? 10 : 34,'#ffda79',true);break;
      case 2:
        if (scene==='dojo') foliage(t,12);
        streaks(t,small ? 6 : 21,'#ff7135',true);break;
      case 3:
        gust(t*(scene==='gale' ? 1.55 : 1),small);
        if (!small) sparks(t,14,'#9edcff');break;
      case 4:
        bubbles(t,small ? 9 : 31,scene==='sludge' ? '#baff4a' : '#db83ff',true);break;
      case 5:
        gust(t,small,'#ffd79a');sparks(t,small ? 10 : 40,'#ffb554');break;
      case 6:
        shards(t,small ? 6 : 19,scene==='geode' ? '#ffbf6a' : '#c1a492');
        if (!small) sparks(t,19,'#ffbb68',true);break;
      case 7:
        sparks(t*.7,small ? 15 : 44,'#c8ff2f',true);
        if (!small && scene==='dew') foliage(t*.76,9);break;
      case 8: spirits(t,small ? 4 : 13);break;
      case 9:
        shards(t,small ? 6 : 17,'#9dbadc');
        streaks(t,small ? 3 : 13,scene==='foundry' ? '#ff933b' : '#79edff',false);break;
      case 10: flames(t,small);break;
      case 11: water(t,small);break;
      case 12: grass(t,small);break;
      case 13: storm(t,small);break;
      case 14: psychic(t,small);break;
      case 15:
        snow(t,small ? 18 : 60);
        if (scene==='glacier') shards(t,9,'#84e7ff',true);break;
      case 16:
        if (scene==='vortex') water(t,true);
        streaks(t,small ? 5 : 15,gold ? '#ffd369' : '#77caff',false);
        if (!small) gust(t,true,'#e4bcff');break;
      case 17: shadow(t,small ? 14 : 46);break;
      case 18:
        if (scene!=='moonpool') foliage(t,small ? 8 : 21,true);
        sparks(t,small ? 14 : 38,'#ff99db',true);break;
    }
    ctx.restore();
  }

  return seconds => {
    const t=seconds*energy;
    ctx.clearRect(0,0,480,480);
    if (secondary) effect(secondary,t*.85+1.25,true);
    effect(main,t,false);
  };
}

export function mountScene(host, species, form) {
  const scene=sceneFor(species,form);
  host.dataset.scene=scene;
  host.style.backgroundImage='url("scenes/'+scene+'.webp?v=3")';
  const canvas=host.querySelector('canvas');
  const ctx=canvas.getContext('2d');
  if (!ctx) return () => {};
  const paint=weather(ctx,scene,form);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let visible=true, disposed=false, frame=0, last=0, elapsed=0;
  const control=form.id===6 ? host.parentElement.querySelector('.pose-control') : null;
  const dialog=control?.closest('dialog');
  let player, requested=false;

  // Share the weather clock so there are no extra timers when the card is hidden.
  async function loadPlayer() {
    requested=true;
    try {
      const { createPlayer }=await import('./charizard.js');
      if (!disposed) player=createPlayer(control);
    } catch (error) {
      console.warn('动作加载失败，保留原插画',error);
    }
  }

  function resize() {
    if (disposed) return;
    // Bound GPU memory on high-density devices. A new size clears the bitmap.
    const ratio=Math.min(devicePixelRatio || 1,2);
    canvas.width=Math.min(800,Math.round(host.clientWidth*ratio));
    canvas.height=Math.min(800,Math.round(host.clientHeight*ratio));
    ctx.setTransform(canvas.width/480,0,0,canvas.height/480,0,0);
    ctx.lineJoin='round';
    ctx.lineCap='round';
    paint(elapsed);
  }
  function tick(now) {
    if (!last) last=now;
    const delta=now-last;
    if (delta>=1000/30-1) {
      const seconds=Math.min(100,delta)/1000;
      elapsed+=seconds;
      last=now;
      paint(elapsed);
      if (dialog?.dataset.mode==='normal') {
        if (!requested) loadPlayer();
        player?.(seconds);
      }
    }
    frame=requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last=0;
    if (!disposed && !reduced.matches && !document.hidden && visible) frame=requestAnimationFrame(tick);
  }
  const resizeObserver=new ResizeObserver(resize);
  resizeObserver.observe(host);
  const observer='IntersectionObserver' in window ? new IntersectionObserver(entries=>{
    visible=entries[entries.length-1].isIntersecting;
    sync();
  }) : null;
  observer?.observe(host);
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
  resize();
  sync();
  return () => {
    disposed=true;
    cancelAnimationFrame(frame);
    observer?.disconnect();
    resizeObserver.disconnect();
    reduced.removeEventListener('change',sync);
    document.removeEventListener('visibilitychange',sync);
  };
}
