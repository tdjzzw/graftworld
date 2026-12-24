(() => {
  const {sites}=World;
  const {species,grafts,seasons,tools,orchard}=Orchards;
  const {orders,patterns,chapterLength,seasonLength}=Contracts;
  const number=(n)=>String(n).padStart(2,'0');
  const limit=(x,max=1)=>Math.max(0,Math.min(max,x));
  function create() {
    return {
      turn:0,season:0,pattern:0,nextStrike:4,edges:[],infect:sites.map(()=>0),fruit:sites.map(()=>0),
      bag:species.map(()=>0),visited:new Set([0]),order:0,harvest:0,pruned:0,peak:0,stock:2,
      scion:null,recipe:0,tool:0,undo:null,turning:null,outcome:null,celebrated:0,
      notice:'Start at Crownroot. Gather a Moonpear scion, then sail to another island.'
    };
  }
  function degrees(state) {
    const counts=sites.map(()=>0);
    for(const e of state.edges){counts[e.a]++;counts[e.b]++;}
    return counts;
  }
  function pressure(state) {
    const hub=Math.max(...degrees(state));
    const peak=Math.max(...state.infect);
    const cargo=state.edges.reduce((total,e)=>total+e.strain,0);
    return Math.round(limit(hub*6+peak*19+cargo*4+state.infect.filter(n=>n>.70).length*5,100));
  }
  function recalc(state) {
    state.fruit.fill(0);
    for(const e of state.edges){
      const p=orchard(e.b,e.species,e.recipe,state.season);
      const cap=Math.max(1,p.yieldBase+Math.floor((state.edges.filter(other=>other.b===e.b).length-1)/2)-e.yieldCost);
      e.ripe=e.ready>state.turn||state.infect[e.b]>=.92?0:Math.max(0,Math.floor(cap*(1-state.infect[e.b]*.53))-e.picked);
      state.fruit[e.b]+=e.ripe;
    }
    state.peak=Math.max(state.peak,pressure(state));
  }
  function advance(state) {
    const cycle=patterns[state.pattern];
    const graph=degrees(state);
    const previous=[...state.infect];
    state.turn++;
    if(state.turn===state.nextStrike){
      const eligible=sites.filter(s=>graph[s.id]>0);
      eligible.sort((a,b)=>graph[b.id]-graph[a.id]||
        (a.id-cycle.bias+sites.length)%sites.length-(b.id-cycle.bias+sites.length)%sites.length);
      if(eligible.length){
        const hub=eligible[0].id;
        previous[hub]=limit(previous[hub]+cycle.dose+graph[hub]*.02);
        state.turning={id:hub,degree:graph[hub],turn:state.turn};
      }
      state.nextStrike+=patterns[(state.pattern+1)%patterns.length].interval;
      state.pattern=(state.pattern+1)%patterns.length;
    }
    for(const site of sites){
      const id=site.id;
      state.infect[id]=limit(previous[id]+(graph[id]>1&&previous[id]>.28?.019:-.029));
    }
    for(const e of state.edges){
      const p=orchard(e.b,e.species,e.recipe,state.season);
      if(e.strain<.08)e.from=previous[e.b]>previous[e.a]?e.b:e.a;
      const to=e.from===e.a?e.b:e.a;
      const source=previous[e.from];
      if(source>.18){
        e.strain=limit(e.strain+source*(.45+Math.max(graph[e.a],graph[e.b])*.18)*cycle.speed*p.spread*(1-e.shield));
        if(e.strain>.38){
          state.infect[to]=limit(state.infect[to]+(e.strain-.31)*cycle.speed*p.spread*(1-e.shield));
        }
      } else {
        e.strain=limit(e.strain-.064);
      }
    }
    const rot=state.infect.filter(level=>level>.72).length;
    recalc(state);
    if(rot>=4 || (rot>=2&&pressure(state)>=96)){
      state.outcome='lose';
      state.reason='The rot crossed too many joined orchards.';
      return;
    }
    if(state.turn%seasonLength===0)settle(state);
  }
  function settle(state) {
    if(state.order>=state.celebrated+chapterLength || state.order===orders.length){
      state.outcome='win';
      state.reason=state.order===orders.length?'Every island charter is fulfilled.':'The council renews your orchard charter.';
    } else if(state.season===seasons.length-1){
      state.outcome='lose';
      state.reason='The last tide closed before the council’s deliveries.';
    } else {
      beginNext(state);
    }
  }
  function beginNext(state) {
    state.season=(state.season+1)%seasons.length;
    for(const e of state.edges)e.picked=0;
    recalc(state);
  }
  function continueRun(state){
    state.celebrated=state.order;
    state.outcome=null;
    beginNext(state);
    state.notice='The roots fruit again. Bring a new order to its dock.';
  }
  function fail(state,message){state.notice=message;return false;}
  function atSite(state,site){
    if(site===null||site===undefined)return fail(state,'Land near an island’s orchard first.');
    state.visited.add(site);
    return true;
  }
  function incident(state,site,other) {
    const matches=state.edges.filter(e=>e.a===site||e.b===site);
    if(other!==null&&other!==undefined)return matches.find(e=>e.a===other||e.b===other);
    return matches.sort((a,b)=>b.strain-a.strain||b.ready-a.ready)[0];
  }
  function gather(state,site) {
    if(!atSite(state,site))return false;
    state.scion={source:site,species:sites[site].native};
    state.notice=species[state.scion.species].name+' scion packed. Sail to a different orchard.';
    return true;
  }
  function graft(state,site) {
    if(!atSite(state,site))return false;
    const {scion,recipe}=state;
    if(!scion)return fail(state,'Gather a scion at the source island.');
    const a=scion.source,b=site;
    if(a===b)return fail(state,'Sail to a different island with this scion.');
    if(incident(state,b,a))return fail(state,'These islands already share a root. Prune it to replace it.');
    if(state.infect[b]>=.92)return fail(state,'This rootstock is sick. Treat its graft or choose another island.');
    const result=orchard(b,scion.species,recipe,state.season);
    const edge={a,b,species:scion.species,recipe,ready:state.turn+result.delay,strain:0,from:a,shield:0,yieldCost:0,picked:0,ripe:0};
    state.edges.push(edge);
    state.scion=null;
    state.notice=species[edge.species].name+' grafted at '+sites[b].name+'. Ripe in '+result.delay+' field turns.';
    state.flash={a,b};
    return true;
  }
  function harvest(state,site) {
    if(!atSite(state,site))return false;
    const fruiting=state.edges.filter(e=>e.b===site&&e.ripe>0);
    if(!fruiting.length)return fail(state,'No ripe fruit here. Check the atlas or wait one tide.');
    let total=0;
    for(const e of fruiting){total+=e.ripe;e.picked+=e.ripe;state.bag[e.species]+=e.ripe;}
    state.harvest+=total;
    state.notice='Picked '+total+' fruit at '+sites[site].name+'. The order board shows the delivery dock.';
    return true;
  }
  function deliver(state,site) {
    if(!atSite(state,site))return false;
    const order=orders[state.order];
    if(!order)return fail(state,'All 24 orders have been delivered.');
    if(order.dock!==site)return fail(state,'Deliver this order at '+sites[order.dock].name+'.');
    if(state.bag[order.species]<order.count)return fail(state,'Pick '+(order.count-state.bag[order.species])+' more '+species[order.species].name+'.');
    state.bag[order.species]-=order.count;
    state.stock+=order.reward;
    state.order++;
    state.notice=state.order>=state.celebrated+chapterLength?'Charter filled. The result comes at the season bell.':'Order delivered. Next contract posted.';
    return true;
  }
  function prune(state,site,other) {
    if(!atSite(state,site))return false;
    const e=incident(state,site,other);
    if(!e)return fail(state,'Choose an island linked to this orchard or clear the atlas selection.');
    state.edges.splice(state.edges.indexOf(e),1);
    state.pruned++;
    state.notice='Root severed between '+sites[e.a].name+' and '+sites[e.b].name+'.';
    return true;
  }
  function treat(state,site,other) {
    if(!atSite(state,site))return false;
    const e=incident(state,site,other);
    if(!e)return fail(state,'Select an incident root to treat.');
    if(state.stock<1)return fail(state,'Deliver another order to earn a treatment kit.');
    const tool=tools[state.tool];
    if(e.shield===tool.shield&&e.strain===0)return fail(state,'This root is already clean and has this treatment.');
    e.shield=tool.shield;
    e.strain=limit(e.strain-tool.clean);
    e.yieldCost=tool.cost;
    state.stock--;
    for(const id of [e.a,e.b])state.infect[id]=limit(state.infect[id]-tool.clean*.48);
    state.notice=tool.name+' applied. Root resistance '+Math.round(tool.shield*100)+'%.';
    return true;
  }
  const actions={gather,graft,harvest,deliver,prune,treat,wait:s=>{s.notice='Tide advanced by one field turn.';return true;}};
  function act(state,action,site=null,other=null){
    if(state.outcome||!actions[action])return false;
    const backup=structuredClone({...state,undo:null,flash:null});
    state.flash=null;
    if(!actions[action](state,site,other))return false;
    state.undo=action==='prune'?backup:null;
    advance(state);
    return true;
  }
  function undo(state) {
    if(!state.undo)return fail(state,'Undo is available immediately after pruning.');
    const {visited,recipe,tool}=state;
    Object.assign(state,state.undo,{undo:null,visited,recipe,tool});
    state.notice='Pruning undone. The previous tide and root are restored.';
    return true;
  }
  function hint(state,location) {
    const order=orders[state.order];
    if(!order)return 'All contracts delivered. Let the season bell ring.';
    if(state.order>=state.celebrated+chapterLength)return 'Charter filled. Wait or work until the season bell.';
    if(pressure(state)>49){
      const hot=[...state.edges].sort((a,b)=>b.strain-a.strain)[0];
      if(hot&&hot.strain>.22){
        const target=hot.from===hot.a?hot.b:hot.a;
        return 'Blight crossing toward '+sites[target].name+'. Prune that root.';
      }
    }
    if(state.bag[order.species]>=order.count)return 'Deliver at '+sites[order.dock].name+'.';
    if(state.scion?.species===order.species)return 'Sail with the scion, then graft at another island.';
    const planted=state.edges.find(e=>e.species===order.species&&e.ripe>0)||state.edges.find(e=>e.species===order.species);
    if(planted&&planted.ripe)return 'Pick ripe '+species[order.species].name+' at '+sites[planted.b].name+'.';
    if(planted&&planted.ready>state.turn)return 'Wait a tide. Fruit ripens at '+sites[planted.b].name+'.';
    const source=sites.find(s=>s.native===order.species);
    if(source.id===location)return 'Gather the '+species[order.species].name+' scion here.';
    return 'Gather a '+species[order.species].name+' scion at '+source.name+'.';
  }
  globalThis.Sim={create,act,undo,continueRun,pressure,recalc,hint,degrees,number};
})();
