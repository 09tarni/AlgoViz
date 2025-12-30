// DOM Elements
const arrayInput = document.getElementById('arrayInput');
const generateBtn = document.getElementById('generateBtn');
const visualizeBtn = document.getElementById('visualizeBtn');
const algorithmSelect = document.getElementById('algorithm');
const speedInput = document.getElementById('speed');
const speedValue = document.getElementById('speedValue');
const visualization = document.getElementById('visualization');
const swapCountElement = document.getElementById('swapCount');

// Global variables
let array = [];
let isSorting = false;
let swapCount = 0;

// Initialize the application
function init() {
    generateRandomArray();
    updateSpeedValue();
    renderBars();
    setupEventListeners();
}

// Set up event listeners
function setupEventListeners() {
    generateBtn.addEventListener('click', generateRandomArray);
    visualizeBtn.addEventListener('click', startVisualization);
    speedInput.addEventListener('input', updateSpeedValue);
}

// Generate a random array
function generateRandomArray() {
    if (isSorting) return;
    
    const size = Math.floor(Math.random() * 15) + 5; // 5 to 20 elements
    array = Array.from({ length: size }, () => Math.floor(Math.random() * 90) + 10);
    arrayInput.value = array.join(', ');
    swapCount = 0;
    updateSwapCount();
    renderBars();
}

// Update speed display value
function updateSpeedValue() {
    speedValue.textContent = speedInput.value;
}

// Get animation speed in ms
function getSpeed() {
    return 200 - (speedInput.value * 1.9); // Convert 1-100 to 10-200ms
}

// Render bars in the visualization
function renderBars() {
    visualization.innerHTML = '';
    const maxHeight = Math.max(...array, 10); // Ensure we have a minimum height
    const barWidth = 100 / array.length;
    
    array.forEach((value, index) => {
        const bar = document.createElement('div');
        bar.className = 'bar';
        bar.style.height = `${(value / maxHeight) * 100}%`;
        bar.style.width = `${barWidth}%`;
        bar.setAttribute('data-value', value);
        bar.setAttribute('data-index', index);
        
        // Add value label for better readability
        const label = document.createElement('div');
        label.className = 'bar-label';
        label.textContent = value;
        label.style.color = '#fff';
        label.style.textAlign = 'center';
        label.style.fontSize = '12px';
        label.style.marginTop = '5px';
        
        bar.appendChild(label);
        visualization.appendChild(bar);
    });
}

// Update bar styles during visualization
function updateBarStyle(index, className) {
    const bars = document.querySelectorAll('.bar');
    if (index >= 0 && index < bars.length) {
        bars[index].className = `bar ${className}`;
    }
}

// Reset all bar styles
function resetBarStyles() {
    document.querySelectorAll('.bar').forEach(bar => {
        bar.className = 'bar';
    });
}

// Update swap count display
function updateSwapCount() {
    swapCountElement.textContent = swapCount;
}

// Sleep function for visualization
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Insertion Sort Algorithm
async function insertionSort(array) {
    const n = array.length;
    
    for (let i = 1; i < n; i++) {
        const key = array[i];
        updateBarStyle(i, 'pivot');
        let j = i - 1;
        
        // Highlight the current key and the element being compared
        updateBarStyle(j, 'comparing');
        await sleep(getSpeed());
        
        // Move elements of array[0..i-1] that are greater than key
        while (j >= 0 && array[j] > key) {
            // Highlight the comparison
            updateBarStyle(j, 'comparing');
            updateBarStyle(j + 1, 'comparing');
            
            // Shift the element
            array[j + 1] = array[j];
            
            // Update the visualization
            const bars = document.querySelectorAll('.bar');
            bars[j + 1].style.height = `${(array[j] / Math.max(...array, 10)) * 100}%`;
            bars[j + 1].setAttribute('data-value', array[j]);
            bars[j + 1].querySelector('.bar-label').textContent = array[j];
            
            // Reset the style after a short delay
            await sleep(getSpeed());
            updateBarStyle(j, '');
            updateBarStyle(j + 1, '');
            
            j--;
            
            // If we're not at the start, highlight the next comparison
            if (j >= 0) {
                updateBarStyle(j, 'comparing');
                await sleep(getSpeed());
            }
        }
        
        // Insert the key at the correct position
        array[j + 1] = key;
        
        // Update the visualization for the key's final position
        const bars = document.querySelectorAll('.bar');
        bars[j + 1].style.height = `${(key / Math.max(...array, 10)) * 100}%`;
        bars[j + 1].setAttribute('data-value', key);
        bars[j + 1].querySelector('.bar-label').textContent = key;
        
        // Mark as sorted up to i
        updateBarStyle(j + 1, 'sorted');
        
        // Reset the pivot highlight
        updateBarStyle(i, '');
        
        // Mark all elements up to i as sorted
        for (let k = 0; k <= i; k++) {
            updateBarStyle(k, 'sorted');
        }
        
        // Small delay to see the final position
        await sleep(getSpeed());
    }
    
    // Ensure all bars are marked as sorted at the end
    for (let i = 0; i < array.length; i++) {
        updateBarStyle(i, 'sorted');
    }
}

