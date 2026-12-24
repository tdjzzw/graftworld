(() => {
  const {W,H,sites,biomes,rng,anchor,surface,curve}=World;
  const tau=Math.PI*2;
  const make = () => Object.assign(document.createElement('canvas'),{width:W,height:H});
  function path(ctx,points) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for(const point of points.slice(1)) ctx.lineTo(...point);
  }
  function polygon(ctx,points,fill) {
    path(ctx,points);ctx.closePath();ctx.fillStyle=fill;ctx.fill();
  }
  function ellipse(ctx,x,y,rx,ry,color,rotation=0) {
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,rotation,0,tau);ctx.fillStyle=color;ctx.fill();
  }
  function line(ctx,points,color,width) {
    path(ctx,points);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  function glow(ctx,x,y,rx,ry,color) {
    ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
    const gradient=ctx.createRadialGradient(0,0,0,0,0,1);
    gradient.addColorStop(0,color);gradient.addColorStop(1,'transparent');
    ellipse(ctx,0,0,1,1,gradient);ctx.restore();
  }
  function contour(ctx,s,scale=1,level=0) {
    const pts=s.profile.map((p,i)=>{
      const a=i/s.profile.length*tau;
      return [s.x+Math.cos(a)*s.rx*p*scale,s.y+Math.sin(a)*s.ry*p*scale+level];
    });
    path(ctx,pts);ctx.closePath();
  }
  function ocean(ctx) {
    const random=rng(1094);
    const g=ctx.createLinearGradient(0,0,72,H);
    for(const [at,c] of [[0,'#171d35'],[.13,'#414257'],[.225,'#a26769'],[.27,'#17808a'],[.47,'#165465'],[.75,'#103a4d'],[1,'#12263b']])g.addColorStop(at,c);
    ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    glow(ctx,546,148,615,144,'#f4a784b8');
    glow(ctx,548,157,203,63,'#ffcd8cf5');
    glow(ctx,558,282,462,148,'#74dfbe3b');
    glow(ctx,810,523,540,206,'#87569237');
    ellipse(ctx,552,155,65,20,'#f6c98c88');
    ellipse(ctx,552,153,43,15,'#ffe0a4');
    for(let ridge=0;ridge<3;ridge++) {
      const pts=[];
      for(let x=-20;x<=1300;x+=8) {
        const peak=Math.pow(Math.max(0,Math.sin(x*.006+ridge*2)),2)*(71-ridge*11);
        const y=179+ridge*6-peak-9*Math.sin(x*.024+ridge)-random()*(7-ridge);
        pts.push([x,y]);
      }
      polygon(ctx,[...pts,[1300,190+ridge*5],[-20,190+ridge*5]],['#514353','#3b4657','#384f5b'][ridge]);
      line(ctx,pts,['#e2998670','#be7d8452','#8d91946e'][ridge],1);
    }
    for(let i=0;i<70;i++){
      const x=random()*W,y=189+random()*27;
      const sat=16+random()*98;
      line(ctx,[[x,y],[x+sat,y+(random()-.5)*1.5]],i%3?'#ffceaa28':'#ffe0aa70',.6+random()*1.5);
    }
    for(let i=0;i<8750;i++){
      const y=178+random()*542,x=random()*W,depth=(y-177)/540;
      const phase=Math.sin(x*.025+y*.069)+Math.sin(x*.009-y*.055);
      const length=(2+random()*17)*(0.22+depth)*(1+Math.max(0,phase));
      const lit=phase>0;
      ctx.globalAlpha=(.018+random()*.18)*(lit?1:.9);
      const warm=Math.abs(x-555)<(1.8-depth)*119 && random()<.56;
      line(ctx,[[x,y],[x+length*.7,y-.7-depth],[x+length,y-.25]],lit?(warm?'#f9d596':'#9cdbc9'):'#080e25',.55+depth*1.35);
    }
    ctx.globalAlpha=1;
    for(let i=0;i<13;i++){
      const x=random()*W,y=207+random()*440;
      glow(ctx,x,y,94+random()*187,14+random()*21,'#12152c24');
    }
    for(let j=0;j<7;j++){
      const ax=54+j*198, y=239+(j%3)*126;
      ctx.beginPath();ctx.moveTo(ax-110,y+51);ctx.bezierCurveTo(ax-14,y-40,ax+63,y+52,ax+157,y-8);
      ctx.strokeStyle='#9ed4c859';ctx.setLineDash([2,8]);ctx.lineWidth=1.2;ctx.stroke();
    }
    ctx.setLineDash([]);
    for(let i=0;i<22;i++) {
      const x=random()*W,y=94+random()*66;
      glow(ctx,x,y,28+random()*142,2+random()*9,'#ffd9b330');
    }
  }
  function smallTree(ctx,x,y,size,color,seed) {
    const random=rng(seed);
    ellipse(ctx,x+size*.45,y+size*.11,size*.97,size*.21,'#0b202462');
    line(ctx,[[x,y],[x+size*.03,y-size*.85]],'#4b3738',Math.max(.5,size*.13));
    for(let i=0;i<13;i++) {
      const dx=(random()-.5)*size*1.36, dy=-size*(.49+random()*.75);
      ellipse(ctx,x+dx,y+dy,size*(.13+random()*.27),size*(.12+random()*.16),i%4===0?color:i%3===0?'#688574':'#294e4c',-.4);
    }
  }
  function building(ctx,x,y,s,kind) {
    ellipse(ctx,x+s*.48,y+s*.72,s*.91,s*.32,'#111e2c66');
    polygon(ctx,[[x-s*.7,y],[x-s*.7,y+s*.65],[x+s*.44,y+s*.78],[x+s*.44,y]],'#947867');
    polygon(ctx,[[x+s*.44,y],[x+s*.93,y-s*.32],[x+s*.93,y+s*.36],[x+s*.44,y+s*.78]],'#514c52');
    polygon(ctx,[[x-s*.86,y+.08*s],[x-s*.25,y-s*.63],[x+s*.57,y-s*.78],[x+s*.98,y-s*.28],[x+s*.44,y+s*.15]],kind%2?'#6d4553':'#724853');
    polygon(ctx,[[x-s*.86,y+.08*s],[x-s*.25,y-s*.63],[x+s*.57,y-s*.78],[x+s*.07,y-s*.17]],'#cf8b74');
    glow(ctx,x-s*.17,y+s*.38,s*.55,s*.34,'#ffab5060');
    ctx.fillStyle='#ffd992';ctx.fillRect(x-s*.28,y+s*.26,s*.22,s*.2);
  }
  function tower(ctx,x,y,s) {
    polygon(ctx,[[x-s*.32,y],[x-s*.13,y-s*1.66],[x+s*.18,y-s*1.66],[x+s*.34,y]],'#cdb696');
    polygon(ctx,[[x,y],[x+.08*s,y-s*1.66],[x+s*.18,y-s*1.66],[x+s*.34,y]],'#837878');
    polygon(ctx,[[x-s*.34,y-s*1.65],[x,y-s*2.12],[x+s*.34,y-s*1.65]],'#e88270');
    glow(ctx,x,y-s*1.54,s*2.2,s*.62,'#ffd88dc4');
    ctx.fillStyle='#ffeab1';ctx.fillRect(x-s*.13,y-s*1.65,s*.26,s*.22);
    polygon(ctx,[[x,y-s*1.58],[x-s*4.5,y-s*2.02],[x-s*4.5,y-s*1.21]],'#ffe0a221');
  }
  function island(ctx,s) {
    const {x,y,rx,ry}=s;
    const [rock,moss,sand,leaf]=biomes[s.biome];
    const random=rng(s.id*117+911);
    for(let i=4;i>=0;i--){
      contour(ctx,s,1.075+i*.038,6+i*2);
      ctx.strokeStyle=i%2?'#b4ebe151':'#81d6c366';ctx.lineWidth=1.2;ctx.stroke();
    }
    const cliff=ctx.createLinearGradient(x-rx,y-ry,x+rx*.62,y+ry);
    cliff.addColorStop(0,sand);cliff.addColorStop(.46,rock);cliff.addColorStop(1,'#132939');
    contour(ctx,s,1.01,ry*.21);ctx.fillStyle=cliff;ctx.fill();
    for(let i=0;i<23;i++) {
      const a=.04+i/23*Math.PI, t=s.profile[Math.round(a/tau*44)];
      const xx=x+Math.cos(a)*rx*t, yy=y+Math.sin(a)*ry*t;
      line(ctx,[[xx-1,yy-5],[xx+(random()-.29)*5,yy+ry*.17]],i%3?'#192a3760':'#e5b69c65',.6+random()*2);
    }
    contour(ctx,s,1,0);ctx.fillStyle=sand;ctx.fill();
    contour(ctx,s,.95,-2);
    const top=ctx.createLinearGradient(x-rx*.4,y-ry,x+rx*.45,y+ry*.8);
    top.addColorStop(0,moss);top.addColorStop(.45,rock);top.addColorStop(1,'#173b41');
    ctx.fillStyle=top;ctx.fill();
    ctx.save();ctx.clip();
    for(let i=0;i<rx*18;i++){
      const px=x+(random()-.5)*2.15*rx,py=y+(random()-.5)*2.2*ry;
      ctx.globalAlpha=.06+random()*.32;
      line(ctx,[[px,py],[px+random()*4+1,py-random()*2]],i%4?moss:'#f5d19b',.5+random()*1.6);
    }
    ctx.globalAlpha=1;
    for(let ring=0;ring<5;ring++){
      const t=.92-ring*.126;
      ctx.beginPath();ctx.ellipse(x-rx*.1,y-ry*.12,rx*t,ry*t*.84,-.055,.09,2.85);
      ctx.strokeStyle=ring%2?'#a8bd8277':'#c8b17572';ctx.lineWidth=1+rx*.017;ctx.stroke();
      ctx.beginPath();ctx.ellipse(x-rx*.1,y-ry*.12+2,rx*t,ry*t*.84,-.055,.14,2.83);
      ctx.strokeStyle='#122c378e';ctx.lineWidth=1.4;ctx.stroke();
    }
    ctx.restore();
    const objects=[];
    for(let i=0;i<Math.round(rx*.26);i++) {
      const a=random()*tau,dist=Math.sqrt(random())*.78;
      const tx=x+Math.cos(a)*rx*dist,ty=y+Math.sin(a)*ry*dist;
      if(s.id===0&&Math.hypot((tx-x)*.7,ty-y+16)<31)continue;
      const size=rx*(.047+random()*.058);
      objects.push([ty,()=>smallTree(ctx,tx,ty,size,leaf,41*i+s.id)]);
    }
    if([2,3,5,6,7].includes(s.biome)||s.id===1) {
      for(let i=0;i<Math.ceil(rx/15);i++){
        const tx=x+rx*(.13+(random()-.5)*.59), ty=y+ry*(random()*.72-.34);
        objects.push([ty,()=>building(ctx,tx,ty,rx*(.073+random()*.053),s.biome)]);
      }
    }
    if([3,6,7,12,22].includes(s.id))objects.push([y-ry*.26,()=>tower(ctx,x+rx*.53,y-ry*.26,rx*.16)]);
    objects.sort((a,b)=>a[0]-b[0]).forEach(o=>o[1]());
    if(s.biome===3||s.id===0){
      const dx=x+rx*.29,dy=y+ry*.82;
      line(ctx,[[dx,dy-6],[dx+rx*.21,dy+ry*.42]],'#201e30',8);
      line(ctx,[[dx,dy-7],[dx+rx*.21,dy+ry*.42-2]],'#b88e71',4);
      for(let i=0;i<5;i++)line(ctx,[[dx+i*rx*.051-3,dy+i*ry*.10],[dx+i*rx*.051-3,dy+i*ry*.10+8]],'#4f3d48',1.6);
    }
  }
  function heartTree(ctx,s,scale=1,disease=0) {
    const p=anchor(s);
    const random=rng(14021);
    ctx.save();ctx.translate(p.x,p.y);ctx.scale(scale,scale);
    ellipse(ctx,27,8,89,19,'#122631aa',.12);
    for(let i=0;i<21;i++){
      const angle=i/21*tau;
      const length=22+random()*40;
      line(ctx,[[0,1],[Math.cos(angle)*length*.46,Math.sin(angle)*length*.26],[Math.cos(angle)*length,Math.sin(angle)*length*.42]],i%3?'#694d51':'#c38360',2.6+random()*2.5);
    }
    const branches=[
      [[-5,6],[-7,-38],[1,-80],[-10,-139],[1,-187]],
      [[-2,-43],[-22,-73],[-47,-104],[-83,-120]],
      [[-9,-63],[12,-87],[45,-119],[74,-139]],
      [[-5,-92],[-39,-122],[-63,-148],[-96,-153]],
      [[-9,-121],[14,-139],[39,-164],[64,-171]],
      [[-7,-136],[-16,-158],[-38,-182]],
      [[-4,-146],[10,-172],[25,-194]],
      [[-43,-103],[-61,-107],[-94,-103]],
      [[42,-119],[69,-112],[103,-126]]
    ];
    branches.forEach((pts,i)=>{
      line(ctx,pts,'#2c2938',i===0?24:11);
      line(ctx,pts.map(([x,y])=>[x-3,y-2]),'#905854',i===0?11:5);
      line(ctx,pts.map(([x,y])=>[x-5,y-3]),'#df9c6b',i===0?3:1.8);
    });
    const crowns=[[-98,-117,34,16],[-85,-150,48,24],[-45,-175,49,24],[-9,-193,43,28],[30,-187,50,24],[69,-163,47,22],[99,-132,39,21],[56,-126,39,24],[-52,-126,32,18],[5,-152,49,23]];
    crowns.sort((a,b)=>a[1]-b[1]);
    const colors=disease>.65?['#391f3a','#644052','#914e60','#be6d70']:['#655356','#976452','#d38b5c','#f6b16c','#ffd892'];
    for(const [x,y,rx,ry] of crowns) {
      glow(ctx,x,y,rx*1.11,ry*1.3,disease>.65?'#d8436e4d':'#ffd38d87');
      for(let i=0;i<270;i++) {
        const a=random()*tau,r=Math.sqrt(random());
        const px=x+Math.cos(a)*rx*r,py=y+Math.sin(a)*ry*r;
        const lit=Math.min(colors.length-1,Math.max(0,Math.floor((1-py/(y*1.1)+random()*.73)*colors.length)));
        const index=Math.abs(py-y+ry*.66)<ry*.55&&px<x+rx*.63&&random()<.77?colors.length-1:lit;
        ellipse(ctx,px,py,1.3+random()*4.6,.7+random()*2.2,colors[index],random()-.5);
      }
      for(let i=0;i<7;i++) {
        const px=x+(random()-.5)*rx*1.55,py=y+random()*ry*.9;
        line(ctx,[[px,py],[px+2,py+6]],'#50354b7f',1);
        ellipse(ctx,px+2,py+6,2.6,3.6,disease>.65?'#36243f':'#ff795e');
        ellipse(ctx,px+1,py+5,1,1.7,'#ffd994');
      }
    }
    for(let i=0;i<94;i++){
      const x=(random()-.5)*318,y=-(random()*220);
      const r=.5+random()*1.5;
      if(i%6===0)glow(ctx,x,y,8,5,'#ffd99d6e');
      ellipse(ctx,x,y,r,r*.72,i%3?'#ffe5a8b5':'#ffa98daf');
    }
    ctx.restore();
  }
  function drawRoots(ctx,edges,t,mask=false) {
    for(const e of edges) {
      const steps=Array.from({length:55},(_,i)=>{
        const p=curve(e.a,e.b,i/54);return [p.x,p.y];
      });
      if(mask){line(ctx,steps,'white',13);continue;}
      ctx.lineJoin='round';ctx.lineCap='round';
      line(ctx,steps.map(([x,y])=>[x,y+8]),'#091f325c',19);
      line(ctx,steps,'#fac48726',34);
      line(ctx,steps,'#ffc27244',23);
      line(ctx,steps,'#5e3848',13);
      line(ctx,steps,'#bb735c',10);
      line(ctx,steps.map(([x,y],i)=>[x,y-Math.sin(i*.41)*4]),'#ffb470',4.6);
      line(ctx,steps.map(([x,y],i)=>[x,y+Math.sin(i*.41)*4]),'#ffe5a7',2.2);
      for(let i=3;i<steps.length-3;i+=2){
        const [x,y]=steps[i];
        const [x2,y2]=steps[i+1];
        line(ctx,[[x-1,y-5],[x2+2,y2+4]],i%4===1?'#f9bc83':'#843d51',1.35);
        if(i%6===1) {
          const side=i%4===1?1:-1;
          line(ctx,[[x,y+side*2],[x+4,y+side*10],[x+11,y+side*15]],'#e9aa8277',1.3);
        }
      }
      if(e.strain>.13){
        const progress=e.from===e.b?1-e.strain:e.strain;
        for(let i=0;i<23;i++){
          const at=progress+(i-12)*.013;
          if(at<.04||at>.97)continue;
          const p=curve(e.a,e.b,at);
          glow(ctx,p.x,p.y,17,14,'#f55d8e69');
          const r=4+Math.sin(i*7)*2.8+(i%2)*2;
          ellipse(ctx,p.x,p.y+Math.sin(i*4.1)*5,r+3,r*.7+2,'#f36c8e',i*.8);
          ellipse(ctx,p.x,p.y+Math.sin(i*4.1)*5,r+2,r*.59+1,'#2b1935',i*.8);
          ellipse(ctx,p.x+2,p.y-2,1.2,1.5,'#ff96a4');
        }
        const p=curve(e.a,e.b,Math.max(.04,Math.min(.96,progress)));
        for(let i=0;i<11;i++){
          const angle=t*.0006+i*2.4,range=8+(i*7)%29;
          ellipse(ctx,p.x+Math.cos(angle)*range,p.y+Math.sin(angle)*range*.65,1.9,1.3,'#ff88a2');
        }
      }
    }
  }
  function vessel(ctx,x,y,angle=0,walking=false) {
    ctx.save();ctx.translate(x,y);
    if(walking){
      ellipse(ctx,3,3,8,3,'#0c2423b0');
      ellipse(ctx,0,-8,4,5,'#f7d9a0');
      polygon(ctx,[[-4,-5],[4,-5],[6,3],[-5,3]],'#dd775e');
      line(ctx,[[4,-4],[7,4]],'#ffe19d',1.4);ctx.restore();return;
    }
    ctx.scale(Math.cos(angle)<-.2?-1:1,1);
    line(ctx,[[-55,10],[-25,6],[-9,2]],'#b4efcf68',2);
    line(ctx,[[-43,17],[-15,10],[1,3]],'#d7fff07b',1.3);
    ellipse(ctx,2,4,20,7,'#b5d8c058');
    polygon(ctx,[[-20,-1],[17,-1],[25,-6],[16,7],[-14,8]],'#492e44');
    line(ctx,[[-20,-2],[17,-2],[25,-6]],'#ffc296',2.3);
    line(ctx,[[1,1],[1,-35]],'#493644',2.5);
    polygon(ctx,[[0,-33],[-12,-8],[0,-7]],'#e5ac87');
    polygon(ctx,[[3,-33],[16,-7],[3,-5]],'#fff0bf');
    line(ctx,[[1,-34],[9,-34],[13,-36]],'#f28982',1.5);
    ctx.restore();
  }
  const ground=make();
  const groundCtx=ground.getContext('2d');
  ocean(groundCtx);
  const sorted=[...sites].sort((a,b)=>a.y-b.y);
  for(const site of sorted)island(groundCtx,site);
  const hero=make();
  heartTree(hero.getContext('2d'),sites[0]);
  const sick=make();
  heartTree(sick.getContext('2d'),sites[0],1,1);
  function label(ctx,text,x,y,size=13,color='#f6e6bc',font='sans-serif',weight=700) {
    ctx.fillStyle=color;ctx.font=weight+' '+size+'px '+font;ctx.fillText(text,x,y);
  }
  function caps(ctx,value,x,y,size=11,color='#eec39d',spacing=1.65) {
    ctx.font='700 '+size+'px sans-serif';ctx.fillStyle=color;
    for(const ch of value){
      ctx.fillText(ch,x,y);x+=ctx.measureText(ch).width+spacing;
    }
  }
  function panel(ctx,x,y,w,h) {
    const g=ctx.createLinearGradient(x,y,x+w*.4,y+h);
    g.addColorStop(0,'#16283bf2');g.addColorStop(1,'#192237f5');
    polygon(ctx,[[x,y],[x+w-9,y],[x+w,y+9],[x+w,y+h],[x+9,y+h],[x,y+h-9]],g);
    line(ctx,[[x,y+h-13],[x,y],[x+w-11,y]],'#cda99199',1);
    line(ctx,[[x+10,y+h],[x+w,y+h],[x+w,y+8]],'#83899b75',1);
  }
  function insignia(ctx,x,y,scale=1,color='#f8c992') {
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
    line(ctx,[[-11,0],[0,-12],[11,0],[0,12],[-11,0]],color,1.2);
    line(ctx,[[0,8],[0,-7],[4,-3],[0,0],[-4,-3]],color,1.25);ctx.restore();
  }
  function vista(ctx,state,t,metrics=false) {
    ctx.drawImage(ground,0,0);
    vessel(ctx,196,489,.12);
    vessel(ctx,1148,496,2.9);
    drawRoots(ctx,state.edges,t);
    if((state.infect?.[0]??0)>.71)ctx.drawImage(sick,0,0);
    else ctx.drawImage(hero,0,0);
    for(const s of sites){
      const p=anchor(s), infection=state.infect?.[s.id]??0;
      if(infection>.27&&s.id!==0) {
        const random=rng(s.id+16);
        for(let j=0;j<Math.floor(infection*29);j++){
          const a=random()*tau,d=Math.sqrt(random());
          const x=p.x+Math.cos(a)*s.rx*.7*d,y=p.y+Math.sin(a)*s.ry*.64*d;
          glow(ctx,x,y,12,7,'#eb47786d');ellipse(ctx,x,y,2+random()*5,1+random()*3,'#392038');
        }
      }
      const pstate=(state.fruit?.[s.id]??0)>0;
      if(!metrics && state.scene!=='cover' && (pstate || state.selected===s.id || state.player?.target?.id===s.id)){
        ctx.beginPath();ctx.ellipse(p.x,p.y+4,16,7,0,0,tau);
        ctx.strokeStyle=pstate?'#f9db88':'#d7fff2';ctx.lineWidth=1.5;ctx.stroke();
        insignia(ctx,p.x,p.y-18,.55,pstate?'#ffe2a0':'#d7fff2');
      }
    }
    if(state.player)vessel(ctx,state.player.x,state.player.y,state.player.angle,state.player.walk);
    if(metrics || state.scene==='cover'){
      const p=anchor(sites[0]);glow(ctx,p.x,p.y+4,107,49,'#ffe49b77');
      for(let i=0;i<25;i++){
        const a=i*2.399,r=14+(i*89)%97;
        ellipse(ctx,p.x+Math.cos(a)*r,p.y+Math.sin(a)*r*.42,1.5+(i%3)*.6,1.45,'#ffebb1');
      }
      for(const id of [0,1,2,3,4,5,6]) {
        const s=sites[id],y=Math.min(607,s.y+s.ry*.91+14);
        ctx.font='700 10px sans-serif';const width=ctx.measureText(s.name.toUpperCase()).width+19;
        panel(ctx,s.x-width/2,y-13,width,18);
        label(ctx,s.name.toUpperCase(),s.x-width/2+9,y,10,'#fff0ca');
      }
    }
  }
  function coverHud(ctx,state,headerOnly=false) {
    insignia(ctx,55,39,1.02);
    caps(ctx,'GRAFTWORLD  /  THE ORCHARD ARCHIPELAGO',76,43,12);
    label(ctx,'EVERY TREE YOU GRAFT FRUITS ON ANOTHER ISLAND.',43,95,40,'#fff0c7','Georgia');
    caps(ctx,'GRAFTER VS BLIGHT  /  EVERY ROOT GIVES THE BLIGHT A WAY ACROSS',48,121,11,'#f7bda6',2);
    if(headerOnly)return;
    panel(ctx,984,132,251,121);
    caps(ctx,'ORDER BOARD  /  '+state.orderCode,1001,153);
    label(ctx,state.orderName,1001,181,24,'#fff1c5','Georgia');
    label(ctx,state.orderFruit,1001,203,13,'#bfe1d8');
    label(ctx,state.orderDock,1001,226,12,'#f8c18c');
    panel(ctx,42,620,305,61);
    caps(ctx,'GRAFTS',56,633,10);
    caps(ctx,'BLIGHT PRESSURE',156,633,10,'#f4a1ae',1.15);
    label(ctx,String(state.edges.length).padStart(2,'0'),55,667,32);
    label(ctx,state.pressure+'%',155,667,32,'#ffa2b1');
    line(ctx,[[132,627],[132,667]],'#a5979177',1);
    panel(ctx,368,620,514,61);
    caps(ctx,'FIELD NOTE  /  '+state.season,385,634,10);
    label(ctx,state.hint,385,660,15);
    panel(ctx,902,620,333,61);
    caps(ctx,'ARCHIPELAGO  /  24 ISLANDS',915,633,9);
    caps(ctx,'HARVEST',1138,633,9);
    for(const s of sites) {
      ellipse(ctx,919+(s.x-112)*.192,645+(s.y-175)*.065,2.7,1.55,s.id===0?'#ffd58c':'#8cb0a6');
    }
    label(ctx,String(state.harvest).padStart(2,'0'),1137,663,25,'#f9d9a1');
    caps(ctx,'E GATHER / G GRAFT / H HARVEST / X PRUNE / Z UNDO / M ATLAS / ? RULES',44,702,9,'#efd4b8',1.26);
  }
  function coverMeasures(edges) {
    const c=make(),ctx=c.getContext('2d');
    drawRoots(ctx,edges,0,true);
    const mechanism=ctx.getImageData(0,0,W,H).data;
    const canopy=hero.getContext('2d').getImageData(0,0,W,H).data;
    let pixels=0,minX=W,minY=H,maxX=0,maxY=0;
    ctx.drawImage(hero,0,0);
    contour(ctx,sites[0],1.01,sites[0].ry*.21);ctx.fillStyle='white';ctx.fill();
    const subject=ctx.getImageData(0,0,W,H).data;
    const hud=[[984,132,251,121],[42,620,305,61],[368,620,514,61],[902,620,333,61],
      ...[0,1,2,3,4,5,6].map(id=>{
        const s=sites[id];ctx.font='700 10px sans-serif';
        const w=ctx.measureText(s.name.toUpperCase()).width+19;
        return [s.x-w/2,Math.min(607,s.y+s.ry*.91+14)-13,w,18];
      })];
    const type=make(), typeCtx=type.getContext('2d');
    coverHud(typeCtx,null,true);
    caps(typeCtx,'E GATHER / G GRAFT / H HARVEST / X PRUNE / Z UNDO / M ATLAS / ? RULES',44,702,9,'white',1.26);
    const glyphs=typeCtx.getImageData(0,0,W,H).data;
    let ui=0, largest=0, covered=0, subjectPixels=0, obscuredMechanism=0;
    for(const [, ,w,h] of hud)largest=Math.max(largest,Math.ceil(w)*h);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const a=(y*W+x)*4+3;
      const isUI=glyphs[a]>=128||hud.some(([left,top,w,h])=>x>=left&&x<left+w&&y>=top&&y<top+h);
      if(isUI)ui++;
      if(mechanism[a]>=128&&canopy[a]<128){pixels++;if(isUI)obscuredMechanism++;}
      if(subject[a]<128)continue;
      subjectPixels++;if(isUI)covered++;
      minX=Math.min(x,minX);minY=Math.min(y,minY);maxX=Math.max(x,maxX);maxY=Math.max(y,maxY);
    }
    return {subject:[minX,minY,maxX,maxY],pixels,covered,subjectPixels,ui,largest,obscuredMechanism};
  }
  globalThis.Art={vista,coverHud,coverMeasures,label,caps,panel,line,ellipse,glow,polygon,insignia};
})();
