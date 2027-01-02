"use strict";

window.Chapter = {
  floors: [
    {
      name:"石門の回廊",
      map:["#########","#...#..X#","#.###.#.#","#.E.C.#.#","#.###.#.#","#.E....T#","#.#####.#","#S......#","#########"],
      enemies:{"2,5":"goblin","2,3":"goblin"},
      treasure:{"4,3":"broadsword"}
    },
    {
      name:"水音の貯蔵庫",
      map:["#########","#..T...X#","#.###.#.#","#C#...#E#","#.#.###.#","#.E...T.#","###.#.#.#","#S..#R..#","#########"],
      enemies:{"2,5":"goblin","7,3":"guard"},
      treasure:{"1,3":"leather"}
    },
    {
      name:"墓守の小径",
      map:["#########","#X..#..C#","###.#.#.#","#T..E.#.#","#.###.#.#","#.R...#.#","#.###.#.#","#S..E.T.#","#########"],
      enemies:{"4,3":"guard","4,7":"goblin"},
      treasure:{"7,1":"longsword"}
    },
    {
      name:"古兵の詰所",
      map:["#########","#.E...TX#","#.#.#####","#C#..E..#","#.###.#.#","#...#.#R#","#.#.#.#.#","#S#...T.#","#########"],
      enemies:{"5,3":"guard","2,1":"captain"},
      treasure:{"1,3":"mail"}
    },
    {
      name:"獣の祭室",
      map:["#########","#...#.#X#","#.#.#.#B#","#.#.C.#.#","#.###.#.#","#.E.T.R.#","#.#####.#","#S......#","#########"],
      enemies:{"2,5":"captain","7,2":"beast"},
      treasure:{"4,3":"tonic"}
    },
    {
      name:"雫の回廊",
      map:["#########","#...#..X#","#.###.#.#","#P..C.#.#","#.###.#.#","#.E....R#","#P#####.#","#S......#","#########"],
      enemies:{"2,5":"slime"},
      treasure:{"4,3":"silver"},
      incident:{"1,5":"石床を踏んだ。足音が返る。しばらくして、もう一度だけ返った。"}
    },
    {
      name:"巡礼者の小径",
      map:["#########","#..T...X#","#.#.#.#.#","#C#....E#","#.#.###.#","#PE...T.#","#.#.#.#.#","#S..#R..#","#########"],
      enemies:{"2,5":"slime","7,3":"watcher"},
      treasure:{"1,3":"pilgrim"},
      incident:{"1,5":"柱の低いところに、雫の回廊で見た傷と同じ傷がある。"}
    },
    {
      name:"封蝋の墓所",
      map:["#########","#X..#..C#","###...#.#","#T..E.#.#","#.#.#.#.#","#.R.....#","#.#.#.#.#","#S..E.T.#","#########"],
      enemies:{"4,3":"watcher","4,7":"slime"},
      treasure:{"7,1":"tonic"},
      incident:{"1,5":"火の消えた燭台から、暖かい風が吹いている。"}
    },
    {
      name:"刻印の詰所",
      map:["#########","#.E...TX#","#.#.#.#.#","#C...E..#","#.#.#.#.#","#...#.#R#","#.#.#.#.#","#S#...T.#","#########"],
      enemies:{"5,3":"watcher","2,1":"slime"},
      treasure:{"1,3":"wardblade"},
      incident:{"1,3":"宝箱の底に石札がある。九階のはずなのに、刻まれた数字は「Ⅹ」。"}
    },
    {
      name:"石工の祭室",
      map:["#########","#...#.#X#","#.#...#B#","#.#.C.#.#","#.#.#.#.#","#.E.T.R.#","#.#####.#","#S......#","#########"],
      enemies:{"2,5":"watcher","7,2":"golem"},
      treasure:{"4,3":"tonic"},
      incident:{"7,3":"石を引きずる音がして、少し遅れて、奥の影が動いた。"}
    },
    {
      name:"継ぎ目の回廊",
      map:["#########","#X#.....#","#W###.#.#","#.T.C.#.#","#.###.#.#","#P.E..#.#","#.###R#.#","#S......#","#########"],
      enemies:{"3,5":"errbat"},
      treasure:{"4,3":"rift"},
      incident:{"1,3":"目の前は通路だ。地図では、黒い石壁で塞がっている。"}
    },
    {
      name:"欠けた水路",
      map:["#########","#...#.TX#","#.#.#.#.#","#.W...#.#","#.#.###.#","#.E.C...#","#R###.#.#","#S....#.#","#########"],
      enemies:{"2,5":"errbat"},
      treasure:{"4,5":"woven"},
      incident:{"3,3":"滴が水面に届く。その波紋は、もう広がっていた。"}
    },
    {
      name:"反響の書庫",
      map:["#########","#...#..X#","#.#.#.#.#","#.W.C.#.#","#.###.#.#","#T.E..#.#","#.###.#.#","#S..R...#","#########"],
      enemies:{"3,5":"hollow"},
      treasure:{"4,3":"tonic"},
      incident:{"1,5":"まだ足を止める前に、曲がり角の向こうで足音が止まった。"}
    },
    {
      name:"空白の詰所",unstable:true,
      map:["#########","#.E...TX#","#.#.###.#","#C...E..#","#.###.#.#","#..W#.#R#","#.#.#.#.#","#S#...T.#","#########"],
      enemies:{"5,3":"hollow","2,1":"errbat"},
      treasure:{"1,3":"seamblade"},
      incident:{"3,5":"壁を抜けた瞬間、自分の影がこちらに追いついた。"}
    },
    {
      name:"欠番の間",unstable:true,
      map:["#########","#...#.#X#","#.#...#B#","#.#.C.#.#","#.#.#.#.#","#.E.T.R.#","#.#####.#","#S......#","#########"],
      enemies:{"2,5":"hollow","7,2":"nullknight"},
      treasure:{"4,3":"tonic"},
      incident:{"7,3":"鎧の輪郭が見える。中央の、何か一列だけが欠けている。"}
    },
    {
      name:"石壁の断面",digital:1,
      map:["#########","#...#..X#","#.#.#.#.#","#.T.C.#.#","#.#.#.#.#","#.E.....#","#.#####.#","#S..R...#","#########"],
      enemies:{"2,5":"bugling"},treasure:{"4,3":"tracecoat"},
      incident:{"1,3":"壁の断面から、青い格子が覗く。石は、その格子の上に薄く貼りついている。"}
    },
    {
      name:"読み込みの水路",digital:1,
      map:["#########","#X..#...#","###.#.#.#","#..EW.C.#","#.###.#.#","#..R..#.#","#.###.#.#","#S..E...#","#########"],
      enemies:{"3,3":"bugling","4,7":"malware"},treasure:{"6,3":"bitblade"},
      incident:{"4,3":"通路の継ぎ目に [LOAD: CORRIDOR] の文字が残っている。"}
    },
    {
      name:"欠落した聖堂",digital:2,
      map:["#########","#..T...X#","#.#.#.#.#","#C#....E#","#.#.###.#","#.E...T.#","###.#.#.#","#S..#R..#","#########"],
      enemies:{"2,5":"bugling","7,3":"malware"},treasure:{"1,3":"tonic"},
      incident:{"3,1":"壁を照らす光が止まった。音だけが一拍先に進む。"}
    },
    {
      name:"復旧待ちの橋",digital:2,
      map:["#########","#.E...WX#","#.#.#.#.#","#C.C.E..#","#.#.#.#.#","#..T#.#R#","#.#.#.#.#","#S#...T.#","#########"],
      enemies:{"5,3":"malware","2,1":"bugling"},treasure:{"1,3":"runeplate","3,3":"rift"},
      incident:{"6,1":"石床が途切れる。格子だけが、扉まで続いている。"}
    },
    {
      name:"竜の実行領域",digital:3,
      map:["#########","#...#.#X#","#.#...#B#","#.#.C.#.#","#.#.#.#.#","#.E.T.R.#","#.#####.#","#S......#","#########"],
      enemies:{"2,5":"malware","7,2":"dragon"},treasure:{"4,3":"tonic"},
      incident:{"7,3":"石札の裏に刻まれている。『欠刻を携えたまま臨界を越え、竜を討て。階段はその時だけ現れる』。"}
    },
    {
      name:"座標のない階段",digital:4,
      map:["#########","#X#.....#","#W###.#.#","#.T.C.#.#","#.###.#.#","#P.E..#.#","#.###.#.#","#S......#","#########"],
      enemies:{"3,5":"wraith"},treasure:{"4,3":"shard"},
      incident:{"1,3":"階段を振り返ると、上り口だけが消えていた。足元の格子はまだ続いている。"}
    },
    {
      name:"反転する灯",digital:4,
      map:["#########","#...#.TX#","#.#.#.#.#","#.W...#.#","#.#.###.#","#.E.C...#","#.###.#.#","#S....#.#","#########"],
      enemies:{"2,5":"whitenull"},treasure:{"4,5":"voidmail"},
      incident:{"3,3":"灯りに近づくと、足元の影が先にこちらを向いた。"}
    },
    {
      name:"白い空白",digital:5,
      map:["#########","#...#..X#","#.#.#.#.#","#.W.C.#.#","#.###.#.#","#T.E..#.#","#.###.#.#","#S......#","#########"],
      enemies:{"3,5":"whitenull"},treasure:{"4,3":"shard"},
      incident:{"1,5":"聞こえてくるのは足音だけだ。踏んでいるはずの床には、もう色がない。"}
    },
    {
      name:"黒い反響",digital:5,
      map:["#########","#.E...WX#","#.#.#.#.#","#C.Q.E..#","#.#.#.#.#","#..T#.#.#","#.#.#.#.#","#S#...T.#","#########"],
      enemies:{"5,3":"blacksignal","2,1":"wraith"},treasure:{"1,3":"shard"},
      incident:{"6,1":"門には二つの影がある。『無傷の者には開かない』と、内側の影が囁いた。"}
    },
    {
      name:"門のない門",digital:5,
      map:["#########","#...#.#X#","#.#...#B#","#.#.C.#.#","#.#.#.#.#","#.E.T...#","#.#####.#","#S......#","#########"],
      enemies:{"2,5":"blacksignal","7,2":"keeper"},treasure:{"4,3":"shard"},
      incident:{"7,3":"『門を越える者の生命は半分以下でなければならない』。白い鎧の胸に、文字だけが浮いている。"}
    },
    {
      name:"削除された回廊",digital:5,
      map:["#########","#X..#...#","###.#.#.#","#..W..C.#","#.###.#.#","#.E.....#","#.#####.#","#S......#","#########"],
      enemies:{"2,5":"wraith"},treasure:{"6,3":"shard"},
      incident:{"3,3":"曲がり角が一つ消えた。壁の向こうには、まだ足音だけが残っている。"}
    },
    {
      name:"記憶の残り火",digital:5,
      map:["#########","#...#..X#","#.#.#.#.#","#.T.C.#.#","#.#.#.#.#","#.E.....#","#.###.#.#","#S......#","#########"],
      enemies:{"2,5":"whitenull"},treasure:{"4,3":"rootmail"},
      incident:{"2,3":"見覚えのある火が灯っている。石門で見た火と、揺れ方まで同じだ。"}
    },
    {
      name:"参照の切れた書庫",digital:6,
      map:["#########","#..T...X#","#.#.#.#.#","#C#...#.#","#.W.###.#","#.E.....#","#.###.#.#","#S......#","#########"],
      enemies:{"2,5":"blacksignal"},treasure:{"1,3":"shard"},
      incident:{"2,4":"［参照先なし］。文字の奥から、途切れた回廊が続く。"}
    },
    {
      name:"復元待ちの石門",digital:6,restoreWall:"3,3",
      map:["#########","#.E...WX#","#.#.#.#.#","#C.Q.E..#","#.#.#.#.#","#..T#.#.#","#.#.#.#.#","#S#...T.#","#########"],
      enemies:{"5,3":"blacksignal","2,1":"wraith"},treasure:{"1,3":"shard"},
      incident:{"6,1":"石門と同じ形の扉だ。取っ手のあった場所に、点滅しないカーソルだけがある。"}
    },
    {
      name:"SYSTEM ROOT",digital:6,
      map:["#########","#...#.#X#","#.#...#B#","#.#...#.#","#.#.#.#.#","#.E.T...#","#.#####.#","#SC.....#","#########"],
      enemies:{"2,5":"blacksignal","7,2":"root"},treasure:{"2,7":"rift"},
      incident:{"7,3":"［書き込み拒否］。斬撃は通らない。欠刻だけが、処理の隙間に届く。"}
    }
  ],
  gear: {
    knife:{name:"灯守の短剣",type:"weapon",power:-4,actionLoad:720,perk:"崩れた敵にさらに威力＋50%"},
    hatchet:{name:"樵の手斧",type:"weapon",power:2,actionLoad:1120,perk:"軟質に威力＋25%・木と蔓を伐採"},
    hammer:{name:"鐘楼の戦槌",type:"weapon",power:4,actionLoad:1460,perk:"もろくなった敵に威力＋50%・氷壁を粉砕"},
    lance:{name:"祈祷兵の槍",type:"weapon",power:2,actionLoad:980,perk:"通常突きで体勢を2削る"},
    staff:{name:"燐石の杖",type:"weapon",power:3,actionLoad:1130,perk:"物性術の威力＋50%"},
    pick:{name:"墓掘りの鶴嘴",type:"weapon",power:9,actionLoad:1240,perk:"硬質に威力＋40%・岩を破砕"},
    trident:{name:"雷潮の三叉槍",type:"weapon",power:12,actionLoad:1080,perk:"液体と冷却中の敵に威力＋40%"},
    frostaxe:{name:"霜月の大斧",type:"weapon",power:19,actionLoad:1390,perk:"冷却中の敵に威力＋75%・伐採"},
    sickle:{name:"黄昏の大鎌",type:"weapon",power:17,actionLoad:1060,perk:"通常攻撃で生命を最大5吸収"},
    iron:{name:"鉄の剣",type:"weapon",power:0,actionLoad:1000},
    trialdagger:{name:"短剣（試験）",type:"weapon",power:-4,actionLoad:700},
    trialgreatsword:{name:"大剣（試験）",type:"weapon",power:6,actionLoad:1500},
    coat:{name:"旅装",type:"armor",power:0},
    broadsword:{name:"幅広の剣",type:"weapon",power:4},
    leather:{name:"革の胸当て",type:"armor",power:3},
    longsword:{name:"墓守の長剣",type:"weapon",power:7},
    mail:{name:"古兵の鎖帷子",type:"armor",power:5},
    silver:{name:"銀縁の剣",type:"weapon",power:9},
    pilgrim:{name:"巡礼者の胸甲",type:"armor",power:8},
    wardblade:{name:"石工の護剣",type:"weapon",power:12},
    rift:{name:"欠刻の剣",type:"weapon",power:12,lr:true},
    woven:{name:"継織りの外套",type:"armor",power:12},
    seamblade:{name:"巡察の長剣",type:"weapon",power:16},
    tracecoat:{name:"格子織りの外套",type:"armor",power:15},
    bitblade:{name:"青鋼の剣",type:"weapon",power:21},
    runeplate:{name:"刻線の胸甲",type:"armor",power:19},
    voidmail:{name:"空白の帷子",type:"armor",power:23},
    rootmail:{name:"記憶縫いの外套",type:"armor",power:27}
  },
  enemies: {
    goblin:{name:"鍵喰いのグルド",portrait:"00",hp:30,attack:9,heavy:15,xp:9,art:"goblin",burnable:true,carriesTonic:true},
    guard:{name:"鎖香炉の墓守",portrait:"01",hp:45,attack:13,heavy:21,xp:13,art:"guardian"},
    captain:{name:"灰旗の処刑長",portrait:"02",hp:54,attack:15,heavy:24,xp:17,art:"guardian"},
    beast:{name:"六眼の葬狼ヴァルガ",portrait:"03",hp:113,attack:19,heavy:34,xp:35,art:"beast",boss:true,burnable:true},
    slime:{name:"骸を抱く澱",portrait:"04",hp:56,attack:16,heavy:23,xp:20,art:"slime"},
    watcher:{name:"輪刑の巡礼者",portrait:"05",hp:72,attack:21,heavy:31,xp:26,art:"guardian"},
    golem:{name:"墓標の巨人オルム",portrait:"06",hp:164,attack:25,heavy:42,xp:55,art:"golem",boss:true},
    errbat:{name:"緋膜の盲翼",portrait:"07",hp:90,attack:24,heavy:37,xp:30,art:"bat"},
    hollow:{name:"首なき誓衛",portrait:"08",hp:117,attack:29,heavy:43,xp:36,art:"guardian"},
    nullknight:{name:"黒輪卿エルゼ",portrait:"09",hp:208,attack:29,heavy:50,xp:72,art:"null",boss:true},
    bugling:{name:"鏡翅の刈り手",portrait:"10",hp:133,attack:33,heavy:45,xp:40,art:"bat"},
    malware:{name:"針嘴の疫師",portrait:"11",hp:159,attack:36,heavy:52,xp:45,art:"null"},
    dragon:{name:"断章竜アグニス",portrait:"12",hp:276,attack:43,heavy:65,xp:110,art:"dragon",boss:true},
    wraith:{name:"哭き骸の群れ",portrait:"13",hp:150,attack:35,heavy:50,xp:45,art:"bat"},
    whitenull:{name:"白磁の弔女",portrait:"14",hp:176,attack:38,heavy:55,xp:49,art:"null"},
    blacksignal:{name:"黒鐘の鋳体",portrait:"15",hp:193,attack:41,heavy:57,xp:54,art:"golem"},
    keeper:{name:"秤持つ門衛ラザル",portrait:"16",hp:252,attack:43,heavy:61,xp:125,art:"keeper",boss:true},
    root:{name:"日蝕の聖骸",portrait:"17",hp:1,attack:0,heavy:0,xp:0,art:"root",boss:true}
  }
};

