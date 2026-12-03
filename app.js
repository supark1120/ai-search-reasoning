// ==================== Tab Navigation ====================
const tabOrder = ["intro", "blind", "informed", "reasoning", "summary"];
const visitedTabs = new Set(["intro"]);

function switchTab(tabId) {
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tabId);
  });
  document.querySelectorAll(".tab-panel").forEach((panel) => {
    panel.classList.toggle("active", panel.id === `tab-${tabId}`);
  });
  visitedTabs.add(tabId);
  document.getElementById("overall-progress").textContent =
    `학습 진도 ${visitedTabs.size} / ${tabOrder.length}`;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});

// ==================== 1. N-Queen Interactive ====================
let nqSize = 4;
let nqQueens = []; // array of {r, c}

function initNQueen() {
  nqSize = parseInt(document.getElementById("nqueen-size").value, 10);
  nqQueens = [];
  renderNQueen();
}

function isAttacked(r, c, queens) {
  return queens.some(
    (q) =>
      (q.r !== r || q.c !== c) &&
      (q.r === r || q.c === c || Math.abs(q.r - r) === Math.abs(q.c - c))
  );
}

function renderNQueen() {
  const board = document.getElementById("nqueen-board");
  board.style.gridTemplateColumns = `repeat(${nqSize}, 58px)`;
  board.innerHTML = "";

  let hasConflict = false;
  for (let r = 0; r < nqSize; r++) {
    for (let c = 0; c < nqSize; c++) {
      const cell = document.createElement("div");
      const isDark = (r + c) % 2 === 1;
      cell.className = `nq-cell ${isDark ? "dark" : "light"}`;

      const hasQ = nqQueens.some((q) => q.r === r && q.c === c);
      const attacked = isAttacked(r, c, nqQueens);

      if (hasQ) {
        cell.textContent = "♛";
        if (attacked) {
          cell.classList.add("conflict");
          hasConflict = true;
        }
      } else if (attacked && nqQueens.length > 0) {
        cell.classList.add("attacked");
      }

      cell.addEventListener("click", () => {
        const idx = nqQueens.findIndex((q) => q.r === r && q.c === c);
        if (idx >= 0) {
          nqQueens.splice(idx, 1);
        } else if (nqQueens.length < nqSize) {
          nqQueens.push({ r, c });
        }
        renderNQueen();
      });
      board.appendChild(cell);
    }
  }

  document.getElementById("nqueen-count").textContent = `${nqQueens.length} / ${nqSize}`;
  const statusEl = document.getElementById("nqueen-status");
  if (hasConflict) {
    statusEl.textContent = "충돌 발생!";
    statusEl.className = "bad";
  } else if (nqQueens.length === nqSize) {
    statusEl.textContent = "해답 완성! 🎉";
    statusEl.className = "ok";
  } else {
    statusEl.textContent = "안전함";
    statusEl.className = "ok";
  }
}

function solveNQueen(n) {
  const cols = new Set();
  const d1 = new Set();
  const d2 = new Set();
  const sol = [];
  function bt(r) {
    if (r === n) return true;
    for (let c = 0; c < n; c++) {
      if (cols.has(c) || d1.has(r - c) || d2.has(r + c)) continue;
      cols.add(c); d1.add(r - c); d2.add(r + c);
      sol.push({ r, c });
      if (bt(r + 1)) return true;
      sol.pop();
      cols.delete(c); d1.delete(r - c); d2.delete(r + c);
    }
    return false;
  }
  bt(0);
  return sol;
}

document.getElementById("nqueen-size").addEventListener("change", initNQueen);
document.getElementById("nqueen-reset").addEventListener("click", initNQueen);
document.getElementById("nqueen-solve").addEventListener("click", () => {
  nqQueens = solveNQueen(nqSize);
  renderNQueen();
});
initNQueen();

// ==================== 2. Blind Search Simulator (DFS & BFS) ====================
const blindPresets = {
  tree: {
    start: "A",
    defaultGoal: "K",
    nodes: {
      A: { x: 320, y: 40, label: "A" },
      B: { x: 140, y: 120, label: "B" },
      C: { x: 320, y: 120, label: "C" },
      D: { x: 500, y: 120, label: "D" },
      E: { x: 140, y: 205, label: "E" },
      F: { x: 320, y: 205, label: "F" },
      G: { x: 450, y: 205, label: "G" },
      H: { x: 550, y: 205, label: "H" },
      I: { x: 90, y: 295, label: "I" },
      J: { x: 190, y: 295, label: "J" },
      K: { x: 550, y: 295, label: "K" },
    },
    adj: {
      A: ["B", "C", "D"],
      B: ["E"],
      C: ["F"],
      D: ["G", "H"],
      E: ["I", "J"],
      F: [],
      G: [],
      H: ["K"],
      I: [],
      J: [],
      K: [],
    },
  },
  river: {
    start: "1",
    defaultGoal: "목표",
    nodes: {
      "1": { x: 320, y: 35, label: "초기(fswc|)" },
      "2": { x: 320, y: 100, label: "양 이동" },
      "3": { x: 320, y: 165, label: "농부 복귀" },
      "5": { x: 190, y: 230, label: "늑대 이동" },
      "6": { x: 450, y: 230, label: "양배추 이동" },
      "8": { x: 190, y: 295, label: "양 데려옴" },
      "12": { x: 320, y: 295, label: "양배추 이동" },
      "목표": { x: 480, y: 295, label: "목표(|fswc)" },
    },
    adj: {
      "1": ["2"],
      "2": ["3"],
      "3": ["5", "6"],
      "5": ["8"],
      "6": ["12"],
      "8": ["12"],
      "12": ["목표"],
      "목표": [],
    },
  },
  water: {
    start: "(0,0)",
    defaultGoal: "(4,0)",
    nodes: {
      "(0,0)": { x: 320, y: 35, label: "(0,0)" },
      "(5,0)": { x: 180, y: 105, label: "(5,0)" },
      "(0,3)": { x: 460, y: 105, label: "(0,3)" },
      "(2,3)": { x: 180, y: 185, label: "(2,3)" },
      "(3,0)": { x: 460, y: 185, label: "(3,0)" },
      "(2,0)": { x: 180, y: 265, label: "(2,0)" },
      "(3,3)": { x: 460, y: 265, label: "(3,3)" },
      "(0,2)": { x: 180, y: 330, label: "(0,2)" },
      "(5,2)": { x: 320, y: 330, label: "(5,2)" },
      "(4,3)": { x: 460, y: 330, label: "(4,3)" },
      "(4,0)": { x: 580, y: 330, label: "(4,0) 목표" },
    },
    adj: {
      "(0,0)": ["(5,0)", "(0,3)"],
      "(5,0)": ["(2,3)"],
      "(0,3)": ["(3,0)"],
      "(2,3)": ["(2,0)"],
      "(3,0)": ["(3,3)"],
      "(2,0)": ["(0,2)"],
      "(3,3)": [],
      "(0,2)": ["(5,2)"],
      "(5,2)": ["(4,3)"],
      "(4,3)": ["(4,0)"],
      "(4,0)": [],
    },
  },
};

let blindState = null;
let blindTimer = null;

function setupBlindGoalOptions() {
  const preset = blindPresets[document.getElementById("blind-preset").value];
  const sel = document.getElementById("blind-goal");
  sel.innerHTML = "";
  Object.keys(preset.nodes).forEach((k) => {
    const opt = document.createElement("option");
    opt.value = k;
    opt.textContent = preset.nodes[k].label;
    if (k === preset.defaultGoal) opt.selected = true;
    sel.appendChild(opt);
  });
}

function resetBlindSim() {
  clearInterval(blindTimer);
  blindTimer = null;
  document.getElementById("blind-play").textContent = "자동 재생";
  const presetKey = document.getElementById("blind-preset").value;
  const preset = blindPresets[presetKey];
  const algo = document.getElementById("blind-algo").value;
  const goal = document.getElementById("blind-goal").value;

  blindState = {
    preset,
    algo,
    goal,
    frontier: [preset.start],
    visited: [],
    current: null,
    done: false,
    found: false,
  };
  document.getElementById("blind-frontier-title").textContent =
    algo === "dfs" ? "대기 목록 (Stack - 후입선출)" : "대기 목록 (Queue - 선입선출)";
  document.getElementById("blind-explain").textContent =
    `시작 노드 '${preset.start}'이(가) 대기 목록에 있습니다. 다음 단계를 눌러 보세요.`;
  renderBlindSim();
}

