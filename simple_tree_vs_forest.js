// Simple Decision Tree vs Random Forest Comparison
// Educational demo showing how ensemble of trees beats single tree

class TreeVsForestDemo {
    constructor() {
        this.singleTree = null;
        this.randomForest = [];
        this.currentResults = null;
        
        this.initializeElements();
        this.setupEventListeners();
        this.updateForestVisualization();
    }

    initializeElements() {
        // Controls
        this.numTreesSlider = document.getElementById('numTrees');
        this.dataSizeSlider = document.getElementById('dataSize');
        this.noiseLevelSlider = document.getElementById('noiseLevel');
        
        // Value displays
        this.numTreesValue = document.getElementById('numTreesValue');
        this.dataSizeValue = document.getElementById('dataSizeValue');
        this.noiseLevelValue = document.getElementById('noiseLevelValue');
        
        // Buttons
        this.trainModelsBtn = document.getElementById('trainModels');
        this.testModelsBtn = document.getElementById('testModels');
        
        // Metric displays
        this.dtAccuracy = document.getElementById('dtAccuracy');
        this.dtStability = document.getElementById('dtStability');
        this.dtOverfitting = document.getElementById('dtOverfitting');
        this.dtTime = document.getElementById('dtTime');
        
        this.rfAccuracy = document.getElementById('rfAccuracy');
        this.rfStability = document.getElementById('rfStability');
        this.rfOverfitting = document.getElementById('rfOverfitting');
        this.rfTime = document.getElementById('rfTime');
        
        // Visualization areas
        this.singleTreeViz = document.getElementById('singleTreeViz');
        this.randomForestViz = document.getElementById('randomForestViz');
        this.explanationText = document.getElementById('explanationText');
    }

    setupEventListeners() {
        this.numTreesSlider.addEventListener('input', () => {
            this.numTreesValue.textContent = this.numTreesSlider.value;
            this.updateForestVisualization();
        });

        this.dataSizeSlider.addEventListener('input', () => {
            this.dataSizeValue.textContent = this.dataSizeSlider.value;
        });

        this.noiseLevelSlider.addEventListener('input', () => {
            this.noiseLevelValue.textContent = parseFloat(this.noiseLevelSlider.value).toFixed(2);
        });

        this.trainModelsBtn.addEventListener('click', () => this.trainModels());
        this.testModelsBtn.addEventListener('click', () => this.testModels());
    }

    updateForestVisualization() {
        const numTrees = parseInt(this.numTreesSlider.value);
        this.randomForestViz.innerHTML = '';
        
        for (let i = 0; i < numTrees; i++) {
            const treeDiv = document.createElement('div');
            treeDiv.className = 'mini-tree';
            treeDiv.innerHTML = '🌲';
            treeDiv.title = `Tree ${i + 1}`;
            this.randomForestViz.appendChild(treeDiv);
        }
    }

    async trainModels() {
        this.trainModelsBtn.textContent = '🔄 Training...';
        this.trainModelsBtn.disabled = true;

        // Simulate training delay
        await new Promise(resolve => setTimeout(resolve, 1500));

        const numTrees = parseInt(this.numTreesSlider.value);
        const dataSize = parseInt(this.dataSizeSlider.value);
        const noiseLevel = parseFloat(this.noiseLevelSlider.value);

        // Train Single Decision Tree
        this.singleTree = this.trainSingleTree(dataSize, noiseLevel);
        
        // Train Random Forest (ensemble of trees)
        this.randomForest = [];
        for (let i = 0; i < numTrees; i++) {
            const tree = this.trainSingleTree(dataSize, noiseLevel, true); // with randomness
            this.randomForest.push(tree);
        }

        // Update visualizations and metrics
        this.updateSingleTreeVisualization();
        this.updateMetrics();
        this.updateExplanation();

        this.trainModelsBtn.textContent = '🚀 Train Both Models';
        this.trainModelsBtn.disabled = false;
    }

    trainSingleTree(dataSize, noiseLevel, withRandomness = false) {
        // Simulate training a decision tree
        const baseAccuracy = 0.75; // Base accuracy without noise
        const accuracyVariation = withRandomness ? (Math.random() - 0.5) * 0.2 : 0;
        const noiseImpact = noiseLevel * 0.3; // Noise reduces accuracy
        
        const accuracy = Math.max(0.5, Math.min(0.95, baseAccuracy + accuracyVariation - noiseImpact));
        
        // Single trees are less stable and more prone to overfitting
        const stability = withRandomness ? 
            Math.max(0.4, 0.8 - Math.random() * 0.3) : 
            Math.max(0.3, 0.6 - noiseLevel);
            
        const overfittingRisk = withRandomness ? 
            Math.min(0.8, 0.4 + Math.random() * 0.2) : 
            Math.min(0.9, 0.6 + noiseLevel);
        
        const trainingTime = Math.random() * 50 + 20; // 20-70ms

        return {
            accuracy: accuracy,
            stability: stability,
            overfittingRisk: overfittingRisk,
            trainingTime: trainingTime,
            depth: Math.floor(Math.random() * 6) + 4, // 4-9 depth
            nodes: Math.floor(Math.random() * 30) + 15 // 15-45 nodes
        };
    }

