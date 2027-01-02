"use strict";

(() => {
  // Keep the old functional terms searchable without displaying a second name.
  const searchAliases={
    fire:"火矢 発火",ice:"氷針",thunder:"雷撃",heal:"治癒",might:"武勇",weaken:"衰弱",
    barrier:"障壁 障壁生成",poison:"毒の付与 毒生成",antidote:"解毒",resistPoison:"耐毒",
    haste:"加速",slow:"減速",return:"帰還",echo:"残響",mirror:"反転"
  };
  const spellName=id=>Environment.spells[id]?.[0]||magicBook.find(s=>s.id===id)?.name||SkillTree.name(id);
  const arts={
    swift:{name:"燕返し",ratio:.55,load:.60,pressure:1,detail:"素早く斬り、次の手番を早める"},
    split:{name:"鐘砕き",ratio:1.28,load:1.55,pressure:3,detail:"重い一撃で体勢を削る"},
    sword:{name:"斬撃",ratio:1,load:1,pressure:1}
  };
  function pressure(n){
    enemy.balance-=n;
    if(enemy.balance>0)return false;
    S.play("breakGuard");enemy.balance=enemy.limit;enemy.skip=true;enemy.opening=true;return true;
  }
  const $=id=>document.getElementById(id);
  const D=window.Dungeon, S=window.DungeonSound;
  const {floors,gear,enemies}=window.Chapter;
  const physical=window.PhysicalMaster;
  physical.attach(window.Chapter);
  BioLab.installGallery(window.Chapter);
  const returnCost=()=>4+Math.min(6,2*(record().returns||0)), spellCost=4, cutCost=18;
  const chapterNames=["石門の迷宮","巡礼者の回廊","継ぎ目の迷宮","実行領域","崩壊圏","残響の深層"];
  const bosses={4:"7,2",9:"7,2",14:"7,2",19:"7,2",24:"7,2",29:"7,2"};
  const targetDurability=100;
  const targetOpponent={name:"試射用の的",art:"target",hp:targetDurability,practice:true};
  const campsite={
    outdoors:true,
    map:[".........","....X....",".........",".........","....H....","...L.Y...","....S....",".........","........."]
  };
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,reduced.matches?Math.min(ms,100):ms));
  let run, enemy, phase, busy, note, choices, returnFocus, developer=false;
  let encounterIntro=false, lastEncounterTap=0, initiative=null, activeActor=null, battleFinished=false;
  const encounterPause=520, inputQuietPeriod=280;
  const hpMax=()=>70+(run.level-1)*8;
  const mpMax=()=>16+(run.level-1)*2+(developer?0:Math.floor(run.learnedSpells.size/4));
  const xpGoal=()=>20+run.level*8;
  const power=()=>Math.max(1,Math.floor((run.attackOverride??(12+(run.level-1)*2+(!developer&&held()?.id===run.weapon?A.power(held()):gear[run.weapon].power)))*(run.environmentBody?.changed&&worn()?.mark!==5?.5:1)-(run.environmentBody?.loss?4:0)));
  const actionLoad=kind=>kind==="sword"?gear[run.weapon].actionLoad??CTB.WORK:CTB.WORK;
  function waitLabel(work){
    if(developer)return "負荷 "+work;
    const ratio=work===CTB.WORK?"標準":work===CTB.WORK/2?"標準の半分":"標準の"+(work*100/CTB.WORK)+"％";
    return "待ち時間は"+ratio;
  }
  const armor=()=>Math.max(0,Math.floor((run.defenseOverride??(worn()?Math.max(0,A.defense(worn())):gear[run.armor].power))*(run.environmentBody?.changed&&worn()?.mark!==5?2:1)));
  const paths=window.SidePaths;
  const inSide=()=>run?.side!=null;
  const record=()=>inSide()?run.rooms[run.side]:run.progress[run.floor];
  const floor=()=>inSide()?paths.maps[run.side]:floors[run.floor];
  const lockedDigital=id=>!developer&&!trialStart&&run.cycle===1&&SkillTree.byId[id]?.category==="digital";
  function newRoom(f){
    return {map:new Set(),opened:new Set(),seen:new Set(),defeated:new Set(),rested:new Set(),burned:new Set(),
      environment:Object.fromEntries(Object.entries(f.obstacles).map(([k,o])=>[k,newObstacle(o.id)])),bio:{},sites:{},step:0};
  }
  function remainingFaults(f,r){
    const left=Object.keys(f.faults).filter(k=>!r.opened.has(paths.gateKey(f,k)));
    return left.length?"残りのゆがみ "+left.length+"か所。必要な魔法は"+[...new Set(left.flatMap(k=>paths.spells[f.faults[k]]))].map(spellName).join("、")+"。":"ゆがみはすべて消えた。";
  }
  function visitRoom(index){
    closeModal();
    run.side=index;
    const f=floor();
    run.rooms[index]??=newRoom(f);
    enter(f.host,remainingFaults(f,record()));
  }
  function backToPortal(){
    closeModal();
    run.side=null;
    enter(run.floor,"もとの通路へ戻った。",run.anchor,true);
    run.anchor=null;saveGame(slot+".auto");
  }
  const counters=["decrypt","coordLock","deleteClone","overclock","nullify","paramLock"];
  const dangers=["装甲が攻撃をほぼ無効にする。解析してから復号しよう。","座標を移し、攻撃をかわす。座標固定が有効。","分身が連撃を加える。デリートで消せる。","一度に何度も攻撃する。オーバークロックで追いつこう。","傷と部位を再生する。ヌルで止めよう。","装備の強さを写し取る。パラメーターロックで防げる。"];
  function challenge(i){
    openModal("DANGER",bossNames[i],"記録の奥で強い気配がする。倒さずに戻っても記録は残る。戦闘中は退けない。\n"+dangers[i]+"\n推奨　伝説の武器と強化した防具",[
      command("引き返す","",()=>pathMenu(true)),
      command("奥へ進む","強敵と戦う",()=>{closeModal();return beginBattle(bossIds[i],1,false,null,i);},"accent")
    ]);
  }
  function pathMenu(atExit=false){
    const f=floor(),a=paths.routes[f.route],r=record(),last=f.n===a[2].length-1;
    const rewardText=last&&!r.finished?"研究点と武器を受け取る":"";
    openModal("PATH",f.name,remainingFaults(f,r)+"\n拾い残した武器 "+(r.left?.length||0)+"本。戻ってから再訪できます。",[
      ...(atExit===true||D.ahead().tile==="X"||r.finished?[command(last?"奥の記録を読む":"次の階へ",rewardText,()=>{
        if(!r.finished){
          r.finished=true;
          if(last){
            const first=!run.memories.includes(f.route);
            if(first)run.memories.push(f.route);
            const material=["水晶","鋼","骨","琥珀","銀","黒曜石"][f.route];
            run.pack.stock[material]=(run.pack.stock[material]||0)+4;
            const extra="　"+material+"を4個入手。"+reward(3);
            saveGame(slot+".auto");
            openModal("MEMORY","残された記録",a[3]+(first?"　研究点＋1。":"")+extra,
              [command("装備を確認する","",equipment),command("入口へ戻る","",backToPortal),command("ここに残る","",closeModal)]);
            return;
          }
        }
        if(!last)visitRoom(run.side+1);
        else openModal("MEMORY","残された記録",a[3],[command("戻る","",closeModal)]);
      },"primary")]:[]),
      ...(last&&(atExit===true||D.ahead().tile==="X")?[command(r.hunted?"強敵を討伐済み":"奥の気配を調べる",bossNames[f.route]+" ／ 任意",()=>challenge(f.route),"",!!r.hunted)]:[]),
      ...(f.n?[command("前の階へ","",()=>visitRoom(run.side-1))]:[]),
      command("本編に戻る","B"+(f.host+1)+"Fの入口へ。探索の記録は残ります。",backToPortal),command("閉じる","",closeModal)]);
  }
  function portalMenu(){
    const f=floor(),r=record(),a=paths.routes[f.route];
    r.map.add("13,4");D.drawMap();
    if(run.cycle<2){
      r.seen.add("portal");
      setNote("壁の奥で景色が揺れている。指がすり抜けた。物質に働きかける魔法では触れられない。");
      return;
    }
    const start=paths.maps.findIndex(m=>m.route===f.route),opened=r.opened.has("portal");
    const id=r.seen.has("analyzed")?a[1]:"analyze";
    const options=[];
    if(opened){
      for(let j=0;j<a[2].length;j++){
        if(j&&!run.rooms[start+j-1]?.finished)break;
        options.push(command("分岐 "+(j+1)+"階へ",run.rooms[start+j]?.finished?"探索済み":paths.hints[a[2][j]],()=>{
          run.anchor=D.position();visitRoom(start+j);
        }));
      }
    }else{
      options.push(pathSpell(id,()=>{
        r.seen.add("analyzed");
        if(id===a[1])r.opened.add("portal");
        D.refresh();portalMenu();
      }));
    }
    options.push(command("閉じる","",closeModal));
    openModal("PORTAL","B"+(run.floor+1)+"F ／ ポータル",opened?"入口が開いた。到達した階を選べます。":id==="analyze"?"向こう側の通路を調べよう。":"通路が見える。「"+spellName(id)+"」でつながりそうだ。",options);
  }
  function pathSpell(id,onCast){
    const cost=Math.max(1,Environment.spells[id][1]-1);
    return command(spellName(id),!treeAllows(id)?"魔法研究で習得できます":"魔力 "+cost+" ／ 残り "+run.mp,()=>{
      if(!treeAllows(id)||run.mp<cost)return;
      run.mp-=cost;practice(id);renderStats();S.play("magic");D.distort();onCast();
    },"primary",!treeAllows(id)||run.mp<cost);
  }
  function anomaly(tile,key,walk=false){
    if(tile==="O"){portalMenu();return true;}
    if(tile==="Z"){
      if(run.pack.trophies){setNote(run.pack.trophies===63?"光の奥に、宙に浮かぶ巨大な建物が見える。まだ道はつながっていない。":"琥珀色の光が強くなった。上空の光は"+(run.pack.trophies.toString(2).split("1").length-1)+"つに見える。");return true;}
      record().map.add(key);D.drawMap();
      setNote("向こうにも通路がある。解析しても、こちら側からつなぐ場所が見つからない。今は先に進めない。");return true;
    }
    if(tile!=="G")return false;
    const f=floor(),r=record(),flag=paths.gateKey(f,key);
    if(r.opened.has(flag))return false;
    if(run.cycle<2&&!trialStart){
      r.map.add(key);D.drawMap();
      setNote("通路の先がゆがんでいる。今の魔法では通れない。別の道から先へ進もう。");return true;
    }
    const code=f.faults[key],id="D"+String(code).padStart(2,"0");
    r.map.add(key);D.drawMap();
    if(walk){
      if(inSide()&&(code===6||code===9)){
        D.relocate("1,"+(f.map.length-2));D.distort();D.refresh();render();
        setNote("入口に戻された。次はゆがみの手前で［調べる］を使おう。");return true;
      }
      if(code===7||code===14){
        D.turn(2);render();setNote("向きが逆になった。正面から［調べる］で空間を安定させよう。");return true;
      }
      if(code===11){dp().changed=1;setNote("腕に力が入らない。［調べる］からリストアで戻せる。");renderStats();return true;}
      if(code===3){run.corruption=Math.min(corruptionMax(),run.corruption+4);run.hp=Math.max(1,run.hp-5);renderStats();}
      if(code===12){r.copies=2;setNote("通路の奥で敵が二体増えた。［調べる］で複製を消せる。");return true;}
    }
    const sequence=paths.spells[code];
    // Legacy saves kept a single step for the original branch gate.
    const step=flag==="gate"?r.step:r.seen.has(flag+":first")?1:0;
    const spell=sequence[step];
    const clear=()=>{
      if(code===11)dp().changed=0;
      if(code===12&&!r.keepCopies)r.copies=0;
      r.opened.add(flag);closeModal();D.refresh();
      setNote("ゆがみが消えた。奥の通路を進める。");render();
    };
    const options=[pathSpell(spell,()=>{
      if(flag==="gate")r.step=step+1;
      if(step+1===sequence.length)clear();
      else{r.seen.add(flag+":first");anomaly(tile,key);}
    })];
    if(code===11&&dp().changed)options.push(pathSpell("restore",()=>{dp().changed=0;clear();}));
    if(code===12)options.push(command("複製を引き受ける","この先の敵が3体に増える。",()=>{r.keepCopies=true;r.copies=2;clear();}));
    if(code===8||code===13)options.push(command("動き出すのを待つ","時間の流れが戻る代わりに、次の敵が先に動く。",()=>{r.late=true;clear();}));
    if(code===3||code===10)options.push(command("傷を覚悟で通る","最大生命の30％と残り魔力の半分を失う。",()=>{
      run.hp-=Math.ceil(hpMax()*.3);run.mp=Math.floor(run.mp/2);clear();
    },"",run.hp<=Math.ceil(hpMax()*.3)));
    options.push(command("離れる","",closeModal));
    openModal("PATH",Environment.names[id],paths.hints[code]+"\n"+"必要な魔法　"+sequence.slice(step).map(spellName).join(" → "),options);
    return true;
  }
  const digitalHere=()=>phase==="explore"?record().environment[D.key()]:null;
  const dp=()=>run.environmentBody;
  let digitalSnapshot=null, watchedEnvironment=null, menuEnvironment=null, bioMenuView=null;
  let composedArt=true;
  try{composedArt=localStorage.getItem("abyss-composed-art")!=="legacy";}catch(e){}
  const clock=WorldClock.create(worldTick);
  function newObstacle(id){
    const s=Environment.create(id);
    // The initial test fixtures have a supply, so they do not disappear before
    // the player reaches them. Once experimentally altered, their timers run.
    if(id==="P15"||id==="P17")s.testSource=true;
    return s;
  }
  const outputs=[
    {name:"微弱",level:4,scale:.25,mp:.4},{name:"弱",level:2,scale:.5,mp:.65},
    {name:"標準",level:1,scale:1,mp:1},{name:"強",level:3,scale:1.5,mp:1.5},
    {name:"最大",level:5,scale:2,mp:2.2}
  ];
  const adjustable=id=>["heat","cool","rot","corrode","weather","electric","air","water","time"].includes(id);
  const outputAllowed=(id,k)=>k===2||(!developer&&adjustable(id)&&treeAllows(id)&&outputs[k]?.level<=A.level(uses(id)));
  const scaledCost=(mp,k)=>Math.ceil(mp*outputs[k].mp);
  // Preview and casting use the same transition. Partial work belongs to this obstacle.
  function applyOutput(s,id,p,k){
    const strength=outputs[k].scale,origin=s.kind;
    if(!Environment.allowed(s).includes(id))return castEnvironment(s,id,p);
    const name=spellName(id);
    if(strength<1){
      const amount=(s.partial?.kind===origin&&s.partial.id===id?s.partial.amount:0)+strength;
      if(amount<1){
        s.partial={kind:origin,id,amount};
        return name+"：変化まであと"+Math.round((1-amount)*100)+"％。";
      }
    }
    const msg=castEnvironment(s,id,p);
    if(!msg.startsWith(name+"："))return msg;
    if(s.partial)delete s.partial;
    const factor=Math.max(1,strength);
    if(id==="cool"&&s.thaw)s.thaw=Math.round(s.thaw*factor*growth(id));
    if(id==="electric"&&s.electric)s.electric=Math.round(s.electric*factor*growth(id));
    if(["corrode","weather","rot"].includes(id)&&s.decay)s.decay=Math.max(1,Math.round(s.decay/factor)-(growth(id)>=1.1?1:0));
    if(factor>1){
      if(id==="heat"&&["water","hotwater"].includes(origin)&&s.kind==="hotwater"){
        s.kind="vapor";s.fuel=k===4?8:4;s.hot=0;
      }else if(id==="heat"&&s.hot)s.hot=Math.ceil(s.hot*factor);
      if(id==="time")Environment.tick(s,Math.round((factor-1)*4));
      if(id==="air"&&s.kind==="flame")s.fuel+=Math.round((factor-1)*4);
      if(k===4&&s.kind===origin&&((id==="water"&&origin==="rock")||(id==="heat"&&origin==="metal")))castEnvironment(s,id,p);
      if(k===4&&s.kind==="structure"&&["rot","weather","corrode"].includes(id))s.strength=Math.max(0,s.strength-20);
    }
    return name+"："+Environment.describe(s);
  }
  function castEnvironment(s,id,p){
    if(s.testSource&&Environment.allowed(s).includes(id)&&["air","fire","time","genWater","cool","water","electric","dry","discharge"].includes(id))s.testSource=false;
    return Environment.cast(s,id,p);
  }

  const inVoid=()=>run.floor>=20;
  const overdraw=()=>Math.ceil(hpMax()*(enemy?.art==="root"?.06:.08));
  const corruptionMax=()=>inVoid()?999:100;
  const hasLR=()=>!!gear[run.weapon].lr;
  const corruptionCost=kind=>(worn()?.abnormal?5:0)+(held()?.abnormal&&kind==="sword"?10:0)+(inVoid()?4:run.floor>=15?2:run.floor>=10?1:0)+(hasLR()?1:0)+(kind==="cut"?cutCost:kind==="replace"?6:kind==="inject"?8:0);

  function buildBio(f){
    return Object.fromEntries(Object.entries(f.bio||{}).map(([k,d])=>[k,{def:d,subject:BioLab.create(d.config,d.name),control:BioLab.create({}, "中立基準"),last:null}]));
  }
  const galleries=floors.slice(0,3);
  const campaign=galleries.map((f,i)=>{
    const map=f.map.slice(0,8).concat("#########");
    const obstacles={};
    if(i<2){
      const id=i?"D01":"P05";
      const key=i?"1,4":"3,3";
      const [x,y]=key.split(",").map(Number);
      map[y]=map[y].slice(0,x)+"Q"+map[y].slice(x+1);
      obstacles[key]=Object.values(f.obstacles).find(o=>o.id===id);
    }
    if(i===0)for(const [x,y,id] of [[3,4,"P15"],[5,6,"P17"]]){
      map[y]=map[y].slice(0,x)+"Q"+map[y].slice(x+1);
      obstacles[x+","+y]=Object.values(f.obstacles).find(o=>o.id===id);
    }
    return {...f,map,obstacles,bio:{}};
  });
  const originals=floors.slice();
  const A=window.Arsenal;
  const family=()=>gear[run.weapon].family||run.weapon;
  const held=()=>run.pack&&A.current(run.pack);
  const equippedName=()=>!developer&&held()?.name||gear[run.weapon].name;
  const uses=id=>run.pack?.practice[id]||0;
  const growth=id=>developer?1:A.factor(uses(id));
  const practice=id=>{
    if(!developer&&!enemy?.practice&&run.pack&&id!=="sword")run.pack.practice[id]=uses(id)+1;
  };
  const tickets=()=>Math.max(0,[4,9,14].filter(i=>run.progress[i].defeated.has(bosses[i])).length-run.pack.spent);
  const describeWeapon=(id,o)=>{
    const w=gear[id];
    const value=o?A.power(o):w.power;
    return [A.grades[w.grade],w.mat,"攻撃 "+(value>=0?"+":"")+value,waitLabel(w.actionLoad||1000),w.perk,A.materials[w.mat]?.[1],w.grade===4&&w.mat==="黒曜石"?"崩れた敵に追撃すると次の被害半減":"",w.family==="hammer"?"冷却中＋30%":"",o&&info(o)].filter(Boolean).join(" ／ ");
  };
  const itemLabel=o=>(o.locked?"★ ":"")+(o.name||gear[o.id].name)+(o.plus?" ＋"+o.plus:"")+" #"+o.uid;
  function receive(id){
    const o=A.add(run.pack,id);
    if(o)run.loot.add(id);
    else (record().left??=[]).push(id);
    return o;
  }
  function reward(bonus=0){
    let id=A.roll(run.floor,bonus);
    const mat=enemy?.visualConfig?.material;
    if(mat&&!enemy.boss&&Math.random()<.65){
      const matches=({metal:["鉄","鋼","銀"],bone:["骨"],flesh:["骨","木"],rock:["石","鋼"],plant:["木"],water:["水晶","銀"],gas:["琥珀","水晶"],information:["黒曜石","水晶"]})[mat]||[];
      const candidates=A.ids.filter(k=>k.includes("_")&&gear[k].grade===gear[id].grade&&matches.includes(gear[k].mat));
      if(candidates.length)id=candidates[Math.floor(Math.random()*candidates.length)];
    }
    if(A.legendary(id)){
      const pending=[...run.progress,...Object.values(run.rooms)].flatMap(p=>p.left||[]);
      const unique=A.ids.filter(k=>k!=="rift"&&A.legendary(k)&&!pending.includes(k)&&!A.owned(run.pack,k));
      id=unique.length&&(Math.random()<(bonus>=4?.25:bonus>=3?.15:.04))?unique[Math.floor(Math.random()*unique.length)]:A.ids.find(k=>k.includes("_")&&gear[k].grade===3);
    }
    (record().left??=[]).push(id);
    return "　"+A.grades[gear[id].grade]+"「"+gear[id].name+"」"+"を発見。［装備］から拾えます。";
  }
  function collect(){
    const left=record().left,a=run.pack;
    while(left.length&&A.legendary(left[0])&&A.owned(a,left[0]))left.shift();
    if(!left.length){equipment();return;}
    const id=left[0],out=o=>{
      if(o){
        if(o.locked||o===held())return;
        const pos=o.place;
        if(!A.remove(run,o,false))return;
        const next=A.add(a,id,pos);run.loot.add(next.id);
      }else if(!receive(id))return;
      left.shift();equipment();
    };
    const room=A.free(a,"hand")||A.free(a,"bag");
    const choices=room?[command("拾う","",()=>out(null))]:a.items.filter(o=>o.place!=="vault"&&o.place!=="quest"&&o!==held()&&!o.locked&&!A.legendary(o.id)).map(o=>
      command(itemLabel(o),A.progress(o.uses),()=>openModal("SWAP","この武器を捨てて交換しますか？",itemLabel(o)+" → "+gear[id].name,[command("やめる","",collect),command("交換する","元の武器は失われます",()=>out(o))])));
    openModal("FLOOR",gear[id].name,describeWeapon(id)+(room?"":"\n手放す武器を選んでください。★と装備中の武器は残ります。"),[
      ...choices,command("次を見る","",()=>{left.push(left.shift());collect();},"",left.length<2),command("戻る","",equipment)]);
    showArt(id);
  }
  function packMenu(tab="hand"){
    const a=run.pack,camp=phase==="camp",labels={hand:"携帯",bag:"荷物",vault:"倉庫"};
    const back=()=>packMenu(tab);
    const list=A.list(a,tab).concat(tab==="hand"?A.list(a,"quest"):[]);
    const options=Object.keys(labels).filter(p=>camp||p!=="vault").map(p=>command(labels[p]+" "+A.list(a,p).length+" / "+A.capacity[p],"",()=>packMenu(p),p===tab?"accent":""));
    for(const o of list){
      const equipped=o===held();
      const detail=()=>{
        const buttons=[command("戻る","",back)];
        if(!equipped&&tab!=="vault")buttons.push(command("装備する","",()=>{A.equip(run,o);renderStats();packMenu("hand");}));
        {
          buttons.push(command(o.locked?"★ 保護を解除":"☆ 保護する","",()=>{o.locked=!o.locked;detail();}));
          if(!equipped)for(const dest of Object.keys(labels)){
            if(o.id==="rift"&&dest==="bag")continue;
            if(dest===tab||(!camp&&dest==="vault"))continue;
            buttons.push(command(labels[dest]+"へ移す","",()=>{
              if(o.id==="rift"&&dest==="hand"){o.place="quest";back();return;}
              if(A.free(a,dest)){o.place=dest;back();return;}
              openModal("SWAP","入れ替える武器を選択",itemLabel(o),[command("戻る","",detail),...A.list(a,dest).filter(x=>x!==held()&&o.id!=="rift"&&x.id!=="rift").map(x=>command(itemLabel(x),A.progress(x.uses),()=>{x.place=tab;o.place=dest;back();}))]);
            }));
          }
          if(camp)buttons.push(command("名前を付ける","12文字まで。空欄で元に戻す",()=>{
            const field=document.createElement("input");field.maxLength=12;field.value=o.name;field.placeholder=gear[o.id].name;field.setAttribute("aria-label","武器の名前");
            openModal("NAME","武器の名前",gear[o.id].name,[command("保存","",()=>{o.name=field.value.trim().slice(0,12);renderStats();detail();}),command("やめる","",detail)]);
            $("dialogFields").append(field);field.focus();
          }));
          const history=a.sold.filter(t=>!A.legendary(t.id));
          for(const sell of camp?[true,false]:[false]){
            const verb=sell?"売却":"廃棄",cost=sell?A.salePrice(o)+" G":o.id==="rift"?"B20Fの竜から回収":A.legendary(o.id)?"本編のボス討伐で回収":"元に戻せません";
            buttons.push(command(verb,cost,()=>openModal("CONFIRM",verb+"しますか？",itemLabel(o)+"\n"+A.progress(o.uses)+" ／ "+cost+(A.legendary(o.id)?(sell?"。買い戻しは"+A.buyPrice(o)+" G。再売却は0 G。":"。討伐するまで使えません。"):sell&&!A.legendary(o.id)&&history.length===10?"\n"+itemLabel(history[9])+"が買い戻せなくなります。":sell?"":"。廃棄した武器は買い戻せません。"),[
              command("やめる","",detail),command(verb+"する","",()=>{A.remove(run,o,sell);back();})
            ]),"",o.locked||equipped));
          }
        }
        openModal("WEAPON",itemLabel(o),gear[o.id].name+" ／ "+A.progress(o.uses)+"\n"+describeWeapon(o.id,o),buttons);showArt(o.id);
      };
      options.push(command(itemLabel(o)+(equipped?" 装備中":""),A.progress(o.uses)+" ／ "+A.grades[gear[o.id].grade],detail));
    }
    options.push(command("閉じる","",closeModal));
    openModal("PACK","武器の管理",a.gold+" G ／ 戦闘中に選べるのは携帯中の武器です。★は売却・廃棄できません。",options);
    const tabs=document.createElement("div");tabs.className="pack-tabs";
    for(const b of Array.from($("dialogButtons").children).slice(0,camp?3:2))tabs.append(b);
    $("dialogFields").append(tabs);
    if(panelPad)setPanelPad(true);
    list.forEach((o,i)=>{
      const b=$("dialogButtons").children[i];
      const img=badge(o.id);img.alt="";img.className="gear-icon";b.prepend?.(img);
      b.dataset.grade=gear[o.id].grade;
    });
  }
  function catalogue(rank=0){
    const a=run.pack,opts=A.grades.map((g,i)=>{
      const group=A.ids.filter(id=>gear[id].grade===i);
      return command(g,group.filter(id=>a.found.has(id)).length+" / "+group.length,()=>catalogue(i),rank===i?"accent":"");
    });
    opts.push(command("閉じる","",closeModal));
    for(const id of A.ids.filter(id=>gear[id].grade===rank)){
      const known=a.found.has(id);
      opts.push(command(known?gear[id].name:"？？？",known?describeWeapon(id):gear[id].mat+"製 ／ 宝箱や強敵を探そう",()=>{},"",true));
    }
    openModal("COLLECTION","武器図鑑","発見 "+a.found.size+" / "+A.ids.length,opts);
    A.ids.filter(id=>gear[id].grade===rank).forEach((id,i)=>{if(a.found.has(id))showArt(id,$("dialogButtons").children[i+6]);});
  }
  function showArt(id,target){
    const img=badge(id);img.alt="";img.className=target?"gear-icon":"weapon-art";
    if(target)target.prepend?.(img);else $("dialogFields").append(img);
  }
  const bossIds=["hollow","beast","dragon","watcher","golem","nullknight"];
  const bossNames=["封印騎士","跳躍獣","分裂竜","時の番人","再生巨人","鏡の騎士"];
  const coreName=i=>bossNames[i]+"の核";
  const forgedNames={骨:"骨の胸当て",鉄:"鉄の胸甲",鋼:"鋼の胸甲",銀:"銀の胸甲",水晶:"水晶の胸甲",黒曜石:"黒曜石の胸甲"};
  const effects=[
    ["敵の防御を無視","体勢が崩れた敵に追撃","武器で25％追撃","行動が15％速い","部位破壊で生命＋30","敵の強打に合わせて威力＋40％"],
    ["強打の被害−25％","15％で回避","最初の一撃を無効化","減速を無効化","戦闘中一度だけ生命1で耐える","能力の書き換えを防ぐ"]
  ];
  const worn=()=>!developer&&run?.pack&&A.worn(run);
  const mark=o=>o?.mark==null?"":effects[gear[o.id].type==="armor"?1:0][o.mark];
  const abnormal=o=>gear[o.id].type==="armor"?"行動ごとに生命10％回復、汚染＋5":"武器で与えた被害の半分を吸収、汚染＋10";
  const info=o=>[mark(o),o.abnormal&&abnormal(o),o.pending&&"異常化を選択可能"].filter(Boolean).join(" ／ ");
  const plateLabel=o=>{
    const name=o.legend?"竜鱗の鎧":o.reforged&&forgedNames[o.mat];
    return itemLabel(name?{...o,name}:o)+(name&&!o.legend?"":"　"+o.mat);
  };
  function imprint(o,back){
    const a=run.pack,options=[command("戻る","",back)];
    if(o.pending)options.push(command("異常化を受け入れる",abnormal(o),()=>{
      o.abnormal=true;delete o.pending;back();
    }),command("異常化を断る","能力を維持する",()=>{delete o.pending;back();}));
    const canChange=(o.legend||A.legendary(o.id))&&o.id!=="rift"&&!o.abnormal;
    for(const rare of [false,true])for(const i of bossNames.keys()){
      const count=(rare?a.rareCores:a.cores)[i];if(rare&&!count)continue;
      const effect=effects[gear[o.id].type==="armor"?1:0][i];
      options.push(command(coreName(i)+" ×"+count+(rare?"（変異）":""),effect,()=>{
        openModal("FORGE","能力を付与しますか？",(mark(o)||"未加工")+" → "+effect+"。"+coreName(i)+"を1個使い、以前の能力は失われます。"+(canChange?"異常化の確率 "+(rare?10:5)+"％。":""),[
          command("やめる","",()=>imprint(o,back)),command("付与する","装備を保護します",()=>{A.enhance(run,o,i,rare);imprint(o,back);})]);
      },"",!count||o.pending));
    }
    openModal("FORGE",gear[o.id].type==="armor"?plateLabel(o):itemLabel(o),info(o)||"分岐の最終階で強敵を倒すと素材を入手できます。",options);
  }
  function plateList(mode,back){
    const a=run.pack;
    const list=a.plates.filter(o=>mode==="商人"?["sold","bag"].includes(o.place):o.place==="bag"||mode==="倉庫"&&o.place==="vault");
    const options=[command("戻る","",back)];
    if(mode==="商人")options.push(command(gear.leather.name+"を購入","80 G",()=>{if(a.gold>=80){a.gold-=80;A.plate(run,"leather");}plateList(mode,back);},"",a.gold<80));
    for(const o of list)options.push(command(plateLabel(o), (o===worn()?"装備中":o.place==="sold"?"売却済み":o.place==="vault"?"倉庫":"荷物")+" ／ 防御 "+A.defense(o),()=>plateDetail(o,mode,()=>plateList(mode,back))));
    openModal("ARMOR",mode+" ／ 防具",a.gold+" G",options);
    list.forEach((o,i)=>showArt(o.id,$("dialogButtons").children[options.length-list.length+i]));
  }
  function plateDetail(o,mode,back){
    const a=run.pack,again=()=>plateDetail(o,mode,back),equipped=o===worn(),key=A.stockKey(o.mat);
    const opts=[command("戻る","",back)];
    const confirm=(title,text,action)=>openModal("ARMOR",title,text,[command("やめる","",again),command("決定","",()=>{action();renderStats();back();})]);
    if(o.place==="sold"){
      opts.push(command("買い戻す",A.platePrice(o)+" G",()=>{A.reclaimPlate(run,o);back();},"",a.gold<A.platePrice(o)));
    }else{
      if(!equipped&&o.place==="bag")opts.push(command("装備する","防御 "+armor()+" → "+A.defense(o),()=>{A.wear(run,o);renderStats();back();}));
      opts.push(command(o.locked?"★ 保護を解除":"☆ 保護する","",()=>{o.locked=!o.locked;again();}));
      if(mode==="倉庫"&&!equipped)opts.push(command(o.place==="vault"?"引き出す":"預ける","",()=>{o.place=o.place==="vault"?"bag":"vault";back();}));
      if(mode==="鍛冶"){
        if(!o.legend)for(const mat of [o.mat,...Object.keys(A.plateStats).filter(m=>m!==o.mat)]){
          const up=mat===o.mat,n=up?1+Math.floor(o.plus/2):4,k=A.stockKey(mat);
          if(up&&o.plus>=10)continue;
          const label=up?"強化 ＋"+(o.plus+1):(forgedNames[mat]||mat)+"に作り替える";
          const text=k+" "+(a.stock[k]||0)+" / "+n+"　防御 "+A.defense(o)+" → "+A.defense({...o,mat,plus:o.plus+Number(up)})+"　"+A.plateStats[mat][1];
          opts.push(command(label,text,()=>confirm(label,text,()=>A.shape(run,o,mat)),"",!(a.stock[k]>=n)));
        }
        if(!a.plates.some(t=>t.legend))opts.push(command("竜鱗の鎧に鍛える","＋10、水晶と黒曜石を各6個",()=>confirm("最終加工","防御＋10。以後は材質を変更できません。",()=>A.ascend(run,o)),"",o.plus!==10||!(a.stock.水晶>=6&&a.stock.黒曜石>=6)));
        opts.push(command("特殊能力を付与",info(o),()=>imprint(o,again)));
      }
      const action=mode==="鍛冶"?"break":mode==="商人"?"sell":mode==="防具"?"drop":null;
      if(action&&!(o.legend&&action==="break")){
        const title={break:"分解",sell:"売却",drop:"廃棄"}[action];
        const text=action==="sell"?(o.legend?(o.traded?0:600):20+o.plus*10)+" G ／ 買い戻し "+A.platePrice(o)+" G":action==="break"?key+" ×"+(1+o.plus):o.legend?"ボスを倒すまで使えません。":"元に戻せません。";
        opts.push(command(title,text,()=>confirm(title+"しますか？",plateLabel(o)+"　"+text,()=>A.release(run,o,action)),"",equipped||o.locked));
      }
    }
    openModal("ARMOR",plateLabel(o),"防御 "+A.defense(o)+" ／ "+(o.mat==="革"&&o.id==="coat"||o.mat==="鋼"&&!o.reforged?"速度補正なし":A.plateStats[o.mat][1])+"　"+info(o),opts);
    showArt(o.id);
  }
  function forgeMenu(){
    const a=run.pack;
    const stock=Object.entries(a.stock).filter(([,n])=>n).map(([k,n])=>k+" ×"+n).join("　");
    const items=a.items.filter(o=>o.id!=="rift");
    openModal("FORGE","鍛冶", (stock||"素材は部位破壊や分解で手に入ります。")+"\n強化も打ち直しも失敗しません。",[
      command("戻る","",campHall),
      ...items.map(o=>command(itemLabel(o),"攻撃補正 "+A.power(o)+" ／ "+A.progress(o.uses),()=>forgeItem(o)))
    ]);
    items.forEach((o,i)=>showArt(o.id,$("dialogButtons").children[i+1]));
  }
  function forgeItem(o){
    const a=run.pack,w=gear[o.id],m=w.mat,c=A.costs[o.plus],back=()=>forgeItem(o);
    const confirm=(id,amount)=>{
      const target=gear[id],upgrade=o.id===id;
      openModal("SMITH",upgrade?"強化しますか？":"打ち直しますか？",itemLabel(o)+" → "+target.name+" ＋"+(o.plus+Number(upgrade))+
        "　攻撃補正 "+A.power(o)+" → "+A.power({...o,id,plus:o.plus+Number(upgrade)})+"\n"+target.mat+"を"+amount+"個使います。名前・熟練度・保護は引き継ぎます。"+(upgrade?"":"元の形には戻せない場合があります。"),[
        command("やめる","",back),command(upgrade?"強化する":"打ち直す","",()=>{if(A.forge(run,o,id))renderStats();back();})]);
      showArt(id);
    };
    const options=[command("戻る","",forgeMenu),
      command(c?"強化 ＋"+(o.plus+1):"最大まで強化済み",c?m+" "+(a.stock[m]||0)+" / "+c+"　攻撃補正 "+A.power(o)+" → "+(w.power+A.bonusPower[o.plus+1]):"",()=>confirm(o.id,c),"accent",!c||(a.stock[m]||0)<c),
      command("分解",m+" ×"+(w.grade+1)+" ／ 装備中・保護中は分解できません",()=>{
        openModal("DISMANTLE","分解しますか？",itemLabel(o)+" ／ "+A.progress(o.uses)+"\n武器は失われ、買い戻せません。",[
          command("やめる","",back),command("分解する","",()=>{A.salvage(run,o);forgeMenu();})]);
      },"",o===held()||o.locked||A.legendary(o.id))];
    const targets=A.targets(o);
    for(const id of targets){
      const t=gear[id],n=3+t.grade;
      options.push(command("打ち直し　"+t.name,t.mat+" "+(a.stock[t.mat]||0)+" / "+n+" ／ "+describeWeapon(id),()=>confirm(id,n),"",(a.stock[t.mat]||0)<n));
    }
    if(o.place!=="vault")options.push(command("特殊能力を付与",info(o),()=>imprint(o,back)));
    openModal("SMITH",itemLabel(o),w.name+" ／ "+A.progress(o.uses)+"\n"+describeWeapon(o.id,o),options);
    showArt(o.id);
    targets.forEach((id,i)=>showArt(id,$("dialogButtons").children[i+3]));
  }
  function buyMenu(){
    const a=run.pack,room=A.free(a,"bag")||A.free(a,"hand");
    openModal("RECLAIM","買い戻し",a.gold+" G ／ 通常は直近10本。伝説の武器は期限なし。"+(!room?"荷物に空きを作ってください。":""),[
      command("戻る","",merchant),...a.sold.map(o=>command(itemLabel(o)+"　"+A.buyPrice(o)+" G",A.progress(o.uses)+" ／ "+gear[o.id].name,()=>{
        A.buyBack(run,o);buyMenu();
      },"",(!room&&o.id!=="rift")||a.gold<A.buyPrice(o)))]);
    a.sold.forEach((o,i)=>showArt(o.id,$("dialogButtons").children[i+1]));
  }
  function merchant(){
    const a=run.pack;
    const stock=["hatchet","hammer","pick","knife",...A.ids.filter(id=>id.includes("_")&&gear[id].grade<=2).filter((_,i)=>i%10===run.deepest%10)];
    openModal("TRADE","商人",a.gold+" G ／ 購入すると携帯枠か荷物に入ります。",[
      command("売却する","武器を選んでください",()=>packMenu()),command("買い戻し",a.sold.length+"本",buyMenu),command("戻る","",campHall),
      ...stock.map(id=>{
        const cost=A.price(id)*2;
        return command(gear[id].name+"　"+cost+" G",describeWeapon(id),()=>{
          if(a.gold>=cost&&receive(id))a.gold-=cost;merchant();
        },"",cost>a.gold||(!A.free(a,"bag")&&!A.free(a,"hand")));
      })
    ]);
    stock.forEach((id,i)=>showArt(id,$("dialogButtons").children[i+3]));
  }
  const starters=["knife","hatchet","hammer"];
  const world=originals.map((original,i)=>{
    const f=campaign[i]||original;
    if(i%5===3){
      // The old exit becomes a fork. Both routes meet at the new staircase.
      const c=Math.floor(i/5),end=12+c%3,depth=3+Math.floor(c/2);
      const map=f.map.map((row,y)=>{
        const lane=row.replace("X",".").split("");
        for(let x=8;x<=end+1;x++){
          const corner=y===1||y===depth;
          const side=y>1&&y<depth&&(x===9||x===end);
          lane[x]=(corner&&x>=9&&x<=end)||side?".":"#";
        }
        if(y===1){lane[8]=".";lane[10]="E";lane[end]="X";}
        if(y===depth)lane[10]="Q";
        return lane.join("");
      });
      const id=["P05","P06","P08","P09","P07","P06"][c];
      const wall=Object.values(galleries[0].obstacles).find(o=>o.id===id);
      return {...f,map,enemies:{...f.enemies,"10,1":f.enemies["2,1"]},
        obstacles:{...f.obstacles,["10,"+depth]:{...wall,id,axis:"y"}}};
    }
    if(i%5)return f;
    const chapter=i/5;
    const reward=["lance","staff","pick","trident","frostaxe","sickle"][chapter];
    const obstacles={...f.obstacles};
    for(const [key,id] of [["1,8",["P06","P09","P06","P09","P06","P09"][chapter]],["7,8",["P05","P07","P08"][chapter%3]]]){
      obstacles[key]={...Object.values(galleries[0].obstacles).find(o=>o.id===id),id,axis:"x"};
    }
    return {...f,obstacles,map:[...f.map.slice(0,8),"#Q#####Q#","#.C.....#","#########"],treasure:{...f.treasure,"2,9":reward}};
  }).map(paths.expand);
  for(const f of world)for(const [k,id] of Object.entries(f.treasure||{}))if(id==="rift")f.treasure[k]="tonic";
  const memories=[
    "古い匙の柄に、小さな傷が三本。ミナは野営のたびに三人分の皿を並べた。",
    "濡れた紙に道順が残る。最後の曲がり角だけ、左利きのレンが書き足した。",
    "鏡の中だけ、私の肩に誰かの手がある。ミナと同じ赤い紐を巻いていた。",
    "焼けた名簿。レンの名を削った跡に、私の筆跡で「必ず戻る」とある。",
    "石に刻まれたミナの言葉。「帰り道を覚えていて。私が私を忘れても」",
    "三つの足音が一つずつ止まる。最後まで待ってくれたのは、いつもレンだった。"
  ];
  const story=[
    "二人を連れ戻す。手帳にはミナの名と、もう一人の筆跡。木壁にはファイアアローを。",
    "ミナの手紙「三人で来たのに、足音が四つある」",
    "声がした。「僕だよ。名前はまだ思い出さなくていい」。異常体には魔法の禁術を。",
    "管理者アリス「壊せば、ここに残る記憶も消える」。欠刻の剣を携え、竜の前で汚染を100に。",
    "相棒の声「僕を抜き取れば、ミナは帰れる」。ここではグリッチ片だけが頼りだ。",
    "ミナが握っていた札には、僕の字で『レン』。ようやく相棒の名を思い出した。"
  ];
  const slot="abyss.campaign.1";
  function encode(){
    const data=JSON.stringify({run,phase,pose:D.position(),time:clock.snapshot()},(_,v)=>v instanceof Set?{$set:[...v]}:v);
    return JSON.stringify({version:1,data,check:checksum(data)});
  }
  function checksum(s){
    let h=0;
    for(let i=0;i<s.length;i++)h=(Math.imul(h,31)+s.charCodeAt(i))>>>0;
    return h;
  }
  const seals=["日","月","星"];
  const patterns=["012","120","201","210","021","102"];
  const balconies=[
    ["#...X...#","#.##.##.#","#0..1..2#","#.#.#.#.#","#...#...#","###...###","#...S...#"],
    ["#X..#..0#","###.#.#.#","#..1..#.#","#.###.#.#","#.#...#2#","#.#.###.#","#...S...#"],
    ["#2..X..1#","#.#.#.#.#","#.#...#.#","#.##.##.#","#..0....#","###.#.###","#...S...#"],
    ["#0.....X#","#.###.###","#...#..1#","###.#.#.#","#2..#.#.#","#.###.#.#","#...S...#"],
    ["#...2..X#","#.#.###.#","#1..#...#","#.#.#.#.#","#.#...#0#","#.#####.#","#...S...#"],
    ["#X..#..1#","#.#.#.#.#","#.#.0...#","#.#####.#","#...2...#","###.#.###","#...S...#"]
  ].map(rows=>["#########",...rows,"#########"]);
  const chapter=()=>Math.floor(run.floor/5);
  const towerFloor=()=>!inSide()&&!developer&&run.floor%5===0;
  const towerState=()=>record().loft??={step:0,map:new Set()};
  const sequence=()=>patterns[chapter()].split("").map(i=>seals[i]).join(" → ");
  function stairs(){
    openModal("ASTRAL GALLERY","星見の回廊","螺旋階段の上には三つの紋章がある。"+sequence()+" の順で踏むと、宝箱へ降りる扉が開く。",[
      command("回廊に上る","途中でも入口へ戻れます",()=>{closeModal();ascend();},"primary"),
      ...(towerState().step===3?[command("昇降機で宝箱へ","開通済み",()=>{closeModal();descend(true);})]:[]),
      command("やめる","",closeModal)]);
    const img=document.createElement("img");img.className="stair";img.src="assets/tower5.webp";img.alt="螺旋階段";$("dialogFields").append(img);
  }
  function ascend(spawn){
    const state=towerState();
    phase="loft";watchedEnvironment=null;digitalSnapshot=null;
    D.reset({map:balconies[chapter()],tier:chapter()},state.map,new Set(),new Set(),spawn);
    $("floor").textContent="B"+(run.floor+1)+"F ／ 上層";
    $("place").textContent="星見の回廊";
    document.querySelector(".game").classList.toggle("overflow",inVoid());
    note=state.step===3?"扉は開いている。":"紋章の床を踏もう。順序は "+sequence()+"。";
    S.play("echo");render();
  }
  function descend(shortcut){
    const key=Object.keys(floor().treasure)[0];
    const [x,y]=key.split(",").map(Number);
    const spawn=shortcut?{x,y,dir:1}:{x:1,y:7,dir:0};
    enter(run.floor,shortcut?"昇降機が止まった。足元に木箱がある。":"螺旋階段を降り、入口へ戻った。",spawn,true);
    S.play("step");
  }
  function loftMove(tile){
    const state=towerState();
    if(tile==="X"){
      if(state.step===3)descend(true);
      else setNote("閉じた扉。次に踏むのは「"+seals[patterns[chapter()][state.step]]+"」。");
      return;
    }
    if(tile==="#"){setNote("石壁だ。");return;}
    S.play("step");note="";
    if(["0","1","2"].includes(tile)&&state.step<3){
      const order=patterns[chapter()];
      if(tile===order[state.step]){
        state.step++;S.play("reward");
        note=seals[tile]+"が灯った。";
        if(state.step===3){
          run.tonics+=inVoid()?0:1;run.shards+=inVoid()?1:0;
          if(!developer){const id=["knife","staff","pick","trident","frostaxe","sickle"][chapter()];(record().left??=[]).push(id);note+=gear[id].name+"を発見。下の階の［装備］から拾えます。";}
          note+="扉が開いた。"+(inVoid()?"グリッチ片":"傷薬")+"を得た。";
        }
      }else{
        state.step=tile===order[0]?1:0;
        note="順序が違う。次は「"+seals[order[state.step]]+"」。";
      }
    }
    render();
  }
  function support(){
    const a=enemy?.allies;
    if(!a||busy||a.ordered)return;
    const order=(label,detail,id,disabled,perform)=>{
      const o=command(label,detail,()=>{
        if(a.ordered||busy)return;
        a.ordered=true;closeModal();note=perform();render();
      },"",disabled);
      o.icon=id;return o;
    };
    openModal("BATTLE ORDERS","残響の仲間","手番ごとに指示は一つ。敵ごとに補充。退却しても消費は引き継ぐ。\n盾衛イオ　耐久 "+a.shield+"　／　祈祷師ノア　魔力 "+a.mana,[
      order("かばう","次の被害を耐久の範囲で肩代わり",3,!a.shield||a.cover,()=>{a.cover=true;S.play("parry");return "イオが盾を構えた。";}),
      order("盾打ち","耐久 8 ／ 敵の体勢を2削る",3,a.shield<8||enemy.glitch,()=>{a.shield-=8;S.play("impact");return pressure(2)?"イオが体勢を崩した！":"イオの盾打ち。体勢 −2。";}),
      order("祈り","魔力 4 ／ 主人公の生命を18回復",4,a.mana<4||run.hp>=hpMax(),()=>{a.mana-=4;run.hp=Math.min(hpMax(),run.hp+18);S.play("heal");return "ノアの祈りが傷を塞いだ。";}),
      order("灯火の補給","魔力 4 ／ 主人公の魔力を5回復",4,a.mana<4||run.mp>=mpMax(),()=>{a.mana-=4;run.mp=Math.min(mpMax(),run.mp+5);S.play("magic");return "ノアから魔力を受け取った。";}),
      command("戻る","",closeModal)]);
  }
  function decode(raw){
    const {version,data,check}=JSON.parse(raw);
    if(version!==1||typeof data!=="string"||checksum(data)!==check)throw Error();
    const save=JSON.parse(data,(k,v)=>{
      if(["__proto__","constructor","prototype"].includes(k))throw Error();
      return v?.$set?new Set(v.$set):v;
    });
    const {run:r,pose:p,phase:q,time:t}=save;
    if(r.progress.some(f=>f.loft&&(!(f.loft.map instanceof Set)||![0,1,2,3].includes(f.loft.step))))throw Error();
    if(q==="loft"&&(r.floor%5!==0||!(r.progress[r.floor].loft?.map instanceof Set)||![0,1,2,3].includes(r.progress[r.floor].loft.step)))throw Error();
    if(r.cycle==null)r.legacyCycle=true;
    r.cycle??=1;r.rooms??={};r.memories??=[];
    r.earned??=Math.max(r.learnedSpells.size,3+r.deepest+4*Object.entries(bosses).filter(([i,k])=>r.progress[i].defeated.has(k)).length);
    if(!Number.isSafeInteger(r.cycle)||r.cycle<1||!Number.isSafeInteger(r.earned)||r.earned<3||
      !Array.isArray(r.memories)||new Set(r.memories).size!==r.memories.length||r.memories.some(i=>!Number.isInteger(i)||!paths.routes[i]))throw Error();
    for(const [id,f] of Object.entries(r.rooms)){
      const room=paths.maps[id];
      if(!room||!Number.isInteger(+id)||!f.environment||!f.sites||!Number.isInteger(f.step)||f.step<0||f.step>paths.spells[room.code].length||
        !["map","defeated","opened","burned","rested","seen"].every(k=>f[k] instanceof Set))throw Error();
    }
    if(r.side!=null){
      const a=r.anchor;
      if(q!=="explore"||!Number.isInteger(r.side)||!r.rooms[r.side]||paths.maps[r.side].host!==r.floor||!a||
        a.x!==12||a.y!==4||![0,1,2,3].includes(a.dir))throw Error();
    }
    const map=r.side!=null?paths.maps[r.side].map:q==="loft"?balconies[Math.floor(r.floor/5)]:q==="camp"?campsite.map:world[r.floor].map;
    if(!["camp","explore","loft"].includes(q)||!Number.isInteger(r.floor)||r.floor<0||r.floor>r.deepest||r.deepest>=30||
       !Number.isInteger(r.deepest)||!Number.isInteger(p.x)||!Number.isInteger(p.y)||![0,1,2,3].includes(p.dir)||
       !map[p.y]?.[p.x]||"#XYLVOZ".includes(map[p.y][p.x])||!(r.hp>0)||!(r.level>0)||!r.environmentBody||
       !Number.isSafeInteger(t.ticks)||t.ticks<0||!(t.elapsed>=0&&t.elapsed<1000)||
       !(r.campMap instanceof Set)||!(r.learnedSpells instanceof Set)||!(r.loot instanceof Set)||
       !r.loot.has(r.weapon)||!r.loot.has(r.armor)||[...r.loot].some(id=>!gear[id])||
       r.progress.length!==30||!r.progress.every(f=>f.bio&&f.environment&&["map","defeated","opened","burned","rested","seen"].every(k=>f[k] instanceof Set)))throw Error();
    A.validate(r);
    [...r.progress,...Object.values(r.rooms)].forEach((f,i)=>{
      for(const [key,site] of Object.entries(f.sites||{})){
        const m=site.mutant;
        if(!m)continue;
        const base=enemies[(world[i]||paths.maps[Object.keys(r.rooms)[i-30]]).enemies[key]];
        const hunt=i>=30&&key==="trial";
        if((!hunt&&(!base||base.boss))||f.defeated.has(key)||!Number.isInteger(m.tier)||m.tier<0||m.tier>4||
          ![m.hp,m.max,m.stacks,m.attack,m.magic,m.heavy].every(v=>Number.isSafeInteger(v)&&v>0)||m.hp>m.max||
          !Array.isArray(m.parts)||m.parts.length!==2||!m.parts.every(n=>Number.isInteger(n)&&n>=0&&n<=(hunt?100:2)))throw Error("変異した敵の記録が不正です");
      }
    });
    for(const f of r.progress)if(f.left&&(!Array.isArray(f.left)||!f.left.every(id=>A.ids.includes(id))))throw Error();
    return save;
  }
  function saveGame(key=slot){
    if(developer||busy||!["camp","explore","loft"].includes(phase)||run.hp<=0)return;
    try{
      const raw=encode();decode(raw);
      const old=localStorage.getItem(key);
      if(old&&key===slot)localStorage.setItem(slot+".backup",old);
      localStorage.setItem(key,raw);
      if(key===slot){closeModal();setNote("冒険を保存しました。タイトルの「続きから」で再開できます。");}
    }catch(e){if(key===slot)$("dialogText").textContent="保存できません。ブラウザの空き容量と保存設定を確認してください。";}
  }
  function resumeGame(raw){
    const save=decode(raw);
    start(0);
    run=save.run;run.treeRestricted=false;
    if(!run.pack){
      for(const id of starters)run.loot.add(id);
      run.pack=A.create(run);A.init(run);
    }
    world.forEach((f,i)=>{
      const state=run.progress[i];
      for(const [key,o] of Object.entries(f.obstacles||{})){
        const wall=state.environment[key]??=newObstacle(o.id);
        // Old saves marked cleared wooden fences separately from environmental state.
        if(o.legacyFence&&state.burned.delete(key))Object.assign(wall,{kind:"ground",burn:0,decay:0});
      }
    });
    A.init(run);
    const message="記録を復元した。"+(inSide()?remainingFaults(floor(),record()):story[Math.floor(run.floor/5)]);
    if(save.phase==="loft")ascend(save.pose);
    else if(save.phase==="camp"){
      phase="camp";facility=null;selectedPlace=0;
      D.reset({...campsite,practiceTarget:run.practiceTarget},run.campMap,new Set(),new Set(),save.pose);
      note=message;render();
    }else{
      enter(run.floor,message,save.pose,true);
    }
    clock.restore(save.time);
    $("worldTime").textContent="経過 "+WorldClock.format(clock.seconds);
    render();
    if(run.legacyCycle)setNote("旧版の記録です。すでにクリアした方は［システム］で周回を引き継げます。");
  }
  function loadMenu(fromGame=false){
    const opts=[];
    for(const [suffix,label] of [["","手動保存"],[".auto","階の入口"],[".backup","前の手動保存"]]){
      try{
        const raw=localStorage.getItem(slot+suffix);
        if(!raw)continue;
        const s=decode(raw);
        opts.push(command(label,(s.run.cycle+"周目 "+(s.phase==="camp"?"野営地":s.run.side!=null?paths.maps[s.run.side].name:"B"+(s.run.floor+1)+"F"))+" ／ Lv."+s.run.level+" ／ "+WorldClock.format(s.time.ticks),()=>{closeModal();resumeGame(raw);}));
      }catch(e){opts.push(command(label,"記録が破損しています",()=>{},"",true));}
    }
    opts.push(command("記録ファイルを開く","JSON",()=>{
      const input=document.createElement("input");input.type="file";input.accept=".json";
      input.onchange=async()=>{try{
        const file=input.files[0];if(file.size>2000000)throw Error();
        const raw=await file.text();decode(raw);closeModal();resumeGame(raw);
      }catch(e){$("dialogText").textContent="このファイルは読み込めません。形式と版を確認してください。";}};
      input.click();
    }),command("戻る","",fromGame===true?systemMenu:title));
    openModal("CONTINUE","冒険の記録",fromGame===true?"読み込むと未保存の進行は失われます。":"再開する記録を選んでください。",opts);
  }
  $("continueGame").addEventListener("click",loadMenu);
  let initializing=false,trialStart=false;
  function newRun(first=0) {
    initializing=true;
    initiative=null;
    run={cycle:1,rooms:{},memories:[],earned:3,bugs:0,physicalProfile:physical.data.player,floor:0, deepest:0, corruption:0, ending:null, attackOverride:null, defenseOverride:null, speedOverride:100, enemySpeedOverride:100, trialPoison:0, trialEnemyPoison:0, trialParalysis:false, campMap:new Set(), practiceTarget:{durability:targetDurability}, hp:70, mp:16, xp:0, level:1, tonics:1, shards:0,
      weapon:"iron", armor:"coat", loot:new Set(["iron","coat",...(developer?[]:starters)]), heardStep:false,
      environmentBody:{}, conditionCarry:0, learnedSpells:new Set(), treeRestricted:false, progress:floors.map(f=>({bio:buildBio(f),environment:Object.fromEntries(Object.entries(f.obstacles||{}).filter(([,o])=>Environment.names[o.id]).map(([k,o])=>[k,newObstacle(o.id)])),map:new Set(), defeated:new Set(), opened:new Set(), burned:new Set(), rested:new Set(), seen:new Set()}))};
    if(first){
      run.level=first===15?9:first===10?6:3;
      run.hp=hpMax();
      run.mp=mpMax();
      run.tonics=2;
      run.weapon=first===15?"seamblade":first===10?"wardblade":"longsword";
      run.armor=first===15?"woven":first===10?"pilgrim":"mail";
      run.loot.add(run.weapon);
      run.loot.add(run.armor);
      run.progress[4].defeated.add("7,2");
      if(first>=10) run.progress[9].defeated.add("7,2");
      if(first>=15){
        run.progress[14].defeated.add("7,2");

      }
      run.pack=A.create(run);A.init(run);run.heardStep=true;
      initializing=false;enter(first,`B${first+1}Fからの試遊。${gear[run.weapon].name}、${gear[run.armor].name}、傷薬2個を持っている。`);
      return;
    }
    run.pack=A.create(run);A.init(run);
    enter(0,"薄明かりに浮かぶ石門を背に、迷宮へ踏み出す。");initializing=false;
  }
  function enter(index,message,spawn,restoring=false) {
    if(initiative&&!restoring)run.conditionCarry=CTB.carry(initiative);
    window.MagicVFX.clear();
    run.floor=index;
    digitalSnapshot=null;watchedEnvironment=null;
    const oldDepth=run.deepest;
    run.deepest=Math.max(run.deepest,index);
    if(oldDepth<20&&index>=20) message+=" 崩れた石札に「三重の葬鐘」の術が浮かび、記憶に刻まれた。";
    if(oldDepth<25&&index>=25) message+=" 青い断片から「水鏡の報い」の術を読み取った。";
    const restoreKey=floor().restoreWall;
    if(!restoring&&restoreKey&&record().environment[restoreKey]?.kind==="ground"){
      record().environment[restoreKey]=newObstacle(floor().obstacles[restoreKey].id);
      message+="　木製の壁が元に戻っている。";
    }
    if(restoring&&spawn&&floor().faults){
      const key=spawn.x+","+spawn.y;
      if(floor().faults[key])record().opened.add(paths.gateKey(floor(),key));
    }
    D.reset(floor(),record().map,record().opened,record().burned,spawn,record().environment,record().bio,record().defeated,record().sites??={},record().rested,{
      surface:index===0,get trophies(){return run.pack?.trophies||0;},up:!developer&&!inSide()&&index<20, first:run.cycle===1&&!trialStart, seen:record().seen
    });
    $("floor").textContent=`B${index+1}F ／ ${chapterNames[Math.floor(index/5)]}`;
    updatePlace();
    document.querySelector(".game").classList.toggle("overflow",inVoid());
    enemy=null;initiative=null;activeActor=null;battleFinished=false;
    run.buffs={};
    phase="explore";
    busy=false;
    $("foe").hidden=true;
    if(inSide()){
      $("floor").textContent="分岐 ／ "+run.cycle+"周目";
      note=message;
      if(!restoring&&!trialStart)saveGame(slot+".auto");
      render();return;
    }
    if(!developer&&!restoring&&!initializing){
      if(index>oldDepth&&index<20){run.hp=Math.min(hpMax(),run.hp+32);run.mp=Math.min(mpMax(),run.mp+6);}
      if(index===15&&index>oldDepth)run.corruption=Math.floor(run.corruption/2);
      if(index%5===0)message=story[index/5];
      if(index===20||index===25)message+="　「"+spellName(index===20?"echo":"mirror")+"」が使えるようになった。";
      if(index===1)message="左の壁を通れないときは北側から回り込める。";
      if(index===19&&!inSide()){
        const blade=run.pack.items.find(o=>o.id==="rift");
        if(blade&&blade.place!=="vault")A.equip(run,blade);
        message=blade?"胸に剣のない竜が待ち構えている。欠刻の剣を装備し、汚染100％で竜を倒そう。":"竜の胸に一本の剣が刺さっている。";
      }
      if(index===29&&!inSide()){
        A.equip(run,A.recover(run,"rift"));
        message="欠刻の剣が手に戻った。六手耐え、欠刻で三度割り込もう。";
      }
      if(index>=20){run.shards=Math.max(run.shards,2);run.hp=Math.max(run.hp,Math.ceil(hpMax()*.65));}
      if(!trialStart)saveGame(slot+".auto");
    }
    if(!developer&&!initializing&&index%5===0&&!record().opened.has("2,9"))message+="　南に武器庫。東端の入口は"+({P05:"手斧",P07:"手斧",P08:"戦槌"})[floor().obstacles["7,8"].id]+"で開く。";
    if(!developer&&floor().route!=null)message+="　東の脇道から光が漏れている。";
    if(!restoring&&index===20&&oldDepth<20)message="振り返ると、さっきくぐった扉は消えていた。　"+message;
    note=message;
    render();
  }
  function inBioGallery(){return phase!=="camp"&&developer&&run.floor===2&&Number(D.key().split(",")[1])>=9;}
  function updatePlace(){
    $("place").textContent=developer&&run.floor===2&&Number(D.key().split(",")[1])>=9?"生体実験区画":floor().name;
  }
  function bar(id,value,max,label) {
    $(id).style.width=Math.max(0,value/max*100)+"%";
    $(id+"Value").textContent=label;
  }
  function syncFoeArt(){
    const eligible=phase==="battle"&&!!enemy?.visualConfig&&enemy.art!=="root"&&!enemy.practice;
    const painted=phase==="battle"&&!developer&&enemy?.portrait;
    $("foe").dataset.paint=painted?"yes":"no";
    const scene=$("foe");
    scene.classList.toggle("challenge",!!painted&&enemy.hunt!=null);
    scene.style.backgroundImage="";
    scene.style.backgroundPosition="";
    if(painted){
      $("foeBody").style.backgroundImage='url("assets/encounters/'+enemy.portrait+'.webp")';
      const style=$("foeBody").style;
      if(enemy.hunt!=null){
        scene.style.backgroundImage='url("assets/skies.webp")';
        scene.style.backgroundPosition=(enemy.hunt%2)*100+"% "+Math.floor(enemy.hunt/2)*50+"%";
        style.backgroundImage='url("assets/challengers.webp")';
        style.backgroundSize="300% 200%";
        style.backgroundPosition=(enemy.hunt%3)*50+"% "+Math.floor(enemy.hunt/3)*100+"%";
      }else{style.backgroundSize="";style.backgroundPosition="";}
      $("foeBody").dataset.composite="false";
      $("foeGraphic").hidden=true;
      $("foeArtToggle").hidden=true;
      $("foeArtToggle").disabled=busy;

      $("poise").textContent=enemy.limit?(enemy.opening?"敵がよろめいた！ 次の武器攻撃は威力1.6倍。":"体勢  "+"◆".repeat(enemy.balance)+"◇".repeat(enemy.limit-enemy.balance))+(enemy.brittle?"　もろい":"")+(enemy.chilled?"　冷却":"")+(enemy.veil?"　半減":"")+(targetPart()?"　"+targetPart().name+targetPart().hp:""):"";
      $("foe").dataset.intent=enemy.glitch?"curse":upcoming().includes("強打")?"heavy":"normal";
      return;
    }
    $("foeArtToggle").disabled=false;
    $("poise").textContent="";
    $("foeBody").style.backgroundImage="";
    const shown=eligible&&(composedArt||enemy.bioTrial);
    $("foeBody").dataset.composite=shown?"true":"false";
    $("foeGraphic").hidden=!shown;
    $("foeArtToggle").hidden=!eligible||!!enemy.bioTrial;
    $("foeArtToggle").textContent=composedArt?"外見：合成":"外見：従来";
    $("foeArtToggle").setAttribute("aria-pressed",String(composedArt));
    if(shown)drawFoeGraphic();
  }
  function drawFoeGraphic(){
    if(phase!=="battle"||!enemy?.visualConfig||$("foeGraphic").hidden)return;
    MonsterVisual.render($("foeGraphic"),{config:enemy.visualConfig,hp:enemy.hp,energy:enemy.bioBody?.energy??100,status:enemy.bioBody?.status??{cold:enemy.chill?1:0,poison:enemy.poison||0}},reduced.matches?0:performance.now());
  }
  function renderGraphics(){
    if(document.hidden||!$("opening").hidden)return;
    drawFoeGraphic();
    if(bioMenuView&&!$("modal").hidden){
      const {unit,test,ref}=bioMenuView,t=reduced.matches?0:performance.now();
      MonsterVisual.render(test.art,unit.subject,t);MonsterVisual.render(ref.art,unit.control,t);
    }
  }
  function renderStats() {
    bar("hp",run.hp,hpMax(),`${run.hp} / ${hpMax()}`);
    bar("mp",run.mp,mpMax(),`${run.mp} / ${mpMax()}`);
    $("xpLabel").textContent="Lv."+run.level+" 経験値";
    bar("xp",run.xp,xpGoal(),run.xp+" / "+xpGoal());
    $("riskLabel").textContent=run.corruption>100?"汚染（臨界超過）":"汚染";
    bar("risk",Math.min(run.corruption,100),100,run.corruption+"%");
    $("gear").textContent=(hasLR()?"LR｜":"")+equippedName();
    $("gear").classList.toggle("lr",hasLR());
    if(enemy?.bioTrial) $("foeName").textContent=`${enemy.name}　MP ${enemy.mp}/${enemy.maxMp}　動力 ${enemy.bioBody.energy}%`;
    if(enemy?.practice) $("foeName").textContent=`${enemy.name}　耐久 ${enemy.hp} / ${enemy.max}`;
    $("health").textContent=!enemy||developer||enemy.practice?"":enemy.art==="root"?"割り込み "+enemy.interrupts+" / 3":"HP "+enemy.hp+" / "+enemy.max;
    if(enemy) $("foeHp").style.width=(enemy.art==="root"?Math.min(1,enemy.interrupts/3):enemy.hp/enemy.max)*100+"%";
  }
  function command(label,detail,action,style="",disabled=false) {
    return {label,detail,action,style,disabled};
  }
  function createButton(choice) {
    const button=document.createElement("button");
    button.type="button";
    button.className=choice.style;
    button.disabled=choice.disabled;
    button.textContent=choice.label;
    if(choice.icon!==undefined){
      const image=document.createElement("img");image.className="sigil";image.alt="";
      image.src="assets/tower"+choice.icon+".webp";button.prepend?.(image);
    }
    if(choice.detail) {
      const small=document.createElement("small");
      small.textContent=choice.detail;
      button.append(small);
    }
    button.addEventListener("click",choice.action);
    return button;
  }
  function setNote(message) {
    note=message;
    $("note").textContent=note;
  }
  function heavyTurn() {
    return enemy.turn%3===1;
  }
  function dragonVenting() {
    return enemy.art==="dragon"&&enemy.turn%3===2;
  }
  function plan(){
    if(enemy.bioTrial)return BioCombat.chooseAction(enemy);
    // Keep the intent the player has seen until this enemy's turn expires.
    if(enemy.intent?.turn===enemy.turn)return enemy.intent;
    const a=BioCombat.chooseAction(enemy);
    const style=enemy.visualConfig.shape;
    if(enemy.turn>0&&enemy.balance<=1&&!enemy.braced){
      Object.assign(a,{kind:"brace",load:820,cost:0,power:0});
    }else if(enemy.turn>0&&enemy.hp<=enemy.max*.35&&enemy.turn%2===0){
      Object.assign(a,{kind:"heavy",load:1400,cost:0,power:enemy.heavy});
    }else if(style==="wing"&&a.kind==="sword"){
      Object.assign(a,{kind:"dive",load:820,power:Math.ceil(enemy.attack*.85)});
    }else if(enemy.turn>0&&enemy.glitch&&enemy.mp>=4&&a.kind==="sword"){
      Object.assign(a,{kind:"magic",cost:4,power:enemy.magic,load:1120});
    }
    return enemy.intent={...a,turn:enemy.turn};
  }
  function upcoming() {
    if(enemy.bioTrial||enemy.properties){const a=plan();if(a.kind==="brace")return "立て直し・体勢回復";if(a.kind==="dive")return "急降下・速攻";return a.kind==="magic"?"魔法攻撃":a.kind==="heavy"?"強打":"通常攻撃";}
    if(enemy.art==="root") return `消去処理 ${enemy.cycles}/6 ／ 割込 ${enemy.interrupts}/3`;
    if(dragonVenting()) return "排熱中・反撃なし";
    if(enemy.art==="keeper"&&heavyTurn()) return "強打・門の裁定";
    if(enemy.art==="golem"&&enemy.turn%3===2) return "石殻が開いた";
    if(enemy.art==="dragon"&&heavyTurn()) return "強打・焼却ブレス";
    if(enemy.art==="null"&&heavyTurn()) return "強打・断絶斬り";
    return heavyTurn()?"強打":"通常攻撃";
  }
  // Attack organ and protective layer, in portrait order.
  const anatomy=[
    "牙 bone 鉄環 metal","香炉 metal 肋骨 bone","処刑斧 metal 鎖帷子 metal",
    "大顎 bone 六眼 flesh","触腕 water 骸骨 bone","刃輪 metal 石面 rock",
    "石拳 rock 胸碑 rock","飛膜 flesh 頭蓋 bone","槍先 metal 胴鎧 metal",
    "黒刃 metal 黒輪 rock","鎌腕 bone 鏡翅 rock","針嘴 bone 防毒面 metal",
    "火袋 flesh 逆鱗 bone","怨爪 bone 頭骨 bone","白磁の指 rock 陶面 rock",
    "鐘舌 metal 鐘身 metal","秤鎖 metal 胸甲 metal"
  ];
  function prepareField(){
    const parts=anatomy[Number(enemy.portrait)].split(" ");
    enemy.parts=[0,2].map(i=>({name:parts[i],type:parts[i+1],hp:enemy.boss?4:2}));
    const [x,y]=(enemy.hunt!=null?D.ahead().key:enemy.key).split(",").map(Number);
    const nearby=Object.entries(record().environment).find(([key,s])=>{
      const [a,b]=key.split(",").map(Number);
      return Math.abs(x-a)+Math.abs(y-b)<=2&&["water","ice","rock","wood","plant","metal"].includes(s.kind);
    });
    enemy.field=nearby?({plant:"wood"}[nearby[1].kind]||nearby[1].kind):
      ["water","rock","wood","metal"][(run.floor+x+y)%4];
    enemy.terrainSource=nearby?"近くの"+Environment.names[nearby[1].id]:"足元";
  }
  const fieldNames={water:"水たまり",ice:"氷床",rock:"岩盤",wood:"枯れ枝",metal:"鉄床",sand:"砂地",steam:"蒸気",ash:"灰",spent:"乾いた床"};
  // Spell, resulting terrain, outcome, damage multiplier, poise damage.
  const fields={
    water:[["cool","ice","冷却で敵の体勢を2削る",0,2],["electric","spent","感電で敵の体勢を2削る",1.6,2],["heat","steam","蒸気で次の被害半減",1,0]],
    ice:[["heat","spent","融解・冷却中は倍撃",1,0],["sword","spent","氷片で装甲を2削る",1.2,1]],
    rock:[["weather","sand","砂礫で敵をもろくし、体勢を2削る",.8,2]],
    sand:[["air","spent","砂塵で次の被害半減",1,1]],
    wood:[["fire","ash","延焼で敵の体勢を1削る",1.7,1],["rot","sand","腐朽・次の被害半減",.6,1]],
    metal:[["corrode","spent","錆で装甲の耐久を2削り、敵をもろくする",.6,1],["electric","spent","雷撃で敵の体勢を3削る",1,3]],
    steam:[["cool","spent","凝結・冷却",.6,1]]
  };
  const targetPart=()=>enemy?.parts?.[enemy.aim];
  function breakPart(part,amount){
    if(!part?.hp)return "";
    part.hp=Math.max(0,part.hp-amount);
    if(part.hp)return "　"+part.name+" 残り"+part.hp;
    if(part===targetPart())enemy.aim=null;
    if(held()?.mark===4)run.hp=Math.min(hpMax(),run.hp+30);
    S.play("breakGuard");
    return "　"+part.name+"破壊！"+(part===enemy.parts[0]?"敵から受けるダメージが30％減った。":"武器威力＋35%");
  }
  function fieldDamage(id,scale){
    // Ground discharge reaches the whole body, regardless of the selected part.
    const body=enemy.properties||BioMaster.profile(enemy.visualConfig?.material||"neutral");
    const factor=id==="electric"?physical.reaction(body,id).factor:id==="heat"&&enemy.chilled?2:1;
    return Math.ceil((8+run.level)*scale*factor*growth(id));
  }
  function tactics(){
    const p=targetPart();
    const choices=enemy.parts.map((part,i)=>command(part.name+" ／ "+BioMaster.axes.material.values[part.type],
      part.hp?"部位の耐久は残り"+part.hp+"。壊すと"+(i?"武器攻撃の威力が35％上がる。":"敵から受けるダメージが30％減る。"):"破壊済み",()=>{
        enemy.aim=i;closeModal();note=part.name+"を狙う。武器か物性術で攻撃。";render();
      },"accent",!part.hp));
    if(p)choices.push(command("本体を狙う","照準解除",()=>{enemy.aim=null;closeModal();render();}));
    for(const [id,next,effect,scale] of fields[enemy.field]||[]){
      const cost=id==="sword"?0:Environment.spells[id][1];
      choices.push(command(fieldNames[enemy.field]+" → "+(id==="sword"?"砕く":spellName(id)),
        (treeAllows(id)?"":"未習得 ／ ")+"MP "+cost+" ／ 威力 "+fieldDamage(id,scale)+" ／ "+effect+" → "+fieldNames[next],()=>{closeModal();act("terrain",id);},"primary",run.mp<cost||!treeAllows(id)));
    }
    choices.push(command("閉じる","",closeModal));
    openModal("TACTICS","部位と地形","照準　"+(p?.name||"本体")+" ／ "+enemy.terrainSource+"・"+fieldNames[enemy.field]+
      "\n部位を選ぶと破壊まで狙う。武器で耐久−1、専用技・物性術で−2。地形のボタンを押すとすぐに術を使い、手番が終わります。",choices);
  }
  async function fieldAction(row){
    const [id,next,effect,scale,stagger]=row;
    run.mp-=id==="sword"?0:Environment.spells[id][1];
    await castVisual(({electric:"thunder",fire:"fire",heat:"fire"})[id]||"ice",id);
    if(resolveCombatDeath())return;
    const hit=fieldDamage(id,scale);
    enemy.hp=Math.max(0,enemy.hp-hit);
    note=fieldNames[enemy.field]+" → "+fieldNames[next]+"　−"+hit+" ／ "+effect;
    if(id==="electric"&&hit>0)enemy.shocked=true;
    enemy.field=next;
    const site=record().sites?.[enemy.key];
    if(site?.field)site.field=next;
    if(id==="cool")enemy.chilled=true;
    if(id==="heat")enemy.chilled=false;
    if(["corrode","weather"].includes(id))enemy.brittle=true;
    if(["corrode","sword"].includes(id))note+=breakPart(enemy.parts[1],2);
    if(["air","rot"].includes(id)||next==="steam")enemy.veil=true;
    if(stagger&&pressure(stagger))note+="　体勢を崩した！";
    flash($("foe"),"hit");
  }
  const techniqueFamily=()=>({bow:"knife",crossbow:"pick",fist:"hammer",whip:"hatchet",throw:"lance"})[family()]||family();
  function signature(){
    const w=techniqueFamily();
    const skills={
      knife:["喉笛縫い",.84,.68,1,"崩れた敵には威力倍増"],
      hatchet:["根断ち",1,1.1,2,"攻撃部位に追加損傷1"],
      hammer:["落鐘",1.15,1.2,enemy.brittle?5:3,"敵がもろくなっていると、体勢を5削る。"],
      lance:["迎え突き",.88,1.15,2,"次の被害半減"],
      staff:["星汲み",.65,1,1,"魔力を3回復"],
      pick:["石割り",1,1.18,2,"装甲に追加損傷2"],
      trident:["潮雷",enemy.field==="water"||enemy.field==="metal"?1.85:1,1.15,2,"水・鉄床で威力上昇"],
      frostaxe:["氷葬",1.16,1.12,enemy.chilled?5:2,"冷えている敵の体勢を5削る。"],
      sickle:["命刈り",1,1.2,2,"生命を8回復"]
    };
    if(!skills[w])return null;
    const [name,ratio,load,stagger,detail]=skills[w];
    return {name,ratio:w==="knife"&&enemy.opening?ratio*2:ratio,load,pressure:stagger,detail};
  }
  function specialEffect(){
    switch(techniqueFamily()){
      case "hatchet":return breakPart(enemy.parts[0],1);
      case "pick":return breakPart(enemy.parts[1],2);
      case "lance":enemy.veil=true;break;
      case "staff":run.mp=Math.min(mpMax(),run.mp+3);break;
      case "sickle":run.hp=Math.min(hpMax(),run.hp+8);break;
    }
    return "";
  }
  function material(){
    if(targetPart())return BioMaster.profile(targetPart().type);
    return enemy.properties||BioMaster.profile(enemy.visualConfig?.material||"neutral");
  }
  function multiplier(){
    if(!enemy?.limit)return 1;
    const m=material(),w=family();
    let bonus=enemy.brittle?.35:0;
    if(enemy.parts[1].hp===0)bonus+=.35;
    if(w==="knife"&&enemy.opening)bonus+=.5;
    if(w==="hatchet"&&m.hardness!=null&&m.hardness<=2)bonus+=.25;
    if(w==="hammer"&&enemy.brittle)bonus+=.5;
    if(w==="hammer"&&enemy.chilled)bonus+=.3;
    if(enemy.heatedBy===held()?.uid&&enemy.burnable)bonus+=.5;
    if(w==="pick"&&m.hardness>=3)bonus+=.4;
    if(w==="trident"&&(enemy.chilled||m.phase==="liquid"))bonus+=.4;
    if(w==="frostaxe"&&enemy.chilled)bonus+=.75;
    return 1+bonus+(developer?0:A.bonus(gear[run.weapon],m,enemy));
  }
  function damageFor(kind){
    return Math.max(0,Math.ceil(baseDamage(kind)*(kind==="sword"?multiplier()*(developer?1:A.factor(held()?.uses)):1)*(enemy?.opening&&kind==="sword"?1.6:1))-(kind==="sword"&&held()?.mark!==0?Math.min(enemy.defenseBonus||0,Math.floor(power()/4)):0));
  }
  function baseDamage(kind) {
    if(enemy?.bioTrial){
      const basic=kind==="magic"?21+(run.level-1)*2:power()+(kind==="cut"?6:0);
      return kind==="sword"&&!physical.reaction(enemy.bioBody.properties,"sword").factor?0:BioCombat.damage(basic+(run.buffs?.might?6:0),enemy.defense);
    }
    if(kind==="sword"&&enemy.glitch&&!hasLR()&&!enemy.opening)return 0;
    if(kind==="cut") return Math.ceil((power()+6)*(developer?1:A.factor(held()?.uses)));
    const base=power()+(kind==="magic"?9:0)+(run.buffs?.might?6:0);
    if(enemy.properties){
      const reaction=physical.reaction(enemy.properties,kind==="sword"?"sword":"fire");
      if(reaction.factor>0)return Math.ceil(base*reaction.factor);
      if(kind==="magic")return 0;
    }
    if(dragonVenting()) return Math.ceil(base*1.25);
    if(enemy.art==="null"&&heavyTurn()&&kind==="sword") return Math.ceil(base*.7);
    if(enemy.art!=="golem") return base;
    if(enemy.turn%3===2) return Math.ceil(base*1.5);
    return kind==="sword"?Math.ceil(base*.75):base;
  }
  function renderWorldStatus() {
    renderStats();
    const vis=phase==="explore"?Environment.visibility(record().environment[D.key()],run.environmentBody):"";
    document.querySelector("#view").style.filter=vis==="cipher"?"contrast(0) brightness(.35)":vis==="dark"?"brightness(.22)":vis==="mist"?"contrast(.45) brightness(.8) blur(2px)":"";
    $("map").style.visibility=vis==="cipher"?"hidden":"visible";
    const status=[];
    const duration=n=>phase==="battle"?Math.ceil(initiative?CTB.remaining(initiative,n):n*CTB.STEP)+"刻":n+"秒";
    for(const k of Digital.buffs.concat(["link","loss","changed"]))if(dp()[k])status.push((Digital.magic[k]||({loss:"消去段階",changed:"能力改変"})[k])+" "+(["loss","changed"].includes(k)?dp()[k]:duration(dp()[k])));
    for(const [k,label] of [["poison","毒"],["burn","火傷"],["resistPoison",spellName("resistPoison")],["resistHeat","耐熱"],["resistCold","耐寒"],["resistElectric","耐電"],["night","暗視"],["sticky","粘着"],["paralysis","麻痺"],["haste",spellName("haste")],["slow",spellName("slow")]])if(run.environmentBody[k])status.push(`${label} ${duration(run.environmentBody[k])}`);
    if(phase==="battle"){
      for(const [key,label] of [["might",spellName("might")],["barrier",spellName("barrier")],["mirror",spellName("mirror")]]){
        if(run.buffs?.[key]) status.push(`${label} ${run.buffs[key]}${initiative?"刻":""}`);
      }
      if(enemy.mutated)status.push(describeMutant(enemy));
      if(enemy.mutable)status.push((enemy.glitch?"異常体 ／ ":"")+"異常片 "+run.bugs+" ／ 敵MP "+enemy.mp);
      if(enemy.chill) status.push("敵：冷却 "+duration(enemy.chill));
      if(enemy.slow)status.push("敵：スロウ "+duration(enemy.slow));
      if(enemy.haste)status.push("敵：ヘイスト "+duration(enemy.haste));
      if(enemy.weaken) status.push(`パワーダウン ${enemy.weaken}${initiative?"刻":""}`);
      if(enemy.poison) status.push(`敵：毒 ${duration(enemy.poison)}`);
      if(enemy.bioBody)for(const [k,label] of [["burn","燃焼"],["electric","麻痺"],["corrode","腐食"],["rot","腐朽"],["weather","風化"]])if(enemy.bioBody.status[k])status.push(`敵：${label} ${duration(enemy.bioBody.status[k])}`);
    }
    $("spellStatus").textContent=status.join(" ／ ");
    renderInitiative();
  }
  function playerSpeed(body){
    const o=worn(),factor=o?.mat==="鋼"&&o.reforged?.92:o?.mat==="革"&&o.id!=="coat"?1.08:1;
    return CTB.effective(Math.round(run.speedOverride*factor*(held()?.mark===3?1.15:1)),o?.mark===3?{...body,slow:0}:body);
  }
  function speeds(){
    return {player:playerSpeed(run.environmentBody),enemy:CTB.effective(enemy.speed,{cold:enemy.chill,slow:enemy.slow,haste:enemy.haste,electric:enemy.bioBody?.status.electric})};
  }
  function renderInitiative(){
    const host=$("ctbOrder");host.hidden=phase!=="battle"||!initiative||battleFinished;
    if(host.hidden)return;
    const v=speeds(),body={...run.environmentBody},forecastEnemy={chill:enemy.chill,slow:enemy.slow,haste:enemy.haste,electric:enemy.bioBody?.status.electric};
    const seq=CTB.forecast(initiative,()=>({player:playerSpeed(body),enemy:CTB.effective(enemy.speed,{cold:forecastEnemy.chill,slow:forecastEnemy.slow,haste:forecastEnemy.haste,electric:forecastEnemy.electric})}),6,()=>{
      tickBodyTimers(body);tickEnemySpeedTimers(forecastEnemy);
    });
    host.replaceChildren();
    const label=document.createElement("small");label.textContent=`CTB ${Math.round(initiative.time*10)/10}刻 ／ 速度 自${v.player} 敵${v.enemy} ／ 敵HP ${enemy.hp}/${enemy.max}`;host.append(label);
    const work=document.createElement("small");work.textContent=`残負荷 自${Math.round(initiative.work.player)} 敵${Math.round(initiative.work.enemy)} ／ 未選択は標準1000で予測`;host.append(work);
    if(!developer){
      label.textContent="行動予測";
      work.hidden=true;
    }
    if(enemy.bioTrial){const stats=document.createElement("small");stats.textContent=`敵 MP ${enemy.mp}/${enemy.maxMp} ／ 攻撃 ${enemy.attack} 防御 ${enemy.defense} 魔力 ${enemy.magic} ／ 動力 ${enemy.bioBody.energy}%`;host.append(stats);}
    for(const [i,event] of [{actor:activeActor,time:initiative.time},...seq].entries()){
      if(!event.actor)continue;const item=document.createElement("span");item.className=event.actor+(i===0?" now":"");item.textContent=(event.actor==="player"?"自":"敵")+" "+(Math.round(event.time*10)/10);if(!developer){
        if(i>4)break;
        item.textContent=(event.actor==="player"?"自分":"敵")+(i?" +"+Math.round(event.time-initiative.time):"");
      }
      host.append(item);
    }
  }
  function syncCombatDurations(){
    for(const k of Object.keys(run.buffUntil||{}))run.buffs[k]=Math.max(0,Math.ceil(run.buffUntil[k]-initiative.time));
    enemy.weaken=Math.max(0,Math.ceil((enemy.weakenUntil||0)-initiative.time));
  }
  function setCombatBuff(key,duration){
    duration=Math.ceil(duration*(initiative?10:1)*growth(key))/(initiative?10:1);
    run.buffs[key]=initiative?duration*10:duration;
    if(initiative)run.buffUntil[key]=initiative.time+duration*10;
  }
  async function advanceInitiative(){
    if(!initiative||phase!=="battle"||battleFinished)return;
    busy=true;
    while(phase==="battle"&&!battleFinished){
      if(resolveCombatDeath())return;
      const event=CTB.next(initiative,speeds,()=>{
        tickBattleConditions();
        return !resolveCombatDeath();
      });
      if(!event)return;
      activeActor=event.actor;
      syncCombatDurations();
      if(activeActor==="player"){if(enemy.allies)enemy.allies.ordered=false;busy=false;render();return;}
      if(enemy.skip){enemy.skip=false;note+="　敵の一手が消えた。";enemy.turn++;continue;}
      if(dragonVenting()){note+="　竜は排熱に入った。";enemy.turn++;continue;}
      await enemyAction();
      if(resolveCombatDeath())return;
      enemy.turn++;
    }
  }
  function render() {
    S.score?.(!$("opening").hidden?"":phase==="battle"?"duel":"ruins",phase);
    renderWorldStatus();
    syncFoeArt();
    $("dev").hidden=!developer;
    $("dev").disabled=busy||!!enemy?.bioTrial;
    $("skillTree").disabled=busy||!!enemy?.bioTrial;
    $("note").textContent=note;
    const fighting=phase==="battle";
    $("scene").hidden=phase!=="camp"||developer;
    $("route").hidden=true;
    $("skillTree").hidden=!$("scene").hidden;
    $("commands").classList.toggle("fixed",!developer);
    $("system").disabled=busy||fighting||developer;
    $("gear").setAttribute("aria-label",(fighting?"携帯武器を選ぶ、":"現在の武器、")+equippedName());
    $("gear").disabled=busy||phase==="loft"||(fighting&&!enemy.limit);
    $("foeBody").classList.toggle("targetable",fighting&&!!enemy.limit&&!busy);
    window.Blade?.equip(fighting&&!developer&&!enemy.practice?run.weapon:"");
    $("commands").classList.toggle("encounter-intro",encounterIntro);
    $("mode").textContent=fighting?"ENCOUNTER":phase==="camp"?"CAMP":"EXPLORATION";
    $("objective").textContent=fighting?(encounterIntro?"敵と遭遇":busy?"戦闘中":`敵の予兆　${upcoming()}`)
      : phase==="camp"?"石門の野営地"
      : run.floor===4?"祭室の魔獣を討つ":run.floor===9?"石工の祭室を抜ける":run.floor===14?"欠番の間を抜ける":run.floor===19?"竜の実行領域を抜ける":run.floor===24?"門番の条件を見極める":run.floor===29?"消去処理に割り込む":"下り階段を探す";
    if(facingUp())$("objective").textContent=run.floor?"上り階段 ／ B"+run.floor+"Fへ":"野営地への石門";
    if(!developer&&phase==="camp")$("objective").textContent="石門の野営地 ／ "+run.cycle+"周目";
    if(fighting&&initiative&&!busy) $("objective").textContent=`あなたの手番 ／ 敵の予兆 ${upcoming()}`;
    if(enemy?.practice) $("objective").textContent=`試射　ターン ${enemy.turn+1}${busy?" ／ 行動中":""}`;
    $("hint").textContent=fighting?"数字キー 1〜6 でも操作できます":phase==="camp"?"":"矢印キーで移動・旋回　／　E で調べる";
    if(fighting) {
      choices=[
        command(({hammer:"叩く",pick:"穿つ",staff:"殴る",lance:"突く",trident:"突く",knife:"刺す",bow:"射る",crossbow:"射る",fist:"殴る",whip:"打つ",throw:"投げる"})[family()]||"斬る",`ダメージ ${damageFor("sword")}${initiative?" ／ "+waitLabel(actionLoad("sword")):""}`,()=>act("sword"),"accent",busy),
        command("魔法","属性・回復・強化・補助",spellMenu,"magic-menu",busy),
        command("防御",inVoid()?"被害を抑える":"被害を抑え、魔力＋2",()=>act("guard"),"",busy),
        inVoid()?command("グリッチ片",`残り ${run.shards} ／ 生命・魔力回復`,()=>act("shard"),"",busy||!run.shards||!needsRecovery())
          :command("傷薬",`残り ${run.tonics} ／ 生命＋25`,()=>act("tonic"),"",busy||!run.tonics||run.hp===hpMax()),
        command("退く",enemy.practice?"試射を終える":enemy.boss?"ボス戦は退けない":"直前のマスへ戻る",()=>act("flee"),"",busy||enemy.boss)
      ];

      if(hasLR()){
        const locked=dragonLocked();
        choices.push(command("欠刻",locked?"臨界で使用停止":`威力 ${damageFor("cut")} ／ 汚染＋${corruptionCost("cut")}%`+(inVoid()?` ／ 生命−${overdraw()}`:""),()=>act("cut"),"cut",busy||locked||(inVoid()&&run.hp<=overdraw())));
      }
      if(enemy.art==="root"){
        choices[0]=command("斬る","書き込み拒否",()=>act("sword"),"",busy);

        if(hasLR()) choices[5]=command("欠刻",`割込＋1 ／ 生命−${overdraw()}`,()=>act("cut"),"cut",busy||run.hp<=overdraw());
        $("hint").textContent="消去処理6回を生き延び、欠刻で3回割り込む";
      }else if(enemy.art==="keeper") $("hint").textContent=`自分の生命が${Math.floor(hpMax()/2)}以下のときに、とどめを刺そう。`;
      else if(enemy.glitch)$("hint").textContent="異常体には防御で体勢を崩してから攻撃。欠刻の剣なら直接攻撃できます。";
      else if(dragonLocked()) $("hint").textContent="欠刻の剣が崩壊を抑えている。今のうちに竜を倒す。";
      else if(corruptionCost("sword")) $("hint").textContent+=` ／ 通常行動の汚染＋${corruptionCost("sword")}%`;

      if(!developer){
        const [attack,magic,guard,item,flee,cut]=choices;
        choices=[attack,command("武器技",cut?"欠刻":"体勢を崩す",()=>fencing(cut),"accent",busy||(!enemy.limit&&!cut)),magic,guard,
          command("道具",item.label+" "+(inVoid()?run.shards:run.tonics),()=>openModal("ITEM","道具","使うと手番が終わります。",[{...item,action:()=>{closeModal();item.action();}},command("戻る","",closeModal)]),"",busy),
          command("部位と地形",enemy.limit?(targetPart()?.name||"本体")+" ／ "+fieldNames[enemy.field]:"",tactics,"",busy||!enemy.limit),
          command("持ち替え","待ち時間は標準の半分",swapWeapons,"",busy||!enemy.limit),flee];
        if(!enemy.allies)choices.push(command("仲間","",()=>{},"",true));
      }
    }else{
      choices=[
        command("左を向く","←",()=>turn(-1)),
        command("進む","↑",()=>move(1),"accent"),
        command("右を向く","→",()=>turn(1)),
        command("調べる",contextLabel()==="調べる"?"E":contextLabel(),inspect),
        command("下がる","↓",()=>move(-1)),
        command("魔法","回復・探索",spellMenu,"magic-menu",busy)
      ];
      if(phase==="camp"&&!developer)choices=campActions();
      if(phase!=="loft"){
        choices.push(command("装備","武器・防具",equipment),
          command("道具","薬・素材",()=>equipment("tools")));
        if(!developer)choices.push(command("手帳",phase==="camp"?"記録・図鑑":"地図・記録",journal));
      }

      if(phase==="explore"&&developer&&inBioGallery())choices.push(command("実験区画","分類別に移動",bioAreaMenu,"",busy));
      if(phase==="explore"&&developer&&(run.floor<2||inBioGallery()))choices.push(command("試験補給","HP・MP全回復",()=>{if(busy)return;run.hp=hpMax();run.mp=mpMax();run.environmentBody={};if(digitalHere()?.id==="D08")run.environmentBody.overclock=8;digitalSnapshot=null;setNote("試験補給完了");render();}));
    }
    if(fighting&&enemy.allies){
      const a=enemy.allies;
      choices.push(command(a.ordered?"指示済み":"仲間に指示","盾 "+a.shield+" ／ 祈 "+a.mana+(a.cover?" ／ 庇護中":""),support,"link-order",busy||a.ordered));
    }
    if(phase==="explore"&&inSide()){
      if(D.ahead().tile==="G"&&!record().opened.has(paths.gateKey(floor(),D.ahead().key)))$("hint").textContent="正面のゆがみを調べよう。踏み込むと危険。";
      if(D.ahead().tile==="Z")$("hint").textContent="琥珀色の光が揺れている。";
      $("objective").textContent=floor().name;
      showRoute("分岐を移動",()=>pathMenu());
    }
    if(phase==="explore"&&towerFloor()&&D.current()==="S"){
      showRoute("星見の回廊",stairs);
    }
    if(phase==="loft"){
      $("mode").textContent="ASTRAL GALLERY";
      const step=towerState().step;
      $("objective").textContent=step===3?"開いた扉へ":sequence()+"　"+step+"/3";
      $("hint").textContent="紋章は足元で作動 ／ 昇降機は金色の扉";
      choices=choices.slice(0,6);
      choices.push(command("装備","",equipment,"",true),command("道具","",()=>equipment("tools"),"",true),command("手帳","",journal));
      showRoute("入口へ戻る",()=>descend(false));
    }

    if(!developer&&fighting&&enemy.limit&&run.floor<3){
      $("hint").textContent=["強打の予兆には防御。通常攻撃には斬る。","◆を削ると敵の一手を封じ、次の一撃が強化。","［部位と地形］で装甲を狙おう。"][run.floor];
    }
    if(encounterIntro) $("hint").textContent="コマンドはまもなく選べます";
    const shortcuts=$("hint").textContent;
    $("hint").classList.toggle("shortcuts",shortcuts.startsWith("矢印キー")||/^数字キー[^／]+$/.test(shortcuts));
    if(!fighting)for(const c of choices)if(["E","↑","↓","←","→"].includes(c.detail))c.style+=" key";
    const buttons=choices.map((c,index)=>createButton({...c,action:()=>{
      if(panelPad)return navigatePanel(index);
      return c.action();
    }}));
    if(!developer&&phase==="explore"&&record().left?.length)buttons[6].dataset.count=record().left.length;
    $("commands").replaceChildren(...buttons);
  }
  let dismissAction=closeModal,panelPad=false,panelIndex=0;
  // Only ordinary facility lists share the direction pad. Confirmations and
  // text inputs keep the modal focus trap and never inherit an action.
  function panelButtons(){
    return Array.from($("modal").querySelectorAll?.("#dialogFields button:not(:disabled),#dialogButtons button:not(:disabled)")||[]);
  }
  function navigatePanel(index){
    if(index===5)return dismissAction();
    const buttons=panelButtons();
    if(!buttons.length)return;
    if(index===3)return buttons[panelIndex]?.click();
    if(index>4)return;
    panelIndex=(panelIndex+([0,1].includes(index)?-1:1)+buttons.length)%buttons.length;
    buttons.forEach((b,i)=>b.classList.toggle("pointed",i===panelIndex));
    buttons[panelIndex].scrollIntoView({block:"nearest"});
  }
  function setPanelPad(enabled){
    panelPad=enabled;panelIndex=0;
    $("modal").classList.toggle("with-pad",enabled);
    if(phase!=="camp"||!facility)return;
    Array.from($("commands").children).slice(6).forEach((b,i)=>b.disabled=enabled||!!choices[i+6]?.disabled);
    if(enabled){
      $("commands").inert=false;
      panelButtons()[0]?.classList.add("pointed");
    }
  }
  function openModal(kicker,title,body,options) {
    const back=options.find(o=>!o.disabled&&o.label==="戻る");
    $("dismiss").hidden=!back&&!options.some(o=>o.action===closeModal);
    $("dismiss").textContent=back?"戻る":"×";
    $("dismiss").setAttribute("aria-label",back?"前の画面へ":"メニューを閉じる");
    dismissAction=back?.action||closeModal;

    menuEnvironment=null;bioMenuView=null;
    document.querySelector(".dialog").classList.remove("research-dialog");
    if($("modal").hidden) returnFocus=document.activeElement;
    $("dialogFields").replaceChildren();
    const dialog=document.querySelector(".dialog");
    dialog.dataset.panel=kicker;
    dialog.scrollTop=0;
    $("dialogKicker").textContent=kicker;
    $("dialogTitle").textContent=title;
    $("dialogText").textContent=body;
    const nodes=options.map(createButton);
    $("dialogButtons").replaceChildren(...nodes);
    $("modal").hidden=false;
    $("scene").inert=true;$("route").inert=true;$("scene").setAttribute("aria-hidden","true");
    $("system").inert=true;$("gear").inert=true;
    $("commands").inert=true;
    $("sound").inert=true;
    $("dev").inert=true;
    $("skillTree").inert=true;
    setPanelPad(!!facility&&phase==="camp"&&!$("dismiss").hidden&&
      ["FORGE","SMITH","TRADE","PACK","RECLAIM","WEAPON"].includes(kicker));
    nodes.find(node=>!node.disabled)?.focus({preventScroll:true});
  }
  function closeModal() {
    setPanelPad(false);
    menuEnvironment=null;bioMenuView=null;
    document.querySelector(".dialog").classList.remove("research-dialog");
    $("modal").hidden=true;
    $("scene").inert=false;$("route").inert=false;$("scene").setAttribute("aria-hidden","false");
    $("system").inert=false;$("gear").inert=false;
    $("commands").inert=false;
    $("sound").inert=false;
    $("dev").inert=false;
    $("skillTree").inert=false;
    if(!developer&&phase==="explore"&&!busy&&choices?.[3]?.action===inspect&&choices[3].detail!==(contextLabel()==="調べる"?"E":contextLabel()))render();
    if(phase==="camp"&&facility)$("objective").textContent=places[selectedPlace][1]+"　"+run.pack.gold+" G";
    if(returnFocus?.isConnected) returnFocus.focus({preventScroll:true});
  }
  function turn(side) {
    watchedEnvironment=null;
    if(Digital.stopped(digitalHere(),dp()))return;
    if(!busy&&D.turn(side)){S.play("turn");if(!developer&&phase==="explore")render();}
  }
  async function move(direction) {
    if(busy) return;
    if(phase==="camp")return;
    if(phase==="loft"){const tile=D.step(direction);if(tile!==null)loftMove(tile);return;}
    const actionRun=run;watchedEnvironment=null;
    const origin=D.key(), ds=digitalHere(), p=dp();
    if(Digital.stopped(ds,p)){setNote("時間停止中。試験補給後に再試験してください。");return;}
    if(Digital.delayed(ds,p)){busy=true;setNote("体が思うように動かない。少し待とう。");await wait(1000);if(run!==actionRun||!run.hp||phase!=="explore")return;busy=false;}
    const altered=Digital.movement(ds,p,direction);direction=altered.direction;
    if(altered.turn){D.turn(altered.turn);setNote("進もうとしたら、違う方向を向いてしまった。");return;}
    const fromEntrance=D.current()==="S";
    if(direction===1&&facingUp()){setNote("上り階段だ。［調べる］で戻れる。");return;}
    let tile=D.step(direction);
    if(altered.distance===2&&tile==="."){D.relocate(D.key());tile=D.step(direction)||tile;}
    if(tile===null) return;
    if(phase==="explore"&&anomaly(tile,direction===1?D.ahead().key:D.behind().key,true))return;
    if(inSide()&&tile==="X"){pathMenu(true);return;}
    if(tile==="bio"){
      setNote("生体実験体。正面を向いて［調べる］または［魔法］。");return;
    }
    if(tile==="library"){
      setNote("術式の本棚だ。正面にして［調べる］。");
      return;
    }

    if(tile==="target"){
      setNote("試射用の的だ。正面にして［調べる］。");
      return;
    }
    if(tile==="#"){
      S.play("wall");
      setNote(phase==="camp"?"野営地の外縁だ。ここから先へは進めない。":"行き止まりだ。");
      return;
    }
    if(tile==="obstacle"){
      S.play("wall");
      setNote("障害物に行く手を阻まれた。正面を向いて調べよう。");
      const target=direction===1?D.ahead().key:D.behind().key;
      if(record().environment[target])environmentEvent(target,true);
      return;
    }
    if(tile==="X"){
      if(bosses[run.floor]){
        if(record().defeated.has(bosses[run.floor])) finish();
        else setNote("石扉は閉ざされている。祭室の奥に何かがいる。");
      }else{
        openModal("STAIRWAY","下り階段",`B${run.floor+2}Fへ降りますか？`,[
          command("階段を降りる","",()=>{
            closeModal();
            S.play("step");
            enter(run.floor+1,"石段を降りた。奥から冷たい空気が流れてくる。");
          },"primary"),
          command("この階に残る","",closeModal)
        ]);
      }
      return;
    }
    if(tile==="W"){
      D.distort();
      S.play("glitch");
    }else S.play("step");
    if(!run.heardStep){
      run.heardStep=true;
      setNote("石床を踏む音が、回廊の奥から返ってきた。");
    }else{
      const here=D.key();
      setNote(tile==="W"?"地図が壁を示したまま、向こう側へ出た。":tile==="C"&&!record().opened.has(here)?"足元に木箱がある。"
        :tile==="S"&&run.floor===0?"石門に戻った。":"");
    }
    let key=D.key();
    if(run.floor===2){updatePlace();if((Number(origin.split(",")[1])>=9)!==(Number(key.split(",")[1])>=9))render();}
    const landed=record().environment[key];
    if(Digital.active(landed)&&((landed.id==='D01'&&!p.spoof)||(landed.id==='D06'&&!p.coordLock))){D.relocate(origin);setNote(landed.id==='D01'?"強制排除":"座標循環：元の位置へ戻された");environmentEvent(origin,true);return;}
    if(landed?.id!=="D09")digitalSnapshot=null;
    if(Digital.active(landed)&&landed.id==='D09'&&!digitalSnapshot)digitalSnapshot={key:origin,hp:run.hp,mp:run.mp,body:{...p},environment:JSON.parse(JSON.stringify(record().environment))};
    if(environmentEvent(key,true,"",true))return;
    if(Environment.slow(record().environment[key],run.environmentBody)){busy=true;await wait(600);if(run!==actionRun||!run.hp||phase!=="explore")return;busy=false;}
    const incident=floor().incident?.[key];
    if(incident&&!record().seen.has(key)){
      record().seen.add(key);
      setNote(incident);
      if(run.floor===5) S.play("echo");
      if(run.floor>=10) D.distort();
    }
    if(!developer||fromEntrance||tile==="S") render();
    if(!developer&&run.floor%5===3&&key==="9,1"){
      record().seen.add("memory");
      setNote(memories[Math.floor(run.floor/5)]+"　東は番人、南は障害物。手帳に記録した。");
    }
    const id=floor().enemies[key];
    if(id&&!record().defeated.has(key)){
      busy=true;
      $("dev").disabled=true;
      await wait(240);
      if(run!==actionRun||!run.hp||phase!=="explore")return;
      await beginBattle(id,direction,true);
    }
  }
  function facingUp(){
    return !developer&&phase==="explore"&&!inSide()&&run.floor<20&&D.current()==="S"&&D.position().dir===3;
  }
  function upstairs(){
    const index=run.floor-1,rows=floors[index].map;
    const y=rows.findIndex(row=>row.includes("X")),x=rows[y].indexOf("X");
    // The landing faces the down staircase. Prefer plain ground over a seam.
    const spawn=[[0,1],[-1,0],[0,-1],[1,0]].map(([a,b],dir)=>({x:x+a,y:y+b,dir}))
      .find(p=>".TBW".includes(rows[p.y]?.[p.x]));
    openModal("STAIRWAY","上り階段","B"+(index+1)+"Fへ戻りますか？",[
      command("階段を上る","",()=>{
        closeModal();S.play("step");
        enter(index,"石段を上った。",spawn,true);
        if(!trialStart)saveGame(slot+".auto");
      },"primary"),command("この階に残る","",closeModal)
    ]);
  }
  function contextLabel(){
    if(developer||phase!=="explore")return "調べる";
    if(facingUp())return run.floor?"上の階へ戻る":"野営地へ戻る";
    const t=D.current(),front=D.ahead().tile;
    if(t==="C"&&!record().opened.has(D.key()))return "宝箱を開ける";
    if(front==="O"||front==="Z"||(front==="G"&&!record().opened.has(paths.gateKey(floor(),D.ahead().key))))return "空間を調べる";
    if(encounterAhead())return "罠を仕込む";
    if(t==="S"&&run.floor===0&&front!=="Q")return "野営地へ戻る";
    return front==="Q"?"障害物を調べる":front==="X"?"階段を調べる":"調べる";
  }
  function showRoute(label,action){
    const b=$("route");b.hidden=false;b.disabled=busy;b.textContent=label;
    b.onclick=()=>{if(!busy&&$("modal").hidden)action();};
  }
  function inspect(){
    if(!facingUp()&&!developer&&phase==="explore"&&towerFloor()&&D.current()==="S"&&!busy&&D.ready()){
      openModal("ROUTE","行き先を選ぶ","",[
        command("星見の回廊","",stairs),
        command(contextLabel(),"",()=>{closeModal();inspectHere();}),
        command("閉じる","",closeModal)]);
      return;
    }
    inspectHere();
    if(!developer&&phase==="explore"&&!busy&&$("modal").hidden)render();
  }
  function inspectHere() {
    if(busy||!D.ready()) return;
    if(Digital.stopped(digitalHere(),dp()))return;
    const key=D.key(), tile=D.current();
    if(phase==="loft"){if(D.ahead().tile==="X")loftMove("X");else setNote("床を踏む順序は "+sequence()+"。");return;}
    if(facingUp()&&run.floor)return upstairs();
    const floorAction=!developer&&tile==="C"&&!record().opened.has(key);
    if(!floorAction&&anomaly(D.ahead().tile,D.ahead().key))return;
    if(!floorAction&&encounterAhead()){prepareAmbush();return;}
    if(tile==="S"&&run.floor===0&&D.ahead().tile!=="Q"){
      camp("石門の外で休み、生命と魔力を回復した。");
      return;
    }
    const target=D.ahead();
    if(target.tile==="V"&&record().bio[target.key]){openBioMenu(target.key);return;}
    if(!floorAction&&target.tile==="Q"){
      if(record().environment[target.key]){environmentMenu(target.key);return;}
      const o=floor().obstacles[target.key], cleared=record().burned.has(target.key);
      openModal("OBSTACLE TEST",`${o.id}　${o.name}`,`${o.description}\n${cleared?"解除済み：通過可能":"設置中：通過不可"}。試験用の仮動作です。`,[
        command(cleared?"再設置（試験）":"解除（試験）","魔力消費なし",()=>{
          if(cleared)record().burned.delete(target.key);else record().burned.add(target.key);
          D.refresh();closeModal();setNote(`${o.name}：${cleared?"再設置":"解除"}した。`);
        },"primary"),...(o.id==="P05"&&!cleared?[command("ファイアアローで燃やす",`魔力 ${spellCost}`,()=>{if(run.mp<spellCost)return;run.mp-=spellCost;record().burned.add(target.key);D.refresh();closeModal();S.play("magic");flash($("effect"),"fire");setNote("木製の壁が灰になった。");renderStats();},"",run.mp<spellCost)]:[]),command("閉じる","",closeModal)
      ]);return;
    }
    if(!developer&&!floorAction&&target.tile==="X")return move(1);
    if(tile==="C"){
      if(record().opened.has(key)){
        setNote("空の木箱が残っている。");
        return;
      }
      record().opened.add(key);
      S.play("reward");
      const id=floor().treasure[key];
      const duplicate=id==="rift"&&run.loot.has(id);
      const pickup=gear[id]?.type==="weapon"&&!developer&&!duplicate?receive(id):null;
      const extra=developer?"":reward(inSide()||D.position().y>floor().wing?2:key==="2,9"?1:0);
      if(gear[id]?.type==="weapon"&&!developer&&!pickup&&!duplicate){
        setNote(gear[id].name+"は［装備］から交換できます。"+extra);return;
      }
      if(id==="shard"){
        run.shards+=2;
        setNote("グリッチ片を2つ拾った。生命と魔力の欠損を埋められる。"+extra);
        return;
      }
      if(id==="tonic"||(id==="rift"&&!pickup&&run.loot.has("rift"))){
        run.tonics+=2;
        setNote("傷薬を2つ手に入れた。"+extra);
        return;
      }
      run.loot.add(id);
      const item=gear[id];
      const protection=!developer&&item.type==="armor"?A.plate(run,id):null;
      const equipped=gear[run[item.type]];
      const effect=item.type==="weapon"?"攻撃":"防御";
      openModal(item.lr?"LR ／ 異質な装備":"TREASURE",item.name,
        extra+"\n"+`${effect} ＋${pickup?A.power(held()):protection?armor():equipped.power} → ＋${item.power}\n現在の装備　${protection&&worn()?plateLabel(worn()):equipped.name}`+(item.perk?"\n"+waitLabel(item.actionLoad)+" ／ "+item.perk:"")+
        (item.lr?"\n\n欠刻は敵の次の一手を消す。装備中は汚染が進み、100％で意識を失う。野営地で浄化できる。":""),[
        command("装備する","",()=>{
          if(pickup)A.equip(run,pickup);else if(protection)A.wear(run,protection);else run[item.type]=id;
          closeModal();
          setNote(`${item.name}を装備した。`);
          renderStats();
        },"primary"),
        command("荷物にしまう","",()=>{closeModal();setNote(`${item.name}を荷物にしまった。`);})
      ]);
      if(pickup)showArt(id);
      return;
    }
    setNote(tile==="P"?"角の欠けた石柱。腰の高さに、爪で引いたような傷がある。"
      :"湿った石壁が、かすかに光っている。");
  }
  const icons="iron coat broadsword leather longsword mail silver pilgrim wardblade rift woven seamblade tracecoat bitblade runeplate voidmail trialdagger trialgreatsword rootmail tonic shard bug knife hatchet hammer lance staff pick trident frostaxe sickle".split(" ");
  function badge(id){
    const img=document.createElement("img");
    const family=gear[id]?.family,icon=icons.indexOf(icons.includes(id)?id:family);
    img.src=A.ids.includes(id)?"assets/weapons/"+id+".webp":"assets/gear/"+(icon>=0?icon+".webp":family+".svg");img.alt=gear[id]?.name||"";
    return img;
  }
  function equipment(tab="armor") {
    if(busy||Digital.stopped(digitalHere(),dp())) return;
    if(Digital.disconnected(digitalHere(),dp())||dp().loss>=3){setNote("今は装備や持ち物を確認できません。");return;}
    const options=[...run.loot].filter(id=>(developer||gear[id].type!=="weapon")&&run[gear[id].type]!==id).map(id=>{
      const item=gear[id];
      const stat=item.type==="weapon"?"攻撃":"防御";
      const signed=n=>n>=0?"＋"+n:String(n);
      return command(item.name,`${stat} ${signed(gear[run[item.type]].power)} → ${signed(item.power)}${item.type==="weapon"?" ／ "+waitLabel(item.actionLoad??CTB.WORK)+(item.perk?" ／ "+item.perk:""):""}`,()=>{
        run[item.type]=id;
        renderStats();
        equipment();
      });
    });
    if(!developer){
      options.length=0;
      for(const o of run.pack.plates.filter(p=>p.place==="bag"))options.push(command(plateLabel(o), (worn()===o?"装備中 ／ ":"")+"防御 "+A.defense(o)+" "+info(o),()=>plateDetail(o,"防具",equipment)));
      if(phase==="explore"&&record().left?.length)options.unshift(command("この階に残した武器",record().left.length+"本 ／ 拾う・交換",collect));
    }
    if(tab==="tools"){
      options.length=0;
      options.push(command("素材と異常片","所持数を確認",()=>openModal("STOCK","素材と異常片",["異常片 "+run.bugs,...Object.entries(run.pack.stock).map(([k,v])=>k+" "+v)].join("\n"),[command("戻る","",()=>equipment("tools"))])));
    }

    if(tab==="tools"&&phase==="explore"&&!inVoid()){
      options.push(command("リターン",`魔力 ${returnCost()} ／ 石門の野営地へ`,confirmReturn,"accent",run.mp<returnCost()));
    }
    if(tab==="tools"&&!inVoid()&&run.tonics&&run.hp<hpMax()){
      options.push(command("傷薬を使う","生命＋25",()=>{
        takeTonic();
        closeModal();
        setNote("傷薬を使った。");
        renderStats();
      }));
    }
    if(tab==="tools"&&inVoid()&&run.shards&&needsRecovery()){
      options.push(command("グリッチ片を使う","生命＋24 ／ 魔力＋8 ／ 汚染＋10%",()=>{
        const result=takeShard();
        closeModal();
        setNote(result);
        renderStats();
      }));
    }

    options.push(command("閉じる","",closeModal));
    openModal("EQUIPMENT",tab==="tools"?"道具":"装備",
      `探索者　Lv.${run.level}\n武器　${equippedName()}（${waitLabel(actionLoad("sword"))}）${gear[run.weapon].perk||""}\n防具　${worn()?plateLabel(worn()):gear[run.armor].name}\n傷薬　${run.tonics}個`+(inVoid()?`（使用不可）\nグリッチ片　${run.shards}個\nここから石門へは帰還できない。`:""),options);
    const tray=document.createElement("div");tray.id="loadout";
    const tabs=document.createElement("div");tabs.className="research-tabs";
    if(!developer)tabs.append(createButton(command("武器の管理","",()=>packMenu())),
      createButton(command("防具","",()=>equipment(),tab==="tools"?"":"accent")),
      createButton(command("道具","",()=>equipment("tools"),tab==="tools"?"accent":"")));
    $("dialogFields").append(tabs);
    for(const [id,text] of [[run.weapon,"武器"],[run.armor,"防具"],["tonic","傷薬 "+run.tonics],["shard","欠片 "+run.shards],["bug","異常 "+run.bugs]]){
      const fig=document.createElement("figure"),caption=document.createElement("figcaption");
      caption.textContent=text;fig.append(badge(id),caption);tray.append(fig);
      if(!developer){
        fig.tabIndex=0;fig.setAttribute("role","button");
        const select=()=>id===run.weapon?packMenu():equipment(id===run.armor?"armor":"tools");
        fig.addEventListener("click",select);
        fig.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();select();}});
      }
    }
    $("dialogFields").append(tray);
    decorateWeapons();
  }
  function decorateWeapons(){
    for(const b of $("dialogButtons").children){
      const label=b.firstChild?.textContent||b.textContent;
      const id=run.pack?.items.find(o=>label===itemLabel(o))?.id||icons.find(k=>gear[k]&&label===gear[k].name);
      if(id)showArt(id,b);
    }
  }
  function confirmReturn() {
    openModal("RETURN","リターンで石門へ",
      `魔力を${returnCost()}使って野営地へ戻る。この階からの次のリターンは魔力＋2（最大10）。探索済みの地図、拾った装備、倒した敵の記録は残る。`,[
        command("魔法を唱える","",()=>{
          if(run.mp<returnCost()) return;
          run.mp-=returnCost();record().returns=(record().returns||0)+1;
          closeModal();
          S.play("magic");
          camp("野営地で休み、生命と魔力を回復した。");
        },"primary"),
        command("やめる","",closeModal)
      ]);
  }
  const trapNames={rocks:"落石",snare:"絡み縄",acid:"錆の小瓶",frost:"霜の刻印"};
  function supplies(){
    return run.kit??={snare:1,acid:1,frost:1};
  }
  // Only persist the creature. The encounter direction, allies and CTB clock belong to a battle.
  const mutantKeys="hp max attack heavy magic mp turn tier stacks suppressed split changedMaterial regen rapid decay glitch balance opening braced brittle chilled shocked veil poison chill slow haste weaken skip aim field".split(" ");
  function rememberMutant(){
    if(!enemy?.mutated)return;
    const site=record().sites[enemy.key]??={};
    const m=site.mutant={};
    for(const k of mutantKeys)if(enemy[k]!=null)m[k]=enemy[k];
    m.hp=Math.max(1,m.hp);
    m.parts=enemy.parts.map(p=>p.hp);
    site.field=enemy.field;
  }
  function restoreMutant(){
    const m=record().sites?.[enemy.key]?.mutant;
    if(!m||!enemy.mutable||!enemy.parts)return;
    for(const k of mutantKeys)if(m[k]!=null)enemy[k]=m[k];
    enemy.mutated=true;
    if(m.changedMaterial)shiftMaterial(m.changedMaterial);
    enemy.parts.forEach((p,i)=>p.hp=m.parts[i]);
    enemy.weakenUntil=enemy.weaken||0;
    enemy.name=(m.glitch?"異常体・":"")+enemy.name.replace(/^異常体・/,"");
  }
  function shiftMaterial(mat){
    enemy.changedMaterial=mat;
    enemy.visualConfig={...enemy.visualConfig,material:mat};
    enemy.properties=BioMaster.profile(mat);
  }
  function describeMutant(m){
    return ["変異"+m.stacks+"回","危険度 "+(m.tier+1)+"/5",m.split&&"分裂",m.changedMaterial&&BioMaster.axes.material.values[m.changedMaterial],m.suppressed&&"能力停止中",m.rapid&&"連続攻撃×"+m.rapid,
      m.regen&&(m.pinned?"再生停止中":"攻撃時に生命を回復"),m.decay&&"攻撃のたびに自傷"].filter(Boolean).join(" ／ ");
  }
  function mutate(){
    const roll=Math.random(),rank=roll<.45?0:roll<.75?1:roll<.93?2:roll<.99?3:4;
    const e=enemy,ratio=e.hp/e.max/(e.glitch?2:1);
    e.stacks=(e.stacks||0)+1;
    e.tier=Math.min(4,Math.max(e.tier||0,rank+Math.floor((e.stacks-1)/2)));
    const factor=[1,1.5,2.2,3,6][e.tier]*(1+.12*Math.min(8,e.stacks-1));
    const trait=Math.random();
    if(run.cycle>1){
      const twist=Math.random();
      if(twist<.15)e.split=true;
      else if(twist<.45)shiftMaterial(["metal","water","rock","bone"][Math.floor(Math.random()*4)]);
    }
    if(trait<.18)e.decay=true;
    else if(trait<.43)e.regen=true;
    if(trait>.75||e.tier>=3)e.rapid=Math.max(e.rapid||0,Math.min(4,2+Math.floor(e.tier/2)));
    e.max=Math.max(e.max,Math.ceil((40+run.level*8)*factor));
    e.hp=Math.max(1,Math.ceil(e.max*ratio));
    e.attack=Math.max(e.attack,Math.ceil((9+run.level*1.4)*factor));
    e.heavy=Math.max(e.heavy,Math.ceil(e.attack*1.5));
    e.magic=Math.max(e.magic,Math.ceil(e.attack*1.15));
    e.glitch=e.mutated=true;
    delete e.intent;
  }
  function mutantList(){
    const lines=[];
    [...run.progress,...Object.values(run.rooms)].forEach((f,i)=>{
      const area=world[i]||paths.maps[Object.keys(run.rooms)[i-30]];
      for(const [key,s] of Object.entries(f.sites||{})){
        const m=s.mutant;
        if(!m||f.defeated.has(key))continue;
        if(key==="trial"){lines.push(area.name+"　"+bossNames[area.route]+"（最深部）\n生命 "+m.hp+" / "+m.max+"　"+describeMutant(m));continue;}
        const [x,y]=key.split(",");
        lines.push((world[i]?"B"+(i+1)+"F":area.name)+"　"+enemies[area.enemies[key]].name+"（東"+x+"・南"+y+"）\n生命 "+m.hp+" / "+m.max+"　"+describeMutant(m));
      }
    });
    openModal("CAMP","変異した敵",lines.length?"地図の左上から数えた位置です。紫の印が目印です。\n\n"+lines.join("\n\n"):"変異させた敵は残っていません。",[command("戻る","",journal)]);
  }
  function journal(){
    if(busy)return;
    const current=phase==="camp"?Math.floor(run.deepest/5):chapter();
    openModal("JOURNAL","手帳","第"+(current+1)+"章　"+chapterNames[current],[
      ...(phase==="explore"&&inSide()?[command("分岐を移動","",()=>pathMenu())]:[]),
      command("これまでの物語","異常片 "+run.bugs+" 個",()=>openModal("JOURNAL","消えた二人",story.slice(0,1+Math.floor(run.deepest/5)).map((t,i)=>"第"+(i+1)+"章　"+t+(run.progress[i*5+3].seen.has("memory")?"\n"+memories[i]:"")).join("\n\n"),[command("戻る","",journal)])),
      command("変異した敵","生き残った敵の場所・生命・能力",mutantList),
      command("探索の記録",run.cycle+"周目 ／ 分岐 "+run.memories.length+" / 6",()=>openModal("CAMP","探索の記録",paths.routes.map(([i,,levels,text],r)=>"B"+(i+1)+"F　"+(run.memories.includes(r)?text:run.progress[i].opened.has("portal")?"開通済み":run.progress[i].seen.has("portal")?"東に揺らぐ壁":run.cycle>1?"東の脇道を調べよう":"未発見")).join("\n"),[command("戻る","",journal)])),
      command("武器図鑑",run.pack.found.size+" / "+A.ids.length,()=>catalogue()),
      command("閉じる","",closeModal)
    ]);
    if(phase==="explore"&&$("map").style.visibility!=="hidden"){
      const map=document.createElement("canvas");map.width=map.height=108;map.className="large-map";map.setAttribute("aria-label","探索済みの地図");
      map.getContext("2d").drawImage($("map"),0,0);$("dialogFields").append(map);
    }
  }
  function systemMenu(){
    const options=[];
    if(!developer&&!trialStart)options.unshift(
      command("冒険を保存","ブラウザ内に手動保存",()=>saveGame(),"primary"),
      command("記録を書き出す","JSONファイル",()=>{
        const a=document.createElement("a");
        a.href=URL.createObjectURL(new Blob([encode()],{type:"application/json"}));
        a.download="abyss-save.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
      }),
      command("記録を読み込む","未保存の進行は失われます",()=>loadMenu(true)),
      command("タイトルに戻る","未保存の進行は失われます",()=>openModal("TITLE","探索を中断しますか？","手動保存は上書きされません。",[command("戻る","",systemMenu),command("中断する","",title)]))
    );
    if(run.legacyCycle)options.unshift(command("旧版の周回を引き継ぐ","旧版でクリア済みの場合のみ",()=>{
      openModal("SAVE","以前の周回を引き継ぎますか？","旧版には周回数の記録がありません。クリア済みの方は今の階と装備のまま2周目に移行できます。",[
        command("今は変更しない","",systemMenu),
        command("クリア済み・2周目に移行","デジタル魔法を解放",()=>{
          run.cycle=2;run.earned=Math.max(run.earned,56);delete run.legacyCycle;
          closeModal();render();saveGame(slot+".auto");setNote("2周目の記録として引き継いだ。［魔法研究］で解析を覚えよう。");
        })
      ]);
    }));
    options.push(command(document.querySelector(".game").classList.contains?.("large")?"標準の文字に戻す":"文字を大きくする","表示サイズを切り替える",()=>{
      const large=document.querySelector(".game").classList.toggle("large");
      try{localStorage.setItem("abyss-large",String(large));}catch{}
      systemMenu();
    }),command("閉じる","",closeModal));
    openModal("SYSTEM","システム","記録と表示設定",options);
  }
  // The old camp map still validates positions in earlier saves. Navigation uses this scene only.
  let facility=null,selectedPlace=0,selectedRow=0;
  const places=[
    ["gate","石門",51,16,"♜"],["shop","商人",16,32,"⚖"],["forge","鍛冶屋",83,32,"⚒"],
    ["vault","倉庫",48,46,"▣"],["training","訓練場",84,57,"◎"],["study","魔法研究",18,68,"✧"],["rest","休息",54,82,"♨"]
  ];
  function campHall(){facility=null;closeModal();render();}
  function visit(i){
    if(busy||phase!=="camp"||!$("modal").hidden)return;
    selectedPlace=i;facility=places[i][0];selectedRow=0;render();
  }
  function campService(){
    const o=held(),a=run.pack;
    const smith=run.corruption>100?"おい、顔色が悪いぞ。":o?.plus>=A.costs.length?"俺にできるのは、ここまでだ。":
      o?.uses>=35?"ずいぶん手になじんでるな。":gear[run.weapon].grade>=3?"どこでこんな物を拾った？":"今日は何を打つ？";
    switch(facility){
      case "gate":return ["最深部はB"+(run.deepest+1)+"F。",gateOptions()];
      case "forge":return [smith,[command("武器を選ぶ","強化・打ち直し・分解",forgeMenu),command("防具を選ぶ","強化・加工・分解",()=>plateList("鍛冶",campHall))]];
      case "shop":return [a.sold.length?"手放した品も少しなら取ってあるよ。":"いい品が入ったよ。見ていくかい？",[
        command("購入","",merchant),command("売却する","",()=>packMenu()),command("買い戻し","",buyMenu),command("防具の売買","",()=>plateList("商人",campHall))]];
      case "vault":return ["預けた品は、きちんと帳簿につけてあります。",[
        command("預ける","",()=>packMenu("hand")),command("取り出す","",()=>packMenu("vault")),command("防具の出し入れ","",()=>plateList("倉庫",campHall))]];
      case "training":return ["一振りごとの隙を確かめておけ。",[command("試射する","",practiceTarget)]];
      case "study":return ["研究点はあと"+researchLeft()+"点。次は何を試す？",[
        command("研究する","",()=>skillTreeMenu()),command("魔導書","",()=>spellLibrary())]];
      case "rest":return [run.hp<hpMax()?"まずは温かいものを食べて。":"鍋の中、まだたっぷりあるよ。",[
        command("休む","回復・浄化・罠の補充",()=>{
          const kit=supplies();
          for(const id of Object.keys(kit))kit[id]=Math.max(2,kit[id]);
          S.play("reward");restAtCampfire("身体を休め、罠を各2個まで補充した。");campHall();
        })]];
    }
  }
  function campActions(){
    const scene=$("scene"),list=[];
    scene.className=facility?"interior":"grounds";
    scene.style.backgroundImage="url(assets/camp/"+(facility||"home")+".webp)";
    $("hint").textContent="";
    if(facility){
      const [line,items]=campService();
      list.push(...items,command("野営地へ","",campHall));
      $("objective").textContent=places[selectedPlace][1]+"　"+run.pack.gold+" G";
      $("note").textContent=facility==="gate"?line:"「"+line+"」";
    }else places.forEach(([,name,,,icon],i)=>list.push(command(name,icon,()=>visit(i))));
    const nodes=list.map((c,i)=>{
      const b=createButton(c);
      if(!facility){b.style.left=places[i][2]+"%";b.style.top=places[i][3]+"%";}
      b.setAttribute("aria-pressed",String(i===(facility?selectedRow:selectedPlace)));
      return b;
    });
    scene.replaceChildren(...nodes);
    function select(dx,dy){
      if(facility)selectedRow=(selectedRow+dx+dy+list.length)%list.length;
      else{
        const [,,x,y]=places[selectedPlace];
        let best=Infinity,next=selectedPlace;
        places.forEach(([,,u,v],i)=>{
          const forward=(u-x)*dx+(v-y)*dy,side=Math.abs((u-x)*dy-(v-y)*dx);
          const score=forward+side*1.55;
          if(forward>0&&side<=forward*1.5&&score<best){best=score;next=i;}
        });
        selectedPlace=next;
      }
      const index=facility?selectedRow:selectedPlace;
      nodes.forEach((b,i)=>b.setAttribute("aria-pressed",String(i===index)));
      if(facility)nodes[index].scrollIntoView?.({block:"nearest"});
    }
    return [command("←","",()=>select(-1,0)),command("↑","",()=>select(0,-1)),command("→","",()=>select(1,0)),
      command("決定","",()=>list[facility?selectedRow:selectedPlace].action(),"accent"),command("↓","",()=>select(0,1)),
      facility?command("戻る","",campHall):command("魔法","",spellMenu,"magic-menu")];
  }
  function encounterAhead(){
    const key=D.ahead().key,id=floor().enemies[key];
    return !developer&&id&&id!=="root"&&!record().defeated.has(key)?id:null;
  }
  function prepareAmbush(){
    if(phase!=="explore"||busy||!D.ready())return;
    const key=D.ahead().key,id=encounterAhead();
    if(!id){setNote("敵がいるマスの隣から、敵の方を向いて［罠を仕込む］。最終戦では使えない。");return;}
    const site=record().sites[key]??={};
    D.refresh();
    const kit=supplies(),buttons=[];
    if(site.mutant)buttons.push(command("落石を仕込む","変異した敵の最大生命の15％を削り、この戦いでは再生を止める。道具は不要。",()=>{
      site.trap="rocks";prepareAmbush();
    },"accent",!!site.trap));
    const trapInfo={snare:"敵の初手を封じる",acid:"装甲の耐久を2削り、敵をもろくする。",frost:"冷却で敵の体勢を2削る"};
    for(const [trap,name] of Object.entries(trapNames)){
      if(trap==="rocks")continue;
      buttons.push(command(name+" ×"+kit[trap],trapInfo[trap],()=>{
        kit[trap]--;site.trap=trap;prepareAmbush();
      },"accent",!!site.trap||!kit[trap]));
    }
    if(site.trap==="rocks")buttons.push(command("落石を解除","",()=>{delete site.trap;prepareAmbush();}));
    else if(site.trap)buttons.push(command("罠を回収","手持ちに戻す（各2個まで）",()=>{kit[site.trap]=Math.min(2,kit[site.trap]+1);delete site.trap;prepareAmbush();}));
    for(const [spell,field,detail] of [["genWater","water","雷撃・冷却・蒸気"],["cool","ice","氷片で装甲を削る"],["genPlant","wood","ファイアアロー・腐朽"]]){
      if(spell==="cool"&&site.field!=="water")continue;
      const cost=Environment.spells[spell][1];
      buttons.push(command(spellName(spell)+" → "+fieldNames[field],(treeAllows(spell)?"":"未習得 ／ ")+"MP "+cost+" ／ "+detail,()=>{
        if(!treeAllows(spell)||run.mp<cost)return;
        run.mp-=cost;practice(spell);site.field=field;renderStats();S.play("magic");prepareAmbush();
      },"",!treeAllows(spell)||run.mp<cost||site.field===field));
    }
    buttons.push(command("準備を終える","前進すると戦闘開始",()=>{closeModal();setNote("正面　"+(trapNames[site.trap]||"罠なし")+" ／ "+(fieldNames[site.field]||"現地の足場"));render();},"primary"));
    openModal("AMBUSH","仕込み ／ "+enemies[id].name,"MP "+run.mp+"　"+(trapNames[site.trap]||"罠なし")+" ／ "+(fieldNames[site.field]||"現地の足場")+"\n罠は開戦時に一度だけ発動。足場の変化は退却後も残ります。",buttons);
  }
  function springTrap(){
    const site=record().sites?.[enemy.key];
    if(!site)return "";
    if(site.field){enemy.field=site.field;enemy.terrainSource="仕込み";}
    const trap=site.trap;
    if(!trap)return "";
    delete site.trap;
    if(trap==="rocks"&&enemy.mutated){
      const damage=Math.min(enemy.hp,Math.ceil(enemy.max*.15));
      enemy.hp-=damage;enemy.pinned=true;
      return "　落石で敵に"+damage+"ダメージ。再生を封じた。";
    }
    if(trap==="snare")enemy.skip=true;
    if(trap==="frost"){enemy.chilled=true;pressure(2);}
    if(trap==="acid"){enemy.brittle=true;return "　錆の小瓶で敵がもろくなった。"+breakPart(enemy.parts[1],2);}
    return "　"+trapNames[trap]+(trap==="snare"?"で初手を封じた。":"で敵を冷やし、体勢を2削った。");
  }
  function restAtCampfire(message) {
    run.environmentBody={};run.conditionCarry=0;
    if(run.corruption){run.corruption=0;message+=" 汚染が消えた。";}
    run.hp=hpMax();
    run.mp=mpMax();
    setNote(message);
    renderStats();
  }
  function camp(message) {
    const persistent=!!enemy?.mutated;
    if(persistent)rememberMutant();
    watchedEnvironment=null;
    window.MagicVFX.clear();
    if(run.ending!=="rift")run.progress[19].defeated.delete(bosses[19]);
    run.side=null;run.anchor=null;run.floor=0;
    D.reset({...campsite,practiceTarget:run.practiceTarget},run.campMap,new Set(),new Set());
    $("floor").textContent="地上";
    $("place").textContent="石門の野営地";
    document.querySelector(".game").classList.remove("overflow");
    phase="camp";facility=null;selectedPlace=0;
    enemy=null;initiative=null;activeActor=null;battleFinished=false;
    run.buffs={};
    busy=false;
    $("foe").hidden=true;
    restAtCampfire(message);
    render();
    if(persistent)saveGame(slot+".auto");
  }
  const magicBook=[
    {id:"replace",name:"エクストラクト",icon:"◇",group:"禁術",mp:0,depth:10,battleOnly:true,effect:"異常を抜き取り、異常片を得る。変異した能力は残る。汚染＋6。"},
    {id:"inject",name:"インプラント",icon:"◆",group:"禁術",mp:0,depth:10,battleOnly:true,effect:"異常片1個で一般敵か分岐の強敵を変異させる。強さは予測不能。残り生命の割合を引き継ぎ、既に異常ならその割合が半分になる。逃げても変異は残る。汚染＋8。"},
    {id:"scatter",name:"裂帛の風",group:"風",icon:"彡",mp:4,color:"ice",battleOnly:true,effect:"気体を拡散させる。"},
    {id:"unweave",name:"解紋の糸",group:"情報",icon:"◇",mp:5,color:"frozen",battleOnly:true,effect:"情報体の術式をほどく。"},
    {id:"fire",name:"ファイアアロー",group:"火",icon:"▲",mp:4,color:"fire",effect:"敵単体に炎の一撃。燃える敵は、とどめで戦利品ごと灰になる。"},
    {id:"ice",name:"アイスニードル",group:"氷",icon:"❄",mp:4,color:"ice",effect:"敵1体を冷やし、一時的に動きを25％遅くする。敵の攻撃によるダメージも30％減る。"},
    {id:"thunder",name:"サンダーボルト",group:"雷",icon:"ϟ",mp:6,color:"thunder",effect:"電気抵抗に左右される。石殻の巨人に有効。"},
    {id:"heal",name:"ヒール",group:"回復",icon:"✚",mp:5,color:"heal",get effect(){return "生命を"+Math.round(30*growth("heal"))+"回復。"}},
    {id:"might",name:"パワーアップ",group:"強化",icon:"✦",mp:4,color:"might",effect:"しばらくの間、武器と通常の攻撃魔法の威力が6上がる。"},
    {id:"weaken",name:"パワーダウン",group:"弱体",icon:"◒",mp:4,color:"weaken",effect:"しばらくの間、敵の攻撃威力を25％軽減。"},
    {id:"barrier",name:"バリア",group:"補助",icon:"◇",mp:5,color:"barrier",effect:"しばらくの間、受けるダメージを半減。防御と併用できる。"},
    {id:"poison",battleOnly:true,name:"ポイズン",group:"弱体",mp:3,color:"might",effect:"毒が効く敵は、戦闘が進むにつれて生命が3ずつ減る。効き目の長さは敵の材質によって変わる。"},
    {id:"antidote",battleOnly:true,name:"キュアポイズン",group:"回復",mp:3,color:"heal",effect:"自身の毒を解除する。"},
    {id:"resistPoison",battleOnly:true,name:"ポイズンガード",group:"回復",mp:3,color:"barrier",effect:"しばらくの間、毒による継続ダメージを無効化する。"},
    {id:"haste",battleOnly:true,ctbOnly:true,name:"ヘイスト",group:"強化",mp:4,color:"might",effect:"しばらく自分の行動速度が1.5倍になる。"},
    {id:"slow",battleOnly:true,ctbOnly:true,name:"スロウ",group:"弱体",mp:4,color:"weaken",effect:"しばらく敵の動きを半分の速さにする。次の行動までの待ち時間は最初からやり直しにならない。"},
    {id:"return",name:"リターン",group:"補助",icon:"⌂",get mp(){return returnCost();},color:"return",effect:"探索中に野営地へ戻る。崩壊圏では使用不可。"},
    {id:"echo",name:"三重の葬鐘",group:"凍結魔法",icon:"⟳",mp:9,color:"frozen",depth:20,effect:"魔力が３回反響する。対象が倒れると術が途切れる。汚染＋8％。"},
    {id:"mirror",name:"水鏡の報い",group:"凍結魔法",icon:"⟐",mp:8,color:"frozen",depth:25,effect:"しばらくの間、敵の反撃を半分に抑え、同じ量を返す。汚染＋10％。"}
  ];
  const reactionSpells=["heat","cool","corrode","rot","weather","air","discharge","manaCut","manaFeed","nullify","restore","repair","time"];
  const reactionDescriptions={heat:"耐熱性・液体の蒸発",cool:"耐寒性・液体の凍結と減速",corrode:"耐腐食性に応じた劣化",rot:"耐腐朽性に応じた劣化",weather:"耐風化性に応じた劣化",air:"気体を拡散",discharge:"麻痺解除・電力動力を減少",manaCut:"魔力動力を50%減少",manaFeed:"敵の魔力動力を50%回復",nullify:"情報構造を損傷・情報動力を50%減少",restore:"敵の情報構造・情報動力を回復",repair:"敵の構造回復・劣化解除",time:"対象の継続反応を4周期進行（CTB時刻は進めない）"};
  for(const id of reactionSpells){const op=BioLab.operations[id];magicBook.push({id,name:op.name,mp:op.mp,battleOnly:true,bioOnly:true,group:"物性・動力",color:id==="cool"?"ice":id==="heat"?"fire":id==="discharge"?"thunder":"frozen",effect:reactionDescriptions[id]});}
  const interventions={
    decrypt:"解析した装甲を解除する。",coordLock:"敵の座標を固定して回避を防ぐ。",paramLock:"敵による装備の模倣を止める。",
    analyze:"敵の攻撃力と材質を調べ、弱点を見つけて武器の威力を35％上げる。",
    priority:"次に自分が動けるまでの時間を短くする。",
    overclock:"しばらく行動が速くなる。",
    nullify:"変異した敵の連撃と再生を、攻撃3回分だけ封じる。",
    deleteClone:"分裂を止める。通路の複製もまとめて消す。"
  };
  for(const [id,effect] of Object.entries(interventions)){
    const entry={id,name:spellName(id),mp:Environment.spells[id][1],effect,battleOnly:true,group:"デジタル",color:"frozen"};
    if(id==="nullify")continue; // Already present in the biology laboratory.
    magicBook.push(entry);
  }
  function intervention(id){
    return !developer&&run.cycle>1&&enemy?.limit&&Object.hasOwn(interventions,id)&&(!["decrypt","coordLock","paramLock"].includes(id)||counters[enemy.hunt]===id);
  }
  const reactions={heat:"冷えている敵に使うと、加熱のダメージが2倍になる。",cool:"次の加熱・三叉槍・大斧を強化",corrode:"敵をもろくし、次の武器攻撃の威力を35％上げる。",rot:"腐朽・体勢を2削る",weather:"敵をもろくし、次の武器攻撃の威力を35％上げる。"};
  function mastery(id){
    return !developer&&!lockedDigital(id)&&run.learnedSpells.has(({ice:"cool",thunder:"discharge",scatter:"air",unweave:"normalize"})[id]||id);
  }
  // Preview and resolution share the same per-hit calculation.
  function attackPower(id){
    const base=power()+9+(run.buffs?.might?6:0);
    let n=damageFor("magic");
    if(id==="unweave"||id==="scatter")n=Math.ceil(base*1.15);
    else if(enemy.properties&&id!=="fire"){
      const op=id==="ice"?"cool":id==="thunder"?"electric":null;
      n=Math.ceil(base*(op?physical.reaction(enemy.properties,op).factor:1));
    }else if(id==="ice")n=Math.max(1,n-3);
    else if(id==="thunder")n+=["golem","guardian","captain","null"].includes(enemy.art)?14:5;
    return Math.ceil(n*(mastery(id)?1.25:1)*growth(id));
  }
  function aimedSpell(){
    if(!enemy?.limit||!enemy.properties)return null;
    return ({gas:"scatter",information:"unweave"})[enemy.visualConfig.material];
  }
  function attacking(id){return enemy?.limit&&["fire","ice","thunder","echo","scatter","unweave"].includes(id);}
  function reactionDamage(id,k=2){
    const factor=physical.reaction(material(),id).factor;
    const shock=id==="heat"&&enemy.chilled;
    return Math.ceil((8+run.level)*growth(id)*outputs[k].scale*factor*(mastery(id)?1.25:1)*(shock?2:1)*(family()==="staff"?(gear[run.weapon].mat==="琥珀"?1.8:1.5):1));
  }
  function physicalSpell(id){return enemy?.limit&&Object.hasOwn(reactions,id);}
  function spellProblem(spell,k=2) {
    const battle=phase==="battle";
    if(lockedDigital(spell.id))return "2周目から";
    if(!treeAllows(spell.id)){
      const immune=battle&&attacking(spell.id)&&!attackPower(spell.id);
      return "未習得"+(immune?" ／ 無効":"");
    }
    if(intervention(spell.id)){
      if(run.mp<spell.mp)return "魔力が足りない";
      if(spell.id==="decrypt"&&!enemy.scanned)return "先に解析が必要";
      if(spell.id==="analyze"&&enemy.brittle)return "弱点を発見済み";
      if(spell.id==="nullify"&&!(enemy.rapid||enemy.regen))return "連撃・再生なし";
      if(spell.id==="deleteClone"&&!enemy.split&&!(inSide()&&record().copies))return "複製なし";
      return "";
    }
    if(["replace","inject"].includes(spell.id)){
      if(!battle||!enemy.mutable)return "一般敵か分岐の強敵に使用";
      if(spell.id==="replace"&&!enemy.glitch)return "異常なし";
      if(spell.id==="inject"&&!run.bugs)return "異常片が必要";
    }
    if(["scatter","unweave"].includes(spell.id)&&spell.id!==aimedSpell())return "対象外";
    if(battle&&attacking(spell.id)&&!attackPower(spell.id))return "無効 ／ 威力 0・消費なし";
    if(run.mp<scaledCost(spell.mp,k)) return "魔力が足りない";
    if(battle&&physicalSpell(spell.id)){

      const r=physical.reaction(material(),spell.id);
      return r.factor?"":r.reason;
    }
    if(spell.bioOnly&&!(battle&&enemy.bioTrial))return "生体実験専用";
    if(battle&&enemy.bioTrial&&!treeAllows(({ice:"cool",thunder:"electric"})[spell.id]||spell.id))return "未習得";
    if(spell.ctbOnly&&!initiative)return "CTB戦闘専用";
    if(battle&&enemy.art==="root"&&["might","weaken","mirror","poison"].includes(spell.id)) return "この相手には効果がない";
    if(spell.id==="antidote"&&!dp().poison)return "毒を受けていない";
    if(spell.id==="heal"&&run.hp===hpMax()) return "生命は全回復している";
    if(spell.id==="return") return battle?"戦闘中は使用不可":phase==="camp"?"野営地にいる":inVoid()?"帰還できない領域":"";
    if(!battle&&spell.id!=="heal") return "戦闘中に使う術";
    return "";
  }
  const explorationGroups={
    "物理系":{"熱・温度":["heat","cool","fire","sublime"],"水・気体":["water","air","dry"],"木材・植物":["rot","time"],"金属・岩石":["corrode","weather"],"構造物":["harden","repair"],"物質生成":["genWater","genLava","genMud","genPlant","poison","genFog","genSlime"],"毒・電気":["purify","discharge","electric"],"光・知覚":["light","shade","night","detect"],"身体保護・回復":["resistPoison","resistHeat","resistCold","resistElectric","antidote","heal","normal:return"],"魔力操作":["manaCut","manaDrain","manaDisrupt","manaFeed","barrier"]},
    "デジタル系":{"情報認識":["analyze","decrypt","reveal","spoof"],"情報修復":["interpolate","normalize","restore"],"処理制御":["overclock","breakLoop","deleteClone","nullify","flush","priority"],"情報保護・接続":["coordLock","paramLock","cache","link"]},
  };
  const battleGroups={"禁術":["replace","inject"],"攻撃":["fire","ice","thunder","echo"],"回復":["heal","antidote","resistPoison"],"防御・強化":["might","barrier","mirror","haste"],"弱体":["weaken","poison","slow"]};
  const menuPrefs={battle:{tab:"戦闘",group:"攻撃"},explore:{tab:"物理系",group:"熱・温度"}};
  let favorites=new Set();try{favorites=new Set(JSON.parse(localStorage.getItem("abyss-spell-favorites")||"[]"));}catch(e){}
  function spellMenu(){
    if(busy||Digital.stopped(digitalHere(),dp()))return;
    if(phase==="explore"&&anomaly(D.ahead().tile,D.ahead().key))return;
    if(phase==="explore"&&record().bio[D.ahead().key]){openBioMenu(D.ahead().key);return;}
    if(phase==="explore"){const env=record().environment;const key=env[D.ahead().key]?D.ahead().key:env[D.key()]?D.key():null; if(key){environmentMenu(key);return;}}
    normalSpellMenu();
  }
  function normalSpellMenu(){
    if(Digital.disconnected(digitalHere(),dp())||dp().loss>=2){setNote("今は魔法の一覧を開けません。");return;}
    categorizedSpells(null,[]);
  }
  function categorizedSpells(key,extra=[]){
    const battle=phase==="battle", mode=battle?"battle":"explore", pref=menuPrefs[mode];
    const target=key===null?null:record().environment[key];
    if(!target&&pref.tab==="有効魔法")Object.assign(pref,{tab:"物理系",group:"熱・温度"});
    const groups=battle?{"戦闘":enemy.bioTrial?{...battleGroups,"物性・動力":reactionSpells}:enemy.limit?{...battleGroups,"物性":Object.keys(reactions)}:{...battleGroups}}:explorationGroups;
    if(battle&&intervention("analyze"))groups["戦闘"]["デジタル"]=Object.keys(interventions).filter(intervention);
    if(battle&&aimedSpell())groups["戦闘"]["攻撃"]=[aimedSpell(),...battleGroups["攻撃"]];
    if(battle&&!groups["戦闘"][pref.group])pref.group="攻撃";
    if(battle&&!enemy.mutable){
      delete groups["戦闘"]["禁術"];
      if(pref.group==="禁術")pref.group="攻撃";
    }
    const standard=id=>{const s=magicBook.find(s=>s.id===id);return battle&&intervention(id)?{...s,bioOnly:false,effect:interventions[id]}:s;};
    const entries=[];
    for(const [tab,categories] of Object.entries(groups))for(const [group,ids] of Object.entries(categories))for(const id of ids){
      if(!battle&&["replace","inject"].includes(id))continue;
      const normal=battle||id.startsWith("normal:")||(!target&&id==="heal"&&!(phase==="explore"&&run.floor<2));
      const spec=normal?standard(id.replace("normal:","")):null;
      if(normal&&(!spec||(!battle&&spec.battleOnly)||(spec.bioOnly&&!enemy?.bioTrial&&!physicalSpell(id))||spec.depth&&run.deepest<spec.depth&&!(id==="inject"&&enemy?.hunt!=null)))continue;
      const def=Environment.spells[id];
      const name=spellName(spec?.id||id);
      const alias=searchAliases[spec?.id||id]||"";
      const baseCost=spec?.mp??(def&&mastery(id)?Math.max(1,def[1]-1):def?.[1]);
      const adjustableHere=!developer&&treeAllows(id)&&adjustable(id)&&
        (battle?physicalSpell(id):target&&Environment.allowed(target).includes(id));
      const make=k=>{
        const cost=baseCost===undefined?undefined:scaledCost(baseCost,k);
        const forecast=adjustableHere&&!battle?applyOutput(structuredClone(target),id,structuredClone(dp()),k):"";
        const body=Environment.body.includes(id)&&id!=="detect";
        const canBody=!target&&body&&phase==="explore"&&run.floor<2;
        const problem=spec?spellProblem(spec,k):!def?"発動未実装":lockedDigital(id)?"2周目から":!treeAllows(id)?"未習得":id==="heal"&&run.hp>=hpMax()&&!dp().burn?"生命は全回復している":run.mp<cost?"魔力が足りない":!target&&!canBody?"作用対象を選んでください":"";
        return {id,tab,group,name,alias,cost,problem,k,adjustableHere,make,desc:spec?((battle&&attacking(id)&&("有効 ／ 威力 "+attackPower(id)+(id==="echo"?" ×3":"")+(mastery(id)?"・研究済":"")+" ／ "+spec.effect)||battle&&physicalSpell(id)&&("威力 "+reactionDamage(id,k)+" ／ "+reactions[id])||enemy?.bioTrial&&({fire:"可燃性に応じて燃焼、継続損傷",ice:"耐寒性・凍結に応じた損傷と減速",thunder:"耐電性に応じた損傷・麻痺、電力源には給電",poison:"耐毒性に応じた損傷・継続毒"})[spec.id]||spec.effect)+(battle&&initiative?" ／ "+waitLabel(actionLoad(id)):"")):forecast||spellDescriptions[id]||"",favoriteKey:id==="heal"?"heal":spec?"normal:"+spec.id:"env:"+id,action:()=>{
          if(problem||run.mp<cost)return;
          if(spec){closeModal();if(battle)act(spec.id==="fire"?"magic":spec.id,"sword",k);else if(spec.id==="return")confirmReturn();else{run.mp-=spec.mp;run.hp=Math.min(hpMax(),run.hp+Math.round(30*growth("heal")));practice("heal");castVisual("heal");setNote("ヒールの光が傷を塞いだ。");render();}return;}
          const p=run.environmentBody; if(Digital.stopped(digitalHere(),p))return;
          const subject=body?Environment.create("P01"):target;
          if(!subject)return;
          const snapshot=()=>JSON.stringify([subject,p,run.hp]);
          const before=snapshot();
          run.mp-=cost;const msg=adjustableHere?applyOutput(subject,id,p,k):castEnvironment(subject,id,p);
          if((id.startsWith("resist")||Digital.buffs.includes(id))&&p[id])p[id]=Math.ceil(p[id]*growth(id));
          if(p.heal){run.hp=Math.min(hpMax(),run.hp+Math.round(30*growth("heal")));delete p.heal;}
          if(before!==snapshot()&&id!=="return")practice(id);
          closeModal();S.play("magic");if(!developer)window.MagicVFX.play("frozen",id);
          if(!body&&msg.startsWith(Environment.spells[id][0]+"："))watchedEnvironment={floor:run.floor,key,subject,label:Environment.spells[id][0]};
          environmentEvent(D.key(),false,msg);
        }};
      };
      entries.push(make(2));
    }
    openModal(battle?"BATTLE MAGIC":"EXPLORATION MAGIC",battle?"戦闘魔法":"探索魔法",`魔力 ${run.mp} / ${mpMax()}`+(battle&&enemy.limit?" ／ "+"材質："+(BioMaster.axes.material.values[targetPart()?.type||enemy.visualConfig?.material]||"不明")+(enemy.brittle?"・もろい":"")+(enemy.chilled?"・冷却":""):"")+(target?` ／ ${target.id} ${Environment.names[target.id]}\n${Environment.describe(target)}`:""),[...extra,command("閉じる","",closeModal)]);
    if(target)menuEnvironment={floor:run.floor,key,subject:target};
    const host=$("dialogFields"), panel=document.createElement("div");panel.className="magic-picker";host.append(panel);
    const search=document.createElement("input");search.type="search";search.placeholder="魔法名・効果を検索";search.setAttribute("aria-label",search.placeholder);panel.append(search);
    const tabs=document.createElement("div"),cats=document.createElement("div"),list=document.createElement("div");tabs.className="magic-tabs";cats.className="magic-cats";list.className="magic-list";panel.append(tabs,cats,list);
    function btn(parent,label,selected,action){const b=createButton(command(label,"",action));b.setAttribute("aria-pressed",String(selected));parent.append(b);return b;}
    function draw(){
      tabs.replaceChildren();cats.replaceChildren();list.replaceChildren();
      for(const tab of [...Object.keys(groups),"お気に入り",...(target?["有効魔法"]:[])])btn(tabs,tab,pref.tab===tab,()=>{pref.tab=tab;pref.group=Object.keys(groups[tab]||{})[0]||"";search.value="";draw();});
      const q=search.value.trim().toLowerCase();
      if(!q&&groups[pref.tab])for(const group of Object.keys(groups[pref.tab]))btn(cats,group,pref.group===group,()=>{pref.group=group;draw();});
      const shown=entries.filter(e=>q?(e.name+e.alias+e.desc+e.group).toLowerCase().includes(q):pref.tab==="お気に入り"?favorites.has(e.favoriteKey):pref.tab==="有効魔法"?target&&Environment.allowed(target).includes(e.id):e.tab===pref.tab&&e.group===pref.group);
      const count=document.createElement("small");count.textContent=`${shown.length} 種類`;list.append(count);
      for(const e of shown){const row=document.createElement("div");row.className="magic-row";const cast=createButton(command(e.name,`${e.cost===undefined?"":`MP ${e.cost} ／ `}${e.problem||e.desc+" ／ "+A.progress(uses(e.id.replace("normal:","")))}`,e.action,"magic-choice",!!e.problem));row.append(cast);const star=btn(row,favorites.has(e.favoriteKey)?"★":"☆",favorites.has(e.favoriteKey),()=>{if(favorites.has(e.favoriteKey))favorites.delete(e.favoriteKey);else favorites.add(e.favoriteKey);try{localStorage.setItem("abyss-spell-favorites",JSON.stringify([...favorites]));}catch(err){}draw();});star.setAttribute("aria-label",e.name+" お気に入り切替");row.classList.add("magic-row");list.append(row);
        if(e.adjustableHere){
          const bar=document.createElement("div");bar.className="output-control";
          const step=(d,label)=>{
            const next=e.k+d;
            const b=createButton(command(label,"",()=>{
              if(!outputAllowed(e.id,next))return;
              const top=list.scrollTop;Object.assign(e,e.make(next));draw();list.scrollTop=top;
            },"",!outputAllowed(e.id,next)));
            b.setAttribute("aria-label",e.name+"の出力を"+(d<0?"下げる":"上げる"));bar.append(b);
          };
          step(-1,"−");
          const label=document.createElement("span");label.textContent=outputs[e.k].name+" "+outputs[e.k].scale*100+"％ ／ Lv."+A.level(uses(e.id));bar.append(label);
          step(1,"＋");list.append(bar);
        }
      }
    }
    search.addEventListener("input",draw);draw();document.querySelector(".dialog").scrollTop=0;
  }
  const spellDescriptions={heat:"温度上昇・融解",cool:"冷却・凍結・凝固",fire:"可燃物の燃焼",sublime:"固体を気体に変化",water:"洗浄・侵食",air:"気体の移動",dry:"水分除去",rot:"有機物の劣化",time:"現象の進行を加速",corrode:"金属の劣化",weather:"岩石の劣化",harden:"強度上昇",repair:"構造物の修復",genWater:"水を生成",genLava:"溶岩を生成",genMud:"土砂を生成",genPlant:"植物を生成",poison:"毒性の付与",genFog:"霧を生成",genSlime:"粘液を生成",purify:"環境の毒性除去",discharge:"電荷の除去",electric:"電気を与える",light:"周囲を照らす",shade:"光を遮断",night:"暗闇への対策",detect:"物質の状態を把握",resistPoison:"毒耐性",resistHeat:"熱耐性",resistCold:"低温耐性",resistElectric:"電気耐性",antidote:"毒状態を解除",heal:"HP・火傷回復",manaCut:"魔力供給の停止",manaDrain:"魔力を奪う",manaDisrupt:"魔力構造を乱す",manaFeed:"魔力を供給",barrier:"魔法障壁の形成",analyze:"異常情報を認識",decrypt:"暗号解除",reveal:"不可視情報を描画",spoof:"識別情報を偽装",interpolate:"欠損情報を補う",normalize:"異常情報を修正",restore:"消失・改変情報を復元",overclock:"処理速度上昇",breakLoop:"異常処理の中断",deleteClone:"複製情報の消去",nullify:"異常処理の無効化",flush:"未実行命令の破棄",priority:"正常処理の優先",coordLock:"強制座標変更の防止",paramLock:"能力値の保護",cache:"情報の事前保存",link:"参照の再接続",replace:"正常処理の置換",inject:"異常処理の混入"};
  async function castVisual(color,id=color) {
    S.play(color==="frozen"?"glitch":color);
    await window.MagicVFX.play(color,id);
    if(["fire","ice","thunder","frozen"].includes(color)) S.play("spellImpact");
  }
  function spellLibrary(view="全て") {
    const pages=magicBook.filter(spell=>!spell.bioOnly&&(!spell.depth||run.deepest>=spell.depth));
    const library=pages.concat(Object.entries(Environment.spells).filter(([id])=>!pages.some(s=>s.id===id)).map(([id,[name,mp]])=>({id,name,mp,group:"環境",color:"environment",effect:spellDescriptions[id]||name})));
    const shown=library.filter(({id})=>view==="習得済み"?treeAllows(id):view==="お気に入り"?favorites.has("normal:"+id)||favorites.has("env:"+id)||favorites.has(id):true);
    openModal("GRIMOIRE","魔導書",view+"　"+shown.length+"件。魔法を使う画面で☆を押すと登録できます。",[
      ...shown.map(spell=>command(`${spell.icon?spell.icon+"　":""}${spellName(spell.id)}`,spell.group+(SkillTree.byId[spell.id]?(treeAllows(spell.id)?" ／ 習得済み":" ／ 未習得"):""),()=>{
        openModal("GRIMOIRE",spellName(spell.id),`魔力 ${spell.mp} ／ ${A.progress(uses(spell.id))}

${spell.effect}`,[
          command("魔導書に戻る","",()=>spellLibrary(view)),
          command("閉じる","",closeModal)
        ]);
      },`spell-card ${spell.color}`)),
      command("閉じる","",closeModal)
    ]);
    const tabs=document.createElement("div");tabs.className="research-tabs";
    tabs.append(createButton(command("研究","",()=>skillTreeMenu())));
    for(const v of ["全て","習得済み","お気に入り"])tabs.append(createButton(command(v,"",()=>spellLibrary(v),view===v?"accent":"")));
    $("dialogFields").append(tabs);
  }
  function practiceTarget() {
    const target=run.practiceTarget;
    if(target.durability>0){
      beginBattle("target",0);
      return;
    }
    openModal("PRACTICE","試射用の的","的が壊れている。",[
      command("的を立て直す","耐久を全回復",()=>{
        target.durability=targetDurability;
        closeModal();
        beginBattle("target",0);
      },"primary"),
      command("閉じる","",closeModal)
    ]);
  }
  function gateOptions() {
    const options=[command("探索へ進む",`B${run.deepest+1}Fの入口へ`,()=>{
      closeModal();
      enter(run.deepest,"石門をくぐり、迷宮へ踏み出した。");
    },"primary")];
    if(run.deepest>0) options.push(command("B1Fから進む","取り残した宝箱を探す",()=>{
      closeModal();
      enter(0,"石門から探索を再開した。");
    }));
    if(!developer&&run.deepest<20)for(let i=5;i<run.deepest;i+=5){
      options.push(command("B"+(i+1)+"Fへ","章の入口・南の武器庫",()=>{closeModal();enter(i,"石門を抜けた。");}));
    }
    return options;
  }
  function needsRecovery() {
    return run.hp<hpMax()||run.mp<mpMax();
  }
  function takeShard() {
    const {hp,mp,corruption}=run;
    run.shards--;
    run.hp=Math.min(hpMax(),run.hp+24);
    run.mp=Math.min(mpMax(),run.mp+8);
    run.corruption=Math.min(corruptionMax(),run.corruption+10);
    S.play("glitch");
    return `グリッチ片を使った。生命が${run.hp-hp}、魔力が${run.mp-mp}回復し、汚染が${run.corruption-corruption}増えた。`;
  }
  function takeTonic() {
    run.tonics--;
    run.hp=Math.min(hpMax(),run.hp+25);
    S.play("reward");
  }
  function flash(element,name) {
    if(name==="hit"&&enemy?.limit)window.Stage?.play("hit",enemy.portrait);
    element.classList.remove("slice","cleave","hit","lunge","heavy-lunge","cut","damage","parry","fire","ice","thunder","heal","might","weaken","barrier","return","frozen");
    void element.offsetWidth;
    element.classList.add(name);
  }
  async function beginBattle(id,direction,fromExploration=false,bio=null,hunt=null) {
    const generated=bio?BioCombat.derive(bio.config):null;
    const template=generated?{...generated.stats,name:bio.name,art:"bio",heavy:Math.round(generated.stats.attack*1.5),xp:0}:id==="target"?targetOpponent:id==="ctbTrial"?{...enemies.goblin,name:"CTB試験体",hp:100,attack:6,heavy:9,xp:0}:enemies[id];
    initiative=null;activeActor=null;battleFinished=false;
    enemy={...template,visualConfig:generated?generated.config:MonsterVisual.enemyConfig(id==="ctbTrial"?"goblin":id),max:template.hp,turn:template.boss?1:0,boss:!!template.boss,key:D.key(),direction};
    run.buffs={};run.buffUntil={};
    if(generated){
      enemy.bioTrial=true;enemy.bioBody=BioLab.create(generated.config,bio.name,enemy.max);enemy.maxMp=enemy.mp;enemy.bioKey=bio.key;enemy.bioControl=!!bio.control;
      enemy.trialPlayer={hp:run.hp,mp:run.mp,body:{...run.environmentBody},carry:run.conditionCarry,tonics:run.tonics,shards:run.shards,corruption:run.corruption};
      run.hp=hpMax();run.mp=mpMax();run.environmentBody={};run.conditionCarry=0;
    }
    if(hunt!=null){
      const min=40+4*hunt,lv=min+Math.floor(Math.max(0,run.level-min)/4);
      const hp=lv*21;
      Object.assign(enemy,{hunt,key:"trial",name:bossNames[hunt]+" Lv."+lv,art:"guardian",boss:true,mutable:true,
        burnable:false,level:lv,hp,max:hp,attack:lv+47,heavy:lv*2+40,magic:lv+48,mp:64,xp:lv*5,
        defenseBonus:16,split:hunt===2,rapid:hunt===2?2:hunt===3?3:0,regen:hunt===4});
      if(hunt===5){enemy.attack+=power();enemy.defenseBonus+=armor();}
    }
    if(!developer&&inVoid()&&enemy.boss&&hunt==null){
      run.hp=Math.max(run.hp,Math.ceil(hpMax()*.65));
      if(id==="root")A.equip(run,A.recover(run,"rift"));
    }
    if(hunt==null&&!developer&&enemy.boss&&!inVoid()&&!record().seen.has("altar")){
      record().seen.add("altar");run.hp=hpMax();run.mp=mpMax();
    }
    if(!developer&&!enemy.boss&&!enemy.practice&&enemy.visualConfig){
      const profile=BioCombat.derive(enemy.visualConfig).stats;
      enemy.mp=profile.mp;enemy.magic=enemy.attack+Math.ceil(profile.magic/4);
      enemy.properties=BioMaster.profile(enemy.visualConfig.material);
      enemy.mutable=run.deepest>=10&&id!=="ctbTrial"&&!generated;
      enemy.glitch=enemy.mutable&&run.floor>=10&&run.floor%2===0;
      if(enemy.glitch)enemy.name="異常体・"+enemy.name;
    }
    if(hunt==null&&!developer&&enemy.boss&&enemy.art!=="root"){
      const min=[5,10,15,20,25][["beast","golem","null","dragon","keeper"].indexOf(enemy.art)]||30;
      const extra=Math.floor(Math.max(0,run.level-min)*.75);
      enemy.level=min+extra;
      enemy.max+=extra*9;
      if(enemy.art==="dragon"){
        enemy.unbound=run.pack.items.some(o=>o.id==="rift");
        if(enemy.unbound){
          const blade=run.pack.items.find(o=>o.id==="rift");
          if(blade.place==="vault"){A.recover(run,"rift");A.equip(run,blade);}
          enemy.name="異常体・"+enemy.name;
          enemy.max=Math.max(enemy.max,4*Math.ceil((power()+6)*A.factor(70))+1);
        }else{
          enemy.max=Math.ceil(enemy.max*.65);
          enemy.attack=24;enemy.heavy=35;
        }
      }
      enemy.hp=enemy.max;enemy.attack+=extra;enemy.heavy+=Math.ceil(extra*1.5);
      if(enemy.unbound){enemy.attack*=2;enemy.heavy*=2;}
      enemy.defenseBonus=Math.floor(extra/3);enemy.xp+=extra*2;enemy.name+=" Lv."+enemy.level;
    }
    if(!developer&&enemy.portrait&&enemy.art!=="root"){
      enemy.limit=enemy.balance=enemy.boss?6:4;
      prepareField();
      if(enemy.level)for(const part of enemy.parts)part.hp+=Math.floor((enemy.level-1)/30);
      const reserves=record().reserves??={};
      const remaining=reserves[enemy.key];
      enemy.allies={shield:remaining?.shield??(14+run.level*2),mana:remaining?.mana??8,ordered:false,cover:false};
    }
    restoreMutant();
    if(hunt!=null)enemy.speed=100;
    if(id==="ctbTrial"){enemy.ctbTrial=true;enemy.trialParalysis=run.trialParalysis;enemy.poison=run.trialEnemyPoison;run.environmentBody.poison=run.trialPoison;run.conditionCarry=0;}
    if(!enemy.practice&&enemy.art!=="root"){initiative=CTB.create(run.conditionCarry);if(!generated)enemy.speed=run.enemySpeedOverride;enemy.guarding=false;}
    if(inSide()&&initiative&&record().late){initiative.work.enemy=0;record().late=false;}
    if(enemy.practice) enemy.hp=run.practiceTarget.durability;
    phase="battle";
    encounterIntro=fromExploration;
    busy=encounterIntro||!!initiative;
    $("foe").classList.remove("vanish","hit","lunge","heavy-lunge","ash");
    if(id==="root"){
      enemy.cycles=0;
      enemy.interrupts=0;
    }
    $("foeName").textContent=enemy.name;
    $("foeBody").dataset.art=id==="captain"?"captain":enemy.art;
    $("foe").hidden=false;
    note=enemy.practice?"的を前に構えた。":`${enemy.name}が行く手を塞いだ。`;
    if(hunt!=null)note+=dangers[hunt];
    else if(enemy.parts)note+=springTrap();
    if(id!=="root") S.play("encounter");
    if(id==="slime"&&run.floor>=7&&!record().seen.has("slime-name")){
      record().seen.add("slime-name");
      const current=enemy;
      $("foeName").textContent="骸を抱く澱";
      wait(430).then(()=>{
        if(enemy===current) $("foeName").textContent=current.name;
      });
    }
    render();
    if(!encounterIntro){if(initiative)await advanceInitiative();return;}
    const earliest=performance.now()+encounterPause;
    lastEncounterTap=0;
    let remaining=encounterPause;
    while(remaining>0){
      // Keep the input lock independent of the reduced-motion animation setting.
      await new Promise(resolve=>setTimeout(resolve,remaining));
      remaining=Math.max(earliest,lastEncounterTap+inputQuietPeriod)-performance.now();
    }
    encounterIntro=false;
    if(initiative){await advanceInitiative();return;}
    busy=false;render();
  }
  function dragonLocked() {
    return enemy?.art==="dragon"&&run.corruption===100&&hasLR();
  }
  function voidDefeat() {
    openModal("SIGNAL LOST","信号が途絶えた",
      "現在の階の入口から再開する。生命は半分、魔力は8まで戻る。装備や探索の記録は残る。",[
        command("この階から再開","",()=>{
          run.hp=Math.floor(hpMax()/2);
          run.mp=8;
          closeModal();
          enter(run.floor,"途絶えた信号を拾い直した。");
        },"primary"),
        command("タイトルへ","",title)
      ]);
  }
  async function rootTurn(kind) {
    run.corruption=Math.min(corruptionMax(),run.corruption+corruptionCost(kind)+(kind==="echo"?8:kind==="mirror"?10:0));
    let response="［書き込み拒否］。音も返らない。";
    const spell=magicBook.find(item=>item.id===(kind==="magic"?"fire":kind));
    if(spell){
      run.mp-=spell.mp;
      await castVisual(spell.color,spell.id);
      if(resolveCombatDeath())return;
      if(kind==="heal"){
        if(run.hp<hpMax())practice("heal");
        run.hp=Math.min(hpMax(),run.hp+Math.round(30*growth("heal")));
        response="ヒールの光が傷を塞いだ。";
      }
      if(kind==="antidote"){if(dp().poison)practice(kind);dp().poison=0;response="キュアポイズンで解毒した。";}
      if(kind==="resistPoison"){if(!dp().resistPoison)practice(kind);dp().resistPoison=Math.ceil(8*growth(kind));response="ポイズンガードをかけた。";}
      if(kind==="barrier"){
        if(!run.buffs.barrier)practice(kind);run.buffs.barrier=Math.ceil(3*growth(kind));
        response=`${spellName(spell.id)}をまとった。`;
      }
    }
    if(kind==="shard"){
      response=takeShard();
    }
    if(kind==="guard") response="消去に備え、身を伏せた。";
    if(kind==="cut"){
      run.hp-=overdraw();
      if(!developer&&held())held().uses++;
      enemy.interrupts++;
      D.distort();
      flash($("effect"),"cut");
      response="［割り込み受理］。一瞬だけ、処理が止まった。";
    }
    note=response;
    render();
    await wait(320);
    await window.MagicVFX.finish();
    if(resolveCombatDeath())return;
    tickBattleConditions();
    if(resolveCombatDeath())return;
    enemy.cycles++;
    const damage=Math.ceil(hpMax()*(kind==="cut"?0:kind==="guard"?.035:.10)*(run.buffs.barrier?.5:1));
    run.hp=Math.max(0,run.hp-damage);
    if(damage) note+=`　消去処理で生命−${damage}。`;
    if(run.hp===0){resolveCombatDeath();return;}
    if(enemy.cycles>=6&&enemy.interrupts>=3){
      record().defeated.add(enemy.key);
      leaveBattle("［再起動待ち］。正面の扉が開いた。");
      return;
    }
    for(const key of Object.keys(run.buffs)) run.buffs[key]=Math.max(0,run.buffs[key]-1);
    busy=false;
    render();
  }
  function syncBioBody(){
    enemy.hp=enemy.bioBody.hp;enemy.poison=enemy.bioBody.status.poison;enemy.chill=enemy.bioBody.status.cold;
  }
  function applyBioOperation(id,options={},castId=null){
    const body=enemy.bioBody;body.hp=enemy.hp;
    const r=BioLab.apply(body,id,options);syncBioBody();
    const statuses=BioLab.text(body).replace(/(\d+)秒/g,(_,n)=>(initiative?Math.ceil(CTB.remaining(initiative,+n)):+n)+"刻");
    return BioLab.result(castId?{...r,action:spellName(castId)}:r)+" ／ "+statuses;
  }
  function fencing(cut){
    const options=["swift","split",...(signature()?["special"]:[])].map(key=>{
      const t=key==="special"?signature():arts[key];
      const dmg=Math.ceil(damageFor("sword")*t.ratio);
      return command(t.name,t.detail+" ／ 威力 "+dmg+" ／ 敵の体勢を"+t.pressure+"削る ／ "+waitLabel(Math.round(actionLoad("sword")*t.load)),()=>{closeModal();act("sword",key);},"accent",!dmg);
    });
    if(!enemy.limit)options.length=0;
    if(cut)options.unshift({...cut,action:()=>{closeModal();return cut.action();}});
    openModal("SWORD ARTS","武器技",enemy.glitch?"防御で体勢を崩すと異常体にも刃が届きます。":"体勢を削り切ると敵の次の一手を封じ、次の武器攻撃は威力1.6倍。通常の斬撃は体勢を1、防御で受けた強打は2削る。",options.concat(command("戻る","",closeModal)));
  }
  function swapWeapons(){

      const list=A.list(run.pack,"hand").filter(o=>o!==held());
      openModal("ARSENAL","持ち替え",equippedName()+"を装備中。"+(list.length?"持ち替えには通常の半分の時間がかかります。":"ほかに携帯中の武器がありません。"),list.map(o=>{
        const id=o.id,w=gear[id];
        return command(itemLabel(o),A.progress(o.uses)+" ／ 攻撃"+(A.power(o)>=0?"＋":"")+A.power(o)+" ／ "+waitLabel(w.actionLoad||1000)+"　"+(w.perk||""),async()=>{
          if(busy)return;
          closeModal();busy=true;A.equip(run,o);CTB.setRecovery(initiative,"player",500);
          note=equippedName()+"に持ち替えた。";render();await advanceInitiative();
        });
      }).concat(command("戻る","",closeModal)));
      decorateWeapons();

  }
  async function act(kind,technique="sword",k=2) {
    if(k!==2&&(!physicalSpell(kind)||!outputAllowed(kind,k)))return;
    if(busy||phase!=="battle") return;

    const row=kind==="terrain"&&enemy.parts&&fields[enemy.field]?.find(r=>r[0]===technique);
    if(kind==="terrain"&&(!row||!treeAllows(technique)||(technique!=="sword"&&run.mp<Environment.spells[technique][1])))return;
    const spell=magicBook.find(item=>item.id===(kind==="magic"?"fire":kind));
    if(spell&&(spellProblem(spell,k)||(spell.depth&&run.deepest<spell.depth&&!(kind==="inject"&&enemy?.hunt!=null)))) return;
    if(kind==="tonic"&&(inVoid()||!run.tonics||run.hp===hpMax())) return;
    if(kind==="shard"&&(!inVoid()||!run.shards||!needsRecovery())) return;
    if(kind==="flee"&&enemy.boss) return;
    if(kind==="cut"&&(!hasLR()||dragonLocked()||(inVoid()&&run.hp<=overdraw()))) return;
    busy=true;
    render();
    window.Blade?.play(kind==="sword"?technique:kind==="guard"?"guard":kind==="cut"?"split":"cast");
    const beforeHP=enemy.hp,wasOpen=enemy.opening;
    const fresh=spell&&!run.buffs?.[kind]&&!enemy[kind]&&!dp()[kind];
    const art=enemy.limit&&kind==="sword"?(technique==="special"?signature():arts[technique]):null;
    if(initiative){enemy.guarding=false;if(kind!=="flee")CTB.setRecovery(initiative,"player",Math.round(actionLoad(kind)*(art?.load||1)));}
    if(enemy.art==="root"){await rootTurn(kind);return;}
    if(kind==="flee"){
      if(enemy.practice){
        leaveBattle(`試射を終えた。的の耐久 ${enemy.hp} / ${enemy.max}。`);
        return;
      }
      if(enemy.allies){
        const {shield,mana}=enemy.allies;
        record().reserves[enemy.key]={shield,mana};
      }
      rememberMutant();
      if(!enemy.ctbTrial&&!enemy.bioTrial)D.retreat(enemy.direction);
      S.play("step");
      const persistent=enemy.mutated;
      leaveBattle(enemy.bioTrial?"生体戦を中断した。実験前の状態に戻った。":persistent?"一歩退いた。変異した敵は紫の印に残る。［罠を仕込む］で罠を使える。":"間合いを切り、一歩退いた。");
      if(persistent)saveGame(slot+".auto");
      return;
    }
    if(!enemy.practice&&!enemy.bioTrial) run.corruption=Math.min(corruptionMax(),run.corruption+corruptionCost(kind)+(kind==="echo"?8:kind==="mirror"?10:0));
    if(!enemy.practice&&!enemy.bioTrial&&!inVoid()&&run.corruption===100&&!dragonLocked()){
      D.distort();
      S.play("glitch");
      flash($("effect"),"cut");
      setNote("石壁の輪郭がほどけていく。");
      render();
      await wait(500);
      openModal("COLLAPSE","汚染が臨界に達した",
        "迷宮の像が途切れた。野営地で生命と魔力を回復し、汚染を浄化できる。",[
          command("野営地へ","",()=>{closeModal();camp("石門で目を覚ました。");},"primary")
        ]);
      return;
    }
    if(worn()?.abnormal&&!enemy.practice&&!enemy.bioTrial)run.hp=Math.min(hpMax(),run.hp+Math.ceil(hpMax()*.1));
    if(intervention(kind)){
      run.mp-=spell.mp;practice(kind);await castVisual("frozen",kind);
      if(kind==="analyze"){
        enemy.scanned=enemy.brittle=true;
        note="解析で弱点を発見。攻撃力 "+enemy.attack+" ／ "+BioMaster.axes.material.values[enemy.visualConfig?.material||"neutral"]+"。武器の威力が上がった。";
      }else if(["decrypt","coordLock","paramLock"].includes(kind)){
        note="敵の能力を封じた。";
      }else if(kind==="priority"){
        CTB.setRecovery(initiative,"player",150);note="次の行動を早めた。";
      }else if(kind==="overclock"){
        dp().haste=Math.max(dp().haste||0,6);note="しばらく動きが速くなった。";
      }else if(kind==="nullify"){
        enemy.suppressed=3;note="敵の連撃と再生を攻撃3回分封じた。";
      }else{
        enemy.split=false;if(inSide())record().copies=0;note="複製を消した。";
      }
      if(enemy.hunt!=null&&counters[enemy.hunt]===kind){
        enemy.countered=true;
        if(enemy.hunt===2||enemy.hunt===3)enemy.rapid=0;
        if(enemy.hunt===4)enemy.regen=false;
        if(enemy.hunt===5){enemy.attack=enemy.level+47;enemy.defenseBonus=16;}
        note+="　強敵の能力を封じた。";
      }
    }else if(row){await fieldAction(row);if(phase!=="battle"||battleFinished)return;}else if(kind==="replace"||kind==="inject"){
      await castVisual("frozen",kind);
      if(kind==="replace"){
        run.bugs++;enemy.glitch=false;
        note="エクストラクトで異常を抽出。異常片 "+run.bugs+" 個。刃が届くようになった。";
      }else{
        run.bugs--;
        mutate();
        note="インプラントで敵が変異した。"+describeMutant(enemy);
      }
      $("foeName").textContent=(enemy.glitch?"異常体・":"")+enemy.name.replace(/^異常体・/,"");
      D.distort();
    }else if(kind==="guard"){
      if(initiative)enemy.guarding=true;
      if(enemy.glitch&&!enemy.opening)pressure(2);
      const before=run.mp;
      if(!inVoid()) run.mp=Math.min(mpMax(),run.mp+2);
      note=inVoid()?"身構えた。":`身構えた。魔力＋${run.mp-before}。`;
    }else if(kind==="shard"){
      note=takeShard();
    }else if(kind==="tonic"){
      takeTonic();
      note="傷薬で傷を塞いだ。";
    }else if(enemy.bioTrial&&(kind==="magic"||["ice","thunder","echo","poison",...reactionSpells].includes(kind))){
      run.mp-=spell.mp;await castVisual(spell.color,spell.id);
      if(resolveCombatDeath())return;
      const id=({magic:"fire",echo:"fire",ice:"cool",thunder:"electric"})[kind]||kind;
      const p=["magic","ice","thunder","echo"].includes(kind)?{power:Math.max(1,21+(run.level-1)*2+(run.buffs?.might?6:0))}:{};
      const hits=kind==="echo"?3:1,results=[];
      for(let i=0;i<hits&&enemy.hp>0;i++)results.push(applyBioOperation(id,p,spell.id));
      note=results.join(" ／ ");
      flash($("foe"),"hit");
    }else if(spell&&physicalSpell(kind)){
      run.mp-=scaledCost(spell.mp,k);
      await castVisual(spell.color,kind);
      if(resolveCombatDeath())return;
      const shock=kind==="heat"&&enemy.chilled;
      const hit=reactionDamage(kind,k);
      enemy.hp=Math.max(0,enemy.hp-hit);
      if(kind==="cool")enemy.chilled=true;
      if(kind==="heat"){
        enemy.chilled=false;
        if(!developer&&enemy.burnable&&["鉄","鋼","銀"].includes(gear[run.weapon].mat))enemy.heatedBy=held().uid;
      }
      if(kind==="weather"||kind==="corrode")enemy.brittle=true;
      note=spellName(kind)+" −"+hit+" ／ "+(shock?"熱衝撃！":reactions[kind])+(kind==="heat"&&enemy.heatedBy?"　武器にも熱が移った。次の一撃は威力＋50%。":"");
      note+=breakPart(targetPart(),Math.ceil(2*outputs[k].scale));
      if(kind==="rot"&&pressure(Math.ceil(2*outputs[k].scale)))note+="　体勢を崩した！";
      flash($("foe"),"hit");
    }else if(spell&&kind!=="magic"){
      run.mp-=spell.mp;
      await castVisual(spell.color,spell.id);
      if(resolveCombatDeath())return;
      if(kind==="antidote"){dp().poison=0;note="キュアポイズンで解毒した。";}
      else if(kind==="resistPoison"){dp().resistPoison=Math.ceil(8*growth(kind));note="ポイズンガードをかけた。";}
      else if(kind==="haste"){dp().haste=Math.max(dp().haste||0,Math.ceil(3*growth(kind)));note="ヘイストで加速した。速度×1.5。";}
      else if(kind==="slow"){enemy.slow=Math.max(enemy.slow||0,Math.ceil(3*growth(kind)));note="スロウで敵を減速した。速度×0.5。";}
      else if(kind==="poison"){
        const p=BioMaster.profile(enemy.visualConfig?.material||"neutral"),r=p.poisonResistance;
        if(typeof r!=="number"||p.physicality===0||r>=5)note="ポイズンは作用しない。";
        else{enemy.poison=Math.max(enemy.poison||0,Math.ceil(4*(5-r)/2.5*growth(kind)));note=`ポイズンで毒を付与：${enemy.poison}周期。`;}
      }else if(kind==="heal"){
        const healed=Math.min(Math.round(30*growth("heal")),hpMax()-run.hp);
        run.hp+=healed;
        note=`ヒール　生命＋${healed}。`;
      }else if(["might","barrier","mirror"].includes(kind)){
        setCombatBuff(kind,kind==="mirror"?2:3);
        note=`${spellName(spell.id)}をまとった。`;
      }else if(kind==="weaken"){
        enemy.weaken=Math.ceil((initiative?30:3)*growth(kind));if(initiative)enemy.weakenUntil=initiative.time+enemy.weaken;
        note="パワーダウンで敵の力が鈍った。";
      }else{
        const count=kind==="echo"?3:1;
        let total=0,hits=0;
        for(let i=0;i<count&&enemy.hp>0;i++){
          if(i>0){
            await window.MagicVFX.finish();
            await castVisual("frozen","echo");
          }
          if(resolveCombatDeath())return;
          const damage=attackPower(kind);
          enemy.hp=Math.max(0,enemy.hp-damage);
          total+=damage;
          hits++;
          flash($("foe"),"hit");
          note=`${spellName(spell.id)}　${hits}発目 −${damage}`;
          render();
          await wait(220);
        }
        if(kind==="thunder"&&total>0)enemy.shocked=true;
        if(kind==="ice"&&total>0) enemy.chill=2;
        if(enemy.practice) run.practiceTarget.durability=enemy.hp;
        note=`${spellName(spell.id)}　${hits}発命中。 −${total}`;
      }
    }else{
      if(kind==="magic") run.mp-=spellCost;
      const exposed=enemy.art==="golem"&&enemy.turn%3===2;
      const damage=Math.ceil((kind==="magic"?attackPower("fire"):damageFor(kind))*(art?.ratio||1));
      S.play(kind==="cut"?"glitch":kind);
      if(kind==="magic") await castVisual("fire");
      if(kind==="sword"){
        note="刃を振り抜く。";
        render();
        await wait(85);
        S.play("impact");
      }
      if(resolveCombatDeath())return;
      if(enemy.bioTrial&&kind==="sword")note=applyBioOperation("sword",{swordDamage:damage});else enemy.hp=Math.max(0,enemy.hp-damage);
      if(enemy.practice) run.practiceTarget.durability=enemy.hp;
      if(kind==="cut"){
        if(inVoid()) run.hp-=overdraw();
        D.distort();
        flash($("effect"),"cut");
      }
      flash($("foe"),"hit");
      if(!(enemy.bioTrial&&kind==="sword"))note=kind==="cut"?`敵の一手が消えた。　−${damage}`:exposed?`開いた石殻に一撃が通る。　−${damage}`
        :`${kind==="magic"?"ファイアアロー":gear[run.weapon].name}が命中した。　−${damage}`;
    }
    if(enemy.hunt!=null&&enemy.hp<beforeHP){
      if(!enemy.countered&&enemy.hunt===1&&Math.random()<.8){enemy.hp=beforeHP;note="敵が移動し、攻撃が外れた。";}
      else{
        const scale=!enemy.countered&&enemy.hunt===0?.04:A.legendary(run.weapon)?1:.4;
        if(scale<1){enemy.hp=beforeHP-Math.ceil((beforeHP-enemy.hp)*scale);note="敵が攻撃を軽減した。 −"+(beforeHP-enemy.hp);}
      }
    }
    if(art&&enemy.hp<beforeHP){
      note+=breakPart(targetPart(),technique==="special"?2:1);
      if(technique==="special")note+=specialEffect();
      enemy.brittle=false;
      if(["frostaxe","trident","hammer"].includes(family()))enemy.chilled=false;
      if(enemy.heatedBy===held()?.uid)delete enemy.heatedBy;
      if(!developer&&gear[run.weapon].grade===4&&gear[run.weapon].mat==="黒曜石"&&enemy.opening){
        enemy.veil=true;note+="　次に受けるダメージが半分になる。";
      }
      if(family()==="sickle"&&technique==="sword"){
        const heal=Math.min(5,hpMax()-run.hp);run.hp+=heal;note+="　吸収＋"+heal;
      }
      enemy.opening=false;
      flash($("effect"),technique==="split"?"cleave":"slice");
      note=art.name+"　"+note;
      if(pressure(technique==="sword"&&family()==="lance"?2:art.pressure))note+="　体勢を崩した！";
    }
    if(!developer&&!enemy.practice){
      if((kind==="sword"||kind==="cut")&&enemy.hp<beforeHP&&held()?.id===run.weapon){
        const o=held(),hit=beforeHP-enemy.hp;o.uses++;
        if(o.abnormal){run.hp=Math.min(hpMax(),run.hp+Math.ceil(hit/2));note+="　生命を吸収した。";}
        const ratio=o.mark===2?.25:o.mark===1&&wasOpen?.5:o.mark===5&&heavyTurn()?.4:0;
        if(ratio){const extra=Math.ceil(hit*ratio);enemy.hp=Math.max(0,enemy.hp-extra);note+="　追撃で"+extra+"ダメージ。";}
      }
      if(row)practice(technique);
      else if(spell&&(enemy.hp<beforeHP||kind==="heal"||kind==="antidote"||
        (fresh&&(run.buffs?.[kind]||enemy[kind]||dp()[kind]))))practice(spell.id);
    }
    render();
    const willCounter=!enemy.practice&&enemy.hp>0&&!dragonVenting()&&(kind==="sword"||kind==="magic");
    await wait(willCounter?390:220);
    await window.MagicVFX.finish();
    if(enemy.practice){
      tickBattleConditions();
      run.practiceTarget.durability=enemy.hp;
      if(run.hp<=0){resolveCombatDeath();return;}
      if(enemy.hp===0){
        leaveBattle(`${note+"　"}ターン ${enemy.turn+1} で的が壊れた。調べると立て直せる。`);
        return;
      }
      note+="　的は反撃しない。";
      endTurn();
      return;
    }
    if(enemy.hp===0&&run.hp>0&&(kind==="magic"||kind==="echo")&&enemy.burnable){
      flash($("effect"),"fire");$("foe").classList.add("ash");setNote(`${enemy.name}が灰になって崩れていく。`);await wait(300);
    }
    if(enemy.limit&&!enemy.split&&enemy.hp<=0&&run.hp>0&&!(enemy.art==="keeper"&&run.hp>Math.floor(hpMax()/2))){
      $("foe").classList.add("vanish");window.Stage?.play("death",enemy.portrait);S.play("shatter");await wait(570);
    }
    if(resolveCombatDeath(kind))return;
    if(kind==="cut")enemy.skip=true;
    await advanceInitiative();
  }
  function resolveCombatDeath(kind=""){
    if(phase!=="battle"||!enemy)return true;
    if(battleFinished)return true;
    if(run.hp<=0){
      if(enemy.bioTrial){leaveBattle("生体戦で敗北。実験前の状態に戻った。");return true;}
      rememberMutant();
      battleFinished=true;busy=true;render();
      if(inVoid())voidDefeat();
      else openModal("FALLEN","力尽きた","生命が尽きた。地図と装備を引き継いで探索を再開できる。",[
        command("野営地へ","",()=>{closeModal();camp("野営地で生命と魔力を回復した。");},"primary"),command("タイトルへ","",title)]);
      return true;
    }
    if(enemy.hp>0&&!(enemy.bioTrial&&BioLab.stopped(enemy.bioBody)))return false;
    if(enemy.split){
      enemy.split=false;enemy.hp=Math.ceil(enemy.max/3);
      note="倒れた敵から小さな個体が分かれた。生命は元の3分の1。";$("foe").classList.remove("vanish","ash");render();return false;
    }
    if(enemy.art==="keeper"&&run.hp>Math.floor(hpMax()/2)){
      enemy.hp=enemy.max;note+="　門衛ラザルが再構成された。";D.distort();S.play("glitch");return false;
    }
    if(enemy.practice)return false;
    const burned=(kind==="magic"||kind==="echo")&&enemy.burnable;
    if(!$("modal").hidden)closeModal();
    if(burned){flash($("effect"),"fire");$("foe").classList.add("ash");}
    win(burned);return true;
  }
  async function enemyAction(){
    if(resolveCombatDeath())return;
    const actionNote=note,trialAction=(enemy.bioTrial||enemy.properties)?plan():null,heavy=trialAction?trialAction.kind==="heavy":heavyTurn(),guard=enemy.guarding;
    const magical=trialAction?.kind==="magic";
    if(trialAction){CTB.setRecovery(initiative,"enemy",trialAction.load);enemy.mp-=trialAction.cost;}
    if(trialAction?.kind==="brace"){
      enemy.balance=enemy.limit;enemy.braced=true;
      note=actionNote+"　"+enemy.name+"は攻撃を見送り、体勢を戻した。";render();await wait(260);return;
    }
    if(enemy.limit)window.Stage?.play("attack",enemy.portrait,magical);
    note=enemy.name+(magical?"が魔法を放つ。":heavy?"が強打を繰り出す。":"が踏み込む。");
    S.play(magical?"magic":"enemyStep");flash($("foe"),heavy?"heavy-lunge":"lunge");render();
    await wait(heavy?275:115);
    if(resolveCombatDeath())return;
    const raw=trialAction?BioCombat.damage(trialAction.power,armor()):Math.max(1,(heavy?enemy.heavy:enemy.attack)-armor());
    let damage=guard?Math.ceil(raw/4):raw;
    if(!developer&&magical&&enemy.visualConfig?.energy==="electric"&&gear[run.weapon].mat==="木")damage=Math.ceil(damage*.65);
    if(enemy.parts&&!enemy.parts[0].hp)damage=Math.ceil(damage*.7);
    if(enemy.veil){damage=Math.ceil(damage*.5);enemy.veil=false;}
    if(enemy.weaken)damage=Math.ceil(damage*.75);
    if(enemy.chill)damage=Math.ceil(damage*.7);
    if(run.buffs.barrier)damage=Math.ceil(damage*.5);
    if(run.buffs.mirror){damage=Math.ceil(damage*.5);enemy.hp=Math.max(0,enemy.hp-damage);}
    let trialEffect="";
    if(enemy.allies?.cover&&damage>0){
      const a=enemy.allies,absorbed=Math.min(a.shield,damage);
      a.shield-=absorbed;a.cover=false;damage-=absorbed;
      trialEffect=" ／ イオが"+absorbed+"肩代わり";
    }
    if(enemy.rapid&&!enemy.suppressed){
      damage*=enemy.rapid;
      trialEffect+=" ／ "+enemy.rapid+"連撃";
    }
    if(enemy.hp>0&&enemy.regen&&!enemy.pinned&&!enemy.suppressed){
      const heal=Math.min(enemy.max-enemy.hp,Math.ceil(enemy.max*.1));
      enemy.hp+=heal;
      if(enemy.hunt===4&&!enemy.countered)for(const part of enemy.parts)part.hp=Math.max(part.hp,Math.min(4,part.hp+1));
      if(heal)trialEffect+="　敵の生命が"+heal+"回復した。";
    }
    if(enemy.suppressed)enemy.suppressed--;
    if(enemy.decay){
      const loss=Math.min(enemy.hp,Math.ceil(enemy.max*.15));
      enemy.hp-=loss;trialEffect+="　敵も"+loss+"ダメージを受けた。";
    }
    if(worn()&&!enemy.bioTrial){
      const {mat,mark,id}=worn(),fire=enemy.field==="lava"||enemy.art==="dragon";
      let scale=1;
      if(mat==="革"&&id!=="coat"&&!heavy&&!magical)scale=1.1;
      if(mat==="骨")scale=fire?1.25:heavy?.8:1;
      if(mat==="鉄"&&enemy.field==="water"&&enemy.visualConfig?.energy==="electric")scale=1.5;
      if(mat==="銀"&&enemy.visualConfig?.material==="information")scale=.7;
      if(mat==="水晶")scale=magical?.65:heavy?1.2:1;
      if(mat==="黒曜石")scale=fire?.55:heavy?1.2:1;
      damage=Math.ceil(damage*scale*(mark===0&&heavy?.75:1));
      if(mark===1&&Math.random()<.15||mark===2&&!enemy.shieldUsed&&damage>0){damage=0;enemy.shieldUsed=true;trialEffect+="　攻撃をかわした。";}
      if(mark===4&&damage>=run.hp&&!enemy.survived){damage=run.hp-1;enemy.survived=true;trialEffect+="　防具の力で耐えた。";}
    }
    const lost=Math.min(run.hp,damage);
    run.hp=Math.max(0,run.hp-damage);
    if(enemy.ctbTrial&&enemy.trialParalysis&&!enemy.trialParalysisUsed){
      enemy.trialParalysisUsed=true;
      if(!dp().resistElectric){dp().paralysis=Math.max(dp().paralysis||0,2);trialEffect=" ／ 麻痺（2周期）";}
    }
    S.play(guard?"parry":"impact");flash($("effect"),guard?"parry":"damage");
    const broken=guard&&heavy&&enemy.limit&&pressure(2);
    const attack=magical?"魔法":heavy?"強打":"攻撃";
    const result=guard
      ?enemy.name+"の"+attack+(broken?"を防いで敵の体勢を崩した。":"を防いだ。")+`あなたは${lost}ダメージを受けた。`
      :`${enemy.name}の${attack}で、あなたの生命が${lost}減った。`;
    note=actionNote+"　"+result+(magical?`（敵MP−${trialAction.cost}）`:"")+trialEffect;
    render();await wait(205);
  }
  function endTurn() {
    enemy.turn++;
    for(const key of Object.keys(run.buffs)) run.buffs[key]=Math.max(0,run.buffs[key]-1);
    enemy.weaken=Math.max(0,(enemy.weaken||0)-1);
    busy=false;
    render();
  }
  function win(burned=false) {
    const defeated=enemy;
    if(defeated.bioTrial){leaveBattle("生体戦で勝利。"+(defeated.hp>0?"動力停止。":"")+"実験前の状態に戻った。");return;}
    if(defeated.ctbTrial){leaveBattle("CTB試験体を倒した。試験終了。");return;}
    if(defeated.hunt!=null){
      const i=defeated.hunt,a=run.pack;
      record().hunted=true;delete record().sites.trial;
      a.trophies|=1<<i;
      a.cores[i]++;
      if(defeated.mutated)a.rareCores[i]++;
      a.gold+=1000;
      const extra=reward(defeated.mutated?4:3);
      leaveBattle(bossNames[i]+"を倒した。"+coreName(i)+"を"+(defeated.mutated?2:1)+"個と1000 Gを入手。"+extra);
      D.refresh();saveGame(slot+".auto");return;
    }
    if(inSide()&&record().copies>0){
      record().copies--;delete record().sites[defeated.key];
      D.retreat(defeated.direction);
      leaveBattle("複製を倒した。残り"+(record().copies+1)+"体。再び進むと戦闘になる。");return;
    }
    if(defeated.art==="dragon"){
      run.ending=defeated.unbound?(dragonLocked()?"rift":"sealed"):"first";
      if(!defeated.unbound)A.recover(run,"rift");
    }
    record().defeated.add(defeated.key);
    if(defeated.boss){
      for(const o of run.pack.plates)if(o.place==="lost"){o.place="bag";o.locked=true;run.loot.add(o.id);}
      for(const o of [...run.pack.lost])if(o.id!=="rift")A.recover(run,o.id);
    }
    if(defeated.mutated)delete record().sites[defeated.key];
    run.xp+=defeated.xp;
    let leveled=false;
    while(run.xp>=xpGoal()){
      run.xp-=xpGoal();
      run.level++;
      if(!inVoid()){
        run.hp=Math.min(hpMax(),run.hp+14);
        run.mp=Math.min(mpMax(),run.mp+4);
      }
      leveled=true;
    }
    S.play("reward");
    let salvage="";
    if(!developer)for(const part of defeated.parts||[]){
      if(part.hp)continue;
      const mat=({metal:"鉄",rock:"石",plant:"木",flesh:"骨",bone:"骨",water:"水晶",gas:"琥珀",information:"黒曜石"})[part.type]||"鋼";
      const stock=run.pack.stock;stock[mat]=(stock[mat]||0)+1;salvage+="　"+mat+"を1個回収。";
    }
    const defeat=burned?`${defeated.name}は灰になった。`:`${defeated.name}を倒した。`;
    let result=defeat+(defeated.boss?"奥の石扉の錠が外れた。":`経験＋${defeated.xp}。`);
    if(defeated.mutated){run.shards+=2;result+=" 変異からグリッチ片を2つ回収。";}
    if(defeated.carriesTonic){
      if(burned) result+=" 持っていた傷薬も焼け落ちた。";
      else{
        run.tonics++;
        result+=" 傷薬を1つ拾った。";
      }
    }
    if(!developer){
      const gold=defeated.boss?60:8;
      run.pack.gold+=gold;result+="　"+gold+" Gを入手。";
      const broken=defeated.parts?.some(p=>!p.hp);
      if(defeated.boss){
        const id=["hammer","pick","seamblade","trident","frostaxe","sickle"][chapter()];
        (record().left??=[]).push(id);
        result+="　"+gear[id].name+"を発見。"+reward(defeated.level>=35?3:2);
      }else if(defeated.mutated){
        const mat=["骨","鋼","銀","水晶","黒曜石"][defeated.tier];
        const stock=run.pack.stock;
        stock[mat]=(stock[mat]||0)+1;
        result+="　"+mat+"を1個回収。";
        if(defeated.tier>=2)result+=reward(defeated.tier);
      }else if(Math.random()<(broken?.55:defeated.art==="golem"?.45:.22)){
        result+=reward(broken||defeated.art==="golem"?1:0);
      }
      if(defeated.boss&&[4,9,14].includes(run.floor))result+="　研究のやり直し券を入手。";
    }
    leaveBattle(result+salvage+(leveled?` Lv.${run.level}に上がった。`:""));
    if(defeated.mutated)saveGame(slot+".auto");
  }
  function leaveBattle(message) {
    if(initiative)run.conditionCarry=CTB.carry(initiative);
    if(enemy.bioTrial&&enemy.trialPlayer){
      const result={time:Math.round((initiative?.time||0)*10)/10,hp:run.hp,mp:run.mp,enemyHp:enemy.hp,enemyMp:enemy.mp,enemyEnergy:enemy.bioBody.energy,outcome:run.hp<=0?"敗北":BioLab.stopped(enemy.bioBody)||enemy.hp<=0?"勝利":"中断"};
      const unit=record().bio[enemy.bioKey];
      if(unit){if(enemy.bioControl)unit.controlCombat=result;else unit.subjectCombat=result;}
      message+=` ／ ${result.outcome} ${result.time}刻・HP ${result.hp}・MP ${result.mp}`;
      const t=enemy.trialPlayer;run.hp=t.hp;run.mp=t.mp;run.environmentBody={...t.body};run.conditionCarry=t.carry;run.tonics=t.tonics;run.shards=t.shards;run.corruption=t.corruption;
    }
    if(enemy.ctbTrial){run.environmentBody.poison=0;if(enemy.trialParalysisUsed)run.environmentBody.paralysis=0;run.conditionCarry=0;}
    phase=enemy.practice?"camp":"explore";
    enemy=null;initiative=null;activeActor=null;battleFinished=false;
    run.buffs={};
    busy=false;
    $("foe").hidden=true;
    note=message;
    render();
  }
  function finish() {
    busy=true;
    S.play("reward");
    if(run.floor===4){
      openModal("CHAPTER I COMPLETE","石門の迷宮 踏破",
        "石扉の向こうには、さらに深くへ続く石段がある。ひと息ついてから、階段を降りよう。",[
          command("第2章へ進む","生命と魔力を回復して B6Fへ",()=>{
            run.hp=hpMax();
            run.mp=mpMax();
            closeModal();
            enter(5,"石段を降りた。湿った空気と、水の滴る音がする。");
          },"primary"),
          command("野営地へ戻る","準備を整える",()=>{closeModal();camp("石門の野営地に戻った。");})
        ]);
      return;
    }
    if(run.floor===9){
      openModal("CHAPTER II COMPLETE","巡礼者の回廊 踏破",
        "ゴーレムの足元の石札に、一本だけ線が増えている。刻印の下で、石段が口を開けた。",[
          command("第3章へ進む","生命と魔力を回復して B11Fへ",()=>{
            run.hp=hpMax();
            run.mp=mpMax();
            closeModal();
            enter(10,"十一階へ降りた。さっきまでと同じ形の回廊が続いている。");
          },"primary"),
          command("野営地へ戻る","準備を整える",()=>{closeModal();camp("石門の野営地に戻った。");})
        ]);
      return;
    }
    if(run.floor===14){
      openModal("CHAPTER III COMPLETE","継ぎ目の迷宮 踏破",
        "鎧が崩れた先で、石壁の断面に青い格子が走る。奥へ続く石段には、もう石の継ぎ目がない。",[
          command("第4章へ進む","生命と魔力を回復して B16Fへ",()=>{
            run.hp=hpMax();
            run.mp=mpMax();
            closeModal();
            enter(15,"壁が一枚ずつ薄くなり、奥の格子が透けている。");
          },"primary"),
          command("野営地へ戻る","準備を整える",()=>{closeModal();camp("石門の野営地に戻った。");})
        ]);
      return;
    }
    if(run.floor===24){
      openModal("CHAPTER V COMPLETE","崩壊圏 踏破",
        "門は開いたのではない。閉じるものが消えた。その向こうで、かすかに「ROOT」の文字が点っている。",[
          command("第6章へ進む","B26F ／ 生命と魔力を引き継ぐ",()=>{closeModal();enter(25,"門を越えると、見覚えのある通路から石だけが消えていた。");},"primary"),
          command("探索を続ける","25階の入口へ",()=>{closeModal();enter(24,"門の残像が消えた。");}),
          command("タイトルへ","",title)
        ]);
      return;
    }
    if(run.floor===29){
      if(!run.choice){
        const choose=c=>{run.choice=c;finish();};
        openModal("B30F ／ LAST SIGNAL","レンの名を呼ぶ","アリス「修復すれば二人は帰る。代わりに、あなたがこの門を守るの」\nレン「壊してくれ。君が帰れるなら、僕はここに残る」",[
          command("門を修復する","二人を地上へ",()=>choose("repair")),
          ...(run.memories.length===6?[command("三人で門を支える","六つの記録を重ねる",()=>choose("together"))]:[]),
          command("門を壊す","ミナと地上へ",()=>choose("break"))
        ]);return;
      }
      openModal("REBOOT COMPLETE",run.choice==="together"?"三人で地上へ":run.choice==="repair"?"最後の門守":"三人目の足音",
        run.choice==="together"?"三人で手形に触れた。重かった門が、息を合わせるたびに持ち上がる。雪の上でミナが振り返った。僕の隣でレンが笑っていた。誰も、置いてこなかった。":run.choice==="repair"?"地上からミナとレンの笑い声が降ってくる。アリスが椅子をひとつ空けた。僕は松明に火を入れる。いつか二人が、今度は僕を迎えに来る。":"石門が崩れる。僕とミナの足跡は二列。けれど、雪を踏む音は三人分だ。手帳の空白に、僕はレンの名を書いた。",[
          command("石門へ戻る","装備とレベルを引き継ぐ",()=>{
            closeModal();
            researchLeft();
            run.cycle++;delete run.legacyCycle;run.side=null;run.rooms={};run.anchor=null;
            run.deepest=0;run.pack.spent=0;
            run.campMap.clear();

            run.practiceTarget.durability=targetDurability;
            run.ending=null;
            run.choice=null;run.bugs=0;run.shards=0;run.environmentBody={};run.progress=floors.map(f=>({bio:buildBio(f),environment:Object.fromEntries(Object.entries(f.obstacles||{}).map(([k,o])=>[k,newObstacle(o.id)])),map:new Set(),defeated:new Set(),opened:new Set(),burned:new Set(),rested:new Set(),seen:new Set()}));
            camp(run.cycle+"周目。門の向こうで見た文字が読める。魔法研究で「解析」を覚え、B3F東の光を調べよう。");saveGame(slot+".auto");
          },"primary"),
          command("タイトルへ","",title)
        ]);
      return;
    }
    const rift=run.ending==="rift";
    if(!rift)record().defeated.delete(bosses[19]);
    openModal(rift?"B21F ／ UNINDEXED":"CHAPTER IV COMPLETE",rift?"存在しない階段":"竜の実行領域 踏破",
      rift?"竜が消えたあとも、青い格子だけが残った。扉の向こうから風が吹いてくる。\nこの先は階段で引き返せません。"
        :run.ending==="first"?"竜の胸から欠刻の剣が抜け落ちた。剣を拾うと、迷宮全体が震えた。奥に道はない。いったん野営地へ戻ろう。"
        :"青い格子は順に消え、竜のいた場所に石壁が戻った。石門から戻れば再戦できる。欠刻の剣を装備し、汚染100で竜を倒そう。",[
        ...(rift?[command("存在しない階段を降りる","B21F ／ 生命・魔力を引き継ぐ",()=>{
          run.corruption=100;
          closeModal();
          enter(20,"階段を降りた瞬間、石門の方角が分からなくなった。");
        },"primary"),command("引き返す","B20Fに残る",()=>{closeModal();busy=false;render();})]:[]),
        command("野営地へ戻る","探索を続ける",()=>{closeModal();camp("石門の野営地に戻った。");},rift?"":"primary"),
        command("タイトルへ","",title)
      ]);
  }
  function developerPanel() {
    if(!developer||busy||enemy?.bioTrial||!$("modal").hidden) return;
    const fields=document.createElement("div");
    fields.className="dev-fields";
    function field(label,input,wide=false) {
      const wrapper=document.createElement("label");
      wrapper.textContent=label;
      if(wide) wrapper.className="wide";
      wrapper.append(input);
      fields.append(wrapper);
      return input;
    }
    function number(label,value,min,max) {
      const input=document.createElement("input");
      input.type="number";
      input.min=min;
      input.max=max;
      input.step="1";
      input.value=value??"";
      return field(label,input);
    }
    function select(label,items,value) {
      const input=document.createElement("select");
      for(const [key,name] of items){
        const option=document.createElement("option");
        option.value=key;
        option.textContent=name;
        input.append(option);
      }
      input.value=value;
      return field(label,input,true);
    }
    const destination=select("移動先",floors.map((item,i)=>[i,`B${i+1}F ／ ${item.name}`]),run.floor);
    const level=number("レベル",run.level,1,99);
    const hp=number("生命（空欄で全回復）",run.hp,1,854);
    const mp=number("魔力（空欄で全回復）",run.mp,0,212);
    const risk=number("汚染 %",run.corruption,0,999);
    const attack=number("攻撃力（空欄で装備依存）",run.attackOverride,1,999);
    const defense=number("防御力（空欄で装備依存）",run.defenseOverride,0,999);
    const speed=number("主人公速度",run.speedOverride,25,200);
    const enemySpeed=number("敵速度",run.enemySpeedOverride,25,200);
    const trialPoison=number("試験：主人公の毒（10刻単位）",run.trialPoison,0,30);
    const trialEnemyPoison=number("試験：敵の毒（10刻単位）",run.trialEnemyPoison,0,30);
    const trialParalysis=select("試験：敵の初撃",[["none","通常"],["paralysis","麻痺（2周期）"]],run.trialParalysis?"paralysis":"none");

    const tonics=number("傷薬",run.tonics,0,99);
    const shards=number("グリッチ片",run.shards,0,99);
    const entries=Object.entries(gear);
    const weapon=select("武器",entries.filter(([,item])=>item.type==="weapon").map(([id,item])=>[id,item.name+" ／ "+waitLabel(item.actionLoad??CTB.WORK)]),run.weapon);
    const protection=select("防具",entries.filter(([,item])=>item.type==="armor").map(([id,item])=>[id,item.name]),run.armor);
    function read(input,fallback) {
      if(input.value==="") return fallback;
      return Math.max(Number(input.min),Math.min(Number(input.max),Math.trunc(Number(input.value))));
    }
    function apply(index=run.floor) {
      const nextLevel=read(level,run.level);
      if(nextLevel!==run.level) run.xp=0;
      run.level=nextLevel;
      run.hp=Math.min(hpMax(),read(hp,hpMax()));
      run.mp=Math.min(mpMax(),read(mp,mpMax()));
      run.corruption=Math.min(index>=20?999:100,read(risk,run.corruption));
      run.attackOverride=read(attack,null);
      run.defenseOverride=read(defense,null);
      run.speedOverride=read(speed,100);run.enemySpeedOverride=read(enemySpeed,100);
      run.trialPoison=read(trialPoison,0);run.trialEnemyPoison=read(trialEnemyPoison,0);run.trialParalysis=trialParalysis.value==="paralysis";

      run.tonics=read(tonics,run.tonics);
      run.shards=read(shards,run.shards);
      run.weapon=weapon.value;
      run.armor=protection.value;
      run.loot.add(run.weapon);
      run.loot.add(run.armor);
    }
    function jump(toBoss) {
      const index=Number(destination.value);
      if(toBoss&&!bosses[index]){
        $("dialogText").textContent="ボス戦へ入るには、B5F・B10F・B15F・B20F・B25F・B30Fのいずれかを選んでください。";
        return;
      }
      apply(index);
      closeModal();
      if(!toBoss){
        enter(index,`開発者モードでB${index+1}Fの入口へ移動した。`);
        return;
      }
      const key=bosses[index];
      const [x,y]=key.split(",").map(Number);
      run.progress[index].defeated.delete(key);
      if(index===19) run.ending=null;
      enter(index,"開発者モードでボス戦を開始する。",{x,y,dir:0});
      beginBattle(floor().enemies[key],1);
    }
    openModal("DEVELOPER MODE","開発者モード",
      "検証用のプレイです。レベル変更後、入力した生命・魔力は新しい上限まで反映します。",[
        command("適用して階層移動","",()=>jump(false),"primary"),
        command("適用してボス戦を開始","",()=>jump(true)),
        command("CTB試験戦","武器負荷・速度・状態異常の比較（報酬なし）",()=>{apply(0);closeModal();enter(0,"CTB試験を開始。");beginBattle("ctbTrial",0);}),
        command("その場で適用","",()=>{
          apply();
          closeModal();
          setNote("検証用のステータスを反映した。");
          render();
        }),
        command("閉じる","",closeModal),
        command("タイトルへ","開発者モードを終了",title)
      ]);
    $("dialogFields").append(fields);
    destination.focus({preventScroll:true});
  }
  function title() {
    if(enemy?.mutated&&battleFinished&&run.hp<=0){
      if(inVoid()){run.hp=Math.floor(hpMax()/2);run.mp=8;enter(run.floor,"");}
      else camp("野営地で目を覚ました。");
    }
    clock.reset();$("worldTime").textContent="経過 "+WorldClock.format(0);
    developer=false;
    closeModal();
    newRun();
    $("opening").hidden=false;S.score?.("","");
    $("scene").inert=true;$("route").inert=true;$("scene").setAttribute("aria-hidden","true");
    $("system").inert=true;$("gear").inert=true;
    $("commands").inert=true;
    $("sound").inert=true;
    $("dev").inert=true;
    $("skillTree").inert=true;
    $("start").focus({preventScroll:true});
  }
  function start(first,dev=false) {
    developer=dev;trialStart=!!first;
    floors.splice(0,floors.length,...(dev?originals:world));
    S.wake();
    $("opening").hidden=true;
    $("scene").inert=false;$("route").inert=false;$("scene").setAttribute("aria-hidden","false");
    $("system").inert=false;$("gear").inert=false;
    $("commands").inert=false;
    $("sound").inert=false;
    $("dev").inert=false;
    $("skillTree").inert=false;
    newRun(first);
    if(!first&&!dev) camp("施設をタップ、または矢印で選んで決定。");
    clock.reset();$("worldTime").textContent="経過 "+WorldClock.format(0);if(!document.hidden)clock.resume();
  }
  // Absolute world ticks, not action turns. All registered obstacles share
  // the same clock. Combatant conditions only advance on the logical CTB clock.
  function worldTick(){
    if(!run||!$("opening").hidden)return;
    $("worldTime").textContent="経過 "+WorldClock.format(clock.seconds);
    const explore=phase==="explore"||phase==="loft", local=explore&&run.hp>0;
    const watch=watchedEnvironment&&explore&&watchedEnvironment.floor===run.floor&&record().environment[watchedEnvironment.key]===watchedEnvironment.subject?watchedEnvironment:null;
    const before=watch?Environment.describe(watch.subject):"";
    const dead=local?environmentEvent(D.key(),true,"",false,true):false;
    for(const floorRecord of run.progress){
      for(const s of Object.values(floorRecord.environment))Environment.tick(s);
      for(const unit of Object.values(floorRecord.bio)){BioLab.tick(unit.subject);BioLab.tick(unit.control);}
    }
    if(bioMenuView&&!$("modal").hidden)updateBioMenu();
    if(watch&&watch===watchedEnvironment&&!dead&&before!==Environment.describe(watch.subject))setNote(watch.label+"："+Environment.describe(watch.subject));
    if(menuEnvironment&&menuEnvironment.floor===run.floor&&!$("modal").hidden){
      const target=record().environment[menuEnvironment.key];
      if(target===menuEnvironment.subject)$("dialogText").textContent=`魔力 ${run.mp} / ${mpMax()} ／ ${target.id} ${Environment.names[target.id]}
${Environment.describe(target)}`;
    }
    if(explore){if($("modal").hidden||menuEnvironment)D.refresh();renderWorldStatus();}
  }
  function tickBattleConditions(){
    if(phase!=="battle"||!enemy||battleFinished)return;
    const p=dp(),r=Environment.hazard(null,p,false,false,Math.random,true);
    run.hp=Math.max(0,run.hp-r.damage);
    tickBodyTimers(p);
    let damage=0;
    if(enemy.bioBody){
      const b=enemy.bioBody;b.hp=enemy.hp;const before=b.hp;
      BioLab.tick(b);syncBioBody();damage=before-enemy.hp;
      for(const k of ["haste","slow"])if(enemy[k]>0)enemy[k]--;
    }else{
      damage=enemy.hp>0?CTB.poisonTick(enemy):0;
      if(damage)enemy.hp=Math.max(0,enemy.hp-damage);
      tickEnemySpeedTimers(enemy);
    }
    if(r.notes.length||damage){
      setNote([note,...r.notes,...(damage?[`敵の${enemy.bioBody?"物性継続反応":"毒"} −${damage}`]:[])].filter(Boolean).join(" ／ "));
    }
  }
  function tickEnemySpeedTimers(e){for(const k of ["chill","haste","slow","electric"])if(e[k]>0)e[k]--;}
  function tickBodyTimers(p){
    for(const k of ["poison","burn","resistPoison","resistHeat","resistCold","resistElectric","night","sticky","paralysis","haste","slow",...Digital.buffs,"link"])if(p[k]>0)p[k]--;
  }
  function environmentEvent(key,contact,extra="",entering=false,periodic=false){
    if(phase!=="explore"&&phase!=="loft")return false;
    if(!run.hp)return true;
    if(Digital.stopped(digitalHere(),dp())){
      if(!periodic){setNote("時間停止中。状態更新停止。");render();}
      return true;
    }
    const p=run.environmentBody, env=phase==="loft"?{}:record().environment, here=env[key];
    const result=Environment.hazard(here,p,contact,entering,Math.random,periodic);
    if(result.corruption)run.corruption=Math.min(corruptionMax(),run.corruption+result.corruption);
    if(result.rewind&&digitalSnapshot){const snap=digitalSnapshot;D.relocate(snap.key);run.hp=snap.hp;run.mp=snap.mp;run.environmentBody={...snap.body};for(const [k,v] of Object.entries(snap.environment))Object.assign(env[k],v);digitalSnapshot=null;watchedEnvironment=null;setNote("座標・身体・魔法・環境を巻き戻した");D.refresh();render();return true;}
    if(periodic){
      const [x,y]=D.key().split(",").map(Number);
      for(const [k,s] of Object.entries(env)){const [a,b]=k.split(",").map(Number);if(Math.abs(x-a)+Math.abs(y-b)>1)continue;
        if(["lava","flame"].includes(s.kind)&&!p.resistHeat){result.damage+=3;result.notes.push("高温 −3");}
        if(s.kind==="icewall"&&!p.resistCold){result.damage+=2;result.notes.push("低温 −2");}
      }
      tickBodyTimers(p);
    }
    run.mp=Math.max(0,run.mp-result.mp);
    run.hp=result.fatal?0:Math.max(0,run.hp-result.damage);
    if(periodic&&result.notes.length&&watchedEnvironment){
      const watch=watchedEnvironment;
      extra=watch.label+"："+Environment.describe(watch.subject);
    }
    if(extra||result.notes.length)setNote([extra,...result.notes].filter(Boolean).join(" ／ "));
    if(!periodic){D.refresh();render();}
    if(!run.hp){busy=true;watchedEnvironment=null;render();openModal("FALLEN","力尽きた",result.fatal?(here?.id==="D02"?"存在情報が消失した。":"落下により即死した。"):"環境ダメージで生命が尽きた。",[command("野営地へ","",()=>{closeModal();camp("野営地で回復した。");},"primary"),command("タイトルへ","",title)]);return true;}
    return false;
  }
  function researchLeft(){
    const seals=Object.entries(bosses).filter(([i,key])=>run.progress[i].defeated.has(key)).length;
    run.earned=Math.max(run.earned,3+run.deepest+seals*4);
    return Math.max(0,run.earned+run.memories.length+(run.cycle>1?2:0)-run.learnedSpells.size);
  }
  function treeAllows(id){return !lockedDigital(id)&&((developer&&!run.treeRestricted)||!SkillTree.byId[id]||run.learnedSpells.has(id));}
  function environmentBodyMenu(){
    const p=run.environmentBody;
    openModal("ENVIRONMENT","身体への魔法","状態異常の解除・耐性付与",[...Environment.body.map(id=>{const [name,cost]=Environment.spells[id];return command(name,`MP ${cost}${treeAllows(id)?"":" ／ 未習得"}`,()=>{if(run.mp<cost||!treeAllows(id))return;run.mp-=cost;Environment.cast(Environment.create("P01"),id,p);if(p.heal){run.hp=Math.min(hpMax(),run.hp+Math.round(30*growth("heal")));delete p.heal;}closeModal();environmentEvent(D.key(),false,name);},"",run.mp<cost||!treeAllows(id));}),command("通常魔法","",()=>{closeModal();normalSpellMenu();}),command("閉じる","",closeModal)]);
  }
  function digitalAction(s,kind){const p=dp();if(Digital.stopped(s,p))return;const doIt=()=>{if(dp()!==p)return;if(kind==='魔法'&&(Digital.disconnected(s,p)||p.loss>=2)){setNote('魔法参照不能');return;}if(Digital.reversed(s,p)){run.hp=Math.max(1,run.hp-10);setNote(kind+'対象反転：自身に −10 HP（試験）');}else setNote(kind+'：試験対象に命中');render();};if(Digital.delayed(s,p)){p.pending=1;setNote(kind+'処理待ち');setTimeout(()=>{if(p.pending){p.pending=0;doIt();}},1200);}else doIt();}
  function environmentMenu(key){
    const s=record().environment[key], p=run.environmentBody;
    const options=[];
    const tool={wood:["hatchet","frostaxe"],plant:["hatchet","frostaxe"],icewall:["hammer"],rock:["pick"]}[s.kind];
    if(!developer&&tool?.includes(family()))options.push(command(gear[run.weapon].name+"で突破","魔力不要",()=>{
      Object.assign(s,{kind:"ground",burn:0,decay:0,growth:0,thaw:0});
      closeModal();D.refresh();S.play("breakGuard");setNote("障害物を砕き、通路を開いた。");render();
    },"accent"));
    if(Environment.allowed(s).includes("sword"))options.push(command("剣で切る","MP 0",()=>{const msg=castEnvironment(s,"sword",p);closeModal();environmentEvent(D.key(),false,msg); }));
    if(Digital.is(s)&&developer){
      options.push(command("異常効果試験","対象領域の効果を1手番適用",()=>{closeModal();environmentEvent(key,true,"異常効果試験",true); }));
      if(['D13','D14','D15'].includes(s.id))for(const kind of ['攻撃','魔法'])options.push(command(kind+'試験','模擬対象で確認',()=>{closeModal();digitalAction(s,kind);}));
    }
    if(developer&&s.kind==="gap")options.push(command("落下試験","即死・野営地へ戻る",()=>{closeModal();environmentEvent(key,true,"落下試験",true);}));
    if(developer)options.push(command("再設置（試験）","初期状態に戻す",()=>{record().environment[key]=newObstacle(s.id);watchedEnvironment=null;closeModal();D.refresh();setNote("初期状態に戻した。");render();}));
    if(!developer)menuPrefs.explore.tab="有効魔法";
    categorizedSpells(key,options);
  }
  function bioAreaMenu(){
    if(busy||!inBioGallery()||!D.ready())return;
    openModal("BIOLOGY LAB","実験区画へ移動","これまでの試験結果を保持します。",[
      ...[["基準・自由実験",10],["種族（前半）",12],["種族（後半）",14],["身体の形（前半）",16],["身体の形（後半）",18],["構成物質（前半）",20],["構成物質（後半）",22],["エネルギー源",24]].map(([label,y])=>command(label,"",()=>{closeModal();enter(2,label+"の実験区画。",{x:1,y:y-1,dir:2});})),
      command("閉じる","",closeModal)
    ]);
  }
  function openBioMenu(key){
    const unit=record().bio[key];if(!unit)return;
    openModal("BIOLOGY LAB",unit.def.name,"物性試験はHP100固定。戦闘能力は分類から算出し、新品の個体と戦います。剣・物性魔法・動力操作は共通判定。継続反応はCTB10刻ごと。動力0でも停止します。",[
      command("再設置","両個体を初期化",()=>{unit.subject=BioLab.create(unit.subject.config,unit.def.name);unit.control=BioLab.create({},"中立基準");unit.last=null;unit.subjectCombat=null;unit.controlCombat=null;D.refresh();updateBioMenu();}),
      ...(developer?[
        command("実験体と戦う","CTB・物性／動力試験・報酬なし",()=>{const bio={config:{...unit.subject.config},name:unit.def.name,key};closeModal();beginBattle("bioTrial",0,false,bio);}),
        command("中立基準と戦う","同じ主人公条件で比較",()=>{closeModal();beginBattle("bioTrial",0,false,{config:{},name:"中立基準",key,control:true});}),
        command("試験補給","MP全回復",()=>{run.mp=mpMax();renderWorldStatus();updateBioMenu();})
      ]:[]),
      command("閉じる","",closeModal)
    ]);
    const host=$("dialogFields");
    const el=(tag,cls,text,parent=host)=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e;};
    const fields=el("div","bio-fields","");
    const selectors={};
    if(unit.def.custom){
      for(const [k,axis] of Object.entries(BioMaster.axes)){
        const label=el("label","",axis.label,fields),select=el("select","","",label);
        for(const [id,name] of Object.entries(axis.values)){const o=el("option","",name,select);o.value=id;}
        select.setAttribute("aria-label",axis.label);
        select.value=unit.subject.config[k];selectors[k]=select;
      }
      fields.append(createButton(command("分類を適用","実験体と基準を初期化",()=>{
        const c=Object.fromEntries(Object.entries(selectors).map(([k,v])=>[k,v.value]));
        unit.subject=BioLab.create(c,unit.def.name);unit.control=BioLab.create({},"中立基準");unit.last=null;unit.subjectCombat=null;unit.controlCombat=null;D.refresh();updateBioMenu();
      },"primary")));
    }else el("p","bio-config",BioMaster.describe(unit.subject.config));
    const source=el("p","bio-source","");
    const compare=el("div","bio-compare","");
    const makeCard=(title)=>{const card=el("div","bio-card","",compare);el("strong","",title,card);const art=el("canvas","bio-art","",card);art.width=192;art.height=228;art.setAttribute("aria-label",title+"の合成グラフィック");const hp=el("div","bio-hp","",card),meter=el("div","meter life","",card),fill=el("i","","",meter),status=el("div","bio-state","",card);const stats=el("div","bio-combat-stats","",card),combat=el("div","bio-state","",card);return {art,hp,fill,status,stats,combat};};
    const test=makeCard("実験体"),ref=makeCard("中立基準");
    const operation=el("select","bio-operation","");
    for(const [id,op] of Object.entries(BioLab.operations)){const o=el("option","",op.name+"　MP "+op.mp,operation);o.value=id;}
    operation.value="sword";
    const action=createButton(command("両個体へ作用","同一条件・1回分の魔力",()=>{
      if(busy||!run.hp||!BioLab.operations[operation.value])return;
      const id=operation.value,op=BioLab.operations[id];if(run.mp<op.mp||!treeAllows(id))return;
      run.mp-=op.mp;unit.last={test:BioLab.apply(unit.subject,id),control:BioLab.apply(unit.control,id)};
      S.play(id==="sword"?"sword":"magic");setNote(BioLab.result(unit.last.test));D.refresh();renderWorldStatus();updateBioMenu();
    },"magic-choice"));
    host.append(action);
    const last=el("p","bio-result","");
    const history=el("div","bio-history","");
    bioMenuView={unit,source,test,ref,operation,action,last,history};
    operation.addEventListener("change",updateBioMenu);
    updateBioMenu();
  }
  function updateBioMenu(){
    if(!bioMenuView)return;
    const {unit,source,test,ref,operation,action,last,history}=bioMenuView;
    function update(card,s){card.hp.textContent="HP "+s.hp+" / 100";card.fill.style.width=s.hp+"%";card.status.textContent="動力 "+s.energy+"% ／ "+(BioLab.stopped(s)?"停止":"活動可能")+"\n状態："+BioLab.text(s);card.stats.textContent="戦闘能力（仮値）\n"+BioCombat.format(BioCombat.derive(s.config).stats);}
    update(test,unit.subject);update(ref,unit.control);
    const resultText=r=>r?`前回の戦闘：${r.outcome} ${r.time}刻\n自HP ${r.hp}／MP ${r.mp}　敵HP ${r.enemyHp}／MP ${r.enemyMp}／動力 ${r.enemyEnergy??100}%`:"";
    test.combat.textContent=resultText(unit.subjectCombat);ref.combat.textContent=resultText(unit.controlCombat);
    const t=reduced.matches?0:performance.now();MonsterVisual.render(test.art,unit.subject,t);MonsterVisual.render(ref.art,unit.control,t);
    source.textContent="物性："+BioMaster.source(unit.subject.config.material)+" ／ MP "+run.mp+" / "+mpMax();
    const op=BioLab.operations[operation.value];action.disabled=!op||run.mp<op.mp||!treeAllows(operation.value)||!run.hp;
    last.textContent=unit.last?"直前の操作\n実験体："+BioLab.result(unit.last.test)+"\n中立基準："+BioLab.result(unit.last.control):"";
    const logs=unit.subject.log.slice(0,5);
    history.textContent=logs.length?"実験体の履歴（最新5件）\n"+logs.map(BioLab.result).join("\n"):"";
  }
  let researchView={filter:"all",x:0,y:0,zoom:0.8};
  function skillTreeMenu(filter=developer?"all":"physical",selected=null){
    const previous=document.querySelector(".research-viewport");
    if(previous&&researchView.filter===filter){researchView.x=previous.scrollLeft;researchView.y=previous.scrollTop;}else if(researchView.filter!==filter){researchView={filter,x:0,y:0,zoom:0.8};}
    const T=SkillTree,L=run.learnedSpells;
    openModal("ARCANE RESEARCH","魔法スキルツリー",developer?`習得 ${L.size} / ${T.nodes.length}`:`研究点 ${researchLeft()} ／ 習得 ${L.size} / ${T.nodes.length}。ツリーの魔法は研究すると使えます。本編は到達記録を引き継ぎます。2周目で＋2点、分岐の初制覇で各＋1点。対応する攻撃・物性術は威力＋25%、探索術は消費MP−1（最低1）。`,[command("閉じる","",closeModal)]);
    const host=$("dialogFields"), panel=document.createElement("div");panel.className="research-tree";host.append(panel);
    const el=(tag,cls,txt,parent=panel)=>{const a=document.createElement(tag);a.className=cls;a.textContent=txt;parent.append(a);return a;};
    const btn=(parent,label,fn,disabled=false)=>{const b=el("button","",label,parent);b.type="button";b.disabled=disabled;b.addEventListener("click",fn);return b;};
    const tabs=el("div","research-tabs","");for(const [k,v] of [["all","全系統"],["physical","物理"],["digital","デジタル"],["forbidden","禁術"]]){const b=btn(tabs,v,()=>skillTreeMenu(k));b.setAttribute("aria-pressed",String(filter===k));}
    btn(tabs,"魔導書",()=>spellLibrary());
    const tools=el("div","research-tools","");if(developer)btn(tools,run.treeRestricted?"環境魔法：習得制限あり":"環境魔法：自由試験",()=>{run.treeRestricted=!run.treeRestricted;skillTreeMenu(filter,selected);});
    if(!developer&&phase==="camp")btn(tools,"研究点を振り直す（券 "+tickets()+"枚）",()=>{
      if(!tickets()||!L.size)return;
      openModal("ARCANE RESEARCH","研究点を振り直しますか？","研究のやり直し券を1枚使います。熟練度は残ります。習得した魔法をすべて忘れ、研究点を全額戻します。最大MPの増加も解除されます。",[
        command("やめる","",()=>skillTreeMenu(filter,selected)),
        command("振り直す","",()=>{
          if(!tickets()||phase!=="camp")return;run.pack.spent++;L.clear();run.mp=Math.min(run.mp,mpMax());renderStats();skillTreeMenu(filter);
        })
      ]);
    },!tickets()||!L.size);
    if(developer){btn(tools,"全習得（試験）",()=>{T.learnAll(L);skillTreeMenu(filter,selected);});btn(tools,"習得リセット",()=>{L.clear();skillTreeMenu(filter);});}
    el("p","research-note",developer?"実験室では研究無料。":"4術研究するごとに最大MP＋1。振り直しは野営地のみ。B5・10・15Fのボスが券を落とします。冷却を研究するとアイスニードルも、放電を研究するとサンダーボルトも強くなる。");
    if(selected&&T.byId[selected]){const n=T.byId[selected],missing=T.missing(selected,L),detail=el("div","research-detail","");el("strong","",spellName(selected)+" ／ "+A.progress(uses(selected)),detail);el("p","",`第${n.tier}段階。`+(n.requires.length?"先に「"+n.requires.map(spellName).join("」「")+"」を研究してください。":"先に研究する必要のある魔法はありません。"),detail);el("p","",L.has(selected)?"習得済み":missing.length?"未習得の前提："+missing.map(spellName).join("、"):"研究可能",detail);if(lockedDigital(selected))el("p","","初回クリア後の2周目から研究・使用できます。",detail);if(!developer&&["replace","inject"].includes(selected))el("p","","B11F以降の一般戦で使えます。",detail);if(n.category==="forbidden")el("p","",selected==="replace"?"異常体から異常を抜き取り、異常片を得る。":"異常片を消費して一般敵を変異させる。",detail);btn(detail,developer?"習得する":"研究する（1点）",()=>{if(!lockedDigital(selected)&&(developer||researchLeft())){T.learn(selected,L);renderStats();}skillTreeMenu(filter,selected);},lockedDigital(selected)||L.has(selected)||missing.length>0||(!developer&&!researchLeft()));}
    const layout=T.layouts[filter]||T.layouts.all;
    const legend=el("div","research-legend","");for(const [state,label] of [["learned","習得済"],["ready","研究可能"],["locked","未解放"]])el("span",state,label,legend);
    const zoomBar=el("div","research-tools research-zoom","");
    const viewport=el("div","research-viewport","");viewport.tabIndex=0;viewport.setAttribute("aria-label","スキルツリー：上下左右にスクロール");
    const extent=el("div","research-extent","",viewport),board=el("div","research-board","",extent);
    board.style.width=layout.width+"px";board.style.height=layout.height+"px";
    const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg");svg.setAttribute("viewBox",`0 0 ${layout.width} ${layout.height}`);svg.setAttribute("aria-hidden","true");svg.classList.add("research-edges");board.append(svg);
    const defs=document.createElementNS(ns,"defs");svg.append(defs);
    for(const [key,color] of [["locked","#796c60"],["ready","#d2b16e"],["learned","#83d1ca"],["focus","#fff0c0"]]){const m=document.createElementNS(ns,"marker");for(const [k,v] of Object.entries({id:"research-arrow-"+key,viewBox:"0 0 10 10",refX:9,refY:5,markerWidth:6,markerHeight:6,orient:"auto"}))m.setAttribute(k,v);const tip=document.createElementNS(ns,"path");tip.setAttribute("d","M0 0 L10 5 L0 10 Z");tip.setAttribute("fill",color);m.append(tip);defs.append(m);}
    for(const [from,to,d] of layout.edges){const state=selected===from||selected===to?"focus":L.has(to)?"learned":L.has(from)?"ready":"locked";const path=document.createElementNS(ns,"path");path.setAttribute("d",d);path.setAttribute("class","edge-"+state);path.setAttribute("marker-end",`url(#research-arrow-${state})`);svg.append(path);}
    for(const n of T.nodes.filter(n=>layout.positions[n.id])){const [x,y]=layout.positions[n.id],state=lockedDigital(n.id)?"locked":L.has(n.id)?"learned":T.missing(n.id,L).length?"locked":"ready";const b=btn(board,spellName(n.id),()=>skillTreeMenu(filter,n.id));b.className="research-node graph-node "+state+" category-"+n.category+(selected===n.id?" selected":"");b.style.left=x+"px";b.style.top=y+"px";b.setAttribute("aria-pressed",String(selected===n.id));el("small","",`第${n.tier}段階 · ${state==="learned"?"習得済":state==="ready"?"研究可能":"未解放"}`,b);}
    const zoomLabel=el("span","research-scale","",zoomBar);
    const scale=z=>{researchView.zoom=z;extent.style.width=layout.width*z+"px";extent.style.height=layout.height*z+"px";board.style.transform=`scale(${z})`;zoomLabel.textContent=Math.round(z*100)+"%";};
    btn(zoomBar,"−",()=>scale(Math.max(.2,researchView.zoom-.1)));btn(zoomBar,"＋",()=>scale(Math.min(1.5,researchView.zoom+.1)));btn(zoomBar,"全体",()=>{scale(Math.min(1,viewport.clientWidth/layout.width,viewport.clientHeight/layout.height));viewport.scrollTo(0,0);});btn(zoomBar,"原寸",()=>scale(1));
    el("p","research-note","左から右へ発展。線は必須の前提魔法。上下左右にスクロール、拡大縮小可能。禁術タブには必要な前提魔法も表示する。");
    scale(researchView.zoom);viewport.scrollLeft=researchView.x;viewport.scrollTop=researchView.y;
    document.querySelector(".dialog").classList.add("research-dialog");document.querySelector(".dialog").scrollTop=0;
  }
  try{if(localStorage.getItem("abyss-large")==="true")document.querySelector(".game").classList.add("large");}catch{}
  $("dismiss").addEventListener("click",()=>{if(!$("dismiss").hidden)dismissAction();});
  $("system").addEventListener("click",()=>{if(!busy&&phase!=="battle"&&$("modal").hidden)systemMenu();});
  $("gear").addEventListener("click",()=>{if(!busy&&$("modal").hidden)phase==="battle"?swapWeapons():equipment();});
  $("foeBody").addEventListener("click",()=>{if(!busy&&enemy?.limit&&$("modal").hidden)tactics();});

  $("skillTree").addEventListener("click",()=>{if(!busy&&$("modal").hidden)skillTreeMenu();});
  function startObstacleTest(index){start(0,true);enter(index,"障害物試験区画。正面を向いて［調べる］。",{x:1,y:9,dir:2});}
  $("testB1").addEventListener("click",()=>startObstacleTest(0));
  $("testB2").addEventListener("click",()=>startObstacleTest(1));
  $("testB3").addEventListener("click",()=>{start(0,true);enter(2,"生体実験場。影に向かって［調べる］か［魔法］。",{x:1,y:9,dir:2});});
  $("start").addEventListener("click",()=>start(0));
  $("startDeep").addEventListener("click",()=>start(5));
  $("startThird").addEventListener("click",()=>start(10));
  $("startFourth").addEventListener("click",()=>start(15));
  $("startDev").hidden=globalThis.location?.hostname!=="localhost"&&globalThis.location?.hostname!=="127.0.0.1";
  $("startDev").addEventListener("click",()=>{start(0,true);developerPanel();});
  $("dev").addEventListener("click",developerPanel);
  $("foeArtToggle").addEventListener("click",()=>{if(phase!=="battle"||busy)return;if(enemy.limit)return;composedArt=!composedArt;try{localStorage.setItem("abyss-composed-art",composedArt?"composite":"legacy");}catch(e){}syncFoeArt();});
  $("sound").addEventListener("click",()=>{
    const on=S.toggle();
    $("sound").textContent=on?"音あり":"消音";
    $("sound").setAttribute("aria-pressed",String(on));
  });
  $("commands").addEventListener("pointerdown",()=>{
    if(encounterIntro) lastEncounterTap=performance.now();
  });
  document.addEventListener("keydown",event=>{
    if(!$("modal").hidden){
      if(panelPad&&!event.repeat){
        const key={ArrowLeft:0,ArrowUp:1,ArrowRight:2,ArrowDown:4,e:3,E:3}[event.key];
        if(key!==undefined){event.preventDefault();navigatePanel(key);return;}
      }
      if(event.key==="Escape"&&!$("dismiss").hidden){dismissAction();return;}
      if(event.key==="Tab"){
        const buttons=Array.from($("modal").querySelectorAll("input, select, [tabindex='0'], button:not(:disabled):not([hidden])"));
        if((event.shiftKey&&document.activeElement===buttons[0])||(!event.shiftKey&&document.activeElement===buttons.at(-1))){
          event.preventDefault();
          (event.shiftKey?buttons.at(-1):buttons[0]).focus();
        }
      }
      return;
    }
    if(!$("opening").hidden||event.repeat||event.ctrlKey||event.metaKey||event.altKey) return;
    if(phase==="battle"&&/^[1-6]$/.test(event.key)){
      const key=Number(event.key);
      const choice=!developer?choices[[0,2,3,4,7,1][key-1]]:choices[key-1];
      if(choice&&!choice.disabled) choice.action();
    }
    if(phase!=="explore"&&phase!=="camp"&&phase!=="loft") return;
    const actions={ArrowUp:()=>move(1),ArrowDown:()=>move(-1),ArrowLeft:()=>turn(-1),ArrowRight:()=>turn(1),e:inspect,E:inspect};
    if(phase==="camp"&&!developer){
      if(event.key==="Enter"&&document.activeElement?.tagName==="BUTTON")return;
      const index={ArrowLeft:0,ArrowUp:1,ArrowRight:2,ArrowDown:4,e:3,E:3,Enter:3}[event.key];
      if(index!==undefined&&!busy){event.preventDefault();choices[index].action();}
      if(event.key==="Escape"&&facility)campHall();
      return;
    }
    if(actions[event.key]){
      event.preventDefault();
      actions[event.key]();
    }
  });
  title();
  setInterval(()=>{clock.poll();renderGraphics();},100);
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden)clock.pause();
    else if($("opening").hidden)clock.resume();
  });
})();
