"use strict";

const roomScores = {
  library: "lamplight",
  tea: "lamplight",
  mentorLake: "lamplight",
  study: "lamplight",
  garden: "garden",
  rain: "window",
  lotus: "lotus",
  wine: "chrysanthemum",
  swing: "swing",
  eaves: "eaves",
  desk: "homeward",
  exam: "homeward",
};
const scorePlayers = new Map();
let scoreFade = 0,
  lastMixTime = 0,
  awardAudio = null;

function scoreName(e) {
  if (!e) return "";
  if (e.suArt && e.id==="05-C") return roomScores.garden;
  if (e.id === "05-C") return e.i === 2 || e.i === 3 ? roomScores.garden : "";
  if (e.shot) return roomScores[e.bg];
  if (e.type === "mission" && e.n === 1) return "";
  if (e.words === "조용한 시간" || e.id === "10-C") return "drips";
  return roomScores[e.bg] || "";
}

function soundscape(e) {
  const key = scoreName(e);
  const audible = sound && !document.hidden && !!key;
  if (!sound || document.hidden || !e) stopAwardSound();
  const ambience = e?.bg === "garden" && e.shot && e.shot !== "endRecall";
  const mix = new Map();
  if (audible) mix.set(key, key === "drips" ? .39 : overlay.open ? .36 : .61);
  if (audible && ambience) mix.set("evening-garden", overlay.open ? .12 : .21);
  for (const name of mix.keys()) {
    if (scorePlayers.has(name)) continue;
    const media = new Audio("music/" + name + ".m4a");
    media.loop = true;
    media.volume = 0;
    scorePlayers.set(name, { media, level: 0, target: 0 });
  }
  cancelAnimationFrame(scoreFade);
  for (const [name, track] of scorePlayers) {
    track.target = mix.get(name) || 0;
    if (track.target && track.media.paused) track.media.play().catch(() => {});
    if (!sound || document.hidden) {
      track.media.pause();
      track.media.volume = track.level = 0;
    }
  }
  if (!sound || document.hidden) return;
  lastMixTime = performance.now();
  function fade(now) {
    const step = Math.max(0, Math.min(0.2, (now - lastMixTime) / 1000)) * 1.05;
    lastMixTime = now;
    let moving = false;
    for (const [name, track] of scorePlayers) {
      const delta = track.target - track.level;
      track.level =
        Math.abs(delta) <= step
          ? track.target
          : track.level + Math.sign(delta) * step;
      track.media.volume = track.level;
      if (!track.target && track.level === 0) {
        track.media.pause();
        if (name !== key) scorePlayers.delete(name);
      } else if (track.level !== track.target) moving = true;
    }
    if (moving) scoreFade = requestAnimationFrame(fade);
  }
  scoreFade = requestAnimationFrame(fade);
}

function stopAwardSound() {
  if (awardAudio) awardAudio.pause();
  awardAudio = null;
}
function playAwardSound(name) {
  stopAwardSound();
  if (!sound || document.hidden) return;
  awardAudio = new Audio("music/" + name + ".m4a");
  awardAudio.volume = 0.69;
  awardAudio.play().catch(() => {});
}
