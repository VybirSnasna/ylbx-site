/* 卡牌图鉴:翻转 + 分类筛选 */
(function () {
  var $ = function (s) { return document.querySelector(s); };

  var GROUPS = [
    { key: "lens", label: "认知透镜", ids: CARDS.lenses.map(function (x) { return x.id; }) },
    { key: "phrase", label: "改写句式", ids: CARDS.phrases.map(function (x) { return x.id; }) },
    { key: "resource", label: "资源处方", ids: CARDS.resources.map(function (x) { return x.id; }) },
    { key: "event", label: "压力事件", ids: CARDS.events.map(function (x) { return x.id; }) },
    { key: "random", label: "随机事件", ids: CARDS.randoms.map(function (x) { return x.id; }) },
    { key: "archive", label: "压力档案", ids: ["archive"] }
  ];

  function titleOf(key, id) {
    if (key === "lens") return (CARDS.lenses.find(function (x) { return x.id === id; }) || {}).name || "";
    if (key === "phrase") return "改写句式 " + id.slice(1);
    if (key === "resource") return (CARDS.resources.find(function (x) { return x.id === id; }) || {}).text || "";
    if (key === "event") return (CARDS.events.find(function (x) { return x.id === id; }) || {}).text || "";
    if (key === "random") return (CARDS.randoms.find(function (x) { return x.id === id; }) || {}).name || "";
    return "压力档案卡";
  }

  function build() {
    var grid = $("#galGrid");
    grid.innerHTML = "";
    GROUPS.forEach(function (g) {
      g.ids.forEach(function (id) {
        var front = id === "archive" ? "assets/cards/archive_front.png" : "assets/cards/" + id + "_front.png";
        var back = id === "archive" ? "assets/cards/archive_back.png" : "assets/cards/" + id + "_back.png";
        var item = document.createElement("div");
        item.className = "gal-item";
        item.dataset.group = g.key;
        item.innerHTML =
          '<div class="flip">' +
            '<div class="flip-inner">' +
              '<div class="flip-face front"><img src="' + front + '" alt="' + id + ' 正面" loading="lazy"></div>' +
              '<div class="flip-face back"><img src="' + back + '" alt="' + id + ' 背面" loading="lazy"></div>' +
            "</div>" +
          "</div>" +
          '<div class="gal-cap"><span class="gid">' + (id === "archive" ? "A5" : id) + '</span><span class="gname">' + titleOf(g.key, id) + "</span></div>";
        item.querySelector(".flip").onclick = function () {
          item.querySelector(".flip").classList.toggle("flipped");
        };
        grid.appendChild(item);
      });
    });
  }

  function bindFilters() {
    var filters = document.querySelectorAll(".filter");
    filters.forEach(function (btn) {
      btn.onclick = function () {
        filters.forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        var key = btn.dataset.group;
        document.querySelectorAll(".gal-item").forEach(function (item) {
          item.style.display = key === "all" || item.dataset.group === key ? "" : "none";
        });
      };
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    build();
    bindFilters();
  });
})();
