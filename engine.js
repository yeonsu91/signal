"use strict";
const $ = (s) => document.querySelector(s);
const view = $("#view"),
  film = $("#film"),
  overlay = $("#overlay");
const chapters = [
  "꽃이 그대로라고?",
  "비가 그치지 않는 밤",
  "향기가 머문 자리",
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
  objective: scenes.P02[9][1],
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
    if (id === "09-C" && words === "餘韻 — 여운") type = "echoPiece";
    if (who === "연출") type = id === "05-C" ? "poemFilm" : "visual";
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
// Keep the previous offsets solely for restoring saves made before the new ending.
const endingStart = events.findIndex(e => e.id === "05-C" && e.i === 4);
const previousEnding = events.splice(endingStart);
for (const [id, bg, shots] of finalChapters) {
  shots.forEach(([shot, who, words], i) => {
    const type = shot === "endHallHold" ? "end" : who ? "line" : "finalFilm";
    add(type, id, bg, { i, shot, who, words });
  });
}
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
const wardrobePreview = location.hash === "#wardrobe-preview";
const poemPreview = location.hash === "#ci-preview";
const endingPreview = location.hash === "#ending-review" &&
  (location.protocol === "file:" || ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname));
let testingMission = false;
// A direct local play link keeps the ordinary campaign save intact.
const directQin = new URLSearchParams(location.search).get("mentor")==="qin" &&
  ["127.0.0.1","localhost","[::1]"].includes(location.hostname);
