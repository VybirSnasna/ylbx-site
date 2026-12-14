/* 二维码生成:基于 qrcode-generator(MIT),全部本地完成 */
(function () {
  "use strict";

  var $ = function (s) { return document.querySelector(s); };

  function defaultUrl() {
    var p = location.protocol;
    if (p === "http:" || p === "https:") {
      var base = location.origin + location.pathname.replace(/[^/]*$/, "");
      return base + "index.html";
    }
    return "https://";
  }

  function make() {
    var url = $("#qrUrl").value.trim();
    if (!url) { alert("先填一个网址。"); return; }
    var size = Number($("#qrSize").value);
    var level = $("#qrLevel").value;
    try {
      var qr = qrcode(0, level);
      qr.addData(url, "Byte");
      qr.make();
    } catch (e) {
      alert("这个网址太长或含不支持的字符。");
      return;
    }
    var count = qr.getModuleCount();
    var margin = 4;
    var canvas = $("#qrCanvas");
    canvas.width = size;
    canvas.height = size;
    var ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, size, size);
    var cell = size / (count + margin * 2);
    ctx.fillStyle = "#111111";
    for (var r = 0; r < count; r++) {
      for (var c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          var x = Math.round((c + margin) * cell);
          var y = Math.round((r + margin) * cell);
          var w = Math.round((c + margin + 1) * cell) - x;
          var h = Math.round((r + margin + 1) * cell) - y;
          ctx.fillRect(x, y, w, h);
        }
      }
    }
    $("#qrCaption").textContent = "已生成：" + url;
    $("#btnDownload").disabled = false;
    canvas.dataset.url = url;
  }

  function download() {
    var canvas = $("#qrCanvas");
    if ($("#btnDownload").disabled) return;
    var a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "压力变形记-二维码.png";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function copyLink() {
    var url = $("#qrUrl").value.trim();
    if (!url) { alert("先填一个网址。"); return; }
    var done = function () {
      var btn = $("#btnCopy");
      var old = btn.textContent;
      btn.textContent = "已复制";
      setTimeout(function () { btn.textContent = old; }, 1500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, function () {
        fallbackCopy(url); done();
      });
    } else {
      fallbackCopy(url); done();
    }
  }

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
  }

  function remember(url) {
    try { localStorage.setItem("ylbx-last-url", url); } catch (e) {}
  }

  function init() {
    var input = $("#qrUrl");
    var last = null;
    try { last = localStorage.getItem("ylbx-last-url"); } catch (e) {}
    input.value = last || defaultUrl();
    $("#btnMake").onclick = function () { make(); remember(input.value.trim()); };
    $("#btnDownload").onclick = download;
    $("#btnCopy").onclick = copyLink;
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { make(); remember(input.value.trim()); }
    });
    if (location.protocol.indexOf("http") === 0 && !last) make();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
