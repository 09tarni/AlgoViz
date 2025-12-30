// Sorting Visualizer - Main Script

// ================= GLOBAL VARIABLES =================
let array = [];
let isSorting = false;
let shouldStop = false;

// ===== METRICS =====
let comparisons = 0;
let swaps = 0;
let passCount = 0;
let totalPasses = 0;
let startTime = 0;

// ================= HTML ELEMENTS =================
let generateBtn;
let visualizeBtn;
let stopBtn;
let algorithmDropdown;
let speedSlider;
let speedValue;
let arrayInput;
let barContainer;

// ================= READ USER ARRAY =================
function readArrayFromInput() {
    if (!arrayInput || !arrayInput.value.trim()) return;

    const values = arrayInput.value
        .split(',')
        .map(v => parseInt(v.trim()))
        .filter(v => !isNaN(v));

    if (values.length === 0) return;

    array = values;
    displayArray(array);
}

// ================= INITIALIZE =================
function initialize() {

    generateBtn = document.getElementById('generateBtn');
    visualizeBtn = document.getElementById('visualizeBtn');
    stopBtn = document.getElementById('stopBtn');
    algorithmDropdown = document.getElementById('algorithm');
    speedSlider = document.getElementById('speed');
    speedValue = document.getElementById('speedValue');
    arrayInput = document.getElementById('arrayInput');
    barContainer = document.getElementById('visualization');

    if (!generateBtn || !barContainer) {
        console.error('Required elements missing');
        return;
    }

    if (speedSlider && speedValue) {
        speedSlider.addEventListener('input', e => {
            speedValue.textContent = e.target.value;
        });
    }

    generateBtn.addEventListener('click', () => {
        generateRandomArray();
    });

    if (stopBtn) {
        stopBtn.disabled = true;
        stopBtn.addEventListener('click', () => {
            if (!isSorting) return;
            shouldStop = true;
        });
    }

    visualizeBtn.addEventListener('click', async () => {
        if (isSorting) return;

        shouldStop = false;

        // 🔥 read manual input FIRST
        readArrayFromInput();

        resetMetrics();

        const bars = barContainer.querySelectorAll('.bar');
        bars.forEach(b => b.classList.remove('sorted', 'pivot'));

        disableControls();

        try {
            const algo = algorithmDropdown.value;

            if (algo === 'bubble') await bubbleSort([...array]);
            else if (algo === 'selection') await selectionSort([...array]);
            else if (algo === 'insertion') await insertionSort([...array]);
            else if (algo === 'merge') await mergeSort(array);
            else if (algo === 'quick') await quickSort(array);
        } finally {
            updateTime();
            enableControls();
        }
    });

    generateRandomArray();
}

window.onload = initialize;

// ================= METRICS =================
function resetMetrics() {
    comparisons = 0;
    swaps = 0;
    passCount = 0;
    totalPasses = array.length;
    startTime = performance.now();
    updateMetricsUI();
}

function updateMetricsUI() {
    const c = document.getElementById('comparisons');
    const s = document.getElementById('swaps');
    const p = document.getElementById('passInfo');

    if (c) c.textContent = comparisons;
    if (s) s.textContent = swaps;
    if (p) p.textContent = `${passCount} / ${totalPasses}`;
}

function updateTime() {
    const t = document.getElementById('timeElapsed');
    if (t) {
        t.textContent = `${Math.floor(performance.now() - startTime)} ms`;
    }
}

// ================= ARRAY + DISPLAY =================
function generateRandomArray(size = 30) {
    if (isSorting) return;

    array = Array.from({ length: size }, () =>
        Math.floor(Math.random() * 400) + 10
    );

    // 🔥 SHOW generated array in input box
    if (arrayInput) {
        arrayInput.value = array.join(', ');
    }

    displayArray(array);
}

