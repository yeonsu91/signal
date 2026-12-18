"use strict";

// One event per input or uninterrupted shot. Both failed attempts are saved separately.
const finalChapters = [
  ["09-A", "garden", [
    ["endListening", "제자", "저 이제 돌아가 볼게요. 오늘 가르쳐 주셔서 감사해요, 스승님."],
    ["endGreeting", "이청조", "그래, 나도 너 덕분에 즐거웠어."],
    ["endGarden", "시스템", "현실로 돌아가기"], ["endGarden", "시스템", "귀환 실패"],
    ["endGarden", "나", "……어?"],
    ["endGarden", "시스템", "현실로 돌아가기"], ["endGarden", "시스템", "귀환 실패"],
    ["endGarden", "나", "아니, 다 모았잖아?!"],
    ["endTeach", "이청조", "아주 중요한 거 한 가지를 빠뜨렸나 보구나."],
    ["endAnswerListen", "제자", "하지만 저는 오감 퍼즐을 다 모았는걸요..?"],
    ["endClose", "이청조", "눈을 감아보렴. 아마 네 앞에는 어둠이 아닌, 다른 무언가가 펼쳐질 게다"],
  ]],
  ["09-D", "garden", [["endRecall"]]],
  ["10-A", "desk", [
    ["endLibrary"],
    ["endDesk", "친구", "야 너 시험 보러 안가냐? 우리 늦겠어."],
    ["endDesk", "친구", "잠깐, 너 우냐?ㅋㅋ 공부를 아무리 안해도 우는 건 에바지"],
  ]],
  ["10-B", "exam", [["endExam"], ["endPaper"], ["endPaperHold", "나", "답이 다 보이잖아...?"], ["endPen"]]],
  ["10-C", "exam", [
    ["endHallEnter"],
    ["endHallEnterHold", "나", "시험 엄청 빨리 보고 나왔네. 내가 무슨 꿈을 꾼거지..."],
    ["endHall"], ["endHallHold", "화면", "詩:그널"],
  ]],
];
const finalQuestions = [
  ["비바람이 지난 뒤 해당화는 어떻게 달라졌는가?", ["꽃과 잎 모두 그대로다", "꽃이 늘고 잎이 줄었다", "푸른 잎은 무성해지고 붉은 꽃은 줄었다", "꽃과 잎 모두 시들었다"], 2],
  ["황혼에 ‘똑, 똑’ 들리는 것은 무엇인가?", ["창호가 흔들리는 소리", "오동잎에 가랑비가 떨어지는 소리", "기러기가 우는 소리", "술잔을 내려놓는 소리"], 1],
  ["‘一種相思，兩處閒愁’에서 한 가지 그리움은 무엇으로 이어지는가?", ["두 곳의 시름", "다가올 만남의 기쁨", "한 사람만의 후회", "고향 풍경에 대한 기억"], 0],
  ["화자는 어디에서, 언제 술잔을 드는가?", ["서쪽 정자에서 한낮에", "동쪽 울타리에서 새벽에", "서쪽 정자에서 한밤중에", "동쪽 울타리에서 황혼 뒤에"], 3],
  ["화자는 문에 기대어 돌아본 뒤 무엇을 하는가?", ["그네 줄을 다시 잡는다", "떨어진 비녀를 줍는다", "푸른 매실의 향을 맡는다", "손님에게 먼저 인사한다"], 2],
];
function buildFinalExam(container, shot) {
  const numbers = "①②③④";
  const sheet = document.createElement("article");
  sheet.className = "final-exam";
  sheet.setAttribute("aria-label", "중국고전시가2 기말고사");
  const ring = '<span class="exam-target" aria-hidden="true"></span><svg class="exam-ring" aria-hidden="true" viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" pathLength="1"/></svg>';
  const sections = finalQuestions.map(([question, choices, correct], i) =>
    '<section><h3>' + (i + 1) + '. ' + esc(isXin()?poems[i].title.split("(")[0]+"〉":isQin() ? "〈"+qinData.exam[i][0]+"〉" : isSu() ? "〈"+suExam[i][0]+"〉" : poems[i].title) + '</h3><p lang="zh-Hant">' +
    esc(isXin()?poems[i].zh.split("\n").slice([4,6,4,1,2][i],[8,10,6,4,4][i]).join("\n"):isQin() ? qinData.exam[i][1].split("\n").slice(i===2?6:0,i===2?10:4).join("\n") : isSu() ? suExam[i][1] : poems[i].zh) + '</p><h4>' + esc(question) + '</h4><ol>' +
    choices.map((choice, j) => '<li><span class="exam-number"><span>' + numbers[j] +
      '</span>' + (j === correct ? ring : '') + '</span><span class="exam-choice">' + (j === correct ? '<span class="exam-laser">' + esc(choice) + '</span>' : esc(choice)) + '</span></li>').join("") +
    '</ol></section>');
  sheet.innerHTML = '<div class="exam-print"><h2>중국고전시가2 기말고사</h2><div class="exam-columns"><div>' +
    sections.slice(0, 2).join("") + '</div><div>' + sections.slice(2, 4).join("") +
    '</div></div>' + sections[4] + '</div><output aria-live="polite" class="exam-announcement"></output>';
  container.prepend(sheet);
  const print = sheet.querySelector(".exam-print"), rings = sheet.querySelectorAll(".exam-ring");
  const targets = sheet.querySelectorAll(".exam-target");
  const lasers = sheet.querySelectorAll(".exam-laser");
  const announcement = sheet.querySelector("output");
  const clamp = t => Math.max(0, Math.min(1, t));
  const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
  let request, active = -1, lastTime = -1, lastWidth = -1;
  function follow() {
    request = requestAnimationFrame(follow);
    const t = film.currentTime || 0, width = sheet.clientWidth;
    if (t === lastTime && width === lastWidth) return;
    lastTime = t;
    lastWidth = width;
    // Project the printed sheet onto the four tracked corners in the 600 × 450 shot reference.
    const tilt = shot === "endExam" ? ease((Math.floor(t * 24) - 50) / 53) : 1;
    const lerp = (a, b) => a + (b - a) * tilt;
    const top = lerp(411, 174), bottom = lerp(650, 423);
    const left = lerp(185, 177), foot = lerp(41, 106);
    const nearWidth = lerp(505, 356), farWidth = lerp(216, 224);
    const ratio = farWidth / nearWidth, scale = width / 600;
    print.style.transform = 'matrix3d(' + [
      scale * farWidth / 650, 0, 0, 0,
      scale * (foot * ratio - left) / 850, scale * (bottom * ratio - top) / 850, 0, (ratio - 1) / 850,
      0, 0, 1, 0, left * scale, top * scale, 0, 1,
    ].join(",") + ')';
    sheet.style.visibility = shot === "endExam" && t < 8 / 24 ? "hidden" : "visible";
    sheet.style.opacity = shot === "endPen" ? 1 - ease((t * 24 - 56) / 24) : 1;
    // Keep completed sweeps on the sheet through the reaction and pen lift.
    const answerTime = shot === "endExam" ? 0 : shot === "endPaper" ? t : 15;
    lasers.forEach((laser, index) => {
      const progress = ease((answerTime - index * 3 - 1.1) / .86);
      laser.style.setProperty("--sweep", (progress * 100).toFixed(2) + "%");
    });
    if (shot !== "endPaper") return;
    const i = Math.min(4, Math.floor(t / 3)), beat = t - i * 3;
    if (i !== active) {
      if (active >= 0) {
        rings[active].style.opacity = 0;
        targets[active].style.opacity = 0;
      }
      active = i;
      announcement.textContent = (i + 1) + '번 문항, ' + numbers[finalQuestions[i][2]];
    }
    const lock = ease(beat / .44);
    targets[i].style.opacity = .8 * lock * (1 - ease((beat - .44) / .35));
    targets[i].style.transform = 'translate(-50%,-50%) scale(' + (1.23 - .23 * lock) + ')';
    rings[i].style.opacity = clamp((beat - .3) / .15) * clamp((2.94 - beat) / .28);
    rings[i].style.strokeDashoffset = 1 - ease((beat - .3) / .78);
  }
  follow();
  return () => cancelAnimationFrame(request);
}
