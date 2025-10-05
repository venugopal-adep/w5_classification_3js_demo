// Interactive Logistic Regression 3D Demo
// Educational visualization comparing linear and logistic regression

class LogisticRegressionDemo {
    constructor() {
        this.currentModel = 'linear';
        this.currentView = '3D'; // Add view tracking
        this.isAnimating = false;
        this.animationId = null;
        this.data = null;
        
        // Model parameters
        this.params = {
            samples: 100,
            noise: 0.8,
            separation: 1.5
        };
        
        // Initialize the demo
        this.init();
        this.generateInitialData();
        this.setupEventListeners();
    }
    
    init() {
        // Set up initial plot
        this.createInitialPlot();
    }
    
    setupEventListeners() {
        // Model selection buttons
        document.getElementById('linearBtn').addEventListener('click', () => this.switchModel('linear'));
        document.getElementById('logisticBtn').addEventListener('click', () => this.switchModel('logistic'));
        
        // View selection buttons
        document.getElementById('view2DBtn').addEventListener('click', () => this.switchView('2D'));
        document.getElementById('view3DBtn').addEventListener('click', () => this.switchView('3D'));
        
        // Controls toggle
        document.getElementById('toggleControls').addEventListener('click', () => this.toggleControls());
        
        // Control sliders
        document.getElementById('samplesSlider').addEventListener('input', (e) => {
            this.params.samples = parseInt(e.target.value);
            document.getElementById('samplesValue').textContent = e.target.value;
        });
        
        document.getElementById('noiseSlider').addEventListener('input', (e) => {
            this.params.noise = parseFloat(e.target.value);
            document.getElementById('noiseValue').textContent = e.target.value;
        });
        
        document.getElementById('separationSlider').addEventListener('input', (e) => {
            this.params.separation = parseFloat(e.target.value);
            document.getElementById('separationValue').textContent = e.target.value;
        });
        
        // Action buttons
        document.getElementById('generateDataBtn').addEventListener('click', () => this.generateNewData());
        document.getElementById('animateBtn').addEventListener('click', () => this.toggleAnimation());
        document.getElementById('playAnimation').addEventListener('click', () => this.startFittingAnimation());
    }
    
    toggleControls() {
        const controlsOverlay = document.getElementById('controlsOverlay');
        controlsOverlay.classList.toggle('controls-hidden');
    }
    
    generateInitialData() {
        this.generateClassificationData();
        this.updateVisualization();
    }
    
    generateNewData() {
        this.generateClassificationData();
        this.updateVisualization();
        this.updateStatus('New data generated! 📊');
    }
    
    generateClassificationData() {
        const n = this.params.samples;
        const noise = this.params.noise;
        const separation = this.params.separation;
        
        // Generate two classes of data
        const class0 = {
            x: [],
            y: [],
            z: []
        };
        
        const class1 = {
            x: [],
            y: [],
            z: []
        };
        
        // Class 0 data (centered around negative values)
        for (let i = 0; i < Math.floor(n/2); i++) {
            class0.x.push(this.randomNormal(-separation, noise));
            class0.y.push(this.randomNormal(-separation, noise));
            class0.z.push(0); // Binary target
        }
        
        // Class 1 data (centered around positive values)
        for (let i = 0; i < Math.ceil(n/2); i++) {
            class1.x.push(this.randomNormal(separation, noise));
            class1.y.push(this.randomNormal(separation, noise));
            class1.z.push(1); // Binary target
        }
        
        // Combine data
        this.data = {
            x: [...class0.x, ...class1.x],
            y: [...class0.y, ...class1.y],
            z: [...class0.z, ...class1.z],
            class0: class0,
            class1: class1
        };
        
        // Fit models
        this.fitLinearModel();
        this.fitLogisticModel();
    }
    
    randomNormal(mean = 0, std = 1) {
        // Box-Muller transformation
        let u1 = 0, u2 = 0;
        while (u1 === 0) u1 = Math.random();
        while (u2 === 0) u2 = Math.random();
        
        const z0 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
        return z0 * std + mean;
    }
    
