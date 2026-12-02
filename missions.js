"use strict";
const titles = [
  "비 갠 마당의 비밀",
  "오동잎 빗방울",
  "향기가 머문 자리",
  "중양절의 한 잔",
  "봄날의 옷장",
];
const flowers = [
  "해당화",
  "작약",
  "장미",
  "복숭아꽃",
  "오얏꽃",
  "매화",
  "연꽃",
  "국화",
];
function item(i) {
  return '<img class="item" alt="" src="' + art("item" + i) + '">';
}
function say(s) {
  const status = $("#status");
  if (status) {
    delete status.dataset.feedback;
    status.textContent = s;
  }
}
function differences(w) {
  const spots = [
      [30, 26, "붉은 꽃의 수", "굵은 가지에 모여 핀 꽃송이들을 두 그림에서 하나씩 짚어 보렴."],
      [69, 16, "무성해진 잎", "하늘을 배경으로 난 잎들을 보렴. 잎 사이로 보이는 하늘도 함께 보면 좋겠구나."],
      [35, 85, "떨어진 꽃잎", "이번엔 돌길 옆 흙바닥을 보렴. 두 마당에 무엇이 놓여 있는지 살펴보겠니?"],
      [50, 40, "빗물을 머금은 꽃", "활짝 핀 꽃 한 송이를 골라 보렴. 두 그림에서 그 꽃의 꽃잎을 찬찬히 들여다보겠니?"],
      [82, 28, "바람에 처진 가지", "가는 가지 하나를 눈으로 끝까지 따라가 보렴. 다른 그림에서도 같은 쪽으로 뻗어 있니?"],
    ],
    found = new Set();
  const comparison = [
    ["붉은 꽃이 많던 자리", "꽃이 줄어든 자리"],
    ["잎이 성기던 자리", "잎이 무성해진 자리"],
    ["꽃잎이 없던 땅", "꽃잎이 내려앉은 땅"],
    ["마른 꽃잎", "빗물이 맺힌 꽃잎"],
    ["위로 뻗은 가지", "바람에 처진 가지"],
  ];
  const status = $("#status");
  function mentor(text, line = status) {
    line.dataset.feedback = "mentor";
    const words = line === status ? esc(text) : text.split(/(?<=[.?!]) +/)
      .map(sentence => "<span>" + esc(sentence) + "</span>").join(" ");
    line.innerHTML = '<img src="art/ui/li-dialogue.png" alt=""><div><small>이청조</small><strong>' +
      words + "</strong></div>" +
      (line === status ? "<b>" + found.size + " / 5</b>" : "");
  }
  let previousFind = -10000;
  w.innerHTML =
    '<div class="gardenTools"><div class="gardenHint status" role="status" aria-live="polite" aria-atomic="true"></div>' +
    btn("hint", "힌트 보기") +
    '</div><div class="compare">' +
    [0, 1]
      .map(
        (side) =>
          "<div><h3>" +
          ["비바람 전", "비 갠 뒤"][side] +
          '</h3><div class="gardenPanel" data-side="' +
          side +
          '"><div class="gardenScene">' +
          spots
            .map(
              ([x, y, label], i) =>
                '<button class="spot s' +
                i +
                '" aria-label="' +
                (i + 1) +
                '번째 관찰 지점" data-i="' +
                i +
                '" style="left:' +
                x +
                "%;top:" +
                y +
                '%"></button>',
            )
            .join("") +
          "</div></div></div>",
      )
      .join("") +
    "</div>";
  const hintButton = w.querySelector("#hint");
  const hintLine = w.querySelector(".gardenHint");
  let hintTarget = -1;
  let hintRing;
  w.querySelectorAll(".gardenPanel").forEach((p, i) => paintGarden(p.querySelector(".gardenScene"), i));
  w.querySelectorAll(".gardenPanel").forEach(
    (p) =>
      (p.onclick = (e) => {
        if (trial?.phase !== "play" || trial.paused || overlay.open) return;
        const foundAt = trialTime();
        if (trial.limit && foundAt >= trial.limit) return;
        let b = e.target.closest(".spot");
        if (!b) {
          const ripple = document.createElement("i"),
            rect = p.getBoundingClientRect();
          ripple.className = "missRipple";
          ripple.style.left = e.clientX - rect.left + "px";
          ripple.style.top = e.clientY - rect.top + "px";
          p.append(ripple);
          ripple.onanimationend = () => ripple.remove();
          mentor("그건 아까도 있던 거잖아?");
          return;
        }
        let i = +b.dataset.i;
        if (found.has(i)) return;
        found.add(i);
        if (i === hintTarget) {
          hintRing?.cancel();
          hintTarget = -1;
          hintButton.textContent = "힌트 보기";
          hintLine.replaceChildren();
          delete hintLine.dataset.feedback;
        }
        w.querySelectorAll('[data-i="' + i + '"]').forEach((z) =>
          z.classList.add("found"),
        );
        tone(500 + found.size * 75);
        const now = foundAt * 1000;
        const motif = ["spring", "paulownia", "plum", "drop", "wind"][i];
        status.replaceChildren();
        delete status.dataset.feedback;
        w.querySelector(".discoveryPopup")?.remove();
        if (found.size === spots.length) {
          w.querySelectorAll('.spot[data-i="' + i + '"]').forEach((spot, side) => {
            spot.classList.add("last-find");
            const panel = spot.closest(".gardenPanel");
            panel.scrollLeft = panel.scrollTop = 0;
            const heading = panel.previousElementSibling;
            const detail = document.createElement("small");
            detail.textContent = comparison[i][side];
            heading.append(detail);
          });
          const verse = document.createElement("div");
          verse.className = "gardenVerse";
          verse.setAttribute("role", "status");
          verse.innerHTML = "<b>5/5 발견 성공!</b><span lang='zh-Hant'>" +
            poems[0].zh.split("\n").at(-1) + "</span><span>" + poems[0].ko.split("\n").at(-1) + "</span>";
          w.append(verse);
          win("5 / 5 · 푸른 잎은 살지고 붉은 꽃은 야위었으리.", { completedAt: foundAt });
          return;
        }
        const popup=document.createElement("div");
        popup.className="discoveryPopup";
        popup.setAttribute("role","status");
        popup.innerHTML=iconImage(motif)+"<div><strong>"+found.size+"/5 발견 성공!</strong><small>"+
          (now-previousFind<3500?"연속 발견 · ":"")+spots[i][2]+"</small></div>";
        w.append(popup);
        setTimeout(()=>popup.remove(),1250);
        const spark = document.createElement("span");
        spark.className = "found-motif";
        spark.innerHTML = iconImage(motif);
        b.append(spark);
        spark.onanimationend = () => spark.remove();
        previousFind = now;
      }),
  );
  hintButton.onclick = () => {
    if (trial?.phase !== "play" || trial.paused || overlay.open ||
        (trial.limit && trialTime() >= trial.limit)) return;
    if (hintTarget < 0) {
      hintTarget = spots.findIndex((_, j) => !found.has(j));
      if (hintTarget < 0) return;
      mentor(spots[hintTarget][3], hintLine);
      hintButton.textContent = "추가 힌트 보기";
      return;
    }
    hintRing?.cancel();
    hintRing = w.querySelector('[data-i="' + hintTarget + '"]').animate(
      [{ outline: "3px solid #e8b64d" }, { outline: "3px solid transparent" }],
      { duration: 1400, iterations: 2 },
    );
  };
  say("");
}
const obstacleNames = { leaf: "오동잎", petal: "국화 꽃잎", samara: "날개씨" };
function obstacleKey() {
  return Object.entries(obstacleNames)
    .map(
      ([key, name]) =>
        '<span><img src="art/ui/rhythm-' +
        key +
        (key === "leaf" ? ".png" : ".svg") +
        '" alt="">' +
        name +
        "</span>",
    )
    .join("");
}
const rainSong = new Audio("music/you-clouds-rain.wav");
rainSong.preload = "none";
const rainPlaySeconds = 50.4;
const rainCountBeat = 60 / 79;
const rainClearPercent = 50;
const rainHitWindow = 0.30;
const rainPerfectWindow = 0.14;
const rainTrapWindow = 0.19;
const rainReleaseWindow = 0.20;
const rainVolume = 0.74;
const rainLessons = [
  {
    name: "한 방울",
    hint: "방울이 금색 선에 닿으면 D를 한 번 누르세요.",
    notes: [[0, 0, ""]],
  },
  {
    name: "긴 방울",
    hint: "방울이 선에 닿으면 F를 누르고, 꼬리가 선에 닿을 때 떼세요.",
    notes: [[1, 0.94, ""]],
  },
  {
    name: "두 방울",
    hint: "두 방울이 선에 닿으면 D와 J를 동시에 누르세요.",
    notes: [
      [0, 0, ""],
      [2, 0, ""],
    ],
  },
  {
    name: "흘려보내기",
    hint: "오동잎이 지나갈 때까지 K를 누르지 마세요.",
    notes: [[3, 0, "leaf"]],
  },
];
function rhythm(w) {
  const keys = ["d", "f", "j", "k"],
    codes = ["KeyD", "KeyF", "KeyJ", "KeyK"];
  const run = trial,
    practice = run.practice,
    heldInputs = keys.map(() => new Set());
  const judgments = { PERFECT: 0, GOOD: 0, MISS: 0 };
  let notes = [],
    frame = 0,
    running = false,
    awaitingTap = false;
  let playAttempt = 0;
  let score = 0,
    combo = 0,
    best = 0,
    trapHits = 0,
    streak = 0;
  let lesson = 0,
    nextLessonAt = null,
    repeatLesson = false;
  w.innerHTML =
    '<div class="rhythm"><div class="lanes">' +
    keys
      .map(
        (key, i) =>
          '<div class="lane" data-l="' +
          i +
          '"><div class="line"></div>' +
          '<button type="button" aria-label="' +
          key.toUpperCase() +
          ' 레인">' +
          iconImage(["drop", "paulownia", "wind", "goose"][i]) +
          key.toUpperCase() +
          "</button></div>",
      )
      .join("") +
    '</div><aside><div class="song-info"><p class="song-title">비도 오고 그래서</p>' +
    '<p id="lessonHint"></p></div><div class="song-feedback"><p id="result" role="status">D · F · J · K</p>' +
    '<progress id="prog" aria-label="악곡 진행" max="' + rainPlaySeconds + '" value="0"></progress></div>' +
    "<div>" +
    btn("play", "연주 시작", "primary") +
    "</div></aside></div>";
  const lanes = [...w.querySelectorAll(".lane")],
    play = $("#play"),
    result = $("#result"),
    prog = $("#prog");
  play.hidden = true;
  if (!practice) rainSong.preload = "auto";
  function now() {
    return practice ? trialTime() : rainSong.currentTime;
  }
  function note(t, l, len, trap) {
    const el = document.createElement("i");
    el.hidden = true;
    el.className = "drop" + (trap ? " obstacle " + trap + "-trap" : len ? " long-rain" : "");
    lanes[l].append(el);
    return { t, l, len, trap, el, done: false, held: false };
  }
  function prepareLesson() {
    const step = rainLessons[lesson];
    for (const n of notes) n.el.remove();
    const lessonAt = now();
    nextLessonAt = null;
    repeatLesson = false;
    notes = step.notes.map(([l, len, trap]) => note(lessonAt + 1.85, l, len, trap));
    w.querySelector(".rhythm").dataset.lesson = String(lesson + 1);
    w.querySelector(".song-title").textContent = lesson + 1 + "/4　" + step.name;
    $("#lessonHint").textContent = step.hint;
    result.textContent = "준비";
    lanes.forEach((el, l) =>
      el.classList.toggle(
        "lesson-lane",
        step.notes.some((n) => n[0] === l),
      ),
    );
    prog.value = lesson;
  }
  function finishLesson(passed) {
    if (nextLessonAt !== null) return;
    repeatLesson = !passed;
    result.textContent = passed ? "성공" : "한 번 더";
    nextLessonAt = now() + (passed ? 0.85 : 1.05);
    if (passed) prog.value = lesson + 1;
  }
  function report(label) {
    result.textContent = label + " · " + combo + " 콤보 · " + score + "점";
  }
  function ripple(l) {
    const wave = document.createElement("i");
    wave.className = "hit-ripple";
    lanes[l].append(wave);
    wave.onanimationend = () => wave.remove();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches)
      setTimeout(() => wave.remove(), 150);
  }
  function mark(n, quality) {
    if (n.done) return;
    n.done = true;
    n.el.remove();
    judgments[quality]++;
    if (quality === "MISS") {
      combo = 0;
      streak++;
    } else {
      streak = 0;
      combo++;
      best = Math.max(best, combo);
      score += quality === "PERFECT" ? 100 : 70;
      ripple(n.l);
    }
    report(quality);
    if (practice) {
      if (quality === "MISS") finishLesson(false);
      else if (notes.every((n) => n.done)) finishLesson(true);
    } else {
      if (streak === 3) say("이청조 │ 괜찮아. 다음 방울이 있잖아.");
      if (combo === 1) say("");
    }
  }
  function down(l, source) {
    if (
      !running ||
      run.paused ||
      overlay.open ||
      document.hidden ||
      awaitingTap ||
      nextLessonAt !== null ||
      (!practice && (rainSong.paused || rainSong.seeking ||
        rainSong.readyState < HTMLMediaElement.HAVE_FUTURE_DATA))
    )
      return;
    const inputs = heldInputs[l];
    const alreadyPressed = inputs.size > 0;
    inputs.add(source);
    if (alreadyPressed) return;
    lanes[l].classList.add("lit");
    const t = now();
    const suspended = notes.find((n) => n.l === l && n.suspended && !n.done);
    if (suspended && t <= suspended.resumeBy) {
      suspended.suspended = false;
      suspended.held = true;
      return;
    }
    let n;
    let distance = Infinity;
    for (const candidate of notes) {
      if (candidate.l !== l || candidate.done || candidate.held || candidate.suspended) continue;
      const offset = Math.abs(candidate.t - t);
      if (offset > (candidate.trap ? rainTrapWindow : rainHitWindow) || offset >= distance) continue;
      n = candidate;
      distance = offset;
    }
    if (!n) return;
    if (n.trap) {
      n.done = true;
      n.el.remove();
      combo = 0;
      trapHits++;
      score = Math.max(0, score - 50);
      tone(165, 0.08, undefined, 0.008, "sine", 138);
      report(obstacleNames[n.trap] + " · 콤보 종료");
      if (practice) finishLesson(false);
      return;
    }
    n.quality = distance <= rainPerfectWindow ? "PERFECT" : "GOOD";
    tone([660, 740, 880, 990][l], 0.065, undefined, 0.009, "sine", [530, 590, 695, 780][l]);
    if (n.len) {
      n.held = true;
      n.el.classList.add("held");
    } else if (practice && lesson === 2) {
      n.pairedAt = t;
      n.el.classList.add("held");
      if (notes.every((other) => heldInputs[other.l].size && Math.abs(other.pairedAt - t) <= 0.22))
        notes.forEach((other) => mark(other, other.quality));
    } else mark(n, n.quality);
  }
  function up(l, source, canceled = false) {
    const inputs = heldInputs[l];
    if (!inputs.delete(source) || inputs.size) return;
    lanes[l].classList.remove("lit");
    if (!running || run.paused || overlay.open) return;
    const n = notes.find((n) => n.l === l && !n.done && (n.held || n.pairedAt !== undefined));
    if (n?.held) mark(n, !canceled && now() >= n.t + n.len - rainReleaseWindow ? n.quality : "MISS");
    if (n) delete n.pairedAt;
  }
  function laneOf(e) {
    const id = codes.indexOf(e.code);
    return id >= 0 ? id : keys.indexOf(e.key.toLowerCase());
  }
  function keydown(e) {
    const l = laneOf(e);
    if (l < 0 || e.repeat || e.metaKey || e.ctrlKey || e.altKey || !running || overlay.open) return;
    e.preventDefault();
    down(l, "keyboard");
  }
  function keyup(e) {
    const l = laneOf(e);
    if (l >= 0) up(l, "keyboard");
  }
  for (const [l, el] of lanes.entries()) {
    const button = el.querySelector("button");
    button.onpointerdown = (e) => {
      if (e.button !== 0) return;
      button.setPointerCapture(e.pointerId);
      down(l, e.pointerId);
    };
    button.onpointerup = (e) => up(l, e.pointerId);
    button.onpointercancel = button.onlostpointercapture = (e) => up(l, e.pointerId, true);
  }
  window.addEventListener("keydown", keydown);
  window.addEventListener("keyup", keyup);
  function resume() {
    if (practice || run.paused || document.hidden) return;
    const attempt = ++playAttempt;
    rainSong.muted = !sound;
    rainSong.volume = rainVolume;
    awaitingTap = false;
    play.hidden = true;
    rainSong.play().catch((err) => {
      if (!running || trial !== run || attempt !== playAttempt || err.name === "AbortError") return;
      awaitingTap = true;
      play.hidden = false;
      play.textContent = "연주 재개";
      result.textContent = "준비되면 눌러 곡을 시작하세요.";
    });
  }
  function primeMusic() {
    const attempt = ++playAttempt;
    if (rainSong.error) rainSong.load();
    rainSong.muted = true;
    rainSong.currentTime = 0;
    rainSong.play().then(() => {
      if (trial !== run || attempt !== playAttempt || running) return;
      rainSong.pause();
      rainSong.currentTime = 0;
    }).catch(() => {});
  }
  if (!practice) run.primeMusic = primeMusic;
  function startSong() {
    if (run.phase !== "play") return;
    if (running) {
      resume();
      return;
    }
    running = true;
    const dial = $("#trialClock");
    dial.className = "songClock";
    dial.hidden = false;
    dial.innerHTML = practice
      ? "<span>첫 악구</span><strong>1/4</strong>"
      : "<span>악곡 진행</span><strong>0%</strong>";
    prog.max = practice ? rainLessons.length : rainPlaySeconds;
    prog.value = 0;
    if (practice) prepareLesson();
    else {
      notes = rainChart.map(([t, l, len, trap]) => note(t, l, len, trap));
      rainSong.pause();
      rainSong.currentTime = 0;
      report("준비");
      resume();
    }
    say("");
    loop();
  }
  function loop() {
    if (!running || trial !== run) return;
    if (!practice && !run.paused && (rainSong.error || (rainSong.ended && now() < rainPlaySeconds - 0.02))) {
      running = false;
      failTrial("연주를 이어갈 수 없어요", "음원을 다시 불러오려면 다시 도전하기를 누르세요.");
      return;
    }
    if (!run.paused && !document.hidden && !awaitingTap) {
      const t = now();
      if (practice && nextLessonAt !== null && t >= nextLessonAt) {
        if (!repeatLesson) lesson++;
        if (lesson === rainLessons.length) {
          running = false;
          win("첫 악구 연습 완료", {
            score,
            detail: "한 방울, 긴 방울, 두 방울과 오동잎까지 네 가지 연습을 마쳤어요.",
          });
          return;
        }
        prepareLesson();
      }
      const percent = practice ? 25 * prog.value : Math.min(100, Math.floor((t * 100) / rainPlaySeconds));
      if (!practice) prog.value = t;
      const dial = $("#trialClock");
      dial.style.setProperty("--progress", percent + "%");
      dial.querySelector("strong").textContent = practice ? lesson + 1 + "/4" : percent + "%";
      for (const n of notes) {
        if (n.done || t < n.t - 1.68 || (practice && nextLessonAt !== null)) continue;
        if (n.suspended) {
          if (t > n.resumeBy) mark(n, "MISS");
          continue;
        }
        if (n.held && t >= n.t + n.len - 0.04) {
          mark(n, n.quality);
          continue;
        }
        if (!n.held && t > n.t + (n.trap ? rainTrapWindow : rainHitWindow)) {
          if (n.trap) {
            if (practice && heldInputs[n.l].size) finishLesson(false);
            else if (practice) finishLesson(true);
            n.el.remove();
            n.done = true;
          } else mark(n, "MISS");
          continue;
        }
        n.el.hidden = false;
        n.el.style.bottom = 16 + Math.max(n.held ? 0 : -1, n.t - t) * 49 + "%";
        if (n.len)
          n.el.style.height =
            "calc(var(--drop-height) + " +
            Math.max(0, (n.held ? n.t + n.len - t : n.len) * 49) +
            "%)";
      }
      if (!practice && (t >= rainPlaySeconds || rainSong.ended)) {
        running = false;
        rainSong.pause();
        const total = notes.filter((n) => !n.trap).length;
        const weightedHits = judgments.PERFECT * 100 + judgments.GOOD * 70;
        const pct = weightedHits / total;
        const displayedPct = Math.floor((weightedHits * 100) / total) / 100;
        const detail =
          "정확도 " +
          displayedPct +
          "% · 최대 " +
          best +
          " 콤보 · PERFECT " +
          judgments.PERFECT +
          " / GOOD " +
          judgments.GOOD +
          " / MISS " +
          judgments.MISS +
          " · 함정 " +
          trapHits +
          "회";
        if (weightedHits >= rainClearPercent * total)
          win("연주 완료", { score, accuracy: pct, detail });
        else failTrial("다시 한 악절", detail + " · " + score + "점 (통과 " + rainClearPercent + "%)");
        return;
      }
    }
    frame = requestAnimationFrame(loop);
  }
  run.onPause = (paused) => {
    if (paused && !practice) {
      playAttempt++;
      rainSong.pause();
    }
    if (!running) return;
    if (paused) {
      heldInputs.forEach((inputs) => inputs.clear());
      lanes.forEach((l) => l.classList.remove("lit"));
      for (const n of notes) {
        if (n.held && !n.done) {
          n.held = false;
          n.suspended = true;
        }
        delete n.pairedAt;
      }
    } else if (!document.hidden) {
      for (const n of notes)
        if (n.suspended && !n.done) {
          n.resumeBy = now() + rainHitWindow;
          result.textContent = "긴 방울 키를 다시 눌러 이어가세요.";
        }
      resume();
    }
  };
  play.onclick = startSong;
  cleanup = () => {
    running = false;
    playAttempt++;
    cancelAnimationFrame(frame);
    if (!practice) rainSong.pause();
    run.onPause = run.primeMusic = null;
    window.removeEventListener("keydown", keydown);
    window.removeEventListener("keyup", keyup);
  };
  say("");
}

