// 收集志永哥要「說」的每一段話（整段一個檔）→ tools/voice/lines_all.json
// 用法：node tools/voice/collect_all.js
// key＝整段文字 SHA-1 前 12 碼＝assets/voice/<key>.mp3；台詞改了 key 就會變，要重新產生那一段
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const root = path.join(__dirname, "..", ".."), window = {};
eval(fs.readFileSync(path.join(root, "js", "data.js"), "utf8"));
const T = window.TOUR, Y = T.guoqian, L = T.laoqian;
const hash = (s) => crypto.createHash("sha1").update(s, "utf8").digest("hex").slice(0, 12);
// 跟 js/app.js 的 voiceText 一樣：不唸資料出處；農曆那句不唸今天日期
const voiceText = (s) => s.replace(/（資料：[^）]*）/g, "").replace(/^今天是農曆[^，]+，(?=下一次)/, "").replace(/^今天是農曆[^，]+，(?=剛好)/, "今天").trim();

const out = [], seen = new Map();
const add = (部分, 位置, text) => {
  if (!text || text.includes("{lunarHint}")) return;
  const t = voiceText(text.replaceAll("{name}", T.guide.name)), key = hash(t);
  if (seen.has(key)) return;
  seen.set(key, 1); out.push({ key, 部分, 位置, 原稿: t, 口語: spoken(t) });
};

// 畫面文字 → 唸法：括號、年份、數字、難字。{zun4} 是直接指定拼音
const D = "〇一二三四五六七八九";
const yr = (s) => [...s].map((c) => D[+c]).join("");
function spoken(t) {
  const FIX = [
    [/（一正一反）/g, "，就是一正一反，"], [/（從神明往外看是左手邊）/g, "，從神明往外看是左手邊"], [/（包括徐德文）/g, "，包括徐德文，"],
    [/（傳統寫法由右往左讀）/g, "，傳統寫法是由右往左讀"], [/（\d+）/g, ""],
    [/921/g, "九二一"], [/民國 ?88 ?年/g, "民國八十八年"], [/(\d{4}) ?年/g, (_, y) => yr(y) + "年"],
    [/第 ?(\d) ?站/g, (_, d) => "第" + D[+d] + "站"], [/(\d) ?月/g, (_, d) => D[+d] + "月"],
    [/　/g, "，"], [/」「/g, "、"], [/[「」『』]/g, ""], [/：/g, "，"], [/；/g, "，"],
    [/宮/g, "公"],
    [/擲/g, "{zhi2}"], [/筊/g, "{jiao3}"], [/圳/g, "{zun4}"], [/礱/g, "{long2}"], [/陂長/g, "{pi2}{zhang3}"], [/犒將/g, "{kao4}{jiang4}"], [/犒/g, "{kao4}"],
    [/尉遲恭/g, "{yu4}{chi2}恭"], [/弼/g, "必"], [/乩/g, "{ji1}"], [/菅筍/g, "{jian1}筍"], [/粄/g, "{ban3}"], [/覓/g, "{mi4}"],
    [/剋/g, "克"], [/鐧/g, "{jian3}"], [/隘/g, "{ai4}"], [/銃/g, "{chong4}"], [/楹/g, "{ying2}"], [/祟/g, "{sui4}"], [/匾/g, "{bian3}"],
    [/重抽/g, "{chong2}抽"], [/慢慢長就好/g, "慢慢{zhang3}就好"], [/才長得/g, "才{zhang3}得"], [/還長得/g, "還{zhang3}得"], [/都長得/g, "都{zhang3}得"],
    [/降/g, "{jiang4}"], [/ /g, ""], [/，，+/g, "，"], [/，([。！？])/g, "$1"], [/^，/, ""],
  ];
  return FIX.reduce((s, [a, b]) => s.replace(a, b), t);
}