// Temporary obstacle test galleries. Existing story routes remain connected.
{
 const groups=[[["池・水没した通路", "水深があり、そのままでは渡れない。", "water", "#397dba"], ["毒の沼", "毒性のある液体。", "water", "#6ca13b"], ["溶岩の池", "高温の溶岩。", "water", "#ee632b"], ["底なし沼", "足場がなく沈み込む。", "water", "#615345"], ["木製の壁", "木材で通路を塞いでいる。", "wood", "#94633a"], ["鉄格子", "頑丈な金属の柵。", "bars", "#a0a9b4"], ["密生した植物", "蔦と根が通路を塞ぐ。", "vines", "#69964d"], ["巨大な氷塊", "氷が通路を塞ぐ。", "crystal", "#8cd7ef"], ["巨大な岩石", "人力では動かせない岩。", "rock", "#807b75"], ["崩落した通路", "瓦礫が積み重なっている。", "rubble", "#a3927e"], ["断崖・深い溝", "足場のない深い溝。", "hole", "#15151c"], ["壊れた橋", "橋の中央が欠落している。", "bridge", "#987452"], ["有毒ガス", "有毒な気体が充満している。", "mist", "#9ba74b"], ["濃霧", "視界が遮られる。", "mist", "#939bab"], ["炎の壁", "炎が通路を遮る。", "flame", "#fa8130"], ["砂嵐", "砂が舞う危険地帯。", "wind", "#c3a777"], ["放電地帯", "電流が走っている。", "electric", "#b4d9ff"], ["脆い床", "重量がかかると崩れる。", "cracks", "#967f65"], ["粘着物質", "足元に絡みつく物質。", "water", "#a87cbb"], ["魔法障壁", "物理的に通過できない結界。", "field", "#c48de9"]], [["アクセス制限壁", "通過権限が必要。", "digital", "#63d7c9"], ["欠損領域", "足場データが欠落。", "digital", "#63d7c9"], ["破損領域", "地形データが不安定。", "digital", "#63d7c9"], ["暗号化された空間", "構造が暗号化されている。", "digital", "#63d7c9"], ["不可視の壁", "衝突判定のみ存在。", "digital", "#63d7c9"], ["無限ループ通路", "移動が同じ地点に戻される。", "digital", "#63d7c9"], ["座標異常領域", "座標が正常に更新されない。", "digital", "#63d7c9"], ["時間停止領域", "時間更新が停止する。", "digital", "#63d7c9"], ["強制巻き戻し領域", "状態が過去に戻される。", "digital", "#63d7c9"], ["データ消去領域", "情報が消失する。", "digital", "#63d7c9"], ["パラメータ改変領域", "物理パラメータが改変される。", "digital", "#63d7c9"], ["複製領域", "物体の複製が発生する。", "digital", "#63d7c9"], ["処理遅延領域", "処理結果が遅延する。", "digital", "#63d7c9"], ["ルール競合領域", "矛盾する法則が競合する。", "digital", "#63d7c9"], ["参照切断領域", "情報への参照が切断される。", "digital", "#63d7c9"]]];
 groups.forEach((group,index)=>{
 const floor=window.Chapter.floors[index];
 const rows=floor.map.map(r=>r.split(""));
 rows[8][1]=".";
 const obstacles={};
 for(let y=9;y<=9+Math.ceil(group.length/4)*2;y++) rows.push(("#.......#").split(""));
 group.forEach(([name,description,style,color],i)=>{
 const x=1+(i%4)*2,y=10+Math.floor(i/4)*2;
 rows[y][x]="Q"; obstacles[`${x},${y}`]={name,description,style,color,axis:"x",id:`${index===0?"P":"D"}${String(i+1).padStart(2,"0")}`};
 });
 if(index===0){rows.push("#.......#".split(""),"#.......#".split(""),"#.......#".split(""));rows[21][1]="Q";obstacles["1,21"]={id:"P14B",name:"暗闇",description:"光量不足。",style:"field",color:"#252331"};}
 rows.push("#########".split(""));
 floor.map=rows.map(r=>r.join("")); floor.obstacles=obstacles;
 });
 const wood=Object.values(window.Chapter.floors[0].obstacles).find(o=>o.id==="P05");
 for(const index of [23,28]){
   window.Chapter.floors[index].obstacles={"3,3":{...wood,axis:"cross",legacyFence:true}};
 }
}