function stepBlindSim() {
  if (!blindState || blindState.done) return;
  const { preset, algo, goal, frontier, visited } = blindState;

  if (frontier.length === 0) {
    blindState.done = true;
    document.getElementById("blind-explain").textContent = "탐색이 종료되었습니다. 목표 노드를 찾지 못했습니다.";
    renderBlindSim();
    return;
  }

  const node = algo === "dfs" ? frontier.pop() : frontier.shift();
  if (visited.includes(node)) {
    stepBlindSim();
    return;
  }

  blindState.current = node;
  visited.push(node);

  if (node === goal) {
    blindState.done = true;
    blindState.found = true;
    document.getElementById("blind-explain").textContent =
      `🎉 목표 '${preset.nodes[node].label}'에 도달했습니다! (총 ${visited.length}개 노드 방문)`;
    clearInterval(blindTimer);
    blindTimer = null;
    document.getElementById("blind-play").textContent = "자동 재생";
    renderBlindSim();
    return;
  }

  const children = preset.adj[node] || [];
  if (algo === "dfs") {
    for (let i = children.length - 1; i >= 0; i--) {
      if (!visited.includes(children[i])) frontier.push(children[i]);
    }
  } else {
    children.forEach((c) => {
      if (!visited.includes(c) && !frontier.includes(c)) frontier.push(c);
    });
  }

  document.getElementById("blind-explain").textContent =
    `노드 '${preset.nodes[node].label}' 방문 → 자식 노드 [${children.join(", ") || "없음"}]을(를) 대기 목록에 추가했습니다.`;
  renderBlindSim();
}

function renderBlindSim() {
  const { preset, frontier, visited, current, goal } = blindState;
  const svg = document.getElementById("blind-svg");
  let html = "";

  // Edges
  Object.entries(preset.adj).forEach(([u, list]) => {
    const p1 = preset.nodes[u];
    list.forEach((v) => {
      const p2 = preset.nodes[v];
      const bothVisited = visited.includes(u) && visited.includes(v);
      html += `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${bothVisited ? "#222222" : "#cbd5e1"}" stroke-width="${bothVisited ? 3 : 2}" />`;
    });
  });

  // Nodes
  Object.entries(preset.nodes).forEach(([id, n]) => {
    const isCur = id === current;
    const isVis = visited.includes(id);
    const isGoal = id === goal;
    let fill = "#ffffff";
    let stroke = "#94a3b8";
    let textFill = "#0f172a";

    if (isCur) {
      fill = "#f59e0b";
      stroke = "#b45309";
      textFill = "#ffffff";
    } else if (isVis) {
      fill = "#222222";
      stroke = "#000000";
      textFill = "#ffffff";
    } else if (isGoal) {
      fill = "#fff0f3";
      stroke = "#ff385c";
    }

    const r = n.label.length > 4 ? 26 : 20;
    html += `<g>
      <circle cx="${n.x}" cy="${n.y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2.5" />
      <text x="${n.x}" y="${n.y + 4}" text-anchor="middle" font-size="${n.label.length > 4 ? 10 : 13}" font-weight="700" fill="${textFill}">${n.label}</text>
    </g>`;
  });

  svg.innerHTML = html;

  const fEl = document.getElementById("blind-frontier");
  fEl.innerHTML = frontier.length
    ? frontier.map((x) => `<span class="token">${x}</span>`).join("")
    : `<span class="muted">비어 있음</span>`;

  const vEl = document.getElementById("blind-visited");
  vEl.innerHTML = visited.length
    ? visited
        .map((x) => `<span class="token ${x === current ? "active" : ""}">${x}</span>`)
        .join("")
    : `<span class="muted">아직 없음</span>`;
}

document.getElementById("blind-preset").addEventListener("change", () => {
  setupBlindGoalOptions();
  resetBlindSim();
});
document.getElementById("blind-algo").addEventListener("change", resetBlindSim);
document.getElementById("blind-goal").addEventListener("change", resetBlindSim);
document.getElementById("blind-step").addEventListener("click", stepBlindSim);
document.getElementById("blind-reset").addEventListener("click", resetBlindSim);
document.getElementById("blind-play").addEventListener("click", () => {
  if (blindTimer) {
    clearInterval(blindTimer);
    blindTimer = null;
    document.getElementById("blind-play").textContent = "자동 재생";
  } else {
    if (blindState.done) resetBlindSim();
    document.getElementById("blind-play").textContent = "일시정지";
    blindTimer = setInterval(stepBlindSim, 750);
  }
});

setupBlindGoalOptions();
resetBlindSim();

// ==================== 3. 8-Puzzle Hill Climbing ====================
const puzzleGoal = [1, 2, 3, 8, 0, 4, 7, 6, 5];
let puzzleState = [2, 8, 3, 1, 6, 4, 7, 0, 5];

function puzzleEval(state) {
  let score = 0;
  for (let i = 0; i < 9; i++) {
    if (state[i] !== 0 && state[i] === puzzleGoal[i]) score++;
  }
  return score;
}

function getPuzzleNeighbors(state) {
  const z = state.indexOf(0);
  const r = Math.floor(z / 3);
  const c = z % 3;
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];
  const res = [];
  dirs.forEach(([dr, dc]) => {
    const nr = r + dr;
    const nc = c + dc;
    if (nr >= 0 && nr < 3 && nc >= 0 && nc < 3) {
      const nz = nr * 3 + nc;
      const next = [...state];
      [next[z], next[nz]] = [next[nz], next[z]];
      res.push(next);
    }
  });
  return res;
}

function renderPuzzle() {
  const board = document.getElementById("puzzle-board");
  const goalEl = document.getElementById("puzzle-goal");
  board.innerHTML = "";
  goalEl.innerHTML = "";

  const z = puzzleState.indexOf(0);
  const zr = Math.floor(z / 3);
  const zc = z % 3;

  puzzleState.forEach((val, idx) => {
    const div = document.createElement("div");
    div.className = "p-tile";
    if (val === 0) {
      div.classList.add("empty");
    } else {
      div.textContent = val;
      if (val === puzzleGoal[idx]) div.classList.add("match");
      const r = Math.floor(idx / 3);
      const c = idx % 3;
      if (Math.abs(r - zr) + Math.abs(c - zc) === 1) {
        div.addEventListener("click", () => {
          [puzzleState[z], puzzleState[idx]] = [puzzleState[idx], puzzleState[z]];
          renderPuzzle();
        });
      }
    }
    board.appendChild(div);
  });

  puzzleGoal.forEach((val) => {
    const div = document.createElement("div");
    div.className = "p-tile" + (val === 0 ? " empty" : " match");
    if (val !== 0) div.textContent = val;
    goalEl.appendChild(div);
  });

  const score = puzzleEval(puzzleState);
  document.getElementById("puzzle-score").textContent = `${score} / 8`;
  if (score === 8) {
    document.getElementById("puzzle-msg").textContent = "🎉 목표 상태에 도달했습니다!";
  }
}

document.getElementById("puzzle-hc-step").addEventListener("click", () => {
  const curScore = puzzleEval(puzzleState);
  if (curScore === 8) return;
  const neighbors = getPuzzleNeighbors(puzzleState);
  let best = null;
  let bestScore = curScore;
  neighbors.forEach((nb) => {
    const s = puzzleEval(nb);
    if (s > bestScore) {
      bestScore = s;
      best = nb;
    }
  });
  if (best) {
    puzzleState = best;
    document.getElementById("puzzle-msg").textContent =
      `평가 함숫값이 ${curScore} → ${bestScore}(으)로 증가하는 방향으로 이동했습니다.`;
    renderPuzzle();
  } else {
    document.getElementById("puzzle-msg").textContent =
      `⚠️ 더 높은 평가 함숫값(현재 ${curScore})을 가진 이웃이 없어 지역 최적해에서 탐색이 멈췄습니다!`;
  }
});

document.getElementById("puzzle-local-opt").addEventListener("click", () => {
  puzzleState = [1, 2, 3, 7, 8, 4, 6, 0, 5];
  document.getElementById("puzzle-msg").textContent =
    "지역 최적해 함정 상태입니다. ‘언덕 등반 1단계 실행’을 누르면 더 나아지는 수가 없어 멈추는 현상을 확인할 수 있습니다.";
  renderPuzzle();
});

document.getElementById("puzzle-reset").addEventListener("click", () => {
  puzzleState = [2, 8, 3, 1, 6, 4, 7, 0, 5];
  document.getElementById("puzzle-msg").textContent =
    "교과서 [그림 I-14] 초기 상태입니다. 빈칸 주변 타일을 클릭하거나 언덕 등반을 실행해 보세요.";
  renderPuzzle();
});

renderPuzzle();

// ==================== 4. Best First vs A* (Busan -> Seoul) ====================
const routeNodes = {
  부산: { x: 520, y: 330, h: 4.5 },
  대구: { x: 455, y: 260, h: 3.2 },
  상주: { x: 380, y: 195, h: 2.4 },
  대전: { x: 250, y: 205, h: 1.8 },
  음성: { x: 315, y: 120, h: 1.5 },
  천안: { x: 185, y: 135, h: 1.0 },
  서울: { x: 170, y: 45, h: 0.0 },
};