// Start the visualization
async function startVisualization() {
    if (isSorting) return;
    
    // Parse input array
    try {
        array = arrayInput.value
            .split(',')
            .map(item => parseInt(item.trim(), 10))
            .filter(item => !isNaN(item));
            
        if (array.length === 0) {
            alert('Please enter a valid array of numbers');
            return;
        }
    } catch (e) {
        alert('Invalid input format. Please enter numbers separated by commas.');
        return;
    }
    
    // Reset state
    isSorting = true;
    swapCount = 0;
    updateSwapCount();
    resetBarStyles();
    renderBars();
    
    // Disable controls during sorting
    arrayInput.disabled = true;
    generateBtn.disabled = true;
    visualizeBtn.disabled = true;
    algorithmSelect.disabled = true;
    
    // Start the selected algorithm
    const algorithm = algorithmSelect.value;
    
    try {
        switch (algorithm) {
            case 'bubble':
                await bubbleSort([...array]);
                break;
            case 'selection':
                await selectionSort([...array]);
                break;
            case 'insertion':
                await insertionSort([...array]);
                break;
            case 'merge':
                await mergeSort([...array]);
                break;
            case 'quick':
                await quickSort([...array]);
                break;
            default:
                await bubbleSort([...array]);
        }
    } catch (error) {
        console.error('Sorting error:', error);
    } finally {
        // Re-enable controls
        isSorting = false;
        arrayInput.disabled = false;
        generateBtn.disabled = false;
        visualizeBtn.disabled = false;
        algorithmSelect.disabled = false;
    }
}

// Placeholder for other sorting algorithms
async function bubbleSort(arr) {
    // Implementation for bubble sort
    const n = arr.length;
    for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
                swapCount++;
                updateSwapCount();
                
                // Update visualization
                const bars = document.querySelectorAll('.bar');
                bars[j].style.height = `${(arr[j] / Math.max(...arr, 10)) * 100}%`;
                bars[j].setAttribute('data-value', arr[j]);
                bars[j].querySelector('.bar-label').textContent = arr[j];
                
                bars[j + 1].style.height = `${(arr[j + 1] / Math.max(...arr, 10)) * 100}%`;
                bars[j + 1].setAttribute('data-value', arr[j + 1]);
                bars[j + 1].querySelector('.bar-label').textContent = arr[j + 1];
                
                // Highlight the bars being swapped
                updateBarStyle(j, 'swapping');
                updateBarStyle(j + 1, 'swapping');
                
                await sleep(getSpeed());
                
                // Reset the style
                updateBarStyle(j, '');
                updateBarStyle(j + 1, '');
            }
        }
        // Mark the last element as sorted
        updateBarStyle(n - i - 1, 'sorted');
    }
    // Mark the first element as sorted
    updateBarStyle(0, 'sorted');
}

