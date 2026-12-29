'use strict';
/* ===== Câu hỏi sinh từ thẻ lý thuyết =====
   Mỗi bảng, lưới ý, sơ đồ, công thức của bài cho ra vài câu hỏi, để phần luyện tập sau lý thuyết
   chạm tới mọi thẻ chứ không chỉ các câu soạn sẵn. Câu sinh ra cố định theo nội dung thẻ (không ngẫu nhiên)
   nên mã câu giữ nguyên giữa các lần mở, dùng được với lịch ôn tập. */
(() => {
  /* Bảng gồm các cột liệt kê độc lập: hỏi "ý này thuộc cột nào" chứ không ghép theo hàng */
  const LIET_KE = new Set(['c6l3', 'k2l5', 'k4l2', 'k4l3', 'x3l7', 'x7l2', 'x7l6', 'x7l7', 'x7l8', 'p4l5', 'p5l1', 'p5l6', 'p6l3', 'p7l6', 'p6l6']);
  const COT_LIET_KE = /^(Tự nhiên|Ưu thế|Tích cực|Xuất khẩu hàng hóa|Bỏ qua|Xã hội phong kiến|Gia đình truyền thống|Trước đây|Truyền thống|Nên|Giảm nhẹ.*|Quan hệ tài sản|Tài sản chung.*|Hình phạt chính|Không áp dụng.*|Chủ nghĩa Mác – Lênin|Nguyên nhân)$/;
  /* Bảng so sánh: mỗi hàng là một tiêu chí, hỏi "đây là đặc điểm của bên nào" */
  const COT_TIEU_CHI = /^(|Tiêu chí|Đặc điểm|Khía cạnh|Tính chất|Property|Quantity|Change)$/;
  /* Lời giải bài tập, bảng đánh số thứ tự: không hợp để hỏi */
  const BO_BANG = /^(Bước|Thứ tự|Người nhận|Ông Q.*|Ai đề nghị)$/;
  const BO_THE = new Set(['p1l5|Tòa án và Viện kiểm sát: ba cấp từ 1/7/2025', 'p4l8|Tòa án và Viện kiểm sát từ 1/7/2025', 'x5l3|Ba quy luật tóm tắt']);

  /* Sơ đồ chỉ liệt kê các ý ngang hàng (hoặc là việc thực hành): hỏi thứ tự là sai */
  const KHONG_THU_TU = /^(Hải lưu hình thành từ|Quản lý, bảo vệ sinh quyển|Nhiệm vụ \d|Ngày lao động chia|Hệ quả của tích lũy|5 đặc điểm kinh tế|Ba biểu hiện chủ yếu|Năm nội dung hoàn thiện|Vai trò của Nhà nước trong|Nội dung CNH|Các giải pháp chủ yếu|Phương hướng nâng cao|Logic ba phát kiến|Ghép thành khái niệm|Quan hệ hai chiều|Cương lĩnh dân tộc|Ba định hướng giải quyết|Tiêu chuẩn so sánh|Chọn tiêu chuẩn phù hợp|Ba con đường|Thành phần của quan hệ|Cách phân tích một tình huống|Ví dụ về tính liên hệ|Ba câu hỏi khi)/;

  const DAI_CAU = 170, DAI_CHON = 110, DAI_GHEP = 80;
  const chuan = (s) => String(s).toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const lo = (dapAn, cau) => { const a = chuan(dapAn), b = ` ${chuan(cau)} `; return a.length > 1 && b.includes(` ${a} `); };
  const khac = (ds) => new Set(ds.map(chuan)).size === ds.length;
  const bam = (s) => { let h = 5381; for (const c of s) h = (h * 33 + c.codePointAt(0)) >>> 0; return h.toString(36); };

  const LOI = {
    vi: { nao: (h, v) => `${h}: “${v}” ứng với mục nào?`, o: (h, r, c) => `${h}: với “${r}”, ý nào đúng về “${c}”?`,
      cot: (h, v) => `${h}: “${v}” thuộc nhóm nào?`, ben: (h, r, v) => `${h}${r ? ` (${r})` : ''}: “${v}” là của bên nào?`,
      ghep: (h, a, b) => `${h}: ghép “${a}” với “${b}”`, luoi: (h) => `${h}: ghép mỗi ý với phần mô tả đúng`,
      sap: (h) => `${h}: sắp xếp theo đúng trình tự`, sau: (h, x) => `${h}: ngay sau “${x}” là gì?`, ct: (h) => `Công thức nào ứng với “${h}”?` },
    en: { nao: (h, v) => `${h}: “${v}” matches which item?`, o: (h, r, c) => `${h}: for “${r}”, which is correct for “${c}”?`,
      cot: (h, v) => `${h}: “${v}” belongs to which group?`, ben: (h, r, v) => `${h} (${r}): “${v}” describes which case?`,
      ghep: (h, a, b) => `${h}: match “${a}” with “${b}”`, luoi: (h) => `${h}: match each item with its description`,
      sap: (h) => `${h}: put the steps in order`, sau: (h, x) => `${h}: what comes right after “${x}”?`, ct: (h) => `Which formula goes with “${h}”?` },
  };

  /* Các phương án: đáp án đứng đầu, rồi các mục kế tiếp theo vòng */
  function phuongAn(ds, i, toiDa = 4) {
    const o = [ds[i]];
    for (let k = 1; k < ds.length && o.length < toiDa; k++) { const x = ds[(i + k) % ds.length]; if (x && !o.some((y) => chuan(y) === chuan(x))) o.push(x); }
    return o;
  }

  /* Hàng: [tên mục, giá trị 1, giá trị 2…]; cot: tên các cột */
  function theoHang(rows, cot, h, L, laLuoi) {
    const ra = [], ten = rows.map((r) => r[0]);
    if (rows.length < 2 || !khac(ten)) return ra;
    const why = (r) => laLuoi ? `${r[0]}: ${r[1]}` : `${r[0]} – ${cot.slice(1).map((c, j) => [c, r[j + 1]]).filter(([, v]) => v).map(([c, v]) => `${c}: ${v}`).join('; ')}`;
    for (let j = 1; j < cot.length; j++) {
      const gt = rows.map((r) => r[j] || '');
      const rieng = (i) => gt[i] && gt.filter((x) => chuan(x) === chuan(gt[i])).length === 1;
      /* ghép cặp, mỗi câu 3–4 cặp */
      for (let b = 0; b < rows.length; b += 4) {
        let nh = rows.slice(b, b + 4).map((r, k) => [r[0], gt[b + k]]);
        nh = nh.filter(([a, v], k) => v && rieng(b + k) && a.length <= DAI_GHEP && v.length <= DAI_GHEP && !(v.includes('$') && v.length > 24) && !lo(a, v));
        if (nh.length >= 3) ra.push({ ma: `g${j}-${b}`, t: 'match', q: laLuoi ? L.luoi(h) : L.ghep(h, cot[0] || h, cot[j]), pairs: nh });
      }
      rows.forEach((r, i) => {
        if (!rieng(i) || gt[i].length > DAI_CAU || lo(r[0], gt[i])) return;
        if (Math.max(...ten.map((x) => x.length)) <= DAI_CHON) {
          const o = phuongAn(ten, i);
          if (o.length > 1) ra.push({ ma: `n${j}-${i}`, t: 'mc', q: L.nao(h, gt[i]), o, a: 0, why: why(r) });
        }
        if (!laLuoi && rows.length >= 3 && cot.length >= 3 && gt.every((x) => x.length <= DAI_CHON)) {
          const o = phuongAn(gt, i);
          if (o.length > 2) ra.push({ ma: `o${j}-${i}`, t: 'mc', q: L.o(h, r[0], cot[j]), o, a: 0, why: why(r) });
        }
      });
    }
    return ra;
  }

  function tuThe(c, bai, L, congThuc) {
    const h = String(c.h || '').replace(/^[\p{Extended_Pictographic}\uFE0F\s]+/u, '').replace(/^\d+\.\s+/, '').replace(/[?:.]\s*$/, '').trim();
    if (!h || BO_THE.has(`${bai.id}|${c.h}`)) return [];
    if (c.t === 'grid') return theoHang(c.items.map(([, t, d]) => [t, d || '']), ['', ''], h, L, true);
    if (c.t === 'table') {
      if (BO_BANG.test(c.head[0])) return [];
      if (LIET_KE.has(bai.id) && COT_LIET_KE.test(c.head[0])) {
        return c.rows.flatMap((r, i) => r.map((v, j) => ({ v, j, i }))).filter(({ v, j }) => v && v !== '—' && v !== '–' && v.length <= DAI_CAU && !lo(c.head[j], v))
          .map(({ v, j, i }) => ({ ma: `c${j}-${i}`, t: 'mc', q: L.cot(h, v), o: phuongAn(c.head, j), a: 0, why: `${c.head[j]}: ${v}` }));
      }
      if (COT_TIEU_CHI.test(c.head[0]) && c.head.length >= 3) {
        const ben = c.head.slice(1);
        return c.rows.flatMap((r, i) => ben.map((b, j) => {
          const v = r[j + 1], cung = r.slice(1);
          if (!v || v.length > DAI_CAU || cung.filter((x) => chuan(x) === chuan(v)).length > 1 || ben.some((x) => lo(x.replace(/\s*\(.*/, ''), v))) return null;
          return { ma: `b${j}-${i}`, t: 'mc', q: L.ben(h, r[0], v), o: phuongAn(ben, j), a: 0, why: ben.map((x, k) => `${x}: ${cung[k]}`).join('; ') };
        })).filter(Boolean);
      }
      return theoHang(c.rows, c.head, h, L, false);
    }
    if (c.t === 'flow') {
      const st = c.steps, ra = [];
      if (st.length < 3 || !khac(st) || KHONG_THU_TU.test(h)) return ra;
      if (st.length <= 6 && st.every((s) => s.length <= 90)) ra.push({ ma: 's', t: 'order', q: L.sap(h), items: st });
      if (st.length >= 4) st.slice(0, -1).forEach((s, i) => {
        const o = phuongAn(st, i + 1, st.length).filter((x) => x !== s).slice(0, 4);
        if (s.length <= DAI_CAU && o.every((x) => x.length <= DAI_CHON)) ra.push({ ma: `k${i}`, t: 'mc', q: L.sau(h, s), o, a: 0, why: st.join(' → ') });
      });
      return ra;
    }
    /* công thức: phương án sai là công thức của các thẻ khác trong môn, gần bài này nhất */
    if (c.t === 'formula' && L === LOI.vi && !/^Ví dụ/.test(h)) {
      const i = congThuc.findIndex((x) => x.eq === c.eq);
      const gan = congThuc.filter((x) => x.eq !== c.eq && x.eq.length <= DAI_CHON).sort((a, b) => Math.abs(congThuc.indexOf(a) - i) - Math.abs(congThuc.indexOf(b) - i));
      if (c.eq.length > DAI_CHON || lo(h, c.eq) || gan.length < 3) return [];
      return [{ ma: 'f', t: 'mc', q: L.ct(h), o: [c.eq, ...gan.slice(0, 3).map((x) => x.eq)], a: 0, why: c.note || '' }];
    }
    return [];
  }

  /* Câu soạn sẵn đã hỏi đúng phần này rồi thì không sinh lại dạng y hệt */
  function trung(q, quiz) {
    if (q.t === 'match') { const s = new Set(quiz.filter((x) => x.t === 'match').flatMap((x) => x.pairs.map((p) => chuan(p[0])))); return q.pairs.filter((p) => s.has(chuan(p[0]))).length >= 2; }
    if (q.t === 'order') return quiz.some((x) => x.t === 'order' && x.items.filter((i) => q.items.some((k) => chuan(k) === chuan(i))).length >= 2);
    return false;
  }

  window.sinhCauHoi = (bai, mon, congThuc = []) => {
    const L = mon === 'phy' ? LOI.en : LOI.vi, ra = [];
    for (const c of bai.cards) {
      const the = bam(`${c.t}|${c.h || ''}`);
      for (const { ma, ...q } of tuThe(c, bai, L, congThuc)) if (!trung(q, bai.quiz)) ra.push({ ...q, id: `${bai.id}-t${the}-${ma}`, the });
    }
    return ra;
  };
})();