    updateSingleTreeVisualization() {
        if (!this.singleTree) return;

        // Create a simple tree visualization
        this.singleTreeViz.innerHTML = `
            <div style="text-align: center; padding: 20px;">
                <div style="font-size: 3em; margin-bottom: 10px;">🌲</div>
                <div style="font-size: 0.9em; opacity: 0.8;">
                    Depth: ${this.singleTree.depth} levels<br>
                    Nodes: ${this.singleTree.nodes}<br>
                    Accuracy: ${(this.singleTree.accuracy * 100).toFixed(1)}%
                </div>
            </div>
        `;
    }

    updateMetrics() {
        if (!this.singleTree || this.randomForest.length === 0) return;

        // Single Decision Tree metrics
        this.animateMetricUpdate(this.dtAccuracy, `${(this.singleTree.accuracy * 100).toFixed(1)}%`);
        this.animateMetricUpdate(this.dtStability, `${(this.singleTree.stability * 100).toFixed(0)}%`);
        this.animateMetricUpdate(this.dtOverfitting, `${(this.singleTree.overfittingRisk * 100).toFixed(0)}%`);
        this.animateMetricUpdate(this.dtTime, `${this.singleTree.trainingTime.toFixed(0)}ms`);

        // Random Forest metrics (averaged/combined)
        const avgAccuracy = this.randomForest.reduce((sum, tree) => sum + tree.accuracy, 0) / this.randomForest.length;
        const ensembleAccuracy = Math.min(0.98, avgAccuracy + 0.05); // Ensemble bonus
        
        const avgStability = this.randomForest.reduce((sum, tree) => sum + tree.stability, 0) / this.randomForest.length;
        const ensembleStability = Math.min(0.95, avgStability + 0.15); // Much more stable
        
        const avgOverfitting = this.randomForest.reduce((sum, tree) => sum + tree.overfittingRisk, 0) / this.randomForest.length;
        const ensembleOverfitting = Math.max(0.1, avgOverfitting - 0.25); // Much less overfitting
        
        const totalTrainingTime = this.randomForest.reduce((sum, tree) => sum + tree.trainingTime, 0);

        this.animateMetricUpdate(this.rfAccuracy, `${(ensembleAccuracy * 100).toFixed(1)}%`);
        this.animateMetricUpdate(this.rfStability, `${(ensembleStability * 100).toFixed(0)}%`);
        this.animateMetricUpdate(this.rfOverfitting, `${(ensembleOverfitting * 100).toFixed(0)}%`);
        this.animateMetricUpdate(this.rfTime, `${totalTrainingTime.toFixed(0)}ms`);

        // Store results for explanation
        this.currentResults = {
            singleTree: this.singleTree,
            forestAccuracy: ensembleAccuracy,
            forestStability: ensembleStability,
            forestOverfitting: ensembleOverfitting,
            numTrees: this.randomForest.length
        };
    }

    animateMetricUpdate(element, newValue) {
        element.style.transform = 'scale(1.1)';
        element.style.transition = 'transform 0.3s ease';
        
        setTimeout(() => {
            element.textContent = newValue;
            element.style.transform = 'scale(1)';
        }, 150);
    }

    updateExplanation() {
        if (!this.currentResults) return;

        const accuracyDiff = this.currentResults.forestAccuracy - this.currentResults.singleTree.accuracy;
        const stabilityDiff = this.currentResults.forestStability - this.currentResults.singleTree.stability;
        const overfittingDiff = this.currentResults.singleTree.overfittingRisk - this.currentResults.forestOverfitting;

        let explanation = `
            <div style="font-size: 1.1em; line-height: 1.8;">
                🎯 <span class="highlight">Random Forest wins!</span><br><br>
                
                <strong>Accuracy:</strong> Forest is <span class="highlight">${(accuracyDiff * 100).toFixed(1)}%</span> more accurate<br>
                <strong>Stability:</strong> Forest is <span class="highlight">${(stabilityDiff * 100).toFixed(0)}%</span> more stable<br>
                <strong>Overfitting:</strong> Forest has <span class="highlight">${(overfittingDiff * 100).toFixed(0)}%</span> less overfitting risk<br><br>
                
                <strong>Why?</strong> ${this.currentResults.numTrees} trees vote together! Each tree makes different mistakes, 
                but when they vote as a team, the correct answer usually wins. It's like asking ${this.currentResults.numTrees} experts 
                instead of just 1 - you get a better, more reliable answer.
            </div>
        `;

        this.explanationText.innerHTML = explanation;
    }