async function selectionSort(arr) {
    // Implementation for selection sort
    const n = arr.length;
    
    for (let i = 0; i < n - 1; i++) {
        let minIndex = i;
        updateBarStyle(minIndex, 'pivot');
        
        for (let j = i + 1; j < n; j++) {
            updateBarStyle(j, 'comparing');
            await sleep(getSpeed() / 2);
            
            if (arr[j] < arr[minIndex]) {
                updateBarStyle(minIndex, '');
                minIndex = j;
                updateBarStyle(minIndex, 'pivot');
                await sleep(getSpeed() / 2);
            } else {
                updateBarStyle(j, '');
            }
        }
        
        if (minIndex !== i) {
            // Swap the elements
            [arr[i], arr[minIndex]] = [arr[minIndex], arr[i]];
            swapCount++;
            updateSwapCount();
            
            // Update visualization
            const bars = document.querySelectorAll('.bar');
            bars[i].style.height = `${(arr[i] / Math.max(...arr, 10)) * 100}%`;
            bars[i].setAttribute('data-value', arr[i]);
            bars[i].querySelector('.bar-label').textContent = arr[i];
            
            bars[minIndex].style.height = `${(arr[minIndex] / Math.max(...arr, 10)) * 100}%`;
            bars[minIndex].setAttribute('data-value', arr[minIndex]);
            bars[minIndex].querySelector('.bar-label').textContent = arr[minIndex];
            
            // Highlight the swap
            updateBarStyle(i, 'swapping');
            updateBarStyle(minIndex, 'swapping');
            
            await sleep(getSpeed());
        }
        
        // Mark the current element as sorted
        updateBarStyle(i, 'sorted');
        updateBarStyle(minIndex, '');
    }
    
    // Mark the last element as sorted
    updateBarStyle(n - 1, 'sorted');
}

async function mergeSort(arr, left = 0, right = arr.length - 1) {
    // Implementation for merge sort
    if (left < right) {
        const mid = Math.floor((left + right) / 2);
        
        // Highlight the current partition
        for (let i = left; i <= right; i++) {
            updateBarStyle(i, 'comparing');
        }
        await sleep(getSpeed());
        
        // Reset the highlight
        for (let i = left; i <= right; i++) {
            updateBarStyle(i, '');
        }
        
        await mergeSort(arr, left, mid);
        await mergeSort(arr, mid + 1, right);
        await merge(arr, left, mid, right);
    }
    
    // If this is the final merge, mark all as sorted
    if (left === 0 && right === arr.length - 1) {
        for (let i = 0; i < arr.length; i++) {
            updateBarStyle(i, 'sorted');
        }
    }
    
    return arr;
}

async function merge(arr, left, mid, right) {
    const n1 = mid - left + 1;
    const n2 = right - mid;
    
    // Create temp arrays
    const L = new Array(n1);
    const R = new Array(n2);
    
    // Copy data to temp arrays
    for (let i = 0; i < n1; i++) {
        L[i] = arr[left + i];
    }
    for (let j = 0; j < n2; j++) {
        R[j] = arr[mid + 1 + j];
    }
    
    // Merge the temp arrays back into arr
    let i = 0, j = 0, k = left;
    
    while (i < n1 && j < n2) {
        if (L[i] <= R[j]) {
            arr[k] = L[i];
            i++;
        } else {
            arr[k] = R[j];
            j++;
            swapCount++;
            updateSwapCount();
        }
        
        // Update visualization
        const bars = document.querySelectorAll('.bar');
        bars[k].style.height = `${(arr[k] / Math.max(...arr, 10)) * 100}%`;
        bars[k].setAttribute('data-value', arr[k]);
        bars[k].querySelector('.bar-label').textContent = arr[k];
        
        updateBarStyle(k, 'swapping');
        await sleep(getSpeed());
        updateBarStyle(k, '');
        
        k++;
    }
    
    // Copy the remaining elements of L[], if any
    while (i < n1) {
        arr[k] = L[i];
        
        // Update visualization
        const bars = document.querySelectorAll('.bar');
        bars[k].style.height = `${(arr[k] / Math.max(...arr, 10)) * 100}%`;
        bars[k].setAttribute('data-value', arr[k]);
        bars[k].querySelector('.bar-label').textContent = arr[k];
        
        updateBarStyle(k, 'swapping');
        await sleep(getSpeed());
        updateBarStyle(k, '');
        
        i++;
        k++;
    }
    
    // Copy the remaining elements of R[], if any
    while (j < n2) {
        arr[k] = R[j];
        
        // Update visualization
        const bars = document.querySelectorAll('.bar');
        bars[k].style.height = `${(arr[k] / Math.max(...arr, 10)) * 100}%`;
        bars[k].setAttribute('data-value', arr[k]);
        bars[k].querySelector('.bar-label').textContent = arr[k];
        
        updateBarStyle(k, 'swapping');
        await sleep(getSpeed());
        updateBarStyle(k, '');
        
        j++;
        k++;
    }
    
    // Mark the merged section as sorted
    for (let i = left; i <= right; i++) {
        updateBarStyle(i, 'sorted');
    }
    
    await sleep(getSpeed());
}

