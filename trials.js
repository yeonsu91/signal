"use strict";
const trialInfo = [
  [
    "70초 안에 달라진 곳 다섯 군데를 찾아보세요!",
    "두 마당을 비교해 달라진 곳을 누르세요. 힌트는 아직 찾지 않은 자리 하나를 비춰 줍니다.",
    "ALL FOUND!",
    "거봐. 그대로는 아니지?",
    "꽃만 보지 말고, 바람이 지나간 자리도 봐.",
    "flower",
  ],
  [
    "빗소리를 따라 연주해 보세요!",
    "방울이 금빛 선에 닿을 때 D·F·J·K를 누르거나 레인 아래를 터치하세요. 긴 방울은 끝까지, 짝지은 방울은 동시에 눌러요. 오동잎·꽃잎·날개씨는 흘려보내세요. 잘못 누르면 콤보가 끊기고 최대 50점을 잃어요. 55초 동안 정확도 60% 이상이면 성공해요.",
    "RHYTHM CLEAR!",
    "잘 들었네.",
    "첫 빗방울부터 천천히 들어 봐.",
    "chime",
  ],
  [
    "90초 안에 시 속 향기를 완성해 보세요!",
    "꽃을 향병에 담고 농도와 계절을 고르세요. 배합한 뒤 연못에 분사해 시 속 풍경을 되살리세요.",
    "PERFECT BLEND!",
    "그래. 바로 그 향이야.",
    "괜찮아. 어떤 꽃이었는지부터 다시 떠올려 봐.",
    "vial",
  ],
  [
    "술잔을 완성하고 스승님께 가져다주세요!",
    "상자를 눌러 같은 재료를 합치세요. 합성은 무제한입니다. 술잔이 완성되면 35초 안에 시 속 장소와 시간을 골라 건네세요.",
    "MISSION CLEAR!",
    "오, 잘했네!",
    "술잔은 준비됐으니, 이번엔 장소만 잘 찾아봐.",
    "bowl",
  ],
  [
    "옷을 고르고, 그네를 타고, 손님을 피해보세요!",
    "코디는 무제한입니다. 30초 안에 금빛 구간에서 스페이스로 그네를 밀고, 손님이 오면 18초 안에 방향키로 문가에 가서 매실을 집고 뒤돌아보세요.",
    "ESCAPE SUCCESS!",
    "글쎄?",
    "그때도 이렇게 정신없었지.",
    "swing",
  ],
];
let trial = null;
function disposeTrial() {
  if (trial) cancelAnimationFrame(trial.frame);
  trial = null;
}
function trialPause(on) {
  if (!trial || trial.paused === on) return;
  const now = performance.now();
  if (on) trial.pauseAt = now;
  else trial.origin += now - trial.pauseAt;
  trial.paused = on;
  trial.onPause?.(on);
}
function interruptTrial() {
  if (!trial || overlay.open || !["count", "play"].includes(trial.phase))
    return;
  trialDialog("잠시 쉬어가기", "준비되면 같은 자리에서 이어가세요.");
}
window.addEventListener("blur", interruptTrial);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) interruptTrial();
});
function trialDialog(title, message, html = false) {
  modal(
    "<h2>" +
      title +
      "</h2>" +
      (html ? message : "<p>" + esc(message) + "</p>") +
      btn("shut", "돌아가기"),
  );
  $("#shut").onclick = closeModal;
}
function trialTime() {
  return Math.max(
    0,
    ((trial.paused ? trial.pauseAt : performance.now()) - trial.origin) / 1000,
  );
}
function trialStage(phase) {
  const clock = $("#trialClock");
  if (clock.parentNode !== trial.root) trial.root.append(clock);
  trial.phase = phase;
  trial.root.dataset.phase = phase;
  trial.origin = performance.now();
  trial.last = -1;
  trial.limit = 0;
  $("#trialClock").hidden = true;
}
function trialTools() {
  return btn("how", "게임 방법", "", "lantern") + btn("clue", "시 다시 보기");
}
function bindTrialTools() {
  const n = trial.n;
  $("#how").onclick = () => trialDialog(titles[n], trialInfo[n][1]);
  $("#clue").onclick = () => trialDialog("시 다시 보기", poemHTML(n), true);
}
function missionScene(c, n) {
  const rewardScenes = [
    "garden",
    "emptyChairHold",
    "emptyBoatHold",
    "cupReceiveHold",
    "plumTurnHold",
  ];
  c.innerHTML =
    '<section class="mission trial" data-n="' +
    n +
    '" style="--scene:url(' +
    art(grounds[n]) +
    ')"><header><div class="trial-heading"><small>' +
    poems[n].sense +
    " · " +
    poems[n].title +
    "</small><h2>" +
    titles[n] +
    '</h2></div><div class="trialNav">' +
    trialTools() +
    '</div></header><div id="work" class="workspace"></div><div id="trialClock" hidden></div><p id="status" class="status" role="status"></p></section>';
  trial = { n, root: c.firstElementChild, frame: 0, practice: false };
  trial.root.style.setProperty(
    "--result-scene",
    "url(" + art(rewardScenes[n]) + ")",
  );
  c.querySelector("header").prepend($("#puzzleHud"));
  c.querySelector(".trialNav").append($("#journal"), $("#settings"));
  bindTrialTools();
  const record = state.records?.[n];
  if (record && state.collected.includes(n)) rewardTrial();
  else if (record) showTrialResult(record);
  else trialTitle();
}
function artStage(body) {
  $("#work").innerHTML =
    '<div class="trialPicture"></div><div class="trialCard">' + body + "</div>";
}
function trialTitle() {
  const n = trial.n;
  trialStage("title");
  trial.retry = null;
  trial.onPause = null;
  trial.practice = false;
  const motifs = [
    item(0),
    ["D", "F", "J", "K"]
      .map((k) => '<b class="keyDrop">' + k + "</b>")
      .join(""),
    item(0) + item(6) + item(15) + item(7),
    item(8) + item(8) + item(11),
    iconImage("robe") + item(14) + iconImage("swing"),
  ];
  artStage(
    '<div class="titleMotif">' +
      motifs[n] +
      "</div><small>MINI GAME 0" +
      (n + 1) +
      " · " +
      poems[n].sense +
      "</small><h2>" +
      titles[n] +
      "</h2><p>" +
      trialInfo[n][0] +
      '</p><div class="rows">' +
      btn("trialStart", "GAME START", "primary", "door") +
      btn(
        "practice",
        n === 1 ? "첫 악구 연습" : "시간제한 없이 연습",
        "",
        "again",
      ) +
      "</div>",
  );
  const begin = (practice) => {
    if (trial.phase !== "title") return;
    trial.practice = practice;
    audioClock();
    trialGuide();
  };
  $("#trialStart").onclick = () => begin(false);
  $("#practice").onclick = () => begin(true);
  say("");
}
const trialInstructions = [
  [
    "두 마당을 비교해요",
    "두 그림에서 달라진 곳 다섯 군데를 찾으세요. 어느 쪽 그림을 눌러도 발견할 수 있어요.",
    "70초 · 막히면 힌트",
  ],
  [
    "방울을 연주해요",
    "방울이 금빛 선에 닿으면 해당 레인의 D·F·J·K를 누르세요. 긴 방울은 끝까지, 겹친 방울은 동시에 누르세요.",
    "55초 · 오동잎·꽃잎·날개씨는 흘려보내기 · 정확도 60%",
  ],
  [
    "시 속의 향을 만들어요",
    "꽃을 향병에 담고 향의 농도와 계절을 고르세요. 배합한 향수를 연못에 뿌려 보세요.",
    "90초 · 꽃은 클릭하거나 끌어 담기",
  ],
  [
    "같은 재료를 합쳐요",
    "상자에서 떨어뜨릴 위치를 누르세요. 같은 재료 둘이 만나면 한 단계 자라요. 목표 술잔을 완성하고 시 속 장소와 시간에 건네세요.",
    "합성은 무제한 · 서빙은 35초",
  ],
  [
    "그네를 타고 문가로 달려요",
    "시 속 옷을 입고 금빛 구간에서 스페이스를 눌러 그네를 밀어요. 손님이 오면 방향키로 이동해 매실을 집고 뒤돌아보세요.",
    "코디는 무제한 · 그네 30초 · 탈출 18초",
  ],
];
function trialGuide() {
  const { n, root, practice } = trial;
  trialStage("guide");
  mountTrial();
  const dialog = document.createElement("dialog");
  dialog.className = "trialGuide";
  dialog.setAttribute("aria-labelledby", "guideTitle");
  const [heading, instructions, rule] = trialInstructions[n];
  dialog.innerHTML =
    "<small>" +
    poems[n].sense +
    ' · 게임 방법</small><h2 id="guideTitle">' +
    heading +
    "</h2><p>" +
    instructions + "</p>" +
    (n === 1 ? '<div class="obstacle-key">'+obstacleKey()+'</div>' : "") +
    "<strong>" +
    (practice ? (n === 1 ? "첫 악구 연습" : "시간제한 없는 연습") : rule) +
    "</strong>" +
    btn("acceptGuide", "알겠습니다!", "primary", "seal");
  root.append(dialog);
  dialog.oncancel = (e) => e.preventDefault();
  dialog.showModal();
  $("#acceptGuide").onclick = () => {
    trial.primeMusic?.();
    dialog.close();
    dialog.remove();
    const work = $("#work");
    work.inert = true;
    trialCount(
      () => {
        work.inert = false;
        if (!practice && state.trialStep?.n === n && (n === 3 || n === 4)) {
          cleanup();
          cleanup = () => {};
          mountTrial();
        }
        activateTrial();
      },
      "",
      true,
    );
  };
}
function trialCount(begin, label = "", overBoard = false) {
  trialStage("count");
  let curtain;
  if (overBoard) {
    curtain = document.createElement("div");
    curtain.className = "boardCount";
    curtain.innerHTML =
      '<strong id="countNumber" aria-live="polite">3</strong>';
    trial.root.append(curtain);
  } else
    artStage(
      "<p>" +
        label +
        '</p><strong id="countNumber" aria-live="polite">3</strong>',
    );
  say("");
  const t = trial;
  function tick() {
    if (trial !== t) return;
    const step = Math.floor(trialTime() / 0.65);
    if (step >= 4) {
      curtain?.remove();
      trialStage("play");
      begin();
      return;
    }
    if (step !== t.last) {
      t.last = step;
      $("#countNumber").textContent = ["3", "2", "1", "GO!"][step];
      tone(step === 3 ? 735 : 390, 0.09);
    }
    t.frame = requestAnimationFrame(tick);
  }
  tick();
}
function mountTrial() {
  const n = trial.n;
  [differences, rhythm, perfume, mergeGame, dressGame][n]($("#work"));
}
function startTrial() {
  mountTrial();
  activateTrial();
}
function activateTrial() {
  const n = trial.n;
  if (n === 0 || n === 2) startWaterClock(n === 0 ? 70 : 90);
  if (n === 1) $("#play").click();
}
function startWaterClock(seconds) {
  cancelAnimationFrame(trial.frame);
  trialStage("play");
  if (trial.practice) {
    say("연습 중 · 시간제한 없음");
    return;
  }
  trial.limit = seconds;
  const t = trial,
    clock = $("#trialClock");
  if (t.n === 0) $("#work .compare").append(clock);
  clock.hidden = false;
  clock.className = "waterClock";
  clock.innerHTML = "<span>남은 시간</span><strong></strong><i></i>";
  function tick() {
    if (trial !== t || t.phase !== "play") return;
    const remaining = Math.max(0, seconds - trialTime()),
      whole = Math.ceil(remaining);
    clock.style.setProperty("--level", (100 * remaining) / seconds + "%");
    clock.style.setProperty(
      "--needle",
      220 * (1 - remaining / seconds) + "deg",
    );
    if (t.last !== whole) {
      clock.querySelector("strong").textContent = whole;
      clock.dataset.level =
        whole <= 5
          ? "final"
          : whole <= 15
            ? "low"
            : whole <= 30
              ? "warm"
              : "full";
      if (whole <= 15 && whole > 0 && (whole <= 5 || whole % 3 === 0))
        tone(whole <= 5 ? 610 : 455, 0.075, undefined, 0.025);
      if (whole === 15 && t.n === 2)
        say("이청조 │ 향이 날아가기 전에 완성해 보자!");
      t.last = whole;
    }
    if (!remaining) {
      failTrial(
        "TIME UP!",
        [
          "조금만 더 살펴볼까?",
          "",
          "향을 완성하기 전에 시간이 지나버렸어요!",
          "술잔을 건넬 시간이 지났어요.",
          "이번 동작의 시간이 지났어요.",
        ][t.n],
      );
      return;
    }
    t.frame = requestAnimationFrame(tick);
  }
  tick();
}
function trialCheckpoint(label, seconds, begin, ready = false) {
  const t = trial;
  t.retry = () => trialCheckpoint(label, seconds, begin, ready);
  const count = () =>
    trialCount(() => {
      begin();
      startWaterClock(seconds);
    }, label);
  if (!ready) {
    count();
    return;
  }
  trialStage("ready");
  artStage(
    '<div class="titleMotif">' +
      item(11) +
      "</div><h2>" +
      label +
      "</h2><p>35초 안에 알맞은 장소와 시간을 찾아 술잔을 건네세요!</p>" +
      btn("serveReady", "준비 완료", "primary", "bowl"),
  );
  $("#serveReady").onclick = count;
  say("목표 술잔 완성!");
}
function failTrial(title, message) {
  if (trial.phase !== "play") return;
  cancelAnimationFrame(trial.frame);
  trialStage("failed");
  const n = trial.n;
  if (trial.n === 1) trial.onPause = null;
  tone(310, 0.35, undefined, 0.08, "triangle", 145);
  if (n === 2 && trial.blend)
    trial.root.style.setProperty(
      "--sample-wash",
      ["#a96880", "#83964b", "#a46b46", "#698699"][trial.blend.season] ||
        "#77657c",
    );
  artStage(
    "<small>" +
      titles[n] +
      "</small><h2>" +
      title +
      "</h2><p>" +
      esc(message) +
      "</p><blockquote>“" +
      (n === 3 && !trial.retry ? "상자 양옆도 써 보자." : trialInfo[n][4]) +
      '”</blockquote><div class="rows">' +
      btn("retry", "다시 도전하기", "primary", "again") +
      btn("toTitle", "준비 화면", "", "return") +
      (n === 0 || n === 2 || n === 1
        ? btn(
            "tip",
            ["힌트 보기", "첫 악구 연습", "현재 조합 확인"][n],
            "",
            "lantern",
          )
        : "") +
      "</div>",
  );
  say("");
  $("#toTitle").onclick = () => {
    cleanup();
    cleanup = () => {};
    trialTitle();
  };
  $("#retry").onclick = () => {
    if (trial.retry) {
      trial.retry();
      return;
    }
    cleanup();
    cleanup = () => {};
    trialCount(startTrial);
  };
  if ($("#tip"))
    $("#tip").onclick = () => {
      if (n === 1) {
        cleanup();
        cleanup = () => {};
        trial.practice = true;
        trialCount(startTrial);
        return;
      }
      trialDialog(
        n === 0 ? "마당의 흔적" : "현재 조합",
        n === 0
          ? "꽃의 수, 잎의 숱, 땅에 떨어진 꽃잎과 가지 끝을 살펴보세요."
          : trial.recipe || "아직 담은 재료가 없어요.",
      );
    };
}
function win(message, stats = {}) {
  if (!trial || trial.phase !== "play") return;
  const remaining = Math.max(0, Math.ceil(trial.limit - trialTime()));
  if (trial.limit && !remaining) {
    failTrial("TIME UP!", "시간이 다 되었어요.");
    return;
  }
  const bonus = remaining * 10,
    base = stats.score ?? trial.base ?? 500,
    score = base + bonus;
  const quality =
    stats.accuracy ?? (trial.limit ? 60 + (40 * remaining) / trial.limit : 75);
  const record = {
    score,
    base,
    bonus,
    remaining,
    grade: quality >= 90 ? "S" : quality >= 75 ? "A" : "B",
    message,
    detail: stats.detail || "",
    practice: trial.practice,
  };
  if (!trial.practice) {
    (state.records ??= {})[trial.n] = record;
    delete state.trialStep;
    save();
  }
  // Keep the last playable frame visible while its action settles.
  const t = trial;
  cancelAnimationFrame(t.frame);
  trialStage("settle");
  $("#work").inert = true;
  if (t.n === 0) $("#work").classList.add("joinGardens");
  function settle() {
    if (trial !== t) return;
    if (trialTime() < (t.n === 0 ? 1.25 : 0.78)) {
      t.frame = requestAnimationFrame(settle);
      return;
    }
    $("#work").inert = false;
    $("#work").classList.remove("joinGardens");
    showTrialResult(record,true);
  }
  settle();
}
function showTrialResult(r, celebrate = false) {
  cancelAnimationFrame(trial.frame);
  trialStage("result");
  const n = trial.n;
  const detail =
    r.detail || (n === 3 ? "중양절의 술잔을 이청조에게 건넸다." : r.message);
  artStage(
    '<strong class="result-rank">' +
      (r.practice
        ? "연습"
        : r.grade +
          " · " +
          { S: "EXCELLENT!", A: "GREAT!", B: "CLEAR!" }[r.grade]) +
      "</strong><h2>" +
      trialInfo[n][2] +
      "</h2><p>" +
      esc(detail) +
      "</p><p>" +
      r.score +
      "점" +
      (r.bonus
        ? " · 기본 " + r.base + " + 남은 " + r.remaining + "초 × 10"
        : "") +
      "</p><blockquote>" +
      (n === 4
        ? esc(state.name) + " “……이거 진짜 안 들킨 것 같아요?”<br>"
        : "") +
      "이청조 “" +
      trialInfo[n][3] +
      "”</blockquote>" +
      btn(
        "finish",
        r.practice ? "타이틀로" : poems[n].sense + " 조각 받기",
        "primary",
        "piece",
      ),
  );
  if (celebrate) playAwardSound("clear");
  say("");
  $("#finish").onclick = () => {
    cleanup();
    cleanup = () => {};
    if (r.practice) {
      trial.retry = null;
      trial.practice = false;
      trialTitle();
      return;
    }
    rewardTrial();
  };
}
function rewardTrial() {
  const n = trial.n;
  trialStage("award");
  const earned = !state.collected.includes(n);
  if (earned) {
    state.collected.push(n);
    save();
    refreshPuzzleHud();
  }
  artStage(
    '<div class="rewardBoard' +
      (earned ? " new-inlay" : "") +
      '">' +
      medalGraphic(
        state.collected,
        !!state.echoPlaced,
        false,
        earned ? n : -1,
      ) +
      "</div><h2>" +
      poems[n].sense +
      " 조각 획득</h2>" +
      btn("storyBack", "이야기 계속", "primary", "brush"),
  );
  if (earned) playAwardSound("inlay");
  say("");
  $("#storyBack").onclick = next;
}