    fitLinearModel() {
        // Simple linear regression: z = a + b*x + c*y
        const X = this.data.x;
        const Y = this.data.y;
        const Z = this.data.z;
        const n = X.length;
        
        // Calculate means
        const meanX = X.reduce((a, b) => a + b) / n;
        const meanY = Y.reduce((a, b) => a + b) / n;
        const meanZ = Z.reduce((a, b) => a + b) / n;
        
        // Calculate coefficients using normal equations (simplified)
        let sumXZ = 0, sumYZ = 0, sumXX = 0, sumYY = 0, sumXY = 0;
        
        for (let i = 0; i < n; i++) {
            const dx = X[i] - meanX;
            const dy = Y[i] - meanY;
            const dz = Z[i] - meanZ;
            
            sumXZ += dx * dz;
            sumYZ += dy * dz;
            sumXX += dx * dx;
            sumYY += dy * dy;
            sumXY += dx * dy;
        }
        
        // Solve 2x2 system for coefficients
        const det = sumXX * sumYY - sumXY * sumXY;
        const b = det !== 0 ? (sumXZ * sumYY - sumYZ * sumXY) / det : 0;
        const c = det !== 0 ? (sumYZ * sumXX - sumXZ * sumXY) / det : 0;
        const a = meanZ - b * meanX - c * meanY;
        
        this.linearModel = { a, b, c };
        
        // Calculate predictions and MSE
        let mse = 0;
        this.linearPredictions = [];
        for (let i = 0; i < n; i++) {
            const pred = a + b * X[i] + c * Y[i];
            this.linearPredictions.push(pred);
            mse += Math.pow(Z[i] - pred, 2);
        }
        
        this.linearMSE = mse / n;
    }
    
    fitLogisticModel() {
        // Simplified logistic regression using gradient descent
        const X = this.data.x;
        const Y = this.data.y;
        const Z = this.data.z;
        const n = X.length;
        
        // Initialize parameters
        let a = 0, b = 0, c = 0;
        const learningRate = 0.01;
        const iterations = 1000;
        
        // Gradient descent
        for (let iter = 0; iter < iterations; iter++) {
            let gradA = 0, gradB = 0, gradC = 0;
            
            for (let i = 0; i < n; i++) {
                const z = a + b * X[i] + c * Y[i];
                const sigmoid = 1 / (1 + Math.exp(-z));
                const error = sigmoid - Z[i];
                
                gradA += error;
                gradB += error * X[i];
                gradC += error * Y[i];
            }
            
            a -= learningRate * gradA / n;
            b -= learningRate * gradB / n;
            c -= learningRate * gradC / n;
        }
        
        this.logisticModel = { a, b, c };
        
        // Calculate predictions and metrics
        this.calculateLogisticMetrics();
    }
    
    calculateLogisticMetrics() {
        const X = this.data.x;
        const Y = this.data.y;
        const Z = this.data.z;
        const n = X.length;
        const { a, b, c } = this.logisticModel;
        
        this.logisticPredictions = [];
        this.logisticProbabilities = [];
        let correct = 0;
        let truePositives = 0, falsePositives = 0, trueNegatives = 0, falseNegatives = 0;
        
        for (let i = 0; i < n; i++) {
            const z = a + b * X[i] + c * Y[i];
            const prob = 1 / (1 + Math.exp(-z));
            const pred = prob > 0.5 ? 1 : 0;
            
            this.logisticPredictions.push(pred);
            this.logisticProbabilities.push(prob);
            
            if (pred === Z[i]) correct++;
            
            if (Z[i] === 1 && pred === 1) truePositives++;
            if (Z[i] === 0 && pred === 1) falsePositives++;
            if (Z[i] === 0 && pred === 0) trueNegatives++;
            if (Z[i] === 1 && pred === 0) falseNegatives++;
        }
        
        this.logisticAccuracy = correct / n;
        this.logisticPrecision = truePositives / (truePositives + falsePositives) || 0;
        this.logisticRecall = truePositives / (truePositives + falseNegatives) || 0;
    }
    
    sigmoid(x) {
        return 1 / (1 + Math.exp(-x));
    }
    
