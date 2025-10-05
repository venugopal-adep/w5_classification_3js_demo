// Bootstrap Aggregation (Bagging) - Interactive Demo
// State
let originalData = { X: [], y: [] };
let testData = { X: [], y: [] };
let bootstrapSamples = [];
let models = [];
let currentStep = 0;

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    setupEventListeners();
    generateData();
});

function setupEventListeners() {
    document.getElementById('nSamples').addEventListener('input', function(e) {
        document.getElementById('nSamplesValue').textContent = e.target.value;
    });
    
    document.getElementById('nPoints').addEventListener('input', function(e) {
        document.getElementById('nPointsValue').textContent = e.target.value;
    });
    
    document.getElementById('noise').addEventListener('input', function(e) {
        document.getElementById('noiseValue').textContent = e.target.value;
    });
}

// Data Generation
function generateData() {
    updateStep(1);
    const nPoints = parseInt(document.getElementById('nPoints').value);
    const noise = parseFloat(document.getElementById('noise').value);
    
    const allX = [];
    const allY = [];
    
    // Generate two classes with better separation
    for (let i = 0; i < nPoints; i++) {
        const t = i / nPoints * 3 * Math.PI;
        
        // Class 0 - Inner spiral with tighter radius
        const r0 = 1.5 + Math.random() * noise * 1.5;
        const angle0 = t;
        allX.push([
            r0 * Math.cos(angle0) + (Math.random() - 0.5) * noise,
            r0 * Math.sin(angle0) + (Math.random() - 0.5) * noise,
            t * 0.8 + (Math.random() - 0.5) * noise
        ]);
        allY.push(0);
        
        // Class 1 - Outer spiral with larger radius
        const r1 = 4 + Math.random() * noise * 1.5;
        const angle1 = t + Math.PI * 0.5;
        allX.push([
            r1 * Math.cos(angle1) + (Math.random() - 0.5) * noise,
            r1 * Math.sin(angle1) + (Math.random() - 0.5) * noise,
            t * 0.8 + (Math.random() - 0.5) * noise
        ]);
        allY.push(1);
    }
    
    // Split into training (70%) and test (30%) sets
    const totalSize = allX.length;
    const trainSize = Math.floor(totalSize * 0.7);
    
    // Shuffle the data
    const indices = Array.from({length: totalSize}, (_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    
    // Split into train and test
    const trainX = [];
    const trainY = [];
    const testX = [];
    const testY = [];
    
    for (let i = 0; i < totalSize; i++) {
        if (i < trainSize) {
            trainX.push(allX[indices[i]]);
            trainY.push(allY[indices[i]]);
        } else {
            testX.push(allX[indices[i]]);
            testY.push(allY[indices[i]]);
        }
    }
    
    originalData = { X: trainX, y: trainY };
    testData = { X: testX, y: testY };
    
    plotOriginalData();
    resetBootstrapVisualization();
    updateStatistics();
}

function plotOriginalData() {
    const X = originalData.X;
    const y = originalData.y;
    
    const class0 = X.filter((_, i) => y[i] === 0);
    const class1 = X.filter((_, i) => y[i] === 1);
    
    const trace0 = {
        x: class0.map(p => p[0]),
        y: class0.map(p => p[1]),
        z: class0.map(p => p[2]),
        mode: 'markers',
        type: 'scatter3d',
        name: 'Class 0',
        marker: {
            size: 6,
            color: '#3b82f6',
            symbol: 'circle',
            line: { color: '#1e40af', width: 1 }
        }
    };
    
    const trace1 = {
        x: class1.map(p => p[0]),
        y: class1.map(p => p[1]),
        z: class1.map(p => p[2]),
        mode: 'markers',
        type: 'scatter3d',
        name: 'Class 1',
        marker: {
            size: 6,
            color: '#ef4444',
            symbol: 'circle',
            line: { color: '#991b1b', width: 1 }
        }
    };
    
    const layout = {
        scene: {
            xaxis: { title: 'X₁', gridcolor: '#e2e8f0' },
            yaxis: { title: 'X₂', gridcolor: '#e2e8f0' },
            zaxis: { title: 'X₃', gridcolor: '#e2e8f0' },
            bgcolor: '#f8fafc'
        },
        margin: { l: 0, r: 0, t: 0, b: 0 },
        paper_bgcolor: '#f8fafc',
        plot_bgcolor: '#f8fafc',
        legend: {
            x: 0.7,
            y: 0.9
        }
    };
    
    Plotly.newPlot('originalPlot', [trace0, trace1], layout, {responsive: true});
}

// Bootstrap Sampling
function createBootstrapSample(X, y) {
    const n = X.length;
    const indices = [];
    const bootstrapX = [];
    const bootstrapY = [];
    
    // Sample with replacement
    for (let i = 0; i < n; i++) {
        const idx = Math.floor(Math.random() * n);
        indices.push(idx);
        bootstrapX.push([...X[idx]]);
        bootstrapY.push(y[idx]);
    }
    
    // Calculate unique percentage
    const uniqueIndices = new Set(indices);
    const uniquePercentage = (uniqueIndices.size / n) * 100;
    
    return {
        X: bootstrapX,
        y: bootstrapY,
        indices: indices,
        uniquePercentage: uniquePercentage.toFixed(1)
    };
}

// Improved K-Nearest Neighbors classifier
function trainSimpleModel(X, y, modelType) {
    // Store training data for KNN-based prediction
    const trainingData = X.map((point, i) => ({ point, label: y[i] }));
    
    // Calculate centroids for visualization
    const class0Points = X.filter((_, i) => y[i] === 0);
    const class1Points = X.filter((_, i) => y[i] === 1);
    
    const centroid0 = [
        class0Points.reduce((sum, p) => sum + p[0], 0) / class0Points.length,
        class0Points.reduce((sum, p) => sum + p[1], 0) / class0Points.length,
        class0Points.reduce((sum, p) => sum + p[2], 0) / class0Points.length
    ];
    
    const centroid1 = [
        class1Points.reduce((sum, p) => sum + p[0], 0) / class1Points.length,
        class1Points.reduce((sum, p) => sum + p[1], 0) / class1Points.length,
        class1Points.reduce((sum, p) => sum + p[2], 0) / class1Points.length
    ];
    
    // KNN-based decision function
    let decisionFunction;
    let k = 5; // number of neighbors
    
    if (modelType === 'linear') {
        k = 3;
    } else if (modelType === 'quadratic') {
        k = 5;
    } else { // rbf
        k = 7;
    }
    
    decisionFunction = (point) => {
        // Calculate distances to all training points
        const distances = trainingData.map(data => ({
            distance: euclideanDistance(point, data.point),
            label: data.label
        }));
        
        // Sort by distance and take k nearest
        distances.sort((a, b) => a.distance - b.distance);
        const nearest = distances.slice(0, Math.min(k, distances.length));
        
        // Weighted voting based on inverse distance
        let vote0 = 0;
        let vote1 = 0;
        
        nearest.forEach(neighbor => {
            const weight = 1 / (neighbor.distance + 0.001); // Add small value to avoid division by zero
            if (neighbor.label === 0) {
                vote0 += weight;
            } else {
                vote1 += weight;
            }
        });
        
        // Apply model-specific adjustments
        if (modelType === 'quadratic') {
            // Give slight preference to class 1 for quadratic
            vote1 *= 1.1;
        } else if (modelType === 'rbf') {
            // RBF kernel weighting
            const gamma = 0.3;
            vote0 = nearest.filter(n => n.label === 0)
                .reduce((sum, n) => sum + Math.exp(-gamma * n.distance * n.distance), 0);
            vote1 = nearest.filter(n => n.label === 1)
                .reduce((sum, n) => sum + Math.exp(-gamma * n.distance * n.distance), 0);
        }
        
        return vote0 > vote1 ? 0 : 1;
    };
    
    // Calculate TEST accuracy (not training!)
    let correct = 0;
    const testX = testData.X;
    const testY = testData.y;
    
    for (let i = 0; i < testX.length; i++) {
        if (decisionFunction(testX[i]) === testY[i]) {
            correct++;
        }
    }
    const accuracy = testX.length > 0 ? (correct / testX.length) * 100 : 0;
    
    return {
        centroid0,
        centroid1,
        predict: decisionFunction,
        accuracy: accuracy.toFixed(1),
        trainingData: trainingData
    };
}

function euclideanDistance(p1, p2) {
    return Math.sqrt(
        Math.pow(p1[0] - p2[0], 2) +
        Math.pow(p1[1] - p2[1], 2) +
        Math.pow(p1[2] - p2[2], 2)
    );
}

// Run Bagging
async function runBagging() {
    updateStep(2);
    const nSamples = parseInt(document.getElementById('nSamples').value);
    const modelType = document.getElementById('modelType').value;
    
    bootstrapSamples = [];
    models = [];
    
    // Create bootstrap samples
    for (let i = 0; i < nSamples; i++) {
        const sample = createBootstrapSample(originalData.X, originalData.y);
        bootstrapSamples.push(sample);
    }
    
    updateStep(3);
    
    // Train models on each sample
    for (let i = 0; i < nSamples; i++) {
        const model = trainSimpleModel(
            bootstrapSamples[i].X,
            bootstrapSamples[i].y,
            modelType
        );
        models.push(model);
    }
    
    updateStep(4);
    
    // Visualize bootstrap samples
    displayBootstrapSamples();
    
    // Create ensemble predictions
    await createEnsemblePredictions();
    
    updateStep(5);
    updateStatistics();
}

function displayBootstrapSamples() {
    const grid = document.getElementById('samplesGrid');
    grid.innerHTML = '';
    
    bootstrapSamples.forEach((sample, idx) => {
        const card = document.createElement('div');
        card.className = 'sample-card';
        card.innerHTML = `
            <div class="sample-number">Sample ${idx + 1}</div>
            <div class="sample-info">${sample.uniquePercentage}% unique</div>
            <div class="sample-info">Acc: ${models[idx].accuracy}%</div>
        `;
        card.onclick = () => showIndividualSample(idx);
        grid.appendChild(card);
    });
}

function showIndividualSample(idx) {
    // Remove active class from all cards
    document.querySelectorAll('.sample-card').forEach(card => {
        card.classList.remove('active');
    });
    
    // Add active class to selected card
    document.querySelectorAll('.sample-card')[idx].classList.add('active');
    
    const sample = bootstrapSamples[idx];
    const model = models[idx];
    
    document.getElementById('sampleTitle').textContent = `Sample ${idx + 1} (${sample.uniquePercentage}% unique, Accuracy: ${model.accuracy}%)`;
    document.getElementById('sampleVizPanel').style.display = 'block';
    
    plotIndividualSample(sample, model);
}

function plotIndividualSample(sample, model) {
    const X = sample.X;
    const y = sample.y;
    
    const class0 = X.filter((_, i) => y[i] === 0);
    const class1 = X.filter((_, i) => y[i] === 1);
    
    const trace0 = {
        x: class0.map(p => p[0]),
        y: class0.map(p => p[1]),
        z: class0.map(p => p[2]),
        mode: 'markers',
        type: 'scatter3d',
        name: 'Class 0 (Sample)',
        marker: {
            size: 6,
            color: '#3b82f6',
            opacity: 0.7,
            line: { color: '#1e40af', width: 1 }
        }
    };
    
    const trace1 = {
        x: class1.map(p => p[0]),
        y: class1.map(p => p[1]),
        z: class1.map(p => p[2]),
        mode: 'markers',
        type: 'scatter3d',
        name: 'Class 1 (Sample)',
        marker: {
            size: 6,
            color: '#ef4444',
            opacity: 0.7,
            line: { color: '#991b1b', width: 1 }
        }
    };
    
    // Add centroids
    const centroid0Trace = {
        x: [model.centroid0[0]],
        y: [model.centroid0[1]],
        z: [model.centroid0[2]],
        mode: 'markers',
        type: 'scatter3d',
        name: 'Centroid 0',
        marker: {
            size: 15,
            color: '#1e40af',
            symbol: 'diamond',
            line: { color: '#ffffff', width: 2 }
        }
    };
    
    const centroid1Trace = {
        x: [model.centroid1[0]],
        y: [model.centroid1[1]],
        z: [model.centroid1[2]],
        mode: 'markers',
        type: 'scatter3d',
        name: 'Centroid 1',
        marker: {
            size: 15,
            color: '#991b1b',
            symbol: 'diamond',
            line: { color: '#ffffff', width: 2 }
        }
    };
    
    // Show some prediction examples
    const predictions = X.map(point => model.predict(point));
    const correctPredictions = X.filter((_, i) => predictions[i] === y[i]);
    const incorrectPredictions = X.filter((_, i) => predictions[i] !== y[i]);
    
    const layout = {
        scene: {
            xaxis: { title: 'X₁', gridcolor: '#e2e8f0', backgroundcolor: '#f8fafc' },
            yaxis: { title: 'X₂', gridcolor: '#e2e8f0', backgroundcolor: '#f8fafc' },
            zaxis: { title: 'X₃', gridcolor: '#e2e8f0', backgroundcolor: '#f8fafc' },
            bgcolor: '#f8fafc'
        },
        margin: { l: 0, r: 0, t: 0, b: 0 },
        paper_bgcolor: '#f8fafc',
        plot_bgcolor: '#f8fafc',
        showlegend: true,
        legend: { x: 0, y: 1 }
    };
    
    Plotly.newPlot('samplePlot', [trace0, trace1, centroid0Trace, centroid1Trace], layout, {responsive: true});
}

// Ensemble Predictions
async function createEnsemblePredictions() {
    const X = testData.X;
    const y = testData.y;
    
    // Get predictions from all models
    const allPredictions = [];
    for (let i = 0; i < models.length; i++) {
        const predictions = X.map(point => models[i].predict(point));
        allPredictions.push(predictions);
    }
    
    // Aggregate by voting
    const ensemblePredictions = [];
    for (let i = 0; i < X.length; i++) {
        const votes = allPredictions.map(preds => preds[i]);
        const vote0 = votes.filter(v => v === 0).length;
        const vote1 = votes.filter(v => v === 1).length;
        ensemblePredictions.push(vote0 > vote1 ? 0 : 1);
    }
    
    plotEnsembleResult(X, y, ensemblePredictions);
}

function plotEnsembleResult(X, y, predictions) {
    // Separate by actual class and prediction correctness
    const class0Correct = [];
    const class0Incorrect = [];
    const class1Correct = [];
    const class1Incorrect = [];
    
    for (let i = 0; i < X.length; i++) {
        if (y[i] === 0) {
            if (predictions[i] === y[i]) {
                class0Correct.push(X[i]);
            } else {
                class0Incorrect.push(X[i]);
            }
        } else {
            if (predictions[i] === y[i]) {
                class1Correct.push(X[i]);
            } else {
                class1Incorrect.push(X[i]);
            }
        }
    }
    
    const traces = [];
    
    // Correct predictions
    if (class0Correct.length > 0) {
        traces.push({
            x: class0Correct.map(p => p[0]),
            y: class0Correct.map(p => p[1]),
            z: class0Correct.map(p => p[2]),
            mode: 'markers',
            type: 'scatter3d',
            name: '✓ Class 0',
            marker: {
                size: 7,
                color: '#3b82f6',
                symbol: 'circle',
                line: { color: '#1e40af', width: 2 }
            }
        });
    }
    
    if (class1Correct.length > 0) {
        traces.push({
            x: class1Correct.map(p => p[0]),
            y: class1Correct.map(p => p[1]),
            z: class1Correct.map(p => p[2]),
            mode: 'markers',
            type: 'scatter3d',
            name: '✓ Class 1',
            marker: {
                size: 7,
                color: '#ef4444',
                symbol: 'circle',
                line: { color: '#991b1b', width: 2 }
            }
        });
    }
    
    // Incorrect predictions - show with X marks
    if (class0Incorrect.length > 0) {
        traces.push({
            x: class0Incorrect.map(p => p[0]),
            y: class0Incorrect.map(p => p[1]),
            z: class0Incorrect.map(p => p[2]),
            mode: 'markers',
            type: 'scatter3d',
            name: '✗ Class 0 (Wrong)',
            marker: {
                size: 10,
                color: '#fbbf24',
                symbol: 'x',
                line: { color: '#b45309', width: 2 }
            }
        });
    }
    
    if (class1Incorrect.length > 0) {
        traces.push({
            x: class1Incorrect.map(p => p[0]),
            y: class1Incorrect.map(p => p[1]),
            z: class1Incorrect.map(p => p[2]),
            mode: 'markers',
            type: 'scatter3d',
            name: '✗ Class 1 (Wrong)',
            marker: {
                size: 10,
                color: '#f59e0b',
                symbol: 'x',
                line: { color: '#b45309', width: 2 }
            }
        });
    }
    
    const layout = {
        scene: {
            xaxis: { title: 'X₁', gridcolor: '#e2e8f0', backgroundcolor: '#f8fafc' },
            yaxis: { title: 'X₂', gridcolor: '#e2e8f0', backgroundcolor: '#f8fafc' },
            zaxis: { title: 'X₃', gridcolor: '#e2e8f0', backgroundcolor: '#f8fafc' },
            bgcolor: '#f8fafc'
        },
        margin: { l: 0, r: 0, t: 0, b: 0 },
        paper_bgcolor: '#f8fafc',
        plot_bgcolor: '#f8fafc',
        showlegend: true,
        legend: {
            x: 0,
            y: 1
        }
    };
    
    Plotly.newPlot('ensemblePlot', traces, layout, {responsive: true});
}

// Statistics
function updateStatistics() {
    if (models.length === 0) {
        document.getElementById('statSamples').textContent = '0';
        document.getElementById('statTrainAcc').textContent = '0%';
        document.getElementById('statEnsembleAcc').textContent = '0%';
        document.getElementById('statVariance').textContent = '0%';
        document.getElementById('statUnique').textContent = '0%';
        return;
    }
    
    // Total samples
    document.getElementById('statSamples').textContent = models.length;
    
    // Average test accuracy across individual models
    const avgTestAcc = models.reduce((sum, model) => sum + parseFloat(model.accuracy), 0) / models.length;
    document.getElementById('statTrainAcc').textContent = avgTestAcc.toFixed(1) + '%';
    
    // Ensemble accuracy on test set
    const X = testData.X;
    const y = testData.y;
    
    const allPredictions = [];
    for (let i = 0; i < models.length; i++) {
        const predictions = X.map(point => models[i].predict(point));
        allPredictions.push(predictions);
    }
    
    const ensemblePredictions = [];
    for (let i = 0; i < X.length; i++) {
        const votes = allPredictions.map(preds => preds[i]);
        const vote0 = votes.filter(v => v === 0).length;
        const vote1 = votes.filter(v => v === 1).length;
        ensemblePredictions.push(vote0 > vote1 ? 0 : 1);
    }
    
    const correct = ensemblePredictions.filter((pred, i) => pred === y[i]).length;
    const ensembleAcc = X.length > 0 ? (correct / X.length) * 100 : 0;
    document.getElementById('statEnsembleAcc').textContent = ensembleAcc.toFixed(1) + '%';
    
    // Variance reduction (improvement over average)
    const improvement = ensembleAcc - avgTestAcc;
    const varianceElement = document.getElementById('statVariance');
    varianceElement.textContent = (improvement >= 0 ? '+' : '') + improvement.toFixed(1) + '%';
    
    // Color code based on improvement
    if (improvement > 0) {
        varianceElement.style.color = '#10b981'; // Green for positive
    } else if (improvement < 0) {
        varianceElement.style.color = '#ef4444'; // Red for negative
    } else {
        varianceElement.style.color = '#f59e0b'; // Amber for neutral
    }
    
    // Average unique percentage
    const avgUnique = bootstrapSamples.reduce((sum, sample) => sum + parseFloat(sample.uniquePercentage), 0) / bootstrapSamples.length;
    document.getElementById('statUnique').textContent = avgUnique.toFixed(1) + '%';
}

// Step indicator
function updateStep(step) {
    currentStep = step;
    for (let i = 1; i <= 5; i++) {
        const stepEl = document.getElementById(`step${i}`);
        if (i === step) {
            stepEl.classList.add('active');
        } else {
            stepEl.classList.remove('active');
        }
    }
}

// Reset
function resetDemo() {
    bootstrapSamples = [];
    models = [];
    currentStep = 0;
    
    document.getElementById('ensemblePlot').innerHTML = '';
    document.getElementById('samplesGrid').innerHTML = '';
    document.getElementById('sampleVizPanel').style.display = 'none';
    
    updateStep(0);
    updateStatistics();
    
    // Clear ensemble plot
    Plotly.purge('ensemblePlot');
}

function resetBootstrapVisualization() {
    document.getElementById('samplesGrid').innerHTML = '';
    document.getElementById('sampleVizPanel').style.display = 'none';
    Plotly.purge('ensemblePlot');
}
