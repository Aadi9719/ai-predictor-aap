alert("Memory Loaded");

// ========================================
// MEMORY.JS
// AI MEMORY / HISTORY STORAGE
// ========================================

// ----------------------------------------
// Safe JSON loader
// ----------------------------------------

function loadJSON(key, fallback) {

    try {

        const value = localStorage.getItem(key);

        if (value === null) {
            return fallback;
        }

        const parsed = JSON.parse(value);

        return parsed;

    } catch (error) {

        console.error(
            "Memory load error:",
            key,
            error
        );

        return fallback;
    }
}

// ----------------------------------------
// Main AI data
// ----------------------------------------

let allResults =
    loadJSON("allResults", []);

if (!Array.isArray(allResults)) {
    allResults = [];
}

// ----------------------------------------
// AI win/loss counters
// ----------------------------------------

let aiWins =
    Number(localStorage.getItem("aiWins")) || 0;

let aiLosses =
    Number(localStorage.getItem("aiLosses")) || 0;

// ----------------------------------------
// PURE TENSORFLOW AI WIN / LOSS COUNTERS
// ----------------------------------------

let tfAiWins =
    Number(localStorage.getItem("tfAiWins")) || 0;

let tfAiLosses =
    Number(localStorage.getItem("tfAiLosses")) || 0;

// ----------------------------------------
// Prediction history
// ----------------------------------------

let predictionHistory =
    loadJSON("predictionHistory", []);

if (!Array.isArray(predictionHistory)) {
    predictionHistory = [];
}

// ----------------------------------------
// Pattern memory
// ----------------------------------------

let patternMemory =
    loadJSON("patternMemory", {});

if (
    patternMemory === null ||
    typeof patternMemory !== "object" ||
    Array.isArray(patternMemory)
) {
    patternMemory = {};
}


// ----------------------------------------
// BIG / SMALL MEMORY
// IMPORTANT: always initialize it
// ----------------------------------------

let bigSmallMemory =
    loadJSON("bigSmallMemory", {});

if (
    bigSmallMemory === null ||
    typeof bigSmallMemory !== "object" ||
    Array.isArray(bigSmallMemory)
) {
    bigSmallMemory = {};
}


// ----------------------------------------
// COLOR MEMORY
// ----------------------------------------

let colorMemory =
    loadJSON("colorMemory", {});

if (
    colorMemory === null ||
    typeof colorMemory !== "object" ||
    Array.isArray(colorMemory)
) {
    colorMemory = {};
}


// ----------------------------------------
// Current prediction
// ----------------------------------------

let nextPrediction = null;


// ----------------------------------------
// Save helper
// ----------------------------------------

function saveMemory(key, value) {

    try {

        localStorage.setItem(
            key,
            JSON.stringify(value)
        );

        return true;

    } catch (error) {

        console.error(
            "Memory save error:",
            key,
            error
        );

        return false;
    }
}


// ========================================
// SAVE ALL MAIN MEMORY
// ========================================

function saveAllMemory() {

    saveMemory(
        "allResults",
        allResults
    );

    saveMemory(
        "patternMemory",
        patternMemory
    );

    saveMemory(
        "bigSmallMemory",
        bigSmallMemory
    );

    saveMemory(
        "colorMemory",
        colorMemory
    );

    saveMemory(
        "predictionHistory",
        predictionHistory
    );

    localStorage.setItem(
        "aiWins",
        String(aiWins)
    );

    localStorage.setItem(
        "aiLosses",
        String(aiLosses)
    );
}

