"use strict";
// A cue stays active until a new action begins. Holds return from a memory
// to the exact pose preceding it, without playing the entrance a second time.
const shotList = {
  P01: [
    [0, "library"],
    [4, "nightSleep"],
    [5, "nightSleepHold"],
  ],
  P02: [
    [0, "tea"],
    [1, "hostSleeve"],
    [6, "hostStreet"],
  ],
  "P02-S": [[0, "mentorLake"]],
  P03: [
    [0, "study"],
    [9, "studyB"],
    [13, "studyC"],
  ],
  "01-A": [
    [0, "garden"],
    [5, "flowerChild"],
  ],
  "01-C": [[0, "leafDetail"]],
  "02-C": [[0, "emptyChair"]],
  "02-A": [
    [0, "rain"],
    [5, "bookTouch"],
    [10, "chairReach"],
  ],
  "03-A": [
    [0, "lotus"],
    [6, "boatPoint"],
  ],
  "03-C": [
    [0, "emptyBoat"],
    [6, "scentOffer"],
    [9, "scentAccept"],
  ],
  "04-A": [[0, "wine"]],
  "04-C": [
    [0, "cupReceive"],
    [3, "cupRest"],
  ],
  "04-D": [[0, "afterWine"]],
  "05-A": [[0, "swing"]],
  "05-C": [
    [0, "ciDay"],
    [1, "ciReturn"],
    [2, "ciListen"],
    [3, "ciReply"],
    [4, "ciRain"],
  ],
  "09-A": [
    [0, "eaves"],
    [5, "porchWave"],
    [12, "porchSeat"],
  ],
  "09-B": [[0, "porchSeat"]],
  "09-C": [
    [0, "porchSeatHold"],
    [5, "porchSmile"],
    [9, "porchRain"],
    [12, "memoryReel"],
    [13, "porchRainHold"],
  ],
  "09-D": [
    [0, "porchRainHold"],
    [2, "porchRise"],
    [6, "porchFarewell"],
    [7, "porchFarewellHold"],
  ],
  "10-A": [
    [0, "desk"],
    [4, "marginPen"],
  ],
  "10-B": [
    [0, "marginPen"],
    [2, "exam"],
    [3, "friendArrives"],
    [5, "friendLeaves"],
  ],
  "10-C": [
    [0, "windowLook"],
    [1, "windowDrop"],
    [2, "windowDropHold"],
  ],
};
const chapterHolds = [
  "flowerChild",
  "chairReach",
  "boatPoint",
  "wine",
  "swing",
];
const flashbacks = [
  "flowerChild",
  "chairReach",
  "scentAccept",
  "cupRest",
  "plumTurn",
];
function actionOf(e) {
  if (e.suArt) return e.suArt;
  if (e.shot) return e.shot;
  if (e.type === "end") return "windowDropHold";
  if (e.type === "chapter") return e.bg + "Start";
  if (e.type === "branch") return flashbacks[state.memory];
  const cues = shotList[e.id];
  if (cues) return cues.filter(([i]) => i <= (e.i || 0)).at(-1)[1];
  if (e.id === "03-D") return "scentAccept";
  return chapterHolds[e.n] || e.bg;
}
function visualPause(e) {
  if (e.type !== "visual" || e.words === "필기") return 0;
  if (e.words === "조용한 시간") return 3900;
  if (e.words === "기억의 장면들") return 5600;
  if (e.id === "10-C") return [1650, 1700, 2200][e.i];
  return 2350;
}

let dissolveVersion = 0;
function dissolveFromPrevious(nextBg) {
  const canvas = $("#dissolve");
  const version = ++dissolveVersion;
  canvas.getAnimations().forEach((a) => a.cancel());
  canvas.hidden = true;
  if (
    onCover ||
    nextBg.startsWith("end") ||
    nextBg === "xinDropActHold" || nextBg === "luCaneActHold" || nextBg === "qEnvelopeHold" ||
    (nextBg.startsWith("ci") && nextBg !== "ciReturn") ||
    film.hidden ||
    film.readyState < 2 ||
    !film.videoWidth ||
    stillMode ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  const stage = $("#stage").getBoundingClientRect();
  const camera = $("#camera").getBoundingClientRect();
  canvas.width = Math.min(1440, Math.round(stage.width));
  canvas.height = Math.round((stage.height * canvas.width) / stage.width);
  const fit = getComputedStyle(film).objectFit === "contain" ? Math.min : Math.max;
  const ratio = fit(
    camera.width / film.videoWidth,
    camera.height / film.videoHeight,
  );
  const width = film.videoWidth * ratio,
    height = film.videoHeight * ratio;
  const scale = canvas.width / stage.width;
  const x = (camera.left - stage.left + (camera.width - width) / 2) * scale;
  const y = (camera.top - stage.top + (camera.height - height) / 2) * scale;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if ($("#stage").hasAttribute("data-q-film")) ctx.filter = qinStillGrade(activeBg);
  ctx.drawImage(film, x, y, width * scale, height * scale);
  ctx.filter = "none";
  canvas.hidden = false;
  canvas
    .animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: nextBg === "ciReturn" ? 400 : 350,
      fill: "forwards",
    })
    .finished.then(() => {
      if (dissolveVersion === version) canvas.hidden = true;
    })
    .catch(() => {});
}
function frameScene(e) {
  let zoom = 1,
    x = 50,
    y = 50;
  const notes = $("#studyNotes");
  notes.hidden = e.id !== "P03" || e.i < 4 || e.i > 7;
  if (e.suArt) {
    notes.hidden=true; $("#camera").style.setProperty("--zoom",1);
    $("#camera").style.transformOrigin="center"; soundscape(e); return;
  }
  if (!notes.hidden) notes.dataset.pose = e.i === 6 ? "read" : e.i === 7 ? "lower" : "ready";
  if (e.id === "P03" && (e.i === 7 || e.i === 8)) {
    zoom = 1.12;
    x = 41;
    y = 26;
  } else if (e.id === "P03" && e.i >= 11 && e.i <= 12) {
    zoom = 1.38;
    x = 42;
    y = 100;
  } else if (e.id === "01-A" && e.i >= 8) {
    zoom = 1.17;
    x = 23;
    y = 22;
  } else if (e.id === "02-A" && e.i >= 10) {
    zoom = 1.1;
    x = 76;
    y = 57;
  } else if (e.id === "09-C" && e.i >= 2 && e.i < 7) {
    zoom = 1.065;
    x = 43;
    y = 37;
  } else if (e.id === "10-A" && e.i === 2) {
    zoom = 1.12;
    x = 44;
    y = 70;
  }
  if (e.id === "09-C" && e.i >= 9 && e.i <= 11) {
    zoom = e.i < 11 ? 1.12 : 1.52;
    x = 100;
    y = 43;
  }
  if (e.id === "10-A" && e.i === 3) {
    zoom = 1.13;
    x = 78;
    y = 24;
  }
  const camera = $("#camera");
  camera.style.setProperty("--zoom", zoom);
  camera.style.transformOrigin = x + "% " + y + "%";
  soundscape(e);
}