function perfume(w) {
  let selected = trial.blend?.flower ?? -1,
    season = trial.blend?.season ?? -1,
    mixed = false;
  const strengths = ["진함", "은은함", "거의 사라짐"],
    seasons = ["봄", "여름", "가을", "겨울"];
  w.innerHTML =
    '<div class="apothecary"><div class="flowers">' +
    flowers
      .map(
        (f, i) =>
          '<button draggable="true" data-f="' +
          i +
          '">' +
          item(i) +
          f +
          "</button>",
      )
      .join("") +
    '</div><div class="bottle" id="bottle">' +
    item(15) +
    '<span id="flower"></span><b id="mixname">빈 향병</b></div><div class="recipe"><label>향의 농도 <b id="density">은은함</b><input id="strength" type="range" min="0" max="2" value="1"></label><b>계절</b><div class="rows">' +
    seasons
      .map(
        (s, i) =>
          '<button data-season="' +
          i +
          '">' +
          iconImage(["spring", "summer", "autumn", "winter"][i]) +
          s +
          "</button>",
      )
      .join("") +
    "</div>" +
    btn("mix", "배합하기") +
    btn("spray", "연못에 분사", "primary") +
    "</div></div>";
  function update() {
    mixed = false;
    $("#spray").disabled = true;
    $("#bottle").draggable = false;
    $("#flower").innerHTML = selected >= 0 ? item(selected) : "";
    $("#mixname").textContent = selected >= 0 ? flowers[selected] : "빈 향병";
    $("#density").textContent = strengths[+$("#strength").value];
    trial.blend = { flower: selected, season, strength: +$("#strength").value };
    trial.recipe = [
      flowers[selected] || "꽃 미선택",
      strengths[trial.blend.strength],
      seasons[season] || "계절 미선택",
    ].join(" · ");
    w.style.setProperty("--mist", (3 - trial.blend.strength) * 0.12);
    $("#bottle").style.opacity = 1 - 0.12 * +$("#strength").value;
    w.querySelectorAll("[data-f]").forEach((b) =>
      b.classList.toggle("chosen", +b.dataset.f === selected),
    );
    w.querySelectorAll("[data-season]").forEach((b) =>
      b.classList.toggle("chosen", +b.dataset.season === season),
    );
    w.style.setProperty(
      "--wash",
      ["#daada3", "#c5d5a3", "#d9a464", "#b6d8de"][season] || "#f0dabc",
    );
  }
  function select(i) {
    selected = i;
    update();
    tone(520, 0.12);
  }
  w.querySelectorAll("[data-f]").forEach((b, i) => {
    b.onclick = () => select(i);
    b.ondragstart = (e) => e.dataTransfer.setData("text/plain", String(i));
  });
  $("#bottle").ondragover = (e) => e.preventDefault();
  $("#bottle").ondrop = (e) => {
    e.preventDefault();
    let n = Number(e.dataTransfer.getData("text/plain"));
    if (Number.isInteger(n) && n >= 0 && n < 8) select(n);
  };
  let shakeX = null;
  $("#bottle").onpointerdown = (e) => {
    shakeX = e.clientX;
  };
  $("#bottle").onpointermove = (e) => {
    if (e.buttons && shakeX !== null && Math.abs(e.clientX - shakeX) > 20) {
      shakeX = null;
      $("#mix").click();
    }
  };
  $("#bottle").onpointerup = () => {
    shakeX = null;
  };
  $("#strength").oninput = update;
  w.querySelectorAll("[data-season]").forEach(
    (b, i) =>
      (b.onclick = () => {
        season = i;
        update();
      }),
  );
  $("#mix").onclick = () => {
    if (selected < 0 || season < 0) {
      say("꽃과 계절을 골라 주세요.");
      return;
    }
    mixed = true;
    $("#flower").animate(
      [
        { transform: "rotate(0) scale(1)" },
        { transform: "rotate(240deg) scale(.65)" },
        { transform: "rotate(360deg) scale(1)" },
      ],
      600,
    );
    $("#spray").disabled = false;
    $("#bottle").draggable = true;
    $("#bottle").ondragstart = (ev) =>
      ev.dataTransfer.setData("text/plain", "bottle");
    $("#spray").ondragover = (ev) => ev.preventDefault();
    $("#spray").ondrop = (ev) => {
      ev.preventDefault();
      if (ev.dataTransfer.getData("text/plain") === "bottle")
        $("#spray").click();
    };

    $("#bottle").animate(
      [
        { transform: "rotate(0)" },
        { transform: "rotate(8deg)" },
        { transform: "rotate(-8deg)" },
        { transform: "rotate(0)" },
      ],
      450,
    );
    say(
      [
        flowers[selected],
        strengths[$("#strength").value],
        seasons[season],
      ].join(" · "),
    );
  };
  $("#spray").onclick = () => {
    if (!mixed) return;
    $("#bottle").animate(
      [
        { filter: "drop-shadow(0 0 6px #aa7890)" },
        { filter: "drop-shadow(0 0 35px #e9bbd0)" },
        { filter: "none" },
      ],
      800,
    );
    releaseMist(w, 3 - Number($("#strength").value));
    if (selected !== 6)
      failTrial("다른 꽃향기", "이청조 │ 그날 맡은 건 이 꽃이 아니었어.");
    else if (+$("#strength").value !== 2)
      failTrial("다른 농도", "이청조 │ 그렇게 진했으면 아직도 남아 있겠지?");
    else if (season !== 2)
      failTrial(
        "다른 계절",
        "이청조 │ 아름답긴 한데, 그날은 이런 계절이 아니었어.",
      );
    else {
      w.querySelector(".apothecary").outerHTML =
        '<div class="pondReveal" aria-label="가을 연못에 홀로 떠 있는 작은 배"></div>';
      win(trialResultText[2]);
    }
  };
  $("#strength").value = trial.blend?.strength ?? 1;
  update();
  say("꽃을 향병에 끌어 넣거나 눌러 담으세요.");
}