function saveActualResult(actualResult) {

    actualResult = Number(actualResult);

    if (
        !Number.isInteger(actualResult) ||
        actualResult < 0 ||
        actualResult > 9
    ) {
        alert("Invalid actual result");
        return false;
    }

    if (!Array.isArray(allResults)) {
        alert("RESULT HISTORY INVALID");
        return false;
    }

    const originalHistory = [...allResults];

    const previousTestStorage =
        localStorage.getItem("finalTestResults");

    const previousContextStorage =
        localStorage.getItem("finalTestStartContext");

    let finalTestResults = [];

    try {
        finalTestResults = JSON.parse(
            previousTestStorage || "[]"
        );
    } catch (error) {
        alert("FINAL TEST DATA ERROR");
        return false;
    }

    if (
        !Array.isArray(finalTestResults) ||
        finalTestResults.length > 500
    ) {
        alert("FINAL TEST DATA INVALID");
        return false;
    }

    // First test result se pehle ke 5 results
    let contextToSave = null;

    if (finalTestResults.length === 0) {

        if (allResults.length < 5) {
            alert("5 OLD RESULTS REQUIRED");
            return false;
        }

        contextToSave = allResults.slice(0, 5);
    }

    // Save actual result in main history
    allResults.unshift(actualResult);

    if (allResults.length > 50000) {
        allResults.pop();
    }

    // Collect only first 500 new results
    if (finalTestResults.length < 500) {
        finalTestResults.unshift(actualResult);
    }

    try {

        localStorage.setItem(
            "finalTestResults",
            JSON.stringify(finalTestResults)
        );

        if (contextToSave !== null) {
            localStorage.setItem(
                "finalTestStartContext",
                JSON.stringify(contextToSave)
            );
        }

        const saved = saveMemory(
            "allResults",
            allResults
        );

        if (!saved) {
            throw new Error("History save failed");
        }

    } catch (error) {

        allResults.splice(
            0,
            allResults.length,
            ...originalHistory
        );

        try {

            if (previousTestStorage === null) {
                localStorage.removeItem("finalTestResults");
            } else {
                localStorage.setItem(
                    "finalTestResults",
                    previousTestStorage
                );
            }

            if (previousContextStorage === null) {
                localStorage.removeItem("finalTestStartContext");
            } else {
                localStorage.setItem(
                    "finalTestStartContext",
                    previousContextStorage
                );
            }

            saveMemory("allResults", allResults);

        } catch (restoreError) {
            console.error("Rollback failed:", restoreError);
        }

        alert("RESULT SAVE FAILED\n\n" + error.message);
        return false;
    }

    if (typeof updateAIMemoryStats === "function") {
        updateAIMemoryStats();
    }

    alert(
        "FINAL TEST COLLECTION = " +
        finalTestResults.length +
        " / 500"
    );

    return true;
}

function updateLearningAge() {

    for (
        const pattern in patternMemory
    ) {

        const memory =
            patternMemory[pattern];

        if (
            !memory ||
            typeof memory !== "object"
        ) {
            continue;
        }

        memory.learningAge =
            Number(memory.learningAge) || 0;

        memory.learningAge++;

        if (
            memory.learningAge > 100
        ) {

            memory.learningAge = 100;
        }
    }

const saved = saveMemory("patternMemory", patternMemory);

if (!saved) {
    console.error("Pattern memory save failed!");
    return false;
}

if (typeof updateAIMemoryStats === "function") {
    updateAIMemoryStats();
}

return true;
}

// PATTERN LEARNING MEMORY

function updateLearningMemory(actualResult, predictionInput) {
    actualResult = Number(actualResult);

    if (
        !Number.isInteger(actualResult) ||
        actualResult < 0 ||
        actualResult > 9
    ) {
        console.warn("Invalid pattern result:", actualResult);
        return false;
    }

    if (!Array.isArray(predictionInput) || predictionInput.length !== 5) {
        console.warn("Invalid prediction input:", predictionInput);
        return false;
    }

    const input = predictionInput.map(Number);

    if (
        input.some(n => !Number.isInteger(n) || n < 0 || n > 9)
    ) {
        console.warn("Invalid pattern input:", input);
        return false;
    }

    const pattern = input.join("-");

    if (
        !patternMemory[pattern] ||
        typeof patternMemory[pattern] !== "object"
    ) {
        patternMemory[pattern] = {
            nextNumbers: {},
            total: 0,
            wins: 0,
            losses: 0,
            reward: 0,
            penalty: 0,
            trust: 50,
            patternWeight: 50,
            confidence: 0,
            stability: 0,
            colorStability: 0,
            learningAge: 0
        };
    }

    const memory = patternMemory[pattern];

    if (
    !memory.bigSmall ||
    typeof memory.bigSmall !== "object" ||
    Array.isArray(memory.bigSmall)
) {
    memory.bigSmall = {
        BIG: 0,
        SMALL: 0
    };
}

memory.bigSmall.BIG =
    Number.isFinite(Number(memory.bigSmall.BIG))
        ? Math.max(0, Number(memory.bigSmall.BIG))
        : 0;

memory.bigSmall.SMALL =
    Number.isFinite(Number(memory.bigSmall.SMALL))
        ? Math.max(0, Number(memory.bigSmall.SMALL))
        : 0;

if (actualResult >= 5) {
    memory.bigSmall.BIG++;
} else {
    memory.bigSmall.SMALL++;
}

    
if (
    !memory.color ||
    typeof memory.color !== "object" ||
    Array.isArray(memory.color)
) {
    memory.color = {
        GREEN: 0,
        RED: 0,
        VIOLET: 0
    };
}

for (const key of ["GREEN", "RED", "VIOLET"]) {
    const value = Number(memory.color[key]);

    memory.color[key] =
        Number.isFinite(value)
            ? Math.max(0, value)
            : 0;
}

if ([1, 3, 7, 9].includes(actualResult)) {
    memory.color.GREEN++;
} else if ([2, 4, 6, 8].includes(actualResult)) {
    memory.color.RED++;
} else if ([0, 5].includes(actualResult)) {
    memory.color.VIOLET++;
}
     
    if (
        !memory.nextNumbers ||
        typeof memory.nextNumbers !== "object"
    ) {
        memory.nextNumbers = {};
    }

    memory.nextNumbers[actualResult] =
        (Number(memory.nextNumbers[actualResult]) || 0) + 1;

    memory.total = (Number(memory.total) || 0) + 1;

    const saved = saveMemory("patternMemory", patternMemory);

if (!saved) {
    console.error("Pattern Memory Save Failed");
    return false;
}

    if (typeof updateAIMemoryStats === "function") {
        updateAIMemoryStats();
    }

    console.log("New pattern learned:", pattern, "→", actualResult);

    return true;
}