const clothRegions = {
  study: [40, 64],
  studyB: [41, 64],
  rain: [31, 65],
  bookTouch: [32, 65],
  chairReach: [32, 65],
  lotus: [27, 67],
  boatPoint: [27, 65],
  scentAccept: [28, 67],
  springLaugh: [39, 58],
  eaves: [42, 74],
  porchWave: [44, 73],
  porchSeat: [46, 72],
  porchSmile: [45, 73],
  porchRain: [43, 73],
};
function holdDetail(key) {
  if (stillMode || matchMedia("(prefers-reduced-motion: reduce)").matches)
    return;
  const shot = key.replace(/Hold$/, ""),
    region = clothRegions[shot];
  if (!region) return;
  const patch = $("#idleDetail");
  patch.style.backgroundImage = 'url("' + art(shot + "Hold") + '")';
  patch.style.setProperty("--cloth-x", region[0] + "%");
  patch.style.setProperty("--cloth-y", region[1] + "%");
  patch.hidden = false;
}

const actionSounds = {
  nightSleep: [
    [1.65, "paper"],
    [2.8, "cloth"],
  ],
  hostStreet: [[0.48, "cloth"]],
  flowerChild: [
    [1.05, "step"],
    [1.4, "step"],
  ],
  bookTouch: [[0.67, "paper"]],
  chairReach: [[1.2, "cloth"]],
  scentAccept: [[0.6, "glass"]],
  cupReceive: [[2.84, "gold"]],
  cupRest: [[1.0, "gold"]],
  plumTurn: [[0.77, "cloth"]],
  porchSeat: [[0.76, "cloth"]],
  porchRise: [[1.15, "step"]],
  porchFarewell: [[0.57, "cloth"]],
  marginPen: [
    [0.56, "wood"],
    [1.35, "pen"],
    [2.1, "pen"],
    [2.92, "pen"],
    [4.04, "wood"],
  ],
  friendArrives: [
    [0.52, "step"],
    [1.05, "step"],
  ],
  friendLeaves: [
    [0.88, "step"],
    [1.52, "step"],
    [2.22, "step"],
  ],
  windowDrop: [[1.22, "drop"]],
};
function foley(material) {
  if (!sound || !ac || document.hidden || overlay.open) return;
  if (material === "glass" || material === "gold" || material === "drop") {
    const f = material === "gold" ? 660 : material === "drop" ? 590 : 1180;
    tone(
      f,
      0.21,
      undefined,
      0.021,
      "sine",
      material === "drop" ? 298 : f * 0.97,
    );
    if (material !== "drop") tone(f * 2.73, 0.11, undefined, 0.008);
    return;
  }
  if (material === "wood" || material === "step") {
    tone(
      material === "wood" ? 250 : 105,
      0.12,
      undefined,
      0.025,
      "triangle",
      62,
    );
    return;
  }
  const duration =
    material === "cloth" ? 0.32 : material === "pen" ? 0.19 : 0.25;
  const buffer = ac.createBuffer(
    1,
    Math.ceil(ac.sampleRate * duration),
    ac.sampleRate,
  );
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++)
    data[i] =
      (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / data.length) ** 2;
  const source = ac.createBufferSource(),
    filter = ac.createBiquadFilter(),
    gain = ac.createGain();
  source.buffer = buffer;
  filter.type = "bandpass";
  filter.frequency.value = material === "pen" ? 2260 : 1320;
  gain.gain.value = material === "cloth" ? 0.028 : 0.052;
  source.connect(filter).connect(gain).connect(ac.destination);
  source.start();
  source.onended = () => {
    source.disconnect();
    filter.disconnect();
    gain.disconnect();
  };
}
let soundShot = "",
  previousFilmTime = 0;
function actionSoundTick() {
  const time = film.currentTime;
  if (soundShot !== mediaKey || time < previousFilmTime) {
    soundShot = mediaKey;
    previousFilmTime = 0;
  }
  if (!film.hidden && !film.seeking && time - previousFilmTime < 0.85) {
    for (const [at, material] of actionSounds[activeBg] || [])
      if (at > previousFilmTime && at <= time) foley(material);
  }
  previousFilmTime = time;
}