const routeEdges = [
  ["부산", "대구", 1.5],
  ["부산", "상주", 2.5],
  ["대구", "대전", 1.5],
  ["대구", "상주", 1.0],
  ["상주", "대전", 1.5],
  ["상주", "음성", 2.0],
  ["대전", "천안", 0.8],
  ["대전", "음성", 1.2],
  ["음성", "서울", 2.2],
  ["천안", "서울", 1.0],
];

let routeState = null;

function resetRouteSim() {
  const algo = document.getElementById("route-algo").value;
  routeState = {
    algo,
    open: [{ id: "부산", g: 0, h: 4.5, f: algo === "best" ? 4.5 : 4.5, parent: null }],
    close: [],
    done: false,
    parentMap: {},
  };
  document.getElementById("route-explain").textContent =
    "출발지 ‘부산’이 Open 리스트에 있습니다. ‘다음 단계’를 눌러 탐색을 진행하세요.";
  renderRouteSim();
}

function stepRouteSim() {
  if (!routeState || routeState.done || routeState.open.length === 0) return;
  const { algo, open, close, parentMap } = routeState;

  open.sort((a, b) => a.f - b.f);
  const current = open.shift();
  close.push(current.id);
  parentMap[current.id] = current.parent;

  if (current.id === "서울") {
    routeState.done = true;
    const path = [];
    let cur = "서울";
    while (cur) {
      path.unshift(cur);
      cur = parentMap[cur];
    }
    document.getElementById("route-explain").textContent =
      `🎉 목표 ‘서울’에 도달! 최종 경로: ${path.join(" → ")} (총 이동 비용 g=${current.g.toFixed(1)})`;
    renderRouteSim(path);
    return;
  }

  const neighbors = [];
  routeEdges.forEach(([u, v, w]) => {
    if (u === current.id) neighbors.push({ id: v, w });
    else if (v === current.id) neighbors.push({ id: u, w });
  });

  neighbors.forEach(({ id, w }) => {
    if (close.includes(id)) return;
    const g = current.g + w;
    const h = routeNodes[id].h;
    const f = algo === "best" ? h : g + h;
    const existing = open.find((item) => item.id === id);
    if (!existing) {
      open.push({ id, g, h, f, parent: current.id });
    } else if (f < existing.f) {
      existing.g = g;
      existing.f = f;
      existing.parent = current.id;
    }
  });

  open.sort((a, b) => a.f - b.f);
  document.getElementById("route-explain").textContent =
    `‘${current.id}’ 선택 (Close 이동) → 인접 도시들을 평가 함수로 계산해 Open 리스트를 갱신했습니다.`;
  renderRouteSim();
}

function renderRouteSim(finalPath = []) {
  const svg = document.getElementById("route-svg");
  let html = "";

  routeEdges.forEach(([u, v, w]) => {
    const p1 = routeNodes[u];
    const p2 = routeNodes[v];
    const inPath =
      finalPath.length > 0 &&
      finalPath.some((city, i) => i < finalPath.length - 1 && ((finalPath[i] === u && finalPath[i + 1] === v) || (finalPath[i] === v && finalPath[i + 1] === u)));
    html += `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${inPath ? "#222222" : "#cbd5e1"}" stroke-width="${inPath ? 4 : 2}" />`;
    const mx = (p1.x + p2.x) / 2;
    const my = (p1.y + p2.y) / 2;
    html += `<rect x="${mx - 14}" y="${my - 9}" width="28" height="18" rx="4" fill="#ffffff" stroke="#e2e8f0" />`;
    html += `<text x="${mx}" y="${my + 4}" text-anchor="middle" font-size="11" fill="#475569">${w}</text>`;
  });

  Object.entries(routeNodes).forEach(([id, n]) => {
    const inClose = routeState.close.includes(id);
    const inOpen = routeState.open.some((o) => o.id === id);
    let fill = "#ffffff";
    let stroke = "#94a3b8";
    let textFill = "#0f172a";

    if (inClose) {
      fill = "#222222";
      stroke = "#000000";
      textFill = "#ffffff";
    } else if (inOpen) {
      fill = "#fef3c7";
      stroke = "#d97706";
    }

    html += `<g>
      <circle cx="${n.x}" cy="${n.y}" r="22" fill="${fill}" stroke="${stroke}" stroke-width="2.5" />
      <text x="${n.x}" y="${n.y + 4}" text-anchor="middle" font-size="12" font-weight="700" fill="${textFill}">${id}</text>
      <text x="${n.x + 26}" y="${n.y + 4}" font-size="11" fill="#ff385c" font-weight="600">h=${n.h}</text>
    </g>`;
  });
  svg.innerHTML = html;

  const openEl = document.getElementById("route-open");
  openEl.innerHTML = routeState.open.length
    ? routeState.open
        .map(
          (o, idx) =>
            `<div class="list-row ${idx === 0 ? "best" : ""}"><span>${o.id} (←${o.parent || "시작"})</span><span>f=${o.f.toFixed(1)} (g=${o.g.toFixed(1)}, h=${o.h})</span></div>`
        )
        .join("")
    : `<span class="muted">비어 있음</span>`;

  const closeEl = document.getElementById("route-close");
  closeEl.innerHTML = routeState.close.length
    ? routeState.close.map((c) => `<span class="token">${c}</span>`).join("")
    : `<span class="muted">아직 없음</span>`;
}

document.getElementById("route-algo").addEventListener("change", resetRouteSim);
document.getElementById("route-step").addEventListener("click", stepRouteSim);
document.getElementById("route-reset").addEventListener("click", resetRouteSim);
resetRouteSim();

// ==================== 5. Minimax Tic-Tac-Toe ====================
let tttBoard = Array(9).fill(null);
let tttOver = false;

function checkWinner(b) {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6],
  ];
  for (const [a, c, d] of lines) {
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
  }
  return b.every(Boolean) ? "draw" : null;
}

function minimax(b, isMax) {
  const w = checkWinner(b);
  if (w === "X") return 1;
  if (w === "O") return -1;
  if (w === "draw") return 0;

  let best = isMax ? -Infinity : Infinity;
  for (let i = 0; i < 9; i++) {
    if (!b[i]) {
      b[i] = isMax ? "X" : "O";
      const val = minimax(b, !isMax);
      b[i] = null;
      best = isMax ? Math.max(best, val) : Math.min(best, val);
    }
  }
  return best;
}

function getMoveScores(b) {
  const scores = {};
  for (let i = 0; i < 9; i++) {
    if (!b[i]) {
      b[i] = "X";
      scores[i] = minimax(b, false);
      b[i] = null;
    }
  }
  return scores;
}

function renderTTT(scores = {}) {
  const el = document.getElementById("ttt-board");
  const showScores = document.getElementById("ttt-show-scores").checked;
  el.innerHTML = "";
  tttBoard.forEach((cell, idx) => {
    const div = document.createElement("div");
    div.className = "ttt-cell" + (cell === "O" ? " o" : cell === "X" ? " x" : "");
    div.textContent = cell || "";
    if (!cell && showScores && scores[idx] !== undefined) {
      const tag = document.createElement("span");
      tag.className = "ttt-score-tag";
      tag.textContent = `점수:${scores[idx] > 0 ? "+1" : scores[idx]}`;
      div.appendChild(tag);
    }
    div.addEventListener("click", () => {
      if (tttOver || tttBoard[idx]) return;
      tttBoard[idx] = "O";
      let w = checkWinner(tttBoard);
      if (w) {
        finishTTT(w);
        return;
      }
      const aiScores = getMoveScores(tttBoard);
      let bestMove = -1;
      let bestVal = -Infinity;
      Object.entries(aiScores).forEach(([m, s]) => {
        if (s > bestVal) {
          bestVal = s;
          bestMove = parseInt(m, 10);
        }
      });
      if (bestMove >= 0) tttBoard[bestMove] = "X";
      w = checkWinner(tttBoard);
      if (w) {
        finishTTT(w);
      } else {
        renderTTT(getMoveScores(tttBoard));
      }
    });
    el.appendChild(div);
  });
}

function finishTTT(w) {
  tttOver = true;
  const st = document.getElementById("ttt-status");
  if (w === "X") st.textContent = "AI(X) 승리!";
  else if (w === "O") st.textContent = "당신(O) 승리!";
  else st.textContent = "무승부! (미니맥스 최적 플레이)";
  renderTTT();
}

document.getElementById("ttt-reset").addEventListener("click", () => {
  tttBoard = Array(9).fill(null);
  tttOver = false;
  document.getElementById("ttt-status").textContent = "당신(O)의 차례입니다";
  renderTTT();
});
document.getElementById("ttt-show-scores").addEventListener("change", () => {
  renderTTT(tttOver ? {} : getMoveScores(tttBoard));
});
renderTTT();

