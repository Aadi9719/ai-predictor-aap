alert("PREDICTION.JS LOADED");

function getColorPrediction(number) {

    number = Number(number);

    if ([1, 3, 7, 9].includes(number)) {
        return "🟢 GREEN";
    }

    if ([2, 4, 6, 8].includes(number)) {
        return "🔴 RED";
    }

    if ([0,5].includes(number)) {
    return "🟣 VIOLET";
}

}

function getBigSmallPrediction(number) {

    number = Number(number);

    return number >= 5
        ? "🔵 BIG"
        : "🟡 SMALL";
}

function getTrendPrediction() {

    if (!Array.isArray(allResults) || allResults.length < 20) {
        return null;
    }

    const recent = allResults.slice(0, 20);
    const count = {};

    for (let i = 0; i <= 9; i++) {
        count[i] = 0;
    }

    recent.forEach(function (value) {

        const n = Number(value);

        if (
            Number.isInteger(n) &&
            n >= 0 &&
            n <= 9
        ) {
            count[n]++;
        }
    });

    let best = null;
    let max = -1;

    for (let i = 0; i <= 9; i++) {

        if (count[i] > max) {
            max = count[i];
            best = i;
        }
    }

    return best;
}

function getTrendScore() {

    if (!Array.isArray(allResults) || allResults.length < 20) {
        return 0;
    }

    const recent = allResults.slice(0, 20);
    const count = {};

    for (let i = 0; i <= 9; i++) {
        count[i] = 0;
    }

    recent.forEach(function (value) {

        const n = Number(value);

        if (
            Number.isInteger(n) &&
            n >= 0 &&
            n <= 9
        ) {
            count[n]++;
        }
    });

    let maxFrequency = 0;

    for (let i = 0; i <= 9; i++) {

        if (count[i] > maxFrequency) {
            maxFrequency = count[i];
        }
    }

    return Math.round(
        Math.min(
            100,
            (maxFrequency / 20) * 100
        )
    );
}

function getHotColdNumbers() {

    if (!Array.isArray(allResults) || allResults.length < 20) {

        return {
            hot: null,
            cold: null
        };
    }

    const recent = allResults.slice(0, 20);
    const count = {};

    for (let i = 0; i <= 9; i++) {
        count[i] = 0;
    }

    recent.forEach(function (value) {

        const n = Number(value);

        if (
            Number.isInteger(n) &&
            n >= 0 &&
            n <= 9
        ) {
            count[n]++;
        }
    });

    let hot = null;
    let cold = null;

    let hotCount = -1;
    let coldCount = Infinity;

    for (let i = 0; i <= 9; i++) {

        if (count[i] > hotCount) {
            hotCount = count[i];
            hot = i;
        }

        if (count[i] < coldCount) {
            coldCount = count[i];
            cold = i;
        }
    }

    return {
        hot: hot,
        cold: cold
    };
}

async function getRealAIPrediction(input) {

    let tensor = null;
    let prediction = null;

    try {

    if (
    typeof forwardTestModel === "undefined" ||
    !forwardTestModel
) {
    alert("FROZEN FORWARD TEST MODEL NOT AVAILABLE");
    return null;
    }

        if (
            !Array.isArray(input) ||
            input.length !== 5
        ) {
            return null;
        }

        const values = input.map(Number);

if (
    values.some(
        n =>
            !Number.isInteger(n) ||
            n < 0 ||
            n > 9
    )
) {
    console.error(
        "AI input contains invalid number:",
        values
    );
    return null;
}

        tensor = tf.tensor2d([values], [1, 5]);

        alert("REACHED BEFORE aiModel.predict");
        
        prediction = forwardTestModel.predict(tensor);

if (!prediction || typeof prediction.data !== "function") {
    throw new Error("AI prediction tensor nahi mila.");
}

alert(
    "PREDICT OUTPUT SHAPE = " +
    JSON.stringify(prediction.shape)
);
        
        const probabilities =
            await prediction.data();

        if (
    !prediction ||
    prediction.shape.length !== 2 ||
    prediction.shape[0] !== 1 ||
    prediction.shape[1] !== 10 ||
    probabilities.length !== 10 ||

            !Array.from(probabilities).every(
    p =>
        Number.isFinite(p) &&
        p >= 0 &&
        p <= 1
) ||
Math.abs(
    Array.from(probabilities).reduce(
        (sum, p) => sum + p,
        0
    ) - 1
) > 0.01
            
) {
    alert("AI OUTPUT INVALID: 10 valid probabilities nahi mili.");
   
    return null;
        }

        alert("PROBABILITIES DATA READ SUCCESS");

        const probabilityValues = Array.from(probabilities);

        const probabilitySum =
    probabilityValues.reduce(
        (sum, p) => sum + p,
        0
    );

console.log(
    "AI PROBABILITY SUM =",
    probabilitySum
);

        alert(
    "AI PROBABILITY SUM = " +
    probabilitySum.toFixed(6)
);
        
alert(
    "PREDICTION OUTPUT CHECK\n\n" +
    "Length = " + probabilityValues.length +
    "\nAll Finite = " +
    probabilityValues.every(Number.isFinite) +
    "\nValues = " +
    probabilityValues.join(", ")
);
        
        alert(
    "AI Probabilities:\n\n" +
    Array.from(probabilities).map(
        (p, i) => i + " = " + (p * 100).toFixed(2) + "%"
    ).join("\n")
);
        
        let bestIndex = 0;
        let bestProbability = -Infinity;

        for (
            let i = 0;
            i < probabilities.length;
            i++
        ) {

            if (
                probabilities[i] >
                bestProbability
            ) {

                bestProbability =
                    probabilities[i];

                bestIndex = i;
            }
        }

        alert(
    "FINAL AI CHECK\n" +
    "Predicted Number = " + bestIndex +
    "\nHighest Probability = " +
    (bestProbability * 100).toFixed(2) + "%"
);
        
return {
    number: bestIndex,
    confidence: bestProbability * 100
};

    } catch (error) {

        alert("REAL AI ERROR: " + error.message);
        
        console.error(
            "Real AI prediction error:",
            error
        );

        return null;
    }

finally {

    alert("TEST 1: FINALLY STARTED");

    try {
        if (tensor) {
            tensor.dispose();
        }
        alert("TEST 2: INPUT TENSOR DISPOSED");
    } catch (error) {
        alert("INPUT DISPOSE ERROR: " + error.message);
    }

    try {
        if (
            prediction &&
            typeof prediction.dispose === "function"
        ) {
            prediction.dispose();
        }
        alert("TEST 3: PREDICTION TENSOR DISPOSED");
    } catch (error) {
        alert("PREDICTION DISPOSE ERROR: " + error.message);
    }
}
    }