    createInitialPlot() {
        const layout = {
            title: {
                text: '',
                font: { size: 16, color: '#ffffff' }
            },
            scene: {
                xaxis: { 
                    title: 'X Feature', 
                    gridcolor: '#444',
                    color: '#ffffff',
                    backgroundcolor: '#000000'
                },
                yaxis: { 
                    title: 'Y Feature', 
                    gridcolor: '#444',
                    color: '#ffffff',
                    backgroundcolor: '#000000'
                },
                zaxis: { 
                    title: 'Probability / Target', 
                    gridcolor: '#444', 
                    range: [-0.5, 1.5],
                    color: '#ffffff',
                    backgroundcolor: '#000000'
                },
                bgcolor: '#000000',
                camera: {
                    eye: { x: 1.2, y: 1.2, z: 0.8 }
                }
            },
            margin: { l: 0, r: 0, t: 0, b: 0 },
            paper_bgcolor: '#000000',
            plot_bgcolor: '#000000',
            font: {
                color: '#ffffff'
            }
        };
        
        Plotly.newPlot('logisticPlot', [], layout, {
            displayModeBar: false,
            responsive: true
        });
    }
    
    updateVisualization() {
        if (!this.data) return;
        
        if (this.currentView === '2D') {
            this.create2DVisualization();
        } else {
            this.create3DVisualization();
        }
        
        this.updateMetrics();
        this.updateExplanations();
    }
    
    create2DVisualization() {
        const traces = [];
        
        if (this.currentModel === 'linear') {
            // 2D scatter plot for linear model
            traces.push({
                x: this.data.class0.x,
                y: this.data.class0.y,
                mode: 'markers',
                type: 'scatter',
                marker: {
                    size: 8,
                    color: '#ff6b6b',
                    symbol: 'circle',
                    line: { color: '#ffffff', width: 1 }
                },
                name: 'Class 0',
                showlegend: true
            });
            
            traces.push({
                x: this.data.class1.x,
                y: this.data.class1.y,
                mode: 'markers',
                type: 'scatter',
                marker: {
                    size: 8,
                    color: '#4ecdc4',
                    symbol: 'circle',
                    line: { color: '#ffffff', width: 1 }
                },
                name: 'Class 1',
                showlegend: true
            });
            
            // Add linear decision boundary
            const linearBoundary = this.getLinearDecisionBoundary();
            if (linearBoundary) {
                traces.push({
                    x: linearBoundary.x,
                    y: linearBoundary.y,
                    mode: 'lines',
                    type: 'scatter',
                    line: {
                        color: '#ff6b6b',
                        width: 3,
                        dash: 'dash'
                    },
                    name: 'Linear Boundary',
                    showlegend: true
                });
            }
        }
        
        if (this.currentModel === 'logistic') {
            traces.push({
                x: this.data.class0.x,
                y: this.data.class0.y,
                mode: 'markers',
                type: 'scatter',
                marker: {
                    size: 8,
                    color: '#ff6b6b',
                    symbol: 'circle',
                    line: { color: '#ffffff', width: 1 }
                },
                name: 'Class 0',
                showlegend: true
            });
            
            traces.push({
                x: this.data.class1.x,
                y: this.data.class1.y,
                mode: 'markers',
                type: 'scatter',
                marker: {
                    size: 8,
                    color: '#4ecdc4',
                    symbol: 'circle',
                    line: { color: '#ffffff', width: 1 }
                },
                name: 'Class 1',
                showlegend: true
            });
            
            // Add logistic decision boundary
            const logisticBoundary = this.getLogisticDecisionBoundary();
            if (logisticBoundary) {
                traces.push({
                    x: logisticBoundary.x,
                    y: logisticBoundary.y,
                    mode: 'lines',
                    type: 'scatter',
                    line: {
                        color: '#a29bfe',
                        width: 3
                    },
                    name: 'Logistic Boundary',
                    showlegend: true
                });
            }
        }
        
        const layout = {
            title: {
                text: '',
                font: { size: 16, color: '#ffffff' }
            },
            xaxis: {
                title: 'X Feature',
                gridcolor: '#444',
                color: '#ffffff',
                zerolinecolor: '#666'
            },
            yaxis: {
                title: 'Y Feature',
                gridcolor: '#444',
                color: '#ffffff',
                zerolinecolor: '#666'
            },
            margin: { l: 50, r: 20, t: 20, b: 50 },
            paper_bgcolor: '#000000',
            plot_bgcolor: '#000000',
            font: {
                color: '#ffffff'
            },
            legend: {
                bgcolor: 'rgba(0,0,0,0.8)',
                bordercolor: '#444',
                borderwidth: 1
            }
        };
        
        Plotly.react('logisticPlot', traces, layout, {
            displayModeBar: false,
            responsive: true
        });
    }
    
