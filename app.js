"use strict";
// content.js 提供课件文字、章节、术语和练习。原图只在翻到对应页时加载。
const lite = false;
const slidePath = (i) => "./slides/" + String(i + 1).padStart(3, "0") + ".png";
const shareBase = "https://imzzacc.github.io/database-bilingual-review/";
const $ = (x) => document.getElementById(x),
  main = $("main"),
  panel = $("panel"),
  zoom = $("zoom"),
  esc = (x) =>
    String(x)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
const key = "database-bilingual-review-v1",
  clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let saved = {},
  storageOK = true;
try {
  saved = JSON.parse(localStorage.getItem(key) || "{}");
} catch (e) {
  storageOK = false;
}
let pos = clamp(+saved.pos || 0, 0, 579),
  qi = clamp(+saved.qi || 0, 0, 19),
  seen = new Set(saved.read || []),
  star = new Set(saved.star || []),
  size = saved.size || 18,
  mode = "",
  hideCN = false,
  textview = lite,
  answers = saved.a || {},
  browseMode = "find",
  started = saved.started || false;
function save() {
  try {
    localStorage.setItem(
      key,
      JSON.stringify({ pos, read: [...seen], star: [...star], qi, size, a: answers, started }),
    );
  } catch (e) {
    storageOK = false;
  }
}
function stats() {
  $("stats").textContent = "已读 " + seen.size + " / 580　待复习 " + star.size;
  $("meter").style.width = seen.size / 5.8 + "%";
}
function setMode(s) {
  mode = s;
  for (let m of ["Home", "Read", "Quiz"]) $("go" + m).classList.toggle("now", s == m);
  main.className = lite ? "lite" : "";
  stats();
  window.scrollTo(0, 0);
}
const where = (i) => "第 " + C[P[i][0]][0] + " 章 · " + P[i][1] + " 页",
  day = (i) => (i < 192 ? 1 : i < 377 ? 2 : 3);
