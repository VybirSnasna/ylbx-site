/* ============================================================
   档案卡生成:把玩家的会诊结果画成一张“压力档案”图片
   视觉与实体卡一致:纸感米白、墨蓝、宋体、虚线分隔
   ============================================================ */

window.ArchiveCard = (function () {
  var FONT = '"Noto Serif SC","Source Han Serif SC","Source Han Serif","Songti SC","SimSun",serif';
  var ink = "#24304a", soft = "#4b5265", faint = "#8b8577";
  var line = "#d8cfbe", lineStrong = "#b9ae99", accent = "#a8432d", olive = "#6e6a58";

  function wrapLines(ctx, text, maxW, maxLines) {
    var lines = [];
    var cur = "";
    var chars = String(text || "").split("");
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      if (ch === "\n") { lines.push(cur); cur = ""; if (lines.length >= maxLines) break; continue; }
      var test = cur + ch;
      if (ctx.measureText(test).width > maxW && cur.length) {
        lines.push(cur);
        cur = ch;
      } else {
        cur = test;
      }
      if (lines.length >= maxLines) break;
    }
    if (cur && lines.length < maxLines) lines.push(cur);
    return lines;
  }

  function rr(ctx, x, y, w, h) {
    ctx.beginPath();
    ctx.moveTo(x + 8, y);
    ctx.arcTo(x + w, y, x + w, y + h, 8);
    ctx.arcTo(x + w, y + h, x, y + h, 8);
    ctx.arcTo(x, y + h, x, y, 8);
    ctx.arcTo(x, y, x + w, y, 8);
    ctx.closePath();
  }

  function rule(ctx, y, x1, x2, dashed) {
    ctx.save();
    ctx.strokeStyle = dashed ? line : lineStrong;
    ctx.lineWidth = 1;
    if (dashed) ctx.setLineDash([3, 5]); else ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.lineTo(x2, y);
    ctx.stroke();
    ctx.restore();
  }

  function sectionLabel(ctx, num, title, y) {
    ctx.save();
    ctx.fillStyle = olive;
    ctx.font = "600 19px " + FONT;
    ctx.textAlign = "left";
    ctx.fillText(num, 56, y);
    ctx.fillStyle = ink;
    ctx.fillText(title, 96, y);
    ctx.restore();
  }

  function drawParagraph(ctx, text, x, y, maxW, maxLines, size, lh) {
    ctx.save();
    ctx.fillStyle = ink;
    ctx.font = size + "px " + FONT;
    ctx.textAlign = "left";
    var lines = wrapLines(ctx, text, maxW, maxLines);
    for (var i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], x, y + i * lh);
    }
    ctx.restore();
    return y + Math.max(lines.length, 1) * lh;
  }

  /* state: {
       no, event, lensNames[], rewrite,
       resources: [{id, text}, {id, text}], message
     } */
  function draw(state) {
    var W = 960, H = 1360, S = 2;
    var canvas = document.createElement("canvas");
    canvas.width = W * S;
    canvas.height = H * S;
    var ctx = canvas.getContext("2d");
    ctx.scale(S, S);

    // 纸底
    ctx.fillStyle = "#f7f2e8";
    ctx.fillRect(0, 0, W, H);
    // 内框
    ctx.strokeStyle = line;
    ctx.lineWidth = 1;
    ctx.strokeRect(24, 24, W - 48, H - 48);

    // 编号
    ctx.fillStyle = olive;
    ctx.font = "17px " + FONT;
    ctx.textAlign = "right";
    ctx.fillText("No. " + (state.no || "0000"), W - 64, 76);

    // 标题
    ctx.textAlign = "left";
    ctx.fillStyle = ink;
    ctx.font = "600 60px " + FONT;
    ctx.fillText("压力档案", 56, 166);
    ctx.fillStyle = faint;
    ctx.font = "19px " + FONT;
    ctx.fillText("压力变形记 · 会诊用纸", 58, 204);
    rule(ctx, 232, 56, W - 56, false);

    // 01 压力事件
    sectionLabel(ctx, "01", "压力事件", 286);
    rule(ctx, 306, 56, W - 56, true);
    drawParagraph(ctx, state.event || "（这张卡暂时空着）", 56, 358, W - 112, 3, 26, 42);

    // 02 改写句
    sectionLabel(ctx, "02", "改写句", 520);
    rule(ctx, 540, 56, W - 56, true);
    var lensLine = (state.lensNames && state.lensNames.length)
      ? "所戴透镜：" + state.lensNames.join("、")
      : "所戴透镜：（这轮还没挑）";
    ctx.fillStyle = olive;
    ctx.font = "17px " + FONT;
    ctx.fillText(lensLine, 56, 578);
    drawParagraph(ctx, state.rewrite || "（还没有改写，先留着空）", 56, 634, W - 112, 3, 26, 42);

    // 03 资源处方
    sectionLabel(ctx, "03", "资源处方", 806);
    rule(ctx, 826, 56, W - 56, true);
    var boxes = [
      { x: 56, w: 396 },
      { x: 508, w: 396 }
    ];
    for (var i = 0; i < boxes.length; i++) {
      var b = boxes[i];
      var res = state.resources && state.resources[i];
      rr(ctx, b.x, 852, b.w, 168);
      ctx.strokeStyle = lineStrong;
      ctx.setLineDash([]);
      ctx.stroke();
      ctx.fillStyle = olive;
      ctx.font = "16px " + FONT;
      ctx.textAlign = "left";
      ctx.fillText("资源 " + (i + 1), b.x + 18, 884);
      ctx.fillStyle = accent;
      ctx.font = "15px " + FONT;
      ctx.fillText(res ? "编号：" + res.id : "编号：", b.x + 18, 912);
      ctx.fillStyle = ink;
      ctx.font = "24px " + FONT;
      var rl = wrapLines(ctx, res ? res.text : "（空）", b.w - 36, 2);
      for (var j = 0; j < rl.length; j++) ctx.fillText(rl[j], b.x + 18, 948 + j * 34);
    }

    // 04 给这张卡的主人
    sectionLabel(ctx, "04", "给这张卡的主人", 1096);
    rule(ctx, 1116, 56, W - 56, true);
    drawParagraph(ctx, state.message || "（第四轮传回来的留言会写在这里）", 56, 1170, W - 112, 3, 26, 40);

    // 页脚
    rule(ctx, 1272, 56, W - 56, false);
    ctx.fillStyle = olive;
    ctx.font = "17px " + FONT;
    ctx.textAlign = "left";
    ctx.fillText("《压力变形记》", 56, 1306);
    ctx.textAlign = "right";
    ctx.fillText("黄昏收藏家", W - 56, 1306);
    ctx.fillStyle = "#9a927f";
    ctx.font = "14px " + FONT;
    ctx.textAlign = "center";
    ctx.fillText("仅用于心理健康教育 · 不替代心理咨询或诊断", W / 2, 1334);

    return canvas;
  }

  function toDataURL(canvas) {
    return canvas.toDataURL("image/png");
  }

  function download(canvas, filename) {
    var a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = filename || "压力档案.png";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  return { draw: draw, toDataURL: toDataURL, download: download };
})();