    create3DVisualization() {
        const traces = [];
        
        if (this.currentModel === 'linear') {
            // Add data points
            traces.push({
                x: this.data.class0.x,
                y: this.data.class0.y,
                z: this.data.class0.z,
                mode: 'markers',
                type: 'scatter3d',
                marker: {
                    size: 6,
                    color: '#ff6b6b',
                    symbol: 'circle'
                },
                name: 'Class 0',
                showlegend: true
            });
            
            traces.push({
                x: this.data.class1.x,
                y: this.data.class1.y,
                z: this.data.class1.z,
                mode: 'markers',
                type: 'scatter3d',
                marker: {
                    size: 6,
                    color: '#4ecdc4',
                    symbol: 'circle'
                },
                name: 'Class 1',
                showlegend: true
            });
            
            // Add linear regression surface
            const surface = this.createLinearSurface();
            traces.push({
                x: surface.x,
                y: surface.y,
                z: surface.z,
                type: 'surface',
                colorscale: [
                    [0, 'rgba(255, 107, 107, 0.7)'],
                    [1, 'rgba(78, 205, 196, 0.7)']
                ],
                name: 'Linear Fit',
                showscale: false,
                opacity: 0.8
            });
        }
        
        if (this.currentModel === 'logistic') {
            // Add data points for logistic
            traces.push({
                x: this.data.class0.x,
                y: this.data.class0.y,
                z: this.data.class0.z,
                mode: 'markers',
                type: 'scatter3d',
                marker: {
                    size: 6,
                    color: '#ff6b6b',
                    symbol: 'circle'
                },
                name: 'Class 0',
                showlegend: true
            });
            
            traces.push({
                x: this.data.class1.x,
                y: this.data.class1.y,
                z: this.data.class1.z,
                mode: 'markers',
                type: 'scatter3d',
                marker: {
                    size: 6,
                    color: '#4ecdc4',
                    symbol: 'circle'
                },
                name: 'Class 1',
                showlegend: true
            });
            
            // Add logistic regression surface
            const logisticSurface = this.createLogisticSurface();
            traces.push({
                x: logisticSurface.x,
                y: logisticSurface.y,
                z: logisticSurface.z,
                type: 'surface',
                colorscale: [
                    [0, 'rgba(162, 155, 254, 0.7)'],
                    [1, 'rgba(108, 92, 231, 0.7)']
                ],
                name: 'Logistic Fit',
                showscale: false,
                opacity: 0.8
            });
        }
        
        const layout = {
            title: {
                text: '',
                font: { size: 16, color: '#ffffff' }
            },
            scene: {
                xaxis: { 
                    title: 'X Feature', 
                    gridcolor: '#444',
                    color: '#ffffff',
                    backgroundcolor: '#000000'
                },
                yaxis: { 
                    title: 'Y Feature', 
                    gridcolor: '#444',
                    color: '#ffffff',
                    backgroundcolor: '#000000'
                },
                zaxis: { 
                    title: 'Probability / Target', 
                    gridcolor: '#444', 
                    range: [-0.5, 1.5],
                    color: '#ffffff',
                    backgroundcolor: '#000000'
                },
                bgcolor: '#000000',
                camera: {
                    eye: { x: 1.2, y: 1.2, z: 0.8 }
                }
            },
            margin: { l: 0, r: 0, t: 0, b: 0 },
            paper_bgcolor: '#000000',
            plot_bgcolor: '#000000',
            font: {
                color: '#ffffff'
            }
        };
        
        Plotly.react('logisticPlot', traces, layout, {
            displayModeBar: false,
            responsive: true
        });
    }
    
