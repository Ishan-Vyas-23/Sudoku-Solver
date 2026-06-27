const boardDiv = document.getElementById("board");
const statusEl = document.getElementById("status");
const speedInput = document.getElementById("speed");
const speedLabel = document.getElementById("speed-label");

const SPEED_LABELS = ["Slowest", "Slow", "Normal", "Fast", "Instant"];
const SPEED_DELAYS = [120, 40, 15, 4, 0];

let board = [];
let original = [];
let solving = false;

speedInput.addEventListener("input", () => {
  speedLabel.textContent = SPEED_LABELS[speedInput.value - 1];
});

function getDelay() {
  return SPEED_DELAYS[speedInput.value - 1];
}

function createBoard() {
  boardDiv.innerHTML = "";
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cell = document.createElement("div");
      cell.classList.add("cell");
      cell.id = `${r}-${c}`;
      cell.dataset.row = r;
      cell.dataset.col = c;
      boardDiv.appendChild(cell);
    }
  }
}

function render() {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cell = document.getElementById(`${r}-${c}`);
      const val = board[r][c];

      if (val === ".") {
        cell.textContent = "";
        cell.className = "cell";
      } else {
        cell.textContent = val;
        if (original[r][c] === ".") {
          cell.className = "cell filled";
        } else {
          cell.className = "cell fixed";
        }
      }

      cell.dataset.row = r;
      cell.dataset.col = c;
    }
  }
}

function highlightCell(r, c, cls) {
  const cell = document.getElementById(`${r}-${c}`);
  if (!cell) return;
  cell.className = `cell ${cls}`;
  cell.dataset.row = r;
  cell.dataset.col = c;
}

function sleep(ms) {
  return new Promise((res) => setTimeout(res, ms));
}

const solvedBoard = [
  ["5", "3", "4", "6", "7", "8", "9", "1", "2"],
  ["6", "7", "2", "1", "9", "5", "3", "4", "8"],
  ["1", "9", "8", "3", "4", "2", "5", "6", "7"],
  ["8", "5", "9", "7", "6", "1", "4", "2", "3"],
  ["4", "2", "6", "8", "5", "3", "7", "9", "1"],
  ["7", "1", "3", "9", "2", "4", "8", "5", "6"],
  ["9", "6", "1", "5", "3", "7", "2", "8", "4"],
  ["2", "8", "7", "4", "1", "9", "6", "3", "5"],
  ["3", "4", "5", "2", "8", "6", "1", "7", "9"],
];

function generatePuzzle() {
  if (solving) return;
  statusEl.textContent = "";
  statusEl.className = "status";
  board = JSON.parse(JSON.stringify(solvedBoard));

  let remove = 45;
  while (remove) {
    let r = Math.floor(Math.random() * 9);
    let c = Math.floor(Math.random() * 9);
    if (board[r][c] !== ".") {
      board[r][c] = ".";
      remove--;
    }
  }

  original = JSON.parse(JSON.stringify(board));
  render();
}

function isSafe(r, c, num, rows, cols, blocks) {
  const idx = Math.floor(r / 3) * 3 + Math.floor(c / 3);
  return !rows[r].has(num) && !cols[c].has(num) && !blocks[idx].has(num);
}

async function solver(r, c, rows, cols, blocks) {
  if (c === 9) {
    r++;
    c = 0;
  }
  if (r === 9) return true;
  if (!solving) return false;

  if (board[r][c] !== ".") return await solver(r, c + 1, rows, cols, blocks);

  for (let num = 1; num <= 9; num++) {
    if (!isSafe(r, c, num, rows, cols, blocks)) continue;

    board[r][c] = String(num);
    rows[r].add(num);
    cols[c].add(num);
    const idx = Math.floor(r / 3) * 3 + Math.floor(c / 3);
    blocks[idx].add(num);

    const cell = document.getElementById(`${r}-${c}`);
    if (cell) {
      cell.textContent = num;
      cell.className = "cell active";
      cell.dataset.row = r;
      cell.dataset.col = c;
    }

    const delay = getDelay();
    if (delay > 0) await sleep(delay);

    if (await solver(r, c + 1, rows, cols, blocks)) return true;

    board[r][c] = ".";
    rows[r].delete(num);
    cols[c].delete(num);
    blocks[idx].delete(num);

    if (cell) {
      cell.textContent = "";
      cell.className = "cell backtrack";
      cell.dataset.row = r;
      cell.dataset.col = c;
    }

    if (delay > 0) await sleep(delay);
  }

  return false;
}

async function solveSudoku() {
  if (solving) return;
  solving = true;
  statusEl.textContent = "Solving…";
  statusEl.className = "status";

  document.getElementById("generate").disabled = true;
  document.getElementById("solve").disabled = true;

  const rows = Array.from({ length: 9 }, () => new Set());
  const cols = Array.from({ length: 9 }, () => new Set());
  const blocks = Array.from({ length: 9 }, () => new Set());

  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 9; j++) {
      if (board[i][j] === ".") continue;
      const num = Number(board[i][j]);
      rows[i].add(num);
      cols[j].add(num);
      const idx = Math.floor(i / 3) * 3 + Math.floor(j / 3);
      blocks[idx].add(num);
    }
  }

  const solved = await solver(0, 0, rows, cols, blocks);

  solving = false;
  document.getElementById("generate").disabled = false;
  document.getElementById("solve").disabled = false;

  if (solved) {
    render();
    statusEl.textContent = "Solved!";
    statusEl.className = "status done";
  } else {
    statusEl.textContent = "No solution found.";
    statusEl.className = "status";
  }
}

createBoard();
generatePuzzle();

document.getElementById("generate").onclick = generatePuzzle;
document.getElementById("solve").onclick = solveSudoku;