// Stable side maps: save only discoveries, not a duplicate map or a random seed.
window.SidePaths=(()=>{
 const routes=[
  [2,"analyze",[4,5,1,4,5],"文字の裏に、ミナの筆跡がある。「誰も読めなくても、名前だけは消さないで」"],
  [6,"coordLock",[6,7,6,7],"同じ角を曲がるたびに足跡が一つ増えていた。三人でここを歩いた日がある。"],
  [10,"nullify",[12,14,12,11,12,14],"無数の声が同じ言葉を返す。一人だけ答えが違う。「僕はレンだ。君は？」"],
  [15,"overclock",[8,9,13,8,9],"止まった針を動かすと、アリスの声が続いた。「門番は、交代できるの」"],
  [20,"restore",[2,3,10,11,15],"消えた名簿を復元した。門番の欄には、三人分の署名が並んでいる。"],
  [25,"link",[15,13,14,2,4],"三つの手形が重なると、門は軽く動いた。一人で支える必要はなかった。"]
 ];
 const spells=[[],["spoof"],["interpolate"],["normalize"],["analyze","decrypt"],["reveal"],["coordLock"],["analyze","normalize"],["overclock"],["breakLoop"],["restore"],["paramLock"],["nullify","deleteClone"],["flush"],["priority"],["cache","link"]];
 const hints=["","壁が通行人の身元を調べている。","床の一部が抜け落ちている。","欠けた床から汚染が漏れている。","扉に浮かぶ文字が読めない。","風は通るのに手が何かに当たる。","何度進んでも入口に戻る。","足を踏み出すと方角がずれる。","砂粒が空中で止まっている。","入口までの道が巻き戻される。","通り抜けると生命と魔力を失う。","力が吸い取られる。","倒しても敵が複製される。先に複製を止めよう。","歩いたはずの一歩がまだ残っている。","進む命令と戻る命令が衝突している。","向こう岸とのつながりが途切れている。"];
 function extend(f,i){
   const r=routes.findIndex(a=>a[0]===i);
   const map=f.map.map(s=>s.replaceAll("P","."));
   if(r<0)return {...f,map};
   // A loop off the eastern passage, a tool shortcut and a separate portal alcove.
   const rows=map.map(s=>[...s+"######"]);
   for(let y=2;y<=6;y++)for(let x=9;x<=12;x++)if(x===9||x===12||y===2||y===6)rows[y][x]=".";
   rows[2][8]=rows[6][8]=".";rows[4][13]="O";rows[4][10]="Q";rows[4][11]=".";
   rows[3][9]="R";rows[6][11]="C";
   const id=["P05","P08","P06"][r%3];
   const wall=Object.values(window.Chapter.floors[0].obstacles).find(o=>o.id===id);
   return {...f,map:rows.map(a=>a.join("")),route:r,treasure:{...f.treasure,"11,6":"tonic"},
     obstacles:{...f.obstacles,"10,4":{...wall,id,axis:"x"}}};
 }
 // Derive the span from the final map. A junction needs a solid object.
 function orient(f){
   const obstacles={};
   for(const [key,o] of Object.entries(f.obstacles||{})){
     const [x,y]=key.split(",").map(Number),m=f.map;
     if(!["P05","P06","P07","P20","D01","D05"].includes(o.id)){
       obstacles[key]={...o,axis:"cross"};continue;
     }
     const axis=m[y][x-1]==="#"&&m[y][x+1]==="#"?"x":
       m[y-1]?.[x]==="#"&&m[y+1]?.[x]==="#"?"y":null;
     if(!axis&&o.id!=="P05")throw Error("Invalid obstacle site "+key);
     obstacles[key]={...o,axis:axis||"box"};
   }
   return {...f,obstacles};
 }
 // Preserve the original hall, exits and save coordinates. Single entrances
 // make these optional wings safe to ignore on the first trip.
 function expand(f,i){
   f=extend(f,i);
   if(i<10)return orient(f);
   const deep=i>=19, width=Math.max(...f.map.map(row=>row.length),deep?15:9);
   const rows=f.map.map(row=>[...row.padEnd(width,"#")]);
   const start=rows.length-1, height=deep?13:5;
   const treasure={...f.treasure}, faults={};
   const possible=[1,3,5,7].filter(x=>".ST".includes(rows[start-1][x]));
   const x=possible[(i*7)%possible.length];
   if(x===undefined)throw Error("Missing entrance B"+(i+1));
   for(let j=0;j<height;j++)rows.push(Array(width).fill("#"));
   const codes=[4,5,7,14,15,1,9,6,11];
   const gate=(u,v,n)=>{rows[v][u]="G";faults[u+","+v]=codes[n%codes.length];};
   gate(x,start,i);
   // Fixed layouts with a different arrangement of junctions per floor.
   const ends=[];
   let seed=(i+11)*711;
   function carve(u,v,path){
     rows[v][u]=".";
     const dirs=[[2,0],[0,2],[-2,0],[0,-2]];
     let leaf=true;
     while(dirs.length){
       seed=(Math.imul(1664525,seed)+1013904223)>>>0;
       const [a,b]=dirs.splice(seed%dirs.length,1)[0];
       if(v+b<=start||v+b>=rows.length-1||u+a>=width-1||rows[v+b]?.[u+a]!=="#")continue;
       rows[v+b/2][u+a/2]=".";leaf=false;
       carve(u+a,v+b,path.concat([[u+a/2,v+b/2],[u+a,v+b]]));
     }
     if(leaf)ends.push(path);
   }
   carve(x,start+1,[[x,start+1]]);
   ends.sort((a,b)=>b.length-a.length);
   const longest=ends[0];
   if(deep)gate(...longest[Math.floor(longest.length*(.38+.08*(i%4)))],i+3);
   const loot=[longest.at(-1)];
   if(deep)loot.push(ends[1]?.at(-1)||longest[Math.floor(longest.length*.22)]);
   for(const [u,v] of loot){rows[v][u]="C";treasure[u+","+v]=deep?"shard":"tonic";}
   return orient({...f,map:rows.map(row=>row.join("")),treasure,faults,wing:start});
 }
 function gateKey(f,key){return f.gate===key?"gate":"gate:"+key;}
 function make(r,n){
   const [host,,levels]=routes[r],w=11+2*((n+r)%4),h=11+2*(n%3);
   let seed=181+host*123+n*931;
   const roll=k=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*k);};
   const grid=Array.from({length:h},()=>Array(w).fill("#"));
   const origin=[1,h-2],nodes=[],ends=[];
   function visit(x,y,path){
     grid[y][x]=".";nodes.push(path);
     const dirs=[[2,0],[0,-2],[-2,0],[0,2]];
     let count=0;
     while(dirs.length){
       const [a,b]=dirs.splice(roll(dirs.length),1)[0],u=x+a,v=y+b;
       if(grid[v]?.[u]!=="#")continue;
       count++;grid[y+b/2][x+a/2]=".";
       visit(u,v,[...path,[x+a/2,y+b/2],[u,v]]);
     }
     if(!count)ends.push(path);
   }
   visit(...origin,[origin]);
   const path=nodes.sort((a,b)=>b.length-a.length)[0],enemies={},obstacles={},treasure={};
   const put=([x,y],tile)=>grid[y][x]=tile;
   const at=p=>path[Math.floor((path.length-1)*p)];
   const gate=at(.48),chest=ends.find(p=>p!==path)?.at(-1)||at(.82);
   put(origin,"S");put(path.at(-1),"X");put(chest,"C");treasure[chest]="tonic";
   put(gate,"G");
   const guard=at(.72);put(guard,"E");
   enemies[guard]=["guard","slime","errbat","malware","wraith","blacksignal"][r];
   const rest=at(.27);put(rest,"R");
   if(r===5){
     const wall=at(.59),id=["P05","P08","P05","P08","P05"][n];
     put(wall,"Q");obstacles[wall]={...Object.values(window.Chapter.floors[0].obstacles).find(o=>o.id===id),id,axis:wall[0]===path[path.indexOf(wall)-1][0]?"y":"x"};
   }
   if((r===2||r===5)&&n===levels.length-1){
     const [x,y]=path.find(([x,y],j)=>j>1&&j<path.length-2&&(x===1||x===w-2||y===1||y===h-2)&&grid[y][x]===".");
     put([x===1?0:x===w-2?w-1:x,y===1&&x!==1&&x!==w-2?0:y===h-2&&x!==1&&x!==w-2?h-1:y],"Z");
   }
   // Keep the original gate key for pre-1.3 saves. Each extra seal has
   // its own progress, including the intermediate step of a two-spell lock.
   const code=levels[n],faults={[gate]:code};
   const choices=[[4,5,1],[6,7],[14,11],[9,6,13],[15,11],[15,4,14]][r];
   const add=(fraction,offset)=>{
     const spot=path.filter(([x,y])=>grid[y][x]==="."&&
       !Object.keys(faults).some(k=>{const [a,b]=k.split(",").map(Number);return Math.abs(a-x)+Math.abs(b-y)<3;}))
       .sort((a,b)=>Math.abs(path.indexOf(a)-fraction*path.length)-Math.abs(path.indexOf(b)-fraction*path.length))[0];
     if(!spot)throw Error("Missing branch gate");
     put(spot,"G");faults[spot]=choices[(n+offset)%choices.length];
   };
   add((r+n)%2?.18:.79,1);
   if((n+r)%3===1)add(.33,2);
   return orient({host,n,route:r,gate:String(gate),code,faults,tier:r,name:"B"+(host+1)+"F 分岐　"+(n+1)+" / "+levels.length,
     map:grid.map(a=>a.join("")),enemies,treasure,obstacles});
 }
 const maps=routes.flatMap((a,r)=>a[2].map((_,n)=>make(r,n)));
 return {routes,maps,extend,expand,gateKey,spells,hints};
})();
