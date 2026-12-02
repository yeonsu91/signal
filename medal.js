"use strict";

// Both neighbours follow the same Bezier joint, in opposite directions.
const medalPaths = (() => {
  const point = (r, i) => {
    const a = ((i * 2) / 5 - 0.7) * Math.PI;
    return [150 + r * Math.cos(a), 150 + r * Math.sin(a)];
  };
  const fmt = (xy) => xy.map((v) => v.toFixed(2)).join(" ");
  function joint(a, b, side, reverse = false) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      length = Math.hypot(dx, dy);
    const xy = (t, h = 0) =>
      fmt([
        a[0] + dx * t - (dy * h * side) / length,
        a[1] + dy * t + (dx * h * side) / length,
      ]);
    const curves = [
      [xy(0.39), xy(0.49, -1), xy(0.435, 4.3)],
      [xy(0.345, 14), xy(0.655, 14), xy(0.565, 4.3)],
      [xy(0.51, -1), xy(0.61), xy(0.66)],
    ];
    if (!reverse)
      return (
        "L" +
        xy(0.34) +
        curves.map((c) => "C" + c.join(" ")).join("") +
        "L" +
        fmt(b)
      );
    return (
      "L" +
      xy(0.66) +
      curves
        .map(
          (c, i) =>
            "C" + [c[1], c[0], i ? curves[i - 1][2] : xy(0.34)].join(" "),
        )
        .reverse()
        .join("") +
      "L" +
      fmt(a)
    );
  }
  const sectors = Array.from({ length: 5 }, (_, i) => {
    const j = (i + 1) % 5;
    return (
      "M" +
      fmt(point(43, i)) +
      joint(point(43, i), point(130, i), i % 2 ? 1 : -1) +
      "A130 130 0 0 1 " +
      fmt(point(130, j)) +
      joint(point(43, j), point(130, j), j % 2 ? 1 : -1, true) +
      joint(point(43, i), point(43, j), 1, true) +
      "Z"
    );
  });
  sectors.push(
    "M" +
      fmt(point(43, 0)) +
      Array.from({ length: 5 }, (_, i) =>
        joint(point(43, i), point(43, (i + 1) % 5), 1),
      ).join("") +
      "Z",
  );
  return sectors;
})();