let aiModel = null;
let forwardTestModel = null;

async function trainAIModel(
    inputs,
    targets,
    validationInputs = null,
    validationTargets = null,
    testInputs = null,
    testTargets = null
) {

    // FORWARD TEST MODEL PROTECTION

if (window.__forwardTestLocked === true) {

    alert(
        "TRAINING BLOCKED\n\n" +
        "Forward Test is running.\n" +
        "Model weights are frozen."
    );

    return false;
}

    alert("TRAIN AI MODEL VERSION 3");

    if (
        !Array.isArray(inputs) ||
        !Array.isArray(targets) ||
        inputs.length < 20 ||
        inputs.length !== targets.length
    ) {
        alert("INVALID TRAINING DATA");
        return false;
    }

    if (typeof tf === "undefined") {
        alert("TENSORFLOW NOT LOADED");
        return false;
    }

    if (
        !Array.isArray(validationInputs) ||
        !Array.isArray(validationTargets) ||
        validationInputs.length === 0 ||
        validationInputs.length !== validationTargets.length
    ) {
        alert("VALIDATION DATA REQUIRED");
        return false;
    }

    const validRows = rows =>
        rows.every(row =>
            Array.isArray(row) &&
            row.length === 5 &&
            row.every(value =>
                Number.isInteger(Number(value)) &&
                Number(value) >= 0 &&
                Number(value) <= 9
            )
        );

    const validLabels = labels =>
        labels.every(value =>
            Number.isInteger(Number(value)) &&
            Number(value) >= 0 &&
            Number(value) <= 9
        );

    if (
        !validRows(inputs) ||
        !validLabels(targets) ||
        !validRows(validationInputs) ||
        !validLabels(validationTargets)
    ) {
        alert("INVALID TRAINING OR VALIDATION VALUES");
        return false;
    }

    const previousModel = aiModel;

    if (
    previousModel &&
    (
        !previousModel.inputs ||
        !previousModel.outputs ||
        previousModel.inputs[0].shape[1] !== 5 ||
        previousModel.outputs[0].shape[1] !== 10
    )
) {
    alert("PREVIOUS MODEL SHAPE INVALID");
    return false;
    }
    
    alert(
    "PREVIOUS MODEL CHECK\n\n" +
    "Model Exists = " + !!previousModel +
    "\nModel Layers = " +
    (previousModel ? previousModel.layers.length : 0) +
    "\nInput Shape = " +
    JSON.stringify(previousModel ? previousModel.inputs[0].shape : null) +
    "\nOutput Shape = " +
    JSON.stringify(previousModel ? previousModel.outputs[0].shape : null)
);
    
    let candidateModel = null;
    let xs = null;
    let ys = null;
    let validationXs = null;
    let validationYs = null;

    let accepted = false;

async function getValidationMetrics(model) {

    let evaluation = null;

    try {

        evaluation = model.evaluate(
            validationXs,
            validationYs,
            {
                batchSize: 16,
                verbose: 0
            }
        );

        const tensors = Array.isArray(evaluation)
            ? evaluation
            : [evaluation];

        if (tensors.length < 1) {
            throw new Error("Validation loss missing.");
        }

        const lossData = await tensors[0].data();
        const loss = Number(lossData[0]);

        if (!Number.isFinite(loss)) {
            throw new Error("Invalid validation loss.");
        }

        // Accuracy directly from confusion matrix
        const matrix =
            getValidationConfusionMatrix(model);

        let correctPredictions = 0;

        for (let i = 0; i < 10; i++) {
            correctPredictions += matrix[i][i];
        }

        const accuracy =
            correctPredictions / validationTargets.length;

        if (!Number.isFinite(accuracy)) {
            throw new Error("Invalid validation accuracy.");
        }

        return {
            loss,
            accuracy
        };

    } finally {

        if (evaluation) {

            const tensors = Array.isArray(evaluation)
                ? evaluation
                : [evaluation];

            tensors.forEach(t => t.dispose());
        }
    }
}
    
function getValidationConfusionMatrix(model) {

    let predictionTensor = null;

    try {

        predictionTensor = model.predict(validationXs);

        const predictions =
            predictionTensor.dataSync();

        const matrix = Array.from(
            { length: 10 },
            () => Array(10).fill(0)
        );

        for (let i = 0; i < validationTargets.length; i++) {

            const actual =
                Number(validationTargets[i]);

            let predicted = 0;
            let highestProbability = -Infinity;

            for (let j = 0; j < 10; j++) {

                const probability =
                    predictions[i * 10 + j];

                if (probability > highestProbability) {
                    highestProbability = probability;
                    predicted = j;
                }
            }

            matrix[actual][predicted]++;
        }

        return matrix;

    } finally {

        if (predictionTensor) {
            predictionTensor.dispose();
        }
    }
}
    
    try {

        // STEP 1: CREATE CANDIDATE MODEL

        candidateModel = tf.sequential();

        candidateModel.add(
            tf.layers.dense({
                inputShape: [5],
                units: 32,
                activation: "relu"
            })
        );

        candidateModel.add(
            tf.layers.dense({
                units: 16,
                activation: "relu"
            })
        );

        candidateModel.add(
            tf.layers.dense({
                units: 10,
                activation: "softmax"
            })
        );

        candidateModel.compile({
            optimizer: tf.train.adam(0.001),
            loss: "sparseCategoricalCrossentropy",
            metrics: ["accuracy"]
        });

    // WARM START: USE PREVIOUS MODEL WEIGHTS

if (previousModel) {

    const previousWeights =
        previousModel.getWeights();

    if (previousWeights.length !==
        candidateModel.getWeights().length) {
        throw new Error(
            "Previous model architecture mismatch."
        );
    }

    candidateModel.setWeights(previousWeights);

    alert(
        "WARM START SUCCESS\n\n" +
        "Candidate initialized with previous AI weights."
    );
}

        // STEP 2: CREATE TENSORS

        xs = tf.tensor2d(
            inputs.map(row => row.map(Number)),
            [inputs.length, 5],
            "float32"
        );

        ys = tf.tensor1d(
    targets.map(Number),
    "float32"
);

        validationXs = tf.tensor2d(
            validationInputs.map(row => row.map(Number)),
            [validationInputs.length, 5],
            "float32"
        );

        validationYs = tf.tensor1d(
    validationTargets.map(Number),
    "float32"
);

        // STEP 3: CHECK FINITE VALUES

        const finiteInput =
            Array.from(xs.dataSync()).every(Number.isFinite);

        const finiteTargets =
            Array.from(ys.dataSync()).every(Number.isFinite);

        if (!finiteInput || !finiteTargets) {
            throw new Error(
                "Training tensors contain invalid values."
            );
        }

        alert(
            "CANDIDATE TRAINING START\n\n" +
            "Training Samples = " + inputs.length +
            "\nValidation Samples = " +
            validationInputs.length
        );

        // STEP 4: TRAIN CANDIDATE

        await candidateModel.fit(xs, ys, {

            epochs: 30,
            batchSize: 16,
            shuffle: false,

            validationData: [
                validationXs,
                validationYs
            ],

            verbose: 0
        });

        alert("CANDIDATE TRAINING COMPLETED");

        // STEP 5: CHECK CANDIDATE WEIGHTS

        const candidateWeights =
            candidateModel.getWeights();

        if (
    candidateModel.inputs[0].shape[1] !== 5 ||
    candidateModel.outputs[0].shape[1] !== 10
) {
    throw new Error(
        "CANDIDATE MODEL SHAPE INVALID"
    );
        }

        const weightsFinite =
            candidateWeights.every(weight =>
                Array.from(
                    weight.dataSync()
                ).every(Number.isFinite)
            );

        if (!weightsFinite) {
            throw new Error(
                "Candidate weights contain invalid values."
            );
        }

        // STEP 6: CANDIDATE VALIDATION

        const candidateValidation =
            await getValidationMetrics(candidateModel);

        const candidateMatrix =
    getValidationConfusionMatrix(candidateModel);

alert(
    "CANDIDATE CONFUSION MATRIX\n\n" +
    candidateMatrix.map(
        (row, i) => i + " = " + row.join(", ")
    ).join("\n")
);
        
        alert(
            "CANDIDATE VALIDATION RESULTS\n\n" +
            "Loss = " +
            candidateValidation.loss.toFixed(4) +
            "\nAccuracy = " +
            (candidateValidation.accuracy * 100).toFixed(2) +
            "%"
        );

        // STEP 7: PREVIOUS MODEL VALIDATION

        let previousValidation = null;

        if (previousModel) {

            if (!previousModel.optimizer) {

                previousModel.compile({
                    optimizer: tf.train.adam(0.001),
                    loss: "sparseCategoricalCrossentropy",
                    metrics: ["accuracy"]
                });
            }

            previousValidation =
                await getValidationMetrics(previousModel);

            const previousMatrix =
    getValidationConfusionMatrix(previousModel);

alert(
    "PREVIOUS MODEL CONFUSION MATRIX\n\n" +
    previousMatrix.map(
        (row, i) => i + " = " + row.join(", ")
    ).join("\n")
);
            
            alert(
                "PREVIOUS MODEL VALIDATION RESULTS\n\n" +
                "Loss = " +
                previousValidation.loss.toFixed(4) +
                "\nAccuracy = " +
                (previousValidation.accuracy * 100).toFixed(2) +
                "%"
            );
        }

        // STEP 8: MODEL COMPARISON AND SELECTION

        if (previousValidation) {

            alert(
                "MODEL COMPARISON\n\n" +
                "Previous Loss = " +
                previousValidation.loss.toFixed(6) +
                "\nCandidate Loss = " +
                candidateValidation.loss.toFixed(6) +
                "\n\nPrevious Accuracy = " +
                (previousValidation.accuracy * 100).toFixed(2) +
                "%\nCandidate Accuracy = " +
                (candidateValidation.accuracy * 100).toFixed(2) +
                "%"
            );

            const accuracyImproved =
                candidateValidation.accuracy >
                previousValidation.accuracy;

            const accuracyEqual =
                candidateValidation.accuracy ===
                previousValidation.accuracy;

            const lossImproved =
                candidateValidation.loss <
                previousValidation.loss;

            if (!(accuracyImproved || (accuracyEqual && lossImproved))) {

                alert(
                    "CANDIDATE REJECTED\n\n" +
                    "Validation performance did not improve.\n" +
                    "Previous model remains safe."
                );

                return false;
            }

        } else {

            alert(
                "NO PREVIOUS MODEL\n\n" +
                "Candidate will be evaluated as the first model."
            );
        }
        
        // STEP 9: ACCEPT CANDIDATE

        aiModel = candidateModel;

        if (typeof window !== "undefined") {

            window.__previousAIModelForRollback =
                previousModel;

            window.__candidateAIModelNeedsSave = true;
        }

        accepted = true;

        candidateModel = null;

  alert(
    "CANDIDATE ACCEPTED\n\n" +
    "Validation accuracy improved.\n" +
    "Validation loss: " +
    candidateValidation.loss.toFixed(4) +
    "\nNew model selected."
);

        return true;

    } catch (error) {

        alert(
    "TRAINING ERROR\n\n" +
    (error.stack || error.message)
);

        console.error(
            "trainAIModel error:",
            error
        );

        return false;

    } finally {

        if (xs) xs.dispose();
        if (ys) ys.dispose();

        if (validationXs) validationXs.dispose();
        if (validationYs) validationYs.dispose();

        if (candidateModel) {
            candidateModel.dispose();
        }

        if (!accepted) {
            aiModel = previousModel;
        }
    }
}