// ==================== 6. Semantic Network (p. 42) ====================
const semNodes = {
  백성사랑: { x: 110, y: 70 },
  세종대왕: { x: 110, y: 200 },
  집현전: { x: 320, y: 200 },
  학술연구기관: { x: 320, y: 70 },
  훈민정음: { x: 520, y: 200 },
  한글: { x: 520, y: 70 },
};

const semEdges = [
  { from: "세종대왕", to: "백성사랑", rel: "has", code: "has(세종대왕, 백성사랑)" },
  { from: "세종대왕", to: "집현전", rel: "cowork", code: "cowork(세종대왕, 집현전)" },
  { from: "집현전", to: "학술연구기관", rel: "is_a", code: "is_a(집현전, 학술연구기관)" },
  { from: "집현전", to: "훈민정음", rel: "make", code: "make(집현전, 훈민정음)" },
  { from: "훈민정음", to: "한글", rel: "is_a", code: "is_a(훈민정음, 한글)" },
];

function renderSemantic(selectedIdx = -1) {
  const svg = document.getElementById("semantic-svg");
  let html = `<defs><marker id="arrow" viewBox="0 0 10 10" refX="26" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b"/></marker></defs>`;

  semEdges.forEach((e, idx) => {
    const p1 = semNodes[e.from];
    const p2 = semNodes[e.to];
    const active = idx === selectedIdx;
    html += `<g style="cursor:pointer" onclick="selectSemantic(${idx})">
      <line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${active ? "#222222" : "#94a3b8"}" stroke-width="${active ? 3.5 : 2}" marker-end="url(#arrow)" />
      <rect x="${(p1.x + p2.x) / 2 - 28}" y="${(p1.y + p2.y) / 2 - 11}" width="56" height="22" rx="6" fill="${active ? "#222222" : "#f1f5f9"}" />
      <text x="${(p1.x + p2.x) / 2}" y="${(p1.y + p2.y) / 2 + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="${active ? "#fff" : "#334155"}">${e.rel}</text>
    </g>`;
  });

  Object.entries(semNodes).forEach(([name, p]) => {
    html += `<g>
      <rect x="${p.x - 52}" y="${p.y - 20}" width="104" height="40" rx="20" fill="#ffffff" stroke="#222222" stroke-width="2" />
      <text x="${p.x}" y="${p.y + 5}" text-anchor="middle" font-size="13" font-weight="700" fill="#0f172a">${name}</text>
    </g>`;
  });
  svg.innerHTML = html;
}

window.selectSemantic = function (idx) {
  renderSemantic(idx);
  const lines = semEdges.map((e, i) => (i === idx ? `▶ ${e.code}  <-- 선택됨` : `  ${e.code}`));
  document.getElementById("semantic-code").textContent = lines.join("\n");
};
renderSemantic();

// ==================== 7. Propositional Logic & Liar Puzzle ====================
function updateTruthTable() {
  const p = document.getElementById("prop-p").value === "1";
  const q = document.getElementById("prop-q").value === "1";
  const rows = [
    ["~p", "신호등이 초록색이 아니다.", !p],
    ["p ∧ q", "신호등이 초록색이고 자동차가 전진한다.", p && q],
    ["p ∨ q", "신호등이 초록색이거나 자동차가 전진한다.", p || q],
    ["p → q", "신호등이 초록색이면 자동차가 전진한다.", !p || q],
    ["p ↔ q", "신호등이 초록색일 때만 자동차가 전진한다.", p === q],
  ];
  const tbody = document.querySelector("#truth-table tbody");
  tbody.innerHTML = rows
    .map(
      ([sym, desc, val]) =>
        `<tr><td><code>${sym}</code></td><td style="text-align:left">${desc}</td><td class="${val ? "val-true" : "val-false"}">${val ? "참 (T)" : "거짓 (F)"}</td></tr>`
    )
    .join("");
}

document.getElementById("prop-p").addEventListener("change", updateTruthTable);
document.getElementById("prop-q").addEventListener("change", updateTruthTable);
updateTruthTable();

document.querySelectorAll(".liar-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const person = btn.dataset.person;
    const fb = document.getElementById("liar-feedback");
    if (person === "유미") {
      fb.className = "feedback-msg ok";
      fb.textContent =
        "정답입니다! 유미만 거짓말을 하면 진철·승우·서연의 말이 모두 참이 되어 '단 1명만 거짓말' 조건을 만족합니다.";
    } else {
      fb.className = "feedback-msg bad";
      fb.textContent = `${person}이(가) 거짓말쟁이라고 가정하면 모순이 생기거나 거짓말쟁이가 2명 이상이 됩니다. 다시 추론해 보세요!`;
    }
  });
});

// ==================== 8. Tennis Dataset (pp. 46~47) ====================
const tennisData = [
  [1, "맑음", "높음", "높음", "약함", "No"],
  [2, "맑음", "높음", "높음", "강함", "No"],
  [3, "흐림", "높음", "높음", "약함", "Yes"],
  [4, "비", "적당", "높음", "약함", "Yes"],
  [5, "비", "낮음", "보통", "약함", "Yes"],
  [6, "비", "낮음", "보통", "강함", "No"],
  [7, "흐림", "낮음", "보통", "강함", "Yes"],
  [8, "맑음", "적당", "높음", "약함", "No"],
  [9, "맑음", "낮음", "보통", "약함", "Yes"],
  [10, "비", "적당", "보통", "약함", "Yes"],
  [11, "맑음", "적당", "보통", "강함", "Yes"],
  [12, "흐림", "적당", "높음", "강함", "Yes"],
  [13, "흐림", "높음", "보통", "약함", "Yes"],
  [14, "비", "적당", "높음", "강함", "No"],
];

document.querySelector("#tennis-table tbody").innerHTML = tennisData
  .map(
    (r) =>
      `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td><td class="${r[5] === "Yes" ? "val-true" : "val-false"}">${r[5]}</td></tr>`
  )
  .join("");

function evaluateTennis() {
  const w = document.getElementById("t-weather").value;
  const h = document.getElementById("t-humidity").value;
  const wind = document.getElementById("t-wind").value;
  const canPlay = w === "흐림" || (w === "맑음" && h === "보통") || (w === "비" && wind === "약함");
  const res = document.getElementById("tennis-result");
  res.className = `tennis-result ${canPlay ? "yes" : "no"}`;
  res.textContent = canPlay
    ? "✅ 추론 결과: 테니스 경기를 합니다! (Yes)"
    : "❌ 추론 결과: 테니스 경기를 하지 않습니다. (No)";
}

["t-weather", "t-temp", "t-humidity", "t-wind"].forEach((id) => {
  document.getElementById(id).addEventListener("change", evaluateTennis);
});
evaluateTennis();

// ==================== 9. Summary Activities & Quiz ====================
const suppNodes = {
  A: { x: 210, y: 30 },
  B: { x: 110, y: 90 },
  C: { x: 310, y: 90 },
  D: { x: 60, y: 150 },
  E: { x: 155, y: 150 },
  F: { x: 265, y: 150 },
  G: { x: 360, y: 150 },
  H: { x: 35, y: 200 },
  I: { x: 90, y: 200 },
  J: { x: 265, y: 200 },
};
const suppEdges = [
  ["A", "B"], ["A", "C"], ["B", "D"], ["B", "E"],
  ["C", "F"], ["C", "G"], ["D", "H"], ["D", "I"], ["F", "J"],
];
let suppInput = [];

function renderSuppTree() {
  const svg = document.getElementById("supp-svg");
  let html = "";
  suppEdges.forEach(([u, v]) => {
    html += `<line x1="${suppNodes[u].x}" y1="${suppNodes[u].y}" x2="${suppNodes[v].x}" y2="${suppNodes[v].y}" stroke="#cbd5e1" stroke-width="2" />`;
  });
  Object.entries(suppNodes).forEach(([id, p]) => {
    const picked = suppInput.includes(id);
    const fill = picked ? "#222222" : id === "E" ? "#fff0f3" : "#ffffff";
    const textFill = picked ? "#ffffff" : "#0f172a";
    html += `<g style="cursor:pointer" onclick="pickSuppNode('${id}')">
      <circle cx="${p.x}" cy="${p.y}" r="16" fill="${fill}" stroke="#222222" stroke-width="2" />
      <text x="${p.x}" y="${p.y + 4}" text-anchor="middle" font-size="12" font-weight="700" fill="${textFill}">${id}</text>
    </g>`;
  });
  svg.innerHTML = html;
  document.getElementById("supp-answer").textContent = suppInput.length ? suppInput.join(" → ") : "-";
}

