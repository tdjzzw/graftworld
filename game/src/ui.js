(() => {
  const {sites,anchor}=World;
  const {species,grafts,seasons,tools,orchard,dimensions,total}=Orchards;
  const {orders,patterns}=Contracts;
  const {label,caps,panel,line,ellipse,glow,polygon,insignia}=Art;
  const {number,pressure,hint}=Sim;
  const ink='#f9e7bc', pale='#bbd9d3', gold='#ffd190', rose='#f6a2b3';
  const keyHelp='CLICK WATER TO SAIL  /  ARROW KEYS MOVE  /  LAND NEAR THE ORCHARD TO ACT';
  function strap(ctx,text,x,y,right=1236) {
    caps(ctx,text,x,y,11,gold,1.8);
    line(ctx,[[x,y+10],[right,y+10]],'#d7b3956a',1);
  }
  function readable(ctx,text,x,y,max,size=15,color=pale,lineHeight=21) {
    const words=text.split(' '); let row='';
    ctx.font='500 '+size+'px sans-serif';
    for(const word of words){
      if(row&&ctx.measureText(row+' '+word).width>max){
        label(ctx,row,x,y,size,color,'sans-serif',500);row=word;y+=lineHeight;
      } else row+=(row?' ':'')+word;
    }
    if(row)label(ctx,row,x,y,size,color,'sans-serif',500);
    return y;
  }
  function button(ctx,hit,id,x,y,w,h,name,key='',accent=false) {
    const fill=accent?'#f0ca91':'#21374a';
    polygon(ctx,[[x,y],[x+w-7,y],[x+w,y+7],[x+w,y+h],[x+7,y+h],[x,y+h-7]],fill);
    line(ctx,[[x,y+h-8],[x,y],[x+w-8,y]],accent?'#fff0ca':'#94aeb18a',1);
    line(ctx,[[x+8,y+h],[x+w,y+h],[x+w,y+7]],accent?'#a67354':'#081f34',1);
    caps(ctx,name,x+10,y+h*.62,10,accent?'#272638':ink,.8);
    if(key){
      ctx.font='700 10px sans-serif';
      label(ctx,key,x+w-10-ctx.measureText(key).width,y+h*.62,10,accent?'#644454':gold);
    }
    hit.push({id,x,y,w,h});
  }
  function map(ctx,state,x,y,w,h,mode='small',hit=[]) {
    const X=p=>x+(p.x-100)*w/1060,Y=p=>y+(p.y-169)*h/433;
    if(mode!=='title')for(let i=0;i<6;i++)line(ctx,[[x,y+i*h/5],[x+w,y+i*h/5]],'#8eacb527',1);
    for(const e of state?.edges??[]){
      line(ctx,[[X(sites[e.a]),Y(sites[e.a])],[X(sites[e.b]),Y(sites[e.b])]],e.strain>.25?rose:'#d1ab799e',1.4);
    }
    for(const p of [...sites].sort((a,b)=>a.y-b.y)){
      const mx=X(p),my=Y(p);
      const selected=state?.selected===p.id;
      const infection=state?.infect?.[p.id]??0;
      const ripe=(state?.fruit?.[p.id]??0)>0;
      const status=infection>.5?rose:ripe||selected||p.id===0?gold:'#afd7cb';
      if(mode==='title'){
        ellipse(ctx,mx,my,11,11,'#17283ae8');
        label(ctx,number(p.id+1),mx-6.5,my+4,10,status);
      } else {
        if(mode==='atlas'){
          ellipse(ctx,mx,my,p.rx*.126,p.ry*.16,status+'49',-.12);
          label(ctx,number(p.id+1),mx+6,my-4,10,status);
          hit.push({id:'island:'+p.id,x:mx-15,y:my-10,w:30,h:20});
        }
        ellipse(ctx,mx,my,selected?5.4:3.4,selected?3.4:2.1,status);
      }
    }
    if(state?.player&&mode!=='title')insignia(ctx,X(state.player),Y(state.player),mode==='small'?.36:.78,'#fff4dc');
  }
  function heroTitle(ctx,hit) {
    const g=ctx.createLinearGradient(0,22,0,222);
    g.addColorStop(0,'#102030f5');g.addColorStop(1,'#10203000');
    ctx.fillStyle=g;ctx.fillRect(0,0,1280,225);
    insignia(ctx,52,38,1.1);
    strap(ctx,'FIELD ATLAS  /  GRAFTER VS BLIGHT',75,42,502);
    label(ctx,'GRAFTWORLD',41,115,70,ink,'Georgia');
    label(ctx,'Every tree you graft fruits on another island.',44,149,23,ink,'Georgia',500);
    label(ctx,'The blight travels your grafts.',45,175,18,'#f7abaf','Georgia');
    button(ctx,hit,'start',663,49,177,38,'BEGIN VOYAGE','ENTER',true);
    button(ctx,hit,'rules',663,96,123,34,'FIELD GUIDE','?');
    panel(ctx,931,38,305,140);
    caps(ctx,'THE ORCHARD ARCHIPELAGO',949,65,11);
    label(ctx,total.toLocaleString('en-US'),947,115,47,ink,'Georgia');
    caps(ctx,'POSSIBLE ORCHARDS',951,140,11,pale);
    label(ctx,orders.length+' orders  /  '+patterns.length+' strains  /  '+tools.length+' tools',951,161,13,gold);
    map(ctx,null,99,179,1060,431,'title');
    panel(ctx,43,621,1193,65);
    const axes=['ISLANDS','SPECIES','GRAFTS','SEASONS'];
    dimensions.forEach((n,i)=>{
      const x=61+i*226;
      label(ctx,String(n),x,661,32,ink,'Georgia');
      caps(ctx,axes[i],x+52,655,11,pale);
      label(ctx,i===3?'=':'×',x+188,659,25,gold,'Georgia');
    });
    label(ctx,total.toLocaleString('en-US'),968,661,36,gold,'Georgia');
    caps(ctx,'ORCHARDS',1137,655,11,pale);
    caps(ctx,'24 NUMBERED PORTS  /  ONE OPEN ARCHIPELAGO',44,704,10,ink);
  }
  function board(ctx,state,hit,y=20) {
    const order=orders[state.order];
    panel(ctx,987,y,265,159);
    caps(ctx,'ORDER BOARD  /  '+(order?number(order.id+1):'24')+' OF 24',1001,y+22,10);
    label(ctx,order?.name??'Charter complete',1001,y+49,20,ink,'Georgia');
    if(order){
      label(ctx,species[order.species].name+'  '+state.bag[order.species]+' / '+order.count,1001,y+74,14,pale);
      label(ctx,'Dock · '+sites[order.dock].name,1001,y+97,13,gold);
    }
    button(ctx,hit,'deliver',1001,y+113,114,31,'DELIVER','D');
    button(ctx,hit,'orders',1124,y+113,114,31,'ORDERS','O');
  }
  function gameplay(ctx,state,hit,location) {
    const order=orders[state.order];
    panel(ctx,26,20,393,104);
    insignia(ctx,47,43,.82);
    caps(ctx,'GRAFTWORLD  /  '+seasons[state.season].name.toUpperCase(),65,47,11);
    label(ctx,String(state.edges.length),42,87,32,ink,'Georgia');
    caps(ctx,'GRAFTS',82,80,9,pale,1);
    label(ctx,pressure(state)+'%',159,87,32,rose,'Georgia');
    caps(ctx,'BLIGHT PRESSURE',237,80,9,rose,.85);
    label(ctx,'Tide '+(state.turn%12+1)+'/12   ·   Picked '+state.harvest+'   ·   Orders '+state.order+'/24',43,111,13,pale);
    board(ctx,state,hit);
    for(const p of sites){
      if(p.id===location||p.id===state.selected||p.id===order?.dock||state.player?.target?.id===p.id||p.id===state.scion?.source){
        const y=Math.min(600,p.y+p.ry*.83+21);
        ctx.font='700 11px sans-serif';const w=ctx.measureText(p.name).width+26;
        panel(ctx,p.x-w/2,y-15,w,22);
        label(ctx,p.name,p.x-w/2+13,y,11,p.id===location?gold:ink);
      }
      const sources=state.edges.filter(e=>e.a===p.id);
      if(sources.length){
        const point=anchor(p);
        for(let i=0;i<Math.min(7,sources.length+2);i++){
          const angle=i*1.7,color=species[sources[i%sources.length].species].color;
          glow(ctx,point.x+Math.cos(angle)*13,point.y-14+Math.sin(angle)*8,4,3,color+'d0');
        }
      }
    }
    if(state.flash&&state.flashUntil>performance.now()){
      const fade=(state.flashUntil-performance.now())/1500;
      for(let i=0;i<19;i++){
        const point=World.curve(state.flash.a,state.flash.b,i/18);
        glow(ctx,point.x,point.y,24,15,`rgba(255,206,126,${Math.min(.7,fade)})`);
        ellipse(ctx,point.x,point.y,2.2,1.7,'#fff0ba');
      }
    }
    panel(ctx,26,611,964,94);
    caps(ctx,location===null?'UNDER SAIL':sites[location].name.toUpperCase(),40,630,10);
    const text=state.scion?'Scion · '+species[state.scion.species].name+'  /  '+grafts[state.recipe].name+'  ·  '+hint(state,location):hint(state,location);
    label(ctx,text,168,631,13,ink,'sans-serif',600);
    label(ctx,state.notice,41,651,12,pale,'sans-serif',500);
    const commands=[
      ['gather','GATHER','E',90],['graft','GRAFT','G',82],['harvest','PICK','H',72],
      ['prune','PRUNE','X',81],['undo','UNDO','Z',78],['treat','TREAT','T',81],
      ['kit','KIT','P',66],['wait','WAIT','SPACE',102],['rules','RULES','?',78]
    ];
    let bx=40;
    for(const [id,title,key,w] of commands){
      button(ctx,hit,id,bx,663,w,30,title,key,id==='graft'&&!!state.scion);bx+=w+7;
    }
    panel(ctx,1002,572,250,133);
    caps(ctx,'COAST CHART',1018,591,10);
    button(ctx,hit,'atlas',1146,579,91,28,'ATLAS','M');
    map(ctx,state,1025,616,203,74);
    caps(ctx,keyHelp,442,41,9,'#ffdbb7',.85);
  }
  function modal(ctx,hit,title,sub,info) {
    ctx.fillStyle='#081525a3';ctx.fillRect(0,0,1280,720);
    panel(ctx,135,56,1010,604);
    insignia(ctx,168,90,.91);
    caps(ctx,title,193,94,12,gold);
    label(ctx,sub,157,143,34,ink,'Georgia');
    line(ctx,[[158,164],[1120,164]],'#b6aa9e64',1);
    button(ctx,hit,'close',1021,77,100,31,'CLOSE','ESC');
    if(info)label(ctx,info,158,636,13,pale);
  }
  function atlas(ctx,state,hit,preview) {
    modal(ctx,hit,'ATLAS  /  ARCHIPELAGO','Chart your next landfall','Click an island number or cycle the orchard preview. Each combination has a calculated yield and spread rate.');
    const p=sites[preview.island], fruit=species[preview.species], method=grafts[preview.graft], season=seasons[preview.season];
    panel(ctx,159,190,569,313);
    map(ctx,state,183,221,516,255,'atlas',hit);
    const info=orchard(p.id,preview.species,preview.graft,preview.season);
    const entries=[
      ['ISLAND',p.name,'island'],['SCION',fruit.name,'species'],['METHOD',method.name,'graft'],['TIDE',season.name,'season']
    ];
    for(const [index,[name,value,key]] of entries.entries()){
      const y=209+index*72;
      caps(ctx,name,751,y,10,gold);
      label(ctx,value,752,y+30,21,ink,'Georgia');
      button(ctx,hit,'cycle:'+key+':-1',1032,y+5,36,31,'‹');
      button(ctx,hit,'cycle:'+key+':1',1074,y+5,36,31,'›');
    }
    label(ctx,info.yieldBase+' fruit  ·  '+Math.round(info.spread*100)+'% transfer  ·  '+info.delay+' turns to ripen',751,515,14,pale);
    label(ctx,biomeName(p)+'  ·  '+number(state?.fruit?.[p.id]??0)+' ripe now',164,533,14,pale);
    button(ctx,hit,'sail',160,553,189,36,'SAIL TO '+p.name.toUpperCase(),'ENTER',true);
    button(ctx,hit,'rootTarget',363,553,201,36,'MARK AS ROOT TARGET');
    button(ctx,hit,'useRecipe',751,553,206,36,'USE PREVIEW METHOD');
  }
  function biomeName(p){return World.biomes[p.biome][4];}
  function orderList(ctx,state,hit,offset) {
    modal(ctx,hit,'COUNCIL ORDERS  /  '+state.order+' DELIVERED','The harvest ladder','Fulfil three contracts by a season bell to renew the charter. Continue afterward for all 24.');
    for(let i=0;i<8;i++){
      const order=orders[offset+i];
      if(!order)continue;
      const y=201+i*48;
      if(order.id===state.order)panel(ctx,156,y-20,966,40);
      label(ctx,number(order.id+1),171,y+7,18,order.id===state.order?gold:pale,'Georgia');
      label(ctx,order.name,233,y+7,18,ink,'Georgia');
      label(ctx,order.count+' × '+species[order.species].name,564,y+7,14,pale);
      label(ctx,sites[order.dock].name,799,y+7,14,pale);
      caps(ctx,order.id<state.order?'DELIVERED':order.id===state.order?'ACTIVE':'QUEUED',1002,y+7,9,order.id===state.order?gold:pale);
      line(ctx,[[164,y+20],[1120,y+20]],'#bac5b132',1);
    }
    button(ctx,hit,'orderPrev',160,577,115,29,'PREVIOUS');
    button(ctx,hit,'orderNext',288,577,101,29,'NEXT');
  }
  function kit(ctx,state,hit) {
    modal(ctx,hit,'FIELD KIT  /  '+state.stock+' TREATMENT KITS','Graft recipes and blight tools',
      'Treatment clears some of the rot and protects the root. The final column shows its fruit cost.');
    label(ctx,'Graft method',160,202,20,ink,'Georgia');
    label(ctx,grafts[state.recipe].name,161,245,20,gold,'Georgia');
    button(ctx,hit,'recipePrev',161,265,106,33,'PREVIOUS');
    button(ctx,hit,'recipeNext',277,265,89,33,'NEXT');
    const g=grafts[state.recipe];
    readable(ctx,g.delay+' turns to ripen. Yield modifier '+g.yieldBonus+'. Transfer multiplier ×'+g.permeability.toFixed(2)+'.',161,324,236);
    label(ctx,'Active tool',160,399,20,ink,'Georgia');
    label(ctx,tools[state.tool].name,161,427,20,gold,'Georgia');
    readable(ctx,'TREAT applies this tool to the marked root or the most infected root at your current island.',161,465,235);
    const x=441;
    caps(ctx,'TOOL',x,201,10);
    caps(ctx,'CLEAN',743,201,10);
    caps(ctx,'SHIELD',838,201,10);
    caps(ctx,'FRUIT COST',956,201,10);
    for(const [i,tool] of tools.entries()){
      const y=211+i*30;
      button(ctx,hit,'tool:'+i,x,y,266,26,tool.name.toUpperCase(),'',state.tool===i);
      label(ctx,Math.round(tool.clean*100)+'%',744,y+18,13,pale);
      label(ctx,Math.round(tool.shield*100)+'%',839,y+18,13,pale);
      label(ctx,String(tool.cost),957,y+18,13,pale);
    }
  }
  function rules(ctx,hit) {
    modal(ctx,hit,'FIELD GUIDE  /  THE GRAFTER AND THE BLIGHT','One root, two islands',
      'The world advances on field actions. Explore as long as you like between tides.');
    const entries=[
      ['01','Sail and walk','Click water or an island to move, or steer with the arrow keys. Your boat becomes a walker on land. Stop near the orchard to use a field action.'],
      ['02','Gather and graft','Gather a native scion with E. Sail to another island and graft it with G. The source tree flowers, and the tree across the water fruits.'],
      ['03','Pick and deliver','Gold diamonds show ripe orchards. H picks their fruit. Carry the order to its named dock and press D. Space waits one field turn.'],
      ['04','Watch the roots','The blight seeds the highest-degree island. Violet fronts travel along roots. X prunes the selected or most infected incident root. Z undoes the last cut and tide.'],
      ['05','Choose your tools','P opens the graft recipes and field kit. T treats a root using one kit. Orders pay in kits. The atlas can mark a specific neighbor for pruning or treatment.'],
      ['06','Renew the charter','Three deliveries by a season bell win a charter. Keep sailing for the remaining orders. Extensive rot or a missed final bell ends the run.']
    ];
    for(const [i,[n,name,body]] of entries.entries()){
      const x=161+(i%2)*497,y=201+Math.floor(i/2)*130;
      insignia(ctx,x+10,y+9,.8);
      caps(ctx,n,x+29,y+12,10);
      label(ctx,name,x,y+40,23,ink,'Georgia');
      readable(ctx,body,x,y+65,440,15,pale,19);
    }
  }
  function outcome(ctx,state,hit) {
    const win=state.outcome==='win';
    const tone=win?gold:rose;
    const left=38;
    const g=ctx.createLinearGradient(0,0,872,0);
    g.addColorStop(0,'#101b2efb');g.addColorStop(.44,'#101b2ede');g.addColorStop(1,'#101b2e00');
    ctx.fillStyle=g;ctx.fillRect(0,0,1280,720);
    const tide=seasons[state.season];
    insignia(ctx,left+14,52,1.26,tone);
    strap(ctx,'GRAFTWORLD  /  SEASON '+number(state.season+1)+'  /  '+tide.name.toUpperCase(),left+38,56,506);
    caps(ctx,win?'CHARTER RENEWED':'ARCHIPELAGO LOST',left+4,110,12,tone,2.6);
    label(ctx,win?'The orchard holds.':'The roots went dark.',left,177,58,ink,'Georgia');
    label(ctx,state.reason,left+4,211,17,pale,'Georgia');
    const cards=win?[
      [state.harvest,'FRUIT PICKED'],[state.order+' / 24','ORDERS DELIVERED'],
      [state.visited.size+' / 24','ISLANDS VISITED'],[state.pruned,'ROOTS PRUNED']
    ]:[
      [state.infect.filter(n=>n>.72).length,'ORCHARDS IN ROT'],[state.peak+'%','PEAK PRESSURE'],
      [state.edges.length,'ROOTS STILL JOINED'],[state.order+' / 24','ORDERS DELIVERED']
    ];
    cards.forEach(([value,name],i)=>{
      const x=left+(i%2)*215, y=237+Math.floor(i/2)*85;
      panel(ctx,x,y,204,76);
      label(ctx,String(value),x+15,y+40,34,tone,'Georgia');
      caps(ctx,name,x+15,y+61,10,pale,1);
    });
    panel(ctx,left,414,419,122);
    if(win) {
      caps(ctx,'NEXT SEASON  /  '+seasons[(state.season+1)%seasons.length].name.toUpperCase(),left+14,439,10,tone);
      const order=orders[state.order];
      const next=order?'Deliver '+order.count+' '+species[order.species].name+' to '+sites[order.dock].name+'.':'All 24 council orders are delivered.';
      readable(ctx,next,left+14,466,379,16,ink);
    } else{
      caps(ctx,'TURNING POINT',left+14,439,10,tone);
      const last=state.turning;
      const turning=last?sites[last.id].name+' drew the rot with '+last.degree+' joined roots on turn '+last.turn+'.':'The season bell rang with orders still open.';
      const y=readable(ctx,turning,left+14,465,379,15,ink);
      readable(ctx,'Next voyage: spread your grafts across more islands and prune the first violet front.',left+14,y+23,379,13,pale,17);
    }
    button(ctx,hit,win?'continue':'restart',left,554,win?192:199,40,win?'SAIL NEXT SEASON':'TRY AGAIN','ENTER',true);
    button(ctx,hit,'title',left+215,554,119,40,'TITLE','ESC');
    if(!win) {
      const last=state.turning;
      if(last) {
        const a=anchor(sites[last.id]);
        const tx=Math.max(544,a.x-19),ty=Math.max(211,a.y-140);
        line(ctx,[[a.x,a.y],[tx+9,ty+10],[tx+170,ty+10]],rose,1.6);
        panel(ctx,tx,ty-37,192,49);
        caps(ctx,'BLIGHT STRIKE',tx+10,ty-18,9,rose);
        label(ctx,sites[last.id].name,tx+10,ty+2,17,ink,'Georgia');
      }
    }
    caps(ctx,win?'THE COUNCIL’S LEDGER':'THE LAST TIDE',left,695,10,tone,1.7);
  }
  globalThis.UI={heroTitle,gameplay,atlas,orderList,kit,rules,outcome};
})();