function getMajorityClassBaseline(targets) {

    if (!Array.isArray(targets) || targets.length === 0) {
        alert("BASELINE ERROR: Invalid targets");
        return null;
    }

    const counts = Array(10).fill(0);

    for (const value of targets) {

        const number = Number(value);

        if (
            !Number.isInteger(number) ||
            number < 0 ||
            number > 9
        ) {
            alert("BASELINE ERROR: Invalid target number");
            return null;
        }

        counts[number]++;
    }

    let majorityNumber = 0;

    for (let i = 1; i < 10; i++) {

        if (counts[i] > counts[majorityNumber]) {
            majorityNumber = i;
        }
    }

    const correct = counts[majorityNumber];

    const accuracy =
        (correct / targets.length) * 100;

    alert(
        "MAJORITY CLASS BASELINE\n\n" +
        "Most Common Number = " + majorityNumber +
        "\nCorrect Predictions = " + correct +
        "\nTotal Samples = " + targets.length +
        "\nBaseline Accuracy = " + accuracy.toFixed(2) + "%"
    );

    return {
        majorityNumber,
        correct,
        total: targets.length,
        accuracy
    };
}

async function retrainAIModel() {

    // FORWARD TEST PROTECTION

    if (window.__forwardTestLocked === true) {

        alert(
            "RETRAINING BLOCKED\n\n" +
            "Forward Test is active.\n" +
            "Model weights are frozen."
        );

        return false;
    }

    alert("TEST: retrainAIModel STARTED");
    
    const dataset =
        buildMLTrainValidationTestSet();
    
if (
    !dataset ||
    !dataset.ready ||
    !Array.isArray(dataset.validationTargets)
) {
    alert("BASELINE TEST: Validation data unavailable.");
    return false;
}

// STEP 1: DATASET VALIDATION FIRST

if (
    !dataset ||
    !dataset.ready ||
    !Array.isArray(dataset.trainInputs) ||
    !Array.isArray(dataset.trainTargets) ||
    !Array.isArray(dataset.validationInputs) ||
    !Array.isArray(dataset.validationTargets) ||
    dataset.trainInputs.length < 20 ||
    dataset.trainInputs.length !== dataset.trainTargets.length ||
    dataset.validationInputs.length === 0 ||
    dataset.validationInputs.length !== dataset.validationTargets.length
) {
    alert("RETRAINING STOPPED: INVALID DATASET");
    return false;
}

// STEP 2: TRAINING BASELINE

const trainingBaseline =
    getMajorityClassBaseline(dataset.trainTargets);

if (!trainingBaseline) {
    alert("TRAINING BASELINE FAILED");
    return false;
}

const validationBaselineCorrect =
    dataset.validationTargets.filter(
        value =>
            Number(value) ===
            trainingBaseline.majorityNumber
    ).length;

const validationBaselineAccuracy =
    validationBaselineCorrect /
    dataset.validationTargets.length * 100;

alert(
    "VALIDATION BASELINE\n\n" +
    "Majority Number = " +
    trainingBaseline.majorityNumber +
    "\nAccuracy = " +
    validationBaselineAccuracy.toFixed(2) +
    "%"
);

    alert(
    "SENDING TO TRAIN MODEL\n\n" +
    "Train = " + dataset.trainInputs.length + "\n" +
    "Validation = " + dataset.validationInputs.length + "\n" +
    "Test = " + dataset.testInputs.length
);

    const trainingDataAudit =
    buildMLDataset();

alert(
    "TRAINING DATASET AUDIT\n\n" +
    "Samples = " + trainingDataAudit.samples +
    "\n\n" +
    "Training data distribution:\n" +
    trainingDataAudit.targets.reduce(
        (counts, value) => {
            counts[value]++;
            return counts;
        },
        Array(10).fill(0)
    ).map(
        (count, number) =>
            number + " = " + count
    ).join("\n")
);
    
    const success = await trainAIModel(
    dataset.trainInputs,
    dataset.trainTargets,
    dataset.validationInputs,
    dataset.validationTargets,
    dataset.testInputs,
    dataset.testTargets
);
    
if (success) {

    const saved = await saveAIModel();

    if (!saved) {
        alert("Training successful but model save failed.");
        return false;
    }

}

    // Test set is kept untouched during retraining.
// Model selection uses validation data only.

if (!aiModel) {
    alert("MODEL ERROR: AI Model unavailable.");
    return false;
}

console.log(
    "MODEL SAVE STATUS: " +
    (success ? "NEW CANDIDATE SAVED" : "PREVIOUS MODEL KEPT")
);

return success;
    
         console.log(
            "AI model weights updated successfully."
        );

        console.log(
            "Training samples:",
            dataset.trainSamples
        );

        console.log(
            "Validation samples:",
            dataset.validationSamples
        );

        console.log(
            "Test samples:",
            dataset.testSamples
        );

    return success;
}

