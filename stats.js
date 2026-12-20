function updateStats() {

    // Total Patterns
    const totalPatternsElement =
        document.getElementById("totalPatterns");

    if (totalPatternsElement) {
        const totalPatterns =
            (typeof patternMemory === "object" &&
             patternMemory !== null)
                ? Object.keys(patternMemory).length
                : 0;

        totalPatternsElement.innerText =
            totalPatterns;
    }

    // Pure TensorFlow AI Wins
    const winsElement =
        document.getElementById("wins");

    if (winsElement) {
        winsElement.innerText =
            Number(tfAiWins) || 0;
    }

    // Pure TensorFlow AI Losses
    const lossesElement =
        document.getElementById("losses");

    if (lossesElement) {
        lossesElement.innerText =
            Number(tfAiLosses) || 0;
    }

    // Pure TensorFlow AI Accuracy
    const accuracyElement =
        document.getElementById("accuracy");

    if (accuracyElement) {

        const wins =
            Number(tfAiWins) || 0;

        const losses =
            Number(tfAiLosses) || 0;

        const total = wins + losses;

        const accuracy =
            total > 0
                ? (wins / total) * 100
                : 0;

        accuracyElement.innerText =
            accuracy.toFixed(2) + "%";
    }
}

function addHistory(text) {

    const historyList =
        document.getElementById("historyList");

    if (!historyList) {
        return;
    }


    const item =
        document.createElement("p");


    // History text ko safely add karo
    item.textContent =
        String(text);


    historyList.prepend(item);

}


// ========================================
// UPDATE STATS SAFELY
// ========================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        try {

            updateStats();

        } catch (error) {

            console.error(
                "Stats initialization error:",
                error
            );

        }

    }
);