// BIG / SMALL LEARNING MEMORY

function updateBigSmallMemory(actualResult) {
    actualResult = Number(actualResult);

    if (
        !Number.isInteger(actualResult) ||
        actualResult < 0 ||
        actualResult > 9
    ) {
        console.warn("Invalid Big/Small result:", actualResult);
        return false;
    }

    const category = actualResult >= 5 ? "Big" : "Small";

    if (
        !bigSmallMemory ||
        typeof bigSmallMemory !== "object" ||
        Array.isArray(bigSmallMemory)
    ) {
        bigSmallMemory = {};
    }

    if (!bigSmallMemory[category]) {
        bigSmallMemory[category] = {
            count: 0,
            numbers: {}
        };
    }

    const memory = bigSmallMemory[category];

    memory.count = (Number(memory.count) || 0) + 1;

    if (!memory.numbers || typeof memory.numbers !== "object") {
        memory.numbers = {};
    }

    memory.numbers[actualResult] =
        (Number(memory.numbers[actualResult]) || 0) + 1;

    const saved = saveMemory("bigSmallMemory", bigSmallMemory);

if (!saved) {
    console.error("Big/Small memory save failed!");
    return false;
}

    if (typeof updateAIMemoryStats === "function") {
        updateAIMemoryStats();
    }

    console.log("Big/Small learned:", category, actualResult);

    return true;
}

// COLOR LEARNING MEMORY
function updateColorMemory(actualResult) {
    actualResult = Number(actualResult);

    if (
        !Number.isInteger(actualResult) ||
        actualResult < 0 ||
        actualResult > 9
    ) {
        console.warn("Invalid color result:", actualResult);
        return false;
    }

    let color;

if ([1, 3, 7, 9].includes(actualResult)) {
    color = "Green";
} else if ([2, 4, 6, 8].includes(actualResult)) {
    color = "Red";
} else if ([0, 5].includes(actualResult)) {
    color = "Violet";
}

    if (
        !colorMemory ||
        typeof colorMemory !== "object" ||
        Array.isArray(colorMemory)
    ) {
        colorMemory = {};
    }

    if (!colorMemory[color]) {
        colorMemory[color] = {
            count: 0,
            numbers: {}
        };
    }

    const memory = colorMemory[color];

    memory.count = (Number(memory.count) || 0) + 1;

    if (!memory.numbers || typeof memory.numbers !== "object") {
        memory.numbers = {};
    }

    memory.numbers[actualResult] =
        (Number(memory.numbers[actualResult]) || 0) + 1;

    const saved = saveMemory("colorMemory", colorMemory);

if (!saved) {
    console.error("Color memory save failed!");
    return false;
}

    if (typeof updateAIMemoryStats === "function") {
        updateAIMemoryStats();
    }

    console.log("Color learned:", color, actualResult);

    return true;
}

// SELF LEARNING
function selfLearning(pattern, isWin) {
    if (
        !pattern ||
        !patternMemory[pattern] ||
        typeof patternMemory[pattern] !== "object"
    ) {
        console.warn("Pattern not found for self-learning:", pattern);
        return false;
    }

    const memory = patternMemory[pattern];

    if (isWin) {
        memory.wins = (Number(memory.wins) || 0) + 1;
    } else {
        memory.losses = (Number(memory.losses) || 0) + 1;
    }

    const wins = Number(memory.wins) || 0;
    const losses = Number(memory.losses) || 0;
    const total = wins + losses;

    memory.winRate = total > 0
        ? Number(((wins / total) * 100).toFixed(2))
        : 0;

    const saved = saveMemory(
    "patternMemory",
    patternMemory
);

if (!saved) {
    console.error("Self-learning memory save failed!");
    return false;
}

    if (typeof updateAIMemoryStats === "function") {
        updateAIMemoryStats();
    }

    console.log("Self-learning updated:", pattern, isWin);

    return true;
}

// ========================================
// REWARD / PENALTY
// ========================================

