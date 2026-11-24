"use strict";
const titles = [
  "비 갠 마당의 비밀",
  "오동잎 빗방울",
  "사라지는 연꽃 향",
  "중양절의 한 잔",
  "그네 타다 들켰다!",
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
      [30, 26, "붉은 꽃의 수"],
      [69, 16, "무성해진 잎"],
      [35, 85, "떨어진 꽃잎"],
      [50, 40, "빗물을 머금은 꽃"],
      [82, 28, "바람에 처진 가지"],
    ],
    found = new Set();
  function feedback(kind, text, icon, label) {
    const status = $("#status");
    status.dataset.feedback = kind;
    status.innerHTML =
      icon +
      "<div><small>" +
      label +
      "</small><strong>" +
      esc(text) +
      "</strong></div><b>" +
      found.size +
      " / 5</b>";
  }
  function mentor(text) {
    feedback(
      "mentor",
      text,
      '<img src="art/ui/li-dialogue.png" alt="">',
      "이청조",
    );
  }
  let previousFind = -10000;
  w.innerHTML =
    '<p class="gardenTools">' +
    btn("hint", "힌트") +
    '</p><div class="compare">' +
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
  w.querySelectorAll(".gardenPanel").forEach((p, i) => paintGarden(p.querySelector(".gardenScene"), i));
  w.querySelectorAll(".gardenPanel").forEach(
    (p) =>
      (p.onclick = (e) => {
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
        w.querySelectorAll('[data-i="' + i + '"]').forEach((z) =>
          z.classList.add("found"),
        );
        tone(500 + found.size * 75);
        const now = trialTime() * 1000;
        const motif = ["spring", "paulownia", "plum", "drop", "wind"][i];
        $("#status").replaceChildren();
        delete $("#status").dataset.feedback;
        w.querySelector(".discoveryPopup")?.remove();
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
        if (found.size === 5)
          win("5 / 5 · 푸른 잎은 살지고 붉은 꽃은 야위었으리.");
      }),
  );
  $("#hint").onclick = () => {
    let i = spots.findIndex((_, j) => !found.has(j));
    if (i < 0) return;
    mentor(["붉은 꽃이 몇 송이 남았는지 세어 봐.", "잎이 얼마나 무성해졌는지 봐.", "바닥에 떨어진 꽃잎도 살펴봐.", "꽃잎에 빗물이 맺혀 있지?", "바람이 지나간 가지 끝을 봐."][i]);
    w.querySelector('[data-i="' + i + '"]').animate(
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
const rainSong = new Audio("music/rain-dance.m4a");
rainSong.preload = "none";
function rhythm(w) {
  const keys = ["d", "f", "j", "k"],
    pressed = new Set(),
    trialRun = trial;
  let frame = 0,
    running = false,
    notes = [],
    score = 0,
    combo = 0,
    best = 0,
    trapHits = 0,
    duration = 55;
  let awaitingTap = false,
    streak = 0;
  const judgments = { PERFECT: 0, GOOD: 0, MISS: 0 };
  w.innerHTML =
    '<div class="rhythm"><div class="lanes">' +
    keys
      .map(
        (k, i) =>
          '<div class="lane" data-l="' +
          i +
          '"><div class="line"></div><button type="button" aria-label="' +
          k.toUpperCase() +
          ' 레인">' +
          iconImage(["drop", "paulownia", "wind", "goose"][i]) +
          k.toUpperCase() +
          "</button></div>",
      )
      .join("") +
    '</div><aside><p class="song-title">처마 끝의 박자</p><p id="result" role="status">D · F · J · K</p>' +
    '<progress id="prog" aria-label="악곡 진행" max="55" value="0"></progress><div>' +
    btn("play", "연주 시작", "primary") +
    "</div></aside></div>";
  const lanes = [...w.querySelectorAll(".lane")],
    play = w.querySelector("#play"),
    result = w.querySelector("#result"),
    prog = w.querySelector("#prog");
  // Unlock the actual media element on the confirmation gesture, before the visual countdown.
  const prime = () => {
    rainSong.muted = true;
    rainSong
      .play()
      .then(() => {
        if (!running) {
          rainSong.pause();
          rainSong.currentTime = 0;
        }
      })
      .catch(() => {});
  };
  trialRun.primeMusic = prime;
  function resume() {
    rainSong.muted = !sound;
    rainSong.volume = 0.74;
    awaitingTap = false;
    play.hidden = true;
    rainSong.play().catch((err) => {
      if (
        !running ||
        trial !== trialRun ||
        trialRun.paused ||
        err.name === "AbortError"
      )
        return;
      awaitingTap = true;
      play.hidden = false;
      play.textContent = "연주 재개";
      result.textContent = "준비되면 눌러 곡을 시작하세요.";
    });
  }
  function report(label) {
    result.textContent = label + " · " + combo + " 콤보 · " + score + "점";
  }
  function mark(n, quality) {
    if (n.done) return;
    n.done = true;
    judgments[quality]++;
    n.el.remove();
    if (quality === "MISS") {
      combo = 0;
      streak++;
    } else {
      streak = 0;
      combo++;
      best = Math.max(best, combo);
      score += quality === "PERFECT" ? 100 : 70;
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        lanes[n.l]
          .querySelector(".line")
          .animate(
            [
              { boxShadow: "0 0 14px 4px #ffeab9" },
              { boxShadow: "0 0 0 0 transparent" },
            ],
            240,
          );
    }
    report(quality);
    if (streak === 3) say("이청조 │ 괜찮아. 다음 방울이 있잖아.");
    if (quality !== "MISS" && combo === 1) say("");
  }
  function down(l) {
    if (
      !running ||
      trialRun.paused ||
      overlay.open ||
      document.hidden ||
      awaitingTap ||
      pressed.has(l)
    )
      return;
    pressed.add(l);
    lanes[l].classList.add("lit");
    const time = rainSong.currentTime;
    const n = notes
      .filter(
        (n) => n.l === l && !n.done && !n.held && Math.abs(n.t - time) <= 0.19,
      )
      .sort((a, b) => Math.abs(a.t - time) - Math.abs(b.t - time))[0];
    if (!n) return;
    if (n.trap) {
      n.done = true;
      n.el.remove();
      combo = 0;
      trapHits++;
      score = Math.max(0, score - 50);
      tone(165, 0.1, undefined, 0.024, "triangle", 118);
      report(obstacleNames[n.trap] + " · 콤보 종료");
      return;
    }
    n.quality = Math.abs(n.t - time) <= 0.1 ? "PERFECT" : "GOOD";
    tone(
      [660, 740, 880, 990][l],
      0.074,
      undefined,
      0.018,
      "sine",
      [530, 590, 695, 780][l],
    );
    if (n.len) n.held = true;
    else mark(n, n.quality);
  }
  function up(l) {
    pressed.delete(l);
    lanes[l].classList.remove("lit");
    if (!running || trialRun.paused || overlay.open) return;
    const n = notes.find((n) => n.l === l && n.held && !n.done);
    if (n)
      mark(n, rainSong.currentTime >= n.t + n.len - 0.12 ? n.quality : "MISS");
  }
  function laneOf(ev) {
    const l = ["KeyD", "KeyF", "KeyJ", "KeyK"].indexOf(ev.code);
    return l >= 0 ? l : keys.indexOf(ev.key.toLowerCase());
  }
  const kd = (e) => {
    const l = laneOf(e);
    if (
      l < 0 ||
      e.repeat ||
      e.metaKey ||
      e.ctrlKey ||
      e.altKey ||
      !running ||
      overlay.open
    )
      return;
    e.preventDefault();
    down(l);
  };
  const ku = (e) => {
    const l = laneOf(e);
    if (l >= 0) up(l);
  };
  lanes.forEach((el, l) => {
    const b = el.querySelector("button");
    b.onpointerdown = (e) => {
      b.setPointerCapture(e.pointerId);
      down(l);
    };
    b.onpointerup = b.onpointercancel = () => up(l);
  });
  window.addEventListener("keydown", kd);
  window.addEventListener("keyup", ku);
  function startSong() {
    if (running) {
      resume();
      return;
    }
    duration = trialRun.practice ? 10 : 55;
    notes = rainChart
      .filter(([t]) => t < duration - 0.35)
      .map(([t, l, len, trap]) => {
        const el = document.createElement("i");
        el.hidden = true;
        el.className =
          "drop" +
          (trap ? " obstacle " + trap + "-trap" : len ? " long-rain" : "");
        lanes[l].append(el);
        return { t, l, len, trap, el, done: false, held: false };
      });
    const dial = $("#trialClock");
    dial.hidden = false;
    dial.className = "songClock";
    dial.innerHTML = "<span>악곡 진행</span><strong>0%</strong>";
    prog.max = duration;
    rainSong.currentTime = 0;
    running = true;
    resume();
    say("");
    loop();
  }
  function loop() {
    if (!running) return;
    if (!trialRun.paused && !document.hidden && !awaitingTap) {
      const t = rainSong.currentTime;
      const percent = Math.min(100, Math.floor((t * 100) / duration));
      prog.value = t;
      $("#trialClock").style.setProperty("--progress", percent + "%");
      $("#trialClock strong").textContent = percent + "%";
      for (const n of notes) {
        if (n.done || t < n.t - 1.68) continue;
        if (n.held && t >= n.t + n.len - 0.04) {
          mark(n, n.quality);
          continue;
        }
        if (!n.held && t > n.t + 0.21) {
          if (n.trap) {
            n.done = true;
            n.el.remove();
          } else mark(n, "MISS");
          continue;
        }
        n.el.hidden = false;
        n.el.style.bottom = 16 + Math.max(n.held ? 0 : -1, n.t - t) * 49 + "%";
        if (n.len)
          n.el.style.height =
            Math.max(0.12, n.held ? n.t + n.len - t : n.len) * 49 + "%";
      }
      if (t >= duration - 0.025 || rainSong.ended) {
        running = false;
        rainSong.pause();
        const total = notes.filter((n) => !n.trap).length;
        const pct = Math.round(
          (judgments.PERFECT * 100 + judgments.GOOD * 70) / total,
        );
        const detail =
          "정확도 " +
          pct +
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
        if (pct >= 60) win("연주 완료", { score, accuracy: pct, detail });
        else
          failTrial("다시 한 악절", detail + " · " + score + "점 (통과 60%)");
        return;
      }
    }
    frame = requestAnimationFrame(loop);
  }
  trialRun.onPause = (paused) => {
    if (!running) return;
    if (paused) {
      rainSong.pause();
      pressed.clear();
      lanes.forEach((l) => l.classList.remove("lit"));
    } else if (!document.hidden) resume();
  };
  play.onclick = startSong;
  cleanup = () => {
    running = false;
    cancelAnimationFrame(frame);
    rainSong.pause();
    trialRun.onPause = trialRun.primeMusic = null;
    window.removeEventListener("keydown", kd);
    window.removeEventListener("keyup", ku);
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
      win("향이 사라진 자리에 작은 배 한 척이 남았다.");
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
function mergeGame(w) {
  const W = 460,
    H = 360,
    seq = [0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 2, 0, 0];
  let pieces = [],
    count = 0,
    score = 0,
    aim = W / 2,
    frame = 0,
    prev = 0,
    ready = 0,
    done = false,
    warning = 0;
  w.innerHTML =
    '<div class="merge"><canvas id="bin" width="460" height="360" tabindex="0" aria-label="합성 상자. 좌우 방향키로 이동하고 스페이스로 투하"></canvas><aside><b>목표 술잔</b>' +
    item(11) +
    '<p id="upcoming"></p><p>같은 종류와 단계 두 개를 부딪쳐 합치세요.</p>' +
    btn("release", "아이템 투하", "primary") +
    "</aside></div>";
  const cv = $("#bin"),
    g = cv.getContext("2d");
  const resolution = new ResizeObserver(([entry]) => {
    const {width,height}=entry.contentRect;
    if (!width || !height) return;
    cv.width=Math.round(width*devicePixelRatio);
    cv.height=Math.round(height*devicePixelRatio);
    g.setTransform(cv.width/W,0,0,cv.height/H,0,0);
    g.imageSmoothingQuality="high";
  });
  resolution.observe(cv);
  const images = Array.from({ length: 16 }, (_, i) => {
    let im = new Image();
    im.src = art("item" + i);
    return im;
  });
  const radius = (l) => 18 + l * 5;
  function icon(f, l) {
    return f === 0 ? 8 + l : f === 1 ? 12 : Math.min(l, 7);
  }
  function info() {
    const family = seq[count % seq.length];
    $("#upcoming").innerHTML =
      item(icon(family, 0)) +
      " 다음 · " +
      ["술잔", "청매", "꽃"][family] +
      " ｜ " +
      score +
      "점";
  }
  function drop() {
    if (trial?.phase !== "play" || done || overlay.open || performance.now() < ready) return;
    ready = performance.now() + 310;
    pieces.push({
      x: aim,
      y: 22,
      vx: 0,
      vy: 10,
      f: seq[count++ % seq.length],
      l: 0,
    });
    info();
    tone(245, 0.11);
  }
  function pos(e) {
    const r = cv.getBoundingClientRect();
    aim = Math.max(24, Math.min(W - 24, ((e.clientX - r.left) / r.width) * W));
  }
  cv.onpointermove = pos;
  cv.onpointerdown = (e) => {
    pos(e);
    drop();
  };
  $("#release").onclick = drop;
  function kd(e) {
    if (trial?.phase !== "play" || overlay.open || done || e.target.closest?.("button")) return;
    if (["ArrowLeft", "ArrowRight", " "].includes(e.key)) {
      e.preventDefault();
      if (e.key === " ") drop();
      else
        aim = Math.max(
          24,
          Math.min(W - 24, aim + (e.key === "ArrowRight" ? 15 : -15)),
        );
    }
  }
  window.addEventListener("keydown", kd);
  cleanup = () => {
    done = true;
    resolution.disconnect();
    cancelAnimationFrame(frame);
    window.removeEventListener("keydown", kd);
  };
  function draw(p, ghost = false) {
    const r = radius(p.l),
      im = images[icon(p.f, p.l)];
    g.save();
    g.globalAlpha = ghost ? 0.5 : 1;
    g.beginPath();
    g.arc(p.x, p.y, r, 0, Math.PI * 2);
    g.fillStyle = ["#f3d9a9", "#c1cc91", "#dfbdc9"][p.f];
    g.fill();
    g.strokeStyle = "#9f805a";
    g.stroke();
    if (im.complete && im.naturalWidth) {
      g.translate(p.x, p.y);
      g.rotate(p.angle || 0);
      g.drawImage(im, -r, -r, 2 * r, 2 * r);
    }
    g.restore();
  }
  function physics(dt) {
    for (let p of pieces) {
      const r = radius(p.l);
      p.vy += 620 * dt;
      p.x += p.vx * dt;
      p.angle = (p.angle || 0) + (p.vx * dt) / r;
      p.y += p.vy * dt;
      if (p.x < r || p.x > W - r) {
        p.x = Math.max(r, Math.min(W - r, p.x));
        p.vx *= -0.38;
      }
      if (p.y > H - r) {
        p.y = H - r;
        p.vy = Math.abs(p.vy) > 32 ? -p.vy * 0.22 : 0;
        p.vx *= 0.89;
      }
    }
    for (let a = 0; a < pieces.length; a++)
      for (let b = a + 1; b < pieces.length; b++) {
        let p = pieces[a],
          q = pieces[b],
          dx = q.x - p.x,
          dy = q.y - p.y,
          d = Math.hypot(dx, dy) || 0.001,
          R = radius(p.l) + radius(q.l);
        if (d >= R) continue;
        if (p.f === q.f && p.l === q.l && p.l < 3) {
          p.x = (p.x + q.x) / 2;
          p.y = (p.y + q.y) / 2;
          p.vy = -42;
          p.l++;
          pieces.splice(b, 1);
          score += 10 * p.l;
          say(
            p.l > 1
              ? "연쇄 합성! · " + p.l + "단계"
              : "같은 재료가 합쳐졌어요.",
          );
          info();
          tone(330 * 1.27 ** p.l, 0.28);
          if (p.f === 0 && p.l === 3) {
            done = true;
            trial.base = score;
            if (!trial.practice) {
              state.trialStep = { n: 3, score };
              save();
            }
            trialCheckpoint("SERVING TIME!", 35, serve, true);
            return;
          }
          break;
        }
        let nx = dx / d,
          ny = dy / d,
          over = (R - d) / 2;
        p.x -= nx * over;
        p.y -= ny * over;
        q.x += nx * over;
        q.y += ny * over;
        let v = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
        if (v < 0) {
          p.vx += v * nx * 0.56;
          p.vy += v * ny * 0.56;
          q.vx -= v * nx * 0.56;
          q.vy -= v * ny * 0.56;
        }
      }
  }
  function tick(t) {
    if (done) return;
    let dt = prev ? Math.min((t - prev) / 1000, 0.04) : 0.016;
    prev = t;
    if (trial?.phase==="play" && !overlay.open) {
      for (let i = 0; i < 3 && !done; i++) physics(dt / 3);
      if (done) return;
      let jam = pieces.some((p) => p.y < 58 && Math.abs(p.vy) < 18);
      warning = jam ? warning + dt : 0;
      if (warning > 1.5) {
        done = true;
        failTrial(
          "상자가 가득 찼어요",
          score + "점 · 같은 재료를 모아 자리를 만들어 보세요.",
        );
        return;
      }
    }
    g.clearRect(0, 0, W, H);
    g.setLineDash([7, 5]);
    g.strokeStyle = warning > 0.35 ? "#e64c43" : "#ab6c66";
    if (warning > 0.35) say("상자가 차고 있어요! 같은 재료를 붙여 보세요.");
    g.beginPath();
    g.moveTo(0, 50);
    g.lineTo(W, 50);
    g.stroke();
    g.setLineDash([]);
    draw({ x: aim, y: 22, f: seq[count % seq.length], l: 0 }, true);
    pieces.forEach((p) => draw(p));
    frame = requestAnimationFrame(tick);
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
      '<div class="service">' +
      item(11) +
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
      "</div>";
    const cup = w.querySelector(".service > img"),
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
      if ($("#when input:checked").value === "0")
        say("이청조 │ 아직 해가 저렇게 높은데?");
      else if ($("#when input:checked").value === "2")
        say("이청조 │ 벌써 밤이 깊었네.");
      else if ($("#where input:checked").value === "0")
        say("이청조 │ 나 여기 있어. 거기 말고!");
      else {
        w.querySelector(".service").inert = true;
        win("이청조 │ 오, 잘했네!");
      }
    };
  }
  if (trial.phase !== "guide" && !trial.practice && state.trialStep?.n === 3) {
    done = true;
    trial.base = state.trialStep.score;
    trialCheckpoint("SERVING TIME!", 35, serve, true);
    return;
  }
  info();
  frame = requestAnimationFrame(tick);
  say("술잔을 한곳에, 다른 재료는 양옆에 모아 보세요.");
}
function dressGame(w) {
  const groups = [
    ["상의·겉옷", "얇은 옷", "두꺼운 겨울옷", "죽엽 도포", "무관복"],
    ["하의", "자두색 치마", "남빛 바지"],
    ["신발", "비단 신", "버선"],
    ["머리 장식", "댕기", "금비녀"],
    ["기타 소품", "빈손", "서찰", "청자 그릇"],
  ];
  const wardrobeArt = [
    ["robe", "winter-coat", "bamboo-robe", "officer"],
    ["skirt", "pants"],
    ["shoe", 13],
    ["ribbon", 14],
    ["empty-hand", "letter", "bowl"],
  ];
  function wardrobeIcon(group, choice) {
    const key = wardrobeArt[group][choice];
    return typeof key === "number" ? item(key) : iconImage(key);
  }
  let picked = [-1, 1, 0, 0, 0],
    mode = "dress",
    frame = 0,
    hits = 0,
    progress = 0,
    last = 0,
    pressedAt = -9999,
    keys = new Set(),
    phase = 0;
  function dress() {
    w.innerHTML =
      '<div class="wardrobe"><div class="costumes">' +
      groups
        .map(
          (g, i) =>
            "<fieldset><legend>" +
            g[0] +
            "</legend>" +
            g
              .slice(1)
              .map(
                (s, j) =>
                  '<button draggable="true" data-g="' +
                  i +
                  '" data-j="' +
                  j +
                  '">' +
                  wardrobeIcon(i, j) +
                  s +
                  "</button>",
              )
              .join("") +
            "</fieldset>",
        )
        .join("") +
      '</div><div id="model" class="model"><div class="look"><img class="bodyArt" src="' +
      art("dress") +
      '" alt="복장 모형"><img class="clothLayer" alt="" src="art/coat.webp"><img class="skirtLayer" alt="" src="art/skirt.webp"><div id="pin"></div><div id="socks"></div><div id="held"></div></div></div><aside id="wear"></aside></div>';
    function paint() {
      w.querySelectorAll("[data-g]").forEach((b) =>
        b.classList.toggle("chosen", picked[+b.dataset.g] === +b.dataset.j),
      );
      $("#model").dataset.coat = String(picked[0]);
      $("#model").dataset.skirt = String(picked[1]);
      $("#pin").innerHTML = picked[3] === 1 ? item(14) : "";
      $("#socks").innerHTML = picked[2] === 1 ? item(13) : "";
      $("#held").innerHTML = picked[4] ? wardrobeIcon(4, picked[4]) : "";
      $("#wear").innerHTML =
        "<b>착용 중</b><p>" +
        picked
          .map((j, i) => (j < 0 ? "상의 선택" : groups[i][j + 1]))
          .join(" · ") +
        "</p>" +
        btn("dressed", "그네 타러 가기", "primary");
      $("#dressed").onclick = () => {
        if (picked[0] !== 0) say("이청조 │ 그걸 입고 그네를 타겠다고?");
        else if (picked[2] !== 1)
          say("이청조 │ 그날 내 발이 어땠는지 다시 봐.");
        else if (picked[3] !== 1)
          say("見客入來，襪剗金釵溜。 금비녀를 챙겨 보세요.");
        else {
          beginSwing();
        }
      };
    }
    function choose(g, j) {
      picked[g] = j;
      paint();
      tone(430, 0.1);
    }
    w.querySelectorAll("[data-g]").forEach((b) => {
      b.onclick = () => choose(+b.dataset.g, +b.dataset.j);
      b.ondragstart = (e) =>
        e.dataTransfer.setData("text/plain", b.dataset.g + "," + b.dataset.j);
    });
    $("#model").ondragover = (e) => e.preventDefault();
    $("#model").ondrop = (e) => {
      e.preventDefault();
      const a = e.dataTransfer.getData("text/plain").split(",").map(Number);
      if (a.length === 2 && groups[a[0]]?.[a[1] + 1]) choose(...a);
    };
    paint();
    say("시의 얇은 옷, 버선발, 흘러내릴 금비녀를 떠올리세요.");
  }
  function checkpoint(stage) {
    if (!trial.practice) {
      state.trialStep = { n: 4, stage, outfit: [...picked] };
      save();
    }
  }
  function beginSwing() {
    checkpoint("swing");
    trialCheckpoint("SWING TIME! · 30초 안에 목표 높이까지", 30, () => {
      hits = 0;
      phase = 0;
      mode = "swing";
      timing();
    });
  }
  function beginRun() {
    checkpoint("run");
    mode = "waiting";
    trialCheckpoint("RUN! · 18초 안에 문가로", 18, () => {
      mode = "run";
      progress = 0;
      keys.clear();
      run();
    });
  }
  function timing() {
    w.dataset.tactile = mode;
    w.innerHTML =
      '<div class="swingview"><div id="swingpic"></div><div class="gauge"><b></b><i></i></div></div><div class="rows">' +
      btn(
        "beat",
        mode === "turn" ? "뒤돌아보기" : "그네 밀기",
        "primary",
        mode === "turn" ? "turn" : "swing",
      ) +
      "<span>금빛 구간에서 스페이스 또는 버튼</span></div>";
    $("#beat").onclick = beat;
    say(
      mode === "turn"
        ? "매실 향을 맡는 척하며 돌아보세요."
        : "이청조 │ 자, 제대로 타 봐!",
    );
  }
  function beat() {
    if (overlay.open || performance.now() - pressedAt < 260) return;
    pressedAt = performance.now();
    if (Math.abs(Math.sin(phase)) > 0.33) {
      if (mode === "turn") {
        failTrial(
          "너무 서둘렀어요",
          "매실을 든 뒤 금빛 구간에서 뒤돌아보세요.",
        );
        return;
      }
      if (mode === "swing") hits = Math.max(0, hits - 1);
      say("조금만 더 기다려 봐.");
      return;
    }
    tone(590, 0.24);
    if (mode === "turn") {
      mode = "done";
      w.dataset.tactile = "done";
      w.innerHTML =
        '<div class="service">' +
        item(12) +
        '<h3 lang="zh-Hant">倚門回首，卻把青梅嗅。</h3></div>';
      win("문에 기대 돌아보며, 짐짓 푸른 매실을 맡는 척한다.");
    } else if (++hits >= 3) {
      beginRun();
    } else say("바람을 탔어요 · " + hits + "/3");
  }
  function run() {
    w.dataset.tactile = "run";
    tone(245, 0.28);
    w.innerHTML =
      '<div class="runview"><div class="pathway" aria-label="문가에 손님이 도착했다"></div><div class="runtrack"><i id="runner" aria-hidden="true"></i><span>문가</span></div><div id="fallen"></div></div><div class="rows">' +
      btn("walk", "문가로 달리기", "primary") +
      "</div>";
    w.style.setProperty("--travel", "1");
    $("#walk").onclick = () => move(17);
    say(
      "" +
        state.name +
        " │ 아악! 손님 왔어요!　 이청조 │ 그러니까 얼른!　 → 문가로",
    );
  }
  function move(d) {
    progress = Math.min(100, Math.max(0, progress + d));
    $("#runner").style.left = progress * 0.88 + "%";
    w.style.setProperty("--travel", String(progress / 220 + 1));
    if (progress > 40 && !$("#fallen img")) {
      $("#fallen").innerHTML = item(14) + item(13);
      say("" + state.name + " │ 신발! 제 신발!　 이청조 │ 신발은 나중에!");
    }
    if (progress < 100) return;
    mode = "plum";
    w.dataset.tactile = "plum";
    w.innerHTML =
      '<div class="service">' +
      item(12) +
      btn("plum", "푸른 매실 집기", "primary") +
      "</div>";
    $("#plum").onclick = () => {
      mode = "turn";
      timing();
    };
    say("문가의 푸른 매실을 집어 드세요.");
  }
  function kd(e) {
    if (
      trial?.phase !== "play" ||
      overlay.open ||
      mode === "dress" ||
      mode === "done"
    )
      return;
    if (e.key === " " && ["swing", "turn"].includes(mode)) {
      e.preventDefault();
      if (!e.repeat) beat();
    }
    if (mode === "run" && ["ArrowRight", "ArrowLeft"].includes(e.key)) {
      e.preventDefault();
      keys.add(e.key);
    }
  }
  function ku(e) {
    keys.delete(e.key);
  }
  function tick(t) {
    let dt = last ? Math.min(0.06, (t - last) / 1000) : 0;
    last = t;
    if (trial?.phase === "play" && !overlay.open && !document.hidden) {
      phase += dt * (mode === "turn" ? 2.4 : 2);
      if (["swing", "turn"].includes(mode)) {
        w.querySelector(".gauge i").style.left =
          50 + 44 * Math.sin(phase) + "%";
        $("#swingpic").style.transform =
          "scale(" +
          (1.06 + 0.025 * Math.sin(phase)) +
          ") translateY(" +
          Math.sin(phase) * (2 + hits) +
          "%)";
      }
      if (mode === "run" && keys.size)
        move(dt * 62 * (keys.has("ArrowRight") ? 1 : -1));
    }
    if (mode !== "done") frame = requestAnimationFrame(tick);
  }
  window.addEventListener("keydown", kd);
  window.addEventListener("keyup", ku);
  cleanup = () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("keydown", kd);
    window.removeEventListener("keyup", ku);
  };
  trial.onPause = (on) => {
    if (on) keys.clear();
  };
  if (trial.phase !== "guide" && !trial.practice && state.trialStep?.n === 4) {
    picked = state.trialStep.outfit.slice();
    if (state.trialStep.stage === "run") beginRun();
    else beginSwing();
  } else dress();
  frame = requestAnimationFrame(tick);
}

function medallion(c, laying) {
  let placed = [],
    selected = -1,
    revealed = false;
  c.innerHTML =
    '<div class="mission med"><header><div><small>처마 아래</small><h2>' +
    (laying ? "오감 조각 내려놓기" : "마지막 조각 · 여운") +
    '</h2></div></header><div class="medrow"><div id="rack"></div><div id="medal"></div></div><p id="puzzlemsg" role="status">조각을 끌어 같은 감각의 자리에 놓거나, 조각과 자리를 차례로 누르세요.</p></div>';
  function update(arrived = -1) {
    let m = $("#medal");
    m.innerHTML = medalGraphic(placed, revealed, laying, arrived);
    let r = $("#rack");
    r.innerHTML = poems
      .map(
        (p, i) =>
          '<button data-piece="' +
          i +
          '" draggable="' +
          !placed.includes(i) +
          '" ' +
          (placed.includes(i) ? "disabled" : "") +
          ' class="' +
          (selected === i ? "chosen" : "") +
          '">' +
          medalGraphic([i], false, false, -1, i) +
          p.sense +
          "</button>",
      )
      .join("");
    r.querySelectorAll("[data-piece]").forEach((b, i) => {
      b.onclick = () => {
        selected = i;
        update();
        $("#puzzlemsg").textContent =
          poems[i].sense + " 조각을 놓을 자리를 골라 주세요.";
      };
      b.ondragstart = (e) => {
        selected = i;
        e.dataTransfer.setData("text/plain", String(i));
      };
    });
    m.querySelectorAll("[data-slot]").forEach((node, i) => {
      node.onclick = () => place(i);
      node.onkeydown = (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          place(i);
        }
      };
      node.ondragover = (e) => e.preventDefault();
      node.ondrop = (e) => {
        e.preventDefault();
        place(i);
      };
    });
  }
  function place(i) {
    if (selected !== i || placed.includes(i)) {
      $("#puzzlemsg").textContent = "조각의 무늬와 자리의 한자를 살펴보세요.";
      return;
    }
    placed.push(i);
    state.laidPieces = [...placed];
    save();
    selected = -1;
    tone(460 + 55 * i);
    update(i);
    $("#puzzlemsg").textContent =
      poems[i].sense + " 조각이 맞물렸다. " + placed.length + "/5";
    if (placed.length === 5) finishLaying();
  }
  function finishLaying() {
    $("#rack").innerHTML = btn(
      "next",
      "기억을 떠올린다",
      "primary",
      "bookmark",
    );
    $("#next").onclick = next;
    $("#puzzlemsg").textContent = "다섯 조각이 한 판에 맞물렸다.";
  }
  function completeCenter(animate) {
    revealed = true;
    state.echoPlaced = true;
    save();
    $("#medal").innerHTML = medalGraphic(placed, true, false, animate ? 5 : -1);
    $("#rack").innerHTML = btn(
      "next",
      "여운을 간직한다",
      "primary",
      "bookmark",
    );
    $("#next").onclick = next;
    $("#puzzlemsg").textContent =
      "餘韻 · 함께 보낸 시간이 한 풍경으로 이어진다.";
    refreshPuzzleHud();
    if (animate) playAwardSound("inlay");
  }
  function showCenter() {
    $("#rack").innerHTML = btn(
      "centerpiece",
      "마지막 조각을 놓는다",
      "primary",
    );
    const piece = $("#centerpiece");
    piece.draggable = true;
    piece.ondragstart = (e) => e.dataTransfer.setData("text/plain", "echo");
    piece.onclick = () => completeCenter(true);
    const center = $("#medal [data-center]");
    center.ondragover = (e) => e.preventDefault();
    center.ondrop = (e) => {
      e.preventDefault();
      if (e.dataTransfer.getData("text/plain") === "echo") completeCenter(true);
    };
    $("#puzzlemsg").textContent =
      "다섯 감각이 모였다. 마지막 기억을 가운데 놓으세요.";
  }
  placed = laying ? [...(state.laidPieces || [])] : [...state.collected];
  revealed = !!state.echoPlaced;
  update();
  if (laying && placed.length === 5) finishLaying();
  else if (revealed) completeCenter(false);
  else if (placed.length === 5) showCenter();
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
