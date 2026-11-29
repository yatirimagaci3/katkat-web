// KatKat web: Google ile giriş (Google Identity Services). Oyun window.kkGoogleGiris(clientId, tamam, iptal) çağırır;
// Google'ın kendi düğmesiyle alınan kimlik kartı (ID token) oyuna verilir, oyun onu sunucuya (Supabase) iletir.
(function () {
  var kutu = null;
  function kapat() { if (kutu) { kutu.remove(); kutu = null; } }
  function cozum(jwt) {
    try { var p = jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'); return JSON.parse(decodeURIComponent(escape(atob(p)))); }
    catch (e) { return {}; }
  }
  window.kkGoogleGiris = function (clientId, tamam, iptal) {
    var n = 0;
    (function bekle() {
      if (!(window.google && google.accounts && google.accounts.id)) {
        if (++n > 80) { iptal('yuklenemedi'); return; }
        return setTimeout(bekle, 100);
      }
      kapat();
      google.accounts.id.initialize({
        client_id: clientId, ux_mode: 'popup', auto_select: false, cancel_on_tap_outside: true,
        callback: function (r) { kapat(); var p = cozum(r.credential); tamam(r.credential, p.email || '', p.name || ''); }
      });
      kutu = document.createElement('div');
      kutu.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:rgba(6,10,30,.62);font-family:Nunito,system-ui,sans-serif';
      var k = document.createElement('div');
      k.style.cssText = 'background:#fff;border-radius:20px;padding:26px 30px;max-width:360px;width:86%;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.35)';
      k.innerHTML = '<div style="font-size:20px;font-weight:800;color:#13203a;margin-bottom:6px">Google ile giriş</div>' +
        '<div style="font-size:14px;color:#5b6577;margin-bottom:18px">İlerlemen Google hesabına kaydedilir; telefonda da aynı hesapla devam edersin.</div>';
      var d = document.createElement('div'); d.style.cssText = 'display:flex;justify-content:center;margin-bottom:14px'; k.appendChild(d);
      var v = document.createElement('button'); v.textContent = 'Vazgeç';
      v.style.cssText = 'border:0;background:none;color:#5b6577;font-size:14px;font-weight:700;cursor:pointer;padding:8px 16px';
      v.onclick = function () { kapat(); iptal('iptal'); };
      k.appendChild(v); kutu.appendChild(k); document.body.appendChild(kutu);
      kutu.addEventListener('click', function (e) { if (e.target === kutu) { kapat(); iptal('iptal'); } });
      google.accounts.id.renderButton(d, { theme: 'filled_blue', size: 'large', text: 'continue_with', shape: 'pill', locale: 'tr', width: 260 });
    })();
  };
  window.kkGoogleCikis = function () { try { google.accounts.id.disableAutoSelect(); } catch (e) {} };
})();

// Godot'nun web HTTPRequest'i sıkıştırılmış cevabı ikinci kez açmaya çalışıp gövdeyi boşaltıyor; istekleri doğrudan fetch ile yap
window.kkFetch = function (yontem, url, baslikJson, govde, cb) {
  var h = {}; try { h = JSON.parse(baslikJson); } catch (e) {}
  var o = { method: yontem, headers: h };
  if (govde !== "" && yontem !== "GET" && yontem !== "HEAD") o.body = govde;
  var ac = new AbortController(); var t = setTimeout(function () { ac.abort(); }, 20000); o.signal = ac.signal;
  fetch(url, o).then(function (r) { return r.text().then(function (m) { clearTimeout(t); cb(r.status, m); }); })
    .catch(function () { clearTimeout(t); cb(0, ""); });
};