window.pickSuppNode = function (id) {
  if (suppInput.includes(id)) return;
  suppInput.push(id);
  renderSuppTree();
  const mode = document.getElementById("supp-mode").value;
  const expected = mode === "bfs" ? ["A", "B", "C", "D", "E"] : ["A", "B", "D", "H", "I", "E"];
  const fb = document.getElementById("supp-feedback");
  if (id === "E") {
    const ok = JSON.stringify(suppInput) === JSON.stringify(expected);
    fb.className = `feedback-msg ${ok ? "ok" : "bad"}`;
    fb.textContent = ok
      ? `정답입니다! (${expected.join(" → ")})`
      : `아쉽습니다! 올바른 ${mode.toUpperCase()} 순서는 [${expected.join(" → ")}]입니다.`;
  }
};

document.getElementById("supp-reset").addEventListener("click", () => {
  suppInput = [];
  document.getElementById("supp-feedback").textContent = "";
  renderSuppTree();
});
document.getElementById("supp-mode").addEventListener("change", () => {
  suppInput = [];
  document.getElementById("supp-feedback").textContent = "";
  renderSuppTree();
});
renderSuppTree();

document.getElementById("adv-check").addEventListener("click", () => {
  const selects = document.querySelectorAll(".adv-select");
  let correct = 0;
  selects.forEach((s) => {
    if (s.value === s.dataset.ans) correct++;
  });
  const fb = document.getElementById("adv-feedback");
  fb.className = `feedback-msg ${correct === 3 ? "ok" : "bad"}`;
  fb.textContent =
    correct === 3
      ? "🎉 3문항 모두 정확하게 변환했습니다!"
      : `${correct} / 3 맞았습니다. 전칭 기호(∀x)와 존재 기호(∃x)의 차이를 다시 확인해 보세요.`;
});

// ==================== 9-B. pp. 48~49 Unit Summary Auto-Graded Quiz ====================
const quizQuestions = [
  {
    tag: "p.48 지식·이해",
    type: "choice",
    q: "1. 맹목적 탐색과 정보 이용 탐색의 가장 핵심적인 차이점으로 옳은 것은?",
    opts: [
      "맹목적 탐색은 트리 구조만, 정보 이용 탐색은 그래프 구조만 사용한다.",
      "맹목적 탐색은 상태 공간 정보 없이 규칙대로 탐색하고, 정보 이용 탐색은 평가 함수(휴리스틱) 등 상태 공간 정보를 활용한다.",
      "맹목적 탐색은 항상 최적해를 찾지만, 정보 이용 탐색은 해답을 찾지 못한다.",
      "정보 이용 탐색은 스택(Stack)만 사용하고 큐(Queue)는 사용하지 않는다.",
    ],
    ans: 1,
    explain: "맹목적 탐색(DFS·BFS)은 추가 정보 없이 정해진 순서대로 탐색하며, 정보 이용 탐색(HCS·최상 우선·A*)은 평가 함수를 활용해 목표에 유리한 경로를 우선 탐색합니다.",
  },
  {
    tag: "p.48 과정·기능",
    type: "choice",
    q: "2. 틱택토(Tic-Tac-Toe)와 같은 대전 게임에서 미니맥스(Minimax) 알고리즘의 원리로 옳은 것은?",
    opts: [
      "나(MAX)는 점수를 최대화하는 수를 선택하고, 상대(MIN)는 나의 점수를 최소화하는 수를 선택한다고 가정한다.",
      "상대방의 수와 상관없이 무작위로 빈 칸을 선택한다.",
      "항상 게임 트리의 가장 깊은 리프 노드까지 가지 않고 첫 번째 칸만 선택한다.",
      "나와 상대 모두 점수를 0으로 만드는 수만 고른다.",
    ],
    ans: 0,
    explain: "게임 트리에서 MAX는 자신의 이익(점수)을 최대화하고, MIN은 MAX의 이익을 최소화하는 최선의 응수를 둔다고 가정해 승리 전략을 탐색합니다.",
  },
  {
    tag: "p.48 가치·태도",
    type: "choice",
    q: "3. 인공지능이 복잡한 문제를 해결할 때 ‘탐색’과 ‘추론’이 중요한 이유로 가장 적절한 것은?",
    opts: [
      "하드웨어의 전력 소모를 0으로 줄여 주기 때문이다.",
      "수많은 경우의 수에서 목표에 도달하는 경로를 찾고(탐색), 규칙과 사실을 바탕으로 새로운 지식을 이끌어 내기(추론) 때문이다.",
      "데이터 없이도 이미지를 자동으로 그려 주기 때문이다.",
      "모든 문제를 단 한 번의 연산으로 무조건 해결하기 때문이다.",
    ],
    ans: 1,
    explain: "내비게이션의 길 찾기(탐색)와 자율주행·진단 시스템의 상황 판단(추론)처럼 탐색과 추론은 지능적 문제 해결의 핵심 원리입니다.",
  },
  {
    tag: "p.49 보충 · 단답형",
    type: "text",
    q: "4. [p.49 보충] 위 ‘선택 활동 [보충]’ 트리(A~J, 목표 E, 알파벳순 분기)에서 너비 우선 탐색(BFS)의 방문 순서를 순서대로 입력하세요. (예: A,B,C,D,E 또는 ABCDE)",
    ansText: "ABCDE",
    displayAns: "A → B → C → D → E",
    explain: "BFS는 같은 깊이(레벨)의 노드를 왼쪽(알파벳순)부터 탐색하므로 깊이 0(A) → 깊이 1(B, C) → 깊이 2(D, E) 순으로 방문해 E에서 종료됩니다.",
  },
  {
    tag: "p.49 보충 · 단답형",
    type: "text",
    q: "5. [p.49 보충] 같은 트리(A~J, 목표 E, 알파벳순 분기)에서 깊이 우선 탐색(DFS)의 방문 순서를 순서대로 입력하세요. (예: A,B,D,H,I,E 또는 ABDHIE)",
    ansText: "ABDHIE",
    displayAns: "A → B → D → H → I → E",
    explain: "DFS는 한 갈래를 끝까지 탐색한 뒤 되돌아오므로 A → B → D → H → (복귀) → I → (복귀) → E 순으로 방문합니다.",
  },
  {
    tag: "p.49 심화",
    type: "choice",
    q: "6. [p.49 심화] 자연어 문장 “모든 사자는 포유류이다.”를 술어 논리로 바르게 표현한 것은?",
    opts: [
      "∃x {lion(x) ∧ mammal(x)}",
      "∀x {lion(x) → mammal(x)}",
      "∀x {mammal(x) → lion(x)}",
      "lion(x) ↔ mammal(x)",
    ],
    ans: 1,
    explain: "‘모든(∀x)’ 대상 x에 대해 ‘x가 사자이면(→) x는 포유류이다’이므로 ∀x {lion(x) → mammal(x)}가 맞습니다.",
  },
  {
    tag: "p.49 심화",
    type: "choice",
    q: "7. [p.49 심화] “심바는 사자이다.”와 “어떤 사자는 초원에 산다.”의 술어 논리 표현이 바르게 짝지어진 것은?",
    opts: [
      "lion(Simba)  /  ∃x {lion(x) ∧ live_in_grassland(x)}",
      "∀x lion(Simba)  /  ∀x {lion(x) → live_in_grassland(x)}",
      "mammal(Simba)  /  ∃x {lion(x) → live_in_grassland(x)}",
      "lion(Simba)  /  ~live_in_grassland(Simba)",
    ],
    ans: 0,
    explain: "특정 개체 ‘심바’는 상수로 lion(Simba)라 쓰고, ‘어떤 사자(∃x)’가 초원에 산다는 것은 존재 기호와 논리곱(∧)으로 ∃x {lion(x) ∧ live_in_grassland(x)}로 표현합니다.",
  },
  {
    tag: "p.48~49 종합 · OX",
    type: "choice",
    q: "8. [OX 퀴즈] “언덕 등반 탐색(HCS)은 항상 전역 최적해(가장 좋은 해답)를 찾아내며, 지역 최적해에 멈추지 않는다.”",
    opts: ["O (맞다)", "X (틀리다)"],
    ans: 1,
    explain: "X(틀리다): 언덕 등반 탐색은 현재보다 더 좋은 이웃만 따라가므로, 목표가 아닌 중간 봉우리(지역 최적해)에서 탐색이 멈출 수 있습니다.",
  },
];

function renderQuiz() {
  const container = document.getElementById("quiz-container");
  container.innerHTML = quizQuestions
    .map((item, qi) => {
      const body =
        item.type === "choice"
          ? `<div class="quiz-opts">
              ${item.opts
                .map(
                  (opt, oi) =>
                    `<label><input type="radio" name="q${qi}" value="${oi}" /> ${opt}</label>`
                )
                .join("")}
            </div>`
          : `<input type="text" class="quiz-text-input" id="q-text-${qi}" placeholder="알파벳 순서를 입력하세요 (예: A, B, C...)" autocomplete="off" />`;

      return `
        <div class="quiz-q" id="quiz-card-${qi}">
          <div class="quiz-q-head">
            <span class="quiz-tag">${item.tag}</span>
            <span class="quiz-status-pill" id="quiz-pill-${qi}" hidden></span>
          </div>
          <h4>${item.q}</h4>
          ${body}
          <div class="quiz-explain" id="quiz-exp-${qi}" hidden></div>
        </div>`;
    })
    .join("");

  container.querySelectorAll("input").forEach((inp) => {
    inp.addEventListener("input", updateQuizProgress);
    inp.addEventListener("change", updateQuizProgress);
  });
  updateQuizProgress();
}

