"use strict";
// Digital anomalies: deliberately scoped to B2 test cells.
window.Digital=(()=>{
 const E=Environment;
 const defs=[['アクセス制限壁','spoof'],['欠損領域','interpolate'],['破損領域','normalize'],['暗号化された空間','analyze','decrypt'],['不可視の壁','reveal'],['無限ループ通路','analyze','coordLock'],['座標異常領域','analyze','coordLock','normalize'],['時間停止領域','analyze','overclock'],['強制巻き戻し領域','overclock','breakLoop'],['データ消去領域','restore'],['パラメータ改変領域','paramLock','restore'],['複製領域','deleteClone','nullify'],['処理遅延領域','overclock','flush'],['ルール競合領域','priority','nullify'],['参照切断領域','cache','link']];
 const magic={spoof:'識別偽装',interpolate:'補間',normalize:'正規化',analyze:'解析',decrypt:'復号',reveal:'可視化',coordLock:'座標固定',overclock:'オーバークロック',breakLoop:'ブレイク',restore:'リストア',paramLock:'パラメーターロック',deleteClone:'デリート',nullify:'ヌル',flush:'フラッシュ',priority:'プライオリティ',cache:'キャッシュ',link:'リンク'};
 const ids=defs.map((_,i)=>'D'+String(i+1).padStart(2,'0'));
 const is=s=>!!s&&ids.includes(s.id);
 const active=s=>is(s)&&!s.resolved;
 const buffs=['spoof','analyze','coordLock','overclock','paramLock','priority','cache'];
 const old={...E};
 for(const [id,name] of Object.entries(magic))E.spells[id]=[name, id==='analyze'?2:4];
 ids.forEach((id,i)=>E.names[id]=defs[i][0]);
 E.create=id=>ids.includes(id)?{id,kind:'digital',resolved:false,revealed:false,clones:0,age:0,muted:false}:old.create(id);
 E.blocked=s=>is(s)?active(s)&&s.id==='D05':old.blocked(s);
 E.opaque=s=>is(s)?false:old.opaque(s);
 E.allowed=s=>is(s)?defs[ids.indexOf(s.id)].slice(1):old.allowed(s);
 E.cast=(s,id,p)=>{if(!is(s))return old.cast(s,id,p);if(!E.allowed(s).includes(id))return '作用対象外';
 if(buffs.includes(id))p[id]=8;
 if(['interpolate','normalize','decrypt','breakLoop'].includes(id))s.resolved=true;
 if(id==='reveal')s.revealed=true;
 if(id==='deleteClone')s.clones=0;
 if(id==='nullify'){s.muted=true;if(s.id==='D14')s.resolved=true;}
 if(id==='flush')p.pending=0;
 if(id==='restore'){p.loss=0;p.changed=0;}
 if(id==='link')p.link=8;
 return magic[id]+'：'+E.describe(s);};
 E.tick=(s,n=1)=>{if(!is(s))old.tick(s,n);};
 E.hazard=(s,p,contact,entering,rng,periodic=true)=>{const r=old.hazard(is(s)?null:s,p,contact,entering,rng,periodic);if(!active(s)||!contact)return r;
 switch(s.id){case 'D02':if(entering){r.fatal=true;r.notes.push('存在消失');}break;
 case 'D03':r.damage+=5;r.corruption=4;r.notes.push('情報汚染 +4% ／ −5 HP');break;
 case 'D08':if(!p.overclock)r.notes.push('時間停止');break;
 case 'D09':if(!p.overclock&&++s.age%3===0)r.rewind=true;break;
 case 'D10':p.loss=Math.min(3,(p.loss||0)+1);r.notes.push('情報消去 '+p.loss+'/3');break;
 case 'D11':if(!p.paramLock){p.changed=1;r.notes.push('パラメータ改変');}break;
 case 'D12':if(!s.muted)s.clones=Math.min(12,s.clones+1);r.notes.push('生体複製 '+s.clones);break;
 case 'D15':if(!p.cache&&!p.link)r.notes.push('参照切断');break;
 }return r;};
 E.slow=(s,p)=>active(s)?s.id==='D03'||s.id==='D12'&&s.clones>0||!!p.changed:old.slow(s,p)||!!p.changed;
 E.visibility=(s,p)=>active(s)&&s.id==='D04'&&!p.analyze?'cipher':is(s)?'':old.visibility(s,p);
 E.describe=s=>is(s)?`${E.names[s.id]} ／ ${s.resolved?'正常化済み':s.muted?'異常処理停止': '異常稼働中'}${s.id==='D05'?(s.revealed?' ／ 可視化済み':' ／ 不可視'):''}${s.id==='D12'?' ／ 複製体 '+s.clones:''}`:old.describe(s);
 E.visual=(s,o)=>is(s)?{...o,style:'digital',color:s.resolved?'#716754':s.revealed?'#edb95c':'#63d7c9'}:old.visual(s,o);
 const stopped=(s,p)=>active(s)&&s.id==='D08'&&!p.overclock;
 const disconnected=(s,p)=>active(s)&&s.id==='D15'&&!p.cache&&!p.link;
 const reversed=(s,p)=>active(s)&&s.id==='D14'&&!p.priority;
 const delayed=(s,p)=>active(s)&&s.id==='D13'&&!p.overclock;
 function movement(s,p,d){if(!active(s)||p.coordLock||s.id!=='D07')return {direction:d,turn:0};const i=(s.age++%4);return [{direction:-d,turn:0},{direction:d,turn:1},{direction:d,turn:0,distance:2},{direction:d,turn:2}][i];}
 return {is,active,ids,magic,buffs,stopped,disconnected,reversed,delayed,movement};
})();