    getLinearDecisionBoundary() {
        const { a, b, c } = this.linearModel;
        if (Math.abs(c) < 0.001) return null; // Avoid division by zero
        
        const xRange = [-4, 4];
        const x = [];
        const y = [];
        
        // Decision boundary: a + b*x + c*y = 0.5
        // Solve for y: y = (0.5 - a - b*x) / c
        for (let xi = xRange[0]; xi <= xRange[1]; xi += 0.1) {
            const yi = (0.5 - a - b * xi) / c;
            if (yi >= -4 && yi <= 4) {
                x.push(xi);
                y.push(yi);
            }
        }
        
        return x.length > 0 ? { x, y } : null;
    }
    
    getLogisticDecisionBoundary() {
        const { a, b, c } = this.logisticModel;
        if (Math.abs(c) < 0.001) return null; // Avoid division by zero
        
        const xRange = [-4, 4];
        const x = [];
        const y = [];
        
        // Decision boundary: a + b*x + c*y = 0 (sigmoid = 0.5)
        // Solve for y: y = (-a - b*x) / c
        for (let xi = xRange[0]; xi <= xRange[1]; xi += 0.1) {
            const yi = (-a - b * xi) / c;
            if (yi >= -4 && yi <= 4) {
                x.push(xi);
                y.push(yi);
            }
        }
        
        return x.length > 0 ? { x, y } : null;
    }
    
    createLinearSurface() {
        const { a, b, c } = this.linearModel;
        const range = 4;
        const step = 0.3;
        
        const x = [];
        const y = [];
        const z = [];
        
        for (let i = -range; i <= range; i += step) {
            x.push(i);
            y.push(i);
        }
        
        for (let i = 0; i < y.length; i++) {
            const row = [];
            for (let j = 0; j < x.length; j++) {
                row.push(Math.max(-0.5, Math.min(1.5, a + b * x[j] + c * y[i])));
            }
            z.push(row);
        }
        
        return { x, y, z };
    }
    
    createLogisticSurface() {
        const { a, b, c } = this.logisticModel;
        const range = 4;
        const step = 0.3;
        
        const x = [];
        const y = [];
        const z = [];
        
        for (let i = -range; i <= range; i += step) {
            x.push(i);
            y.push(i);
        }
        
        for (let i = 0; i < y.length; i++) {
            const row = [];
            for (let j = 0; j < x.length; j++) {
                const linearCombination = a + b * x[j] + c * y[i];
                row.push(this.sigmoid(linearCombination));
            }
            z.push(row);
        }
        
        return { x, y, z };
    }
    
    switchModel(model) {
        // Update button states
        document.querySelectorAll('.model-button').forEach(btn => btn.classList.remove('active'));
        document.getElementById(model + 'Btn').classList.add('active');
        
        this.currentModel = model;
        this.updateVisualization();
        this.updatePlotTitle();
    }
    
    switchView(view) {
        // Update button states
        document.querySelectorAll('.view-button').forEach(btn => btn.classList.remove('active'));
        document.getElementById('view' + view + 'Btn').classList.add('active');
        
        this.currentView = view;
        this.updateVisualization();
        this.updatePlotTitle();
    }
    
    updatePlotTitle() {
        const modelTitles = {
            'linear': 'Linear Regression - Straight Line Fit',
            'logistic': 'Logistic Regression - S-Curve (Sigmoid) Fit'
        };
        
        const viewIcon = this.currentView === '2D' ? '📊' : '🎲';
        const title = `${viewIcon} ${modelTitles[this.currentModel]} (${this.currentView} View)`;
        
        document.getElementById('plotTitle').textContent = title;
    }
    