const plan = [
  [
    "从一张表读到一条查询",
    "先分清行、列和键，再练选择、投影、连接和除法。下午用 SQL 重写关系代数，晚上练分组与空值。",
    "试着解释第 3 章第 41 页为什么要用 HAVING。",
    [
      [0, 60, "45 分钟"],
      [60, 102, "55 分钟"],
      [102, 150, "90 分钟"],
      [150, 192, "90 分钟"],
    ],
  ],
  [
    "把英文要求写成 SQL",
    "上午做子查询和增删改，下午对照连接结果、视图和约束。晚上读一遍存储过程，跟踪触发器的新旧值。",
    "把“选齐所有课”改写成“不存在缺的课”，再写出查询。",
    [
      [192, 239, "95 分钟"],
      [239, 325, "120 分钟"],
      [325, 377, "75 分钟"],
    ],
  ],
  [
    "从设计数据到并发更新",
    "上午画 E-R 图并转成表，下午手算闭包、判范式、做分解。晚上按时间顺序算转账余额，检查两段锁。",
    "独立做第 8 章第 32、43、50 页，再算最后一份课件第 24 页。",
    [
      [377, 483, "120 分钟"],
      [483, 535, "120 分钟"],
      [535, 580, "70 分钟"],
    ],
  ],
];
function home() {
  setMode("Home");
  route("home");
  main.innerHTML = `<section class="page"><div class="hero"><div class="grow"><div class="kicker">DATABASE SYSTEM CONCEPTS　 /　9 份课件　 /　580 页</div><h1>数据库课件三天复习计划</h1><p>从“学生选了哪门课”开始。先用表记录学生、课程和选课，再用 SQL 查出结果。最后看怎样设计这些表，以及两个人同时改数据时怎样避免出错。</p><div class="sub">${lite ? "轻量版适合与老师的 PPT 并排打开。图表和公式请看对应原页。" : "原页与中文讲解并排显示。点图放大，用“遮住中文”练习读题，点“分享本页”复制链接。"} </div></div><div class="leadBtns"><button class="primary" onclick="show(pos)">${started ? "继续上次学习" : "开始第 1 章"}</button><p class="sub" style="font-size:14px;text-align:center">${where(pos)}</p><button class="sharebtn" onclick="copyLink()">复制复习链接</button></div></div>
<div class="plan">${plan
    .map(([title, b, goal, items], d) => {
      let a = items[0][0],
        z = items.at(-1)[1],
        n = [...seen].filter((k) => k >= a && k < z).length;
      return `<section class="day"><div><div class="num">第 ${d + 1} 天</div><small>已读 ${n} / ${z - a} 页</small></div><div><h3>${title}</h3><p>${b}</p><small>${goal}</small></div><div class="steps">${items
        .map(([i, j, mins]) => {
          let c = C[P[i][0]];
          return `<button onclick="show(${i})"><strong><span class="chaptercode">Ch ${c[0]}</span>${c[1]}　${P[i][1]}–${P[j - 1][1]} 页</strong><small>${mins}</small></button>`;
        })
        .join(
          "",
        )}<button onclick="quiz(${Q.findIndex((q) => q.day == d + 1)})"><strong style="color:var(--teal)">当日英文自测 · ${Q.filter((q) => q.day == d + 1).length} 题</strong><small>另留 30 分钟</small></button></div></section>`;
    })
    .join("")}</div>
<div class="note"><strong>每页怎么过</strong><p>先读原页标题，找出题目要你做的动作。卡住时看右侧讲解和词义，再遮住中文，用英文说一句结论。例题先自己写出结果，再对照讲解。目录、封面和重复图可以快读，难页点“待复习”，每天再留半小时回看。</p><p class="sub">时间是复习建议，按每天约 6 小时净学习安排。页码按每份文件从 1 开始，含 5 张隐藏页。课程范围以所给文件为准。中文为逐页讲解，保留英文术语，补充例题与自测为自编内容。${storageOK ? "进度保存在当前浏览器和文件路径下，请用同一个浏览器继续学习。分享链接只包含当前位置。" : "浏览器未开放本地存储，关闭后本次进度可能丢失。"}</p></div><div class="credits"><span>原课件由太原理工大学降爱莲老师主讲。此站为同学复习整理。</span><a href="https://github.com/imzzacc/database-bilingual-review" rel="noopener" target="_blank">查看 GitHub 源码</a><a href="https://github.com/imzzacc/database-bilingual-review/archive/refs/heads/main.zip" rel="noopener">下载离线版</a></div></section>`;
}
function renderCN(body) {
  let lines = body.split(/(?<=。|？)/u).filter(Boolean);
  if (lines.length >= 4) lines = [lines.slice(0, 2).join(""), lines.slice(2).join("")];
  else if (lines.length < 3) lines = [body];
  return lines
    .map(
      (x) =>
        "<p>" +
        x
          .split(/([A-Za-z][A-Za-z0-9_.]*(?: [A-Za-z0-9_.]+)*)/g)
          .map((v, i) => (i % 2 ? '<span class="hl">' + esc(v) + "</span>" : esc(v)))
          .join("") +
        "</p>",
    )
    .join("");
}
function pair(x) {
  return '<div class="pair"><b lang="en">' + esc(x[0]) + "</b><span>" + esc(x[1]) + "</span></div>";
}
function show(k) {
  pos = clamp(k, 0, P.length - 1);
  started = true;
  save();
  setMode("Read");
  route("page=" + (pos + 1));
  main.classList.toggle("hiddenZH", hideCN);
  document.documentElement.style.setProperty("--txt", size + "px");
  let [id, j, title, body, en, hidden, ids, miss] = P[pos],
    c = C[id],
    txt = lite || textview || !!miss;
  if (!lite && en.length < 20 && !miss) txt = false;
  let pageText = en
    ? en
        .split("\n\n")
        .map((s) => "<p>" + esc(s) + "</p>")
        .join("")
    : "<p>" + esc(c[2]) + "</p><p>这页的内容在图片中，打开原图查看表格或示意图。</p>";
  main.innerHTML = `<div class="toolbar"><span class="tag">第 ${day(pos)} 天</span><select id="chapter" aria-label="切换课件" onchange="show(C[this.value][4])">${C.map(([num, cn], m) => '<option value="' + m + '" ' + (m === id ? "selected" : "") + ">" + num + "　" + cn + "</option>").join("")}</select><label><input type="number" id="pg" title="输入原页码后按回车" aria-label="原课件页码" min="1" max="${c[5]}" value="${j}" onkeydown="if(event.key==='Enter'){jump()}" onchange="jump()"> / ${c[5]} 页</label><button onclick="browse('find')">本章目录</button><div class="grow"></div><button id="sharepage" class="sharebtn" onclick="copyLink()">分享本页</button><button id="mark" onclick="toggleStar()"></button><button id="hide" onclick="toggleZh()">${hideCN ? "显示中文" : "遮住中文"}</button><button aria-label="缩小中文" onclick="font(-1)">A−</button><button aria-label="放大中文" onclick="font(1)">A＋</button></div>
<div class="desk"><div class="sheet"><div class="canvas" id="visual"><section class="source" id="src" ${txt ? "" : "hidden"}>${miss ? '<div class="tip">原页导出图的文字显示不全，这里补上从 PPT 提取的原文。</div>' : ""}${pageText}</section>${lite ? "" : '<img id="orig" ' + (txt ? "hidden" : "") + ' alt="原课件 ' + where(pos) + '，点按放大" onclick="large()">'}</div>
<div class="row cap"><small class="grow">${esc(c[3])}　•　${where(pos)}${hidden ? '　<span class="sq">放映隐藏页</span>' : ""}</small>${lite ? "" : '<button id="switch" onclick="switchSrc()">' + (txt ? "查看原图" : "可复制原文") + '</button><button onclick="large()">放大原图</button>'}</div>
<div class="sub" id="texttip" ${txt ? "" : "hidden"}>提取文字不含图内标签，数学符号和 SQL 排版请对照原页。</div></div>
<article class="side"><div class="kicker">逐页讲解　 /　${esc(c[2])}</div><h2>${esc(title)}</h2><div class="para">${renderCN(body)}</div>${ids.length ? '<div class="vocab"><div class="row"><h3 class="grow">本页英文</h3><button class="flat" onclick="browse(\'dict\')">查词</button></div>' + ids.map((i) => pair(V[i])).join("") + "</div>" : ""}<div class="row" style="margin-top:18px"><button class="flat" onclick="quiz(Q.findIndex(q=>q.day===day(pos)))">做第 ${day(pos)} 天的英文题</button></div></article></div>
<div class="row foot"><button onclick="move(-1)" ${pos === 0 ? "disabled" : ""}>上一页</button><button onclick="move(1)" ${pos === 579 ? "disabled" : ""}>下一页</button><span class="sub">全课 ${pos + 1} / 580</span><div class="grow"></div><span class="shortcuts">← → 翻页　空格切换中文　M 标记</span><button id="done" onclick="toggleDone()"></button><button id="advance" class="primary" onclick="advance()">${[191, 376, 579].includes(pos) ? "读完并自测" : "读完，下一页"}</button></div>`;
  if (!lite) {
    $("orig").src = slidePath(pos);
    $("orig").onerror = () => {
      if ($("orig").hidden === false) switchSrc();
      $("texttip").textContent = "原图没有加载成功，请检查网络或确认 slides 文件夹与网页在同一目录。";
    };
  }
  buttons();
}
function jump() {
  if (!$("pg").value) return;
  const c = C[P[pos][0]];
  show(c[4] + clamp(Math.round(+$("pg").value), 1, c[5]) - 1);
}
function move(delta) {
  if (pos + delta >= 0 && pos + delta < P.length) show(pos + delta);
}
function large() {
  if (lite) return;
  zoom.classList.remove("zoomed");
  $("bigimg").src = $("orig").src;
  zoom.showModal();
  zoom.scrollTo(0, 0);
}
function switchSrc() {
  let a = $("src"),
    i = $("orig");
  a.hidden = !a.hidden;
  i.hidden = !i.hidden;
  $("texttip").hidden = a.hidden;
  $("switch").textContent = a.hidden ? "可复制原文" : "查看原图";
  if (!P[pos][7]) textview = i.hidden;
}
function toggleZh() {
  hideCN = !hideCN;
  main.classList.toggle("hiddenZH", hideCN);
  $("hide").textContent = hideCN ? "显示中文" : "遮住中文";
}
function font(n) {
  size = clamp(size + n, 15, 28);
  save();
  document.documentElement.style.setProperty("--txt", size + "px");
}
function buttons() {
  if (mode !== "Read") return;
  $("mark").classList.toggle("marked", star.has(pos));
  $("mark").textContent = star.has(pos) ? "★ 待复习" : "☆ 待复习";
  $("done").textContent = seen.has(pos) ? "✓ 已读" : "标为已读";
  $("done").classList.toggle("selected", seen.has(pos));
  stats();
  save();
}
function toggleStar() {
  star.has(pos) ? star.delete(pos) : star.add(pos);
  buttons();
}
function toggleDone() {
  seen.has(pos) ? seen.delete(pos) : seen.add(pos);
  buttons();
}
function advance() {
  seen.add(pos);
  buttons();
  if ([191, 376, 579].includes(pos)) {
    let n = day(pos);
    if (pos < 579) pos++;
    quiz(Q.findIndex((q) => q.day === n));
  } else move(1);
}
function browse(kind) {
  browseMode = kind;
  $("pt").textContent = { find: "课件目录与搜索", dict: "考试常用词与表达", star: "待复习的原页" }[kind];
  $("lookup").value = "";
  panel.showModal();
  filterList();
  $("lookup").focus();
  if (kind === "find") $("results").querySelector(".active")?.scrollIntoView({ block: "center" });
}
const idx = P.map(([c, j, h, b, en]) =>
  [h, b, en, C[c].slice(0, 4).join(" "), where(C[c][4] + j - 1)].join(" ").toLowerCase(),
);
function filterList() {
  let q = $("lookup").value.toLowerCase().trim().split(/\s+/).filter(Boolean),
    match = (s) => q.every((x) => s.includes(x));
  let r = $("results");
  r.scrollTop = 0;
  let n = 0,
    cur = -1,
    html = "";
  if (browseMode == "dict") {
    let rows = V.filter((x) => match(x.join(" ").toLowerCase())).sort((a, b) =>
      a[0].localeCompare(b[0], "en"),
    );
    n = rows.length;
    html = rows.map(pair).join("");
  } else
    P.forEach(([c, j, h], i) => {
      if ((browseMode === "star" && !star.has(i)) || !match(idx[i])) return;
      n++;
      if (c !== cur) {
        html +=
          '<div class="chapter">' +
          C[c][0] +
          "　" +
          C[c][1] +
          '　<span class="sub">' +
          C[c][2] +
          "</span></div>";
        cur = c;
      }
      html +=
        '<button class="' +
        (i === pos ? "active" : "") +
        '" onclick="panel.close();show(' +
        i +
        ')"><span class="sub">第 ' +
        j +
        " 页 " +
        (seen.has(i) ? "✓" : "") +
        (star.has(i) ? " ★" : "") +
        '</span><span class="match">' +
        esc(h) +
        "</span></button>";
    });
  $("nmatch").textContent =
    browseMode === "dict" ? n + " 个词条" : n + " 页 · 搜索原页文本与中文讲解，图片内文字除外";
  r.innerHTML =
    html ||
    "<p>" +
      (browseMode === "star" && !star.size
        ? "遇到不懂的页，点“☆ 待复习”存到这里。"
        : "没找到匹配内容，试试换一个短词。") +
      "</p>";
}
$("lookup").oninput = filterList;
function tbl(title, rows) {
  return (
    "<table><caption>" +
    esc(title) +
    "</caption>" +
    rows
      .map(
        (r, j) =>
          "<tr>" +
          r.map((x) => (j ? "<td>" + esc(x) + "</td>" : "<th>" + esc(x) + "</th>")).join("") +
          "</tr>",
      )
      .join("") +
    "</table>"
  );
}
function quiz(k) {
  qi = clamp(k, 0, Q.length - 1);
  save();
  setMode("Quiz");
  route("quiz=" + (qi + 1));
  let q = Q[qi],
    yes = Object.keys(answers).filter((i) => answers[i] === Q[i].ans).length;
  main.innerHTML = `<article class="quiz"><div class="row qtop"><select id="exam" aria-label="选择自测题" onchange="quiz(+this.value)">${Q.map((e, i) => '<option value="' + i + '" ' + (i === qi ? "selected" : "") + ">第 " + e.day + " 天　" + (i + 1) + "　" + esc(e.key) + "</option>").join("")}</select><div class="grow"></div><span id="sc" class="sub">已答 ${Object.keys(answers).length} / 20　答对 ${yes} 题</span><button class="sharebtn" onclick="copyLink()">分享本题</button><button onclick="show(pos)">回到原页</button></div>
<section class="qbox"><div class="kicker">第 ${q.day} 天　 /　自编英文题　${qi + 1} / 20</div><h2 lang="en">${esc(q.q)}</h2><details><summary>看中文题意与条件</summary><p>${esc(q.cn)}</p><p>${esc(q.lead)}</p></details>
${[15, 16, 17, 19].includes(qi) ? '<p lang="en">' + esc({ 15: "R(A,B,C,G,H,I) with F = {A → B, A → C, CG → H, CG → I, B → H}.", 16: "R(S,T,C) with F = {SC → T, T → C}.", 17: "R(S,D,L) with F = {S → D, D → L}.", 19: "1. lock-S(A), lock-X(B), unlock(A), unlock(B).  2. lock-S(A), unlock(A), lock-X(B), unlock(B)." }[qi]) + "</p>" : ""}
${qi === 14 ? "<p>Each student must have exactly one advisor. An instructor may advise zero or more students.</p>" : ""}
${qi === 7 ? "<p>A = students who took DB. B = students who took OS.</p>" : ""}
${qi === 3 ? "<p>Each student may enroll in a particular course at most once.</p>" : ""}
${qi === 11 ? "<p>Student s LEFT JOIN Enroll e ON s.sid = e.sid. Enroll.sid cannot be NULL in the base table.</p>" : ""}
${qi === 10 ? "<p>Required courses are DB and OS.</p>" : ""}
${q.tables.length ? '<div class="data">' + q.tables.map((a) => tbl(...a)).join("") + "</div>" : ""}
${q.sql && ![7, 9, 11].includes(qi) ? '<pre class="code">' + esc(q.sql) + "</pre>" : ""}
${q.choices.map((s, i) => '<button class="answer" onclick="answer(' + i + ')">' + String.fromCharCode(65 + i) + ".　" + esc(s) + "</button>").join("")}
<div id="feedback"></div>
<details id="lesson"><summary>逐句中英对照与解题过程</summary><div class="lesson">${q.pairs.map(([en, cn]) => '<p><b lang="en">' + esc(en) + "</b><br>" + esc(cn) + "</p>").join("")}<p>${esc(q.explain)}</p>${q.sql && [7, 9, 11].includes(qi) ? '<pre class="code">' + esc(q.sql) + "</pre>" : ""}${q.result ? '<div class="data">' + tbl("查询结果", q.result) + "</div>" : ""}</div></details></section>
<div class="row foot"><button onclick="quiz(qi-1)" ${qi === 0 ? "disabled" : ""}>上一题</button><button onclick="delete answers[qi];quiz(qi)">重做本题</button><div class="grow"></div><button class="primary" onclick="qi===Q.length-1?home():quiz(qi+1)">${qi === 19 ? "回到计划" : "下一题"}</button></div></article>`;
  if (qi in answers) answer(answers[qi]);
}
function answer(i) {
  let q = Q[qi];
  answers[qi] = i;
  save();
  main.querySelectorAll(".answer").forEach((el, m) => {
    el.className = "answer" + (m === q.ans ? " yes" : i === m ? " no" : "");
  });
  $("feedback").innerHTML =
    '<div class="explain"><b>' +
    (i === q.ans ? "答对了" : "正确选项是 " + String.fromCharCode(65 + q.ans)) +
    "</b><p>" +
    esc(q.why) +
    '</p><b>英文参考答案</b><p lang="en">' +
    esc(q.en) +
    "</p></div>";
  $("sc").textContent =
    "已答 " +
    Object.keys(answers).length +
    " / 20　答对 " +
    Object.keys(answers).filter((j) => answers[j] === Q[j].ans).length +
    " 题";
}
document.addEventListener("keydown", (e) => {
  if (
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    document.querySelector("dialog[open]") ||
    ["INPUT", "SELECT", "TEXTAREA"].includes(e.target.tagName) ||
    e.isComposing
  )
    return;
  if (e.key === "/") {
    e.preventDefault();
    browse("find");
  }
  if (mode === "Read") {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      move(e.key === "ArrowRight" ? 1 : -1);
    } else if (e.code === "Space" && (!e.target.closest("button") || e.target.id === "hide")) {
      e.preventDefault();
      toggleZh();
    } else if (e.key.toLowerCase() === "m") toggleStar();
  }
});