add("首頁", "開場問候", T.guide.hello);
add("首頁", "人物小卡", T.guide.profile.voice);
add("總覽圖", "對話框", T.overview.say);
add("總覽圖", "四營說明卡", T.overview.campDesc);
T.overview.camps.forEach((c) => add("總覽圖", c.name + "說明卡", c.desc));
add("地圖", "對話框", T.map.say); add("地圖", "走完全程", T.map.doneSay);
T.stops.forEach((s) => add("地圖", `第 ${s.pin.n} 站介紹卡`, s.intro));
for (const s of T.stops) {
  const g = `第 ${s.pin.n} 站 ${s.title}`;
  s.script.forEach((l, i) => {
    const kind = { quiz: "照片問答", choice: "選擇題", explore: "找細節", lookup: "抬頭看" }[l.type] || "解說";
    add(g, `${i + 1} ${kind}`, l.say); add(g, `${i + 1} 答對`, l.right); add(g, `${i + 1} 答錯`, l.wrong); add(g, `${i + 1} 找完`, l.done);
  });
  s.hotspots.forEach((h) => add(g, `說明卡「${h.title}」`, h.desc));
}
const K = T.stops.find((s) => s.id === "kaojiang"), kg = `第 ${K.pin.n} 站 ${K.title}`;
["這個月初二", "這個月十六", "下個月初二"].forEach((n) => add(kg, "犒將日提示", `下一次犒將是${n}下午，有空可以再來看看！`));
add(kg, "犒將日提示", "今天剛好就是犒將日！下午三點到五點來，就有機會看到。");
add(kg, "犒將日提示", "每月農曆初二、十六下午三點到五點來，就有機會看到犒將喔！");
add("各站共用", "找完（沒寫專屬台詞時）", "厲害喔，細節都被你找到了！");

const G = "求籤流程";
add(G, "選籤筒", "想抽哪一筒？左邊是用大茅埔山水寫的新籤，右邊是泰興宮的古早藥籤。");
Y.intro.forEach((t) => add(G, "山水籤介紹", t)); L.intro.forEach((t) => add(G, "藥籤介紹", t));
add(G, "選出生年", Y.bornSay); add(G, "搖籤", Y.shakeSay); add(G, "搖籤", L.shakeSay);
[..."甲乙丙丁戊己庚辛壬癸"].forEach((c, i) => add(G, "本命", `你的本命是「${c}${"木木火火土土金金水水"[i]}」。`));
add(G, "擲筊說明", Y.jiaoSay); add(G, "擲筊說明", L.jiaoSay);
add(G, "準備擲筊", "雙手捧著筊杯，心裡默念剛剛想問的事。準備好了，就按「擲筊」。");
add(G, "準備擲筊", "雙手捧著筊杯，心裡默念剛剛想問的事。準備好了，再往上輕輕一甩。");
Object.values(Y.jiao).forEach((j) => add(G, "擲筊結果", `${j.name}！${j.desc}`));
add(G, "藥籤結果", L.resultSay);
add(G, "籤卡完成", "籤卡做好了！存下來，心藥方記得照著做，也可以分享給朋友。");
add(G, "籤卡完成", "籤卡做好了！可以存下來，或分享給朋友，看看東勢的水果跟你說了什麼。");
const W = Y.wuxing, rel = (t, m, q) => t.replaceAll("{me}", m).replaceAll("{q}", q);
add(G, "本命與籤", W.same);
for (const a in W.sheng) { add(G, "本命與籤", rel(W.helpMe, W.sheng[a], a)); add(G, "本命與籤", rel(W.iHelp, a, W.sheng[a])); add(G, "本命與籤", rel(W.iWin, a, W.ke[a])); add(G, "本命與籤", rel(W.winMe, W.ke[a], a)); }
const poem = (s) => s.poem.map((l, i) => l + (i % 2 ? "。" : "，")).join("");
Y.signs.forEach((s, i) => { const p = `第 ${i + 1} 籤`; add("山水籤", p + " 志永哥解籤", s.say); add("山水籤", p + " 籤詩", poem(s)); add("山水籤", p + " 小知識", s.note); });
L.signs.forEach((s) => { const p = `${s.ke} ${s.title}`; add("藥籤新解", p + " 解說", s.say); add("藥籤新解", p + " 籤詩", poem(s)); add("藥籤新解", p + " 白話", s.plain); add("藥籤新解", p + " 心藥方", s.rx.join("。") + "。" + s.use); add("藥籤新解", p + " 小知識", s.note); });

fs.writeFileSync(path.join(__dirname, "lines_all.json"), JSON.stringify(out, null, 1));
const n = {}; out.forEach((l) => (n[l.部分] = (n[l.部分] || 0) + 1));
console.log(n, "共", out.length, "段", out.reduce((a, l) => a + l.原稿.length, 0), "字");
if (process.argv[2] === "檢查") out.filter((l) => /[0-9a-zA-Z（）〈〉]/.test(l.口語.replace(/\{\w+\}/g, ""))).forEach((l) => console.log("未處理", l.口語));
