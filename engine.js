"use strict";
const $ = (s) => document.querySelector(s);
const view = $("#view"),
  film = $("#film"),
  overlay = $("#overlay");
const chapters = [
  "꽃이 그대로라고?",
  "비가 그치지 않는 밤",
  "사라지는 연꽃 향",
  "중양절의 한 잔",
  "그네 타다 들켰다!",
];
const grounds = ["garden", "rain", "lotus", "wine", "swing"];
const memories = ["비 갠 마당", "빗소리", "연꽃 향", "술잔", "그네"];
const places = {
  library: "시험 전날 · 도서관",
  tea: "임안 · 찻집",
  mentorLake: "임안 · 서호",
  study: "이청조의 서재",
  garden: "비 갠 마당",
  rain: "황혼의 창가",
  lotus: "가을 연못",
  wine: "중양절 정원",
  swing: "봄날의 그네",
  eaves: "처마 아래",
  desk: "다시 도서관",
  exam: "기말고사 · 복도 창가",
};
const events = [];
const returnQuest = {
  first: 8,
  reaction: 11,
  objective: "오감의 조각을 모아 귀환의 문을 완성하고 현실로 돌아가세요.",
  progress: scenes.P02[10][1],
};
function add(type, id, bg, extra = {}) {
  events.push({ type, id, bg, ...extra });
}
function lines(id, bg, n = -1) {
  scenes[id].forEach(([who, words], i) => {
    if (id === "10-C" && i >= 3) return;
    if (id === "P02" && i >= returnQuest.first && i < returnQuest.reaction) {
      // Older saves can point to any of the three notices. All now share one screen and exit.
      add("returnQuest", id, bg, {
        who, words: returnQuest.objective, i, n,
        nextPos: events.length + returnQuest.reaction - i,
      });
      return;
    }
    let type = "line";
    if (who === "시첩") type = "read";
    if (id === "09-B" && i === 1) type = "memory";
    if (id === "09-C" && i === 12) type = "layPieces";
    if (id === "09-C" && i === 14) type = "puzzle";
    if (who === "연출") type = "visual";
    if ((id === "10-B" && i >= 2) || id === "10-C") bg = "exam";
    add(type, id, bg, { who, words, i, n });
  });
}
lines("P01", "library");
lines("P02", "tea");
add("teachers", "P02-S", "mentorLake");
lines("P03", "study");
chapters.forEach((title, n) => {
  const id = "0" + (n + 1),
    bg = grounds[n];
  add("chapter", id, bg, { n, title });
  lines(id + "-A", bg, n);
  lines(id + "-B", bg, n);
  add("mission", id + "-M", bg, { n });
  lines(id + "-C", bg, n);
  if (scenes[id + "-D"]) lines(id + "-D", bg, n);
});
lines("09-A", "eaves");
lines("09-B", "eaves");
for (let i = 0; i < 3; i++) add("branch", "09-B", "eaves", { i });
lines("09-C", "eaves");
lines("09-D", "eaves");
lines("10-A", "desk");
lines("10-B", "desk");
lines("10-C", "desk");
add("end", "10-C", "exam");
let resumeFrame = null;
let state = null,
  cleanup = () => {},
  activeBg = "",
  onCover = true,
  sound = true,
  ac,
  timer,
  mediaKey = "",
  renderVersion = 0;
