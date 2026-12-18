"use strict";
const trialInfo = [
  [
    "70초 안에 달라진 곳 다섯 군데를 찾아보세요!",
    {
      steps: [
        "두 그림 중 한쪽에서 다른 곳을 누르세요. [힌트 보기]를 누르면 이청조가 단서를 줍니다. 같은 곳의 위치를 보려면 [추가 힌트 보기]를 누르세요.",
      ],
    },
    "ALL FOUND!",
    "거봐. 그대로는 아니지?",
    "꽃만 보지 말고, 바람이 지나간 자리도 봐.",
    "flower",
  ],
  [
    "빗소리를 따라 연주해 보세요!",
    {
      steps: [
        "방울이 금색 선에 닿으면 해당 레인의 키를 누르세요. 왼쪽부터 D, F, J, K입니다. 터치할 때는 레인 아래 버튼을 누르세요.",
        "긴 방울은 꼬리가 선에 닿을 때까지 누르세요.",
        "연습 모드에서는 나란히 오는 두 방울을 함께 누르고, 오동잎은 흘려보내세요.",
      ],
      mainRule: Math.round(rainPlaySeconds) + "초 연주에서 정확도 " + rainClearPercent + "% 이상이면 클리어.",
    },
    "RHYTHM CLEAR!",
    "잘 들었네.",
    "첫 빗방울부터 천천히 들어 봐.",
    "chime",
  ],
  [
    poems[2].zh.split("\n")[0] + "<br>" + poems[2].ko.split("\n")[0],
    {
      steps: [
        "빛나는 작업대에서 향을 만든 뒤 돗자리를 펼치고 계절을 맞추세요. 세 단계를 마치면 [향 완성]을 누르세요.",
      ],
    },
    "PERFECT BLEND!",
    "그래. 바로 그 향이야.",
    "괜찮아. 어떤 꽃이었는지부터 다시 떠올려 봐.",
    "vial",
  ],
  [
    "술잔을 완성하고 스승님께 가져다주세요!",
    {
      steps: [
        "합성판에서 재료를 떨어뜨릴 곳을 누르세요. 키보드는 ← → 키로 이동하고 스페이스 키로 떨어뜨립니다.",
        "같은 종류, 같은 단계의 재료 2개를 합치세요. 4단계 무늬 금잔을 만들면 서빙을 시작할 수 있습니다.",
      ],
    },
    "MISSION CLEAR!",
    "오, 잘했네!",
    "술잔은 준비됐으니, 이번엔 장소만 잘 찾아봐.",
    "bowl",
  ],
  [
    "그네에서 막 내려온 이청조의 옷차림을 완성하세요.",
    {
      steps: [
        "오른쪽에서 부위를 고르고 화살표로 옷을 넘겨 보세요.",
        "아이템을 캐릭터에게 끌어 놓으세요. 상품 선택 → 캐릭터 한 번 누르기로도 입힐 수 있습니다.",
        "시간제한은 없습니다. 옷을 다 입혔으면 [코디 완성]을 누르세요.",
      ],
    },
    "코디 완성",
    "",
    "",
    "robe",
  ],
];
const trialResultText = {
  2: "향 배합 성공",
  3: "중양절의 술잔을 이청조에게 건넸다.",
};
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
window.addEventListener("blur", () => {
  if (trial?.n !== 2) return interruptTrial();
  setTimeout(() => { if (!document.hasFocus()) interruptTrial(); }, 0);
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) interruptTrial();
});
function trialDialog(title, message, html = false) {
  modal(
    "<h2>" +
      title +
      "</h2>" +
      (html ? message : "<p>" + esc(message).replaceAll("\n", "<br>") + "</p>") +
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
  $("#how").onclick = () => {
    const { steps, mainRule } = trialInfo[n][1];
    const rules = mainRule && !trial.practice ? [...steps, mainRule] : steps;
    const lesson = trial.practice && n === 1 && $("#lessonHint");
    const message = lesson
      ? lesson.textContent || rainLessons[0].hint
      : rules.join("\n");
    trialDialog(titles[n], message);
  };
  $("#clue").onclick = () => trialDialog("시 다시 보기", poemHTML(n), true);
}
let preparedTrialScene = null;
const resultSceneKeys = ["garden", "emptyChairHold", "emptyBoatHold", "cupReceiveHold", "swing"];
function prepareTrialScene(n) {
  if (!grounds[n]) return null;
  if (preparedTrialScene?.n === n) return preparedTrialScene;
  const key = isXin()?xinGrounds[n]:isLu()?luGrounds[n]:isQin() ? qinGrounds[n] : isSu() ? suGrounds[n] : n === 1 ? "rain-eaves" : n === 3 ? "chrysanthemum-table" : grounds[n];
  const entrance = prepareSceneImage(art(key));
  const result = key === resultSceneKeys[n] ? entrance : prepareSceneImage(art(resultSceneKeys[n]));
  preparedTrialScene = { n, entrance, result };
  return preparedTrialScene;
}
function missionScene(c, n) {
  const scenery = prepareTrialScene(n);
  c.innerHTML =
    '<section class="mission trial" data-n="' +
    n +
    '" style="--scene:url(' +
    scenery.entrance.url +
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
    "url(" + scenery.result.url + ")",
  );
  c.querySelector("header").prepend($("#puzzleHud"));
  c.querySelector(".trialNav").append($("#journal"), $("#settings"));
  bindTrialTools();
  if (n === 4) { startStoryWardrobe(); return; }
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
    isXin()?'<img class="item" src="art/xinRiverside.png" alt="">':isLu()?'<img class="item" src="art/luRiver.png" alt="">':isSu()?suIcon("Duck"):item(0),
    ["D", "F", "J", "K"]
      .map((k) => '<b class="keyDrop">' + k + "</b>")
      .join(""),
    (isXin()||isLu())?'<img class="item" src="scent/desk/flower-5.png" alt="">':isSu()?suIcon("Blossom"):item(0) + item(6) + item(15) + item(7),
    isXin()?tasteImage("xin3"):isLu()?tasteImage("lu3"):isSu()?tasteImage("suLychee3"):tasteImage("celadon") + tasteImage("celadon") + tasteImage("gold"),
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
    "두 그림에서 다른 곳 5개를 누르세요. 어느 쪽 그림을 눌러도 됩니다.",
    "제한 시간 70초",
  ],
  [
    "방울을 연주해요",
    [
      "방울이 금색 선에 닿으면 그 아래에 표시된 키를 누르세요. 터치할 때는 레인 아래 버튼을 누르세요.",
      "긴 방울은 꼬리가 금색 선에 닿을 때까지 누르세요.",
    ].join("\n"),
    Math.round(rainPlaySeconds) + "초 연주 · 정확도 " + rainClearPercent + "% 이상",
  ],
  [
    "시 속의 향을 만들어요",
    "먼저 왼쪽 조향 작업대를 눌러 주세요. 향을 만든 뒤 돗자리를 펼치고 계절을 맞추면 향을 완성할 수 있어요.",
    "꽃은 지고, 계절은 변했지만 그날의 감각은 아직 기억 속에 남아 있습니다.",
  ],
  [
    "같은 재료를 합쳐요",
    [
      "재료를 떨어뜨릴 곳을 누르세요. 종류와 단계가 같은 재료 2개가 닿으면 합쳐집니다.",
      "술잔을 합쳐 4단계 무늬 금잔을 만드세요.",
    ].join("\n"),
    "",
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
  const firstLesson = practice && n === 1;
  dialog.innerHTML =
    "<small>" +
    poems[n].sense +
    ' · 게임 방법</small><h2 id="guideTitle">' +
    (firstLesson ? rainLessons[0].name : heading) +
    "</h2><p>" +
    (firstLesson ? rainLessons[0].hint : instructions) + "</p>" +
    (n === 1 && !practice ? '<div class="obstacle-key">'+obstacleKey()+'</div>' : "") +
    "<strong>" +
    (practice ? (n === 1 ? "첫 악구 연습" : "시간제한 없는 연습") : rule) +
    "</strong>" +
    btn("acceptGuide", "알겠습니다!", "primary", "seal");
  root.append(dialog);
  dialog.oncancel = (e) => e.preventDefault();
  dialog.showModal();
  $("#acceptGuide").onclick = () => {
    dialog.close();
    dialog.remove();
    countMountedTrial(() => {
      if (!practice && state.trialStep?.n === n && n === 3) {
        cleanup();
        cleanup = () => {};
        mountTrial();
      }
      activateTrial();
    });
  };
}
function countMountedTrial(begin = activateTrial) {
  trial.primeMusic?.();
  const work = $("#work");
  work.inert = true;
  trialCount(() => {
    work.inert = false;
    begin();
  }, "", true);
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
  const downbeat = t.n === 1 && !t.practice;
  const countLabels = downbeat ? ["4", "3", "2", "1"] : ["3", "2", "1", "GO!"];
  function tick() {
    if (trial !== t) return;
    const step = Math.floor(trialTime() / (downbeat ? rainCountBeat : 0.65));
    if (step >= 4) {
      curtain?.remove();
      trialStage("play");
      begin();
      return;
    }
    if (step !== t.last) {
      t.last = step;
      $("#countNumber").textContent = countLabels[step];
      tone(step === 3 ? 735 : 390, 0.09, undefined, downbeat ? 0.035 : 0.06);
    }
    t.frame = requestAnimationFrame(tick);
  }
  tick();
}
function mountTrial() {
  const n = trial.n;
  [differences, rhythm, perfume, mergeGame][n]($("#work"));
}
function startTrial() {
  mountTrial();
  activateTrial();
}
function activateTrial() {
  const n = trial.n;
  if (n === 0) startWaterClock(70);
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
  if (t.n === 0) t.root.querySelector(".trialNav").before(clock);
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
        say(isXin()?"신기질 │ 향이 더 옅어지기 전에 서두르게.":isLu()?"육유 │ 매화 향이 날아가기 전에 서두르게.":isQin()?"진관 │ 꽃향기가 흐려지고 있어.":isSu()?"소식 │ 아직 향이 남아 있네. 서둘러 보게.":"이청조 │ 향이 날아가기 전에 완성해 보자!");
      t.last = whole;
    }
    if (!remaining) {
      failTrial(
        "TIME UP!",
        [
          "조금만 더 살펴볼까?",
          "",
          "향을 완성하기 전에 시간이 지나버렸어요!",
          isXin()?"포구에 밤이 찾아왔어요.":isLu()?"채소국이 식었어요.":isSu()?"여지를 건넬 시간이 지났어요.":"술잔을 건넬 시간이 지났어요.",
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
  const serveAction = isXin()?"물고기와 술을 각각 어디서 구했는지 고른 뒤 [한 상 차리기]를 누르세요.":isLu()?"조리법과 양념을 고른 뒤 [채소국 건네기]를 누르세요.":isQin()?"진관이 고른 꽃과 술맛을 고른 뒤 [술잔을 건네기]를 누르세요.":isSu()?"장소와 시간을 고른 뒤 [여지 건네기]를 누르세요.":"장소와 시간을 고른 뒤 [술잔을 건네기]를 누르세요.";
  const instructions = t.practice
    ? serveAction
    : "[준비 완료]를 누르면 카운트다운 후 35초가 시작됩니다. " + serveAction;
  artStage(
    '<div class="titleMotif">' +
      tasteImage(tasteFamilies[0][3], cupNames[3]) +
      "</div><h2>" +
      label +
      "</h2><p>" + instructions + "</p>" +
      btn("serveReady", "준비 완료", "primary", "bowl"),
  );
  $("#serveReady").onclick = count;
  say("");
}
function failTrial(title, message) {
  if (trial.phase !== "play") return;
  cancelAnimationFrame(trial.frame);
  trialStage("failed");
  const n = trial.n;
  if (n === 1) {
    trial.onPause = null;
    tone(310, 0.15, undefined, 0.02, "sine", 205);
  } else tone(310, 0.35, undefined, 0.08, "triangle", 145);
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
    if (n === 1) {
      mountTrial();
      countMountedTrial();
    } else trialCount(startTrial);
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
        n === 0 ? (isXin()?"북고루의 풍경":isLu()?"북쪽 산수":isSu()?"서호의 풍경":"마당의 흔적") : "현재 조합",
        n === 0
          ? "다시 도전할 때 [힌트 보기]를 눌러 스승의 말을 들어 보세요. [추가 힌트 보기]를 누르면 그곳에 동그라미가 나타납니다."
          : trial.recipe || "아직 담은 재료가 없어요.",
      );
    };
}
function win(message, stats = {}) {
  if (!trial || trial.phase !== "play") return;
  const remaining = Math.max(0, Math.ceil(trial.limit - (stats.completedAt ?? trialTime())));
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
  const settleSeconds = t.n === 0 || t.n === 3 ? 1.5 : 0.78;
  function settle() {
    if (trial !== t) return;
    if (trialTime() < settleSeconds) {
      t.frame = requestAnimationFrame(settle);
      return;
    }
    $("#work").inert = false;
    showTrialResult(record,true);
  }
  settle();
}
function showTrialResult(r, celebrate = false) {
  const t = trial;
  const image = prepareTrialScene(t.n).result;
  if (!image.ready && t.phase === "settle") {
    image.onReady = () => {
      if (trial === t && t.phase === "settle") showTrialResult(r, celebrate);
    };
    return;
  }
  cancelAnimationFrame(trial.frame);
  trialStage("result");
  const n = trial.n;
  const detail = r.detail || trialResultText[n] || r.message;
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
      "</p>" + (n === 3 ? "" : "<p>" +
      r.score +
      "점" +
      (r.bonus
        ? " · 기본 " + r.base + " + 남은 " + r.remaining + "초 × 10"
        : "") +
      "</p>") + "<blockquote>" +
      esc(document.body.dataset.teacher || "이청조") + " “" +
      trialInfo[n][3] +
      "”</blockquote>" +
      btn(
        "finish",
        r.practice ? (n === 1 ? "본 연주 시작" : "타이틀로") : poems[n].sense + " 조각 받기",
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
      if (n === 1) {
        mountTrial();
        countMountedTrial();
        return;
      }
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
        earned ? n : -1,
      ) +
      "</div><h2>" +
      poems[n].sense +
      " 조각 획득</h2>" +
      btn("storyBack", "이야기 계속", "primary", "brush"),
  );
  if (earned) playAwardSound("inlay");
  say("");
  $("#storyBack").onclick = n === 4 ? advance : next;
}