const directLu = new URLSearchParams(location.search).get("mentor")==="lu" && ["127.0.0.1","localhost","[::1]"].includes(location.hostname);
const directXin=new URLSearchParams(location.search).get("mentor")==="xin" && ["localhost","127.0.0.1","[::1]"].includes(location.hostname);
const newRoute=directXin?"xin":directLu?"lu":directQin?"qin":"li";
const saveKey = directXin?"poetry-signal-xin-local":directLu?"poetry-signal-lu-local":directQin ? "poetry-signal-qin-local" : wardrobePreview ? "poetry-signal-wardrobe-preview" : "poetry-signal-li-v5.1";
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
    const s = JSON.parse(localStorage.getItem(saveKey));
    if (s && Number.isInteger(s.pos)) {
      restoreSuPosition(s);
      restoreQinPosition(s);
      // Original saves included the outer-piece screen at 210. Version 2
      // also omitted the centre piece, putting its return notice at 211.
      if (s.eventVersion == null && s.pos > 210) s.pos--;
      if (s.eventVersion === 2 && (s.pos > 211 || (s.pos === 211 && s.echoPlaced))) s.pos++;
      if ((s.eventVersion ?? 0) < 4) {
        const first = events.findIndex(e => e.id === "05-C");
        const after = endingStart + 1;
        // The old 05-C had eleven lines, including two reward notices.
        if (s.pos >= first + 11) s.pos -= first + 11 - after;
        else if (s.pos >= first) {
          const offset = s.pos - first;
          s.pos = offset < 3 ? first : offset < 9 ? first + 2 : after - 1;
          delete s.media;
        }
        s.eventVersion = 4;
      }
      if (s.eventVersion < 5 && s.pos >= endingStart) {
        const former = previousEnding[s.pos - endingStart];
        if (!former) return null;
        let offset = 0;
        if (former.type === "end" || s.ending) offset = 18;
        else if (former.id === "09-A") offset = former.i < 6 ? 0 : former.i === 6 ? 2 : former.i === 7 ? 3 : former.i === 8 ? 4 : 5;
        else if (former.id.startsWith("09-")) offset = 8;
        else if (former.id === "10-A") offset = 12;
        else if (former.id === "10-B") offset = 14;
        else if (former.id === "10-C") offset = 17;
        s.pos = endingStart + offset;
        delete s.media;
      }
      if (s.eventVersion < 6) {
        // The second half of the friend's line was inserted before the exam.
        const examStart = events.findIndex(event => event.shot === "endExam");
        if (s.pos >= examStart - 1) s.pos++;
        const oldDurations = {endRecall:7.54, endLibrary:5, endExam:1.79, endPaper:7.17, endPen:.79, endHall:6.38};
        if (s.media?.at > 0 && oldDurations[s.media.key])
          s.media.fraction = Math.min(1, s.media.at / oldDurations[s.media.key]);
      }
      if (s.eventVersion < 7) {
        const reaction = events.findIndex(event => event.shot === "endPaperHold");
        if (s.pos >= reaction) s.pos++;
      }
      if (s.eventVersion < 8) {
        const entry = events.findIndex(event => event.shot === "endHallEnter");
        if (s.pos === entry) {
          // The old corridor movie has been replaced. Enter at the new doorway.
          delete s.media;
        } else if (s.pos > entry) s.pos += 2;
      }
    }
    return s &&
      typeof s.name === "string" &&
      s.name.trim() &&
      Number.isInteger(s.pos) &&
      (s.route==="xin"?xinEvents:s.route==="lu"?luEvents:s.route === "qin" ? qinEvents : s.route === "su" ? suEvents : liEvents)[s.pos] &&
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
  if (!state || testingMission || poemPreview || endingPreview) return;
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
    localStorage.setItem(saveKey, JSON.stringify({ ...state, eventVersion: 8, qinRevision:state.route==="qin"?4:undefined, suRevision:state.route==="su"?2:undefined }));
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
  return "art/" + k + ".png";
}
function prepareSceneImage(url) {
  const image = new Image();
  image.src = url;
  const scene = { url, image, ready: false, onReady: null };
  // Falling back to the ordinary loading path keeps a missing image from blocking play.
  const finish = () => {
    scene.ready = true;
    scene.onReady?.();
    scene.onReady = null;
  };
  scene.loaded = image.decode().then(finish, finish);
  return scene;
}
// A final-chapter cut can start on a still pose or on the first frame of a film.
// Decode the upcoming picture while the current action or dialogue is on screen.
let upcomingEndingImage = null;
function prepareEndingImage(event) {
  if(event?.qPose)prepareSceneImage(art(event.qPose));
  const nextShot = event?.suArt || event?.shot;
  if (!nextShot || nextShot === activeBg) return null;
  const suffix = films.has(nextShot) ? (stillMode ? "Hold" : "Start") : "";
  const url = art(event.type === "end" ? (isXin()?"xinRailSite":isLu()?"luPartSite":isQin() ? "qSite0" : isSu() ? "suEnd" : "ending-after-rain") : nextShot + suffix);
  if (upcomingEndingImage?.url !== url) {
    upcomingEndingImage = nextShot.startsWith("suPose")
      ? prepareSuPose(nextShot) : prepareSceneImage(url);
  }
  return upcomingEndingImage;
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
  "endListening", "endAnswerListen", "endGreeting", "endTeach", "endClose", "endRecall", "endLibrary", "endExam", "endPaper", "endPen", "endHallEnter", "endHall",
  "ciDay", "ciReturn", "ciListen", "ciReply", "ciRain",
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
  const w = $("#weather");
  const coverLights = type === "light" && w.dataset.bg === "cover-mentors";
  w.className = type;
  w.innerHTML = type
    ? Array.from(
        { length: type === "rain" ? 36 : 15 },
        (_, i) =>
          '<i style="left:' +
          (coverLights ? 5 + i * 6.6 : (i * 67) % 101) +
          "%;animation-delay:-" +
          (coverLights ? ((i * 7) % 15) * 8 / 15 : i * 0.74) +
          's"></i>',
      ).join("")
    : "";
}
// The blind, film and exit fade share one lifecycle, including menu skips.
let poemPhase = "";
function setPoemPhase(phase) {
  poemPhase = phase;
  $("#stage").dataset.poemPhase = phase;
}
function leavePoem() {
  if (poemPhase === "leaving") return;
  setPoemPhase("leaving");
  film.pause();
  const fade = $("#camera").animate([{opacity:1}, {opacity:0}], {
    duration:400, fill:"forwards"
  });
  fade.finished.then(() => {
    if (poemPhase !== "leaving") return;
    setPoemPhase("black");
    if (!overlay.open && !document.hidden) advance();
  }).catch(() => {});
}
function openPoem(button) {
  if (poemPhase !== "closed") return;
  button.hidden = true;
  setPoemPhase("opening");
  const clock = sound && audioClock();
  if (clock) {
    for (let n = 0; n < 9; n++)
      tone(590 + n * 17, .038, clock.currentTime + .07 + n * .054,
        .012 * Math.sin(Math.PI * (n + 1) / 10), "triangle", 260);
  }
  const blind = $(".reedBlind");
  const roll = blind.animate([{height:"100%"}, {height:"0%"}], {
    duration:700, easing:"cubic-bezier(.42,0,.23,1)", fill:"forwards"
  });
  roll.finished.then(() => {
    if (poemPhase !== "opening") return;
    setPoemPhase("playing");
    if (stillMode || film.error || film.hidden) leavePoem();
    else if (!overlay.open && !document.hidden)
      film.play().catch(err => { if (err.name !== "AbortError" && poemPhase === "playing") leavePoem(); });
  }).catch(() => {});
}
function setScene(bg, play = true) {
  const media = bg + (play && !stillMode ? "" : "-still");
  if (media === mediaKey) return;
  if (bg !== "ciReturn" || !poemPhase) dissolveFromPrevious(bg);
  if (poemPhase) {
    for (const el of [$("#camera"), $(".reedBlind")])
      el.getAnimations().forEach(a => a.cancel());
  }
  setPoemPhase(bg === "ciDay" ? "closed" : "");
  if (bg === "ciDay" && $("#openPoem")) $("#openPoem").hidden = false;
  mediaKey = media;
  activeBg = bg;
  $("#idleDetail").hidden = true;
  $("#stage").classList.remove("doorlight");
  $("#weather").dataset.bg = bg;
  delete $("#stage").dataset.waitForDusk;
  delete film.dataset.waitForFrame;
  film.onloadeddata = null;
  film.onerror = null;
  film.onloadedmetadata = null;
  film.pause();
  film.hidden = true;
  if (film.hasAttribute("src")) {
    film.removeAttribute("src");
    film.load();
  }
  $("#stage").toggleAttribute("data-q-film",Object.hasOwn(qinClips,bg.replace(/Hold$/,"")));
  $("#stage").style.setProperty("--qin-grade",qinGrade(bg));
  $("#stage").style.setProperty("--qin-still",qinStillGrade(bg));
  const movie = films.has(bg);
  const poster = art(movie ? bg + "Start" : bg);
  const last = art(movie ? bg + "Hold" : bg);
  const backdrop = $("#backdrop");
  if (Object.hasOwn(qinClips,bg)) prepareSceneImage(last);
  if (bg.startsWith("suPose")) {
    showSuPose(backdrop,bg,upcomingEndingImage);
  } else {
    backdrop.querySelector(".su-place")?.remove();
    backdrop.style.backgroundImage = 'url("' + poster + '")';
  }
  const recollection = bg.startsWith("ci") || bg.startsWith("end");
  film.muted = !recollection || !sound;
  const place = bg.startsWith("xin") || bg.startsWith("q") || bg.startsWith("su") ? "" : !recollection && !onCover && state ? events[state.pos].bg : "";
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
  if (bg !== "ciDay" && restore?.at > 0)
    film.onloadedmetadata = () => {
      film.currentTime = Math.min(
        restore.fraction == null ? restore.at : restore.fraction * film.duration,
        Math.max(0, film.duration - 0.04),
      );
    };
  // Dusk starts in black. The later cuts start on their decoded poster.
  // Replace either with moving video only after the browser presents a frame.
  if (bg === "ciReturn" || bg.startsWith("end") || xinFilms.has(bg) || luFilms.has(bg) || bg==="qEnvelope" || Object.hasOwn(qinClips,bg)) {
    if (bg === "ciReturn") $("#stage").dataset.waitForDusk = "";
    else film.dataset.waitForFrame = "";
    film.onloadeddata = () => {
      const revealFrame = () => {
        if (mediaKey !== media) return;
        delete $("#stage").dataset.waitForDusk;
        delete film.dataset.waitForFrame;
      };
      if (film.requestVideoFrameCallback) {
        film.requestVideoFrameCallback(() => {
          if (mediaKey !== media) return;
          if (bg === "ciReturn") revealFrame();
          else film.requestVideoFrameCallback(revealFrame);
        });
      }
      else requestAnimationFrame(() => requestAnimationFrame(revealFrame));
    };
  }
  function settle() {
    if (mediaKey !== media) return;
    delete $("#stage").dataset.waitForDusk;
    delete film.dataset.waitForFrame;
    backdrop.style.backgroundImage = 'url("' + last + '")';
    film.hidden = true;
    if (events[state?.pos]?.shot && $("#next")) $("#next").disabled = false;
    finishPending();
  }
  film.onerror = settle;
  film.poster = poster;
  // Reset for every scene so shared films and other teachers keep their own pace.
  film.defaultPlaybackRate=xinFilms.has(bg)?(bg==="xinDropAct"?1.08:1.16):luFilms.has(bg)?(bg==="luCaneAct"?1.16:1.28):qinRates[bg]||1;
  film.src = "art/" + bg + ".mp4";
  film.playbackRate=film.defaultPlaybackRate;
  film.hidden = false;
  if (bg === "ciDay") return;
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
  delete film.dataset.waitForFrame;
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
  // Allow a held rhythm note to be picked up on the very next key event.
  if (!document.hidden) trialPause(false);
}
overlay.addEventListener("close", () => {
  trialPause(false);
  if (!onCover && state) soundscape(events[state.pos]);
  if (!state || onCover || document.hidden) return;
  if (poemPhase === "black" || film.hidden || film.ended) finishPending();
  else if (!poemPhase || poemPhase === "playing") film.play().catch(() => {});
});
document.addEventListener("visibilitychange", () => {
  soundscape(!onCover && state ? events[state.pos] : null);
  if (document.hidden) film.pause();
  else if (!overlay.open && !onCover) {
    if (poemPhase === "black" || film.hidden || film.ended || film.error) finishPending();
    else if (!poemPhase || poemPhase === "playing") film.play().catch(() => {});
  }
});
function cover() {
  $("#camera").querySelectorAll(".qin-actor").forEach(el=>el.remove());
  stop();
  showQuest(null);
  $("#studyNotes").hidden = true;
  onCover = true;
  autoRead = false;
  $("#stage").classList.remove("silentShot");
  $("#stage").classList.remove("final-chapter");
  delete $("#stage").dataset.beat;
  $("#camera").style.setProperty("--zoom", 1);
  soundscape(null);
  state = null;
  selectPoet("li");
  testingMission = false;
  setScene("cover-mentors", false);
  weather("light");
  const saved = loadGame();
  view.innerHTML =
    '<section class="cover"><div class="word"><small>송나라 오감 시뮬레이션</small><h1 class="title">詩<i>:</i>그널</h1><div class="actions">' +
    btn("new", directXin?"신기질 편 시작하기":directLu?"육유 편 시작하기":directQin?"진관 편 시작하기":"시작하기", "primary") +
    (saved ? btn("resume", "이어가기") : "") +
    '</div></div><p class="credit"><span lang="en">made by</span> <b lang="zh-Hant">佳悠</b></p></section>';
  $(".cover .title").onclick = (event) => {
    if (event.shiftKey && crypto.subtle) openTestMenu();
  };
  $("#new").onclick = () => {
    audioClock();
    modal(
      '<section class="opening-note" aria-labelledby="note-title">' +
      '<h2 id="note-title">시인의 세계로 들어가기 전에</h2>' +
      '<p>『詩:그널』은 송대 시인 다섯 명의 생애와 작품을 바탕으로 만들었습니다.</p>' +
      '<p>작품의 원문과 문학적 의미를 중심으로, 이야기 속 일부 대화와 사건,<br>인물 관계와 감각 체험은 학습과 몰입을 위해 창작하거나 재구성했습니다.</p>' +
      '<p class="invitation">시대와 공간을 넘어, 시인이 남긴 감각과 마음을 직접 경험해 보세요.</p>' +
      '<div class="screen-guide"><kbd>F</kbd> 키로 전체화면을 켜고 끌 수 있습니다.' +
      '<small>청각 게임의 카운트다운과 연주 중에는 F가 연주 키로 쓰입니다.</small></div>' +
      btn("accept-note", "확인", "primary", "seal") + '</section>'
    );
    $("#accept-note").onclick = askName;
    $("#accept-note").focus({preventScroll:true});
  };
  function askName() {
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
      selectPoet(newRoute);
      if (!name) {
        $("#pname").focus();
        return;
      }
      closeModal();
      state = { name, route:newRoute, pos:newRoute!=="li"?events.findIndex(e=>e.id==="P03"):0, memory: 0, collected: [], ending: false };
      onCover = false;
      tone();
      render();
    };
  }
  if (saved)
    $("#resume").onclick = () => {
      audioClock();
      selectPoet(saved.route);
      state = saved;
      resumeFrame = saved.media;
      onCover = false;
      render();
    };
}
function openTestMenu() {
  if (testingMission) {
    chooseTestMission();
    return;
  }
  modal('<h2>비밀 시첩</h2><form><label for="testPassphrase">암호</label>' +
    '<input id="testPassphrase" type="text" lang="ko" required autocomplete="off" autocapitalize="off" spellcheck="false">' +
    '<div class="actions"><button class="illustrated primary">열기</button>' +
    btn("cancel", "닫기") + '</div></form>');
  const input = $("#testPassphrase");
  input.focus();
  $("#cancel").onclick = closeModal;
  let composing = false;
  input.oncompositionstart = () => { composing = true; };
  input.oncompositionend = () => {
    composing = false;
    checkPhrase(false);
  };
  input.oninput = () => {
    input.setCustomValidity("");
    if (!composing) checkPhrase(false);
  };
  input.form.onsubmit = (event) => {
    event.preventDefault();
    if (!composing) checkPhrase(true);
  };
  async function checkPhrase(submitted) {
    const attempt = input.value.trim();
    const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(attempt.normalize("NFC")));
    if (composing || !input.isConnected || !overlay.open || input.value.trim() !== attempt) return;
    const hex = Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, "0")).join("");
    if (hex === "ad7694e248991c4f1725282b2bb74318e42d9174d53190bac3affee4bf877c06") {
      chooseTestMission();
    } else if (submitted) {
      input.value = "";
      input.setCustomValidity("암호를 다시 확인해 주세요.");
      input.reportValidity();
    }
  }

  function chooseTestMission(su=isSu(),qin=isQin(),lu=isLu(),xin=isXin()) {
    const labels=xin?xinNames:lu?luNames:qin?qinNames:su?suGameNames:liGameNames;
    modal('<section class="pause-menu"><h2>미니게임 선택</h2>' + btn("switchTest",xin?"이청조 편으로":lu?"신기질 편으로":qin?"육유 편으로":su?"진관 편으로":"소식 편으로","","book") + '<p>테스트 진행은 이 창에서만 유지됩니다.</p><div class="actions">' +
      poems.map((poem, n) => btn("testMission" + n, poem.sense + " · " + labels[n], "", missionVerbs[n][1])).join("") +
      btn("cancel", "닫기") + "</div></section>");
    $("#cancel").onclick = closeModal;
    $("#switchTest").onclick=()=>chooseTestMission(!su&&!qin&&!lu&&!xin,su,qin,lu);
    poems.forEach((_, n) => {
      $("#testMission" + n).onclick = () => {
        closeModal();
        selectPoet(xin?"xin":lu?"lu":qin?"qin":su?"su":"li");
        testingMission = true;
        state = {
          route:isXin()?"xin":isLu()?"lu":isQin()?"qin":isSu()?"su":"li", name: "제자", pos: events.findIndex(event => event.type === "mission" && event.n === n),
          memory: 0, collected: poems.slice(0, n).map((_, i) => i),
        };
        autoRead = false;
        audioClock();
        render();
      };
    });
  }
}
let pendingPosition = null;
let autoRead = false;
let stillMode = false;
let pausedByStillMode = null;
let dwellClock = 0;
function nextPosition() {
  let pos = events[state.pos].nextPos ?? state.pos + 1;
  const upcoming = events[pos];
  if (upcoming?.who === "시스템" && upcoming.words.includes("조각 획득") &&
      state.records?.[upcoming.n] && state.collected.includes(upcoming.n)) pos++;
  return pos;
}
function advance() {
  const target = nextPosition();
  const upcoming = events[target];
  const scene = upcoming?.type === "mission"
    ? prepareTrialScene(upcoming.n).entrance : prepareEndingImage(upcoming);
  if (scene && !scene.ready) {
    const origin = state, position = state.pos;
    pendingPosition = position;
    scene.onReady = () => {
      if (state === origin && state.pos === position) finishPending();
    };
    return;
  }
  pendingPosition = null;
  state.pos = target;
  render();
}
function next() {
  if (!state || onCover || overlay.open || state.pos >= events.length - 1)
    return;
  const a = events[state.pos],
    b = events[nextPosition()];
  
  if (a.type === "echoPiece" && !state.echoPlaced) return;
  const covered = [
    "teachers",
    "chapter",
    "read",
    "mission",
    "memory",
    "echoPiece",
  ].includes(b.type);
  if (
    (covered || ((isXin()||isLu()||isQin()) && b.sequence) || actionOf(a) !== actionOf(b) || ((a.suArt==="qBye"||a.suArt==="xinPartAct"||a.suArt==="luPartAct") && a.i===1)) &&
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
  if (poemPhase && poemPhase !== "black") {
    if (poemPhase === "playing" && (film.ended || film.error || film.hidden)) leavePoem();
    return;
  }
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
  if (e.shot) return;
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
  if(isXin()){
    const zh=p.zh.split("\n"), ko=p.ko.split("\n");
    // 〈서강월·어부사〉는 한문 한 행마다 우리말 두 행이 대응한다.
    const perLine=p.sense==="미각" && ko.length===2*zh.length ? 2 : 1;
    return '<div class="poem-leaf"><h3>'+esc(p.title)+'</h3><div class="verse xin-lines" data-no="'+n+'">'+
      zh.map((line,i)=>'<p lang="zh-Hant">'+esc(line)+'</p><p lang="ko">'+esc(ko.slice(i*perLine,(i+1)*perLine).join("\n"))+'</p>').join("")+'</div></div>';
  }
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
            medalGraphic(state.collected, false, -1, i) + p.sense +
            (state.records?.[i]?.kind === "wardrobe" ? "<small>코디 완성</small>" : state.records?.[i] ? "<small>"+state.records[i].grade+" · "+state.records[i].score+"점</small>" : "") + "</span>",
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
          (events[state.pos].place || places[events[state.pos].bg]) +
          '</p><div class="actions">' +
          btn("back", "게임으로", "primary") +
          btn("mute", sound ? "소리 끄기" : "소리 켜기") +
          btn("movieMode", stillMode ? "영상으로 보기" : "정지 화면으로 보기") +
          btn("skipAct", "현재 동작 건너뛰기") +
          (testingMission ? btn("testMenu", "미니게임 선택", "", "book") : "") +
          btn("home", testingMission ? "테스트를 마치고 표지로" : "저장하고 표지로") +
          "</div></section>",
      );
      $("#back").onclick = closeModal;
      if (testingMission) $("#testMenu").onclick = openTestMenu;
      $("#mute").onclick = () => {
        sound = !sound;
        if (sound) audioClock();
        if (events[state.pos].id === "05-C" || events[state.pos].shot) film.muted = !sound;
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
        if ((["endGreeting", "endTeach", "endClose"].includes(key) || (key==="suDusk" && events[state.pos].i===1)) && $("#next"))
          $("#next").disabled = !film.hidden && !film.ended;
        closeModal();
      };
      $("#skipAct").onclick = () => {
        if (events[state.pos].sequence) { pendingPosition=state.pos; closeModal(); return; }
        if (activeBg === "ciDay") {
          if (poemPhase !== "black") leavePoem();
          closeModal();
          return;
        }
        if (xinFilms.has(activeBg)||luFilms.has(activeBg) || activeBg==="qEnvelope" || Object.hasOwn(qinClips,activeBg)) {
          film.pause();
          film.hidden=true;
          delete film.dataset.waitForFrame;
          $("#backdrop").style.backgroundImage='url("'+art(activeBg+"Hold")+'")';
          save();
          closeModal();
          return;
        }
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
  prepareTrialScene(e.n);
  setScene(actionOf(e));
  prepareEndingImage(events[nextPosition()]);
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
  stage.dataset.beat = (e.suArt ? "SU-" : "") + e.id + "-" + (e.i ?? e.type);
  stage.dataset.shot = activeBg;
  paintQinActor(e);
  frameScene(e);
  stage.classList.toggle(
    "silentShot",
    e.type === "visual" && e.words !== "필기",
  );
  stage.classList.toggle("final-chapter", !!e.shot);
  setReading(e);
  if (e.sequence) return runSuSequence(c);
  if ((e.shot==="xinDropAct"||e.shot==="luCaneAct" || e.shot==="suDrop" || e.shot==="qEnvelope") && !film.hidden) cleanup=suCorridorFade();
  if (e.type === "finalFilm") {
    if (["endExam", "endPaper", "endPen"].includes(e.shot)) cleanup = buildFinalExam(c, e.shot);
    pendingPosition = state.pos;
    if (film.hidden || film.ended) queueMicrotask(finishPending);
    return;
  }
  if (e.type === "poemFilm") {
    pendingPosition = state.pos;
    if (activeBg === "ciDay") {
      c.innerHTML = '<button type="button" id="openPoem"><strong>〈점강순〉</strong> <span class="poem-invite"><i aria-hidden="true"></i>들여다보기</span></button>';
      const button = $("#openPoem");
      button.hidden = poemPhase !== "closed";
      button.onclick = () => openPoem(button);
      if (!button.hidden) button.focus({preventScroll:true});
    }
    if (film.hidden || film.ended) queueMicrotask(finishPending);
    return;
  }
  if (e.type === "returnQuest") return;
  if (e.type === "teachers") {
    teacherScene(c);
    return;
  }
  if (e.type === "mission") {
    missionScene(c, e.n);
    return;
  }
  if (e.type === "echoPiece") {
    showEchoPiece(c);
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
      '<section class="end sceneFade"><div class="ending-copy"><small>詩:그널　·　이청조 편</small><h1>비 그친 뒤</h1><p>어제라면 그냥 지나쳤을 꽃잎 한 장.<br>오늘은 걸음을 멈추고, 어느 가지에서 왔는지 올려다본다.</p><div class="actions">' +
      btn("other", "다른 스승 만나기") +
      btn("again", "다시 플레이하기", "primary") +
      "</div></div></section>";
    if (isSu()) {
      const copy = c.querySelector(".ending-copy");
      copy.querySelector("small").textContent="詩:그널　·　소식 편";
      copy.querySelector("h1").textContent="비가 와도 좋은 날";
      copy.querySelector("p").innerHTML="날이 개면 만나자고 미뤄 둔 약속.<br>오늘은 먼저 묻는다.<br>“비 오는데, 같이 걸을래?”";
    }
    if (isXin()) {
      const copy=c.querySelector(".ending-copy");
      copy.querySelector("small").textContent="詩:그널　·　신기질 편";
      copy.querySelector("h1").textContent="문득 돌아보니";
      copy.querySelector("p").innerHTML="시험지에는 영웅의 이름을 썼다.<br>복도에 떨어진 건, 내가 그에게 건넨 수건이었다.<br>다음에 누군가 울면, 오늘처럼 곁에 있어 줘야지.";
    }
    if (isLu()) {
      const copy=c.querySelector(".ending-copy");
      copy.querySelector("small").textContent="詩:그널　·　육유 편";
      copy.querySelector("h1").textContent="또 한 해";
      copy.querySelector("p").innerHTML="어제는 ‘又’를 ‘또’라고 외웠다.<br>오늘은 그 한 글자 앞에서 한참을 멈췄다.<br>누군가는 그렇게 한 해를 더 기다렸다.";
    }
    if (isQin()) {
      const copy=c.querySelector(".ending-copy");
      copy.querySelector("small").textContent="詩:그널　·　진관 편";
      copy.querySelector("h1").textContent="첫 줄";
      copy.querySelector("p").innerHTML="꽃이 피었다.<br>이번엔 그 앞에 한 줄을 더 썼다.<br>“보고 싶어요.”";
    }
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
      (e.words === "타임슬립" ? "" : btn("next", e.words === "필기" ? "필기를 덮는다" : "다음 장면", "glass")) +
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
  if(e.suArt==="suMeet" && e.i===0 && !film.hidden && !film.ended) c.classList.add("su-arrival");
  if (e.shot === "endPaperHold") cleanup = buildFinalExam(c, e.shot);
  const upcoming = events[nextPosition()];
  if (upcoming?.type === "mission" && $("#next")) {
    const [label, motif] = missionVerbs[upcoming.n];
    $("#next").outerHTML = btn("next", label, "primary enter-mission", motif);
  }
  const b = $("#next");
  if (b) {
    if (e.shot === "endHallEnterHold") b.textContent = "휴대전화를 내린다";
    if (e.shot === "endClose" || e.closeEyes) b.textContent = "눈을 감는다";
    if ((["endClose", "endGreeting", "endTeach"].includes(e.shot) || (e.shot==="suDusk" && e.i===1)) && !film.hidden && !film.ended) {
      b.disabled = true;
      const enable = () => { b.disabled = false; };
      film.addEventListener("ended", enable);
      film.addEventListener("error", enable);
      cleanup = () => {
        film.removeEventListener("ended", enable);
        film.removeEventListener("error", enable);
      };
    }
    b.setAttribute(
      "aria-label",
      b.textContent,
    );
    b.onclick = event => { if (!e.shot || event.detail < 2) next(); };
  }
}
function teacherScene(c) {
  const studyPoster = () => art("study" + (stillMode ? "Hold" : "Start"));
  let study = prepareSceneImage(studyPoster());
  c.innerHTML =
    '<section class="mentor-gallery"><h2>오늘은 누구의 제자가 될까?</h2>' +
    '<div class="mentor-lineup" role="group" aria-label="다섯 스승">' +
    teachers.map(([name], i) =>
      '<button type="button" class="mentor" data-t="' + i + '" aria-pressed="false">' +
      '<img draggable="false" alt="" src="' + art(i === 2 ? "mentorLu" : "poet" + i) + '"><b>' +
      esc(name) + '</b></button>').join("") +
    '</div><div id="preview" class="mentor-folio" aria-live="polite">' +
    '<div class="greeting"><h3></h3><blockquote></blockquote></div>' +
    '<aside class="affinity"><img alt="" src="art/ui/affinity.png"><div><h3></h3><p></p></div></aside>' +
    '<div class="mentor-action"></div></div></section>';
  const buttons = Array.from(c.querySelectorAll("[data-t]"));
  const p = $("#preview");
  const action = p.querySelector(".mentor-action");
  let selected = -1, preview = -1, entering=false;
  function pick(i, lock = false) {
    if (entering || (!lock && selected>=0 && i!==selected)) return;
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
    action.innerHTML = btn("enrol", teachers[i][0]+"의 제자 되기", "primary");

    if ($("#enrol"))
      $("#enrol").onclick = async () => {
        const version = renderVersion;
        entering=true;
        $("#enrol").disabled = true;
        const poster = i===3 ? art(stillMode?"xinTowerActHold":"xinTowerActStart") : i===2 ? art(stillMode?"luGateActHold":"luGateActStart") : i === 1 ? art(qinEvents.find(e=>e.id==="P03").suArt==="qMeet" ? (stillMode?"qMeetHold":"qMeetStart"):"qSite0") : i === 0 ? art(stillMode ? "suMeetHold" : "suMeetStart") : studyPoster();
        if (study.url !== poster) study = prepareSceneImage(poster);
        await study.loaded;
        if (version !== renderVersion || onCover || overlay.open) {
          entering=false;
          if (version === renderVersion && $("#enrol")) $("#enrol").disabled = false;
          return;
        }
        c.classList.add("openingBook");
        tone(440, 0.25);
        let id = setTimeout(
          () => {
            c.classList.remove("openingBook");
            if (version === renderVersion && !onCover) {
              const route = i===3?"xin":i===2?"lu":i === 1 ? "qin" : i === 0 ? "su" : "li";
              selectPoet(route);
              state = {name:state.name, pos:state.pos, route, memory:0, collected:[]};
              state.ending = false;
              delete state.lastReturnNotice;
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
async function fullscreenKey(e) {
  if (e.defaultPrevented || e.repeat || e.isComposing || e.ctrlKey || e.altKey || e.metaKey ||
      (e.code !== "KeyF" && e.key?.toLowerCase() !== "f") ||
      e.target.isContentEditable || e.target.closest?.("input,textarea,select") ||
      (trial?.n === 1 && ["count","play"].includes(trial.phase))) return;
  e.preventDefault();
  try {
    const root = document.documentElement;
    if (document.fullscreenElement || document.webkitFullscreenElement)
      await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else
      await (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
  } catch {
    const message = "이 브라우저에서는 전체화면을 전환할 수 없어요.";
    const hint = overlay.open && overlay.querySelector(".screen-guide small");
    if (hint) hint.textContent = message;
    else toast(message);
  }
}
document.addEventListener("keydown", fullscreenKey);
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