async function saveAIModel() {

    const candidateModel = aiModel;

    const previousModel =
        window.__previousAIModelForRollback || null;

    const needsPromotion =
        window.__candidateAIModelNeedsSave === true;

    if (!candidateModel) {
        console.warn("AI model available nahi hai.");
        return false;
    }

    try {

        const outputShape =
            candidateModel.outputs[0].shape;

        const inputShape =
    candidateModel.inputs[0].shape;

if (
    !Array.isArray(inputShape) ||
    inputShape.length !== 2 ||
    inputShape[1] !== 5
) {
    throw new Error(
        "Model must have 5 input features."
    );
}
        
        if (
            !Array.isArray(outputShape) ||
            outputShape.length !== 2 ||
            outputShape[1] !== 10
        ) {
            throw new Error(
                "Model must have 10 output classes."
            );
        }

        // Save previous model as backup first
        if (needsPromotion && previousModel) {
            await previousModel.save(
                "localstorage://phase3-ai-model-v3-backup"
            );
        }

        // Save candidate as active model
        await candidateModel.save(
            "localstorage://phase3-ai-model-v3"
        );

        window.__candidateAIModelNeedsSave = false;
        window.__previousAIModelForRollback = null;

        if (
            previousModel &&
            previousModel !== candidateModel
        ) {
            previousModel.dispose();
        }

        alert(
            "SAVE SUCCESS\n\n" +
            "AI model successfully save ho gaya."
        );

        return true;

    } catch (error) {

        alert(
            "SAVE ERROR\n\n" +
            error.message
        );

        // Restore previous model in memory
        if (needsPromotion) {

            if (previousModel) {

                aiModel = previousModel;

            } else {

                aiModel = null;

            }

            if (
                candidateModel &&
                candidateModel !== previousModel
            ) {
                candidateModel.dispose();
            }

            window.__previousAIModelForRollback = null;
            window.__candidateAIModelNeedsSave = false;

            // Restore saved model from backup when available
            if (previousModel) {
                try {
                    const backupModel =
                        await tf.loadLayersModel(
                            "localstorage://phase3-ai-model-v3-backup"
                        );

                    await backupModel.save(
                        "localstorage://phase3-ai-model-v3"
                    );

                    backupModel.dispose();

                } catch (restoreError) {

                    console.error(
                        "Backup restore failed:",
                        restoreError
                    );

                }
            }
        }

        return false;
    }
}