function releaseMist(w, strength) {
  const field = document.createElement("div");
  field.className = "fragrance";
  w.append(field);
  for (let i = 0; i < strength * 9; i++) {
    const n = document.createElement("i");
    n.style.setProperty("--x", Math.sin(i * 2.4) * 50 + "px");
    n.style.setProperty("--y", Math.cos(i * 1.4) * 45 + "px");
    n.style.animationDelay = (i % 7) * 0.045 + "s";
    field.append(n);
  }
  setTimeout(() => field.remove(), 1400);
}
const cupNames = ["청자잔", "양각 청자잔", "두 귀 청동잔", "무늬 금잔"];
const tasteFamilies = [
  ["celadon", "carved-celadon", "bronze", "gold"],
  ["plum", "plum", "plum", "plum"],
  ["begonia", "peony", "rose", "peach"],
];
function tasteImage(key, label = "") {
  return '<img class="item" src="art/taste/' + key + '.webp" alt="' + label + '">';
}
function mergeGame(w) {
  const W = 460,
    H = 360,
    sizes = [44, 56, 67, 80],
    seq = [0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 2, 0, 0];
  const pieces = [],
    images = new Map(),
    run = trial;
  const familyNames = ["술잔", "청매", "꽃"];
  let count = 0,
    score = 0,
    highest = 0,
    aim = W / 2,
    frame = 0,
    prev = 0,
    ready = 0,
    warning = 0;
  let goalAt = null,
    showingService = false;
  w.innerHTML =
    '<div class="merge"><aside class="drop-kit"><h3>다음 아이템</h3><div id="upcoming"></div>' +
    '<strong id="mergeScore">0점</strong>' +
    btn("release", "아이템 투하", "primary") +
    '</aside><canvas id="bin" width="460" height="360" tabindex="0" aria-label="합성판. 좌우 방향키로 이동하고 스페이스로 투하"></canvas>' +
    '<aside class="cup-growth"><h3>술잔 성장 순서</h3><ol>' +
    tasteFamilies[0]
      .map(
        (key, i) =>
          "<li>" +
          tasteImage(key) +
          "<span><small>" +
          (i === 3 ? "목표 술잔" : i + 1 + "단계") +
          "</small>" +
          cupNames[i] +
          "</span></li>",
      )
      .join("") +
    "</ol></aside></div>";
  const cv = $("#bin"),
    g = cv.getContext("2d"),
    upcoming = $("#upcoming"),
    growth = [...w.querySelectorAll(".cup-growth li")];
  const nativeScale = Math.min(
    ...tasteFamilies.flatMap((family) =>
      family.map(
        (key, level) => Math.max(tasteArt[key].width, tasteArt[key].height) / sizes[level],
      ),
    ),
  );
  function resize() {
    cv.style.maxWidth = "min(100%, " + Math.floor((W * nativeScale) / devicePixelRatio) + "px)";
    const width = Math.max(1, Math.round(cv.clientWidth * devicePixelRatio));
    const height = Math.max(1, Math.round(cv.clientHeight * devicePixelRatio));
    if (cv.width !== width || cv.height !== height) {
      cv.width = width;
      cv.height = height;
    }
    g.setTransform(width / W, 0, 0, height / H, 0, 0);
    g.imageSmoothingQuality = "high";
  }
  const observer = new ResizeObserver(resize);
  observer.observe(cv);
  for (const key of new Set(tasteFamilies.flat())) {
    const im = new Image();
    im.src = "art/taste/" + key + ".webp";
    images.set(key, im);
  }
  function shape(f, l) {
    const key = tasteFamilies[f][l],
      art = tasteArt[key],
      scale = sizes[l] / Math.max(art.width, art.height);
    return { key, art, width: art.width * scale, height: art.height * scale, scale };
  }
  const shapes = tasteFamilies.map((family, f) => family.map((_, l) => shape(f, l)));
  function info() {
    const f = seq[count % seq.length];
    upcoming.innerHTML = tasteImage(tasteFamilies[f][0]) + "<span>" + familyNames[f] + "</span>";
    $("#mergeScore").textContent = score + "점";
    growth.forEach((li, i) => {
      li.classList.toggle("reached", i <= highest);
      if (i === highest) li.setAttribute("aria-current", "step");
      else li.removeAttribute("aria-current");
    });
  }
  function clampX(x, s) {
    return Math.max(s.width / 2, Math.min(W - s.width / 2, x));
  }
  function nextShape() {
    return shapes[seq[count % seq.length]][0];
  }
  function drop() {
    if (
      trial !== run ||
      run.phase !== "play" ||
      run.paused ||
      overlay.open ||
      goalAt !== null ||
      performance.now() < ready
    )
      return;
    ready = performance.now() + 310;
    const f = seq[count++ % seq.length],
      s = shapes[f][0];
    pieces.push({ x: clampX(aim, s), y: s.height / 2 + 2, vx: 0, vy: 10, f, l: 0, s });
    info();
    tone(245, 0.11);
  }
  function pos(e) {
    const rect = cv.getBoundingClientRect();
    aim = clampX(((e.clientX - rect.left - cv.clientLeft) / cv.clientWidth) * W, nextShape());
  }
  cv.onpointermove = pos;
  cv.onpointerdown = (e) => {
    pos(e);
    drop();
  };
  $("#release").onclick = drop;
  function keydown(e) {
    if (
      run.phase !== "play" ||
      run.paused ||
      overlay.open ||
      goalAt !== null ||
      showingService ||
      e.target.closest?.("button")
    )
      return;
    if (!["ArrowLeft", "ArrowRight", " "].includes(e.key)) return;
    e.preventDefault();
    if (e.key === " ") drop();
    else aim = clampX(aim + (e.key === "ArrowRight" ? 15 : -15), nextShape());
  }
  window.addEventListener("keydown", keydown);
  cleanup = () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
    window.removeEventListener("keydown", keydown);
  };
  function draw(s, x, y, ghost = false) {
    const im = images.get(s.key);
    if (!im.complete || !im.naturalWidth) return;
    g.globalAlpha = ghost ? 0.52 : 1;
    g.drawImage(im, x - s.width / 2, y - s.height / 2, s.width, s.height);
    g.globalAlpha = 1;
  }
  function spanAt(s, relativeY) {
    const rows = s.art.rows,
      pos = Math.max(0, Math.min(rows.length - 1, (relativeY / s.height) * (rows.length - 1)));
    const i = Math.floor(pos),
      f = pos - i,
      a = rows[i],
      b = rows[Math.min(i + 1, rows.length - 1)];
    return [(a[0] + (b[0] - a[0]) * f) * s.scale, (a[1] + (b[1] - a[1]) * f) * s.scale];
  }
  // Sample the actual lip, foot and side contours in board units. Upright pieces keep those axes.
  function overlaps(p, q, dx = 0, dy = 0) {
    const a = p.s,
      b = q.s,
      ax = p.x - a.width / 2,
      ay = p.y - a.height / 2;
    const bx = q.x + dx - b.width / 2,
      by = q.y + dy - b.height / 2;
    if (ax >= bx + b.width || bx >= ax + a.width) return false;
    const top = Math.max(ay, by),
      bottom = Math.min(ay + a.height, by + b.height);
    if (bottom <= top) return false;
    const steps = Math.max(1, Math.ceil((bottom - top) / 1.3));
    for (let i = 0; i < steps; i++) {
      const y = top + ((i + 0.5) * (bottom - top)) / steps,
        aSpan = spanAt(a, y - ay),
        bSpan = spanAt(b, y - by);
      if (ax + aSpan[0] < bx + bSpan[1] && bx + bSpan[0] < ax + aSpan[1]) return true;
    }
    return false;
  }
  function contain(p) {
    if (p.x < p.s.width / 2 || p.x > W - p.s.width / 2) {
      p.x = clampX(p.x, p.s);
      p.vx *= -0.34;
    }
    if (p.y >= H - p.s.height / 2) {
      p.y = H - p.s.height / 2;
      p.vy = p.vy > 32 ? -p.vy * 0.18 : Math.min(0, p.vy);
      p.vx *= 0.89;
    }
  }
  function separate(p, q) {
    const dx = q.x - p.x,
      dy = q.y - p.y,
      dist = Math.hypot(dx, dy);
    const nx = dist ? dx / dist : 0,
      ny = dist ? dy / dist : -1;
    let low = 0,
      high = 1;
    while (overlaps(p, q, nx * high, ny * high)) high *= 2;
    for (let i = 0; i < 5; i++) {
      const mid = (low + high) / 2;
      if (overlaps(p, q, nx * mid, ny * mid)) low = mid;
      else high = mid;
    }
    const floorP = p.y + p.s.height / 2 >= H - 0.02,
      floorQ = q.y + q.s.height / 2 >= H - 0.02;
    const share = floorP && ny < 0 ? 0 : floorQ && ny > 0 ? 1 : 0.5;
    p.x -= nx * high * share;
    p.y -= ny * high * share;
    q.x += nx * high * (1 - share);
    q.y += ny * high * (1 - share);
    const v = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
    if (v < 0) {
      p.vx += v * nx * share;
      p.vy += v * ny * share;
      q.vx -= v * nx * (1 - share);
      q.vy -= v * ny * (1 - share);
    }
    contain(p);
    contain(q);
  }
  function combine(p, q, index) {
    const base = Math.max(p.y + p.s.height / 2, q.y + q.s.height / 2);
    p.l++;
    p.s = shapes[p.f][p.l];
    p.x = clampX((p.x + q.x) / 2, p.s);
    p.y = Math.min(H, base) - p.s.height / 2;
    p.vy = -35;
    p.vx = (p.vx + q.vx) / 2;
    pieces.splice(index, 1);
    score += 10 * p.l;
    if (p.f === 0) highest = Math.max(highest, p.l);
    say(p.l > 1 ? "연쇄 합성! · " + (p.l + 1) + "단계" : "같은 재료가 합쳐졌어요.");
    info();
    tone(330 * 1.27 ** p.l, 0.28);
    if (p.f === 0 && p.l === 3) {
      goalAt = trialTime();
      p.vx = p.vy = 0;
      w.querySelector(".merge").classList.add("cup-complete");
      run.base = score;
      if (!run.practice) {
        state.trialStep = { n: 3, score };
        save();
      }
      say("목표 술잔 완성!");
    }
  }
  function physics(dt) {
    for (const p of pieces) {
      p.vy += 620 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      contain(p);
    }
    for (let a = 0; a < pieces.length; a++)
      for (let b = a + 1; b < pieces.length; b++) {
        const p = pieces[a],
          q = pieces[b];
        if (!overlaps(p, q)) continue;
        if (p.f === q.f && p.l === q.l && p.l < 3) {
          combine(p, q, b);
          if (goalAt !== null) return;
          break;
        }
        separate(p, q);
      }
  }
  function tick(t) {
    if (trial !== run || showingService) return;
    if (cv.width !== Math.round(cv.clientWidth * devicePixelRatio)) resize();
    const dt = prev ? Math.min((t - prev) / 1000, 0.04) : 0.016;
    prev = t;
    if (run.phase === "play" && !run.paused && !overlay.open) {
      if (goalAt === null) {
        for (let i = 0; i < 3 && goalAt === null; i++) physics(dt / 3);
        const jam = pieces.some(
          (p) => p.y - p.s.height / 2 < 45 && Math.abs(p.vy) < 18 && p.y > 30,
        );
        warning = jam ? warning + dt : 0;
        if (warning > 1.5) {
          failTrial("상자가 가득 찼어요", score + "점 · 같은 재료를 모아 자리를 만들어 보세요.");
          return;
        }
      } else if (trialTime() - goalAt >= 1.0) {
        checkpoint();
        return;
      }
    }
    g.clearRect(0, 0, W, H);
    g.setLineDash([5, 5]);
    g.lineWidth = 0.9;
    g.strokeStyle = warning > 0.35 ? "#d33829" : "#a77d58";
    g.beginPath();
    g.moveTo(0, 50);
    g.lineTo(W, 50);
    g.stroke();
    g.setLineDash([]);
    if (warning > 0.35) say("상자가 차고 있어요! 같은 재료를 붙여 보세요.");
    const s = nextShape();
    if (goalAt === null) draw(s, clampX(aim, s), s.height / 2 + 2, true);
    for (const p of pieces) draw(p.s, p.x, p.y);
    frame = requestAnimationFrame(tick);
  }
  function checkpoint() {
    showingService = true;
    observer.disconnect();
    window.removeEventListener("keydown", keydown);
    trialCheckpoint("SERVING TIME!", 35, serve, true);
  }
  function serveChoices(name, legend, choices) {
    return (
      '<fieldset class="service-choice" id="' +
      name +
      '"><legend>' +
      legend +
      "</legend>" +
      choices
        .map(
          ([label, picture], i) =>
            '<label><input type="radio" name="' +
            name +
            '" value="' +
            i +
            '"' +
            (i === 0 ? " checked" : "") +
            "><span>" +
            iconImage(picture) +
            label +
            "</span></label>",
        )
        .join("") +
      "</fieldset>"
    );
  }
  function serve() {
    say("목표 술잔 완성!");
    w.innerHTML =
      '<div class="service gardenService"><div class="serviceScenery" aria-hidden="true">' +
      '<i class="fenceLight"></i><i class="sunsetLight"></i><span class="servedCup">' +
      tasteImage("gold") +
      '</span></div><div class="serveTray">' +
      tasteImage("gold", cupNames[3]) +
      "<h3>술잔을 어디에서 건넬까?</h3>" +
      serveChoices("where", "장소", [
        ["서쪽 정자", "pagoda"],
        ["동쪽 울타리", "fence"],
      ]) +
      serveChoices("when", "시간", [
        ["낮", "sun"],
        ["황혼 뒤", "moon"],
        ["밤", "lantern"],
      ]) +
      btn("give", "술잔을 건네기", "primary") +
      "</div></div>";
    w.classList.remove("twilight");
    const cup = w.querySelector(".serveTray > img"),
      tray = $("#give");
    cup.draggable = true;
    cup.ondragstart = (e) => e.dataTransfer.setData("text/plain", "wine-cup");
    tray.ondragover = (e) => e.preventDefault();
    tray.ondrop = (e) => {
      e.preventDefault();
      if (e.dataTransfer.getData("text/plain") === "wine-cup") tray.click();
    };
    $("#when").onchange = () =>
      w.classList.toggle("twilight", $("#when input:checked").value === "1");
    $("#give").onclick = () => {
      if (trial.phase !== "play" || trial.paused || overlay.open) return;
      if ($("#when input:checked").value === "0") say("이청조 │ 아직 해가 저렇게 높은데?");
      else if ($("#when input:checked").value === "2") say("이청조 │ 벌써 밤이 깊었네.");
      else if ($("#where input:checked").value === "0") say("이청조 │ 나 여기 있어. 거기 말고!");
      else {
        const service = w.querySelector(".service");
        service.classList.add("served");
        service.inert = true;
        say("동쪽 울타리 · 황혼 뒤");
        win("이청조 │ 오, 잘했네!");
      }
    };
  }
  if (trial.phase !== "guide" && !trial.practice && state.trialStep?.n === 3) {
    trial.base = state.trialStep.score;
    checkpoint();
    return;
  }
  info();
  frame = requestAnimationFrame(tick);
  say("술잔을 한곳에, 다른 재료는 양옆에 모아 보세요.");
}