const medalTones = [
  ["#b3c58e", "#667e60", "#324c45"],
  ["#a2c3c9", "#557e8b", "#354c63"],
  ["#e4b4c1", "#a76f93", "#60465f"],
  ["#e6c784", "#b3844c", "#755438"],
  ["#c6a7bd", "#967494", "#5d4867"],
  ["#f7e2ad", "#c09b62", "#755943"],
];
const memoryGlyphs = ["視", "聽", "嗅", "味", "觸", "餘韻"];
// Five engraving designs, in the same order as the chapter props.
const engravings = [
  '<path d="M-20 10Q-3 8 15-12M-6 6q-10-13-15-9 2 9 15 9m9-7q7 0 13-7"/><use href="#FLOWER" x="-3" y="3"/><use href="#FLOWER" transform="translate(12 -10) scale(.72)"/>',
  '<path d="M-15-8Q-3-13 9-11 9 3-6 8-13 6-15-8Zm-4-5L4 3m-13-9 2 7m4-4 5-3M15-6q-7 9-5 12 5 5 8 0 1-3-3-12ZM-17 12q11-3 21 0"/>',
  '<path d="M0-13Q-11-5 0 6 10-5 0-13ZM-1 7Q-17 7-18-5-8-6-1 7Zm2 0Q17 7 18-5 8-6 1 7Zm-3 0q-12 5-19-3 11-2 19 3Zm4 0q12 5 19-3-11-2-19 3Zm-16 6q14-4 29 0"/>',
  '<path d="M-15-4Q0 0 15-4q-3 13-14 14h-2q-11-1-14-14Zm1 0q14-6 28 0M0 10v4m-8 0H8M5-6q4-12 12-12"/><use href="#FLOWER" transform="translate(14 -12) scale(.65)"/>',
  '<path d="M-20-9q13 1 21-5t17-3M-8-9l-4 19M7-14l8 21M-15 11l29-4 3 3-29 5Zm16-24q-3-8-10-6 2 6 10 6m10-3q6 4 12 0-3-5-12 0"/>',
];
let medalSerial = 0;
function medalGraphic(
  parts,
  center = false,
  newPiece = -1,
  detail = -1,
) {
  const id = "jade" + ++medalSerial + "-",
    ref = (k) => "url(#" + id + k + ")";
  const metal =
    '<linearGradient id="' +
    id +
    'gold" x1="0" x2=".76" y1="0" y2="1"><stop stop-color="#f6e7b5"/><stop offset=".24" stop-color="#b59563"/><stop offset=".47" stop-color="#fff0c4"/><stop offset=".72" stop-color="#ac7e50"/><stop offset="1" stop-color="#e3c78f"/></linearGradient>';
  const glazes = medalTones
    .map(
      (c, i) =>
        '<linearGradient id="' +
        id +
        "tone" +
        i +
        '" x2=".42" y2="1"><stop stop-color="' +
        c[0] +
        '"/><stop offset=".48" stop-color="' +
        c[1] +
        '"/><stop offset="1" stop-color="' +
        c[2] +
        '"/></linearGradient>',
    )
    .join("");
  const defs =
    metal +
    glazes +
    '<radialGradient id="' +
    id +
    'bed" cx=".35" cy=".26" r=".92"><stop stop-color="#585457"/><stop offset=".62" stop-color="#403d46"/><stop offset="1" stop-color="#302f39"/></radialGradient>' +
    '<pattern id="' +
    id +
    'silk" width="12" height="12" patternUnits="userSpaceOnUse"><path d="m0 6 6-6 6 6-6 6zM3 6l3-3 3 3-3 3z" fill="none" stroke="#f9e7b7" stroke-width=".45" opacity=".18"/></pattern>' +
    '<g id="' +
    id +
    'flower">' +
    Array.from(
      { length: 5 },
      (_, i) =>
        '<ellipse cx="0" cy="-3.8" rx="2.8" ry="3.8" transform="rotate(' +
        72 * i +
        ')" />',
    ).join("") +
    '<circle r="1.6"/></g>' +
    '<g id="' +
    id +
    'rim-flower"><path d="M-17 0q9-5 14 0-8 1-10-2m16 2q5-5 14 0-7 2-11 0"/><path d="m-3 0 3-4 3 4-3 4z"/></g>' +
    '<clipPath id="' +
    id +
    'view"><circle cx="150" cy="150" r="130"/></clipPath>';
  const angles = Array.from({ length: 5 }, (_, i) => (i * 0.4 - 0.5) * Math.PI);
  const positions = angles.map((a) => [
    150 + 85 * Math.cos(a),
    150 + 85 * Math.sin(a),
  ]);
  positions.push([150, 150]);
  const pieces = medalPaths
    .map((d, i) => {
      if (detail >= 0 && detail !== i) return "";
      const active = i === 5 ? center : parts.includes(i);
      const [x, y] = positions[i];
      const fig =
        i < 5
          ? '<g class="engraving" transform="translate(' +
            x +
            " " +
            (y - 9) +
            ')" fill="' +
            (active ? "#e7d09c" : "#625c60") +
            '" stroke="' +
            (active ? "#594d48" : "#867a76") +
            '" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.05">' +
            engravings[i].replaceAll("#FLOWER", "#" + id + "flower") +
            "</g>"
          : "";
      const text = i === 5 && !center ? "" : memoryGlyphs[i];
      const star =
        i === 5 && !center
          ? '<path d="m150 138 2.3 8.6 6.6 3.4-6.6 2.4-2.3 9-2.3-9-6.6-2.4 6.6-3.4z" fill="none" stroke="#958577" stroke-width=".9"/>'
          : "";
      const vignettes = [
        "28 0 92 81",
        "111 0 39 53",
        "83 25 65 58",
        "94 7 56 62",
        "6 23 72 69",
      ];
      const painting =
        active && !center && i < 5
          ? '<clipPath id="' +
            id +
            "cut" +
            i +
            '"><path d="' +
            d +
            '"/></clipPath><g clip-path="' +
            ref("cut" + i) +
            '" opacity=".38"><svg x="' +
            (x - 91) +
            '" y="' +
            (y - 83) +
            '" width="182" height="166" viewBox="' +
            vignettes[i] +
            '" preserveAspectRatio="xMidYMid slice"><image href="' +
            art(grounds[i]) +
            '" width="150" height="100" preserveAspectRatio="xMidYMid slice"/></svg></g>'
          : "";
      return (
        '<g class="medal-piece ' +
        (i === newPiece ? "arriving" : "") +
        (i === 5 ? '" data-center>' : '">') +
        '<path class="inlay-face" d="' +
        d +
        '" fill="' +
        ref(active ? "tone" + i : "bed") +
        '" fill-opacity="' +
        (center && i < 5 ? 0.32 : 1) +
        '" stroke="#292932" stroke-width="3.4"/>' +
        painting +
        '<path d="' +
        d +
        '" fill="' +
        ref("silk") +
        '" stroke="' +
        (active ? ref("gold") : "#938576") +
        '" stroke-width="1.12"/>' +
        fig +
        star +
        '<text x="' +
        x +
        '" y="' +
        (i === 5 ? y + 6 : y + 22) +
        '" text-anchor="middle" fill="' +
        (active ? "#fff0c7" : "#b9aa97") +
        '" stroke="' +
        (active ? "#473c43" : "#3b3540") +
        '" stroke-width="1.45" paint-order="stroke" font-size="' +
        (i === 5 ? 16 : 19) +
        '">' +
        text +
        "</text></g>"
      );
    })
    .join("");
  const rim =
    '<g class="medal-rim" fill="none" pointer-events="none"><circle cx="150" cy="150" r="139" stroke="#352e37" stroke-width="16"/><circle cx="150" cy="150" r="139" stroke="' +
    ref("gold") +
    '" stroke-width="12"/><circle cx="150" cy="150" r="139" stroke="#60534e" stroke-width="5"/><circle cx="150" cy="150" r="139" stroke="#ddc292" stroke-width=".9" stroke-dasharray="1 3"/><circle cx="150" cy="150" r="131.8" stroke="' +
    ref("gold") +
    '" stroke-width="2.2"/>' +
    Array.from(
      { length: 10 },
      (_, i) =>
        '<use href="#' +
        id +
        'rim-flower" transform="rotate(' +
        i * 36 +
        ' 150 150) translate(150 11)" fill="#e9d19f" stroke="#725d4c" stroke-width=".7"/>',
    ).join("") +
    "</g>";
  const box =
    detail < 0
      ? "0 0 300 300"
      : positions[detail][0] -
        63 +
        " " +
        (positions[detail][1] - 63) +
        " 126 126";
  const landscape = center
    ? '<image href="' +
      art("garden") +
      '" x="20" y="20" width="260" height="260" preserveAspectRatio="xMidYMid slice" clip-path="' +
      ref("view") +
      '"/>'
    : "";
  return (
    '<svg class="memory-medal" xmlns="http://www.w3.org/2000/svg" viewBox="' +
    box +
    '" role="img"' +
    ' aria-label="오감 퍼즐판"><defs>' +
    defs +
    "</defs>" +
    (detail < 0
      ? '<circle cx="150" cy="150" r="132" fill="' + ref("bed") + '"/>'
      : "") +
    landscape +
    pieces +
    (detail < 0 ? rim : "") +
    "</svg>"
  );
}

