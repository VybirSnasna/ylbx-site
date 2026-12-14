/* ============================================================
   在线体验 · 单人版四轮会诊
   数据只存 localStorage,不上传
   ============================================================ */

(function () {
  "use strict";

  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var DRAFT_KEY = "ylbx-draft-v1";

  var PRESET_MSGS = [
    "不管结果怎样，把它拿出来看，就已经算是往前了一步。",
    "下次它再来的时候，记得你手里还有这两张处方。",
    "你不是一个人在处理这件事。"
  ];

  var state = fresh();

  function fresh() {
    return {
      step: 0,
      eventMode: "own",   // own | card | blank
      eventText: "",
      eventCardId: null,
      lenses: [],
      phraseId: null,
      phraseVals: [],
      rewriteFree: "",
      randomId: null,
      randomExtra: "",
      resources: [],
      msgPreset: 0,
      msgCustom: "",
      no: null
    };
  }

  /* ---------------- 数据持久化 ---------------- */
  function save() {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(state)); } catch (e) {}
  }
  function load() {
    try {
      var raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return null;
      var obj = JSON.parse(raw);
      if (!obj || typeof obj !== "object") return null;
      return obj;
    } catch (e) { return null; }
  }

  /* ---------------- 工具 ---------------- */
  function currentEventText() {
    if (state.eventMode === "card" && state.eventCardId) {
      var c = CARDS.events.find(function (x) { return x.id === state.eventCardId; });
      return c ? c.text : "";
    }
    if (state.eventMode === "own") return state.eventText.trim();
    return "";
  }

  function composeRewrite() {
    var p = CARDS.phrases.find(function (x) { return x.id === state.phraseId; });
    if (!p) return "";
    if (p.blanks === 0) return state.rewriteFree.trim();
    var i = 0;
    return p.text.replace(/____/g, function () {
      var v = (state.phraseVals[i] || "").trim();
      i++;
      return v || "____";
    });
  }

  function currentMessage() {
    if (state.msgCustom.trim()) return state.msgCustom.trim();
    return PRESET_MSGS[state.msgPreset] || "";
  }

  function currentResources() {
    return state.resources.map(function (id) {
      return CARDS.resources.find(function (r) { return r.id === id; });
    }).filter(Boolean);
  }

  function pickRandom(arr, avoidId) {
    var pool = arr.filter(function (x) { return x.id !== avoidId; });
    if (!pool.length) pool = arr;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  /* ---------------- 步骤切换 ---------------- */
  function goStep(n) {
    state.step = n;
    save();
    $$(".step").forEach(function (el) { el.classList.toggle("active", Number(el.dataset.step) === n); });
    $$(".exp-steps span").forEach(function (el) {
      var s = Number(el.dataset.step);
      el.classList.toggle("current", s === n);
      el.classList.toggle("done", s < n);
    });
    if (n === 5) buildResult();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---------------- 第一轮:建档 ---------------- */
  function renderEventModes() {
    $$("#eventModes .chip").forEach(function (btn) {
      btn.classList.toggle("active", btn.dataset.mode === state.eventMode);
      btn.onclick = function () {
        state.eventMode = btn.dataset.mode;
        state.eventCardId = null;
        renderEventModes();
        renderEventArea();
        save();
      };
    });
  }

  function renderEventArea() {
    var card = $("#eventCard");
    var ta = $("#eventText");
    if (state.eventMode === "own") {
      ta.classList.remove("hidden");
      card.classList.add("hidden");
      ta.value = state.eventText;
      ta.oninput = function () { state.eventText = ta.value; save(); };
    } else if (state.eventMode === "card") {
      ta.classList.add("hidden");
      card.classList.remove("hidden");
      if (state.eventCardId) {
        var c = CARDS.events.find(function (x) { return x.id === state.eventCardId; });
        card.innerHTML =
          '<div class="dc-label">压力事件卡 · ' + c.id + '</div>' +
          '<div class="dc-text">' + c.text + '</div>' +
          '<div class="dc-single">抽到它，就替写卡的人把这一局打完。处理完，它还是一张干净的卡。</div>';
      } else {
        card.innerHTML =
          '<div class="dc-label">压力事件卡</div>' +
          '<div class="dc-text">还没有抽卡。</div>' +
          '<div class="dc-single"><button class="link" id="btnDrawEvent">抽一张事件卡</button></div>';
        var b = $("#btnDrawEvent");
        if (b) b.onclick = function () {
          state.eventCardId = pickRandom(CARDS.events, state.eventCardId).id;
          renderEventArea();
          save();
        };
      }
    } else {
      ta.classList.add("hidden");
      card.classList.add("hidden");
    }
  }

  /* ---------------- 第二轮:会诊 ---------------- */
  function renderLensGrid() {
    var grid = $("#lensGrid");
    grid.innerHTML = "";
    CARDS.lenses.forEach(function (L) {
      var div = document.createElement("div");
      div.className = "mini-card";
      div.dataset.id = L.id;
      var sel = state.lenses.indexOf(L.id) !== -1;
      if (sel) div.classList.add("selected");
      div.innerHTML =
        '<div class="mc-id">' + L.id + '</div>' +
        '<div class="mc-name">' + L.name + '</div>' +
        '<div class="mc-desc">' + L.desc + '</div>' +
        '<div class="mc-ask">' + L.ask + '</div>' +
        '<button class="flip-btn" type="button">看问题</button>';
      var flipBtn = div.querySelector(".flip-btn");
      flipBtn.onclick = function (e) {
        e.stopPropagation();
        div.classList.toggle("flipped");
      };
      div.onclick = function () {
        toggleLens(L.id);
      };
      grid.appendChild(div);
    });
  }

  function toggleLens(id) {
    var i = state.lenses.indexOf(id);
    if (i !== -1) {
      state.lenses.splice(i, 1);
    } else {
      if (state.lenses.length >= 2) {
        // 最多两张:替换最早选的一张
        state.lenses.shift();
      }
      state.lenses.push(id);
    }
    renderLensGrid();
    save();
  }

  function renderPhraseGrid() {
    var grid = $("#phraseGrid");
    grid.innerHTML = "";
    CARDS.phrases.forEach(function (p) {
      var div = document.createElement("div");
      div.className = "phrase-card";
      div.dataset.id = p.id;
      if (state.phraseId === p.id) div.classList.add("selected");
      var html = p.text.replace(/____/g, "<em>____</em>");
      div.innerHTML = '<span class="pc-id">' + p.id + '</span>' + html;
      div.onclick = function () {
        state.phraseId = p.id;
        state.phraseVals = [];
        renderPhraseGrid();
        renderRewriteArea();
        save();
      };
      grid.appendChild(div);
    });
  }

  function renderRewriteArea() {
    var area = $("#rewriteArea");
    var p = CARDS.phrases.find(function (x) { return x.id === state.phraseId; });
    if (!p) { area.classList.add("hidden"); area.innerHTML = ""; return; }
    area.classList.remove("hidden");
    var preview = composeRewrite();
    if (p.blanks > 0) {
      var parts = p.text.split("____");
      var html = '<div class="ra-title">把空白填上</div><div class="blank-line">';
      for (var i = 0; i < parts.length; i++) {
        html += parts[i];
        if (i < parts.length - 1) {
          var val = state.phraseVals[i] || "";
          html += '<input class="blank-input" data-i="' + i + '" value="' + val.replace(/"/g, "&quot;") + '" placeholder="写一点">';
        }
      }
      html += "</div>";
      if (preview) {
        html += '<div class="preview">现在的改写句：<b>' + preview + "</b></div>";
      }
      area.innerHTML = html;
      $$("#rewriteArea .blank-input").forEach(function (inp) {
        inp.oninput = function () {
          state.phraseVals[Number(inp.dataset.i)] = inp.value;
          var pv = composeRewrite();
          var pEl = area.querySelector(".preview");
          if (pv) {
            if (!pEl) {
              pEl = document.createElement("div");
              pEl.className = "preview";
              area.appendChild(pEl);
            }
            pEl.innerHTML = "现在的改写句：<b>" + pv + "</b>";
          }
          save();
        };
      });
    } else {
      var html2 = '<div class="ra-title">写一句你的改写</div>' +
        '<textarea class="write-field" id="freeRewrite" rows="3" placeholder="用上面这个句式，把这件事重新说一遍。"></textarea>' +
        '<div class="preview" id="rewritePreview"></div>';
      area.innerHTML = html2;
      var ta = $("#freeRewrite");
      ta.value = state.rewriteFree;
      ta.oninput = function () {
        state.rewriteFree = ta.value;
        var pv = composeRewrite();
        var pEl = $("#rewritePreview");
        if (pv) pEl.innerHTML = "现在的改写句：<b>" + pv + "</b>";
        else pEl.innerHTML = "";
        save();
      };
    }
  }

  /* ---------------- 第三轮:随机事件 ---------------- */
  function renderRandomCard() {
    var card = $("#randomCard");
    if (!state.randomId) {
      card.classList.add("hidden");
      return;
    }
    var x = CARDS.randoms.find(function (r) { return r.id === state.randomId; });
    card.classList.remove("hidden");
    card.innerHTML =
      '<div class="dc-label">随机事件卡 · ' + x.id + " " + x.name + '</div>' +
      '<div class="dc-text">' + x.desc + '</div>' +
      '<div class="dc-single">' + x.single + '</div>';
  }

  /* ---------------- 第四轮:处方 ---------------- */
  function renderResGrid() {
    var grid = $("#resGrid");
    grid.innerHTML = "";
    CARDS.resources.forEach(function (r) {
      var div = document.createElement("div");
      div.className = "mini-card";
      if (state.resources.indexOf(r.id) !== -1) div.classList.add("selected");
      div.innerHTML =
        '<div class="mc-id">' + r.id + '</div>' +
        '<div class="mc-name">' + r.text + '</div>';
      div.onclick = function () {
        var i = state.resources.indexOf(r.id);
        if (i !== -1) state.resources.splice(i, 1);
        else {
          if (state.resources.length >= 2) {
            state.resources.shift();
          }
          state.resources.push(r.id);
        }
        renderResGrid();
        save();
      };
      grid.appendChild(div);
    });
  }

  function renderMsgPresets() {
    var box = $("#msgPresets");
    box.innerHTML = "";
    PRESET_MSGS.forEach(function (m, i) {
      var div = document.createElement("div");
      div.className = "preset" + (state.msgPreset === i ? " active" : "");
      div.textContent = m;
      div.onclick = function () {
        state.msgPreset = i;
        renderMsgPresets();
        save();
      };
      box.appendChild(div);
    });
    var custom = $("#msgCustom");
    custom.value = state.msgCustom;
    custom.oninput = function () { state.msgCustom = custom.value; save(); };
  }

  /* ---------------- 结果页 ---------------- */
  function buildResult() {
    if (!state.no) {
      var d = new Date();
      state.no =
        String(d.getMonth() + 1).padStart(2, "0") +
        String(d.getDate()).padStart(2, "0");
    }
    var lensNames = state.lenses.map(function (id) {
      var l = CARDS.lenses.find(function (x) { return x.id === id; });
      return l ? l.name : "";
    }).filter(Boolean);
    var canvas = ArchiveCard.draw({
      no: state.no,
      event: currentEventText(),
      lensNames: lensNames,
      rewrite: composeRewrite(),
      resources: currentResources(),
      message: currentMessage()
    });
    var img = $("#resultImg");
    img.src = canvas.toDataURL("image/png");
    window.__archiveCanvas = canvas;
  }

  /* ---------------- 初始化 ---------------- */
  function init() {
    // 草稿提示
    var draft = load();
    if (draft && draft.step > 0) {
      var banner = $("#draftBanner");
      banner.classList.remove("hidden");
      $("#btnResumeDraft").onclick = function () {
        state = Object.assign(fresh(), draft);
        banner.classList.add("hidden");
        renderAll();
        goStep(state.step);
      };
      $("#btnDiscardDraft").onclick = function () {
        state = fresh();
        banner.classList.add("hidden");
        renderAll();
        goStep(0);
      };
    }

    renderAll();
    goStep(state.step);

    $("#btnStart").onclick = function () { state.eventMode = "own"; goStep(1); renderEventModes(); renderEventArea(); };

    // 第一轮按钮
    $("#btn1Back").onclick = function () { goStep(0); };
    $("#btn1Next").onclick = function () { goStep(2); };

    // 第二轮按钮
    $("#btn2Back").onclick = function () { goStep(1); };
    $("#btn2Next").onclick = function () { goStep(3); };

    // 第三轮按钮
    $("#btnDrawRandom").onclick = function () {
      state.randomId = pickRandom(CARDS.randoms, state.randomId).id;
      renderRandomCard();
      save();
    };
    $("#btn3Back").onclick = function () { goStep(2); };
    $("#btn3Next").onclick = function () { goStep(4); };

    // 第四轮按钮
    $("#btn4Back").onclick = function () { goStep(3); };
    $("#btn4Next").onclick = function () { goStep(5); };

    // 结果页按钮
    $("#btnDownload").onclick = function () {
      if (window.__archiveCanvas) {
        ArchiveCard.download(window.__archiveCanvas, "压力档案-" + (state.no || "") + ".png");
      }
    };
    $("#btnRestart").onclick = function () {
      state = fresh();
      try { localStorage.removeItem(DRAFT_KEY); } catch (e) {}
      renderAll();
      goStep(0);
    };
  }

  function renderAll() {
    renderEventModes();
    renderEventArea();
    renderLensGrid();
    renderPhraseGrid();
    renderRewriteArea();
    renderRandomCard();
    var extra = $("#randomExtra");
    extra.value = state.randomExtra;
    extra.oninput = function () { state.randomExtra = extra.value; save(); };
    renderResGrid();
    renderMsgPresets();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