function updateRewardPenalty(
    pattern,
    isWin
) {

    if (
        !pattern ||
        !patternMemory[pattern]
    ) {
        return false;
    }

    const memory =
        patternMemory[pattern];

    memory.reward =
        Number(memory.reward) || 0;

    memory.penalty =
        Number(memory.penalty) || 0;

    memory.trust =
        Number(memory.trust);

    if (
        !Number.isFinite(memory.trust)
    ) {
        memory.trust = 50;
    }

    memory.patternWeight =
        Number(memory.patternWeight);

    if (
        !Number.isFinite(memory.patternWeight)
    ) {
        memory.patternWeight = 50;
    }

    if (isWin) {

        memory.reward++;

        memory.trust += 1;

        memory.patternWeight += 1;

    } else {

        memory.penalty++;

        memory.trust -= 1;

        memory.patternWeight -= 1;
    }

    // Safe limits

    memory.trust =
        Math.max(
            0,
            Math.min(
                100,
                memory.trust
            )
        );

    memory.patternWeight =
        Math.max(
            0,
            Math.min(
                100,
                memory.patternWeight
            )
        );


    const saved = saveMemory(
    "patternMemory",
    patternMemory
);

if (!saved) {
    console.error("Reward/Penalty memory save failed!");
    return false;
}

return true;
}

// ========================================
// PREDICTION HISTORY
// ========================================

function savePredictionHistory(prediction, actualResult) {

    prediction = Number(prediction);
    actualResult = Number(actualResult);

    if (
        !Number.isInteger(prediction) ||
        prediction < 0 ||
        prediction > 9 ||
        !Number.isInteger(actualResult) ||
        actualResult < 0 ||
        actualResult > 9
    ) {
        console.warn("Invalid prediction history data.");
        return false;
    }

    const status =
        prediction === actualResult
            ? "WIN"
            : "LOSS";

    predictionHistory.unshift({

        time: new Date().toLocaleTimeString(),

        prediction: prediction,

        result: actualResult,

        status: status
    });

    if (predictionHistory.length > 100) {
        predictionHistory.pop();
    }

const saved = saveMemory(
    "predictionHistory",
    predictionHistory
);

if (!saved) {
    console.error("Prediction history save failed!");
    predictionHistory.shift();
    return false;
}

return true;
}

// ========================================
// RESET MEMORY
// ========================================

function resetAIMemory() {

    localStorage.removeItem(
        "patternMemory"
    );

    localStorage.removeItem(
        "allResults"
    );

    localStorage.removeItem(
        "predictionHistory"
    );

    localStorage.removeItem(
        "bigSmallMemory"
    );

    localStorage.removeItem(
        "colorMemory"
    );

    localStorage.removeItem(
        "aiWins"
    );

    localStorage.removeItem(
        "aiLosses"
    );

    patternMemory = {};

    allResults = [];

    predictionHistory = [];

    bigSmallMemory = {};

    colorMemory = {};

    aiWins = 0;

    aiLosses = 0;

    nextPrediction = null;
}

// ========================================
// PHONE / Acode MEMORY TEST
// ========================================

function testMemoryStoragePhone() {

    const patternCount =
        Object.keys(
            patternMemory
        ).length;

    alert(

        "MEMORY TEST\n\n" +

        "Saved Results = " +
        allResults.length +

        "\n\nPatterns = " +
        patternCount +

        "\n\nBig/Small Memory = " +
        Object.keys(
            bigSmallMemory
        ).length +

        "\n\nColor Memory = " +
        Object.keys(
            colorMemory
        ).length +

        "\n\nPrediction History = " +
        predictionHistory.length +

        "\n\nAI Wins = " +
        aiWins +

        "\n\nAI Losses = " +
        aiLosses +

        "\n\nMEMORY CONNECTED ✅"
    );
}

// ========================================
// MEMORY RESET BUTTON
// ========================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const resetButton =
            document.getElementById(
                "resetMemoryBtn"
            );

        if (!resetButton) {
            return;
        }

        resetButton.onclick =
            function () {

                if (
                    !confirm(
                        "Kya aap AI Memory Reset karna chahte hain?"
                    )
                ) {
                    return;
                }

                resetAIMemory();

                alert(
                    "AI Memory Successfully Reset ✅"
                );

                location.reload();
            };
    }
);


function updateAIMemoryStats() {

    const resultsElement =
        document.getElementById("savedResultsCount");

    const patternsElement =
        document.getElementById("savedPatternsCount");

    const totalResults =
        Array.isArray(allResults)
            ? allResults.length
            : 0;

    const totalPatterns =
        patternMemory &&
        typeof patternMemory === "object" &&
        !Array.isArray(patternMemory)
            ? Object.keys(patternMemory).length
            : 0;

    if (resultsElement) {
        resultsElement.textContent = totalResults;
    }

    if (patternsElement) {
        patternsElement.textContent = totalPatterns;
    }
}
