/* Chọn phong cách: 'bento' (mặc định, theme-bento.css), 'classic' (donathitho gốc, chỉ styles.css)
   hoặc một trong bốn bộ của theme-bo-them.css (KITS; khi đó <html> có thêm data-kit).
   Nạp trong <head> ngay sau thẻ link để không nháy giao diện. Lựa chọn lưu trong trình duyệt. */
(function () {
  var KEY = 'donalingo-style', KITS = ['toigian', 'tongmau', 'pastel', 'caphe'];
  var get = function () { try { return localStorage.getItem(KEY) || 'bento'; } catch (e) { return 'bento'; } };
  var apply = function (t) {
    var kit = KITS.indexOf(t) >= 0;
    if (!kit && t !== 'classic') t = 'bento';
    var l = document.getElementById('themeBento');
    if (l) l.disabled = t !== 'bento';
    document.documentElement.dataset.style = t;
    document.documentElement.toggleAttribute('data-kit', kit);
    var rs = document.querySelectorAll('input[name="uistyle"]');
    for (var i = 0; i < rs.length; i++) rs[i].checked = rs[i].value === t;
  };
  window.setUiStyle = function (t) { try { localStorage.setItem(KEY, t); } catch (e) {} apply(t); };
  apply(get());
  document.addEventListener('DOMContentLoaded', function () {
    apply(get());
    document.addEventListener('change', function (e) {
      if (e.target && e.target.name === 'uistyle') window.setUiStyle(e.target.value);
    });
  });
})();
