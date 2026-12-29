"use strict";

window.DungeonSound = (() => {
  let context, output, grit, muted=false;
  function wake() {
    try {
      const Audio=window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      if (!context) {
        context=new Audio();
        output=context.createGain();
        output.gain.value=muted?0:.54;
        output.connect(context.destination);
        grit=context.createBuffer(1,context.sampleRate*.65,context.sampleRate);
        const samples=grit.getChannelData(0);
        for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
      }
      if (context.state!=="running") context.resume().catch(()=>{});
    } catch {
      // Audio can be unavailable in local document previews.
    }
  }
  function voice(kind,frequency,duration,volume,offset=0,end=frequency) {
    if (!context || muted || context.state!=="running") return;
    const at=context.currentTime+offset;
    const gain=context.createGain();
    gain.gain.setValueAtTime(.0001,at);
    gain.gain.exponentialRampToValueAtTime(volume,at+.018);
    gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
    gain.connect(output);
    if(kind==="noise") {
      const source=context.createBufferSource(), filter=context.createBiquadFilter();
      source.buffer=grit;
      filter.type="bandpass";
      filter.frequency.setValueAtTime(frequency,at);
      filter.frequency.exponentialRampToValueAtTime(end,at+duration);
      filter.Q.value=.75;
      source.connect(filter).connect(gain);
      source.start(at);
      source.stop(at+duration);
      return;
    }
    const oscillator=context.createOscillator();
    oscillator.type=kind;
    oscillator.frequency.setValueAtTime(frequency,at);
    oscillator.frequency.exponentialRampToValueAtTime(end,at+duration);
    oscillator.connect(gain);
    oscillator.start(at);
    oscillator.stop(at+duration);
  }
  let track="",scene="",timer;
  const music={};
  function mix(){
    for(const [key,audio] of Object.entries(music)){
      if(document.hidden||muted||key!==track)audio.pause();
      else audio.play().catch(()=>{});
    }
  }
  function score(next,place){
    scene=place;
    if(next===track)return;
    track=next;
    if(next&&!music[next]){
      const audio=music[next]=new Audio("assets/"+next+".mp3");
      audio.loop=true;audio.volume=next==="ruins"?.32:.40;
    }
    clearInterval(timer);
    if(next==="ruins")timer=setInterval(()=>{
      if(document.hidden)return;
      if(scene==="camp")voice("noise",1600,.15,.056,0,800);
      else if(Math.random()<.42){
        voice("sine",790,.19,.045,0,425);voice("sine",650,.29,.015,.19,375);
      }else voice("noise",140,.64,.064,0,220);
    },1750);
    mix();
  }
  document.addEventListener("visibilitychange",mix);
  const sounds={
    shatter:()=>{voice("noise",2800,.6,.25,0,125);voice("triangle",180,.56,.16,0,36);},
    breakGuard:()=>{voice("noise",3600,.24,.26,0,760);voice("sine",960,.45,.18,0,210);},
    step:()=>{voice("noise",240,.18,.36,0,97);voice("noise",420,.22,.07,.17,125);},
    echo:()=>voice("noise",420,.22,.085,.58,125),
    turn:()=>voice("noise",650,.13,.12,0,260),
    wall:()=>voice("sine",100,.18,.2,0,48),
    encounter:()=>{voice("sine",76,.48,.25,0,36);voice("noise",690,.41,.22,0,150);},
    glitch:()=>{voice("square",95,.14,.085,.12,330);voice("sine",430,.2,.08,.16,130);},
    enemyStep:()=>{voice("noise",440,.12,.25,0,140);voice("noise",1430,.14,.11,.06,460);},
    impact:()=>{voice("noise",860,.15,.28,0,230);voice("triangle",152,.16,.13,0,53);},
    parry:()=>{voice("triangle",1230,.20,.16,0,590);voice("sine",1680,.15,.09,.016,1120);voice("noise",2380,.11,.22,0,980);},
    sword:()=>{voice("noise",2100,.23,.28,0,410);voice("triangle",103,.18,.11,.08,45);},
    magic:()=>{voice("sine",340,.45,.2,0,100);voice("triangle",490,.32,.12,.06,260);},
    spellImpact:()=>{voice("noise",940,.19,.22,0,100);voice("sine",76,.25,.12,0,38);},
    fire:()=>{voice("noise",900,.26,.22,0,160);voice("sine",340,.3,.14,0,100);},
    ice:()=>{voice("sine",1900,.3,.12,0,700);voice("triangle",2400,.18,.06,.07,1100);},
    thunder:()=>{voice("noise",3600,.12,.30,0,170);voice("square",85,.24,.07,.04,40);},
    heal:()=>{voice("sine",392,.4,.10);voice("sine",523,.5,.1,.09);voice("sine",659,.5,.08,.18);},
    might:()=>voice("triangle",180,.35,.13,0,540),
    weaken:()=>voice("sine",420,.35,.13,0,90),
    barrier:()=>{voice("sine",600,.4,.1);voice("triangle",900,.3,.05,.1);},
    return:()=>voice("sine",240,.55,.1,0,960),
    reward:()=>{voice("sine",196,.45,.15);voice("sine",294,.45,.12,.08);voice("sine",392,.55,.1,.16);}
  };
  return {
    wake,score,
    play:key=>sounds[key]?.(),
    toggle:()=>{
      muted=!muted;mix();
      wake();
      if(output){output.gain.cancelScheduledValues(context.currentTime);output.gain.setValueAtTime(muted?0:.54,context.currentTime);}
      return !muted;
    }
  };
})();
