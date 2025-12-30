console.log('Searching script loaded!');

let searchArray = [];
let isSorting = false;
let speedSlider, speedValue, arrayInput, targetInput;
let algorithmDropdown, visualizeBtn, generateBtn, visualContainer;
let comparisons = 0;
let startTime = 0;

// Initialize the application when the window loads
window.onload = () => {
    try {
        // Get DOM elements
        speedSlider = document.getElementById('speed');
        speedValue = document.getElementById('speedValue');
        arrayInput = document.getElementById('arrayInput');
        targetInput = document.getElementById('targetInput');
        algorithmDropdown = document.getElementById('algorithm');
        visualizeBtn = document.getElementById('visualizeBtn');
        generateBtn = document.getElementById('generateBtn');
        visualContainer = document.getElementById('search-visual');

        // Verify all elements were found
        if (!speedSlider || !speedValue || !arrayInput || !targetInput || 
            !algorithmDropdown || !visualizeBtn || !generateBtn || !visualContainer) {
            console.error('One or more required elements not found in the DOM');
            return;
        }

        // Set up event listeners
        speedSlider.oninput = e => speedValue.textContent = e.target.value;
        generateBtn.addEventListener('click', generateRandomArray);
        visualizeBtn.addEventListener('click', startVisualization);

        // Initialize with a random array
        console.log('Initializing with random array...');
        generateRandomArray();
    } catch (error) {
        console.error('Error during initialization:', error);
    }
};

// Generate a random array of numbers
function generateRandomArray(size = 15) {
    console.log('generateRandomArray called');
    try {
        // Always allow generating a new array
        searchArray = Array.from({ length: size }, () => 
            Math.floor(Math.random() * 100) + 1
        );
        console.log('Generated array:', searchArray);
        
        if (!arrayInput) {
            console.error('arrayInput is not defined');
            arrayInput = document.getElementById('arrayInput');
            if (!arrayInput) {
                console.error('Could not find arrayInput element');
                return;
            }
        }
        
        arrayInput.value = searchArray.join(', ');
        console.log('Input field updated');
        
        displayArray(searchArray);
        
        // Make sure the buttons are enabled
        if (!visualizeBtn) {
            console.log('Getting visualizeBtn element');
            visualizeBtn = document.getElementById('visualizeBtn');
        }
        if (visualizeBtn) {
            visualizeBtn.disabled = false;
        }
        
        if (generateBtn) {
            generateBtn.disabled = false;
        }
        
        console.log('Random array generation completed');
    } catch (error) {
        console.error('Error in generateRandomArray:', error);
    }
}

// Display the array as visual blocks
function displayArray(array) {
    visualContainer.innerHTML = '';

    array.forEach((value, i) => {
        const block = document.createElement('div');
        block.className = 'search-item';
        block.textContent = value;
        block.style.width = `${100 / array.length}%`;
        block.style.height = '60px';
        block.style.display = 'flex';
        block.style.alignItems = 'center';
        block.style.justifyContent = 'center';
        block.style.transition = 'all 0.3s ease';
        visualContainer.appendChild(block);
    });
}

// Helper function to pause execution
function sleep(ms) {
    return new Promise(r => setTimeout(r, ms));
}

// Calculate animation speed based on slider value
function getSpeed() {
    return 110 - speedSlider.value;
}

// Highlight a specific block
function highlight(index, className) {
    const blocks = document.querySelectorAll('.search-item');
    if (blocks[index]) {
        blocks[index].classList.add(className);
    }
}

// Remove a specific class from all blocks
function clearClass(className) {
    document.querySelectorAll('.search-item').forEach(block => {
        block.classList.remove(className);
    });
}

// Start the visualization process
async function startVisualization() {
    if (isSorting) return;
    
    const target = parseInt(targetInput.value);
    if (isNaN(target)) {
        alert('Please enter a valid target number');
        return;
    }

    // Update array from input if changed
    if (arrayInput.value.trim()) {
        searchArray = arrayInput.value.split(',')
            .map(v => parseInt(v.trim()))
            .filter(v => !isNaN(v));
        displayArray(searchArray);
    }

    // Reset metrics
    comparisons = 0;
    document.getElementById('s-comparisons').textContent = '0';
    document.getElementById('s-time').textContent = '0 ms';
    startTime = performance.now();

    // Disable buttons during visualization
    isSorting = true;
    visualizeBtn.disabled = true;
    generateBtn.disabled = true;

    try {
        // Run the selected algorithm
        if (algorithmDropdown.value === 'linear') {
            await linearSearch(searchArray, target);
        } else {
            await binarySearch(searchArray, target);
        }
    } catch (error) {
        console.error('Error during search:', error);
    } finally {
        // Re-enable buttons
        isSorting = false;
        visualizeBtn.disabled = false;
        generateBtn.disabled = false;
    }

    // Update final time
    document.getElementById('s-time').textContent = 
        `${(performance.now() - startTime).toFixed(2)} ms`;
}

// Linear search algorithm
async function linearSearch(arr, target) {
    clearClass('found');
    clearClass('checking');
    
    for (let i = 0; i < arr.length; i++) {
        if (!isSorting) return; // Allow early termination
        
        comparisons++;
        document.getElementById('s-comparisons').textContent = comparisons;
        
        highlight(i, 'checking');
        await sleep(getSpeed());

        if (arr[i] === target) {
            highlight(i, 'found');
            return;
        }
        
        // Clear previous highlight
        clearClass('checking');
    }
}

// Binary search algorithm
async function binarySearch(arr, target) {
    // Sort the array for binary search
    searchArray = [...arr].sort((a, b) => a - b);
    displayArray(searchArray);
    await sleep(100); // Allow time for display update

    let left = 0;
    let right = searchArray.length - 1;

    while (left <= right) {
        if (!isSorting) return; // Allow early termination
        
        const mid = Math.floor((left + right) / 2);
        comparisons++;
        document.getElementById('s-comparisons').textContent = comparisons;

        // Highlight current search range and middle element
        clearClass('boundary');
        clearClass('mid');
        highlight(left, 'boundary');
        highlight(right, 'boundary');
        highlight(mid, 'mid');

        await sleep(getSpeed());

        if (searchArray[mid] === target) {
            clearClass('boundary');
            clearClass('mid');
            highlight(mid, 'found');
            return;
        }

        if (searchArray[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
}