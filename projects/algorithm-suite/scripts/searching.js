let searchArray = [];
let comparisons = 0;
let isRunning = false;

const speedSlider = document.getElementById('speed');
const speedValue = document.getElementById('speedValue');
const arrayInput = document.getElementById('arrayInput');
const targetInput = document.getElementById('targetInput');
const algorithm = document.getElementById('algorithm');
const visualizeBtn = document.getElementById('visualizeBtn');
const generateBtn = document.getElementById('generateBtn');
const visual = document.getElementById('search-visual');

speedSlider.oninput = e => speedValue.textContent = e.target.value;

generateBtn.onclick = () => generateArray();
visualizeBtn.onclick = () => visualize();

generateArray();

function generateArray(size = 15) {
    searchArray = Array.from({ length: size }, () =>
        Math.floor(Math.random() * 100) + 1
    );
    arrayInput.value = searchArray.join(', ');
    render(searchArray);
}

function render(arr) {
    visual.innerHTML = '';
    const max = Math.max(...arr);

    arr.forEach(v => {
        const bar = document.createElement('div');
        bar.className = 'search-item';

        bar.style.height = `${(v / max) * 100}%`;
        bar.style.width = '27px';          // ✅ BAR WIDTH
        bar.style.margin = '0 2px';        // ✅ GAP BETWEEN BARS

        const label = document.createElement('span');
        label.textContent = v;

        bar.appendChild(label);
        visual.appendChild(bar);
    });
}

function sleep(ms) {
    return new Promise(r => setTimeout(r, ms));
}

function speed() {
    return 110 - speedSlider.value;
}

async function visualize() {
    if (isRunning) return;

    const target = Number(targetInput.value);
    if (isNaN(target)) return alert('Enter target');

    searchArray = arrayInput.value
        .split(',')
        .map(v => Number(v.trim()))
        .filter(v => !isNaN(v));

    render(searchArray);

    comparisons = 0;
    document.getElementById('s-comparisons').textContent = 0;

    isRunning = true;
    visualizeBtn.disabled = generateBtn.disabled = true;

    if (algorithm.value === 'linear')
        await linearSearch(searchArray, target);
    else
        await binarySearch(searchArray, target);

    visualizeBtn.disabled = generateBtn.disabled = false;
    isRunning = false;
}

async function linearSearch(arr, target) {
    const bars = document.querySelectorAll('.search-item');

    for (let i = 0; i < arr.length; i++) {
        comparisons++;
        document.getElementById('s-comparisons').textContent = comparisons;

        bars[i].classList.add('checking');
        await sleep(speed());

        if (arr[i] === target) {
            bars[i].classList.remove('checking');
            bars[i].classList.add('found');
            return;
        }

        bars[i].classList.remove('checking');
        bars[i].classList.add('visited');
    }
}

async function binarySearch(arr, target) {
    arr.sort((a, b) => a - b);
    render(arr);

    let l = 0, r = arr.length - 1;
    const bars = document.querySelectorAll('.search-item');

    while (l <= r) {
        const m = Math.floor((l + r) / 2);
        comparisons++;
        document.getElementById('s-comparisons').textContent = comparisons;

        bars[m].classList.add('mid');
        await sleep(speed());

        if (arr[m] === target) {
            bars[m].classList.remove('mid');
            bars[m].classList.add('found');
            return;
        }

        bars[m].classList.remove('mid');
        bars[m].classList.add('visited');

        if (arr[m] < target) l = m + 1;
        else r = m - 1;
    }
}
