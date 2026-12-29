/* Gắn từng câu trong ngân hàng đề (BANK) vào bài gần chủ đề nhất của chương, để phần luyện tập sau lý thuyết
   dùng được cả ngân hàng. So khớp từ (TF-IDF) giữa câu hỏi và nội dung bài; câu không rõ thuộc bài nào thì để -1.
   Chạy lại sau khi thêm bài hoặc thêm câu: node scripts/gan-ngan-hang.js  → public/content/gan-bai.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const PUB = path.join(__dirname, '..', 'public');
const w = {}; w.window = w; vm.createContext(w);
for (const m of fs.readFileSync(path.join(PUB, 'index.html'), 'utf8').matchAll(/src="(content\/[^"?]*)/g)) {
  if (!m[1].endsWith('gan-bai.js')) vm.runInContext(fs.readFileSync(path.join(PUB, m[1]), 'utf8'), w);
}
const units = vm.runInContext('COURSE.units', w);
const tu = (s) => {
  const a = String(s).replace(/<[^>]*>/g, ' ').toLowerCase().normalize('NFC').match(/[\p{L}\p{N}]+/gu) || [];
  return [...a, ...a.slice(1).map((x, i) => `${a[i]} ${x}`)];
};
const chu = (x) => typeof x === 'string' ? x : Array.isArray(x) ? x.map(chu).join(' ') : x && typeof x === 'object' ? Object.values(x).map(chu).join(' ') : '';
const cauHoi = (q) => [q.q, q.q, q.o ? q.o[q.a] : '', chu(q.pairs || q.items || ''), q.why || ''].join(' ');
const NGUONG = 0.10, CACH = 1.25; // điểm tối thiểu và khoảng cách với bài đứng thứ hai

function xep(u, bo) { // bo: [bài, câu] để bỏ ra khi tự kiểm
  const docs = u.lessons.map((l, li) => {
    const d = new Map(), them = (s, n) => { for (const t of tu(s)) d.set(t, (d.get(t) || 0) + n); };
    them(l.title, 3); l.cards.forEach((c) => { them(c.h || '', 2); them(chu(c), 1); });
    l.quiz.forEach((q, qi) => { if (!(bo && bo[0] === li && bo[1] === qi)) them(cauHoi(q), 1); });
    return d;
  });
  const df = new Map(); docs.forEach((d) => d.forEach((_, t) => df.set(t, (df.get(t) || 0) + 1)));
  const idf = (t) => Math.log((docs.length + 1) / ((df.get(t) || 0) + 0.5));
  const dai = docs.map((d) => Math.sqrt([...d].reduce((a, [t, n]) => a + ((1 + Math.log(n)) * idf(t)) ** 2, 0)));
  return (q) => {
    const v = new Set(tu(cauHoi(q))); let qn = 0; v.forEach((t) => { qn += idf(t) ** 2; });
    const diem = docs.map((d, i) => { let s = 0; v.forEach((t) => { const n = d.get(t); if (n) s += (1 + Math.log(n)) * idf(t) ** 2; }); return s / (dai[i] * Math.sqrt(qn) || 1); });
    const tt = diem.map((x, i) => [x, i]).sort((a, b) => b[0] - a[0]);
    return tt[0][0] >= NGUONG && (tt.length < 2 || tt[0][0] >= CACH * tt[1][0]) ? tt[0][1] : -1;
  };
}

const ra = {}; let gan = 0, tong = 0, dung = 0, sai = 0, boqua = 0;
for (const u of units) {
  const bank = (w.BANK || {})[u.id]; 
  u.lessons.forEach((l, li) => l.quiz.forEach((q, qi) => { const k = xep(u, [li, qi])(q); if (k < 0) boqua++; else if (k === li) dung++; else sai++; }));
  if (!bank) continue;
  const f = xep(u); ra[u.id] = bank.map(f);
  tong += bank.length; gan += ra[u.id].filter((x) => x >= 0).length;
}
fs.writeFileSync(path.join(PUB, 'content', 'gan-bai.js'), `/* Tạo bởi scripts/gan-ngan-hang.js – không sửa tay. Câu thứ i của BANK[chương] thuộc bài số mấy (từ 0), -1: chưa rõ */\nwindow.BANK_BAI = ${JSON.stringify(ra).replace(/\],/g, '],\n')};\n`);
console.log(`Đã gắn ${gan}/${tong} câu ngân hàng. Tự kiểm bằng câu soạn sẵn: đúng ${dung}, sai ${sai}, bỏ qua ${boqua}`);
if (process.argv.includes('--xem')) for (const u of units) (ra[u.id] || []).forEach((k, i) => { if (k >= 0 && i % 9 === 0) console.log(u.id, '|', w.BANK[u.id][i].q.slice(0, 110), '=>', u.lessons[k].title); });