function displayArray(array) {
    barContainer.innerHTML = '';

    const maxValue = Math.max(...array);
    const availableHeight = (barContainer.clientHeight || 500) - 100;

    array.forEach(value => {
        const wrapper = document.createElement('div');
        wrapper.style.flex = '0 0 auto';
        wrapper.style.width = '27px';
        wrapper.style.margin = '0 2px';
        wrapper.style.display = 'flex';
        wrapper.style.flexDirection = 'column';
        wrapper.style.justifyContent = 'flex-end';

        const bar = document.createElement('div');
        bar.className = 'bar';
        bar.style.height = `${(value / maxValue) * availableHeight}px`;

        const label = document.createElement('div');
        label.textContent = value;
        label.style.fontSize = '10px';
        label.style.textAlign = 'center';

        wrapper.appendChild(bar);
        wrapper.appendChild(label);
        barContainer.appendChild(wrapper);
    });
}

// ================= HELPERS =================
function highlightBars(i, j, cls) {
    const bars = barContainer.querySelectorAll('.bar');
    if (bars[i]) bars[i].classList.add(cls);
    if (bars[j]) bars[j].classList.add(cls);

    setTimeout(() => {
        if (shouldStop) return; // preserve colors at stop point
        if (bars[i]) bars[i].classList.remove(cls);
        if (bars[j]) bars[j].classList.remove(cls);
    }, 600);
}

function sleep(ms) {
    return new Promise(r => setTimeout(r, ms));
}

function getSpeed() {
    return 110 - (parseInt(speedSlider.value) || 50);
}

function updateBarHeight(i, value) {
    const wrapper = barContainer.children[i];
    if (!wrapper) return;

    const bar = wrapper.querySelector('.bar');
    const label = wrapper.querySelector('div:last-child');

    const max = Math.max(...array);
    const h = ((value / max) * ((barContainer.clientHeight || 500) - 100));

    bar.style.height = `${h}px`;
    label.textContent = value;
}

function swapBars(i, j) {
    [array[i], array[j]] = [array[j], array[i]];
    swaps++;
    updateMetricsUI();
    updateBarHeight(i, array[i]);
    updateBarHeight(j, array[j]);
}

function markSorted(i) {
    if (shouldStop) return;
    const bars = barContainer.querySelectorAll('.bar');
    if (bars[i]) bars[i].classList.add('sorted');
}

function markAllSorted() {
    if (shouldStop) return;
    barContainer.querySelectorAll('.bar')
        .forEach(b => b.classList.add('sorted'));
}

function disableControls() {
    isSorting = true;
    generateBtn.disabled = visualizeBtn.disabled = algorithmDropdown.disabled = true;
    if (stopBtn) stopBtn.disabled = false;
}

function enableControls() {
    isSorting = false;
    generateBtn.disabled = visualizeBtn.disabled = algorithmDropdown.disabled = false;
    if (stopBtn) stopBtn.disabled = true;
}

// ================= SORTING ALGORITHMS =================

// ---------- BUBBLE ----------
async function bubbleSort(arr) {
    array = arr;
    const speed = getSpeed();

    for (let i = 0; i < array.length - 1; i++) {
        if (shouldStop) return;
        for (let j = 0; j < array.length - i - 1; j++) {
            if (shouldStop) return;
            comparisons++; updateMetricsUI();
            highlightBars(j, j + 1, 'comparing');
            await sleep(speed);

            if (array[j] > array[j + 1]) {
                highlightBars(j, j + 1, 'swapping');
                await sleep(speed);
                swapBars(j, j + 1);
            }
        }
        passCount++; updateMetricsUI();
        markSorted(array.length - i - 1);
    }
    markAllSorted();
}

// ---------- SELECTION ----------
async function selectionSort(arr) {
    array = arr;
    const speed = getSpeed();

    for (let i = 0; i < array.length - 1; i++) {
        if (shouldStop) return;
        let min = i;
        for (let j = i + 1; j < array.length; j++) {
            if (shouldStop) return;
            comparisons++; updateMetricsUI();
            highlightBars(j, min, 'comparing');
            await sleep(speed);
            if (array[j] < array[min]) min = j;
        }
        if (min !== i) {
            highlightBars(i, min, 'swapping');
            await sleep(speed);
            swapBars(i, min);
        }
        passCount++; updateMetricsUI();
        markSorted(i);
    }
    markAllSorted();
}