function updateQuizProgress() {
  let answered = 0;
  quizQuestions.forEach((item, qi) => {
    if (item.type === "choice") {
      if (document.querySelector(`input[name="q${qi}"]:checked`)) answered++;
    } else {
      const v = document.getElementById(`q-text-${qi}`)?.value.trim();
      if (v) answered++;
    }
  });
  document.getElementById("quiz-answered-count").textContent = `풀이 ${answered} / ${quizQuestions.length}`;
}

function normalizeSeq(str) {
  return (str || "").toUpperCase().replace(/[^A-Z]/g, "");
}

// 배포한 Google Apps Script 웹 앱 URL (.../exec)을 아래에 입력하세요.
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbw9vvxvj-O2G-i91qkwD1hrZme3rJfYNxaeBMDxM5zkOxHNPVbCqNbGObEfghD0LMmN/exec";

document.getElementById("quiz-grade").addEventListener("click", async () => {
  const idInput = document.getElementById("quiz-student-id");
  const nameInput = document.getElementById("quiz-student-name");
  const statusEl = document.getElementById("quiz-submit-status");

  const studentId = idInput.value.trim();
  const studentName = nameInput.value.trim();

  if (!studentId || !studentName) {
    statusEl.hidden = false;
    statusEl.className = "feedback-msg bad";
    statusEl.textContent = "학번과 이름을 모두 입력한 뒤 제출해 주세요.";
    (!studentId ? idInput : nameInput).focus();
    return;
  }

  let correctCount = 0;
  const answerDetails = [];

  quizQuestions.forEach((item, qi) => {
    const card = document.getElementById(`quiz-card-${qi}`);
    const pill = document.getElementById(`quiz-pill-${qi}`);
    const exp = document.getElementById(`quiz-exp-${qi}`);
    let isCorrect = false;
    let studentAnswerText = "(미입력)";

    if (item.type === "choice") {
      const checked = document.querySelector(`input[name="q${qi}"]:checked`);
      if (checked) {
        const idx = parseInt(checked.value, 10);
        studentAnswerText = item.opts[idx] || "";
        isCorrect = idx === item.ans;
      }
    } else {
      const val = document.getElementById(`q-text-${qi}`)?.value.trim() || "";
      if (val) studentAnswerText = val;
      isCorrect = normalizeSeq(val) === item.ansText;
    }

    card.classList.remove("correct", "wrong");
    card.classList.add(isCorrect ? "correct" : "wrong");
    pill.hidden = false;
    pill.className = `quiz-status-pill ${isCorrect ? "ok" : "bad"}`;
    pill.textContent = isCorrect ? "O 정답" : "X 오답";

    const ansLabel =
      item.type === "choice" ? item.opts[item.ans] : item.displayAns;
    exp.hidden = false;
    exp.innerHTML = `<strong>정답:</strong> ${ansLabel}<br/><strong>해설:</strong> ${item.explain}`;

    if (isCorrect) correctCount++;
    answerDetails.push({
      tag: item.tag,
      studentAnswer: studentAnswerText,
      correctAnswer: ansLabel,
      isCorrect,
    });
  });

  const score = Math.round((correctCount / quizQuestions.length) * 100);
  const rec =
    score >= 80
      ? "우수합니다! 48쪽 ‘내 실력 점검하기’ 기준에 따라 49쪽 [심화] 활동을 완벽히 소화했어요."
      : "수고했어요! 틀린 문항의 해설을 확인하고 49쪽 [보충] 활동과 모션그래픽으로 다시 복습해 보세요.";

  const report = document.getElementById("quiz-report");
  report.hidden = false;
  report.innerHTML = `
    <div class="quiz-report-meta">
      <strong>${studentId} ${studentName}님의 48~49쪽 단원정리 자동 채점 결과</strong>
      <div class="quiz-report-score">${score}점 <span style="font-size:16px;color:var(--ink);font-weight:600">(${correctCount} / ${quizQuestions.length}문항 정답)</span></div>
    </div>
    <div class="quiz-report-rec">${rec}</div>
  `;

  if (!APPS_SCRIPT_URL) {
    statusEl.hidden = false;
    statusEl.className = "feedback-msg ok";
    statusEl.textContent =
      "자동 채점이 완료되었습니다. (구글 드라이브 자동 저장을 활성화하려면 app.js의 APPS_SCRIPT_URL에 배포된 웹 앱 URL을 입력하세요.)";
    return;
  }

  statusEl.hidden = false;
  statusEl.className = "feedback-msg";
  statusEl.textContent = "구글 드라이브 work12 폴더에 결과 시트를 생성하는 중...";

  try {
    const res = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        studentId,
        studentName,
        score,
        correctCount,
        totalQuestions: quizQuestions.length,
        submittedAt: new Date().toLocaleString("ko-KR"),
        answers: answerDetails,
      }),
    });
    const data = await res.json();
    if (data.ok) {
      statusEl.className = "feedback-msg ok";
      statusEl.innerHTML = `✅ 구글 드라이브 <code>work12</code> 폴더에 <strong>${data.fileName}</strong> 시트가 생성되었습니다!`;
    } else {
      throw new Error(data.error || "저장 실패");
    }
  } catch (err) {
    statusEl.className = "feedback-msg bad";
    statusEl.textContent = `⚠️ 채점은 완료되었으나 구글 시트 저장 중 오류가 발생했습니다: ${err.message}`;
  }
});

document.getElementById("quiz-reset").addEventListener("click", () => {
  const report = document.getElementById("quiz-report");
  const statusEl = document.getElementById("quiz-submit-status");
  report.hidden = true;
  report.innerHTML = "";
  statusEl.hidden = true;
  statusEl.textContent = "";
  renderQuiz();
});

renderQuiz();

