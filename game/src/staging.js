(() => {
  const {sites,anchor}=World;
  const {number,create,act,recalc,pressure,hint}=Sim;
  const {species,seasons}=Orchards;
  const {orders}=Contracts;
  function cover() {
    const state=create();
    Object.assign(state,{turn:54,season:4,order:6,harvest:38,pruned:2,celebrated:6,pattern:5,player:{x:752,y:475,angle:0}});
    state.bag[0]=4;
    state.edges=[[0,1,.44],[0,2,0],[0,3,.73],[0,4,0],[0,5,.29],[0,6,0],[1,4,.22],[2,7,0],[3,13,0],[5,14,0],[1,9,0],[6,10,0],[4,15,0],[3,12,0]].map(([a,b,strain])=>({
      a,b,strain,from:a,species:sites[a].native,recipe:(a+b)%36,ready:strain===.73?54:53,
      shield:0,yieldCost:0,picked:0,ripe:0
    }));
    state.infect[0]=.66;state.infect[1]=.74;state.infect[3]=.75;state.infect[5]=.11;
    recalc(state);
    return state;
  }
  function coverCopy(state) {
    const order=orders[state.order];
    return {
      ...state,scene:'cover',pressure:pressure(state),season:number(state.season+1)+' · '+seasons[state.season].name.toUpperCase(),
      orderCode:order?number(order.id+1):'24',orderName:order?.name??'Charter complete',
      orderFruit:order?species[order.species].name+'  '+number(state.bag[order.species])+' / '+number(order.count):'Council ledger complete',
      orderDock:order?'Deliver to '+sites[order.dock].name:'All orders delivered',
      hint:hint(state,null)
    };
  }
  function at(state,site){state.player={...anchor(sites[site]),angle:0,walk:true};}
  function win() {
    const s=create();
    s.recipe=18;
    for(const [a,b,dock] of [[0,4,3],[1,9,2],[4,5,0]]){
      act(s,'gather',a);
      act(s,'graft',b);
      if(!s.fruit[b])act(s,'wait');
      act(s,'harvest',b);
      act(s,'deliver',dock);
    }
    while(!s.outcome&&s.turn<24)act(s,'wait');
    if(s.outcome!=='win')throw Error('The charter replay no longer wins.');
    at(s,0);
    return s;
  }
  function lose(){
    const s=create();
    s.recipe=28;
    for(const b of [1,2,3,4,5,6,7,8,9,10]){
      if(s.outcome)break;
      act(s,'gather',0);act(s,'graft',b);
    }
    while(!s.outcome&&s.turn<36)act(s,'wait');
    if(s.outcome!=='lose')throw Error('The hub replay no longer loses.');
    at(s,8);
    return s;
  }
  globalThis.Staging={cover,coverCopy,win,lose};
})();