// ---------- INSERTION ----------
async function insertionSort(arr) {
    array = arr;
    const speed = getSpeed();

    for (let i = 1; i < array.length; i++) {
        if (shouldStop) return;
        let key = array[i];
        let j = i - 1;

        highlightBars(i, i, 'pivot');
        await sleep(speed);

        while (j >= 0) {
            if (shouldStop) return;
            comparisons++; updateMetricsUI();
            highlightBars(j, j + 1, 'comparing');
            await sleep(speed);

            if (array[j] <= key) break;

            array[j + 1] = array[j];
            highlightBars(j, j + 1, 'swapping');
            updateBarHeight(j + 1, array[j]);
            swaps++; updateMetricsUI();
            await sleep(speed);
            j--;
        }

        array[j + 1] = key;
        updateBarHeight(j + 1, key);
        highlightBars(j + 1, j + 1, 'pivot');
        await sleep(speed);

        passCount++; updateMetricsUI();
    }
    markAllSorted();
}

// ---------- MERGE ----------
async function mergeSort(array, left = 0, right = array.length - 1) {
    if (shouldStop) return;
    if (left >= right) return;
    const mid = Math.floor((left + right) / 2);

    await mergeSort(array, left, mid);
    await mergeSort(array, mid + 1, right);
    await merge(array, left, mid, right);

    if (left === 0 && right === array.length - 1) markAllSorted();
}

async function merge(array, left, mid, right) {
    const speed = getSpeed();
    const L = array.slice(left, mid + 1);
    const R = array.slice(mid + 1, right + 1);

    let i = 0, j = 0, k = left;

    while (i < L.length && j < R.length) {
        if (shouldStop) return;
        comparisons++; updateMetricsUI();
        highlightBars(left + i, mid + 1 + j, 'comparing');
        await sleep(speed);

        if (L[i] <= R[j]) {
            array[k] = L[i++];
        } else {
            array[k] = R[j++];
        }
        updateBarHeight(k, array[k]);
        highlightBars(k, k, 'swapping');
        await sleep(speed);
        k++;
    }

    while (i < L.length) {
        if (shouldStop) return;
        array[k] = L[i++];
        updateBarHeight(k, array[k]);
        await sleep(speed);
        k++;
    }

    while (j < R.length) {
        if (shouldStop) return;
        array[k] = R[j++];
        updateBarHeight(k, array[k]);
        await sleep(speed);
        k++;
    }
}

// ---------- QUICK ----------
async function quickSort(array, low = 0, high = array.length - 1) {
    if (shouldStop) return;
    if (low >= high) {
        if (low === high) markSorted(low);
        return;
    }

    const pi = await partition(array, low, high);
    await quickSort(array, low, pi - 1);
    await quickSort(array, pi + 1, high);

    if (low === 0 && high === array.length - 1) markAllSorted();
}

async function partition(array, low, high) {
    const speed = getSpeed();
    const pivot = array[high];
    const bars = barContainer.querySelectorAll('.bar');
    bars[high].classList.add('pivot');

    let i = low - 1;

    for (let j = low; j < high; j++) {
        if (shouldStop) return;
        comparisons++; updateMetricsUI();
        highlightBars(j, high, 'comparing');
        await sleep(speed);

        if (array[j] < pivot) {
            i++;
            highlightBars(i, j, 'swapping');
            await sleep(speed);
            swapBars(i, j);
        }
    }

    swapBars(i + 1, high);
    bars[high].classList.remove('pivot');
    markSorted(i + 1);

    passCount++; updateMetricsUI();
    return i + 1;
}