function paintGarden(panel, after) {
  const cv = document.createElement("canvas");
  cv.width = 900;
  cv.height = 600;
  cv.className = "botanical";
  panel.prepend(cv);
  const g = cv.getContext("2d"),
    im = new Image();
  im.src = art("item0");
  function leaf(x, y, a, size, petal = false) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(size, size);
    g.lineWidth = 0.8;
    g.strokeStyle = petal ? "#96635f" : "#626333";
    const grad = g.createLinearGradient(0, -6, 0, 7);
    grad.addColorStop(0, petal ? "#edb5bc" : "#a7ae59");
    grad.addColorStop(1, petal ? "#d68e94" : "#929940");
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(1, -8, 12, -9, 21, -3);
    g.bezierCurveTo(16, 0, 9, 8, 0, 0);
    g.fill();
    g.stroke();
    if (!petal) {
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(18, -3);
      g.stroke();
    }
    g.restore();
  }
  function twig(x, y, angle, length) {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.strokeStyle = "#62503a";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(length * 0.4, 6, length, -2);
    g.stroke();
    for (let j = 1; j <= 3; j++) {
      leaf((length * j) / 4, 1, -0.8, 0.78);
      leaf((length * j) / 4, 2, 0.74, 0.7);
    }
    g.restore();
  }
  if (!after) im.onload = () => g.drawImage(im, 232, 126, 74, 72);
  if (after) {
    twig(592, 93, -0.13, 70);
    for (let j = 0; j < 12; j++)
      leaf(
        283 + ((j * 23) % 66),
        491 + ((j * 17) % 36),
        j * 0.63,
        0.28 + (j % 3) * 0.13,
        true,
      );
    for (let j = 0; j < 3; j++) {
      let x = 447 + j * 9,
        y = 231 + (j % 2) * 10;
      let grad = g.createLinearGradient(x - 4, y - 4, x + 4, y + 5);
      grad.addColorStop(0, "#e2f7ff");
      grad.addColorStop(0.6, "#7ea5a8");
      grad.addColorStop(1, "#f1ffff");
      g.fillStyle = grad;
      g.strokeStyle = "#71908d";
      g.beginPath();
      g.moveTo(x, y - 7);
      g.bezierCurveTo(x + 2, y - 2, x + 7, y + 2, x + 3, y + 6);
      g.bezierCurveTo(x - 5, y + 10, x - 6, y + 3, x, y - 7);
      g.fill();
      g.stroke();
    }
  }
  twig(708, 149, after ? 0.86 : -0.38, 65);
}