// ==================== 10. Motion Graphic Summary (5 Scenes) ====================
const mgScenes = [
  {
    caption: "인공지능은 수많은 경우의 수에서 해답을 찾는 ‘탐색’과, 규칙·사실로 새 지식을 도출하는 ‘추론’으로 문제를 해결합니다.",
    render: () => `
      <text x="400" y="42" text-anchor="middle" fill="#5eead4" font-size="18" font-weight="800" class="mg-anim-slide">I-2. 탐색(Search)과 추론(Reasoning)</text>
      <!-- Left: Search -->
      <g class="mg-anim-pop" style="animation-delay:0.15s">
        <rect x="65" y="75" width="290" height="190" rx="16" fill="rgba(15,118,110,0.22)" stroke="#2dd4bf" stroke-width="2"/>
        <text x="210" y="108" text-anchor="middle" fill="#99f6e4" font-size="16" font-weight="700">🔍 탐색 (Search)</text>
        <path d="M 105 215 Q 165 130 225 180 T 315 135" fill="none" stroke="#2dd4bf" stroke-width="4" stroke-linecap="round" class="mg-anim-draw"/>
        <circle cx="105" cy="215" r="8" fill="#fbbf24"/>
        <circle cx="315" cy="135" r="10" fill="#34d399" class="mg-anim-pulse"/>
        <text x="105" y="242" text-anchor="middle" fill="#cbd5e1" font-size="12">출발</text>
        <text x="315" y="118" text-anchor="middle" fill="#6ee7b7" font-size="12" font-weight="700">목표</text>
        <text x="210" y="248" text-anchor="middle" fill="#e2e8f0" font-size="13">상태 공간에서 최적 경로 찾기</text>
      </g>
      <!-- Plus / Link -->
      <circle cx="400" cy="170" r="22" fill="#ff385c" class="mg-anim-pop" style="animation-delay:0.35s"/>
      <text x="400" y="177" text-anchor="middle" fill="#ffffff" font-size="22" font-weight="800">+</text>
      <!-- Right: Reasoning -->
      <g class="mg-anim-pop" style="animation-delay:0.45s">
        <rect x="445" y="75" width="290" height="190" rx="16" fill="rgba(79,70,229,0.22)" stroke="#818cf8" stroke-width="2"/>
        <text x="590" y="108" text-anchor="middle" fill="#c7d2fe" font-size="16" font-weight="700">⚖️ 추론 (Reasoning)</text>
        <rect x="475" y="128" width="230" height="32" rx="8" fill="rgba(255,255,255,0.08)"/>
        <text x="590" y="149" text-anchor="middle" fill="#fde68a" font-size="13" font-weight="600">규칙: p → q (초록불이면 전진)</text>
        <rect x="475" y="168" width="230" height="32" rx="8" fill="rgba(255,255,255,0.08)"/>
        <text x="590" y="189" text-anchor="middle" fill="#93c5fd" font-size="13" font-weight="600">사실: p (신호등이 초록색이다)</text>
        <text x="590" y="232" text-anchor="middle" fill="#6ee7b7" font-size="15" font-weight="800" class="mg-anim-blink">∴ 결론 q: 자동차가 전진한다!</text>
      </g>
    `,
  },
  {
    caption: "맹목적 탐색은 정보 없이 순서대로 찾습니다. DFS(스택)는 한 길 끝까지, BFS(큐)는 같은 깊이부터 차례로 탐색합니다.",
    render: () => `
      <text x="400" y="38" text-anchor="middle" fill="#fde68a" font-size="18" font-weight="800" class="mg-anim-slide">2-1. 맹목적 탐색: DFS vs BFS</text>
      <!-- DFS Left -->
      <g class="mg-anim-pop" style="animation-delay:0.1s">
        <rect x="50" y="60" width="320" height="235" rx="14" fill="rgba(255,255,255,0.04)" stroke="#475569"/>
        <text x="210" y="88" text-anchor="middle" fill="#fbbf24" font-size="15" font-weight="700">깊이 우선 탐색 (DFS · Stack)</text>
        <line x1="210" y1="115" x2="140" y2="175" stroke="#fbbf24" stroke-width="3" class="mg-anim-draw"/>
        <line x1="210" y1="115" x2="280" y2="175" stroke="#475569" stroke-width="2"/>
        <line x1="140" y1="175" x2="105" y2="235" stroke="#fbbf24" stroke-width="3" class="mg-anim-draw" style="animation-delay:0.4s"/>
        <line x1="140" y1="175" x2="175" y2="235" stroke="#475569" stroke-width="2"/>
        <circle cx="210" cy="115" r="15" fill="#fbbf24"/><text x="210" y="120" text-anchor="middle" fill="#0f172a" font-weight="800" font-size="12">1</text>
        <circle cx="140" cy="175" r="15" fill="#f59e0b" class="mg-anim-pop" style="animation-delay:0.35s"/><text x="140" y="180" text-anchor="middle" fill="#0f172a" font-weight="800" font-size="12">2</text>
        <circle cx="105" cy="235" r="15" fill="#d97706" class="mg-anim-pop" style="animation-delay:0.7s"/><text x="105" y="240" text-anchor="middle" fill="#fff" font-weight="800" font-size="12">3</text>
        <circle cx="175" cy="235" r="14" fill="#334155"/><text x="175" y="240" text-anchor="middle" fill="#cbd5e1" font-size="12">4</text>
        <circle cx="280" cy="175" r="14" fill="#334155"/><text x="280" y="180" text-anchor="middle" fill="#cbd5e1" font-size="12">5</text>
        <text x="210" y="278" text-anchor="middle" fill="#cbd5e1" font-size="12">막다른 길까지 깊이 내려간 뒤 되돌아옴</text>
      </g>
      <!-- BFS Right -->
      <g class="mg-anim-pop" style="animation-delay:0.25s">
        <rect x="430" y="60" width="320" height="235" rx="14" fill="rgba(255,255,255,0.04)" stroke="#475569"/>
        <text x="590" y="88" text-anchor="middle" fill="#2dd4bf" font-size="15" font-weight="700">너비 우선 탐색 (BFS · Queue)</text>
        <line x1="590" y1="115" x2="520" y2="175" stroke="#2dd4bf" stroke-width="3" class="mg-anim-draw"/>
        <line x1="590" y1="115" x2="660" y2="175" stroke="#2dd4bf" stroke-width="3" class="mg-anim-draw"/>
        <line x1="520" y1="175" x2="485" y2="235" stroke="#475569" stroke-width="2"/>
        <line x1="520" y1="175" x2="555" y2="235" stroke="#475569" stroke-width="2"/>
        <circle cx="590" cy="115" r="15" fill="#2dd4bf"/><text x="590" y="120" text-anchor="middle" fill="#0f172a" font-weight="800" font-size="12">1</text>
        <circle cx="520" cy="175" r="15" fill="#14b8a6" class="mg-anim-pop" style="animation-delay:0.4s"/><text x="520" y="180" text-anchor="middle" fill="#0f172a" font-weight="800" font-size="12">2</text>
        <circle cx="660" cy="175" r="15" fill="#14b8a6" class="mg-anim-pop" style="animation-delay:0.4s"/><text x="660" y="180" text-anchor="middle" fill="#0f172a" font-weight="800" font-size="12">3</text>
        <circle cx="485" cy="235" r="14" fill="#222222" class="mg-anim-pop" style="animation-delay:0.8s"/><text x="485" y="240" text-anchor="middle" fill="#fff" font-size="12">4</text>
        <circle cx="555" cy="235" r="14" fill="#222222" class="mg-anim-pop" style="animation-delay:0.8s"/><text x="555" y="240" text-anchor="middle" fill="#fff" font-size="12">5</text>
        <text x="590" y="278" text-anchor="middle" fill="#cbd5e1" font-size="12">같은 층(깊이)을 모두 탐색 후 다음 층 이동</text>
      </g>
    `,
  },
  {
    caption: "정보 이용 탐색은 평가 함수 f(n)를 사용합니다. 특히 A* 알고리즘은 실제 이동 비용 g(n)과 예측 비용 h(n)을 합산해 최적 경로를 찾습니다.",
    render: () => `
      <text x="400" y="38" text-anchor="middle" fill="#93c5fd" font-size="18" font-weight="800" class="mg-anim-slide">2-1. 정보 이용 탐색: HCS → 최상 우선 → A*</text>
      <!-- Hill Climbing Trap -->
      <g class="mg-anim-pop" style="animation-delay:0.1s">
        <rect x="55" y="65" width="310" height="225" rx="14" fill="rgba(255,255,255,0.04)" stroke="#475569"/>
        <text x="210" y="92" text-anchor="middle" fill="#fca5a5" font-size="14" font-weight="700">언덕 등반 탐색의 한계 (지역 최적해)</text>
        <path d="M 80 245 Q 130 145 170 185 T 275 115 L 335 245" fill="none" stroke="#94a3b8" stroke-width="3"/>
        <circle cx="132" cy="172" r="9" fill="#f87171" class="mg-anim-pulse"/>
        <text x="132" y="154" text-anchor="middle" fill="#fca5a5" font-size="11" font-weight="700">여기서 멈춤!</text>
        <circle cx="275" cy="115" r="9" fill="#34d399"/>
        <text x="275" y="102" text-anchor="middle" fill="#6ee7b7" font-size="11" font-weight="700">전역 최적해</text>
        <text x="210" y="272" text-anchor="middle" fill="#cbd5e1" font-size="12">주변만 보고 올라가다 중간 봉우리에 갇힘</text>
      </g>
      <!-- A* Formula & Route -->
      <g class="mg-anim-pop" style="animation-delay:0.3s">
        <rect x="405" y="65" width="340" height="225" rx="14" fill="rgba(15,118,110,0.2)" stroke="#2dd4bf" stroke-width="2"/>
        <text x="575" y="95" text-anchor="middle" fill="#5eead4" font-size="15" font-weight="800">A* 알고리즘: f(n) = g(n) + h(n)</text>
        <rect x="435" y="114" width="130" height="44" rx="8" fill="rgba(255,255,255,0.1)"/>
        <text x="500" y="134" text-anchor="middle" fill="#fde68a" font-size="12" font-weight="700">g(n)</text>
        <text x="500" y="150" text-anchor="middle" fill="#e2e8f0" font-size="11">지금까지 이동 비용</text>
        <rect x="585" y="114" width="130" height="44" rx="8" fill="rgba(255,255,255,0.1)"/>
        <text x="650" y="134" text-anchor="middle" fill="#c7d2fe" font-size="12" font-weight="700">h(n)</text>
        <text x="650" y="150" text-anchor="middle" fill="#e2e8f0" font-size="11">목표까지 예측 비용</text>
        <path d="M 445 235 L 510 205 L 575 215 L 640 185 L 705 180" fill="none" stroke="#34d399" stroke-width="4" class="mg-anim-draw"/>
        <circle cx="445" cy="235" r="7" fill="#fbbf24"/>
        <circle cx="705" cy="180" r="8" fill="#34d399" class="mg-anim-pulse"/>
        <text x="445" y="255" text-anchor="middle" fill="#cbd5e1" font-size="11">부산</text>
        <text x="510" y="226" text-anchor="middle" fill="#cbd5e1" font-size="11">대구</text>
        <text x="575" y="236" text-anchor="middle" fill="#cbd5e1" font-size="11">대전</text>
        <text x="640" y="206" text-anchor="middle" fill="#cbd5e1" font-size="11">천안</text>
        <text x="705" y="202" text-anchor="middle" fill="#6ee7b7" font-size="11" font-weight="700">서울</text>
        <text x="575" y="275" text-anchor="middle" fill="#e2e8f0" font-size="12">Open/Close 리스트로 전체 최적 경로 보장</text>
      </g>
    `,
  },
  {
    caption: "인간의 지식을 컴퓨터가 처리하려면 의미망(노드·링크), 명제 논리(p→q), 그리고 한정자(∀x, ∃x)를 쓰는 술어 논리로 표현합니다.",
    render: () => `
      <text x="400" y="38" text-anchor="middle" fill="#c7d2fe" font-size="18" font-weight="800" class="mg-anim-slide">2-2. 지식 표현: 의미망 · 명제 논리 · 술어 논리</text>
      <g class="mg-anim-pop" style="animation-delay:0.1s">
        <rect x="55" y="70" width="215" height="205" rx="14" fill="rgba(255,255,255,0.05)" stroke="#64748b"/>
        <text x="162" y="98" text-anchor="middle" fill="#5eead4" font-size="14" font-weight="700">1. 의미망</text>
        <circle cx="110" cy="165" r="24" fill="#222222"/><text x="110" y="169" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">세종대왕</text>
        <circle cx="215" cy="165" r="24" fill="#ff385c"/><text x="215" y="169" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">집현전</text>
        <line x1="134" y1="165" x2="191" y2="165" stroke="#fbbf24" stroke-width="2.5" class="mg-anim-draw"/>
        <text x="162" y="156" text-anchor="middle" fill="#fde68a" font-size="10">cowork</text>
        <text x="162" y="235" text-anchor="middle" fill="#cbd5e1" font-size="12">개념(노드)과 관계(링크) 연결</text>
      </g>
      <g class="mg-anim-pop" style="animation-delay:0.25s">
        <rect x="292" y="70" width="215" height="205" rx="14" fill="rgba(255,255,255,0.05)" stroke="#64748b"/>
        <text x="400" y="98" text-anchor="middle" fill="#fde68a" font-size="14" font-weight="700">2. 명제 논리 추론</text>
        <text x="400" y="138" text-anchor="middle" fill="#e2e8f0" font-size="13">긍정 논법: (p → q) ∧ p ⊢ q</text>
        <text x="400" y="172" text-anchor="middle" fill="#e2e8f0" font-size="13">삼단 논법: p→q, q→r ⊢ p→r</text>
        <rect x="330" y="192" width="140" height="30" rx="8" fill="#222222" class="mg-anim-pulse"/>
        <text x="400" y="212" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">참(T) / 거짓(F) 판별</text>
        <text x="400" y="252" text-anchor="middle" fill="#cbd5e1" font-size="12">연역적으로 새 사실 도출</text>
      </g>
      <g class="mg-anim-pop" style="animation-delay:0.4s">
        <rect x="530" y="70" width="215" height="205" rx="14" fill="rgba(255,255,255,0.05)" stroke="#64748b"/>
        <text x="637" y="98" text-anchor="middle" fill="#a5b4fc" font-size="14" font-weight="700">3. 술어 논리</text>
        <text x="637" y="142" text-anchor="middle" fill="#5eead4" font-size="18" font-weight="800">∀x</text>
        <text x="637" y="162" text-anchor="middle" fill="#cbd5e1" font-size="12">모든 x에 대하여 (전칭)</text>
        <text x="637" y="200" text-anchor="middle" fill="#fbbf24" font-size="18" font-weight="800">∃x</text>
        <text x="637" y="220" text-anchor="middle" fill="#cbd5e1" font-size="12">어떤 x가 존재 (존재)</text>
        <text x="637" y="252" text-anchor="middle" fill="#e2e8f0" font-size="12">주어·술어 구조 정밀 표현</text>
      </g>
    `,
  },
  {
    caption: "기호주의(논리 규칙)와 기계학습 데이터를 결합하면, 테니스 경기 유무처럼 데이터에서 규칙을 스스로 학습해 추론할 수 있습니다!",
    render: () => `
      <text x="400" y="40" text-anchor="middle" fill="#6ee7b7" font-size="18" font-weight="800" class="mg-anim-slide">2-2. 데이터에서 논리 규칙을 찾는 인공지능</text>
      <g class="mg-anim-pop" style="animation-delay:0.15s">
        <rect x="65" y="80" width="180" height="175" rx="14" fill="rgba(255,255,255,0.06)" stroke="#94a3b8"/>
        <text x="155" y="110" text-anchor="middle" fill="#fde68a" font-size="14" font-weight="700">📊 14일 데이터셋</text>
        <text x="155" y="142" text-anchor="middle" fill="#cbd5e1" font-size="12">날씨 (맑음·흐림·비)</text>
        <text x="155" y="168" text-anchor="middle" fill="#cbd5e1" font-size="12">습도 (높음·보통)</text>
        <text x="155" y="194" text-anchor="middle" fill="#cbd5e1" font-size="12">바람 (약함·강함)</text>
        <text x="155" y="228" text-anchor="middle" fill="#5eead4" font-size="12" font-weight="700">속성별 정확도 계산</text>
      </g>
      <path d="M 258 168 L 312 168" stroke="#2dd4bf" stroke-width="4" class="mg-anim-draw"/>
      <polygon points="312,160 326,168 312,176" fill="#2dd4bf"/>
      <g class="mg-anim-pop" style="animation-delay:0.35s">
        <rect x="335" y="80" width="220" height="175" rx="14" fill="rgba(79,70,229,0.22)" stroke="#818cf8" stroke-width="2"/>
        <text x="445" y="110" text-anchor="middle" fill="#c7d2fe" font-size="14" font-weight="700">🧩 도출된 논리 규칙</text>
        <text x="445" y="148" text-anchor="middle" fill="#fff" font-size="12" font-weight="600">(날씨 = 흐림)</text>
        <text x="445" y="174" text-anchor="middle" fill="#fde68a" font-size="12" font-weight="600">∨ (맑음 ∧ 습도=보통)</text>
        <text x="445" y="200" text-anchor="middle" fill="#93c5fd" font-size="12" font-weight="600">∨ (비 ∧ 바람=약함)</text>
        <text x="445" y="232" text-anchor="middle" fill="#cbd5e1" font-size="11">기호주의 + 연결주의 하이브리드</text>
      </g>
      <path d="M 565 168 L 615 168" stroke="#34d399" stroke-width="4" class="mg-anim-draw" style="animation-delay:0.4s"/>
      <polygon points="615,160 629,168 615,176" fill="#34d399"/>
      <g class="mg-anim-pop" style="animation-delay:0.55s">
        <rect x="635" y="105" width="115" height="125" rx="16" fill="#222222" class="mg-anim-pulse"/>
        <text x="692" y="155" text-anchor="middle" fill="#fff" font-size="26">🎾</text>
        <text x="692" y="190" text-anchor="middle" fill="#fff" font-size="14" font-weight="800">경기 추론</text>
        <text x="692" y="210" text-anchor="middle" fill="#99f6e4" font-size="12">Yes / No</text>
      </g>
    `,
  },
];