function showEchoPiece(c) {
  c.innerHTML = '<section class="mission med"><header><div><small>처마 아래</small><h2>마지막 조각 · 여운</h2></div></header>' +
    '<div class="echo-board"><div class="echo-action"></div><div class="echo-medal"></div></div>' +
    '<p role="status"></p></section>';
  const board = c.querySelector(".echo-medal");
  const action = c.querySelector(".echo-action");
  const message = c.querySelector('[role="status"]');
  function completed(animate) {
    board.innerHTML = medalGraphic(state.collected, true, animate ? 5 : -1);
    action.innerHTML = btn("next", "여운을 간직한다", "primary", "bookmark");
    action.firstElementChild.onclick = next;
    message.textContent = "귀환 퍼즐 완성";
  }
  if (state.echoPlaced) {
    completed(false);
    return;
  }
  board.innerHTML = medalGraphic(state.collected);
  action.innerHTML = btn("centerpiece", "마지막 조각을 놓는다", "primary", "piece");
  message.textContent = "여운 조각을 가운데 홈에 끌어 놓거나 [마지막 조각을 놓는다]를 누르세요.";
  const piece = action.firstElementChild;
  const center = board.querySelector("[data-center]");
  function place() {
    if (state.echoPlaced || !piece.isConnected) return;
    state.echoPlaced = true;
    save();
    completed(true);
    refreshPuzzleHud();
    playAwardSound("inlay");
  }
  piece.onclick = place;
  piece.draggable = true;
  piece.ondragstart = event => event.dataTransfer.setData("text/plain", "echo");
  center.ondragover = event => event.preventDefault();
  center.ondrop = event => {
    event.preventDefault();
    if (event.dataTransfer.getData("text/plain") === "echo") place();
  };
}

function refreshPuzzleHud() {
  const hud = $("#puzzleHud");
  if (!hud || !state) return;
  const count = state.collected.length;
  hud.innerHTML =
    medalGraphic(state.collected, !!state.echoPlaced) +
    '<span aria-hidden="true">' +
    count +
    "<i>/</i>5</span>";
  hud.setAttribute(
    "aria-label",
    "오감 퍼즐판 열기 · 조각 " + count + "개 수집, 전체 5개",
  );
  hud.onclick = () => {
    modal(
      '<section class="puzzle-inventory"><h2>오감 퍼즐판</h2>' +
        medalGraphic(state.collected, !!state.echoPlaced) +
        "<p>" +
        poems
          .map(
            (p, i) =>
              '<span class="' +
              (state.collected.includes(i) ? "filled" : "empty") +
              '">' +
              p.sense +
              "<small>" +
              (state.collected.includes(i) ? "획득" : "빈자리") +
              "</small></span>",
          )
          .join("") +
        "</p>" +
        btn("shut", "덮기", "", "return") +
        "</section>",
    );
    $("#shut").onclick = closeModal;
  };
}
