"use strict";

const actionArt = {
  autoRead: "auto", journal: "book", settings: "menu", new: "door", resume: "bookmark",
  cancel: "close", close: "book", back: "return", mute: "bell", movieMode: "film",
  skipAct: "skip", home: "door", next: "next", other: "fan", again: "again",
  enrol: "seal", clue: "book", shut: "return", hint: "lantern", play: "chime",
  mix: "mortar", spray: "vial", release: "drop", give: "bowl", dressed: "robe",
  finish: "brush",
};
function glyphStyle(key) {
  return 'style="--glyph:url(art/ui/' + key + '.png)"';
}
function btn(id, label, style = "", graphic = actionArt[id]) {
  return '<button type="button" id="' + id + '" class="illustrated ' + style +
    '" ' + glyphStyle(graphic) + '>' + label + '</button>';
}
function iconImage(key) {
  return '<img class="choice-icon" src="art/ui/' + key + '.png" alt="">';
}

// The quest is a stage layer. Advancing a line never remounts the opening medallion.
function showQuest(e) {
  const layer = $("#questLayer");
  const intro = e?.type === "returnQuest" || (e?.id === "P02" && e.i === returnQuest.reaction);
  const previous = (e?.shot === "endGarden" || e?.shot === "suDusk" || e?.shot === "qSite0" || e?.shot==="xinPartAct"||e?.shot==="luPartAct") && e.who === "나" ? events[state.pos - 1] : null;
  const reaction = previous && previous.shot === e.shot && previous?.words === "귀환 실패";
  const notice = e?.who === "시스템" && e.type === "line";
  if (!intro && !notice && !reaction) {
    layer.hidden = true;
    layer.replaceChildren();
    delete layer.dataset.key;
    return;
  }
  const words = reaction ? previous.words : e.words;
  const prize = !intro && words.includes("획득");
  const score = e.id === "10-B";
  const task = ["02-A", "04-A"].includes(e.id) || /연주하세요|가져다주세요/.test(words);
  const key = intro ? "P02-return" : e.id + "-" + (reaction ? previous.i : e.i);
  if (key !== layer.dataset.key) {
    layer.dataset.key = key;
    const withMedal = intro || (!score && !task);
    const stamp = score ? "seal" : /연주/.test(words) ? "chime" : "bowl";
    const title = intro ? "귀환의 문" : score ? "기말고사 성적" : prize ? "감각 조각 획득" :
      task ? "새로운 과제" : words === "현실로 돌아가기" ? "귀환의 문" : words;
    const tag = intro ? "새 퀘스트" : prize ? "수집 보상" : score ? "시험 결과" : task ? "퀘스트" : "귀환의 문";
    const artHTML = withMedal
      ? '<div class="quest-medal">' + medalGraphic(intro ? [] : state.collected,
          !!state.echoPlaced, prize ? e.n : -1) + '</div>'
      : '<img class="quest-mark" alt="" src="art/ui/' + stamp + '.png">';
    const heading = '<div class="quest-tag">' + tag + '</div><h2>' + esc(title) + '</h2>';
    const objective = score ? words.split(":")[1].trim() :
      (title === words || words === "현실로 돌아가기" ? "" : words);
    layer.innerHTML = intro
      ? '<section class="quest-face return-quest">' + artHTML +
        '<div class="quest-copy">' + heading + '<p class="quest-objective">' +
        esc(returnQuest.objective) + '</p><div class="quest-footer"><div class="quest-progress">' +
        esc(returnQuest.progress) + '</div><span class="quest-action"></span></div></div></section>'
      : '<section class="quest-face">' + heading + artHTML +
        '<p class="quest-objective">' + esc(objective) + '</p><div class="quest-progress"></div></section>';
    layer.hidden = false;
    const finalAttempt = !reaction && e.shot && words === "귀환 실패";
    const alreadyHeard = finalAttempt && state.lastReturnNotice === e.i;
    if (e.shot && withMedal) layer.querySelector(".quest-progress").textContent = state.collected.length + " / 5";
    if (finalAttempt && !alreadyHeard) {
      state.lastReturnNotice = e.i;
      save();
    }
    if (!reaction && !alreadyHeard && sound && ac && !(intro && e.i !== returnQuest.first)) {
      const notes = words === "귀환 실패" ? [392, 293.66] : [523.25, 659.25, 783.99];
      notes.forEach((f, i) => tone(f, 0.32 + i * 0.08, ac.currentTime + i * 0.085, 0.032, "sine"));
    }
  }
  if (intro) {
    const action = layer.querySelector(".quest-action");
    action.replaceChildren();
    if (e.type === "returnQuest") {
      action.innerHTML = btn("next", "확인", "quest-confirm");
      action.firstElementChild.onclick = next;
    }
  }
}