let mgCurrent = 0;
let mgTimer = null;

function renderMotionScene(idx) {
  mgCurrent = (idx + mgScenes.length) % mgScenes.length;
  const scene = mgScenes[mgCurrent];
  document.getElementById("mg-svg").innerHTML = scene.render();
  document.getElementById("mg-scene-badge").textContent = `SCENE ${mgCurrent + 1} / ${mgScenes.length}`;
  document.getElementById("mg-caption-text").textContent = scene.caption;
  document.getElementById("mg-progress-fill").style.width = `${((mgCurrent + 1) / mgScenes.length) * 100}%`;

  document.querySelectorAll(".mg-pill").forEach((pill, i) => {
    pill.classList.toggle("active", i === mgCurrent);
  });
}

function stopMotionGraphic() {
  if (mgTimer) {
    clearInterval(mgTimer);
    mgTimer = null;
  }
  document.getElementById("mg-play-btn").textContent = "▶ 재생";
}

window.startMotionGraphic = function () {
  stopMotionGraphic();
  document.getElementById("mg-play-btn").textContent = "⏸ 일시정지";
  mgTimer = setInterval(() => {
    renderMotionScene(mgCurrent + 1);
  }, 4500);
};

document.getElementById("mg-play-btn").addEventListener("click", () => {
  if (mgTimer) stopMotionGraphic();
  else window.startMotionGraphic();
});

document.getElementById("mg-prev-btn").addEventListener("click", () => {
  stopMotionGraphic();
  renderMotionScene(mgCurrent - 1);
});

document.getElementById("mg-next-btn").addEventListener("click", () => {
  stopMotionGraphic();
  renderMotionScene(mgCurrent + 1);
});

document.querySelectorAll(".mg-pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    stopMotionGraphic();
    renderMotionScene(parseInt(pill.dataset.scene, 10));
  });
});

renderMotionScene(0);

