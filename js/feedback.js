/* ============================================================
   试玩反馈表:本地收集、导出 CSV
   数据只存在浏览器 localStorage
   ============================================================ */

(function () {
  "use strict";

  var $ = function (s) { return document.querySelector(s); };
  var KEY = "ylbx-feedback-v1";

  var ANSWERS = { total: 0, clarity: 0 };

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || "[]") || []; } catch (e) { return []; }
  }
  function save(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
  }

  function refreshCount() {
    var n = load().length;
    $("#fbCount").textContent = "已收集 " + n + " 份";
    $("#doneCount").textContent = "当前已收集：" + n + " 份";
  }

  function buildCsv(list) {
    var header = ["时间", "总体评分", "规则清晰度", "最绕的一轮", "最有意思的一轮", "不舒服环节", "不舒服细节", "时间安排", "改进建议"];
    var rows = list.map(function (r) {
      return [
        r.time,
        r.total,
        r.clarity,
        r.q3,
        r.q4,
        r.q5,
        r.q5text,
        r.q6,
        r.q7
      ].map(function (v) {
        var s = String(v == null ? "" : v).replace(/"/g, '""');
        return '"' + s + '"';
      }).join(",");
    });
    return "\ufeff" + header.join(",") + "\n" + rows.join("\n");
  }

  function download(name, text) {
    var blob = new Blob([text], { type: "text/csv;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
  }

  function bindScoreRows() {
    document.querySelectorAll(".score-row").forEach(function (row) {
      row.querySelectorAll(".score-btn").forEach(function (btn) {
        btn.onclick = function () {
          row.querySelectorAll(".score-btn").forEach(function (b) { b.classList.remove("active"); });
          btn.classList.add("active");
          ANSWERS[row.dataset.q] = Number(btn.dataset.v);
        };
      });
    });
  }

  function submit(e) {
    e.preventDefault();
    if (!ANSWERS.total || !ANSWERS.clarity) {
      alert("第 1、2 题请各选一个分数。");
      return;
    }
    var entry = {
      time: new Date().toLocaleString("zh-CN"),
      total: ANSWERS.total,
      clarity: ANSWERS.clarity,
      q3: $("#q3").value,
      q4: $("#q4").value,
      q5: $("#q5").value,
      q5text: $("#q5text").value.trim(),
      q6: $("#q6").value,
      q7: $("#q7").value.trim()
    };
    var list = load();
    list.push(entry);
    save(list);
    refreshCount();
    $("#doneMsg").textContent = "平均总体评分：" + (list.reduce(function (a, b) { return a + Number(b.total || 0); }, 0) / list.length).toFixed(2) + " / 5（共 " + list.length + " 份）。";
    $("#fbDone").classList.remove("hidden");
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  }

  function exportCsv() {
    var list = load();
    if (!list.length) {
      alert("还没有收集到反馈。");
      return;
    }
    download("压力变形记-试玩反馈-" + new Date().toISOString().slice(0, 10) + ".csv", buildCsv(list));
  }

  function resetForm() {
    ANSWERS.total = 0;
    ANSWERS.clarity = 0;
    document.querySelectorAll(".score-btn").forEach(function (b) { b.classList.remove("active"); });
    $("#q3").value = "";
    $("#q4").value = "";
    $("#q5").value = "没有";
    $("#q5text").value = "";
    $("#q6").value = "";
    $("#q7").value = "";
    $("#fbDone").classList.add("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function init() {
    bindScoreRows();
    refreshCount();
    $("#fbForm").addEventListener("submit", submit);
    $("#btnPrint").onclick = function () { window.print(); };
    $("#btnExport").onclick = exportCsv;
    $("#btnExport2").onclick = exportCsv;
    $("#btnAgain").onclick = resetForm;
  }

  document.addEventListener("DOMContentLoaded", init);
})();