async function loadAIModel() {

    if (typeof tf === "undefined") {
        console.error("TensorFlow.js load nahi hua.");
        return false;
    }

    try {

        aiModel = await tf.loadLayersModel(
            "localstorage://phase3-ai-model-v3"
);

        const outputShape = aiModel.outputs[0].shape;

alert(
    "LOADED MODEL OUTPUT CHECK\n\n" +
    "Output Shape = " + JSON.stringify(outputShape) +
    "\nOutput Classes = " + outputShape[outputShape.length - 1]
);

if (outputShape[outputShape.length - 1] !== 10) {
    throw new Error("Loaded model 10-class output nahi hai.");
}
        
        const weights = aiModel.getWeights();

let weightsFinite = true;

for (const weight of weights) {
    const values = weight.dataSync();

    if (!Array.from(values).every(Number.isFinite)) {
        weightsFinite = false;
        break;
    }
}

alert("LOADED MODEL WEIGHTS FINITE = " + weightsFinite);

        if (!weightsFinite) {
    throw new Error(
        "Loaded model contains invalid weights."
    );
        }

        // ------------------------------------
// FIXED FINAL TEST MODEL SNAPSHOT
// ------------------------------------

const finalTestModelKey =
    "localstorage://phase3-ai-final-test-model-v1";

const savedModels =
    await tf.io.listModels();

if (!savedModels[finalTestModelKey]) {

    await aiModel.save(finalTestModelKey);

    alert(
        "FINAL TEST MODEL SNAPSHOT SAVED"
    );

} else {

    alert(
        "FINAL TEST MODEL SNAPSHOT ALREADY EXISTS\n" +
        "Existing snapshot safe hai."
    );
}

        // ------------------------------------
// SAVE FIXED FINAL TEST BASELINE
// ------------------------------------

const finalBaselineKey =
    "finalTestMajorityNumber";

if (localStorage.getItem(finalBaselineKey) === null) {

    const baselineDataset =
        buildMLTrainValidationTestSet();

    if (
        baselineDataset &&
        baselineDataset.ready &&
        Array.isArray(baselineDataset.trainTargets)
    ) {

        const fixedBaseline =
            getMajorityClassBaseline(
                baselineDataset.trainTargets
            );

        if (fixedBaseline) {

            localStorage.setItem(
                finalBaselineKey,
                String(fixedBaseline.majorityNumber)
            );

            alert(
                "FINAL TEST BASELINE SAVED = " +
                fixedBaseline.majorityNumber
            );
        }
    }

} else {

    alert(
        "FINAL TEST BASELINE ALREADY SAVED = " +
        localStorage.getItem(finalBaselineKey)
    );
}
        
        console.log("AI model loaded successfully.");
        return true;

    } catch (error) {

        console.warn(
            "Saved AI model nahi mila."
        );

        aiModel = null;
        return false;
    }
}

// ========================================
// SAFE MODEL AUTO LOAD
// ========================================

