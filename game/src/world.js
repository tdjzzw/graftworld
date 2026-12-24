(() => {
  const W = 1280, H = 720;
  const sites = [
    [644,425,146,71,'Crownroot',0], [342,335,97,47,'Brasswake',1],
    [870,307,99,46,'Vesper Kiln',2], [1002,442,114,53,'Lantern Quay',3],
    [382,522,115,50,'Saffron Steps',4], [747,559,102,47,'Low Lantern',5],
    [587,258,71,33,'Moth Abbey',6], [1053,342,67,32,'Heron Reach',7],
    [186,412,76,36,'Glassfen',5], [261,253,62,28,'Bell Cairn',3],
    [459,226,58,26,'Rosebank',2], [728,229,59,27,'Needlewick',1],
    [1141,394,62,30,'Cinderwatch',2], [929,528,63,29,'Driftmarket',3],
    [502,591,68,32,'Mallowcap',6], [231,580,55,27,'Wren Fold',0],
    [119,499,49,22,'Saltglass',7], [1107,553,61,26,'Marrow Bar',1],
    [142,295,50,22,'Flax Haven',4], [949,233,46,20,'Pale Orchard',6],
    [366,190,42,18,'Tern Shelf',7], [794,177,42,18,'Foxfire',4],
    [166,204,40,17,'Nacre Point',3], [691,177,33,15,'Red Shoal',2]
  ].map(([x,y,rx,ry,name,biome], id) => ({id,x,y,rx,ry,name,biome, native:id%18, shelter:0.82+(id%7)*0.065}));
  const biomes = [
    ['#31534c','#687b53','#ceb96c','#f3c77f','crown orchard'],
    ['#3d5053','#818059','#b8a66e','#e3a654','brass cliffs'],
    ['#514753','#827065','#ca9e74','#e98b74','ochre kiln'],
    ['#304952','#59746a','#b5bd8c','#f6d68c','harbor village'],
    ['#3a5550','#898254','#c2bb76','#f4c375','terraced orchard'],
    ['#33545d','#698983','#abc9a2','#a6d9a7','tidal grove'],
    ['#50465d','#896c78','#bca285','#f4aeb0','flowering heath'],
    ['#3d5363','#75857e','#aed1af','#8ae4ca','salt grass']
  ];
  function rng(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525)+1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  for(const s of sites) {
    const random=rng(s.id*2259+124);
    s.profile=Array.from({length:44},(_,i)=>0.94+Math.sin(i*0.81+s.id)*.08+Math.sin(i*.34+s.id*2)*.09+random()*.11);
  }
  const anchor = s => ({x:s.x+(s.id===0?0:-s.rx*.10),y:s.y-s.ry*.15});
  function surface(s,x,y) {
    const ax=(x-s.x)/s.rx, ay=(y-s.y)/s.ry;
    const a=(Math.atan2(ay,ax)+Math.PI*2)%(Math.PI*2);
    return Math.hypot(ax,ay)<s.profile[Math.round(a/(Math.PI*2)*44)%44]*.91;
  }
  function curve(a,b,t) {
    const p=anchor(sites[a]), q=anchor(sites[b]);
    const dx=q.x-p.x, dy=q.y-p.y;
    const bow=Math.min(74,Math.hypot(dx,dy)*.29);
    return {x:p.x+dx*t+Math.sin(Math.PI*t)*dy*.10,y:p.y+dy*t+Math.sin(Math.PI*t)*bow};
  }
  function closest(x,y,radius=Infinity) {
    let best=Infinity, result=null;
    for(const s of sites) {
      const p=anchor(s);
      const d=Math.hypot(x-p.x,y-p.y);
      if(d<best&&d<=radius){best=d;result=s;}
    }
    return result;
  }
  globalThis.World={W,H,sites,biomes,rng,anchor,surface,curve,closest};
})();