    updateMetrics() {
        document.getElementById('logisticAccuracy').textContent = 
            this.logisticAccuracy ? (this.logisticAccuracy * 100).toFixed(1) + '%' : '-';
        document.getElementById('linearMSE').textContent = 
            this.linearMSE ? this.linearMSE.toFixed(3) : '-';
        document.getElementById('logisticPrecision').textContent = 
            this.logisticPrecision ? (this.logisticPrecision * 100).toFixed(1) + '%' : '-';
        document.getElementById('logisticRecall').textContent = 
            this.logisticRecall ? (this.logisticRecall * 100).toFixed(1) + '%' : '-';
    }
    
    updateExplanations() {
        const explanations = {
            'linear': 'Linear regression tries to fit a straight plane through the data, but notice how it can predict values outside the [0,1] range - impossible for probabilities!',
            'logistic': 'Logistic regression uses the sigmoid function to create an S-shaped curve that naturally constrains all predictions between 0 and 1. Perfect for probability estimation!'
        };
        
        // Update model status in the content below
        const status = {
            'linear': 'Viewing Linear Regression - Notice how predictions can exceed [0,1] range 📈',
            'logistic': 'Viewing Logistic Regression - All predictions stay within [0,1] probability bounds 🎯'
        };
        
        document.getElementById('modelStatus').innerHTML = `
            <strong>Current View:</strong> ${status[this.currentModel]}<br><br>
            <strong>Insight:</strong> ${explanations[this.currentModel]}
        `;
    }
    
    updateStatus(message) {
        document.getElementById('animationStatus').textContent = message;
        setTimeout(() => {
            document.getElementById('animationStatus').textContent = 'Ready to explore!';
        }, 3000);
    }
    
    startFittingAnimation() {
        if (this.isAnimating) return;
        
        this.isAnimating = true;
        document.getElementById('playAnimation').innerHTML = '⏸';
        this.updateStatus('Animating model fitting process... 🎬');
        
        // Animate through different noise levels
        const originalNoise = this.params.noise;
        const noiseValues = [0.2, 0.5, 0.8, 1.2, 1.8];
        let step = 0;
        
        const animateStep = () => {
            if (step < noiseValues.length && this.isAnimating) {
                this.params.noise = noiseValues[step];
                document.getElementById('noiseSlider').value = noiseValues[step];
                document.getElementById('noiseValue').textContent = noiseValues[step];
                
                this.generateClassificationData();
                this.updateVisualization();
                
                step++;
                this.animationId = setTimeout(animateStep, 1500);
            } else {
                this.isAnimating = false;
                document.getElementById('playAnimation').innerHTML = '▶';
                this.params.noise = originalNoise;
                document.getElementById('noiseSlider').value = originalNoise;
                document.getElementById('noiseValue').textContent = originalNoise;
                this.updateStatus('Animation complete! 🎉');
            }
        };
        
        animateStep();
    }
    
    toggleAnimation() {
        if (this.isAnimating) {
            this.isAnimating = false;
            clearTimeout(this.animationId);
            document.getElementById('playAnimation').innerHTML = '▶';
            this.updateStatus('Animation stopped 🛑');
        } else {
            this.startFittingAnimation();
        }
    }
}

// Initialize the demo when the page loads
document.addEventListener('DOMContentLoaded', () => {
    window.logisticDemo = new LogisticRegressionDemo();
    
    // Add some educational tooltips
    const tooltips = {
        'samplesSlider': 'More samples = better model fit, but slower computation',
        'noiseSlider': 'Higher noise = more overlap between classes, harder to separate',
        'separationSlider': 'Higher separation = classes are farther apart, easier to classify'
    };
    
    Object.entries(tooltips).forEach(([id, text]) => {
        const element = document.getElementById(id);
        if (element) {
            element.title = text;
        }
    });
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'l' || e.key === 'L') {
            document.getElementById('linearBtn').click();
        } else if (e.key === 'g' || e.key === 'G') {
            document.getElementById('logisticBtn').click();
        } else if (e.key === ' ') {
            e.preventDefault();
            document.getElementById('playAnimation').click();
        } else if (e.key === 'n' || e.key === 'N') {
            document.getElementById('generateDataBtn').click();
        }
    });
    
    // Add initial welcome message
    setTimeout(() => {
        window.logisticDemo.updateStatus('Welcome! Try different models and controls 👋');
    }, 1000);
});