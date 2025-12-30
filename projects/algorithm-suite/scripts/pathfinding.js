// ================= PATHFINDING VISUALIZER =================

// ---------- GRID STATE ----------
const ROWS = 20;
const COLS = 30;
let grid = [];

let startNode = null;
let endNode = null;
let isRunning = false;

// ---------- DOM ----------
let gridEl;
let visualizeBtn;
let clearGridBtn;
let clearPathBtn;
let algoSelect;
let speedSlider;
let speedValue;

// ---------- INIT ----------
document.addEventListener("DOMContentLoaded", () => {
    gridEl = document.getElementById("grid");
    visualizeBtn = document.getElementById("visualizeBtn");
    clearGridBtn = document.getElementById("clearGridBtn");
    clearPathBtn = document.getElementById("clearPathBtn");
    algoSelect = document.getElementById("algorithm");
    speedSlider = document.getElementById("speed");
    speedValue = document.getElementById("speedValue");

    speedSlider.oninput = (e) => {
        speedValue.textContent = e.target.value;
    };

    // ---------- BUTTONS ----------
    clearGridBtn.onclick = () => {
        if (isRunning) return;

        startNode = null;
        endNode = null;
        buildGrid();
    };

    clearPathBtn.onclick = () => {
        if (isRunning) return;
        resetVisited();
    };

    visualizeBtn.onclick = async () => {
        if (!startNode || !endNode || isRunning) return;

        resetVisited();
        isRunning = true;

        const algo = algoSelect.value;

        if (algo === "bfs") await bfs(startNode, endNode);
        if (algo === "dfs") await dfs(startNode, endNode);
        if (algo === "dijkstra") await dijkstra(startNode, endNode);
        if (algo === "astar") await aStar(startNode, endNode);

        isRunning = false;
    };

    buildGrid();
});

function buildGrid() {
    grid = [];
    gridEl.innerHTML = "";

    for (let r = 0; r < ROWS; r++) {
        const row = [];

        for (let c = 0; c < COLS; c++) {
            const node = {
                row: r,
                col: c,
                isWall: false,
                visited: false,
                prev: null,
                el: document.createElement("div")
            };

            node.el.className = "grid-node";

            node.el.addEventListener("click", (e) => {
                if (isRunning) return;

                if (e.shiftKey) setStart(node);
                else if (e.ctrlKey || e.metaKey) setEnd(node);
                else toggleWall(node);
            });

            gridEl.appendChild(node.el);
            row.push(node);
        }

        grid.push(row);
    }
}

// ---------- NODE SETTERS ----------
function setStart(node) {
    if (startNode) startNode.el.classList.remove("start-node");

    startNode = node;
    node.isWall = false;
    node.el.className = "grid-node start-node";
}

function setEnd(node) {
    if (endNode) endNode.el.classList.remove("end-node");

    endNode = node;
    node.isWall = false;
    node.el.className = "grid-node end-node";
}

function toggleWall(node) {
    if (node === startNode || node === endNode) return;

    node.isWall = !node.isWall;
    node.el.classList.toggle("wall-node");
}

// ---------- HELPERS ----------
function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function delay() {
    return 110 - speedSlider.value;
}

function getNeighbors(node) {
    const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1]
    ];

    return dirs
        .map(([dr, dc]) => grid[node.row + dr]?.[node.col + dc])
        .filter((n) => n && !n.isWall);
}

function animateVisit(node) {
    if (node !== startNode && node !== endNode) {
        node.el.classList.add("visited-node");
    }
}

function animatePath(node) {
    let cur = node.prev;

    while (cur && cur !== startNode) {
        cur.el.classList.add("path-node");
        cur = cur.prev;
    }
}

function resetVisited() {
    for (const row of grid) {
        for (const node of row) {
            node.visited = false;
            node.prev = null;
            node.el.classList.remove("visited-node", "path-node");
        }
    }
}


// ================= BFS =================
async function bfs(start, end) {
    const queue = [start];
    start.visited = true;

    while (queue.length) {
        const cur = queue.shift();
        animateVisit(cur);

        if (cur === end) {
            animatePath(end);
            return true;
        }

        for (const n of getNeighbors(cur)) {
            if (!n.visited) {
                n.visited = true;
                n.prev = cur;
                queue.push(n);
            }
        }

        await sleep(delay());
    }

    return false;
}

// ================= DFS =================
async function dfs(start, end) {
    const stack = [start];
    const visited = new Set();

    while (stack.length) {
        const cur = stack.pop();
        if (visited.has(cur)) continue;

        visited.add(cur);
        animateVisit(cur);

        if (cur === end) {
            animatePath(end);
            return true;
        }

        for (const n of getNeighbors(cur)) {
            if (!visited.has(n)) {
                n.prev = cur;
                stack.push(n);
            }
        }

        await sleep(delay());
    }

    return false;
}

// ================= DIJKSTRA =================
async function dijkstra(start, end) {
    const dist = new Map();
    const pq = [];

    for (const row of grid) {
        for (const n of row) {
            dist.set(n, Infinity);
        }
    }

    dist.set(start, 0);
    pq.push(start);

    while (pq.length) {
        pq.sort((a, b) => dist.get(a) - dist.get(b));
        const cur = pq.shift();

        if (cur.visited) continue;
        cur.visited = true;
        animateVisit(cur);

        if (cur === end) {
            animatePath(end);
            return true;
        }

        for (const n of getNeighbors(cur)) {
            const newDist = dist.get(cur) + 1;

            if (newDist < dist.get(n)) {
                dist.set(n, newDist);
                n.prev = cur;
                pq.push(n);
            }
        }

        await sleep(delay());
    }

    return false;
}

// ================= A* =================
function heuristic(a, b) {
    return Math.abs(a.row - b.row) + Math.abs(a.col - b.col);
}

async function aStar(start, end) {
    const gCost = new Map();
    const fCost = new Map();
    const openSet = [start];

    for (const row of grid) {
        for (const n of row) {
            gCost.set(n, Infinity);
            fCost.set(n, Infinity);
        }
    }

    gCost.set(start, 0);
    fCost.set(start, heuristic(start, end));

    while (openSet.length) {
        openSet.sort((a, b) => fCost.get(a) - fCost.get(b));
        const cur = openSet.shift();

        animateVisit(cur);

        if (cur === end) {
            animatePath(end);
            return true;
        }

        for (const n of getNeighbors(cur)) {
            const tempG = gCost.get(cur) + 1;

            if (tempG < gCost.get(n)) {
                n.prev = cur;
                gCost.set(n, tempG);
                fCost.set(n, tempG + heuristic(n, end));

                if (!openSet.includes(n)) {
                    openSet.push(n);
                }
            }
        }

        await sleep(delay());
    }

    return false;
}
