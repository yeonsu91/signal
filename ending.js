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
    ["endDesk", "친구", "야 너 시험 보러 안가냐? 우리 늦겠어. 잠깐, 너 우냐?ㅋㅋ 공부를 아무리 안해도 우는 건 에바지"],
  ]],
  ["10-B", "exam", [["endExam"], ["endPaper"], ["endPen"]]],
  ["10-C", "exam", [["endHall"], ["endHallHold", "화면", "詩:그널"]]],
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
  sheet.innerHTML = '<div class="exam-print-window"><div class="exam-print"><h2>중국고전시가2 기말고사</h2>' +
    finalQuestions.map(([question, choices], i) =>
      '<section><h3>' + (i+1) + '. ' + esc(poems[i].title) + '</h3><p lang="zh-Hant">' +
      esc(poems[i].zh) + '</p><h4>' + esc(question) + '</h4><ol>' +
      choices.map((choice, j) => '<li>' + numbers[j] + ' ' + esc(choice) + '</li>').join("") +
      '</ol></section>').join("") + '</div></div><output aria-live="polite"></output>';
  container.append(sheet);
  const print = sheet.querySelector(".exam-print"), items = print.querySelectorAll("section");
  const answer = sheet.querySelector("output");
  let last = -1, frame;
  function follow() {
    const time = film.currentTime || 0;
    const reading = shot === "endPaper";
    const i = reading ? Math.min(4, Math.floor(time / 1.4)) : shot === "endPen" ? 4 : 0;
    if (shot === "endExam") sheet.hidden = time < 40 / 24;
    if (i !== last) {
      print.style.transitionDuration = last < 0 || Math.abs(i - last) > 1 ? "0s" : "";
      last = i;
      print.style.transform = 'translateY(-' + (i ? items[i].offsetTop : 0) + 'px)';
      const [,options,j] = finalQuestions[i];
      answer.textContent = numbers[j] + ' ' + options[j];
    }
    answer.hidden = !reading || time >= 7 || time % 1.4 < .13;
    frame = requestAnimationFrame(follow);
  }
  follow();
  return () => cancelAnimationFrame(frame);
}
