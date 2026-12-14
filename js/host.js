/* ============================================================
   主持模式 · 大屏计时与台词提示
   用笔记本连投影,按空格推进轮次
   ============================================================ */

(function () {
  "use strict";

  var $ = function (s) { return document.querySelector(s); };

  var PHASES = [
    {
      no: "01", title: "开场准备", sub: "签到、布置场地、给观察员发提示卡", dur: 5 * 60,
      script: [
        "把卡牌和档案盒摆到每桌中间：<b>每桌一套通用卡</b>（透镜 9、句式 6、资源 12、随机 4），8 张事件卡放在档案盒旁边。",
        "白板或大白纸准备好，等会儿画「建档 → 会诊 → 随机事件 → 处方 → 展览」的流程。",
        "两位观察员拿到提示卡：站在边上观察，不参与讨论，记录谁一直没说话、哪里卡住了。"
      ],
      actions: ["每桌一套通用卡", "档案盒 + 事件卡", "观察员提示卡", "白板画流程"]
    },
    {
      no: "02", title: "热身 · 情绪天气", sub: "互相认识，把话题引到情绪和压力上", dur: 10 * 60,
      script: [
        "“咱们先来个快的。围个圈，每人用一个天气形容现在的心情，再配一个动作。我先来：多云转晴，配一个伸懒腰。”",
        "“下一个人先复述上一个人的天气和动作，再报自己的。想不到就用‘雾’，配一个神秘点的表情。”",
        "一圈下来之后，所有人闭眼，用手指比一个 0 到 10 的数，代表最近一周的压力。数一二三一起举手，睁眼互相看一眼，不用解释。",
        "最后三分钟：白板画流程，讲清匿名、自愿、可以 pass，分桌发档案卡和彩笔。"
      ],
      actions: ["组织围圈", "示范天气动作", "闭眼压力温度计", "宣读四条约定"]
    },
    {
      no: "03", title: "第一轮 · 建档", sub: "匿名写下压力事件，或抽一张事件卡", dur: 4 * 60,
      script: [
        "“每人领一张压力档案卡，写下最近一件让你有压力的事，一两句话就好，<b>不署名</b>。”",
        "“写不出来、或者不想写，就从桌上的压力事件卡里抽一张，替你的位置参赛。写完折起来，扔进档案盒。”",
        "收齐后把盒子晃几下，打乱。"
      ],
      actions: ["发档案卡", "提醒不想写可以抽卡", "收卡、打乱档案盒"]
    },
    {
      no: "04", title: "第二轮 · 会诊", sub: "4~5 人一桌，轮流当主治", dur: 8 * 60,
      script: [
        "“每桌 4 到 5 人，轮流当主治。主治从档案盒抽一张卡念给大家听；全桌一起从认知透镜卡里挑 1 到 2 张，猜‘这件事背后可能戴着哪副眼镜’。”",
        "“<b>不要求猜得准，要求敢猜</b>，讨论的过程比结论重要。”",
        "“然后主治再挑一张改写句式卡，把这件事改写一遍，写在卡的右侧。不是改成‘正能量’，而是让它更贴近事实。”",
        "8 分钟大概能处理 2 到 3 张卡，剩下的直接进第四轮，不拖堂。"
      ],
      actions: ["巡桌", "示范猜法：我猜是灾难化", "提前 1 分钟提醒"]
    },
    {
      no: "05", title: "第三轮 · 随机事件", sub: "抽一张随机事件卡，给这一轮加点变数", dur: 6 * 60,
      script: [
        "“每桌抽一张随机事件卡，按卡面要求继续或重做。”",
        "“这一轮是故意的：打破‘标准答案’的感觉，顺便制造点笑点，让大家别把会诊当成考试。”",
        "如果场面已经很热，可以快速跳过，直接进第四轮。"
      ],
      actions: ["每桌发一张随机事件卡", "维持节奏", "留意谁的情绪状态"]
    },
    {
      no: "06", title: "第四轮 · 处方回收", sub: "挑两张资源卡，把卡传一圈", dur: 7 * 60,
      script: [
        "“每人从档案盒里随机取回一张卡——匿名，认不出是不是自己的，<b>这是有意的</b>。”",
        "“从资源卡里挑两张贴上去当处方，贴在卡下面的两个空位。”",
        "“再把卡顺时针传一圈，每人往卡背写一句给原主人的话，签不签名随意。传回原点，一张完整的‘变形后档案’就齐了。”"
      ],
      actions: ["组织传圈", "确认每张卡贴满两张资源", "提醒自愿、不评价"]
    },
    {
      no: "07", title: "总结 · 变形展览会", sub: "感受 → 发现 → 迁移", dur: 10 * 60,
      script: [
        "“把处理完的档案卡贴到白板上展览，自愿分享。”",
        "“第一问看感受：哪一轮最触动你？第二问看发现：你发现自己平时常戴哪副透镜？第三问看迁移：今天听到的改写句、资源卡，哪一条你今晚真的会去用？”",
        "“想说就说，可以 pass；不评判、不追问；今天桌上说的话，留在组内。”",
        "收尾可以这样说：<b>压力不是敌人，它可以被看见、被改写、被支持。</b>"
      ],
      actions: ["按三问引导", "收尾总结", "拍照避开卡面内容"]
    },
    {
      no: "08", title: "反馈与复盘", sub: "回收反馈表，小组复盘", dur: 10 * 60,
      script: [
        "“感谢大家来参与。请每人填一份反馈表——扫二维码或直接打开链接都行，主要问三件事：规则好不好懂、哪一轮最绕、有没有让人不舒服的环节。”",
        "“小组活动后复盘：计时准不准、控场稳不稳、分享时间够不够，记录改进点。”"
      ],
      actions: ["发反馈表链接（feedback.html）", "回收问卷", "小组复盘记录"]
    }
  ];

  var state = { idx: 0, running: false, remaining: 0, elapsed: 0, started: false };
  var timerId = null;

  function fmt(sec) {
    var m = Math.floor(sec / 60), s = sec % 60;
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }

  function applyPhase(i) {
    state.idx = (i + PHASES.length) % PHASES.length;
    var p = PHASES[state.idx];
    state.remaining = p.dur;
    state.running = false;
    clearInterval(timerId);
    timerId = null;
    $("#phaseNo").textContent = p.no + " / " + String(PHASES.length).padStart(2, "0");
    $("#phaseTitle").textContent = p.title;
    $("#phaseSub").textContent = p.sub;
    $("#scriptBox").innerHTML = p.script.map(function (s) { return "<p>" + s + "</p>"; }).join("");
    $("#actionBox").innerHTML = p.actions.map(function (s) { return "<li>" + s + "</li>"; }).join("");
    $("#btnStart").textContent = "开始计时";
    renderTimer();
    renderDots();
  }

  function renderTimer() {
    var p = PHASES[state.idx];
    var remain = state.remaining;
    var timerEl = $("#timer");
    var bar = $("#timerFill");
    var overtip = $("#overtip");
    timerEl.textContent = fmt(remain);
    var ratio = remain / p.dur;
    bar.style.width = Math.max(0, ratio * 100) + "%";
    timerEl.classList.remove("warn", "over");
    bar.classList.remove("warn", "over");
    if (remain <= 0) {
      timerEl.classList.add("over");
      bar.classList.add("over");
      overtip.textContent = "时间到——可以进入下一轮了。";
    } else if (remain <= 60) {
      timerEl.classList.add("warn");
      bar.classList.add("warn");
      overtip.textContent = "还有不到 1 分钟，提醒大家收尾。";
    } else {
      overtip.textContent = "";
    }
    $("#elapsed").textContent = fmt(state.elapsed);
  }

  function renderDots() {
    var dots = $("#dots");
    dots.innerHTML = "";
    PHASES.forEach(function (p, i) {
      var s = document.createElement("span");
      if (i < state.idx) s.className = "done";
      if (i === state.idx) s.className = "current";
      dots.appendChild(s);
    });
  }

  function tick() {
    if (!state.running) return;
    state.remaining -= 1;
    state.elapsed += 1;
    if (state.remaining <= 0) {
      state.remaining = 0;
      state.running = false;
      clearInterval(timerId);
      timerId = null;
      $("#btnStart").textContent = "开始计时";
    }
    renderTimer();
  }

  function toggleTimer() {
    var p = PHASES[state.idx];
    if (state.running) {
      state.running = false;
      clearInterval(timerId);
      timerId = null;
      $("#btnStart").textContent = "继续计时";
    } else {
      if (state.remaining <= 0) state.remaining = p.dur;
      state.running = true;
      timerId = setInterval(tick, 1000);
      $("#btnStart").textContent = "暂停计时";
    }
  }

  function next() { stopTimer(); applyPhase(state.idx + 1); }
  function prev() { stopTimer(); applyPhase(state.idx - 1); }

  function stopTimer() {
    state.running = false;
    clearInterval(timerId);
    timerId = null;
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen();
    }
  }

  function init() {
    applyPhase(0);
    $("#btnStart").onclick = toggleTimer;
    $("#btnNext").onclick = next;
    $("#btnPrev").onclick = prev;
    var fsBtn = document.querySelector("#btnFullscreen");
    if (fsBtn) fsBtn.onclick = toggleFullscreen;

    document.addEventListener("keydown", function (e) {
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.tagName === "SELECT")) return;
      if (e.code === "Space" || e.key === "ArrowRight") { e.preventDefault(); next(); }
      else if (e.key === "ArrowLeft" || e.key === "Backspace") { e.preventDefault(); prev(); }
      else if (e.key === "s" || e.key === "S") toggleTimer();
      else if (e.key === "r" || e.key === "R") {
        stopTimer();
        state.remaining = PHASES[state.idx].dur;
        $("#btnStart").textContent = "开始计时";
        renderTimer();
      } else if (e.key === "f" || e.key === "F") {
        toggleFullscreen();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