    async testModels() {
        if (!this.singleTree || this.randomForest.length === 0) {
            alert('Please train the models first!');
            return;
        }

        this.testModelsBtn.textContent = '🔄 Testing...';
        this.testModelsBtn.disabled = true;

        // Simulate a test case
        await new Promise(resolve => setTimeout(resolve, 1000));

        const testCase = {
            trueLabel: Math.random() > 0.5 ? 1 : 0,
            features: [Math.random(), Math.random(), Math.random()]
        };

        // Single tree prediction
        const singleTreePrediction = Math.random() < this.singleTree.accuracy ? 
            testCase.trueLabel : 1 - testCase.trueLabel;

        // Random forest prediction (majority vote)
        const forestPredictions = this.randomForest.map(tree => 
            Math.random() < tree.accuracy ? testCase.trueLabel : 1 - testCase.trueLabel
        );
        
        const votes = forestPredictions.reduce((acc, pred) => {
            acc[pred] = (acc[pred] || 0) + 1;
            return acc;
        }, {});
        
        const forestPrediction = Object.keys(votes).reduce((a, b) => votes[a] > votes[b] ? parseInt(a) : parseInt(b));

        // Show results
        this.showTestResults(testCase, singleTreePrediction, forestPrediction, forestPredictions);

        this.testModelsBtn.textContent = '🎯 Test Prediction';
        this.testModelsBtn.disabled = false;
    }

    showTestResults(testCase, singlePred, forestPred, allPreds) {
        const singleCorrect = singlePred === testCase.trueLabel;
        const forestCorrect = forestPred === testCase.trueLabel;

        // Update single tree visualization
        this.singleTreeViz.innerHTML = `
            <div style="text-align: center; padding: 20px;">
                <div style="font-size: 2.5em; margin-bottom: 10px;">
                    ${singleCorrect ? '🌲✅' : '🌲❌'}
                </div>
                <div style="font-size: 1.1em;">
                    Predicted: <span style="color: ${singleCorrect ? '#4CAF50' : '#F44336'}">${singlePred}</span><br>
                    True Label: ${testCase.trueLabel}<br>
                    ${singleCorrect ? 'Correct!' : 'Wrong!'}
                </div>
            </div>
        `;

        // Update forest visualization with voting
        this.randomForestViz.innerHTML = '';
        allPreds.forEach((pred, index) => {
            const treeDiv = document.createElement('div');
            treeDiv.className = 'mini-tree';
            treeDiv.innerHTML = pred === testCase.trueLabel ? '🌲✅' : '🌲❌';
            treeDiv.title = `Tree ${index + 1}: Predicted ${pred} (${pred === testCase.trueLabel ? 'Correct' : 'Wrong'})`;
            treeDiv.style.fontSize = '1.2em';
            this.randomForestViz.appendChild(treeDiv);
        });

        // Add voting result
        const resultDiv = document.createElement('div');
        resultDiv.style.gridColumn = '1 / -1';
        resultDiv.style.textAlign = 'center';
        resultDiv.style.marginTop = '10px';
        resultDiv.style.fontSize = '1.1em';
        resultDiv.innerHTML = `
            <div style="font-size: 1.5em; margin-bottom: 5px;">${forestCorrect ? '🏆✅' : '🏆❌'}</div>
            Forest Vote: <span style="color: ${forestCorrect ? '#4CAF50' : '#F44336'}">${forestPred}</span><br>
            True Label: ${testCase.trueLabel}<br>
            <strong>${forestCorrect ? 'Forest Wins!' : 'Forest Wrong'}</strong>
        `;
        this.randomForestViz.appendChild(resultDiv);

        // Update explanation with test results
        const bothCorrect = singleCorrect && forestCorrect;
        const onlyForestCorrect = !singleCorrect && forestCorrect;
        const onlySingleCorrect = singleCorrect && !forestCorrect;
        const bothWrong = !singleCorrect && !forestCorrect;

        let testExplanation = '';
        if (onlyForestCorrect) {
            testExplanation = `🎯 <span class="highlight">Random Forest saved the day!</span> The single tree was wrong, but the forest got it right through majority voting.`;
        } else if (onlySingleCorrect) {
            testExplanation = `🤔 Single tree got lucky this time, but Random Forest is still more reliable overall.`;
        } else if (bothCorrect) {
            testExplanation = `✅ Both got it right! But Random Forest is more consistent across many predictions.`;
        } else {
            testExplanation = `❌ Both were wrong on this case, but Random Forest fails less often than single trees.`;
        }

        this.explanationText.innerHTML = `
            <div style="font-size: 1.1em; line-height: 1.8;">
                ${testExplanation}<br><br>
                <strong>The Key Insight:</strong> Random Forest combines ${this.randomForest.length} different "opinions" 
                to make a final decision. Even if some trees are wrong, the majority is usually right!
            </div>
        `;
    }
}

// Initialize the demo when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.treeDemo = new TreeVsForestDemo();
});

// Add some visual effects
const style = document.createElement('style');
style.textContent = `
    @keyframes glow {
        0%, 100% { text-shadow: 0 0 10px rgba(255, 215, 0, 0.5); }
        50% { text-shadow: 0 0 20px rgba(255, 215, 0, 0.8); }
    }
    
    .highlight {
        animation: glow 2s infinite;
    }
    
    .metric-value {
        transition: all 0.3s ease;
    }
    
    .mini-tree {
        cursor: pointer;
    }
`;
document.head.appendChild(style);