document.addEventListener("DOMContentLoaded", async function () {

    if (typeof updateAIMemoryStats === "function") {
        updateAIMemoryStats();
    }

    alert("LOADING SAVED AI MODEL...");

    const loaded = await loadAIModel();

    alert(
        "MODEL LOAD RESULT\n\n" +
        "Loaded = " + loaded +
        "\nModel Available = " +
        (aiModel ? "YES" : "NO")
    );

    if (loaded && aiModel) {

        const inputShape =
            aiModel.inputs[0].shape;

        const outputShape =
            aiModel.outputs[0].shape;

        if (
            inputShape[1] !== 5 ||
            outputShape[1] !== 10
        ) {
            alert("MODEL SHAPE ERROR");
            aiModel.dispose();
            aiModel = null;
            return;
        }

        alert(
            "AI MODEL READY\n\n" +
            "Input Features = 5\n" +
            "Output Classes = 10\n" +
            "Saved Model Loaded Successfully."
        );

        // =================================
        // FORWARD TEST PREPARATION
        // =================================

        if (
            localStorage.getItem(
                "forwardTestPreparationComplete"
            ) === "true"
        ) {

            window.__forwardTestLocked = true;

            alert("FORWARD TEST ALREADY PREPARED");

        } else {

            const snapshotReady =
                await createForwardTestSnapshot();

            if (!snapshotReady) {
                alert("STOP: SNAPSHOT NOT CREATED");
                return;
            }

            const baselineReady =
                freezeForwardTestBaseline();

            if (!baselineReady) {
                alert("STOP: BASELINE NOT FROZEN");
                return;
            }

            localStorage.setItem(
                "forwardTestPreparationComplete",
                "true"
            );

            alert(
                "FORWARD TEST PREPARATION COMPLETE\n\n" +
                "Snapshot = SAVED\n" +
                "Training Lock = ON\n" +
                "Baseline = " +
                localStorage.getItem(
                    "forwardTestBaselineNumber"
                ) +
                "\n\n500 Test NOT STARTED"
            );
        }

        // LOAD FROZEN FORWARD TEST MODEL

try {

    const snapshotPath =
        "localstorage://phase3-ai-forward-test-model-v1";

    const snapshotModels =
        await tf.io.listModels();

    if (!snapshotModels[snapshotPath]) {
        alert("ERROR: FROZEN SNAPSHOT NOT FOUND");
        return;
    }

    forwardTestModel =
        await tf.loadLayersModel(snapshotPath);

    if (
        forwardTestModel.inputs[0].shape[1] !== 5 ||
        forwardTestModel.outputs[0].shape[1] !== 10
    ) {
        forwardTestModel.dispose();
        forwardTestModel = null;

        alert("ERROR: FROZEN MODEL SHAPE INVALID");
        return;
    }

    alert("FROZEN FORWARD TEST MODEL LOADED SUCCESSFULLY");

} catch (error) {

    alert("FROZEN MODEL LOAD ERROR: " + error.message);
    return;
}

    } else {

        alert(
            "AI MODEL NOT AVAILABLE\n\n" +
            "Saved model could not be loaded."
        );
    }

});

const FORWARD_TEST_KEY = "forwardTestResults";
const FORWARD_TEST_LIMIT = 500;


function recordForwardTestOutcome(
    input,
    prediction,
    actual,
    confidence
) {
    try {
        const values = JSON.parse(
            localStorage.getItem(FORWARD_TEST_KEY) || "[]"
        );

        if (!Array.isArray(values)) {
            throw new Error("Invalid forward test storage.");
        }

        if (values.length >= FORWARD_TEST_LIMIT) {
            return false;
        }

        const validInput =
            Array.isArray(input) &&
            input.length === 5 &&
            input.every(n =>
                Number.isInteger(Number(n)) &&
                Number(n) >= 0 &&
                Number(n) <= 9
            );

        const validActual =
            Number.isInteger(Number(actual)) &&
            Number(actual) >= 0 &&
            Number(actual) <= 9;

        const hasPrediction =
            prediction !== null &&
            prediction !== undefined;

        const validPrediction =
            !hasPrediction ||
            (
                Number.isInteger(Number(prediction)) &&
                Number(prediction) >= 0 &&
                Number(prediction) <= 9
            );

        if (!validInput || !validActual || !validPrediction) {
            throw new Error("Invalid forward test record.");
        }

        const record = {
            input: input.map(Number),
            prediction: hasPrediction ? Number(prediction) : null,
            actual: Number(actual),
            confidence: hasPrediction ? Number(confidence) : 0,
            status: hasPrediction ? "PREDICTED" : "NO_PREDICTION",
            correct: hasPrediction
                ? Number(prediction) === Number(actual)
                : null,
            timestamp: Date.now()
        };

        values.push(record);

        localStorage.setItem(
            FORWARD_TEST_KEY,
            JSON.stringify(values)
        );

        return true;

    } catch (error) {
        console.error("Forward Test Error:", error);
        return false;
    }
}

const forwardRecords = JSON.parse(
    localStorage.getItem(FORWARD_TEST_KEY) || "[]"
);

const predictedRecords = forwardRecords.filter(
    r =>
        r.status === "PREDICTED" &&
        Number.isInteger(Number(r.prediction)) &&
        Number.isInteger(Number(r.actual))
);

const noPrediction = forwardRecords.filter(
    r => r.status === "NO_PREDICTION"
).length;

const correct = predictedRecords.filter(
    r => Number(r.prediction) === Number(r.actual)
).length;

const wrong = predictedRecords.length - correct;

const accuracy = predictedRecords.length
    ? correct / predictedRecords.length * 100
    : 0;

const coverage = forwardRecords.length
    ? predictedRecords.length / forwardRecords.length * 100
    : 0;

// CONFUSION MATRIX: Actual = Rows, Predicted = Columns

const matrix = Array.from(
    { length: 10 },
    () => Array(10).fill(0)
);

const predictedCounts = Array(10).fill(0);
const predictedCorrect = Array(10).fill(0);

predictedRecords.forEach(r => {

    const actual = Number(r.actual);
    const prediction = Number(r.prediction);

    matrix[actual][prediction]++;
    predictedCounts[prediction]++;

    if (actual === prediction) {
        predictedCorrect[prediction]++;
    }
});

let matrixText =
    "ACTUAL ↓ / PREDICTED →\n" +
    "     0 1 2 3 4 5 6 7 8 9\n";

for (let i = 0; i < 10; i++) {

    matrixText +=
        i + " | " +
        matrix[i].join(" ") +
        "\n";
}

// DIGIT-WISE PREDICTION ANALYSIS

let digitText = "";

for (let i = 0; i < 10; i++) {

    if (predictedCounts[i] > 0) {

        digitText +=
            "\nDigit " + i +
            ": Predicted " + predictedCounts[i] +
            ", Correct " + predictedCorrect[i] +
            ", Wrong " +
            (predictedCounts[i] - predictedCorrect[i]);
    }
}

const baselineNumber = Number(
    localStorage.getItem("forwardTestBaselineNumber")
);

const baselineCorrect = forwardRecords.filter(
    r => Number(r.actual) === baselineNumber
).length;

const baselineOnPredicted = predictedRecords.filter(
    r => Number(r.actual) === baselineNumber
).length;

const baselineAccuracy = forwardRecords.length
    ? baselineCorrect / forwardRecords.length * 100
    : 0;

