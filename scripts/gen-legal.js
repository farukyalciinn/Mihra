// Uygulamadaki Gizlilik, Koşullar ve Kaynaklar metinlerinden herkese açık gizlilik.html üretir
// (App Store "Gizlilik Politikası URL'si" için). Metin tek yerde durur: js/data.js → ABOUT.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const d = fs.readFileSync(path.join(root, 'js/data.js'), 'utf8');
const i = d.indexOf('const ABOUT='), e = d.indexOf('\n', i);
const A = JSON.parse(d.slice(i + 12, e).replace(/;\s*$/, ''));
const parts = ['Gizlilik Politikası', 'Kullanım Koşulları', 'Dinî İçerik Bildirimi', 'Veri Kaynakları ve Atıflar'];
const body = parts.map(k => `<section id="${k.split(' ')[0].toLowerCase()}"><h2>${k}</h2>${A[k]}</section>`).join('\n');
const html = `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>MİHRA · Gizlilik Politikası</title><link rel="icon" href="icons/favicon-32.png">
<style>body{font:16px/1.6 -apple-system,system-ui,sans-serif;max-width:760px;margin:0 auto;padding:24px;background:#102D27;color:#EDE6D6}h1,h2{color:#E7C98B}a{color:#E7C98B}section{margin-bottom:32px}</style></head>
<body><h1>MİHRA</h1><p>İletişim: <a href="mailto:ezanmihra46@gmail.com">ezanmihra46@gmail.com</a></p>
${body}
</body></html>
`;
fs.writeFileSync(path.join(root, 'gizlilik.html'), html);
console.log('gizlilik.html üretildi');
