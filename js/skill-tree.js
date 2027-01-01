"use strict";
window.SkillTree=(()=>{
const nodes=[
 {
  "id": "heat",
  "branch": "熱・相変化",
  "category": "physical",
  "tier": 1,
  "requires": []
 },
 {
  "id": "cool",
  "branch": "熱・相変化",
  "category": "physical",
  "tier": 1,
  "requires": []
 },
 {
  "id": "fire",
  "branch": "熱・相変化",
  "category": "physical",
  "tier": 2,
  "requires": [
   "heat"
  ]
 },
 {
  "id": "resistHeat",
  "branch": "熱・相変化",
  "category": "physical",
  "tier": 2,
  "requires": [
   "heat"
  ]
 },
 {
  "id": "resistCold",
  "branch": "熱・相変化",
  "category": "physical",
  "tier": 2,
  "requires": [
   "cool"
  ]
 },
 {
  "id": "sublime",
  "branch": "熱・相変化",
  "category": "physical",
  "tier": 3,
  "requires": [
   "heat",
   "cool"
  ]
 },
 {
  "id": "genLava",
  "branch": "熱・相変化",
  "category": "physical",
  "tier": 4,
  "requires": [
   "heat",
   "genMud"
  ]
 },
 {
  "id": "dry",
  "branch": "流体・生成",
  "category": "physical",
  "tier": 1,
  "requires": []
 },
 {
  "id": "water",
  "branch": "流体・生成",
  "category": "physical",
  "tier": 1,
  "requires": []
 },
 {
  "id": "air",
  "branch": "流体・生成",
  "category": "physical",
  "tier": 1,
  "requires": []
 },
 {
  "id": "genWater",
  "branch": "流体・生成",
  "category": "physical",
  "tier": 2,
  "requires": [
   "water",
   "cool"
  ]
 },
 {
  "id": "genFog",
  "branch": "流体・生成",
  "category": "physical",
  "tier": 3,
  "requires": [
   "genWater",
   "air"
  ]
 },
 {
  "id": "genSlime",
  "branch": "流体・生成",
  "category": "physical",
  "tier": 3,
  "requires": [
   "genWater",
   "genPlant"
  ]
 },
 {
  "id": "purify",
  "branch": "生命・浄化",
  "category": "physical",
  "tier": 1,
  "requires": []
 },
 {
  "id": "resistPoison",
  "branch": "生命・浄化",
  "category": "physical",
  "tier": 2,
  "requires": [
   "purify"
  ]
 },
 {
  "id": "antidote",
  "branch": "生命・浄化",
  "category": "physical",
  "tier": 2,
  "requires": [
   "purify",
   "resistPoison"
  ]
 },
 {
  "id": "genPlant",
  "branch": "生命・浄化",
  "category": "physical",
  "tier": 2,
  "requires": [
   "genWater",
   "purify"
  ]
 },
 {
  "id": "rot",
  "branch": "生命・浄化",
  "category": "physical",
  "tier": 3,
  "requires": [
   "genPlant"
  ]
 },
 {
  "id": "poison",
  "branch": "生命・浄化",
  "category": "physical",
  "tier": 3,
  "requires": [
   "rot",
   "purify"
  ]
 },
 {
  "id": "heal",
  "branch": "生命・浄化",
  "category": "physical",
  "tier": 2,
  "requires": [
   "purify"
  ]
 },
 {
  "id": "time",
  "branch": "生命・浄化",
  "category": "physical",
  "tier": 3,
  "requires": [
   "genPlant",
   "rot",
   "weather"
  ]
 },
 {
  "id": "weather",
  "branch": "構造・劣化",
  "category": "physical",
  "tier": 1,
  "requires": []
 },
 {
  "id": "harden",
  "branch": "構造・劣化",
  "category": "physical",
  "tier": 2,
  "requires": [
   "dry"
  ]
 },
 {
  "id": "genMud",
  "branch": "構造・劣化",
  "category": "physical",
  "tier": 3,
  "requires": [
   "weather"
  ]
 },
 {
  "id": "repair",
  "branch": "構造・劣化",
  "category": "physical",
  "tier": 3,
  "requires": [
   "harden",
   "detect"
  ]
 },
 {
  "id": "corrode",
  "branch": "構造・劣化",
  "category": "physical",
  "tier": 3,
  "requires": [
   "heat",
   "water"
  ]
 },
 {
  "id": "light",
  "branch": "光・知覚",
  "category": "physical",
  "tier": 1,
  "requires": []
 },
 {
  "id": "detect",
  "branch": "光・知覚",
  "category": "physical",
  "tier": 1,
  "requires": []
 },
 {
  "id": "night",
  "branch": "光・知覚",
  "category": "physical",
  "tier": 2,
  "requires": [
   "light",
   "detect"
  ]
 },
 {
  "id": "shade",
  "branch": "光・知覚",
  "category": "physical",
  "tier": 4,
  "requires": [
   "light"
  ]
 },
 {
  "id": "discharge",
  "branch": "電気・魔力",
  "category": "physical",
  "tier": 1,
  "requires": []
 },
 {
  "id": "barrier",
  "branch": "電気・魔力",
  "category": "physical",
  "tier": 1,
  "requires": []
 },
 {
  "id": "resistElectric",
  "branch": "電気・魔力",
  "category": "physical",
  "tier": 2,
  "requires": [
   "discharge"
  ]
 },
 {
  "id": "manaFeed",
  "branch": "電気・魔力",
  "category": "physical",
  "tier": 2,
  "requires": [
   "barrier"
  ]
 },
 {
  "id": "manaCut",
  "branch": "電気・魔力",
  "category": "physical",
  "tier": 2,
  "requires": [
   "barrier",
   "detect"
  ]
 },
 {
  "id": "manaDrain",
  "branch": "電気・魔力",
  "category": "physical",
  "tier": 3,
  "requires": [
   "manaFeed",
   "manaCut"
  ]
 },
 {
  "id": "manaDisrupt",
  "branch": "電気・魔力",
  "category": "physical",
  "tier": 3,
  "requires": [
   "manaDrain",
   "detect"
  ]
 },
 {
  "id": "analyze",
  "branch": "認識・解析",
  "category": "digital",
  "tier": 1,
  "requires": []
 },
 {
  "id": "spoof",
  "branch": "認識・解析",
  "category": "digital",
  "tier": 1,
  "requires": []
 },
 {
  "id": "decrypt",
  "branch": "認識・解析",
  "category": "digital",
  "tier": 2,
  "requires": [
   "analyze"
  ]
 },
 {
  "id": "reveal",
  "branch": "認識・解析",
  "category": "digital",
  "tier": 2,
  "requires": [
   "analyze"
  ]
 },
 {
  "id": "normalize",
  "branch": "認識・解析",
  "category": "digital",
  "tier": 2,
  "requires": [
   "analyze"
  ]
 },
 {
  "id": "interpolate",
  "branch": "認識・解析",
  "category": "digital",
  "tier": 3,
  "requires": [
   "analyze",
   "normalize"
  ]
 },
 {
  "id": "restore",
  "branch": "修復・保護",
  "category": "digital",
  "tier": 3,
  "requires": [
   "normalize",
   "interpolate"
  ]
 },
 {
  "id": "paramLock",
  "branch": "修復・保護",
  "category": "digital",
  "tier": 3,
  "requires": [
   "normalize",
   "analyze"
  ]
 },
 {
  "id": "coordLock",
  "branch": "座標・処理",
  "category": "digital",
  "tier": 2,
  "requires": [
   "analyze"
  ]
 },
 {
  "id": "overclock",
  "branch": "座標・処理",
  "category": "digital",
  "tier": 2,
  "requires": [
   "analyze"
  ]
 },
 {
  "id": "breakLoop",
  "branch": "座標・処理",
  "category": "digital",
  "tier": 3,
  "requires": [
   "analyze",
   "overclock"
  ]
 },
 {
  "id": "flush",
  "branch": "座標・処理",
  "category": "digital",
  "tier": 3,
  "requires": [
   "overclock",
   "breakLoop"
  ]
 },
 {
  "id": "deleteClone",
  "branch": "無効化・優先",
  "category": "digital",
  "tier": 3,
  "requires": [
   "breakLoop",
   "reveal"
  ]
 },
 {
  "id": "nullify",
  "branch": "無効化・優先",
  "category": "digital",
  "tier": 3,
  "requires": [
   "deleteClone",
   "normalize"
  ]
 },
 {
  "id": "priority",
  "branch": "無効化・優先",
  "category": "digital",
  "tier": 3,
  "requires": [
   "analyze",
   "normalize"
  ]
 },
 {
  "id": "cache",
  "branch": "参照・接続",
  "category": "digital",
  "tier": 3,
  "requires": [
   "analyze"
  ]
 },
 {
  "id": "link",
  "branch": "参照・接続",
  "category": "digital",
  "tier": 3,
  "requires": [
   "cache",
   "restore"
  ]
 },
 {
  "id": "replace",
  "branch": "禁術",
  "category": "forbidden",
  "tier": 4,
  "requires": [
   "heal"
  ]
 },
 {
  "id": "inject",
  "branch": "禁術",
  "category": "forbidden",
  "tier": 4,
  "requires": [
   "replace"
  ]
 },
 {
  "id": "ice",
  "branch": "熱・相変化",
  "tier": 2,
  "category": "physical",
  "requires": [
   "cool"
  ]
 },
 {
  "id": "electric",
  "branch": "電気・魔力",
  "tier": 2,
  "category": "physical",
  "requires": [
   "discharge"
  ]
 },
 {
  "id": "thunder",
  "branch": "電気・魔力",
  "tier": 3,
  "category": "physical",
  "requires": [
   "electric"
  ]
 },
 {
  "id": "scatter",
  "branch": "流体・生成",
  "tier": 2,
  "category": "physical",
  "requires": [
   "air"
  ]
 },
 {
  "id": "unweave",
  "branch": "認識・解析",
  "tier": 3,
  "category": "digital",
  "requires": [
   "normalize"
  ]
 },
 {
  "id": "might",
  "branch": "電気・魔力",
  "tier": 2,
  "category": "physical",
  "requires": [
   "barrier"
  ]
 },
 {
  "id": "weaken",
  "branch": "電気・魔力",
  "tier": 3,
  "category": "physical",
  "requires": [
   "might"
  ]
 },
 {
  "id": "haste",
  "branch": "生命・浄化",
  "tier": 4,
  "category": "physical",
  "requires": [
   "time"
  ]
 },
 {
  "id": "slow",
  "branch": "生命・浄化",
  "tier": 4,
  "category": "physical",
  "requires": [
   "time"
  ]
 }
];
const byId=Object.fromEntries(nodes.map(n=>[n.id,n]));
const names={ice:"アイスニードル",thunder:"サンダーボルト",scatter:"裂帛の風",unweave:"解紋の糸",might:"パワーアップ",weaken:"パワーダウン",haste:"ヘイスト",slow:"スロウ",replace:'エクストラクト',inject:'インプラント'};
const name=id=>names[id]||Environment.spells[id]?.[0]||id;
const missing=(id,learned)=>byId[id].requires.filter(x=>!learned.has(x));
function learn(id,learned){if(!byId[id]||learned.has(id)||missing(id,learned).length)return false;learned.add(id);return true;}
function learnAll(learned){let changed=true;while(changed){changed=false;for(const n of nodes)if(learn(n.id,learned))changed=true;}return learned;}
const layouts={"all":{"width":1519,"height":2967,"positions":{"heat":[322,2679],"cool":[322,2370],"fire":[541,2679],"resistHeat":[541,2774],"resistCold":[541,2299],"sublime":[541,2584],"genLava":[541,2869],"genMud":[322,2869],"weather":[103,2906],"dry":[103,1283],"water":[322,2228],"air":[541,2062],"genWater":[541,2204],"genFog":[760,2228],"genSlime":[979,2274],"genPlant":[760,2133],"purify":[541,1888],"resistPoison":[760,1888],"antidote":[979,1803],"rot":[979,2095],"poison":[1198,2019],"heal":[760,1793],"time":[1198,2170],"harden":[322,1283],"repair":[541,1303],"detect":[322,1378],"corrode":[541,2489],"light":[322,1150],"night":[541,1208],"shade":[541,1112],"discharge":[103,970],"barrier":[322,1548],"resistElectric":[322,923],"manaFeed":[541,1548],"manaCut":[541,1453],"manaDrain":[760,1453],"manaDisrupt":[979,1416],"analyze":[103,376],"spoof":[760,113],"decrypt":[322,59],"reveal":[541,284],"normalize":[322,569],"interpolate":[541,773],"restore":[760,733],"paramLock":[541,473],"coordLock":[322,413],"overclock":[322,209],"breakLoop":[541,134],"flush":[760,209],"deleteClone":[760,304],"nullify":[979,631],"priority":[541,379],"cache":[760,838],"link":[979,733],"replace":[979,304],"inject":[1198,631],"ice":[541,2394],"electric":[322,1018],"thunder":[541,1018],"scatter":[760,2038],"unweave":[541,569],"might":[541,1643],"weaken":[760,1643],"haste":[1417,2122],"slow":[1417,2217]},"edges":[["heat","fire","M401,2679 C417,2679 435,2679 452,2679"],["heat","resistHeat","M401,2713 C418,2720 436,2728 453,2735"],["heat","sublime","M401,2644 C418,2637 436,2629 453,2622"],["heat","genLava","M352,2713 C379,2744 420,2788 462,2822 465,2824 468,2826 471,2828"],["heat","corrode","M353,2644 C379,2613 421,2569 462,2537 465,2534 468,2532 472,2529"],["cool","resistCold","M401,2344 C418,2339 435,2333 452,2327"],["cool","sublime","M346,2404 C372,2440 415,2497 462,2537 465,2539 467,2541 470,2543"],["cool","genWater","M361,2335 C388,2310 426,2278 462,2252 466,2249 469,2246 473,2244"],["cool","ice","M401,2378 C417,2380 435,2382 452,2384"],["genMud","genLava","M401,2869 C417,2869 435,2869 452,2869"],["weather","genMud","M182,2892 C198,2889 216,2886 233,2884"],["weather","time","M182,2916 C269,2928 414,2944 540,2944 540,2944 540,2944 761,2944 1098,2944 1177,2379 1193,2214"],["dry","harden","M182,1283 C198,1283 216,1283 233,1283"],["water","genWater","M401,2219 C417,2217 435,2215 452,2213"],["water","corrode","M355,2262 C370,2280 387,2301 401,2323 434,2372 421,2398 462,2442 464,2443 466,2445 468,2447"],["air","genFog","M579,2096 C606,2121 645,2154 681,2181 684,2183 687,2185 691,2187"],["air","scatter","M620,2053 C636,2051 654,2049 671,2047"],["genWater","genFog","M620,2212 C636,2214 654,2216 671,2218"],["genWater","genSlime","M602,2238 C632,2255 665,2272 681,2276 750,2292 830,2290 890,2285"],["genWater","genPlant","M620,2178 C637,2173 654,2167 671,2161"],["genPlant","genSlime","M818,2167 C825,2172 832,2176 839,2181 865,2197 894,2217 919,2233"],["genPlant","rot","M839,2119 C856,2116 873,2113 890,2110"],["genPlant","time","M839,2139 C915,2146 1029,2155 1108,2162"],["purify","genPlant","M564,1922 C596,1972 653,2060 681,2086 683,2088 685,2090 688,2091"],["purify","resistPoison","M620,1888 C636,1888 654,1888 671,1888"],["purify","antidote","M564,1853 C588,1818 629,1767 681,1746 752,1716 839,1739 901,1764"],["purify","poison","M620,1917 C640,1924 661,1930 681,1936 829,1973 1005,1997 1109,2009"],["purify","heal","M620,1853 C637,1846 655,1838 672,1831"],["resistPoison","antidote","M839,1857 C856,1850 874,1843 891,1837"],["rot","poison","M1058,2067 C1075,2061 1092,2055 1109,2049"],["rot","time","M1058,2122 C1075,2127 1092,2133 1109,2139"],["time","haste","M1277,2152 C1294,2149 1311,2145 1328,2141"],["time","slow","M1277,2186 C1294,2190 1311,2194 1328,2197"],["harden","repair","M401,1290 C417,1291 435,1293 452,1294"],["detect","repair","M401,1351 C418,1345 435,1339 452,1333"],["detect","night","M385,1343 C391,1339 396,1335 401,1331 433,1302 430,1284 462,1256 465,1253 468,1251 471,1248"],["detect","manaCut","M401,1405 C418,1410 435,1416 452,1422"],["detect","manaDisrupt","M401,1381 C502,1386 684,1396 839,1406 855,1407 873,1408 889,1409"],["light","night","M401,1170 C418,1175 435,1180 452,1184"],["light","shade","M401,1136 C417,1133 435,1130 452,1128"],["discharge","resistElectric","M182,953 C199,949 216,945 233,942"],["discharge","electric","M182,987 C199,990 216,994 233,998"],["barrier","manaFeed","M401,1548 C417,1548 435,1548 452,1548"],["barrier","manaCut","M401,1513 C418,1506 436,1498 453,1491"],["barrier","might","M401,1582 C418,1589 436,1597 453,1604"],["manaFeed","manaDrain","M620,1513 C637,1506 655,1498 672,1491"],["manaCut","manaDrain","M620,1453 C636,1453 654,1453 671,1453"],["manaDrain","manaDisrupt","M839,1439 C855,1436 873,1433 890,1431"],["analyze","decrypt","M116,341 C136,288 181,184 243,113 247,109 252,104 257,100"],["analyze","reveal","M182,357 C202,353 223,348 243,344 313,328 393,312 452,301"],["analyze","normalize","M139,410 C166,437 206,476 243,508 251,514 259,521 267,527"],["analyze","interpolate","M117,410 C137,461 180,555 243,616 303,673 388,715 452,741"],["analyze","paramLock","M148,410 C174,428 209,449 243,460 311,480 392,483 452,481"],["analyze","coordLock","M182,389 C198,392 216,395 233,397"],["analyze","overclock","M145,341 C173,318 210,289 243,264 249,259 256,254 262,249"],["analyze","breakLoop","M115,341 C134,291 175,202 243,161 305,123 389,118 452,122"],["analyze","priority","M182,368 C202,367 223,365 243,365 313,362 331,361 401,365 417,365 435,367 451,368"],["analyze","cache","M109,410 C121,478 156,631 243,722 355,837 555,849 671,845"],["spoof","replace","M822,148 C828,152 834,156 839,161 877,191 916,231 942,261"],["reveal","deleteClone","M620,291 C636,292 654,294 671,295"],["normalize","interpolate","M352,603 C379,635 421,682 462,718 467,722 473,727 479,732"],["normalize","restore","M365,603 C391,623 427,648 462,664 529,693 610,711 671,721"],["normalize","paramLock","M401,534 C418,527 436,519 453,512"],["normalize","nullify","M401,599 C421,606 442,612 462,616 610,642 786,640 890,636"],["normalize","priority","M352,534 C379,503 420,459 462,426 465,423 468,421 471,419"],["normalize","unweave","M401,569 C417,569 435,569 452,569"],["interpolate","restore","M620,758 C637,755 654,752 671,749"],["restore","link","M839,733 C855,733 873,733 890,733"],["overclock","breakLoop","M401,182 C418,176 435,170 452,164"],["overclock","flush","M401,209 C477,209 591,209 670,209"],["breakLoop","flush","M620,161 C637,166 654,172 671,178"],["breakLoop","deleteClone","M578,168 C605,194 644,228 681,256 685,258 688,261 692,263"],["breakLoop","inject","M598,99 C622,86 652,72 681,66 749,50 773,41 839,66 960,111 985,150 1058,256 1132,362 1172,512 1188,586"],["deleteClone","nullify","M784,338 C824,398 906,522 949,587"],["deleteClone","replace","M839,304 C855,304 873,304 890,304"],["nullify","inject","M1058,631 C1074,631 1092,631 1109,631"],["priority","replace","M620,376 C681,373 766,366 839,351 856,347 873,342 890,337"],["cache","link","M832,803 C853,793 876,782 898,771"],["link","inject","M1053,698 C1073,689 1094,679 1114,669"],["electric","thunder","M401,1018 C417,1018 435,1018 452,1018"],["might","weaken","M620,1643 C636,1643 654,1643 671,1643"]]},"physical":{"width":1519,"height":2103,"positions":{"heat":[322,1815],"cool":[322,1482],"fire":[541,1815],"resistHeat":[541,1910],"resistCold":[541,1435],"sublime":[541,1720],"genLava":[541,2005],"genMud":[322,2005],"weather":[103,2042],"dry":[103,419],"water":[322,1340],"air":[541,1198],"genWater":[541,1340],"genFog":[760,1364],"genSlime":[979,1410],"genPlant":[760,1269],"purify":[541,1024],"resistPoison":[760,1024],"antidote":[979,939],"rot":[979,1232],"poison":[1198,1156],"heal":[760,929],"time":[1198,1307],"harden":[322,419],"repair":[541,439],"detect":[322,514],"corrode":[541,1625],"light":[322,286],"night":[541,344],"shade":[541,248],"discharge":[103,107],"barrier":[322,684],"resistElectric":[322,59],"manaFeed":[541,684],"manaCut":[541,589],"manaDrain":[760,589],"manaDisrupt":[979,552],"ice":[541,1530],"electric":[322,154],"thunder":[541,154],"scatter":[760,1174],"might":[541,779],"weaken":[760,779],"haste":[1417,1259],"slow":[1417,1354]},"edges":[["heat","fire","M401,1815 C417,1815 435,1815 452,1815"],["heat","resistHeat","M401,1849 C418,1856 436,1864 453,1871"],["heat","sublime","M401,1780 C418,1773 436,1765 453,1758"],["heat","genLava","M352,1849 C379,1880 420,1924 462,1958 465,1960 468,1962 471,1964"],["heat","corrode","M353,1780 C379,1749 421,1705 462,1673 465,1670 468,1668 472,1665"],["cool","resistCold","M401,1465 C418,1461 435,1457 452,1454"],["cool","sublime","M342,1516 C366,1557 411,1626 462,1673 464,1675 467,1677 469,1679"],["cool","genWater","M373,1447 C399,1429 432,1407 462,1388 466,1385 470,1382 474,1380"],["cool","ice","M401,1499 C418,1502 435,1506 452,1510"],["genMud","genLava","M401,2005 C417,2005 435,2005 452,2005"],["weather","genMud","M182,2028 C198,2025 216,2022 233,2020"],["weather","time","M182,2052 C269,2064 414,2080 540,2080 540,2080 540,2080 761,2080 1098,2080 1177,1517 1193,1352"],["dry","harden","M182,419 C198,419 216,419 233,419"],["water","genWater","M401,1340 C417,1340 435,1340 452,1340"],["water","corrode","M356,1374 C371,1392 388,1413 401,1435 437,1494 417,1525 462,1578 464,1579 465,1581 467,1583"],["air","genFog","M579,1232 C606,1257 645,1290 681,1317 684,1319 687,1321 691,1323"],["air","scatter","M620,1189 C636,1187 654,1185 671,1183"],["genWater","genFog","M620,1348 C636,1350 654,1352 671,1354"],["genWater","genSlime","M602,1374 C632,1391 665,1408 681,1412 750,1428 830,1426 890,1421"],["genWater","genPlant","M620,1314 C637,1309 654,1303 671,1297"],["genPlant","genSlime","M818,1303 C825,1308 832,1312 839,1317 865,1333 894,1353 919,1369"],["genPlant","rot","M839,1255 C855,1252 873,1249 890,1247"],["genPlant","time","M839,1275 C915,1282 1029,1292 1108,1299"],["purify","genPlant","M564,1058 C596,1108 653,1196 681,1222 683,1224 685,1226 688,1227"],["purify","resistPoison","M620,1024 C636,1024 654,1024 671,1024"],["purify","antidote","M564,989 C588,954 629,903 681,882 752,852 839,875 901,900"],["purify","poison","M620,1053 C640,1060 661,1066 681,1072 829,1109 1005,1133 1109,1146"],["purify","heal","M620,989 C637,982 655,974 672,967"],["resistPoison","antidote","M839,993 C856,986 874,979 891,973"],["rot","poison","M1058,1204 C1075,1198 1092,1192 1109,1186"],["rot","time","M1058,1259 C1075,1264 1092,1270 1109,1276"],["time","haste","M1277,1289 C1294,1286 1311,1282 1328,1278"],["time","slow","M1277,1323 C1294,1327 1311,1331 1328,1334"],["harden","repair","M401,426 C417,427 435,429 452,430"],["detect","repair","M401,487 C418,481 435,475 452,469"],["detect","night","M384,479 C390,475 396,470 401,466 433,437 430,419 462,391 464,388 467,386 470,384"],["detect","manaCut","M401,541 C418,546 435,552 452,558"],["detect","manaDisrupt","M401,517 C502,522 684,530 839,541 855,542 873,543 889,544"],["light","night","M401,306 C418,311 435,316 452,320"],["light","shade","M401,272 C417,269 435,266 452,264"],["discharge","resistElectric","M182,89 C199,86 216,82 233,78"],["discharge","electric","M182,123 C199,127 216,131 233,134"],["barrier","manaFeed","M401,684 C417,684 435,684 452,684"],["barrier","manaCut","M401,649 C418,642 436,634 453,627"],["barrier","might","M401,718 C418,725 436,733 453,740"],["manaFeed","manaDrain","M620,649 C637,642 655,634 672,627"],["manaCut","manaDrain","M620,589 C636,589 654,589 671,589"],["manaDrain","manaDisrupt","M839,575 C855,572 873,569 890,567"],["electric","thunder","M401,154 C417,154 435,154 452,154"],["might","weaken","M620,779 C636,779 654,779 671,779"]]},"digital":{"width":1081,"height":864,"positions":{"analyze":[103,364],"spoof":[103,269],"decrypt":[322,58],"reveal":[541,261],"normalize":[322,523],"interpolate":[541,411],"restore":[760,561],"paramLock":[541,711],"coordLock":[322,727],"overclock":[322,153],"breakLoop":[541,166],"flush":[760,129],"deleteClone":[760,261],"nullify":[979,313],"priority":[541,806],"cache":[760,383],"link":[979,459],"unweave":[541,561]},"edges":[["analyze","decrypt","M170,330 C175,326 179,322 182,317 242,240 183,183 243,106 244,104 246,102 247,100"],["analyze","reveal","M182,335 C202,328 223,322 243,316 312,298 392,284 452,274"],["analyze","normalize","M151,399 C185,424 230,457 265,483"],["analyze","interpolate","M182,373 C258,381 372,393 451,402"],["analyze","paramLock","M119,399 C141,445 184,524 243,571 302,618 333,600 401,632 426,644 452,658 475,672"],["analyze","coordLock","M113,399 C130,460 172,587 243,672 247,677 252,682 256,686"],["analyze","overclock","M168,330 C173,326 178,322 182,317 221,278 206,250 243,208 247,204 252,199 257,195"],["analyze","breakLoop","M162,330 C168,326 175,322 182,317 209,301 214,294 243,279 311,246 392,215 452,195"],["analyze","priority","M112,399 C128,457 167,572 243,634 299,681 341,639 401,680 438,705 429,730 462,759 464,762 467,764 470,766"],["analyze","cache","M182,361 C284,358 465,354 620,364 636,366 654,367 671,370"],["reveal","deleteClone","M620,261 C636,261 654,261 671,261"],["normalize","interpolate","M390,489 C413,477 440,463 464,451"],["normalize","restore","M372,558 C404,580 443,604 462,609 530,629 551,621 620,609 637,607 654,602 671,597"],["normalize","paramLock","M377,558 C385,565 394,571 401,578 433,609 430,626 462,656 467,661 472,666 478,670"],["normalize","nullify","M401,515 C526,500 763,467 839,431 878,413 914,381 940,355"],["normalize","priority","M350,558 C366,579 386,607 401,632 433,686 420,713 462,759 464,761 466,763 468,765"],["normalize","unweave","M401,537 C418,540 435,543 452,546"],["interpolate","restore","M592,446 C624,468 667,498 700,521"],["restore","link","M834,527 C854,518 875,508 895,498"],["overclock","breakLoop","M401,158 C417,159 435,160 452,161"],["overclock","flush","M401,130 C421,125 442,121 462,118 532,110 612,113 671,119"],["breakLoop","flush","M620,153 C636,150 654,147 671,145"],["breakLoop","deleteClone","M620,201 C637,208 655,216 672,223"],["deleteClone","nullify","M839,280 C856,284 873,288 890,292"],["cache","link","M839,411 C856,417 873,423 890,429"]]},"forbidden":{"width":1301,"height":574,"positions":{"replace":[979,398],"priority":[541,418],"deleteClone":[760,323],"spoof":[760,473],"analyze":[103,319],"normalize":[322,244],"breakLoop":[541,516],"reveal":[541,323],"overclock":[322,448],"inject":[1198,280],"nullify":[979,280],"link":[979,163],"cache":[322,59],"restore":[760,163],"interpolate":[541,118]},"edges":[["priority","replace","M620,414 C696,410 810,405 889,402"],["deleteClone","replace","M839,349 C856,355 873,361 890,367"],["deleteClone","nullify","M839,307 C856,304 873,300 890,297"],["spoof","replace","M839,446 C856,440 873,434 890,428"],["analyze","priority","M182,336 C258,353 373,380 452,397"],["analyze","normalize","M182,292 C199,286 216,280 233,274"],["analyze","breakLoop","M120,353 C141,395 184,464 243,496 307,529 390,532 452,528"],["analyze","reveal","M182,319 C258,320 372,321 451,322"],["analyze","overclock","M162,353 C190,370 224,390 254,408"],["analyze","cache","M125,284 C151,244 196,177 243,126 251,117 260,108 269,100"],["analyze","interpolate","M135,284 C161,256 201,219 243,197 309,162 391,142 452,131"],["normalize","priority","M357,278 C384,305 424,342 462,370 465,373 468,375 471,377"],["normalize","nullify","M401,248 C524,255 761,268 890,275"],["normalize","restore","M401,229 C477,215 592,194 671,179"],["normalize","interpolate","M383,209 C410,193 443,174 471,158"],["breakLoop","deleteClone","M599,481 C606,476 614,471 620,466 658,435 696,395 723,365"],["breakLoop","inject","M620,525 C728,535 926,536 1058,446 1105,413 1146,360 1171,323"],["reveal","deleteClone","M620,323 C636,323 654,323 671,323"],["overclock","breakLoop","M401,472 C418,477 435,483 452,488"],["nullify","inject","M1058,280 C1074,280 1092,280 1109,280"],["link","inject","M1044,197 C1069,211 1098,226 1124,240"],["cache","link","M401,58 C461,59 546,62 620,71 719,82 743,88 839,115 856,119 873,125 890,130"],["restore","link","M839,163 C855,163 873,163 890,163"],["interpolate","restore","M620,134 C637,138 654,141 671,145"]]}};
for(const layout of Object.values(layouts)){
 layout.edges=layout.edges.filter(([,to])=>to!=="replace"&&to!=="inject");
 for(const [a,b] of [["heal","replace"],["replace","inject"]]){
   const start=layout.positions[a],end=layout.positions[b];
   if(start&&end)layout.edges.push([a,b,"M"+(start[0]+80)+","+(start[1]+34)+" L"+(end[0]+80)+","+(end[1]+34)]);
 }
}
layouts.forbidden={width:875,height:135,positions:{purify:[20,32],heal:[235,32],replace:[450,32],inject:[665,32]},edges:[["purify","heal","M180,66 H235"],["heal","replace","M395,66 H450"],["replace","inject","M610,66 H665"]]};
return {nodes,byId,name,missing,learn,learnAll,layouts};
})();
