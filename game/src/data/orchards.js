(() => {
  // Fruit, seasonal yield, disease resistance, preferred season (zero-based), blossom.
  const species=[
    ['Moonpear',5,.12,2,'#ffd79e'],['Brass Apple',4,.27,5,'#ffba76'],
    ['Ember Fig',5,.07,7,'#e8978b'],['Lantern Plum',6,.09,4,'#f6a2ab'],
    ['Saffron Quince',4,.28,3,'#eaca73'],['Salt Cherry',4,.37,0,'#ed999f'],
    ['Abbey Medlar',5,.18,10,'#daba9f'],['Heron Lime',5,.31,8,'#abdd9e'],
    ['Glassberry',6,.11,6,'#a8efda'],['Bell Peach',5,.22,1,'#ffb9a2'],
    ['Rose Guava',5,.21,5,'#f7a6ac'],['Needle Citron',4,.39,9,'#cddd88'],
    ['Cinder Apricot',6,.10,7,'#ef976c'],['Drift Damson',4,.29,8,'#d4ace1'],
    ['Mallow Sloe',4,.33,11,'#bca7dd'],['Wren Loquat',5,.13,4,'#f6c286'],
    ['Saltglass Olive',3,.47,0,'#a7bc88'],['Marrow Mulberry',6,.08,9,'#cd87aa']
  ].map(([name,yieldBase,resistance,peak,color])=>({name,yieldBase,resistance,peak,color}));

  // Independent recipe axes. Every technique fits every scion.
  const cuts=[
    ['Whip',0,.04,1],['Cleft',2,.14,2],['Bark',1,.02,2],
    ['Saddle',0,.00,0],['Bridge',2,.20,1],['Inlay',1,.08,0]
  ];
  const bindings=[
    ['Linen',0,.00,0],['Copper',1,.08,1],['Kelp',-1,-.09,0],
    ['Wax',0,-.16,2],['Rush',2,.16,0],['Wool',-1,-.12,-1]
  ];
  const grafts=cuts.flatMap(([cut,cy,cr,ct])=>bindings.map(([wrap,wy,wr,wt])=>({
    name:cut+' / '+wrap,yieldBonus:cy+wy,permeability:1+cr+wr,delay:Math.max(1,2+ct+wt)
  })));

  // The moon changes yield and blight velocity for every live root.
  const seasons=[
    ['Saltwake',0,.74],['Kite Rain',1,.86],['Tide Bloom',2,1.03],['Gold Pollen',2,1.10],
    ['High Canopy',1,1.32],['Honey Wind',2,1.36],['Bluewater',0,1.23],['Red Rot',1,1.54],
    ['Torchfall',1,1.15],['Moon Pick',2,.96],['Ash Harvest',0,.88],['Still Salt',-1,.69]
  ].map(([name,yieldBonus,spread])=>({name,yieldBonus,spread}));

  // Each treatment has a different mixture of persistent resistance, cleaning and yield cost.
  const tools=[
    ['Copper knife',.14,.10,0],['Salt wash',.30,.13,1],['Reed splint',.08,.28,0],
    ['Resin seal',.10,.43,2],['Chalk dust',.18,.18,0],['Charcoal wrap',.24,.33,1],
    ['Frost wax',.14,.52,2],['Moth veil',.12,.30,0],['Rain shunt',.32,.17,1],
    ['Tide brace',.06,.41,0],['Ash poultice',.38,.15,2],['Moon splint',.28,.38,1]
  ].map(([name,clean,shield,cost])=>({name,clean,shield,cost}));

  function orchard(island,speciesId,graftId,seasonId) {
    const fruit=species[speciesId],graft=grafts[graftId],season=seasons[seasonId];
    const peakDistance=Math.abs(seasonId-fruit.peak);
    const inSeason=Math.min(peakDistance,12-peakDistance)<=1?2:0;
    const microclimate=(World.sites[island].biome+speciesId+graftId+seasonId)%4;
    return {
      yieldBase:Math.max(2,fruit.yieldBase+graft.yieldBonus+season.yieldBonus+inSeason+(microclimate===0?1:0)),
      spread:graft.permeability*season.spread*World.sites[island].shelter*(1-fruit.resistance)*(1+microclimate*.06),
      delay:graft.delay,
      color:fruit.color
    };
  }
  const dimensions=[World.sites.length,species.length,grafts.length,seasons.length];
  globalThis.Orchards={species,grafts,seasons,tools,orchard,dimensions,total:dimensions.reduce((n,k)=>n*k,1)};
})();
