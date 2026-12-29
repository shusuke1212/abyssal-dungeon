"use strict";
window.PhysicalMaster=(()=>{
const data={
  "version": "0.1-draft",
  "properties": {
    "M01": {
      "key": "heatResistance",
      "name": "耐熱性",
      "group": "熱・水分"
    },
    "M02": {
      "key": "coldResistance",
      "name": "耐寒性",
      "group": "熱・水分"
    },
    "M03": {
      "key": "flammability",
      "name": "可燃性",
      "group": "熱・水分"
    },
    "M04": {
      "key": "waterContent",
      "name": "含水率",
      "group": "熱・水分"
    },
    "M05": {
      "key": "absorption",
      "name": "吸水性",
      "group": "熱・水分"
    },
    "M06": {
      "key": "waterDependence",
      "name": "水分依存性",
      "group": "熱・水分"
    },
    "M07": {
      "key": "thermalConductivity",
      "name": "熱伝導性",
      "group": "熱・水分"
    },
    "M08": {
      "key": "heatCapacity",
      "name": "熱容量",
      "group": "熱・水分"
    },
    "M09": {
      "key": "hardness",
      "name": "硬度",
      "group": "構造・力学"
    },
    "M10": {
      "key": "toughness",
      "name": "靭性",
      "group": "構造・力学"
    },
    "M11": {
      "key": "elasticity",
      "name": "弾性",
      "group": "構造・力学"
    },
    "M12": {
      "key": "structuralStrength",
      "name": "構造強度",
      "group": "構造・力学"
    },
    "M13": {
      "key": "density",
      "name": "密度",
      "group": "構造・力学"
    },
    "M14": {
      "key": "friction",
      "name": "摩擦性",
      "group": "構造・力学"
    },
    "M15": {
      "key": "adhesion",
      "name": "粘着性",
      "group": "構造・力学"
    },
    "M16": {
      "key": "viscosity",
      "name": "粘性",
      "group": "構造・力学"
    },
    "M17": {
      "key": "conductivity",
      "name": "導電性",
      "group": "化学・電気"
    },
    "M18": {
      "key": "electricalResistance",
      "name": "耐電性",
      "group": "化学・電気"
    },
    "M19": {
      "key": "corrosionResistance",
      "name": "耐腐食性",
      "group": "化学・電気"
    },
    "M20": {
      "key": "rotResistance",
      "name": "耐腐朽性",
      "group": "化学・電気"
    },
    "M21": {
      "key": "weatherResistance",
      "name": "耐風化性",
      "group": "化学・電気"
    },
    "M22": {
      "key": "poisonResistance",
      "name": "耐毒性",
      "group": "化学・電気"
    },
    "M23": {
      "key": "growth",
      "name": "成長能力",
      "group": "生命・機能"
    },
    "M24": {
      "key": "regeneration",
      "name": "再生能力",
      "group": "生命・機能"
    },
    "M25": {
      "key": "aging",
      "name": "老化速度",
      "group": "生命・機能"
    },
    "M26": {
      "key": "oxygenDependence",
      "name": "酸素依存性",
      "group": "生命・機能"
    },
    "M27": {
      "key": "repairability",
      "name": "修復適性",
      "group": "生命・機能"
    },
    "M28": {
      "key": "lightSensitivity",
      "name": "光感受性",
      "group": "生命・機能"
    },
    "M29": {
      "key": "manaDependence",
      "name": "魔力依存性",
      "group": "魔力"
    },
    "M30": {
      "key": "manaConductivity",
      "name": "魔力伝導性",
      "group": "魔力"
    },
    "M31": {
      "key": "manaRetention",
      "name": "魔力保持性",
      "group": "魔力"
    },
    "M32": {
      "key": "manaResistance",
      "name": "魔力干渉耐性",
      "group": "魔力"
    },
    "M33": {
      "key": "physicality",
      "name": "実体性",
      "group": "魔力"
    }
  },
  "attributes": {
    "A01": {
      "name": "動物組織",
      "defaults": {
        "heatResistance": 2,
        "coldResistance": 2,
        "flammability": 1,
        "waterContent": 3,
        "absorption": 1,
        "waterDependence": 4,
        "thermalConductivity": 2,
        "heatCapacity": 4,
        "hardness": 1,
        "toughness": 3,
        "elasticity": 3,
        "structuralStrength": 2,
        "density": 2,
        "friction": 3,
        "adhesion": 0,
        "viscosity": null,
        "conductivity": 3,
        "electricalResistance": 1,
        "corrosionResistance": 1,
        "rotResistance": 1,
        "weatherResistance": 2,
        "poisonResistance": 1,
        "growth": 3,
        "regeneration": 2,
        "aging": 3,
        "oxygenDependence": 5,
        "repairability": 2,
        "lightSensitivity": 2,
        "manaDependence": 0,
        "manaConductivity": 2,
        "manaRetention": 2,
        "manaResistance": 2,
        "physicality": 5
      }
    },
    "A02": {
      "name": "植物組織",
      "defaults": {}
    },
    "A03": {
      "name": "菌類",
      "defaults": {}
    },
    "A04": {
      "name": "骨質",
      "defaults": {}
    },
    "A05": {
      "name": "金属",
      "defaults": {
        "heatResistance": 5,
        "coldResistance": 4,
        "flammability": 0,
        "waterContent": 0,
        "absorption": 0,
        "waterDependence": 0,
        "thermalConductivity": 5,
        "heatCapacity": 2,
        "hardness": 5,
        "toughness": 5,
        "elasticity": 2,
        "structuralStrength": 5,
        "density": 5,
        "friction": 2,
        "adhesion": 0,
        "viscosity": null,
        "conductivity": 5,
        "electricalResistance": 5,
        "corrosionResistance": 1,
        "rotResistance": 5,
        "weatherResistance": 4,
        "poisonResistance": null,
        "growth": 0,
        "regeneration": 0,
        "aging": 0,
        "oxygenDependence": 0,
        "repairability": 4,
        "lightSensitivity": 0,
        "manaDependence": 0,
        "manaConductivity": 2,
        "manaRetention": 1,
        "manaResistance": 3,
        "physicality": 5
      }
    },
    "A06": {
      "name": "鉱物",
      "defaults": {
        "heatResistance": 5,
        "coldResistance": 4,
        "flammability": 0,
        "waterContent": 0,
        "absorption": 1,
        "waterDependence": 0,
        "thermalConductivity": 2,
        "heatCapacity": 2,
        "hardness": 4,
        "toughness": 1,
        "elasticity": 0,
        "structuralStrength": 4,
        "density": 4,
        "friction": 4,
        "adhesion": 0,
        "viscosity": null,
        "conductivity": 1,
        "electricalResistance": 5,
        "corrosionResistance": 4,
        "rotResistance": 5,
        "weatherResistance": 4,
        "poisonResistance": null,
        "growth": 0,
        "regeneration": 0,
        "aging": 0,
        "oxygenDependence": 0,
        "repairability": 4,
        "lightSensitivity": 0,
        "manaDependence": 0,
        "manaConductivity": 1,
        "manaRetention": 2,
        "manaResistance": 3,
        "physicality": 5
      }
    },
    "A07": {
      "name": "土砂",
      "defaults": {}
    },
    "A08": {
      "name": "木質",
      "defaults": {
        "heatResistance": 1,
        "coldResistance": 3,
        "flammability": 5,
        "waterContent": 2,
        "absorption": 4,
        "waterDependence": 0,
        "thermalConductivity": 1,
        "heatCapacity": 2,
        "hardness": 2,
        "toughness": 3,
        "elasticity": 2,
        "structuralStrength": 3,
        "density": 1,
        "friction": 3,
        "adhesion": 0,
        "viscosity": null,
        "conductivity": 1,
        "electricalResistance": 4,
        "corrosionResistance": 3,
        "rotResistance": 1,
        "weatherResistance": 2,
        "poisonResistance": null,
        "growth": 0,
        "regeneration": 0,
        "aging": 0,
        "oxygenDependence": 0,
        "repairability": 3,
        "lightSensitivity": 0,
        "manaDependence": 0,
        "manaConductivity": 1,
        "manaRetention": 1,
        "manaResistance": 2,
        "physicality": 5
      }
    },
    "A09": {
      "name": "液体",
      "defaults": {
        "heatResistance": null,
        "coldResistance": null,
        "flammability": 0,
        "waterContent": 5,
        "absorption": null,
        "waterDependence": null,
        "thermalConductivity": 2,
        "heatCapacity": 5,
        "hardness": null,
        "toughness": null,
        "elasticity": null,
        "structuralStrength": null,
        "density": 2,
        "friction": null,
        "adhesion": 0,
        "viscosity": 1,
        "conductivity": 2,
        "electricalResistance": null,
        "corrosionResistance": null,
        "rotResistance": null,
        "weatherResistance": null,
        "poisonResistance": null,
        "growth": 0,
        "regeneration": 0,
        "aging": 0,
        "oxygenDependence": 0,
        "repairability": null,
        "lightSensitivity": 0,
        "manaDependence": 0,
        "manaConductivity": 2,
        "manaRetention": 1,
        "manaResistance": 2,
        "physicality": 5
      }
    },
    "A10": {
      "name": "粘体",
      "defaults": {
        "heatResistance": 1,
        "coldResistance": 1,
        "flammability": 0,
        "waterContent": 5,
        "absorption": 3,
        "waterDependence": 5,
        "thermalConductivity": 2,
        "heatCapacity": 5,
        "hardness": 0,
        "toughness": null,
        "elasticity": 5,
        "structuralStrength": null,
        "density": 2,
        "friction": 2,
        "adhesion": 5,
        "viscosity": 5,
        "conductivity": 4,
        "electricalResistance": 2,
        "corrosionResistance": 3,
        "rotResistance": 2,
        "weatherResistance": 2,
        "poisonResistance": 3,
        "growth": 4,
        "regeneration": 5,
        "aging": 1,
        "oxygenDependence": 1,
        "repairability": 3,
        "lightSensitivity": 1,
        "manaDependence": 2,
        "manaConductivity": 3,
        "manaRetention": 3,
        "manaResistance": 2,
        "physicality": 5
      }
    },
    "A11": {
      "name": "気体",
      "defaults": {}
    },
    "A12": {
      "name": "霊体",
      "defaults": {
        "heatResistance": null,
        "coldResistance": null,
        "flammability": null,
        "waterContent": null,
        "absorption": null,
        "waterDependence": null,
        "thermalConductivity": null,
        "heatCapacity": null,
        "hardness": null,
        "toughness": null,
        "elasticity": null,
        "structuralStrength": null,
        "density": null,
        "friction": null,
        "adhesion": null,
        "viscosity": null,
        "conductivity": null,
        "electricalResistance": null,
        "corrosionResistance": null,
        "rotResistance": null,
        "weatherResistance": null,
        "poisonResistance": null,
        "growth": null,
        "regeneration": null,
        "aging": null,
        "oxygenDependence": null,
        "repairability": 3,
        "lightSensitivity": 4,
        "manaDependence": 5,
        "manaConductivity": 5,
        "manaRetention": 5,
        "manaResistance": 1,
        "physicality": 0
      }
    },
    "A13": {
      "name": "魔力体",
      "defaults": {}
    }
  },
  "states": {
    "S01": "温度",
    "S02": "濡れ",
    "S03": "脱水",
    "S04": "燃焼",
    "S05": "凍結",
    "S06": "帯電",
    "S07": "中毒",
    "S08": "腐食",
    "S09": "腐朽",
    "S10": "風化",
    "S11": "構造損傷",
    "S12": "魔力供給"
  },
  "enemies": {
    "goblin": {
      "attributes": [
        "A01"
      ],
      "overrides": {}
    },
    "guard": {
      "attributes": [
        "A05",
        "A13"
      ],
      "overrides": {
        "manaDependence": 3
      }
    },
    "captain": {
      "attributes": [
        "A12"
      ],
      "overrides": {}
    },
    "beast": {
      "attributes": [
        "A01"
      ],
      "overrides": {}
    },
    "slime": {
      "attributes": [
        "A10"
      ],
      "overrides": {}
    },
    "watcher": {
      "attributes": [
        "A12"
      ],
      "overrides": {}
    },
    "golem": {
      "attributes": [
        "A06",
        "A13"
      ],
      "overrides": {
        "manaDependence": 3
      }
    },
    "errbat": {
      "attributes": [
        "A01"
      ],
      "overrides": {}
    },
    "hollow": {
      "attributes": [
        "A05",
        "A13"
      ],
      "overrides": {}
    },
    "nullknight": {
      "attributes": [],
      "overrides": {}
    },
    "bugling": {
      "attributes": [
        "A01"
      ],
      "overrides": {}
    },
    "malware": {
      "attributes": [],
      "overrides": {}
    },
    "dragon": {
      "attributes": [
        "A01"
      ],
      "overrides": {}
    },
    "wraith": {
      "attributes": [
        "A12"
      ],
      "overrides": {}
    },
    "whitenull": {
      "attributes": [],
      "overrides": {}
    },
    "blacksignal": {
      "attributes": [],
      "overrides": {}
    },
    "keeper": {
      "attributes": [],
      "overrides": {}
    },
    "root": {
      "attributes": [],
      "overrides": {}
    }
  },
  "gear": {
    "knife": {"attributes":["A05"],"overrides":{}},
    "hatchet": {"attributes":["A05"],"overrides":{}},
    "hammer": {"attributes":["A05"],"overrides":{}},
    "lance": {"attributes":["A05"],"overrides":{}},
    "staff": {"attributes":["A08"],"overrides":{}},
    "pick": {"attributes":["A05"],"overrides":{}},
    "trident": {"attributes":["A05"],"overrides":{}},
    "frostaxe": {"attributes":["A05"],"overrides":{}},
    "sickle": {"attributes":["A05"],"overrides":{}},
    "trialdagger": {"attributes":["A05"],"overrides":{}},
    "trialgreatsword": {"attributes":["A05"],"overrides":{}},
    "iron": {
      "attributes": [
        "A05"
      ],
      "overrides": {}
    },
    "broadsword": {
      "attributes": [
        "A05"
      ],
      "overrides": {}
    },
    "longsword": {
      "attributes": [
        "A05"
      ],
      "overrides": {}
    },
    "mail": {
      "attributes": [
        "A05"
      ],
      "overrides": {}
    },
    "silver": {
      "attributes": [
        "A05"
      ],
      "overrides": {}
    },
    "wardblade": {
      "attributes": [
        "A05"
      ],
      "overrides": {}
    },
    "seamblade": {
      "attributes": [
        "A05"
      ],
      "overrides": {}
    },
    "bitblade": {
      "attributes": [
        "A05"
      ],
      "overrides": {}
    },
    "runeplate": {
      "attributes": [
        "A05"
      ],
      "overrides": {}
    },
    "coat": {
      "attributes": [],
      "overrides": {}
    },
    "leather": {
      "attributes": [],
      "overrides": {}
    },
    "pilgrim": {
      "attributes": [],
      "overrides": {}
    },
    "rift": {
      "attributes": [],
      "overrides": {}
    },
    "woven": {
      "attributes": [],
      "overrides": {}
    },
    "tracecoat": {
      "attributes": [],
      "overrides": {}
    },
    "voidmail": {
      "attributes": [],
      "overrides": {}
    },
    "rootmail": {
      "attributes": [],
      "overrides": {}
    }
  },
  "kinds": {
    "water": {
      "attributes": [
        "A09"
      ],
      "overrides": {}
    },
    "hotwater": {
      "attributes": [
        "A09"
      ],
      "overrides": {}
    },
    "lava": {
      "attributes": [
        "A06",
        "A09"
      ],
      "overrides": {
        "waterContent": 0,
        "flammability": 0
      }
    },
    "mud": {
      "attributes": [
        "A07",
        "A09"
      ],
      "overrides": {}
    },
    "wood": {
      "attributes": [
        "A08"
      ],
      "overrides": {}
    },
    "metal": {
      "attributes": [
        "A05"
      ],
      "overrides": {}
    },
    "plant": {
      "attributes": [
        "A02"
      ],
      "overrides": {}
    },
    "icewall": {
      "attributes": [
        "A09"
      ],
      "overrides": {
        "hardness": 3,
        "toughness": 1,
        "physicality": 5
      }
    },
    "ice": {
      "attributes": [
        "A09"
      ],
      "overrides": {
        "hardness": 3,
        "toughness": 1,
        "physicality": 5
      }
    },
    "rock": {
      "attributes": [
        "A06"
      ],
      "overrides": {}
    },
    "rubble": {
      "attributes": [
        "A06",
        "A08",
        "A05"
      ],
      "overrides": {}
    },
    "sand": {
      "attributes": [
        "A07"
      ],
      "overrides": {}
    },
    "solid": {
      "attributes": [
        "A06"
      ],
      "overrides": {}
    },
    "ground": {
      "attributes": [
        "A06"
      ],
      "overrides": {}
    },
    "gap": {
      "attributes": [],
      "overrides": {}
    },
    "structure": {
      "attributes": [],
      "overrides": {}
    },
    "gas": {
      "attributes": [
        "A11"
      ],
      "overrides": {}
    },
    "fog": {
      "attributes": [
        "A09",
        "A11"
      ],
      "overrides": {}
    },
    "dark": {
      "attributes": [],
      "overrides": {}
    },
    "flame": {
      "attributes": [],
      "overrides": {}
    },
    "sandstorm": {
      "attributes": [
        "A07",
        "A11"
      ],
      "overrides": {}
    },
    "charged": {
      "attributes": [],
      "overrides": {}
    },
    "slime": {
      "attributes": [
        "A10"
      ],
      "overrides": {}
    },
    "barrier": {
      "attributes": [
        "A13"
      ],
      "overrides": {
        "manaDependence": 5
      }
    },
    "vapor": {
      "attributes": [
        "A11"
      ],
      "overrides": {
        "physicality": 5
      }
    }
  },
  "player": {
    "attributes": [
      "A01"
    ],
    "overrides": {}
  },
  "spellReferences": {
    "cool": [
      "M02",
      "M04",
      "M07",
      "M08"
    ],
    "heat": [
      "M01",
      "M07",
      "M08"
    ],
    "fire": [
      "M03"
    ],
    "rot": [
      "M20"
    ],
    "corrode": [
      "M19"
    ],
    "dry": [
      "M04",
      "M06"
    ],
    "weather": [
      "M21"
    ],
    "water": [
      "M05",
      "M13",
      "M16",
      "M21"
    ],
    "time": [
      "M23",
      "M24",
      "M25"
    ],
    "electric": [
      "M17",
      "M18"
    ],
    "harden": [
      "M09",
      "M12"
    ],
    "repair": [
      "M27"
    ],
    "poison": [
      "M22"
    ],
    "manaCut": [
      "M29"
    ],
    "manaDrain": [
      "M31"
    ],
    "manaFeed": [
      "M30",
      "M31"
    ],
    "manaDisrupt": [
      "M32"
    ],
    "light": [
      "M28"
    ],
    "shade": [
      "M28"
    ],
    "heal": [
      "M27"
    ],
    "sword": [
      "M09",
      "M10"
    ]
  }
};
// Read-only source; never change legacy damage or hazard rules here.
function freeze(o){if(o&&typeof o==='object'){Object.values(o).forEach(freeze);Object.freeze(o);}return o;}
freeze(data);
function resolve(profile){if(!profile)return null;const values={};for(const {key} of Object.values(data.properties)){const candidates=profile.attributes.map(a=>data.attributes[a].defaults[key]);if(candidates.length&&candidates[0]!==undefined&&candidates.every(v=>v===candidates[0]))values[key]=candidates[0];}Object.assign(values,profile.overrides);return {attributes:[...profile.attributes],values};}
function environment(s){if(!s)return null;let profile=data.kinds[s.kind];if(s.kind==='structure')profile=data.kinds[({wood:'wood',metal:'metal',stone:'rock'})[s.material]]||profile;if(s.kind==='rubble')profile={attributes:[...(s.stone?['A06']:[]),...(s.wood?['A08']:[]),...(s.metal?['A05']:[])],overrides:{}};return resolve(profile);}
function attach(chapter){for(const [id,e] of Object.entries(chapter.enemies))e.physicalProfile=data.enemies[id];for(const [id,g] of Object.entries(chapter.gear))g.physicalProfile=data.gear[id];}
// Shared reaction criteria. A missing property is unknown; null is non-applicable.
const reactionKeys={heat:"heatResistance",cool:"coldResistance",fire:"flammability",electric:"electricalResistance",poison:"poisonResistance",corrode:"corrosionResistance",rot:"rotResistance",weather:"weatherResistance",sword:"hardness",heal:"regeneration",repair:"repairability"};
function reaction(values,id,phase=values.phase){
 const no=reason=>({factor:0,reason}),yes=(factor,reason="")=>({factor,reason});
 if(values.physicality===0&&!["heal","repair"].includes(id))return no("実体性なし：物理作用なし");
 if(id==="air")return phase==="gas"?yes(1,"気体の拡散"):no("気体以外には作用しない");
 if(phase==="liquid"&&["heat","cool"].includes(id))return yes(1.5,id==="cool"?"液体の凍結":"液体の蒸発");
 const key=reactionKeys[id];if(!key)return no("共通判定対象外");
 const n=values[key];
 if(typeof n!=="number")return no(n===null?"対象外":key+"：物性未設定");
 const factor=id==="sword"?1+(2.5-n)*.2:["fire","heal","repair"].includes(id)?n/2.5:(5-n)/2.5;
 return factor>0?yes(factor):no("物性による無効");
}
return Object.freeze({data,resolve,environment,attach,reaction,enemy:id=>resolve(data.enemies[id]),gear:id=>resolve(data.gear[id]),player:()=>resolve(data.player)});
})();