const saveKey = "poetry-signal-li-v5.1";
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
function loadGame() {
  try {
    let s = JSON.parse(localStorage.getItem(saveKey));
    return s &&
      typeof s.name === "string" &&
      s.name.trim() &&
      Number.isInteger(s.pos) &&
      events[s.pos] &&
      Array.isArray(s.collected) &&
      Number.isInteger(s.memory) &&
      s.memory >= 0 &&
      s.memory < 5
      ? s
      : null;
  } catch {
    return null;
  }
}
function save() {
  if (!state) return;
  if (
    !onCover &&
    activeBg === actionOf(events[state.pos]) &&
    !film.hidden &&
    Number.isFinite(film.duration)
  ) {
    state.media = {
      key: activeBg,
      at: film.currentTime,
      ended: film.ended || film.currentTime >= film.duration - 0.06,
    };
  } else if (!onCover && activeBg === actionOf(events[state.pos]) && film.hidden) {
    state.media = { key: activeBg, at: 0, ended: true };
  }
  try {
    localStorage.setItem(saveKey, JSON.stringify(state));
  } catch {
    toast("이 브라우저에서 진행을 저장할 수 없어요.");
  }
}
function toast(s) {
  let t = $("#toast");
  t.textContent = s;
  t.className = "on";
  clearTimeout(timer);
  timer = setTimeout(() => (t.className = ""), 2200);
}
function audioClock() {
  if (!ac) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (C) ac = new C();
  }
  if (ac?.state === "suspended") ac.resume().catch(() => {});
  return ac;
}
function tone(f = 520, len = 0.17, at, vol = 0.06, shape = "sine", end = f) {
  if (!sound || !ac) return;
  const start = at ?? ac.currentTime;
  let o = ac.createOscillator(),
    g = ac.createGain();
  o.type = shape;
  o.frequency.setValueAtTime(f, start);
  o.frequency.exponentialRampToValueAtTime(end, start + len);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(vol, start + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, start + len);
  o.connect(g).connect(ac.destination);
  o.start(start);
  o.stop(start + len + 0.02);
}
function art(k) {
  return "art/" + k + ".webp";
}
const films = new Set([
  ...[
    "nightSleep",
    "hostSleeve",
    "hostStreet",
    "flowerChild",
    "bookTouch",
    "chairReach",
    "boatPoint",
    "scentOffer",
    "scentAccept",
    "cupReceive",
    "cupRest",
    "plumTurn",
    "springLaugh",
    "porchWave",
    "porchSeat",
    "porchSmile",
    "porchRain",
    "memoryReel",
    "porchRise",
    "porchFarewell",
    "marginPen",
    "friendArrives",
    "friendLeaves",
    "windowLook",
    "windowDrop",
  ],
  "leafDetail",
  "emptyChair",
  "emptyBoat",
  "afterWine",
  "springLook",
  "studyC",
  "exam",
  "desk",
  "studyB",
  "study",
  "library",
  "tea",
  "garden",
  "rain",
  "lotus",
  "wine",
  "swing",
  "eaves",
]);
function weather(type) {
  let w = $("#weather");
  w.className = type;
  w.innerHTML = type
    ? Array.from(
        { length: type === "rain" ? 36 : 15 },
        (_, i) =>
          '<i style="left:' +
          ((i * 67) % 101) +
          "%;animation-delay:-" +
          i * 0.74 +
          's"></i>',
      ).join("")
    : "";
}
function setScene(bg, play = true) {
  const media = bg + (play && !stillMode ? "" : "-still");
  if (media === mediaKey) return;
  dissolveFromPrevious();
  mediaKey = media;
  activeBg = bg;
  $("#idleDetail").hidden = true;
  $("#stage").classList.remove("doorlight");
  $("#weather").dataset.bg = bg;
  film.onerror = null;
  film.onloadedmetadata = null;
  film.pause();
  film.hidden = true;
  if (film.hasAttribute("src")) {
    film.removeAttribute("src");
    film.load();
  }
  const movie = films.has(bg);
  const poster = art(movie ? bg + "Start" : bg);
  const last = art(movie ? bg + "Hold" : bg);
  const backdrop = $("#backdrop");
  backdrop.style.backgroundImage = 'url("' + poster + '")';
  const place = !onCover && state ? events[state.pos].bg : "";
  weather(
    place === "rain"
      ? "rain"
      : ["wine", "garden", "swing"].includes(place)
        ? "petals"
        : "",
  );
  const restore = resumeFrame?.key === bg ? resumeFrame : null;
  resumeFrame = null;
  if (!play || !movie || stillMode || restore?.ended) {
    if (movie) backdrop.style.backgroundImage = 'url("' + last + '")';
    if (!stillMode && (restore?.ended || bg.endsWith("Hold"))) holdDetail(bg);
    return;
  }
  if (restore?.at > 0)
    film.onloadedmetadata = () => {
      film.currentTime = Math.min(
        restore.at,
        Math.max(0, film.duration - 0.04),
      );
    };
  function settle() {
    if (mediaKey !== media) return;
    backdrop.style.backgroundImage = 'url("' + last + '")';
    film.hidden = true;
    finishPending();
  }
  film.onerror = settle;
  film.poster = poster;
  film.src = "art/" + bg + ".mp4";
  film.hidden = false;
  film.play().catch((error) => {
    if (
      error.name === "AbortError" &&
      (overlay.open || document.hidden || mediaKey !== media)
    )
      return;
    settle();
  });
}
film.addEventListener("timeupdate", actionSoundTick);
film.addEventListener("ended", () => {
  holdDetail(activeBg);
  if (activeBg === "studyC" && !onCover) {
    $("#stage").classList.add("doorlight");
    tone(154, 0.24, undefined, 0.025, "triangle", 109);
  }
  finishPending();
});
function stop() {
  stopAwardSound();
  disposeTrial();
  pendingPosition = null;
  clearInterval(dwellClock);
  cleanup();
  cleanup = () => {};
  renderVersion++;
}
function modal(html) {
  trialPause(true);
  $("#modal").innerHTML = html;
  if (!overlay.open) {
    film.pause();
    overlay.showModal();
    if (!onCover && state) soundscape(events[state.pos]);
  }
}
function closeModal() {
  overlay.close();
}
overlay.addEventListener("close", () => {
  trialPause(false);
  if (!onCover && state) soundscape(events[state.pos]);
  if (!state || onCover || document.hidden) return;
  if (film.hidden || film.ended) finishPending();
  else film.play().catch(() => {});
});
document.addEventListener("visibilitychange", () => {
  soundscape(!onCover && state ? events[state.pos] : null);
  if (document.hidden) film.pause();
  else if (!overlay.open && !onCover) {
    if (film.hidden || film.ended || film.error) finishPending();
    else film.play().catch(() => {});
  }
});
function cover() {
  stop();
  showQuest(null);
  $("#studyNotes").hidden = true;
  onCover = true;
  autoRead = false;
  $("#stage").classList.remove("silentShot");
  delete $("#stage").dataset.beat;
  $("#camera").style.setProperty("--zoom", 1);
  soundscape(null);
  state = null;
  setScene("lake", false);
  weather("light");
  const saved = loadGame();
  view.innerHTML =
    '<section class="cover"><div class="portraits">' +
    [0, 1, 2, 3, 4]
      .map((i) => '<img alt="" src="' + art("poet" + i) + '">')
      .join("") +
    '</div><div class="word"><small>송나라 오감 시뮬레이션</small><h1 class="title">詩<i>:</i>그널</h1><div class="actions">' +
    btn("new", "시작하기", "primary") +
    (saved ? btn("resume", "이어가기") : "") +
    '</div></div><p class="credit">佳悠 · 중국고전시가</p></section>';
  $("#new").onclick = () => {
    audioClock();
    modal(
      '<h2>스승님이 뭐라고 부르면 좋을까요?</h2><form id="nform"><label for="pname">제자의 이름</label><input id="pname" required maxlength="16" autocomplete="off" placeholder="이름 입력"><div class="actions"><button class="primary illustrated sign-name">이야기 시작</button>' +
        btn("cancel", "닫기") +
        "</div></form>",
    );
    $("#pname").focus();
    $("#cancel").onclick = closeModal;
    $("#nform").onsubmit = (e) => {
      e.preventDefault();
      const name = $("#pname").value.trim();
      if (!name) {
        $("#pname").focus();
        return;
      }
      closeModal();
      state = { name, pos: 0, memory: 0, collected: [], ending: false };
      onCover = false;
      tone();
      render();
    };
  };
  if (saved)
    $("#resume").onclick = () => {
      audioClock();
      state = saved;
      resumeFrame = saved.media;
      onCover = false;
      render();
    };
}
let pendingPosition = null;
let autoRead = false;
let stillMode = false;
let pausedByStillMode = null;
let dwellClock = 0;
function nextPosition() {
  let pos = events[state.pos].nextPos ?? state.pos + 1;
  // The escape result delivers the first exchange of 05-C on its illustrated card.
  if (events[state.pos].id === "05-M" && state.records?.[4]) pos += 2;
  const upcoming = events[pos];
  if (upcoming?.who === "시스템" && upcoming.words.includes("조각 획득") &&
      state.records?.[upcoming.n] && state.collected.includes(upcoming.n)) pos++;
  return pos;
}
function advance() {
  pendingPosition = null;
  state.pos = nextPosition();
  render();
}
function next() {
  if (!state || onCover || overlay.open || state.pos >= events.length - 1)
    return;
  const a = events[state.pos],
    b = events[nextPosition()];
  const covered = [
    "teachers",
    "chapter",
    "read",
    "mission",
    "memory",
    "layPieces",
    "puzzle",
  ].includes(b.type);
  if (
    (covered || actionOf(a) !== actionOf(b)) &&
    !film.hidden &&
    !film.ended &&
    !film.error
  ) {
    pendingPosition = state.pos;
    const control = $("#next");
    if (control) {
      control.setAttribute("aria-busy", "true");
      control.setAttribute("aria-label", "동작이 끝나면 다음 장면으로");
    }
    return;
  }
  advance();
}
function finishPending() {
  if (
    pendingPosition !== null &&
    pendingPosition === state?.pos &&
    !onCover &&
    !overlay.open &&
    !document.hidden
  )
    advance();
}
function setReading(e) {
  clearInterval(dwellClock);
  const pause = visualPause(e);
  if (
    !pause &&
    (!autoRead ||
      !["line", "branch", "returnQuest"].includes(e.type) ||
      e.words === "현실로 돌아가기")
  )
    return;
  let remaining =
    pause ||
    Math.max(
      1900,
      800 + 87 * (e.words || scenes["ABCDE"[state.memory]][e.i][1]).length,
    );
  let then = performance.now();
  dwellClock = setInterval(() => {
    const now = performance.now(),
      elapsed = now - then;
    then = now;
    if (document.hidden || overlay.open) return;
    remaining -= Math.min(200, elapsed);
    if (remaining <= 0) {
      clearInterval(dwellClock);
      next();
    }
  }, 100);
}
function rail(e) {
  return (
    '<div class="rail"><button type="button" id="puzzleHud" class="puzzle-hud"></button><div class="actions">' +
    btn("autoRead", autoRead ? "자동 진행 중" : "자동 진행") +
    btn("journal", "시첩") +
    btn("settings", "메뉴") +
    "</div></div>"
  );
}
function poemHTML(n) {
  let p = poems[n];
  return (
    '<div class="poem-leaf"><h3>' +
    esc(p.title) +
    '</h3><div class="verse"><p lang="zh-Hant">' +
    esc(p.zh) +
    '</p><p lang="ko">' +
    esc(p.ko) +
    "</p></div></div>"
  );
}
const poemInvitations = [
  "꽃이 그대로였을까?", "창밖의 빗소리 듣기", "연꽃 향을 떠올리기",
  "국화 향을 따라가기", "그네 곁을 들여다보기",
];
const missionVerbs = [
  ["꽃잎을 살펴본다", "spring"], ["빗소리에 귀를 기울인다", "drop"],
  ["향병을 들어 본다", "vial"], ["술잔을 빚어 본다", "bowl"], ["옷고름을 매 본다", "ribbon"],
];
function readScroll(c, n) {
  const title = poems[n].title.split("(")[0].slice(1);
  const page = document.createElement("article");
  page.className = "sheet scroll-open";
  page.innerHTML = poemHTML(n) + btn("next", poemInvitations[n], "primary", "brush");
  page.querySelector("button").onclick = next;

  if (state.openPoemAt === state.pos) {
    c.replaceChildren(page);
    return;
  }
  c.innerHTML = '<div class="scroll-offer"><div class="scroll-display">' +
    '<button type="button" id="next" class="scroll-roll" aria-label="' +
    esc(title) + ' 두루마리 펼치기"><b>' + esc(title) + '</b></button></div></div>';
  const roll = c.querySelector(".scroll-roll");
  roll.onclick = async () => {
    if (roll.disabled) return;
    roll.disabled = true;
    state.openPoemAt = state.pos;
    save();
    roll.removeAttribute("id");
    const offer = roll.closest(".scroll-offer");
    c.prepend(page);
    page.inert = true;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const start = roll.getBoundingClientRect(), end = page.getBoundingClientRect();
      const dx = start.left + start.width / 2 - end.left - end.width / 2;
      const dy = start.top + start.height / 2 - end.top - end.height / 2;
      const folded = "translate(" + dx + "px," + dy + "px) scale(" +
        start.width / end.width + "," + start.height / end.height + ")";
      offer.classList.add("unbinding");
      const duration = 1040;
      const motion = [
        roll.animate([{transform:"rotate(-2deg)"},{transform:"rotate(1.4deg)"},{transform:"rotate(0deg)"}],{duration:270,fill:"forwards"}),
        offer.animate([{opacity:1,offset:0},{opacity:1,offset:.2},{opacity:0,offset:.49},{opacity:0}],{duration,fill:"forwards"}),
        page.animate([{transform:folded,opacity:0},{transform:folded,opacity:1,offset:.23},
          {transform:"none",opacity:1}],{duration,easing:"cubic-bezier(.35,.04,.19,1)",fill:"both"}),
        ...Array.from(page.children, child => child.animate([{opacity:0},{opacity:0,offset:.58},{opacity:1}],{duration,fill:"both"})),
      ];
      cleanup = () => motion.forEach(anim => anim.cancel());
      try { await Promise.all(motion.map(anim => anim.finished)); } catch { return; }
      motion.forEach(anim => anim.cancel());
    }
    offer.remove();
    page.inert = false;
    if (!overlay.open) {
      const heading = page.querySelector("h3");
      heading.tabIndex = -1;
      heading.focus({preventScroll:true});
    }
  };
}
function journal() {
  let available = poems
    .map((p, i) =>
      events.findIndex((e) => e.type === "read" && e.n === i) <= state.pos
        ? i
        : -1,
    )
    .filter((i) => i >= 0);
  modal(
    '<h2>나의 시첩</h2><div class="collection">' +
      poems
        .map(
          (p, i) =>
            '<span class="sense ' +
            (state.collected.includes(i) ? "on" : "") +
            '">' +
            medalGraphic(state.collected, false, false, -1, i) + p.sense +
            (state.records?.[i] ? "<small>"+state.records[i].grade+" · "+state.records[i].score+"점</small>" : "") + "</span>",
        )
        .join("") +
      '</div><div class="rows">' +
      available
        .map(
          (i) =>
            '<button class="poem-tab" ' + glyphStyle(["spring", "drop", "summer", "bowl", "swing"][i]) + ' data-p="' +
            i +
            '">' +
            poems[i].title.split("(")[0].slice(1) +
            "</button>",
        )
        .join("") +
      '</div><div id="pages">' +
      (available.length
        ? poemHTML(available.at(-1))
        : "첫 작품을 만나면 이곳에 기록됩니다.") +
      "</div>" +
      btn("close", "덮기"),
  );
  $("#close").onclick = closeModal;
  $("#modal")
    .querySelectorAll("[data-p]")
    .forEach(
      (b) =>
        (b.onclick = () => ($("#pages").innerHTML = poemHTML(+b.dataset.p))),
    );
}
function toolsUI() {
  $("#autoRead").setAttribute("aria-pressed", String(autoRead));
  $("#autoRead").onclick = () => {
    autoRead = !autoRead;
    $("#autoRead").setAttribute("aria-pressed", String(autoRead));
    $("#autoRead").textContent = autoRead ? "자동 진행 중" : "자동 진행";
    setReading(events[state.pos]);
  };
  if ($("#journal")) $("#journal").onclick = journal;
  if ($("#settings"))
    $("#settings").onclick = () => {
      modal(
        '<section class="pause-menu"><h2>잠시 쉬어가기</h2><p>' +
          esc(state.name) +
          " · " +
          places[events[state.pos].bg] +
          '</p><div class="actions">' +
          btn("back", "게임으로", "primary") +
          btn("mute", sound ? "소리 끄기" : "소리 켜기") +
          btn("movieMode", stillMode ? "영상으로 보기" : "정지 화면으로 보기") +
          btn("skipAct", "현재 동작 건너뛰기") +
          btn("home", "저장하고 표지로") +
          "</div></section>",
      );
      $("#back").onclick = closeModal;
      $("#mute").onclick = () => {
        sound = !sound;
        if (sound) audioClock();
        soundscape(events[state.pos]);
        $("#mute").textContent = sound ? "소리 끄기" : "소리 켜기";
      };
      $("#movieMode").onclick = () => {
        const key = actionOf(events[state.pos]);
        if (!stillMode) {
          pausedByStillMode = {
            key,
            at: film.currentTime,
            ended: film.ended || film.hidden,
          };
        } else {
          resumeFrame =
            pausedByStillMode?.key === key ? pausedByStillMode : null;
          pausedByStillMode = null;
        }
        stillMode = !stillMode;
        setScene(key);
        closeModal();
      };
      $("#skipAct").onclick = () => {
        if (!film.hidden && Number.isFinite(film.duration))
          film.currentTime = Math.max(0, film.duration - 0.045);
        closeModal();
      };
      $("#home").onclick = () => {
        save();
        closeModal();
        cover();
      };
    };
}
function dialogue(who, words) {
  let voice = "character";
  if (who === "핵심 시구") voice = "verse";
  if (who.endsWith("(메시지)")) voice = "message";
  return (
    '<article class="dialogue" data-voice="' + voice + '"><span class="speaker">' +
    esc(who.startsWith("나") ? state.name : who.replace(/\(메시지\)$/, "")) +
    "</span><p>" +
    esc(words) +
    "</p>" +
    btn("next", "다음 대사", "forward") +
    "</article>"
  );
}
function phone(e) {
  return (
    '<section class="phone"><b>친구</b>' +
    scenes.P01.slice(1, e.i + 1)
      .map(
        ([w, s]) =>
          '<p class="' +
          (w.startsWith("나") ? "mine" : "") +
          '">' +
          esc(s) +
          "</p>",
      )
      .join("") +
    "</section>"
  );
}
function render() {
  stop();
  const e = events[state.pos];
  setScene(actionOf(e));
  onCover = false;
  if (
    e.who === "시스템" &&
    e.words.includes("조각 획득") &&
    !state.collected.includes(e.n)
  ) {
    state.collected.push(e.n);
  }
  if (e.type === "end") state.ending = true;
  save();
  view.innerHTML = rail(e) + '<div id="content"></div>';
  showQuest(e);
  refreshPuzzleHud();
  toolsUI();
  const c = $("#content");
  const stage = $("#stage");
  stage.dataset.beat = e.id + "-" + (e.i ?? e.type);
  stage.dataset.shot = activeBg;
  frameScene(e);
  stage.classList.toggle(
    "silentShot",
    e.type === "visual" && e.words !== "필기",
  );
  setReading(e);
  if (e.type === "returnQuest") return;
  if (e.type === "teachers") {
    teacherScene(c);
    return;
  }
  if (e.type === "mission") {
    missionScene(c, e.n);
    return;
  }
  if (e.type === "puzzle" || e.type === "layPieces") {
    medallion(c, e.type === "layPieces");
    return;
  }
  if (e.type === "chapter") {
    c.innerHTML =
      '<section class="chapter sceneFade"><small>제 ' +
      (e.n + 1) +
      " 장 · " +
      poems[e.n].sense +
      "</small><h2>" +
      e.title +
      "</h2>" +
      btn("next", "책장 넘기기", "primary", "book") +
      "</section>";
  } else if (e.type === "read") {
    readScroll(c, e.n);
    return;
  } else if (e.type === "memory") {
    c.innerHTML =
      '<section class="panel memory-sheet"><h2>기억에 남은 순간을 선택하세요.</h2><div class="memory">' +
      memories
        .map(
          (m, i) =>
            '<button data-m="' +
            i +
            '"><img src="' +
            art(grounds[i]) +
            '" alt="">' +
            m +
            "</button>",
        )
        .join("") +
      "</div></section>";
    c.querySelectorAll("[data-m]").forEach(
      (b) =>
        (b.onclick = () => {
          c.querySelectorAll("[data-m]").forEach(
            (button) => (button.disabled = true),
          );
          state.memory = +b.dataset.m;
          next();
        }),
    );
    return;
  } else if (e.type === "branch") {
    c.innerHTML = dialogue(...scenes["ABCDE"[state.memory]][e.i]);
  } else if (e.type === "end") {
    c.innerHTML =
      '<section class="end sceneFade"><small>이청조 편 · 끝</small><h1>詩:그널</h1><p class="serif">시가 끝난 뒤에도 남는 것.</p><div class="actions">' +
      btn("other", "다른 스승 만나기") +
      btn("again", "다시 플레이하기", "primary") +
      "</div></section>";
    $("#again").onclick = cover;
    $("#other").onclick = () => {
      state.pos = events.findIndex((x) => x.type === "teachers");
      render();
    };
    return;
  } else if (e.type === "visual") {
    const notes =
      e.words === "필기"
        ? '<article class="note"><small>강의자료 여백</small><p>點點滴滴 = 똑, 똑 떨어지는 빗소리.</p><p>비가 그치길 기다린 게 아니라, 혼자 보내는 저녁이 끝나길 기다린 건 아닐까.</p></article>'
        : "";
    if (e.id === "10-C" && e.i === 2) {
      tone(523.25, 0.5, undefined, 0.033, "sine", 523.25 * 0.55);
      tone(850, 0.6, undefined, 0.012, "sine", 560);
    }
    c.innerHTML =
      '<div class="visual ' +
      (e.words === "타임슬립" ? "slip" : "") +
      '">' +
      notes +
      btn("next", e.words === "필기" ? "필기를 덮는다" : "다음 장면", "glass") +
      "</div>";
  } else {
    let extra = e.id === "P01" && e.i > 0 && e.i < 4 ? phone(e) : "";
    if (e.id === "10-B" && e.i === 0) {
      tone(880, 0.27);
      tone(880, 0.27, ac?.currentTime + 0.32);
      extra +=
        '<section class="phone"><small>알람</small><h3>중국고전시가2 기말고사</h3></section>';
    }
    if (e.who === "시스템" || e.who === "알람") {
      const enter = e.words === "현실로 돌아가기";
      c.innerHTML = extra + '<div class="notice-actions">' +
        btn("next", enter ? e.words : "확인", "quest-confirm", enter ? "door" : "next") + "</div>";
    } else c.innerHTML = extra + dialogue(e.who, e.words);
  }
  const upcoming = events[nextPosition()];
  if (upcoming?.type === "mission" && $("#next")) {
    const [label, motif] = missionVerbs[upcoming.n];
    $("#next").outerHTML = btn("next", label, "primary enter-mission", motif);
  }
  const b = $("#next");
  if (b) {
    b.setAttribute(
      "aria-label",
      b.textContent,
    );
    b.onclick = next;
  }
}
function teacherScene(c) {
  c.innerHTML =
    '<section class="mentor-gallery"><h2>오늘은 누구의 제자가 될까?</h2>' +
    '<div class="mentor-lineup" role="group" aria-label="다섯 스승">' +
    teachers.map(([name], i) =>
      '<button type="button" class="mentor" data-t="' + i + '" aria-pressed="false">' +
      '<img draggable="false" alt="" src="' + art(i === 2 ? "mentorLu" : "poet" + i) + '"><b>' +
      esc(name) + '</b></button>').join("") +
    '</div><div id="preview" class="mentor-folio" aria-live="polite">' +
    '<div class="greeting"><h3></h3><blockquote></blockquote></div>' +
    '<aside class="affinity"><img alt="" src="art/ui/affinity.webp"><div><h3></h3><p></p></div></aside>' +
    '<div class="mentor-action"></div></div></section>';
  const buttons = Array.from(c.querySelectorAll("[data-t]"));
  const p = $("#preview");
  const action = p.querySelector(".mentor-action");
  let selected = -1, preview = -1;
  function pick(i, lock = false) {
    if (lock) selected = i;
    preview = i;
    buttons.forEach((b, j) => {
      b.classList.toggle("lit", i === j);
      b.setAttribute("aria-pressed", String(selected === j));
    });
    p.querySelector(".greeting h3").textContent = i < 0 ? "다섯 스승" : teachers[i][0];
    p.querySelector("blockquote").textContent = i < 0 ? "스승에게 다가가 첫인사를 들어 보세요." : teachers[i][1];
    p.querySelector(".affinity h3").textContent = i < 0 ? "인연첩" : "이런 제자에게 추천";
    p.querySelector(".affinity p").textContent = i < 0 ? "마음이 가는 스승을 고르세요." : teachers[i][2];
    action.replaceChildren();
    if (i < 0 || selected !== i) return;
    if (i === 4) action.innerHTML = btn("enrol", "이청조의 제자 되기", "primary");
    else action.textContent = "이번에 입문할 수 있는 스승은 이청조입니다.";
    if ($("#enrol"))
      $("#enrol").onclick = () => {
        const version = renderVersion;
        $("#enrol").disabled = true;
        c.classList.add("openingBook");
        tone(440, 0.25);
        let id = setTimeout(
          () => {
            c.classList.remove("openingBook");
            if (version === renderVersion && !onCover) {
              state.collected = [];
              state.ending = false;
              next();
            }
          },
          matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 460,
        );
        cleanup = () => clearTimeout(id);
      };
  }
  pick(-1);
  buttons.forEach((b, i) => {
    b.onpointerenter = (ev) => { if (ev.pointerType === "mouse") pick(i); };
    b.onfocus = () => pick(i);
    b.onclick = () => pick(i, true);
  });
  c.querySelector(".mentor-lineup").onpointerleave = () => {
    const focused = buttons.findIndex((button) => button.matches(":focus-visible"));
    const active = focused >= 0 ? focused : selected;
    if (preview !== active) pick(active);
  };
}
document.addEventListener("keydown", (e) => {
  if (
    e.defaultPrevented ||
    onCover ||
    overlay.open ||
    e.repeat ||
    ![" ", "Enter", "ArrowRight"].includes(e.key)
  )
    return;
  if (
    e.target.closest("input,select,textarea") ||
    (e.target.closest("button") && e.key !== "ArrowRight")
  )
    return;
  const b = $("#next");
  if (b) {
    e.preventDefault();
    b.click();
  }
});

window.addEventListener("pagehide", () => {
  if (!onCover) save();
});
