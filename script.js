// ========================================
// SCRIPT.JS
// MAIN APP FLOW
// ========================================

alert("Script.js Loaded ✅");

// ========================================
// PENDING PREDICTION
// ========================================

let pendingPrediction = null;
let pendingInput = null;


// ========================================
// DOM READY
// ========================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const analyzeBtn =
            document.getElementById("analyzeBtn");

        const checkBtn =
            document.getElementById("checkBtn");


        // =================================
        // SAFETY CHECK
        // =================================

        if (!analyzeBtn) {
            console.error(
                "Analyze button not found"
            );
        }

        if (!checkBtn) {
            console.error(
                "Check button not found"
            );
        }


        // =================================
        // ANALYZE AI
        // =================================

        if (analyzeBtn) {

            analyzeBtn.onclick =
              async function () {

        pendingPrediction = null;
        pendingInput = null;
                  
                    console.log(
                        "Analyze AI started"
                    );


                    // -----------------------------
                    // READ 5 INPUTS
                    // -----------------------------

                    const input = [

                        Number(
                            document.getElementById("n1").value
                        ),

                        Number(
                            document.getElementById("n2").value
                        ),

                        Number(
                            document.getElementById("n3").value
                        ),

                        Number(
                            document.getElementById("n4").value
                        ),

                        Number(
                            document.getElementById("n5").value
                        )

                    ];


                    // -----------------------------
                    // VALIDATE
                    // -----------------------------

                    if (
                        input.some(
                            n =>
                                !Number.isInteger(n) ||
                                n < 0 ||
                                n > 9
                        )
                    ) {

                        alert(
                            "Please enter all 5 numbers between 0 and 9."
                        );

                        return;
                    }


                    // =================================
                    // FREEZE EXACT INPUT
                    // =================================

                    pendingInput =
                        [...input];


                    // =================================
                    // GET AI PREDICTION
                    // =================================

                    let prediction = null;


                    if (
                        typeof getFinalPrediction ===
                        "function"
                    ) {

                        try {

                            prediction =
    await getFinalPrediction(input);

                            alert(
    "ANALYZE RECEIVED\n\n" +
    "Prediction = " + prediction +
    "\nAI Confidence = " +
    latestAIConfidence + "%"
);
                            
       } catch (error) {

                            console.error(
                                "Prediction error:",
                                error
                            );

                            alert(
                                "AI Prediction Error:\n" +
                                error.message
                            );

                            pendingPrediction = null;

                            return;
                        }

                    } else {

                        alert(
                            "getFinalPrediction() missing hai."
                        );

                        pendingPrediction = null;

                        return;
                    }


                    // =================================
                    // VALIDATE PREDICTION
                    // =================================

if (
    prediction === null ||
    prediction === undefined ||
    !Number.isInteger(Number(prediction)) ||
    Number(prediction) < 0 ||
    Number(prediction) > 9
) {

    pendingPrediction = null;

// Forward Test ke liye input safe rakho
// pendingInput ko null mat karo

    if (typeof nextPrediction !== "undefined") {
        nextPrediction = null;
    }

    const resultBox =
        document.getElementById("result");

    if (resultBox) {
        resultBox.innerHTML = `
            <h2>AI Prediction</h2>
            <h3>NO PREDICTION</h3>
            <p>AI confidence is below the required threshold.</p>
            <p>Current Confidence:
            <b>${Number(latestAIConfidence || 0).toFixed(2)}%</b>
            </p>
            <p>Please wait for a more reliable prediction.</p>
        `;
    }

    const debugPrediction =
        document.getElementById("debugPrediction");

    const debugSource =
        document.getElementById("debugSource");

    const debugMemory =
        document.getElementById("debugMemory");

    if (debugPrediction) {
        debugPrediction.innerText = "NO PREDICTION";
    }

    if (debugSource) {
        debugSource.innerText = "🧠 AI";
    }

    if (debugMemory) {
        debugMemory.innerText = "NO PENDING RESULT";
    }

    if (typeof updateStats === "function") {
        updateStats();
    }

    return;
}

         pendingPrediction =
         Number(prediction);

                    // Existing global variable
                    nextPrediction =
                        pendingPrediction;

                  alert(
    "PENDING PREDICTION SAVED\n\n" +
    "pendingPrediction = " + pendingPrediction +
    "\nnextPrediction = " + nextPrediction
);

                    // =================================
                    // AI SCORES
                    // =================================

                    let confidence = 0;
                    let trendScore = 0;
                    let aiScore = 0;

confidence = Math.max(
    0,
    Math.min(
        100,
        Number(latestAIConfidence) || 0
    )
);

                    if (
                        typeof getTrendScore ===
                        "function"
                    ) {

                        try {

                            trendScore =
                                Number(
                                    getTrendScore()
                                ) || 0;

                        } catch (error) {

                            console.error(
                                "Trend error:",
                                error
                            );
                        }
                    }


                    if (
                        typeof getFinalAIScore ===
                        "function"
                    ) {

                        try {

                            aiScore =
                                Number(
                                    getFinalAIScore()
                                ) || 0;

                        } catch (error) {

                            console.error(
                                "AI score error:",
                                error
                            );
                        }
                    }


                    const pattern =
                        pendingInput.join(",");


                    // =================================
                    // HOT / COLD
                    // =================================

                    let hotCold = {
                        hot: null,
                        cold: null
                    };


                    if (
                        typeof getHotColdNumbers ===
                        "function"
                    ) {

                        try {

    const hotColdResult = getHotColdNumbers();

if (
    hotColdResult &&
    typeof hotColdResult === "object"
) {
    hotCold = {
        hot: hotColdResult.hot ?? null,
        cold: hotColdResult.cold ?? null
    };
}

                        } catch (error) {

                            console.error(
                                "Hot/cold error:",
                                error
                            );
                        }
                    }

                    // =================================
                    // DISPLAY RESULT
                    // =================================

                    const resultBox =
                        document.getElementById("result");

                  alert(
    "RESULT BOX CHECK\n\n" +
    "Element Found = " + !!resultBox +
    "\nElement ID = " +
    (resultBox ? resultBox.id : "NOT FOUND")
);
                  
                    if (resultBox) {

                        resultBox.innerHTML = `

                            <h2>AI Prediction 🔥</h2>

                            Final Prediction :
                            <b>${pendingPrediction}</b>

                            <br><br>

                            Color :
                            <b>
                            ${
                                typeof getColorPrediction ===
                                "function"
                                    ? getColorPrediction(
                                        pendingPrediction
                                    )
                                    : "-"
                            }
                            </b>

                            <br><br>

                            Big/Small :
                            <b>
                            ${
                                typeof getBigSmallPrediction ===
                                "function"
                                    ? getBigSmallPrediction(
                                        pendingPrediction
                                    )
                                    : "-"
                            }
                            </b>

                            <br><br>

        Confidence :
<b>${confidence}%</b>

<br>

Prediction Status :
<b>
${confidence < 60 ? "LOW CONFIDENCE" : "MODEL CONFIDENCE ≥ 60%"}
</b>

                            <br><br>

                            Pattern :
                            <b>${pattern}</b>

                            <br><br>

                            Trend Score :
                            <b>${trendScore}%</b>

                            <br><br>

                            Hot Number :
                            <b>${hotCold.hot ?? "-"}</b>

                            <br><br>

                            Cold Number :
                            <b>${hotCold.cold ?? "-"}</b>

                            <br><br>

                            AI Score :
                            <b>${aiScore}%</b>

                            <br><br>

                            Total Saved Numbers :
                            <b>
                                ${
                                    Array.isArray(allResults)
                                        ? allResults.length
                                        : 0
                                }
                            </b>
                        `;
                    }

    alert(
    "RESULT HTML UPDATED\n\n" +
    "Displayed Prediction = " +
    pendingPrediction +
    "\nHTML Length = " +
    (resultBox
        ? resultBox.innerHTML.length
        : "RESULT BOX NOT FOUND")
);

                    // =================================
                    // DEBUG
                    // =================================

                    const debugPattern =
                        document.getElementById(
                            "debugPattern"
                        );

                    const debugPrediction =
                        document.getElementById(
                            "debugPrediction"
                        );

                    const debugSource =
                        document.getElementById(
                            "debugSource"
                        );

                    const debugMemory =
                        document.getElementById(
                            "debugMemory"
                        );


                    if (debugPattern) {
                        debugPattern.innerText =
                            pattern;
                    }

                    if (debugPrediction) {
                        debugPrediction.innerText =
                            pendingPrediction;
                    }

                    if (debugSource) {
                        debugSource.innerText =
                            "🧠 AI";
                    }

                    if (debugMemory) {
                        debugMemory.innerText =
                            "PENDING RESULT";
                    }


                    if (
                        typeof updateStats ===
                        "function"
                    ) {
                        updateStats();
                    }


                    console.log(
                        "PREDICTION CREATED",
                        {
                            input:
                                [...pendingInput],

                            prediction:
                                pendingPrediction
                        }
                    );
                };
        }


        // ========================================
        // CHECK RESULT
        // ========================================

        if (checkBtn) {

            checkBtn.onclick =
                function () {

                    console.log(
                        "Check Result started"
                    );

        if (
    !Array.isArray(pendingInput) ||
    pendingInput.length !== 5 ||
    pendingInput.some(n =>
        !Number.isInteger(Number(n)) ||
        Number(n) < 0 ||
        Number(n) > 9
    )
) {

                        alert(
                            "Prediction input memory missing hai."
                        );

                        return;
                    }


                    // =================================
                    // GET ACTUAL RESULT
                    // =================================

                    const input =
                        prompt(
                            "Enter Actual Result (0-9)"
                        );

                    if (input === null) {
                        return;
                    }

                    const actualResult =
                        Number(
                            input.trim()
                        );

                    if (
                        !Number.isInteger(
                            actualResult
                        ) ||
                        actualResult < 0 ||
                        actualResult > 9
                    ) {

                        alert(
                            "Please Enter Number Between 0 and 9"
                        );

                        return;
                    }

        // =================================
// FREEZE PREDICTION DATA
// =================================

const predictionInput = [...pendingInput];

const hasPrediction =
    pendingPrediction !== null &&
    pendingPrediction !== undefined;

let prediction = null;

if (hasPrediction) {

    prediction = Number(pendingPrediction);

    if (
        !Number.isInteger(prediction) ||
        prediction < 0 ||
        prediction > 9
    ) {
        alert("Invalid pending prediction!");
        return;
    }
}

const currentPattern =
    predictionInput.join("-");

// =================================
// NO PREDICTION — FORWARD TEST
// =================================

if (!hasPrediction) {

    const saved = saveActualResult(actualResult);

    if (!saved) {
        alert("Actual result save nahi hua.");
        return;
    }

    const forwardSaved =
        recordForwardTestOutcome(
            predictionInput,
            null,
            actualResult,
            0
        );

    if (!forwardSaved) {

    alert("NO PREDICTION RECORD SAVE FAILED");

} else {

    const records = JSON.parse(
        localStorage.getItem(FORWARD_TEST_KEY) || "[]"
    );

    alert(
        "FORWARD TEST SAVED\n\n" +
        "Status = NO PREDICTION\n" +
        "Progress = " + records.length + "/500"
    );
    }

const newInputValues = [
    actualResult,
    predictionInput[0],
    predictionInput[1],
    predictionInput[2],
    predictionInput[3]
];

const inputIds = ["n1", "n2", "n3", "n4", "n5"];

inputIds.forEach(function(id, index) {
    const element = document.getElementById(id);

    if (element) {
        element.value = newInputValues[index];
    }
});

    pendingPrediction = null;
    pendingInput = null;
    nextPrediction = null;

    alert(
        "NO PREDICTION ROUND SAVED\n\n" +
        "Actual Result = " + actualResult
    );

    if (typeof updateStats === "function") {
        updateStats();
    }

    return;
}

const isWin = prediction === actualResult;

        // SAVE ACTUAL RESULT — ONLY ONCE

if (typeof saveActualResult === "function") {

    const saved = saveActualResult(actualResult);

    if (!saved) {
        alert("Actual result save nahi hua.");
        return;
    }

    // FORWARD TEST: SAVE AI PREDICTION RESULT

const forwardSaved = recordForwardTestOutcome(
    predictionInput,
    prediction,
    actualResult,
    latestAIConfidence
);

if (!forwardSaved) {
    alert(
        "FORWARD TEST SAVE FAILED\n\n" +
        "Actual result was saved, but test record failed."
    );
} else {
    const forwardRecords = JSON.parse(
        localStorage.getItem(FORWARD_TEST_KEY) || "[]"
    );

    alert(
        "FORWARD TEST SAVED\n\n" +
        "Progress = " +
        forwardRecords.length + "/500"
    );
}

} else {

    console.error("saveActualResult function missing!");
    alert("Actual result save nahi hua.");
    return;
}
                    
                    // =================================
                    // PATTERN LEARNING
                    // =================================

                    if (
                        typeof updateLearningMemory ===
                        "function"
                    ) {

                        try {

  const patternSaved = updateLearningMemory(
    actualResult,
    predictionInput
);

if (!patternSaved) {
    console.error("Pattern learning update failed!");
}

                        } catch (error) {

                            console.error(
                                "Pattern learning error:",
                                error
                            );
                        }
                    }


                    // =================================
                    // BIG / SMALL LEARNING
                    // =================================

                    if (
                        typeof updateBigSmallMemory ===
                        "function"
                    ) {

                        try {

    const bigSmallSaved = updateBigSmallMemory(
    actualResult
);

if (!bigSmallSaved) {
    console.error("Big/Small memory update failed!");
}

                        } catch (error) {

                            console.error(
                                "Big/Small learning error:",
                                error
                            );
                        }
                    }


                    // =================================
                    // COLOR LEARNING
                    // =================================

                    if (
                        typeof updateColorMemory ===
                        "function"
                    ) {

                        try {

    const colorSaved = updateColorMemory(
    actualResult
);

if (!colorSaved) {
    console.error("Color memory update failed!");
}

                        } catch (error) {

                            console.error(
                                "Color learning error:",
                                error
                            );
                        }
                    }


                    // =================================
                    // PREDICTION HISTORY
                    // =================================

                    if (
                        typeof savePredictionHistory ===
                        "function"
                    ) {

                        try {

     const historySaved = savePredictionHistory(
    prediction,
    actualResult
);

if (!historySaved) {
    console.error("Prediction history save failed!");
}

                        } catch (error) {

                            console.error(
                                "Prediction history error:",
                                error
                            );
                        }
                    }


                    // =================================
                    // WIN / LOSS
                    // =================================

    if (isWin) {

    // TensorFlow AI WIN
    tfAiWins++;

    const tfWinsSaved =
        saveMemory("tfAiWins", tfAiWins);

    if (!tfWinsSaved) {
        console.error("TensorFlow WIN save failed!");
    }

    aiWins++;

 const winsSaved = saveMemory("aiWins", aiWins);

if (!winsSaved) {
    console.error("AI Wins save failed!");
}

                        if (
                            typeof updateRewardPenalty ===
                            "function"
                        ) {

                            try {

  const rewardSaved = updateRewardPenalty(
    currentPattern,
    true
);

if (!rewardSaved) {
    console.error("WIN Reward/Penalty update failed!");
}

                            } catch (error) {

                                console.error(
                                    "Reward update error:",
                                    error
                                );
                            }
                        }


                        if (
                            typeof selfLearning ===
                            "function"
                        ) {

                            try {

    const winLearningSaved = selfLearning(
    currentPattern,
    true
);

if (!winLearningSaved) {
    console.error("WIN Self Learning failed!");
}

                            } catch (error) {

                                console.error(
                                    "Self learning error:",
                                    error
                                );
                            }
                        }


                        if (
                            typeof addHistory ===
                            "function"
                        ) {

                            addHistory(
                                "✅ AI WON | Prediction : " +
                                prediction +
                                " | Result : " +
                                actualResult
                            );
                        }


                        alert(
                            "AI WON ✅\n\n" +
                            "Prediction = " +
                            prediction +
                            "\nActual Result = " +
                            actualResult
                        );

    } else {

    // TensorFlow AI LOSS
    tfAiLosses++;

    const tfLossesSaved =
        saveMemory("tfAiLosses", tfAiLosses);

    if (!tfLossesSaved) {
        console.error("TensorFlow LOSS save failed!");
    }

    aiLosses++;

 const lossesSaved = saveMemory("aiLosses", aiLosses);

if (!lossesSaved) {
    console.error("AI Losses save failed!");
}

                        if (
                            typeof updateRewardPenalty ===
                            "function"
                        ) {

                            try {

        const penaltySaved = updateRewardPenalty(
    currentPattern,
    false
);

if (!penaltySaved) {
    console.error("LOSS Reward/Penalty update failed!");
}

                            } catch (error) {

                                console.error(
                                    "Penalty update error:",
                                    error
                                );
                            }
                        }


                        if (
                            typeof selfLearning ===
                            "function"
                        ) {

                            try {

    const lossLearningSaved = selfLearning(
    currentPattern,
    false
);

if (!lossLearningSaved) {
    console.error("LOSS Self Learning failed!");
}

                            } catch (error) {

                                console.error(
                                    "Self learning error:",
                                    error
                                );
                            }
                        }


                        if (
                            typeof addHistory ===
                            "function"
                        ) {

                            addHistory(
                                "❌ AI LOST | Prediction : " +
                                prediction +
                                " | Result : " +
                                actualResult
                            );
                        }


                        alert(
                            "AI LOST ❌\n\n" +
                            "Prediction = " +
                            prediction +
                            "\nActual Result = " +
                            actualResult
                        );
                    }


                    // =================================
                    // ⭐ FIXED AUTO INPUT SHIFT ⭐
                    // =================================
                    //
                    // Example:
                    //
                    // Before:
                    // 3 | 7 | 2 | 8 | 5
                    //
                    // Actual result:
                    // 9
                    //
                    // After:
                    // 9 | 3 | 7 | 2 | 8
                    //
                    // =================================

                    const newInputValues = [

                        actualResult,

                        predictionInput[0],

                        predictionInput[1],

                        predictionInput[2],

                        predictionInput[3]

                    ];


                    const inputIds = [
                        "n1",
                        "n2",
                        "n3",
                        "n4",
                        "n5"
                    ];


                    inputIds.forEach(
                        function (id, index) {

                            const element =
                                document.getElementById(
                                    id
                                );

                            if (element) {

                                element.value =
                                    newInputValues[
                                        index
                                    ];
                            }
                        }
                    );


                    console.log(
                        "INPUT SHIFTED",
                        {
                            oldInput:
                                predictionInput,

                            actual:
                                actualResult,

                            newInput:
                                newInputValues
                        }
                    );


                    // =================================
                    // RESET PENDING
                    // =================================

                    pendingPrediction =
                        null;

                    pendingInput =
                        null;

                    nextPrediction =
                        null;


                    // =================================
                    // DEBUG
                    // =================================

                    const debugSource =
                        document.getElementById(
                            "debugSource"
                        );

                    const debugMemory =
                        document.getElementById(
                            "debugMemory"
                        );


                    if (debugSource) {

                        debugSource.innerText =
                            "RESULT SAVED";
                    }


                    if (debugMemory) {

                        debugMemory.innerText =
                            "UPDATED";
                    }


                    // =================================
                    // UPDATE STATS
                    // =================================

                    if (
                        typeof updateStats ===
                        "function"
                    ) {

                        updateStats();
                    }


                    // =================================
                    // UPDATE HISTORY TABLE
                    // =================================

                    if (
                        typeof updatePredictionHistoryTable ===
                        "function"
                    ) {

                        updatePredictionHistoryTable();
                    }


                    console.log(
                        "RESULT SAVED",
                        {
                            prediction:
                                prediction,

                            actual:
                                actualResult,

                            win:
                                isWin,

                            savedNumbers:
                                allResults.length,

                            aiWins:
                                aiWins,

                            aiLosses:
                                aiLosses
                        }
                    );
                };
        }


        // ========================================
        // INITIAL STATS
        // ========================================

        if (
            typeof updateStats ===
            "function"
        ) {

            updateStats();
        }


        if (
            typeof updatePredictionHistoryTable ===
            "function"
        ) {

            updatePredictionHistoryTable();
        }

    }
);

