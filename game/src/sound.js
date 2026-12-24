(() => {
  // Short envelopes of filtered noise make the field actions audible offline.
  let audio=null;
  const effects={
    gather:[.10,970,.10],graft:[.29,1540,.10],harvest:[.18,2400,.072],
    deliver:[.24,590,.086],prune:[.15,1900,.15],undo:[.12,740,.070],
    treat:[.18,1160,.075],wait:[.25,340,.067],win:[.46,470,.11],lose:[.56,180,.11]
  };
  function play(action){
    if(!effects[action]||!globalThis.AudioContext)return;
    try{
      audio??=new AudioContext();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      const [len,pitch,volume]=effects[action],n=Math.round(audio.sampleRate*len);
      const buffer=audio.createBuffer(1,n,audio.sampleRate),samples=buffer.getChannelData(0);
      const random=World.rng(n+pitch);
      for(let i=0;i<n;i++){
        const t=i/n;
        samples[i]=(random()*2-1)*Math.sin(Math.PI*Math.min(1,t*8))**2*(1-t)**3;
        if(t>.125)samples[i]=(random()*2-1)*(1-t)**4*.42;
      }
      const sound=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();
      sound.buffer=buffer;filter.type='bandpass';filter.Q=1.4;
      filter.frequency.setValueAtTime(pitch,audio.currentTime);
      filter.frequency.exponentialRampToValueAtTime(pitch*.36,audio.currentTime+len);
      gain.gain.value=volume;
      sound.connect(filter).connect(gain).connect(audio.destination);sound.start();
    } catch {
      // An unavailable audio device leaves visual feedback active.
    }
  }
  globalThis.FieldSound={play};
})();
