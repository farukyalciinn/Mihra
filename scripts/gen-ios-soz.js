// js/data.js içindeki SOZ listesinden iPhone widget'ının söz dosyasını üretir: node scripts/gen-ios-soz.js
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../js/data.js'),'utf8');
const m=src.match(/^const SOZ=(\[.*\]);?\s*$/m);if(!m)throw new Error('SOZ bulunamadı');
const SOZ=JSON.parse(m[1]),q=s=>JSON.stringify(String(s));
const out=`// Otomatik üretildi: node scripts/gen-ios-soz.js (kaynak: js/data.js · SOZ). Elle düzenleme.\nlet SOZ: [(String, String)] = [\n${SOZ.map(s=>`    (${q(s[0])}, ${q(s[1])})`).join(',\n')}\n]\n`;
fs.writeFileSync(path.join(__dirname,'../ios/App/MihraWidget/Soz.swift'),out);console.log(SOZ.length,'söz yazıldı');
