// 🔔 새 소식 창(2026-12-23 JIN) — 머리의 단추를 누르면 data/updates.json 을 받아 분류별로 보여 준다.
// 자바스크립트가 없거나 못 받으면 단추는 그냥 updates/ 쪽 링크다. '본 것' 표시는 이 기기(localStorage)에만 남긴다.
(function () {
  "use strict";
  var D = document, b = D.querySelector("[data-upd]");
  if (!b) return;
  var ROOT = D.body.getAttribute("data-root") || "", ID = b.getAttribute("data-upd"), KEY = "upd_seen", dot = b.querySelector(".dot");
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return ID; } }
  function put() { try { localStorage.setItem(KEY, ID); } catch (e) {} }
  function mark() { var on = get() !== ID; if (dot) dot.hidden = !on; b.setAttribute("aria-label", on ? "새 소식 — 안 본 것이 있어요" : "새 소식"); }
  mark();
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var dlg = null, data = null, cur = "all";
  function label(k) { for (var i = 0; i < data.kinds.length; i++) if (data.kinds[i][0] === k) return data.kinds[i][1]; return k; }
  function list() {
    var xs = data.items.filter(function (x) { return cur === "all" || x.k === cur; }), h = "", d = "";
    xs.forEach(function (x) {
      if (x.d !== d) { if (d) h += "</ul>"; d = x.d; h += "<h3>" + (+d.slice(5, 7)) + "월 " + (+d.slice(8)) + '일</h3><ul class="plain updfull">'; }
      h += "<li>" + (cur === "all" ? '<span class="chip">' + esc(label(x.k)) + "</span> " : "") +
        (x.h ? '<a href="' + esc(ROOT + x.h) + '"><b>' + esc(x.t) + "</b></a>" : "<b>" + esc(x.t) + "</b>") + (x.s ? "<p>" + esc(x.s) + "</p>" : "") + "</li>";
    });
    return h ? h + "</ul>" : '<p class="muted">이 분류는 최근에 올라온 것이 없어요.</p>';
  }
  function draw() {
    var has = {}; data.items.forEach(function (x) { has[x.k] = (has[x.k] || 0) + 1; });
    var chips = [["all", "전체"]].concat(data.kinds.filter(function (k) { return has[k[0]]; }));
    dlg.innerHTML = '<div class="row"><h2 style="margin:0">🔔 새 소식</h2><button type="button" data-close aria-label="닫기">✕</button></div>' +
      '<div class="updchips" role="group" aria-label="분류">' + chips.map(function (k) {
        return '<button type="button" data-k="' + k[0] + '" aria-pressed="' + (k[0] === cur) + '">' + esc(k[1]) + (has[k[0]] ? ' <span class="n">' + has[k[0]] + "</span>" : "") + "</button>"; }).join("") +
      '</div><div class="updbody">' + list() + '</div><p class="updfoot"><a href="' + esc(ROOT) + 'updates/">전체 기록 보기 →</a></p>';
  }
  function close() { if (dlg) { if (typeof dlg.close === "function" && dlg.open) dlg.close(); else dlg.removeAttribute("open"); b.focus(); } }
  function open() {
    if (!dlg) {
      dlg = D.createElement("dialog"); dlg.className = "helpdlg upddlg"; dlg.setAttribute("aria-label", "새 소식"); D.body.appendChild(dlg);
      dlg.addEventListener("click", function (e) {
        if (e.target === dlg || e.target.closest("[data-close]")) { close(); return; }
        var k = e.target.closest("[data-k]");
        if (k) { cur = k.getAttribute("data-k"); draw(); var f = dlg.querySelector('[data-k="' + cur + '"]'); if (f) f.focus(); }
      });
    }
    cur = "all"; draw();
    if (typeof dlg.showModal === "function") { if (!dlg.open) dlg.showModal(); } else { dlg.setAttribute("open", ""); dlg.classList.add("fallback"); }
    var c = dlg.querySelector("[data-close]"); if (c) c.focus();
    put(); mark();
  }
  b.addEventListener("click", function (e) {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    e.preventDefault();
    if (data) { open(); return; }
    fetch(ROOT + "data/updates.json?v=" + (D.body.getAttribute("data-build") || "")).then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) { data = j; open(); }).catch(function () { location.href = b.href; });
  });
  if (/\/updates\/([a-z]+\/)?(index\.html)?$/.test(location.pathname)) { put(); mark(); }
})();