const baselinePredictedAccuracy = predictedRecords.length
    ? baselineOnPredicted / predictedRecords.length * 100
    : 0;

alert(
    "FINAL FORWARD TEST AUDIT\n\n" +
    "Total = " + forwardRecords.length + "/500\n" +
    "Predicted = " + predictedRecords.length +
    "\nNO PREDICTION = " + noPrediction +
    "\nCorrect = " + correct +
    "\nWrong = " + wrong +
    "\nAI Accuracy = " + accuracy.toFixed(2) + "%" +
    "\nCoverage = " + coverage.toFixed(2) + "%" +
    "\n\nBaseline Number = " + baselineNumber +
    "\nBaseline Accuracy = " +
    baselineAccuracy.toFixed(2) + "%" +
    "\nBaseline on Predicted Rounds = " +
    baselinePredictedAccuracy.toFixed(2) + "%"
);

alert(
    "CONFUSION MATRIX\n\n" +
    matrixText
);

alert(
    "DIGIT-WISE ERROR ANALYSIS\n\n" +
    digitText
);

async function createForwardTestSnapshot() {

    const snapshotPath =
        "localstorage://phase3-ai-forward-test-model-v1";

    if (
        typeof tf === "undefined" ||
        !aiModel
    ) {
        alert("FORWARD TEST ERROR: AI MODEL NOT AVAILABLE");
        return false;
    }

    if (window.__forwardTestLocked === true) {
        alert("FORWARD TEST MODEL ALREADY LOCKED");
        return false;
    }

    const records = JSON.parse(
        localStorage.getItem("forwardTestResults") || "[]"
    );

    if (!Array.isArray(records) || records.length !== 0) {
        alert("FORWARD TEST ALREADY STARTED. SNAPSHOT BLOCKED.");
        return false;
    }

    try {

        const inputShape = aiModel.inputs[0].shape;
        const outputShape = aiModel.outputs[0].shape;

        if (
            inputShape[1] !== 5 ||
            outputShape[1] !== 10
        ) {
            alert("MODEL SHAPE INVALID");
            return false;
        }

        const models = await tf.io.listModels();

        if (models[snapshotPath]) {
            alert("SNAPSHOT ALREADY EXISTS. NOT OVERWRITING.");
            return false;
        }

        await aiModel.save(snapshotPath);

        window.__forwardTestLocked = true;

        localStorage.setItem(
            "forwardTestSnapshotCreated",
            "true"
        );

        alert(
            "FORWARD TEST MODEL FROZEN\n\n" +
            "Input = 5\n" +
            "Output = 10\n" +
            "Training Lock = ON"
        );

        return true;

    } catch (error) {

        window.__forwardTestLocked = false;

        alert(
            "SNAPSHOT ERROR\n\n" + error.message
        );

        return false;
    }
}

function freezeForwardTestBaseline() {

    const baselineKey = "forwardTestBaselineNumber";

    if (window.__forwardTestLocked !== true) {
        alert("ERROR: MODEL SNAPSHOT NOT LOCKED");
        return false;
    }

    const records = JSON.parse(
        localStorage.getItem("forwardTestResults") || "[]"
    );

    if (!Array.isArray(records) || records.length !== 0) {
        alert("ERROR: FORWARD TEST ALREADY STARTED");
        return false;
    }

    if (localStorage.getItem(baselineKey) !== null) {
        alert("BASELINE ALREADY FROZEN. NOT CHANGED.");
        return false;
    }

    const dataset = buildMLTrainValidationTestSet();

    if (
        !dataset ||
        !dataset.ready ||
        !Array.isArray(dataset.trainTargets) ||
        dataset.trainTargets.length === 0
    ) {
        alert("ERROR: TRAINING TARGETS NOT AVAILABLE");
        return false;
    }

    const baseline =
        getMajorityClassBaseline(dataset.trainTargets);

    if (
        !baseline ||
        !Number.isInteger(Number(baseline.majorityNumber)) ||
        Number(baseline.majorityNumber) < 0 ||
        Number(baseline.majorityNumber) > 9
    ) {
        alert("ERROR: INVALID MAJORITY BASELINE");
        return false;
    }

    localStorage.setItem(
        baselineKey,
        String(baseline.majorityNumber)
    );

    alert(
        "FORWARD TEST BASELINE FROZEN\n\n" +
        "Baseline Number = " + baseline.majorityNumber
    );

    return true;
}

async function getTensorFlowDemoPrediction(input) {

    if (
        typeof phase3MModel === "undefined" ||
        !phase3MModel
    ) {
        console.warn("TensorFlow model is not ready.");
        return null;
    }

    if (!Array.isArray(input) || input.length !== 5) {
        console.warn("Demo input must contain 5 values.");
        return null;
    }

    const normalized = input.map(function (value) {
    return Number(value);
});

    const tensor = tf.tensor2d(
        [normalized],
        [1, 5],
        "float32"
    );

    try {

        const output =
            phase3MModel.predict(tensor);

        const probabilities =
            await output.array();

console.log(
    "TensorFlow probabilities:",
    probabilities[0]
);

const bestClass =
    probabilities[0].indexOf(
        Math.max(...probabilities[0])
    );

// Model class 0–8 ko actual number 1–9 mein convert karo
const predictedNumber = bestClass + 1;

console.log(
    "TensorFlow predicted number:",
    predictedNumber
);
        
        console.log(
            "TensorFlow demo output:",
            probabilities[0]
        );

        return probabilities[0];

    } finally {

        tensor.dispose();

    }
}

let latestAIConfidence = 0;
let latestCombinedEvidenceScore = 0;
    
// ========================================
// FINAL NUMBER PREDICTION
// ========================================

