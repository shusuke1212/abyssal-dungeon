"use strict";
// Experimental rules only. No dependency on live combat or save state.
window.PhysicalLab=(()=>{
 const P=window.PhysicalMaster, E=window.Environment;
 const clamp=(n,a=0,b=100)=>Math.max(a,Math.min(b,n));
 const rules={heat:'加熱',cool:'冷却',genWater:'水生成',dry:'乾燥',fire:'ファイアアロー',electric:'雷撃',discharge:'放電',corrode:'腐食',rot:'腐朽',weather:'風化',harden:'硬化',repair:'修復',poison:'ポイズン',purify:'浄化',manaCut:'魔力遮断',manaFeed:'魔力供給',heal:'ヒール',flow:'水流',accelerate:'時間加速'};
 const stateNames={temp:'温度 (℃)',wet:'表面水分',water:'内部水分 (指標)',burn:'燃焼',freeze:'凍結',charge:'帯電',poison:'毒性負荷',rust:'腐食',rot:'腐朽',weather:'風化',damage:'構造損傷',mana:'魔力供給',stress:'機能負荷',harden:'硬化補正'};
 function create(profile,label='試料',options={}){if(!profile)throw Error('試料未定義');const initialTemp=options.temp??20;const initialFreeze=options.freeze??0;const initialPoison=options.poison??0;return {label,ambient:20,attributes:[...profile.attributes],base:{...profile.values},overrides:{},state:{temp:initialTemp,wet:0,water:typeof profile.values.waterContent==='number'?profile.values.waterContent*20:null,burn:0,freeze:initialFreeze,charge:0,poison:initialPoison,rust:0,rot:0,weather:0,damage:0,mana:100,stress:0,harden:0},turn:0,log:[],history:[]};}
 function effective(s){const v={...s.base,...s.overrides},t=s.state;const change=(k,d)=>{if(typeof v[k]==='number')v[k]=Math.round(clamp(v[k]+d,0,5)*100)/100;};if(t.water!==null) v.waterContent=t.water/20;change('conductivity',t.wet/50);change('hardness',t.harden/25+t.freeze/50-t.rust/50-t.rot/50);change('structuralStrength',t.harden/25-(t.rust+t.rot+t.weather+t.damage)/50);return v;}
 function snapshot(s,action){s.history.push({step:s.history.length,turn:s.turn,action,state:{...s.state},effective:effective(s)});return s.history[s.history.length-1];}
 function apply(s,id,power=1){if(!rules[id])throw Error('未実装の操作');if(!Number.isInteger(power)||power<=0||power>3)throw Error('強度範囲外');if(!s.history.length)snapshot(s,'初期状態');const t=s.state,v=effective(s),notes=[];const get=(k)=>{if(typeof v[k]!=='number')throw Error(`${k}: ${v[k]===null?'対象外':'未設定'}`);notes.push(`${k}=${v[k]}`);return v[k];};const add=(k,d)=>t[k]=clamp(t[k]+d);const before={...t};let error=null;try{
 if(!['manaCut','manaFeed','heal','repair'].includes(id)&&get('physicality')===0)throw Error('実体性0：物理作用なし');
 switch(id){
 case 'heat':case 'cool':{const dir=id==='heat'?1:-1,cap=get('heatCapacity'),cond=get('thermalConductivity'),water=get('waterContent');const resistance=v[id==='heat'?'heatResistance':'coldResistance'];if(resistance===undefined)throw Error('耐熱・耐寒性未設定');const delta=dir*40*power*(1+cond/5)/(1+cap/3);t.temp=Math.round(clamp(t.temp+delta,-273,1000)*10)/10;if(t.temp>0)t.freeze=0;if(t.temp<0&&(water>0||t.wet>0))add('freeze',Math.min(100,(-t.temp)*(water+t.wet/20)/2));if(t.temp>100){add('wet',-20*power);if(t.water!==null)add('water',-5*power);}if(typeof resistance==='number'&&(id==='heat'?t.temp>40+resistance*35:t.temp<-(resistance*15)))add('stress',10*power*(1-resistance/5));notes.push(`温度変化 ${Math.round(delta*10)/10}℃`);break;}
 case 'genWater':{const a=v.absorption===null?0:get('absorption');if(v.absorption===null)notes.push('吸水性：対象外（表面水分のみ）');add('wet',50*power);if(t.water!==null)add('water',a*3*power);add('burn',-30*power);break;}
 case 'dry':{const w=get('waterContent'),dep=v.waterDependence===null?0:get('waterDependence');add('wet',-35*power);if(t.water!==null){const loss=Math.min(t.water,12*power);add('water',-loss);add('stress',loss*dep/5);}notes.push(`水分=${w}`);break;}
 case 'fire':{const f=get('flammability');if(P.reaction(v,'fire').factor>0&&t.wet<40&&t.freeze===0)add('burn',f*8*power);else notes.push('着火条件を満たさない');break;}
 case 'electric':{const c=get('conductivity'),r=get('electricalResistance');add('charge',c*10*power);add('stress',c*(5-r)*2*power);break;}
 case 'discharge':get('conductivity');add('charge',-50*power);break;
 case 'corrode':case 'rot':case 'weather':{const key={corrode:'corrosionResistance',rot:'rotResistance',weather:'weatherResistance'}[id];get(key);const r=P.reaction(v,id);add({corrode:'rust',rot:'rot',weather:'weather'}[id],r.factor*12.5*power);break;}
 case 'harden':get('hardness');get('structuralStrength');add('harden',20*power);break;
 case 'repair':{const r=get('repairability');for(const k of ['damage','rust','rot','weather'])add(k,-r*5*power);break;}
 case 'poison':{const r=get('poisonResistance');add('poison',(5-r)*8*power);break;}
 case 'purify':add('poison',-40*power);break;
 case 'manaCut':{const d=get('manaDependence');add('mana',-50*power);add('stress',d*4*power);break;}
 case 'manaFeed':{const c=get('manaConductivity'),r=get('manaRetention');add('mana',(c+r)*5*power);break;}
 case 'heal':{const r=get('regeneration');add('stress',-r*10*power);break;}
 case 'flow':{const r=get('weatherResistance');const a=v.absorption===null?0:get('absorption');add('wet',35*power);if(t.water!==null)add('water',a*2*power);add('burn',-30*power);add('weather',(5-r)*2*power);notes.push('仮ルール：濡れ・消火・侵食。流体移動は未実装');break;}
 case 'accelerate':{notes.push('仮ルール：時間経過を強度×3刻実行。成長・老化は未実装');tick(s,power*3,true);break;}
 }
 }catch(e){Object.assign(t,before);error=e.message;}
 const changes=Object.keys(t).filter(k=>t[k]!==before[k]).map(k=>`${stateNames[k]} ${before[k]} → ${t[k]}`);const entry={action:rules[id],power,notes,changes,error};s.log.unshift(entry);snapshot(s,entry.action);return entry;}
 function tick(s,n=1,internal=false){if(!Number.isInteger(n)||n<1||n>20)throw Error('経過範囲外');if(!s.history.length)snapshot(s,'初期状態');const t=s.state,before={...t};for(let i=0;i<n;i++){const v=effective(s);s.turn++;t.temp=Math.round((t.temp+(s.ambient-t.temp)*.1)*10)/10;t.wet=clamp(t.wet-4);t.charge=clamp(t.charge-10);if(t.temp>=0)t.freeze=clamp(t.freeze-15);if(t.burn>0){t.temp=Math.min(1000,t.temp+t.burn*.15);t.damage=clamp(t.damage+t.burn/10);t.burn=clamp(t.burn-8-t.wet/5);}if(t.poison>0&&typeof v.poisonResistance==='number')t.stress=clamp(t.stress+t.poison/20*(1-v.poisonResistance/5));if(typeof v.regeneration==='number'&&t.stress>0)t.stress=clamp(t.stress-v.regeneration*.3);for(const k of Object.keys(t))if(typeof t[k]==='number')t[k]=Math.round(t[k]*100)/100; }const entry={action:`時間経過 ${n}刻`,notes:['仮ルール：室温20℃・自然放電・燃焼損傷・毒負荷・再生'],changes:Object.keys(t).filter(k=>t[k]!==before[k]).map(k=>`${stateNames[k]} ${before[k]} → ${t[k]}`),error:null};if(!internal){s.log.unshift(entry);snapshot(s,entry.action);}return entry;}
 return Object.freeze({create,effective,apply,tick,snapshot,rules,stateNames});})();