async function quickSort(arr, low = 0, high = arr.length - 1) {
    if (low < high) {
        // Partition the array and get the pivot index
        const pivotIndex = await partition(arr, low, high);
        
        // Recursively sort elements before and after partition
        await quickSort(arr, low, pivotIndex - 1);
        await quickSort(arr, pivotIndex + 1, high);
    }
    
    // If this is the final call, mark all as sorted
    if (low === 0 && high === arr.length - 1) {
        for (let i = 0; i < arr.length; i++) {
            updateBarStyle(i, 'sorted');
        }
    }
    
    return arr;
}

async function partition(arr, low, high) {
    // Choose the rightmost element as pivot
    const pivot = arr[high];
    
    // Highlight the pivot
    updateBarStyle(high, 'pivot');
    
    // Index of smaller element
    let i = low - 1;
    
    for (let j = low; j < high; j++) {
        // Highlight the current element being compared
        updateBarStyle(j, 'comparing');
        await sleep(getSpeed());
        
        // If current element is smaller than or equal to pivot
        if (arr[j] <= pivot) {
            i++;
            
            // Swap arr[i] and arr[j]
            [arr[i], arr[j]] = [arr[j], arr[i]];
            
            if (i !== j) {
                swapCount++;
                updateSwapCount();
                
                // Update visualization
                const bars = document.querySelectorAll('.bar');
                bars[i].style.height = `${(arr[i] / Math.max(...arr, 10)) * 100}%`;
                bars[i].setAttribute('data-value', arr[i]);
                bars[i].querySelector('.bar-label').textContent = arr[i];
                
                bars[j].style.height = `${(arr[j] / Math.max(...arr, 10)) * 100}%`;
                bars[j].setAttribute('data-value', arr[j]);
                bars[j].querySelector('.bar-label').textContent = arr[j];
                
                // Highlight the swap
                updateBarStyle(i, 'swapping');
                updateBarStyle(j, 'swapping');
                
                await sleep(getSpeed());
                
                // Reset the style
                updateBarStyle(i, '');
                updateBarStyle(j, '');
            }
        }
        
        // Reset the style
        updateBarStyle(j, '');
    }
    
    // Swap arr[i+1] and arr[high] (or pivot)
    [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
    
    // Update visualization for the final pivot position
    if (i + 1 !== high) {
        swapCount++;
        updateSwapCount();
        
        const bars = document.querySelectorAll('.bar');
        bars[i + 1].style.height = `${(arr[i + 1] / Math.max(...arr, 10)) * 100}%`;
        bars[i + 1].setAttribute('data-value', arr[i + 1]);
        bars[i + 1].querySelector('.bar-label').textContent = arr[i + 1];
        
        bars[high].style.height = `${(arr[high] / Math.max(...arr, 10)) * 100}%`;
        bars[high].setAttribute('data-value', arr[high]);
        bars[high].querySelector('.bar-label').textContent = arr[high];
        
        // Highlight the swap
        updateBarStyle(i + 1, 'swapping');
        updateBarStyle(high, 'swapping');
        
        await sleep(getSpeed());
    }
    
    // Reset the style
    updateBarStyle(i + 1, 'sorted');
    updateBarStyle(high, '');
    
    return i + 1;
}

// Initialize the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', init);
