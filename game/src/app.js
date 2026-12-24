(() => {
  const {W,H,sites,anchor,surface,closest}=World;
  const canvas=document.querySelector('canvas');
  const live=document.querySelector('#status');
  const ctx=canvas.getContext('2d',{alpha:false});
  const params=new URLSearchParams(location.search);
  const requested=params.get('scene');
  const watch=params.has('inspect');
  let scene=['cover','win','lose'].includes(requested)?requested:'title';
  let state=scene==='title'?Sim.create():Staging[scene]();
  let modal=null, hits=[],offset=0,previous=performance.now(),hover=null,focused=null;
  let preview={island:0,species:0,graft:0,season:0};
  const held=new Set();
  const arrows=['ArrowUp','ArrowDown','ArrowRight','ArrowLeft'];
  const keys={e:'gather',g:'graft',h:'harvest',d:'deliver',x:'prune',z:'undo',t:'treat',
    m:'atlas',o:'orders',p:'kit',r:'rules','?':'rules',' ':'wait'};
  if(!state.player)spawn();
  function spawn(){state.player={...anchor(sites[0]),angle:0,walk:true,target:null};}
  function position(){return closest(state.player.x,state.player.y,24)?.id??null;}
  function sail(x,y,id=null){
    state.player.target={x,y,id};
    if(id!==null)state.notice='Course set for '+sites[id].name+'.';
  }
  function chooseIsland(id){
    const point=anchor(sites[id]);sail(point.x,point.y,id);
  }
  function notify(text){live.textContent=text;}
  function toggle(next){
    if(modal===next){modal=null;return;}
    modal=next;
    if(next==='atlas'){
      const id=state.selected??position()??0;
      preview={island:id,species:state.scion?.species??sites[id].native,graft:state.recipe,season:state.season};
    }
    if(next==='orders')offset=Math.min(16,Math.floor(state.order/8)*8);
    notify(next+' opened');
  }
  function playScene(fresh){
    if(fresh){state=Sim.create();spawn();}
    scene='play';modal=null;
    notify(state.notice);
  }
  function movement(dt) {
    const p=state.player;
    let dx=Number(held.has('ArrowRight'))-Number(held.has('ArrowLeft'));
    let dy=Number(held.has('ArrowDown'))-Number(held.has('ArrowUp'));
    const steering=Boolean(dx||dy);
    if(steering)p.target=null;
    else if(p.target){dx=p.target.x-p.x;dy=p.target.y-p.y;}
    const dist=Math.hypot(dx,dy);
    if(!dist){land(p);return;}
    const reach=(p.walk?132:354)*dt;
    const steps=steering?reach:Math.min(dist,reach);
    p.x=Math.max(16,Math.min(W-16,p.x+dx/dist*steps));
    p.y=Math.max(169,Math.min(604,p.y+dy/dist*steps));
    p.angle=Math.atan2(dy,dx);
    p.walk=sites.some(s=>surface(s,p.x,p.y));
    const site=position();
    if(site!==null)state.visited.add(site);
    if(p.target&&dist<=steps+.001)land(p);
  }
  function land(player) {
    if(player.target?.id!==null&&player.target?.id!==undefined){
      state.notice='Landed at '+sites[player.target.id].name+'.';
    }
    player.target=null;
  }
  function command(id){
    if(id==='start'||id==='restart'){playScene(true);return;}
    if(id==='continue'){Sim.continueRun(state);playScene(false);return;}
    if(id==='title'){scene='title';modal=null;state=Sim.create();spawn();return;}
    if(id==='close'){modal=null;return;}
    if(['rules','atlas','orders','kit'].includes(id)){toggle(id);return;}
    if(modal) {
      const [type,first,delta]=id.split(':');
      if(type==='island'){preview.island=Number(first);return;}
      if(type==='cycle'){
        const axis=['island','species','graft','season'].indexOf(first),size=Orchards.dimensions[axis];
        preview[first]=(preview[first]+Number(delta)+size)%size;return;
      }
      if(type==='tool'){state.tool=Number(first);return;}
      if(id==='orderPrev')offset=Math.max(0,offset-8);
      if(id==='orderNext')offset=Math.min(16,offset+8);
      if(id==='recipePrev')state.recipe=(state.recipe+Orchards.grafts.length-1)%Orchards.grafts.length;
      if(id==='recipeNext')state.recipe=(state.recipe+1)%Orchards.grafts.length;
      if(id==='sail'){chooseIsland(preview.island);modal=null;}
      if(id==='rootTarget'){state.selected=state.selected===preview.island?null:preview.island;modal=null;}
      if(id==='useRecipe'){state.recipe=preview.graft;modal=null;}
      return;
    }
    if(scene==='cover')playScene(false);
    if(scene!=='play')return;
    const local=position();
    const success=id==='undo'?Sim.undo(state):Sim.act(state,id,local,state.selected===local?null:state.selected);
    notify(state.notice);
    if(!success)return;
    FieldSound.play(id);
    if(state.flash)state.flashUntil=performance.now()+1500;
    if(state.outcome){scene=state.outcome;FieldSound.play(state.outcome);notify(state.reason);}
  }
  function pointer(event){
    const box=canvas.getBoundingClientRect();
    return {x:(event.clientX-box.left)*W/box.width,y:(event.clientY-box.top)*H/box.height};
  }
  function hitAt(p){return hits.find(b=>p.x>=b.x&&p.x<b.x+b.w&&p.y>=b.y&&p.y<b.y+b.h);}
  canvas.addEventListener('pointermove',e=>{
    hover=pointer(e);canvas.style.cursor=hitAt(hover)?'pointer':scene==='play'&&!modal?'crosshair':'default';
  });
  canvas.addEventListener('pointerleave',()=>{hover=null;});
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('click',e=>{
    if(e.button!==0)return;
    focused=null;
    const p=pointer(e),h=hitAt(p);
    if(h){command(h.id);return;}
    if(modal)return;
    if(scene==='cover')playScene(false);
    else if(scene!=='play')return;
    if(p.y<169||p.y>603)return;
    const s=closest(p.x,p.y,30);
    if(e.shiftKey&&s){state.selected=state.selected===s.id?null:s.id;return;}
    if(s)chooseIsland(s.id);else sail(p.x,p.y);
  });
  addEventListener('keydown',e=>{
    const k=e.key.length===1?e.key.toLowerCase():e.key;
    if(arrows.includes(k)){
      e.preventDefault();
      if(scene==='cover')playScene(false);
      if(scene==='play'&&!modal)held.add(k);
      return;
    }
    if(k==='Tab'&&hits.length){
      e.preventDefault();
      const current=hits.findIndex(h=>h.id===focused);
      const next=current===-1?(e.shiftKey?hits.length-1:0):(current+(e.shiftKey?-1:1)+hits.length)%hits.length;
      focused=hits[next].id;
      notify(focused.replaceAll(':',' '));
      return;
    }
    if(!keys[k]&&!['Escape','Enter'].includes(k))return;
    e.preventDefault();
    if(e.repeat)return;
    if(k==='Escape'){focused=null;if(modal)command('close');else command('title');return;}
    if(k==='Enter'){
      if(focused&&hits.some(h=>h.id===focused)){command(focused);return;}
      if(modal==='atlas')command('sail');
      else if(!modal) {
        if(scene==='title')command('start');
        if(scene==='cover')playScene(false);
        if(scene==='lose')command('restart');
        if(scene==='win')command('continue');
      }
      return;
    }
    if(scene==='play'||scene==='cover'||['rules','atlas'].includes(keys[k])){
      focused=null;command(keys[k]);
    }
  });
  addEventListener('keyup',e=>held.delete(e.key));
  addEventListener('blur',()=>held.clear());
  function frame(now){
    const dt=Math.min(.043,Math.max(0,(now-previous)/1000));previous=now;
    if(scene==='play'&&!modal)movement(dt);
    hits=[];
    if(scene==='cover'){
      const presentation=Staging.coverCopy(state);
      Art.vista(ctx,presentation,2700);Art.coverHud(ctx,presentation);
    } else{
      Art.vista(ctx,state,scene==='play'?now:2700);
      if(scene==='title')UI.heroTitle(ctx,hits);
      else if(state.outcome)UI.outcome(ctx,state,hits);
      else UI.gameplay(ctx,state,hits,position());
    }
    if(modal){
      hits=[];
      if(modal==='atlas')UI.atlas(ctx,state,hits,preview);
      if(modal==='orders')UI.orderList(ctx,state,hits,offset);
      if(modal==='kit')UI.kit(ctx,state,hits);
      if(modal==='rules')UI.rules(ctx,hits);
    }
    const focus=hits.find(h=>h.id===focused);
    if(!focus)focused=null;
    const hot=focus||(hover&&hitAt(hover));
    if(hot){
      ctx.strokeStyle=focus?'#fff5d6':'#ffe1aaaf';ctx.lineWidth=focus?2:1;
      ctx.strokeRect(hot.x+.5,hot.y+.5,hot.w-1,hot.h-1);
    }
    requestAnimationFrame(frame);
  }
  if(watch)globalThis.inspectGame=()=>({
    scene,modal,position:position(),turn:state.turn,season:state.season,order:state.order,
    edges:state.edges.map(e=>({...e})),bag:[...state.bag],ripe:[...state.fruit],visited:[...state.visited],
    pressure:Sim.pressure(state),notice:state.notice,outcome:state.outcome,pruned:state.pruned,harvest:state.harvest,
    player:{...state.player},hits:hits.map(h=>({...h}))
  });
  if(watch&&scene==='cover')globalThis.coverReport=()=>Art.coverMeasures(state.edges);
  requestAnimationFrame(frame);
})();