// 只把页码或题号放在地址栏里。阅读进度和答案一直留在浏览器中。
function route(fragment) {
  if (location.hash === "#" + fragment) return;
  try {
    history.replaceState(null, "", "#" + fragment);
  } catch {}
}
let noticeTimer;
async function copyLink() {
  const target =
    mode === "Read" ? "#page=" + (pos + 1) : mode === "Quiz" ? "#quiz=" + (qi + 1) : "#home";
  const base = location.protocol === "https:" ? location.origin + location.pathname : shareBase;
  const url = base + target;
  try {
    await navigator.clipboard.writeText(url);
    const tip = $("notice");
    tip.textContent =
      (mode === "Read" ? where(pos) : mode === "Quiz" ? "第 " + (qi + 1) + " 题" : "三天计划") +
      "链接已复制";
    tip.hidden = false;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => (tip.hidden = true), 2200);
  } catch {
    $("copytext").value = url;
    $("sharebox").showModal();
    $("copytext").select();
  }
}
function openLink() {
  const m = location.hash.match(/^#(page|quiz)=([1-9][0-9]{0,2})$/);
  if (m && m[1] === "page" && Number(m[2]) <= P.length) return show(Number(m[2]) - 1);
  if (m && m[1] === "quiz" && Number(m[2]) <= Q.length) return quiz(Number(m[2]) - 1);
  if (!location.hash && started) return show(pos);
  home();
}
window.addEventListener("hashchange", openLink);
openLink();
