// Web dosyalarını Capacitor'ın paketlediği www/ klasörüne kopyalar.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(root, 'www');
const items = ['index.html', 'manifest.webmanifest', 'sw.js', 'css', 'js', 'icons', 'audio'];
fs.rmSync(out, { recursive: true, force: true });
// Kaynak çizim (mihra-master.png) uygulamada kullanılmaz; pakete girmesin.
const skip = new Set([path.join(root, 'icons', 'mihra-master.png')]);
for (const it of items) fs.cpSync(path.join(root, it), path.join(out, it), { recursive: true, filter: f => !skip.has(f) });
console.log('www/ hazır:', items.join(', '));