async function getFinalPrediction(input) {

    latestAIConfidence = 0;
    
    // STEP 5: Trained TensorFlow AI prediction
    
    alert("getFinalPrediction START");

alert(
    "BEFORE AI CHECK | aiModel = " +
    (typeof aiModel === "undefined"
        ? "UNDEFINED"
        : aiModel ? "EXISTS" : "NULL")
);

if (typeof aiModel !== "undefined" && aiModel) {
    
         try {
            const aiResult = await getRealAIPrediction(input);

             alert(
    "AI RESULT = " +
    JSON.stringify(aiResult)
);
             
            const aiConfidence =
    aiResult && Number.isFinite(Number(aiResult.confidence))
        ? Number(aiResult.confidence)
        : 0;

            latestAIConfidence = aiConfidence;
            
            if (
                aiResult &&
                Number.isInteger(Number(aiResult.number)) &&
                Number(aiResult.number) >= 0 &&
                Number(aiResult.number) <= 9
            ) {

console.log(
    "REAL AI CONFIDENCE:",
    aiConfidence + "%"
);

if (aiConfidence < 60) {

    console.warn(
        "NO PREDICTION: LOW CONFIDENCE",
        aiConfidence + "%"
    );

    latestAIConfidence = aiConfidence;

    alert(
        "NO PREDICTION\n\n" +
        "AI Confidence = " +
        aiConfidence + "%" +
        "\nRequired Confidence = 60%"
    );

    return null;

} else {

    console.log(
        "CONFIDENCE CHECK PASSED:",
        aiConfidence + "%"
    );
}
                
                console.log(
                    "FINAL AI MODEL PREDICTION:",
                    aiResult.number,
                    "Confidence:",
                    aiResult.confidence + "%"
                );

                console.log(
    "PRIMARY AI PREDICTION PROTECTED:",
    aiResult.number,
    "| Secondary evidence will NOT override AI."
);
                
                return Number(aiResult.number);
            }
        } catch (error) {
            console.error("AI model prediction error:", error);
        }
    }

    alert(
    "AI MODEL PREDICTION UNAVAILABLE\n\n" +
    "Legacy prediction will not replace AI."
);

latestAIConfidence = 0;

return null;
    
    let memory = null;
    let trend = null;
    let hot = null;

    // ------------------------------------
    // Pattern Memory
    // ------------------------------------

    if (
        typeof getPatternPrediction ===
        "function"
    ) {

        try {

            memory =
                getPatternPrediction();

        } catch (error) {

            console.error(
                "Pattern prediction error:",
                error
            );

            memory = null;
        }
    }


    // ------------------------------------
    // Trend
    // ------------------------------------

    trend =
        getTrendPrediction();


    // ------------------------------------
    // Hot
    // ------------------------------------

    const hotCold =
        getHotColdNumbers();

    hot =
        hotCold.hot;

    // ------------------------------------
// STEP 8C: Secondary Evidence
// ------------------------------------

let secondaryEvidenceScore = 0;

// Pattern evidence
if (
    typeof getPatternScore === "function"
) {
    try {
        secondaryEvidenceScore +=
            Math.max(
                0,
                Math.min(
                    100,
                    Number(getPatternScore()) || 0
                )
            ) * 0.40;
    } catch (error) {
        console.error(
            "Secondary pattern error:",
            error
        );
    }
}

// Trend evidence
if (
    typeof getTrendScore === "function"
) {
    try {
        secondaryEvidenceScore +=
            Math.max(
                0,
                Math.min(
                    100,
                    Number(getTrendScore()) || 0
                )
            ) * 0.35;
    } catch (error) {
        console.error(
            "Secondary trend error:",
            error
        );
    }
}

// Hot evidence
if (
    hot !== null &&
    hot !== undefined
) {
    secondaryEvidenceScore += 25;
}

secondaryEvidenceScore =
    Math.round(
        Math.max(
            0,
            Math.min(
                100,
                secondaryEvidenceScore
            )
        )
    );

console.log(
    "SECONDARY EVIDENCE SCORE:",
    secondaryEvidenceScore
);

    // ------------------------------------
// STEP 8E: Combined Evidence Score
// ------------------------------------

const combinedEvidenceScore =
    Math.round(
        (Number(latestAIConfidence) * 0.70) +
        (Number(secondaryEvidenceScore) * 0.30)
    );

console.log(
    "COMBINED EVIDENCE SCORE:",
    combinedEvidenceScore
);

    // ------------------------------------
// STEP 8F: Store Secondary Evidence
// ------------------------------------

latestCombinedEvidenceScore =
    combinedEvidenceScore;

console.log(
    "AI PRIMARY + SECONDARY EVIDENCE:",
    latestCombinedEvidenceScore
);

    return null;
}

window.auditPredictionSource = async function (input) {

    let memory = null;
    let trend = null;
    let hot = null;
    let final = null;

    try {
        memory = getPatternPrediction();
    } catch (e) {
        console.error("Pattern error:", e);
    }

    try {
        trend = getTrendPrediction();
    } catch (e) {
        console.error("Trend error:", e);
    }

    try {
        const hc = getHotColdNumbers();
        hot = hc ? hc.hot : null;
    } catch (e) {
        console.error("Hot/Cold error:", e);
    }

    try {
        final = await getFinalPrediction(input);
    } catch (e) {
        console.error("Final prediction error:", e);
    }

    const report =
        "PREDICTION SOURCE AUDIT\n\n" +

        "Pattern Engine = " + memory +
        "\nTrend Engine = " + trend +
        "\nHot Number = " + hot +
        "\nFinal Prediction = " + final +

        "\n\nTensorFlow connection:\n" +
        "getFinalPrediction() → NO DIRECT TF CALL\n" +

        "\n\nConclusion:\n" +
        "Current final output is coming from the legacy rule path.";

    console.log("PREDICTION SOURCE AUDIT", {
        memory,
        trend,
        hot,
        final
    });

    alert(report);
};

// ========================================
// FINAL AI SCORE
// ========================================

function getFinalAIScore() {

    // AI Score = ONLY TensorFlow AI confidence

    const aiConfidence =
        Number(latestAIConfidence);

    if (
        !Number.isFinite(aiConfidence) ||
        aiConfidence < 0 ||
        aiConfidence > 100
    ) {
        return 0;
    }

    return Math.round(aiConfidence);
}

