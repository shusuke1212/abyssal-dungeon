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
  "tier": 3,
  "requires": [
   "antidote",
   "repair"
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
   "priority",
   "deleteClone",
   "spoof"
  ]
 },
 {
  "id": "inject",
  "branch": "禁術",
  "category": "forbidden",
  "tier": 4,
  "requires": [
   "nullify",
   "breakLoop",
   "link"
  ]
 }
];
const byId=Object.fromEntries(nodes.map(n=>[n.id,n]));
const names={poison:'毒生成',replace:'エクストラクト',inject:'インプラント'};
const name=id=>names[id]||Environment.spells[id]?.[0]||id;
const missing=(id,learned)=>byId[id].requires.filter(x=>!learned.has(x));
function learn(id,learned){if(!byId[id]||learned.has(id)||missing(id,learned).length)return false;learned.add(id);return true;}
function learnAll(learned){let changed=true;while(changed){changed=false;for(const n of nodes)if(learn(n.id,learned))changed=true;}return learned;}
const layouts={"all":{"width":1269,"height":2249,"positions":{"heat":[104,1044],"cool":[104,1294],"fire":[316,883],"resistHeat":[316,972],"resistCold":[316,1294],"sublime":[316,1205],"genLava":[1165,1099],"dry":[316,1777],"water":[104,1428],"air":[316,1115],"genWater":[316,1473],"genFog":[528,1187],"genSlime":[740,1348],"purify":[316,1589],"resistPoison":[528,1688],"antidote":[740,1688],"genPlant":[528,1473],"rot":[740,1491],"poison":[953,1536],"heal":[953,1733],"time":[953,1419],"weather":[740,1196],"harden":[528,1777],"genMud":[953,1155],"repair":[740,1777],"corrode":[316,1384],"light":[528,2153],"detect":[528,2010],"night":[740,2099],"shade":[740,2189],"discharge":[104,793],"barrier":[528,1885],"resistElectric":[316,793],"manaFeed":[740,1867],"manaCut":[740,1956],"manaDrain":[953,1956],"manaDisrupt":[1165,1992],"analyze":[104,400],"spoof":[740,60],"decrypt":[316,96],"reveal":[528,132],"normalize":[316,579],"interpolate":[528,650],"restore":[740,620],"paramLock":[528,454],"coordLock":[316,436],"overclock":[316,292],"breakLoop":[528,221],"flush":[740,292],"deleteClone":[740,149],"nullify":[953,409],"priority":[528,364],"cache":[740,718],"link":[953,620],"replace":[953,149],"inject":[1165,409]},"edges":[["heat","fire","M 143,1012 C 182,977 240,927 240,927 C 240,927 244,925 250,922"],["heat","resistHeat","M 180,1018 C 196,1013 212,1007 228,1002"],["heat","sublime","M 143,1076 C 182,1110 240,1160 240,1160 C 240,1160 244,1162 250,1166"],["heat","genLava","M 180,1044 C 301,1044 527,1044 527,1044 C 527,1044 527,1044 742,1044 C 742,1044 952,1071 1076,1087"],["heat","corrode","M 120,1076 C 155,1152 240,1339 240,1339 C 240,1339 244,1341 250,1345"],["cool","resistCold","M 180,1294 C 196,1294 212,1294 227,1294"],["cool","sublime","M 180,1262 C 196,1256 212,1249 228,1242"],["cool","genWater","M 138,1326 C 177,1366 240,1428 240,1428 C 240,1428 244,1431 250,1434"],["dry","harden","M 392,1777 C 408,1777 424,1777 439,1777"],["water","genWater","M 180,1444 C 196,1448 212,1451 227,1454"],["water","corrode","M 180,1412 C 196,1409 212,1406 227,1402"],["air","genFog","M 392,1141 C 408,1146 424,1152 440,1157"],["genWater","genFog","M 371,1441 C 383,1434 392,1428 392,1428 C 392,1428 464,1300 503,1230"],["genWater","genSlime","M 392,1448 C 423,1438 452,1428 452,1428 C 452,1428 567,1396 651,1373"],["genWater","genPlant","M 392,1473 C 408,1473 424,1473 439,1473"],["purify","resistPoison","M 386,1622 C 406,1631 427,1641 447,1650"],["purify","antidote","M 392,1603 C 477,1619 604,1643 604,1643 C 604,1643 626,1650 652,1659"],["purify","genPlant","M 375,1557 C 401,1543 431,1526 458,1511"],["purify","poison","M 393,1583 C 510,1573 738,1554 863,1543"],["resistPoison","antidote","M 605,1688 C 620,1688 636,1688 651,1688"],["antidote","heal","M 817,1704 C 832,1707 848,1710 863,1714"],["genPlant","genSlime","M 583,1441 C 611,1424 645,1404 674,1387"],["genPlant","rot","M 605,1480 C 620,1481 636,1482 651,1484"],["genPlant","time","M 604,1458 C 635,1452 664,1446 664,1446 C 664,1446 779,1436 863,1428"],["rot","poison","M 817,1507 C 832,1510 848,1514 863,1517"],["rot","time","M 817,1465 C 832,1460 848,1455 864,1449"],["weather","time","M 772,1228 C 809,1267 872,1335 912,1378"],["weather","genMud","M 817,1181 C 832,1178 848,1175 863,1172"],["harden","repair","M 605,1777 C 620,1777 636,1777 651,1777"],["genMud","genLava","M 1029,1135 C 1044,1131 1060,1126 1076,1122"],["repair","heal","M 817,1761 C 832,1758 848,1755 863,1751"],["light","night","M 605,2134 C 620,2130 636,2126 652,2122"],["light","shade","M 605,2166 C 620,2168 636,2171 651,2174"],["detect","repair","M 560,1978 C 580,1955 604,1929 604,1929 C 604,1929 664,1822 664,1822 C 664,1822 668,1820 674,1816"],["detect","night","M 605,2042 C 620,2048 636,2055 652,2062"],["detect","manaCut","M 605,1991 C 620,1987 636,1983 652,1979"],["detect","manaDisrupt","M 605,2008 C 744,2006 1028,2001 1028,2001 C 1028,2001 1050,1999 1076,1998"],["discharge","resistElectric","M 180,793 C 196,793 212,793 227,793"],["barrier","manaFeed","M 605,1878 C 620,1877 636,1876 651,1874"],["barrier","manaCut","M 605,1910 C 620,1915 636,1921 652,1926"],["manaFeed","manaDrain","M 817,1899 C 832,1905 849,1912 864,1919"],["manaCut","manaDrain","M 817,1956 C 832,1956 848,1956 863,1956"],["manaDrain","manaDisrupt","M 1029,1969 C 1044,1972 1060,1974 1076,1977"],["analyze","decrypt","M 122,368 C 159,300 240,147 240,147 C 240,147 247,142 257,135"],["analyze","reveal","M 129,368 C 168,316 240,221 240,221 C 240,221 355,185 440,159"],["analyze","normalize","M 139,432 C 179,470 240,528 240,528 C 240,528 247,533 257,539"],["analyze","interpolate","M 125,432 C 162,494 240,623 240,623 C 240,623 355,634 439,642"],["analyze","paramLock","M 159,432 C 197,454 240,480 240,480 C 240,480 392,480 392,480 C 392,480 414,476 440,471"],["analyze","coordLock","M 180,413 C 196,415 212,418 227,421"],["analyze","overclock","M 168,368 C 191,356 217,343 241,330"],["analyze","breakLoop","M 134,368 C 173,323 240,248 240,248 C 240,248 355,237 439,229"],["analyze","priority","M 180,393 C 253,387 363,378 439,371"],["analyze","cache","M 123,432 C 159,498 240,645 240,645 C 240,645 452,695 452,695 C 452,695 567,704 651,711"],["spoof","replace","M 817,92 C 832,99 849,106 864,112"],["reveal","deleteClone","M 605,138 C 620,139 636,141 651,142"],["normalize","interpolate","M 392,604 C 408,610 424,615 440,620"],["normalize","restore","M 392,586 C 477,594 604,605 604,605 C 604,605 626,608 651,610"],["normalize","paramLock","M 371,546 C 399,530 433,510 462,492"],["normalize","nullify","M 393,559 C 511,527 738,466 864,432"],["normalize","priority","M 343,547 C 382,497 452,409 452,409 C 452,409 456,406 462,403"],["interpolate","restore","M 605,639 C 620,637 636,635 651,632"],["restore","link","M 817,620 C 832,620 848,620 863,620"],["overclock","breakLoop","M 392,267 C 408,262 424,256 440,251"],["overclock","flush","M 392,292 C 465,292 575,292 651,292"],["breakLoop","flush","M 605,246 C 620,252 636,257 652,263"],["breakLoop","deleteClone","M 605,195 C 620,190 636,184 652,179"],["breakLoop","inject","M 605,228 C 690,236 816,248 816,248 C 816,248 980,324 1082,371"],["deleteClone","nullify","M 768,182 C 805,228 875,314 917,366"],["deleteClone","replace","M 817,149 C 832,149 848,149 863,149"],["nullify","inject","M 1029,409 C 1044,409 1060,409 1076,409"],["priority","replace","M 605,357 C 690,349 816,337 816,337 C 816,337 881,248 920,192"],["cache","link","M 810,686 C 830,677 851,666 871,657"],["link","inject","M 986,588 C 1022,551 1082,490 1122,450"]]},"physical":{"width":1269,"height":1515,"positions":{"heat":[104,310],"cool":[104,561],"fire":[316,149],"resistHeat":[316,239],"resistCold":[316,561],"sublime":[316,471],"genLava":[1165,349],"dry":[316,1044],"water":[104,695],"air":[316,382],"genWater":[316,740],"genFog":[528,454],"genSlime":[740,614],"purify":[316,865],"resistPoison":[528,954],"antidote":[740,954],"genPlant":[528,740],"rot":[740,758],"poison":[953,802],"heal":[953,999],"time":[953,686],"weather":[740,462],"harden":[528,1044],"genMud":[953,424],"repair":[740,1044],"corrode":[316,650],"light":[528,1419],"detect":[528,1276],"night":[740,1366],"shade":[740,1455],"discharge":[104,60],"barrier":[528,1151],"resistElectric":[316,60],"manaFeed":[740,1133],"manaCut":[740,1223],"manaDrain":[953,1223],"manaDisrupt":[1165,1258]},"edges":[["heat","fire","M 143,278 C 182,244 240,194 240,194 C 240,194 244,192 250,188"],["heat","resistHeat","M 180,285 C 196,280 212,274 228,269"],["heat","sublime","M 143,342 C 182,377 240,427 240,427 C 240,427 244,429 250,433"],["heat","genLava","M 180,310 C 301,310 527,310 527,310 C 527,310 527,310 742,310 C 742,310 952,329 1076,341"],["heat","corrode","M 120,343 C 155,419 240,606 240,606 C 240,606 244,608 250,612"],["cool","resistCold","M 180,561 C 196,561 212,561 227,561"],["cool","sublime","M 180,529 C 196,522 212,515 228,508"],["cool","genWater","M 138,593 C 177,633 240,695 240,695 C 240,695 244,697 250,701"],["dry","harden","M 392,1044 C 408,1044 424,1044 439,1044"],["water","genWater","M 180,711 C 196,714 212,718 227,721"],["water","corrode","M 180,679 C 196,676 212,672 227,669"],["air","genFog","M 392,408 C 408,413 424,418 440,424"],["genWater","genFog","M 371,708 C 383,701 392,695 392,695 C 392,695 464,567 503,497"],["genWater","genSlime","M 392,715 C 423,705 452,695 452,695 C 452,695 567,663 651,639"],["genWater","genPlant","M 392,740 C 408,740 424,740 439,740"],["purify","resistPoison","M 392,897 C 408,904 424,911 440,917"],["purify","antidote","M 392,877 C 477,890 604,910 604,910 C 604,910 626,917 652,925"],["purify","genPlant","M 371,833 C 399,816 433,796 462,779"],["purify","poison","M 393,858 C 510,846 738,823 863,811"],["resistPoison","antidote","M 605,954 C 620,954 636,954 651,954"],["antidote","heal","M 817,970 C 832,974 848,977 863,980"],["genPlant","genSlime","M 583,707 C 611,691 645,671 674,653"],["genPlant","rot","M 605,746 C 620,747 636,749 651,750"],["genPlant","time","M 604,725 C 635,719 664,713 664,713 C 664,713 779,702 863,694"],["rot","poison","M 817,774 C 832,777 848,780 863,784"],["rot","time","M 817,732 C 832,727 848,721 864,716"],["weather","time","M 772,494 C 809,534 872,601 912,645"],["weather","genMud","M 817,449 C 832,446 848,443 863,440"],["harden","repair","M 605,1044 C 620,1044 636,1044 651,1044"],["genMud","genLava","M 1029,397 C 1044,392 1060,386 1076,380"],["repair","heal","M 817,1028 C 832,1025 848,1021 863,1018"],["light","night","M 605,1400 C 620,1396 636,1392 652,1388"],["light","shade","M 605,1432 C 620,1435 636,1438 651,1440"],["detect","repair","M 560,1244 C 580,1222 604,1196 604,1196 C 604,1196 664,1089 664,1089 C 664,1089 668,1086 674,1083"],["detect","night","M 605,1308 C 620,1315 636,1322 652,1329"],["detect","manaCut","M 605,1257 C 620,1253 636,1249 652,1245"],["detect","manaDisrupt","M 605,1275 C 744,1273 1028,1267 1028,1267 C 1028,1267 1050,1266 1076,1264"],["discharge","resistElectric","M 180,60 C 196,60 212,60 227,60"],["barrier","manaFeed","M 605,1145 C 620,1143 636,1142 651,1141"],["barrier","manaCut","M 605,1177 C 620,1182 636,1188 652,1193"],["manaFeed","manaDrain","M 817,1165 C 832,1172 849,1179 864,1186"],["manaCut","manaDrain","M 817,1223 C 832,1223 848,1223 863,1223"],["manaDrain","manaDisrupt","M 1029,1236 C 1044,1238 1060,1241 1076,1244"]]},"digital":{"width":1056,"height":746,"positions":{"analyze":[104,355],"spoof":[104,266],"decrypt":[316,60],"reveal":[528,257],"normalize":[316,471],"interpolate":[528,597],"restore":[740,614],"paramLock":[528,400],"coordLock":[316,668],"overclock":[316,149],"breakLoop":[528,167],"flush":[740,132],"deleteClone":[740,257],"nullify":[953,427],"priority":[528,686],"cache":[740,525],"link":[953,552]},"edges":[["analyze","decrypt","M 159,323 C 171,316 180,310 180,310 C 180,310 240,105 240,105 C 240,105 244,102 250,99"],["analyze","reveal","M 180,329 C 211,318 240,308 240,308 C 240,308 355,287 439,272"],["analyze","normalize","M 163,387 C 189,401 219,418 246,433"],["analyze","interpolate","M 132,387 C 172,434 240,516 240,516 C 240,516 355,548 439,572"],["analyze","paramLock","M 180,363 C 253,371 363,382 439,391"],["analyze","coordLock","M 122,387 C 158,457 240,617 240,617 C 240,617 247,622 257,629"],["analyze","overclock","M 159,323 C 171,316 180,310 180,310 C 180,310 240,200 240,200 C 240,200 247,196 257,189"],["analyze","breakLoop","M 159,323 C 197,301 240,275 240,275 C 240,275 355,231 440,200"],["analyze","priority","M 126,387 C 163,446 240,566 240,566 C 240,566 392,623 392,623 C 392,623 417,635 446,648"],["analyze","cache","M 181,355 C 320,355 604,355 604,355 C 604,355 666,432 706,483"],["reveal","deleteClone","M 605,257 C 620,257 636,257 651,257"],["normalize","interpolate","M 371,504 C 399,520 433,540 462,558"],["normalize","restore","M 392,492 C 477,516 604,552 604,552 C 604,552 630,564 658,577"],["normalize","paramLock","M 392,446 C 408,441 424,435 440,430"],["normalize","nullify","M 393,466 C 510,458 738,442 863,433"],["normalize","priority","M 343,503 C 382,553 452,641 452,641 C 452,641 456,644 462,647"],["interpolate","restore","M 605,603 C 620,604 636,606 651,607"],["restore","link","M 817,592 C 832,588 848,583 864,578"],["overclock","breakLoop","M 392,156 C 408,157 424,158 439,160"],["overclock","flush","M 392,134 C 423,128 452,123 452,123 C 452,123 604,123 604,123 C 604,123 626,124 651,126"],["breakLoop","flush","M 605,154 C 620,152 636,149 651,146"],["breakLoop","deleteClone","M 605,199 C 620,206 636,213 652,220"],["deleteClone","nullify","M 781,289 C 815,316 865,357 902,386"],["cache","link","M 817,535 C 832,537 848,539 863,541"]]},"forbidden":{"width":1269,"height":553,"positions":{"analyze":[104,314],"spoof":[740,457],"reveal":[528,314],"normalize":[316,243],"interpolate":[528,117],"restore":[740,162],"overclock":[316,493],"breakLoop":[528,493],"deleteClone":[740,314],"nullify":[953,273],"priority":[528,404],"cache":[316,60],"link":[953,162],"replace":[953,386],"inject":[1165,273]},"edges":[["analyze","reveal","M 180,314 C 253,314 363,314 439,314"],["analyze","normalize","M 180,289 C 196,283 212,278 228,272"],["analyze","interpolate","M 143,282 C 182,248 240,198 240,198 C 240,198 355,166 439,142"],["analyze","overclock","M 139,346 C 179,384 240,442 240,442 C 240,442 247,447 257,454"],["analyze","breakLoop","M 169,346 C 204,364 240,382 240,382 C 240,382 355,427 440,459"],["analyze","priority","M 180,330 C 253,345 363,369 439,385"],["analyze","cache","M 130,282 C 169,231 240,138 240,138 C 240,138 257,120 275,102"],["spoof","replace","M 817,432 C 832,426 848,421 864,416"],["reveal","deleteClone","M 605,314 C 620,314 636,314 651,314"],["normalize","interpolate","M 371,210 C 399,194 433,174 462,156"],["normalize","restore","M 392,228 C 465,215 575,194 651,179"],["normalize","nullify","M 393,246 C 510,252 738,263 863,269"],["normalize","priority","M 355,275 C 395,309 452,359 452,359 C 452,359 456,361 462,365"],["interpolate","restore","M 605,133 C 620,137 636,140 651,143"],["restore","link","M 817,162 C 832,162 848,162 863,162"],["overclock","breakLoop","M 392,493 C 408,493 424,493 439,493"],["breakLoop","deleteClone","M 583,461 C 595,454 604,448 604,448 C 604,448 658,395 698,356"],["breakLoop","inject","M 604,498 C 635,500 664,502 664,502 C 664,502 816,502 816,502 C 816,502 1028,430 1028,430 C 1028,430 1087,362 1127,316"],["deleteClone","nullify","M 817,300 C 832,297 848,293 863,290"],["deleteClone","replace","M 817,340 C 832,345 848,351 864,356"],["nullify","inject","M 1029,273 C 1044,273 1060,273 1076,273"],["priority","replace","M 604,400 C 677,397 787,393 863,390"],["cache","link","M 392,63 C 477,67 604,73 604,73 C 604,73 816,117 816,117 C 816,117 838,125 864,133"],["link","inject","M 1014,194 C 1038,207 1066,222 1092,235"]]}};
return {nodes,byId,name,missing,learn,learnAll,layouts};
})();
