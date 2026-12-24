(() => {
  // Name, scion species, fruit quantity, delivery island, payment in clean stock.
  const orders=[
    ['First basket',0,4,3,1],['Kiln breakfast',1,4,2,1],
    ['Quince for the ferries',4,4,0,2],['Pilgrim’s preserve',6,5,6,1],
    ['Supper at Glassfen',8,6,8,2],['The cinder feast',12,5,12,1],
    ['Lantern supper',0,6,3,2],['Saltwake picnic',5,5,5,1],
    ['A spoon of embers',2,6,19,1],['Needlewick bitters',11,5,11,2],
    ['Peaches for the cairn',9,7,9,2],['Marshland cordial',7,6,16,1],
    ['Bell and rose',10,6,10,2],['Wren Fold festival',15,7,15,2],
    ['Still Salt tapenade',16,5,20,2],['Mulberry watch',17,9,21,3],
    ['A quilt of plums',3,8,22,3],['Market damson jam',13,8,13,3],
    ['Sloe for the keeper',14,8,14,3],['Crownroot’s second bell',0,9,0,3],
    ['Three sails at dawn',1,7,23,3],['Lanterns in blossom',3,9,7,3],
    ['Last kiln baking',2,10,17,3],['The archipelago table',4,11,18,4]
  ].map(([name,species,count,dock,reward],id)=>({id,name,species,count,dock,reward}));
  // Each strain weights strict graph-degree preference with a different tiebreak
  // and changes the source dose, transit speed, and interval of the next strike.
  const patterns=[
    ['Crown Creep',.125,.38,4,1],['Rose Rust',.136,.34,5,4],['Ferry Soot',.147,.31,4,7],
    ['Lacquer Mold',.153,.34,6,2],['Moon Mildew',.119,.40,5,9],['Copper Rot',.165,.30,4,5],
    ['Lichen Wake',.130,.43,6,8],['Rind Black',.159,.35,5,11],['Brine Thread',.142,.33,4,14],
    ['Low Violet',.123,.45,5,17],['Marsh Oath',.154,.37,5,20],['Wax Crack',.148,.39,4,23],
    ['Red Lantern',.179,.32,5,3],['Night Spore',.157,.38,4,6],['False Bloom',.138,.42,6,10],
    ['Ocher Seam',.164,.37,4,13],['Black Sap',.168,.36,5,16],['Orchard Pox',.183,.33,5,19],
    ['Tern Canker',.171,.39,4,22],['Ash Lace',.147,.45,5,0],['Grove Grief',.182,.35,6,12],
    ['Fruit Shadow',.173,.39,4,15],['Needleburn',.186,.33,5,18],['Last Root',.193,.42,4,21]
  ].map(([name,speed,dose,interval,bias])=>({name,speed,dose,interval,bias}));
  globalThis.Contracts={orders,patterns,chapterLength:3,seasonLength:12};
})();
