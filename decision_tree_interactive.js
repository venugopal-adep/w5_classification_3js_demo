// Interactive Decision Tree Demo - Machine Learning Visualization
class DecisionTreeDemo {
    constructor() {
        // Tree parameters
        this.maxDepth = 3;
        this.minSamplesSplit = 2;
        this.criterion = 'gini'; // 'gini' or 'entropy'
        
        // Dataset parameters
        this.datasetType = 1; // 1: Tennis, 2: Wine, 3: Random
        this.sampleSize = 150;
        this.noiseLevel = 0.1;
        
        // Data storage
        this.data = [];
        this.labels = [];
        this.featureNames = [];
        this.classNames = [];
        this.tree = null;
        
        // Animation state
        this.isAnimating = false;
        
        this.initializeEventListeners();
        this.generateData();
        this.showInitialMessage();
    }

    initializeEventListeners() {
        // Tree parameter controls
        document.getElementById('maxDepthSlider').addEventListener('input', (e) => {
            this.maxDepth = parseInt(e.target.value);
            document.getElementById('maxDepthValue').textContent = e.target.value;
        });

        document.getElementById('minSamplesSlider').addEventListener('input', (e) => {
            this.minSamplesSplit = parseInt(e.target.value);
            document.getElementById('minSamplesValue').textContent = e.target.value;
        });

        document.getElementById('criterionSlider').addEventListener('input', (e) => {
            const criterionTypes = ['Gini', 'Entropy'];
            const criterionValues = ['gini', 'entropy'];
            this.criterion = criterionValues[parseInt(e.target.value) - 1];
            document.getElementById('criterionValue').textContent = criterionTypes[parseInt(e.target.value) - 1];
        });

        // Dataset controls
        document.getElementById('datasetSlider').addEventListener('input', (e) => {
            const datasetTypes = ['Tennis', 'Wine', 'Random'];
            this.datasetType = parseInt(e.target.value);
            document.getElementById('datasetValue').textContent = datasetTypes[this.datasetType - 1];
            this.generateData();
        });

        document.getElementById('sampleSizeSlider').addEventListener('input', (e) => {
            this.sampleSize = parseInt(e.target.value);
            document.getElementById('sampleSizeValue').textContent = e.target.value;
        });

        document.getElementById('noiseSlider').addEventListener('input', (e) => {
            this.noiseLevel = parseFloat(e.target.value);
            document.getElementById('noiseValue').textContent = e.target.value.padEnd(4, '0');
        });

        // Action buttons
        document.getElementById('generateDataBtn').addEventListener('click', () => {
            this.generateData();
        });

        document.getElementById('buildTreeBtn').addEventListener('click', () => {
            this.buildDecisionTree();
        });

        document.getElementById('resetTreeBtn').addEventListener('click', () => {
            this.resetTree();
        });

        document.getElementById('animateBtn').addEventListener('click', () => {
            this.animateTreeBuilding();
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.target.tagName.toLowerCase() === 'input') return;
            
            switch(e.key.toLowerCase()) {
                case ' ':
                    e.preventDefault();
                    this.buildDecisionTree();
                    break;
                case 'g':
                    this.generateData();
                    break;
                case 'r':
                    this.resetTree();
                    break;
                case 'a':
                    this.animateTreeBuilding();
                    break;
            }
        });
    }

    generateData() {
        this.updateStatusMessage("🔄 Generating dataset...");
        
        switch(this.datasetType) {
            case 1:
                this.generateTennisData();
                break;
            case 2:
                this.generateWineData();
                break;
            case 3:
                this.generateRandomData();
                break;
        }
        
        this.resetTree();
        this.showDataVisualization();
    }

    generateTennisData() {
        this.featureNames = ['Weather', 'Humidity', 'Wind'];
        this.classNames = ['No', 'Yes'];
        
        // Tennis dataset from the classic decision tree example
        const tennisRawData = [
            ['Sunny', 'High', 'Weak', 'No'],
            ['Sunny', 'High', 'Strong', 'No'],
            ['Cloudy', 'High', 'Weak', 'Yes'],
            ['Rainy', 'High', 'Weak', 'Yes'],
            ['Rainy', 'Normal', 'Weak', 'Yes'],
            ['Rainy', 'Normal', 'Strong', 'No'],
            ['Cloudy', 'Normal', 'Strong', 'Yes'],
            ['Sunny', 'High', 'Weak', 'No'],
            ['Sunny', 'Normal', 'Weak', 'Yes'],
            ['Rainy', 'Normal', 'Weak', 'Yes'],
            ['Sunny', 'Normal', 'Strong', 'Yes'],
            ['Cloudy', 'High', 'Strong', 'Yes'],
            ['Cloudy', 'Normal', 'Weak', 'Yes'],
            ['Rainy', 'High', 'Strong', 'No']
        ];
        
        // Encoding maps for categorical to numerical conversion
        const weatherMap = {'Sunny': 0, 'Cloudy': 1, 'Rainy': 2};
        const humidityMap = {'High': 1, 'Normal': 0};
        const windMap = {'Weak': 0, 'Strong': 1};
        const playMap = {'No': 0, 'Yes': 1};
        
        this.data = [];
        this.labels = [];
        
        // Convert original tennis data to numerical format
        for (let row of tennisRawData) {
            this.data.push([
                weatherMap[row[0]] + (Math.random() - 0.5) * this.noiseLevel * 0.3,
                humidityMap[row[1]] + (Math.random() - 0.5) * this.noiseLevel * 0.3,
                windMap[row[2]] + (Math.random() - 0.5) * this.noiseLevel * 0.3
            ]);
            this.labels.push(playMap[row[3]]);
        }
        
        // Generate additional samples to reach desired sample size
        const additionalSamples = Math.max(0, this.sampleSize - tennisRawData.length);
        for (let i = 0; i < additionalSamples; i++) {
            // Generate based on the decision tree rules from the image
            const weather = Math.floor(Math.random() * 3); // 0=Sunny, 1=Cloudy, 2=Rainy
            const humidity = Math.floor(Math.random() * 2); // 0=Normal, 1=High
            const wind = Math.floor(Math.random() * 2); // 0=Weak, 1=Strong
            
            // Apply the decision rules from the tennis tree
            let playTennis = 0; // Default: No
            
            if (weather === 1) { // Cloudy
                playTennis = 1; // Yes
            } else if (weather === 0) { // Sunny
                if (humidity === 0) { // Normal humidity
                    playTennis = 1; // Yes
                } else { // High humidity
                    playTennis = 0; // No
                }
            } else if (weather === 2) { // Rainy
                if (wind === 0) { // Weak wind
                    playTennis = 1; // Yes
                } else { // Strong wind
                    playTennis = 0; // No
                }
            }
            
            // Add noise to make it more realistic
            if (Math.random() < this.noiseLevel * 0.5) {
                playTennis = 1 - playTennis;
            }
            
            this.data.push([
                weather + (Math.random() - 0.5) * this.noiseLevel * 0.3,
                humidity + (Math.random() - 0.5) * this.noiseLevel * 0.3,
                wind + (Math.random() - 0.5) * this.noiseLevel * 0.3
            ]);
            this.labels.push(playTennis);
        }
        
        this.updateStatusMessage(`✅ Generated Tennis dataset: ${this.data.length} samples, 2 classes (Play Tennis)`);
    }

    generateWineData() {
        this.featureNames = ['Alcohol', 'Acidity', 'Color Intensity'];
        this.classNames = ['Class 1', 'Class 2', 'Class 3'];
        
        this.data = [];
        this.labels = [];
        
        const samplesPerClass = Math.floor(this.sampleSize / 3);
        
        for (let classIdx = 0; classIdx < 3; classIdx++) {
            const count = classIdx === 2 ? this.sampleSize - samplesPerClass * 2 : samplesPerClass;
            
            for (let i = 0; i < count; i++) {
                let alcohol, acidity, colorIntensity;
                
                if (classIdx === 0) {
                    alcohol = 13.0 + Math.random() * 1.5;
                    acidity = 2.5 + Math.random() * 0.8;
                    colorIntensity = 5.0 + Math.random() * 3.0;
                } else if (classIdx === 1) {
                    alcohol = 11.5 + Math.random() * 1.0;
                    acidity = 1.8 + Math.random() * 0.6;
                    colorIntensity = 3.0 + Math.random() * 2.0;
                } else {
                    alcohol = 12.5 + Math.random() * 1.2;
                    acidity = 2.8 + Math.random() * 0.5;
                    colorIntensity = 7.0 + Math.random() * 2.5;
                }
                
                this.data.push([
                    alcohol + (Math.random() - 0.5) * this.noiseLevel * 3,
                    acidity + (Math.random() - 0.5) * this.noiseLevel * 2,
                    colorIntensity + (Math.random() - 0.5) * this.noiseLevel * 3
                ]);
                this.labels.push(classIdx);
            }
        }
        
        this.updateStatusMessage(`✅ Generated Wine dataset: ${this.data.length} samples, 3 classes`);
    }

    generateRandomData() {
        this.featureNames = ['Feature X', 'Feature Y', 'Feature Z'];
        this.classNames = ['Class A', 'Class B'];
        
        this.data = [];
        this.labels = [];
        
        for (let i = 0; i < this.sampleSize; i++) {
            const x = (Math.random() - 0.5) * 10;
            const y = (Math.random() - 0.5) * 10;
            const z = (Math.random() - 0.5) * 10;
            
            // Create a non-linear decision boundary
            let label = 0;
            if (x * x + y * y < 16 && z > -2) {
                label = 1;
            } else if (x > 2 && y > 0 && z < 3) {
                label = 1;
            }
            
            // Add noise
            if (Math.random() < this.noiseLevel) {
                label = 1 - label;
            }
            
            this.data.push([x, y, z]);
            this.labels.push(label);
        }
        
        this.updateStatusMessage(`✅ Generated Random dataset: ${this.data.length} samples, 2 classes`);
    }

    showDataVisualization() {
        // Enhanced 3D scatter plot with better colors for black background
        const classColors = ['#ff4757', '#2ed573', '#3742fa', '#ffa502'];
        const classSymbols = ['circle', 'diamond', 'square', 'cross'];
        
        const traces = [];
        const uniqueClasses = [...new Set(this.labels)];
        
        for (let classIdx of uniqueClasses) {
            const classData = this.data.filter((_, i) => this.labels[i] === classIdx);
            
            traces.push({
                x: classData.map(d => d[0]),
                y: classData.map(d => d[1]),
                z: classData.map(d => d[2]),
                mode: 'markers',
                type: 'scatter3d',
                marker: {
                    size: 10,
                    color: classColors[classIdx % classColors.length],
                    symbol: classSymbols[classIdx % classSymbols.length],
                    opacity: 0.8,
                    line: { 
                        color: '#ffffff', 
                        width: 1 
                    }
                },
                name: `Play Tennis: ${this.classNames[classIdx]}`,
                hovertemplate: `<b style="color: ${classColors[classIdx % classColors.length]}">Play Tennis: ${this.classNames[classIdx]}</b><br>` +
                             `Weather: %{x:.1f} ${this.getWeatherLabel('%{x}')}<br>` +
                             `Humidity: %{y:.1f} ${this.getHumidityLabel('%{y}')}<br>` +
                             `Wind: %{z:.1f} ${this.getWindLabel('%{z}')}<extra></extra>`
            });
        }
        
        const layout = {
            scene: {
                xaxis: { 
                    title: { 
                        text: 'Weather (0=Sunny, 1=Cloudy, 2=Rainy)',
                        font: { color: '#00ff7f', size: 14 }
                    },
                    tickvals: [0, 1, 2],
                    ticktext: ['Sunny', 'Cloudy', 'Rainy'],
                    tickfont: { color: '#cccccc', size: 12 },
                    gridcolor: 'rgba(0, 255, 127, 0.2)',
                    zerolinecolor: 'rgba(0, 255, 127, 0.4)',
                    backgroundcolor: 'rgba(0, 0, 0, 0.8)'
                },
                yaxis: { 
                    title: { 
                        text: 'Humidity (0=Normal, 1=High)',
                        font: { color: '#00ff7f', size: 14 }
                    },
                    tickvals: [0, 1],
                    ticktext: ['Normal', 'High'],
                    tickfont: { color: '#cccccc', size: 12 },
                    gridcolor: 'rgba(0, 255, 127, 0.2)',
                    zerolinecolor: 'rgba(0, 255, 127, 0.4)',
                    backgroundcolor: 'rgba(0, 0, 0, 0.8)'
                },
                zaxis: { 
                    title: { 
                        text: 'Wind (0=Weak, 1=Strong)',
                        font: { color: '#00ff7f', size: 14 }
                    },
                    tickvals: [0, 1],
                    ticktext: ['Weak', 'Strong'],
                    tickfont: { color: '#cccccc', size: 12 },
                    gridcolor: 'rgba(0, 255, 127, 0.2)',
                    zerolinecolor: 'rgba(0, 255, 127, 0.4)',
                    backgroundcolor: 'rgba(0, 0, 0, 0.8)'
                },
                camera: { eye: { x: 1.5, y: 1.5, z: 1.2 } },
                bgcolor: 'rgba(0, 0, 0, 0.9)'
            },
            paper_bgcolor: 'rgba(0, 0, 0, 0)',
            plot_bgcolor: 'rgba(0, 0, 0, 0)',
            margin: { l: 0, r: 0, b: 0, t: 0 },
            showlegend: true,
            legend: { 
                x: 0.02, 
                y: 0.98,
                bgcolor: 'rgba(20, 20, 20, 0.8)',
                bordercolor: 'rgba(0, 255, 127, 0.3)',
                borderwidth: 1,
                font: { color: '#cccccc' }
            }
        };
        
        Plotly.newPlot('decisionTreePlot', traces, layout, {
            displayModeBar: true,
            modeBarButtonsToRemove: ['pan2d', 'select2d', 'lasso2d'],
            displaylogo: false
        });
    }

    getWeatherLabel(val) {
        const numVal = parseFloat(val);
        if (numVal < 0.5) return '(Sunny)';
        if (numVal < 1.5) return '(Cloudy)';
        return '(Rainy)';
    }

    getHumidityLabel(val) {
        return parseFloat(val) < 0.5 ? '(Normal)' : '(High)';
    }

    getWindLabel(val) {
        return parseFloat(val) < 0.5 ? '(Weak)' : '(Strong)';
    }

    showInitialMessage() {
        const layout = {
            xaxis: { visible: false },
            yaxis: { visible: false },
            annotations: [{
                x: 0.5,
                y: 0.5,
                text: `<b style="font-size: 32px; color: #00ff7f; text-shadow: 0 0 20px rgba(0, 255, 127, 0.5);">🌳 Decision Tree Demo</b><br><br>
                       <span style="font-size: 18px; color: #cccccc;">Welcome! Here's how to get started:</span><br><br>
                       <span style="font-size: 16px; color: #ffffff; line-height: 1.6;">
                       1. 📊 <b style="color: #00ff7f;">Generate Data</b> - Choose a dataset type<br>
                       2. ⚙️ <b style="color: #00ff7f;">Adjust Parameters</b> - Set tree depth, split criteria<br>
                       3. 🌱 <b style="color: #00ff7f;">Build Tree</b> - Click "Build Decision Tree"<br>
                       4. 🎬 <b style="color: #00ff7f;">Watch Animation</b> - See how the tree grows step by step
                       </span><br><br>
                       <span style="font-size: 14px; color: #888888;">
                       Keyboard shortcuts: Space = Build Tree, G = Generate Data, A = Animate
                       </span>`,
                showarrow: false,
                font: { color: '#ffffff' },
                xref: 'paper',
                yref: 'paper',
                bgcolor: 'rgba(20, 20, 20, 0.95)',
                bordercolor: 'rgba(0, 255, 127, 0.5)',
                borderwidth: 2
            }],
            paper_bgcolor: 'rgba(0, 0, 0, 0)',
            plot_bgcolor: 'rgba(0, 0, 0, 0)',
            margin: { l: 0, r: 0, b: 0, t: 0 }
        };
        
        Plotly.newPlot('decisionTreePlot', [], layout, {
            displayModeBar: false,
            displaylogo: false
        });
    }

    // Decision Tree Algorithm Implementation
    calculateGini(labels) {
        if (labels.length === 0) return 0;
        
        const classCounts = {};
        for (let label of labels) {
            classCounts[label] = (classCounts[label] || 0) + 1;
        }
        
        let gini = 1.0;
        for (let count of Object.values(classCounts)) {
            const prob = count / labels.length;
            gini -= prob * prob;
        }
        
        return gini;
    }

    calculateEntropy(labels) {
        if (labels.length === 0) return 0;
        
        const classCounts = {};
        for (let label of labels) {
            classCounts[label] = (classCounts[label] || 0) + 1;
        }
        
        let entropy = 0;
        for (let count of Object.values(classCounts)) {
            const prob = count / labels.length;
            if (prob > 0) {
                entropy -= prob * Math.log2(prob);
            }
        }
        
        return entropy;
    }

    findBestSplit(data, labels) {
        let bestFeature = -1;
        let bestThreshold = 0;
        let bestScore = Infinity;
        let bestLeftIndices = [];
        let bestRightIndices = [];
        
        const numFeatures = data[0].length;
        
        for (let feature = 0; feature < numFeatures; feature++) {
            const values = [...new Set(data.map(row => row[feature]))].sort((a, b) => a - b);
            
            for (let i = 0; i < values.length - 1; i++) {
                const threshold = (values[i] + values[i + 1]) / 2;
                
                const leftIndices = [];
                const rightIndices = [];
                
                for (let j = 0; j < data.length; j++) {
                    if (data[j][feature] <= threshold) {
                        leftIndices.push(j);
                    } else {
                        rightIndices.push(j);
                    }
                }
                
                if (leftIndices.length === 0 || rightIndices.length === 0) continue;
                
                const leftLabels = leftIndices.map(idx => labels[idx]);
                const rightLabels = rightIndices.map(idx => labels[idx]);
                
                let score;
                if (this.criterion === 'gini') {
                    score = (leftLabels.length * this.calculateGini(leftLabels) + 
                            rightLabels.length * this.calculateGini(rightLabels)) / labels.length;
                } else {
                    score = (leftLabels.length * this.calculateEntropy(leftLabels) + 
                            rightLabels.length * this.calculateEntropy(rightLabels)) / labels.length;
                }
                
                if (score < bestScore) {
                    bestScore = score;
                    bestFeature = feature;
                    bestThreshold = threshold;
                    bestLeftIndices = leftIndices;
                    bestRightIndices = rightIndices;
                }
            }
        }
        
        return { 
            feature: bestFeature, 
            threshold: bestThreshold, 
            score: bestScore,
            leftIndices: bestLeftIndices,
            rightIndices: bestRightIndices
        };
    }

    buildTreeRecursive(data, labels, depth = 0, nodeId = '1') {
        // Check stopping criteria
        const uniqueLabels = new Set(labels);
        
        if (depth >= this.maxDepth || 
            data.length < this.minSamplesSplit || 
            uniqueLabels.size === 1) {
            
            const classCounts = {};
            for (let label of labels) {
                classCounts[label] = (classCounts[label] || 0) + 1;
            }
            
            const prediction = Object.keys(classCounts).reduce((a, b) => 
                classCounts[a] > classCounts[b] ? a : b);
            
            return {
                id: nodeId,
                isLeaf: true,
                prediction: parseInt(prediction),
                samples: labels.length,
                classCounts: classCounts,
                depth: depth
            };
        }
        
        const split = this.findBestSplit(data, labels);
        
        if (split.feature === -1 || split.leftIndices.length < this.minSamplesSplit || 
            split.rightIndices.length < this.minSamplesSplit) {
            
            const classCounts = {};
            for (let label of labels) {
                classCounts[label] = (classCounts[label] || 0) + 1;
            }
            
            const prediction = Object.keys(classCounts).reduce((a, b) => 
                classCounts[a] > classCounts[b] ? a : b);
            
            return {
                id: nodeId,
                isLeaf: true,
                prediction: parseInt(prediction),
                samples: labels.length,
                classCounts: classCounts,
                depth: depth
            };
        }
        
        const leftData = split.leftIndices.map(idx => data[idx]);
        const leftLabels = split.leftIndices.map(idx => labels[idx]);
        const rightData = split.rightIndices.map(idx => data[idx]);
        const rightLabels = split.rightIndices.map(idx => labels[idx]);
        
        return {
            id: nodeId,
            isLeaf: false,
            feature: split.feature,
            threshold: split.threshold,
            samples: labels.length,
            depth: depth,
            left: this.buildTreeRecursive(leftData, leftLabels, depth + 1, nodeId + 'L'),
            right: this.buildTreeRecursive(rightData, rightLabels, depth + 1, nodeId + 'R')
        };
    }

    buildDecisionTree() {
        if (this.data.length === 0) {
            this.updateStatusMessage("❌ No data available. Please generate a dataset first.");
            return;
        }
        
        this.updateStatusMessage("🌱 Building decision tree...");
        const button = document.getElementById('buildTreeBtn');
        button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Building...';
        button.disabled = true;
        
        setTimeout(() => {
            try {
                this.tree = this.buildTreeRecursive(this.data, this.labels);
                console.log('Tree built successfully:', this.tree);
                
                this.visualizeDecisionTree();
                this.updateMetrics();
                this.updateTreeRules();
                this.updateStatusMessage("✅ Decision tree built successfully! Explore the interactive structure above.");
                
            } catch (error) {
                console.error('Error building tree:', error);
                this.updateStatusMessage(`❌ Error building tree: ${error.message}`);
            } finally {
                button.innerHTML = '<i class="fas fa-tree"></i> Build Decision Tree';
                button.disabled = false;
            }
        }, 500);
    }

    visualizeDecisionTree() {
        if (!this.tree) {
            console.log('No tree to visualize');
            return;
        }
        
        const nodes = this.collectNodes(this.tree);
        const edges = this.collectEdges(this.tree);
        
        console.log(`Visualizing tree with ${nodes.length} nodes`);
        
        // Enhanced node trace with better styling
        const nodeTrace = {
            x: nodes.map(n => n.x),
            y: nodes.map(n => n.y),
            z: nodes.map(n => n.z || 0),
            mode: 'markers+text',
            type: 'scatter3d',
            marker: {
                size: nodes.map(n => Math.max(20, Math.min(40, n.samples / 3 + 15))),
                color: nodes.map(n => {
                    if (n.isLeaf) {
                        return n.prediction === 1 ? '#2ed573' : '#ff4757';
                    } else {
                        return '#00ff7f';
                    }
                }),
                symbol: nodes.map(n => n.isLeaf ? 'diamond' : 'circle'),
                opacity: 0.9,
                line: { 
                    color: '#ffffff', 
                    width: 3 
                }
            },
            text: nodes.map(n => n.text),
            textposition: 'top center',
            textfont: { 
                size: 14, 
                color: '#ffffff',
                family: 'Arial Black, sans-serif'
            },
            hovertemplate: nodes.map(n => `<b style="color: #00ff7f">${n.hoverText}</b><extra></extra>`),
            name: 'Decision Tree',
            showlegend: false
        };
        
        // Enhanced edge trace with glowing effect
        const edgeTrace = {
            x: edges.x,
            y: edges.y,
            z: edges.z,
            mode: 'lines',
            type: 'scatter3d',
            line: { 
                width: 8, 
                color: '#00ff7f',
                opacity: 0.8
            },
            hoverinfo: 'skip',
            showlegend: false
        };

        // Add a second edge trace for glow effect
        const edgeGlowTrace = {
            x: edges.x,
            y: edges.y,
            z: edges.z,
            mode: 'lines',
            type: 'scatter3d',
            line: { 
                width: 15, 
                color: 'rgba(0, 255, 127, 0.3)'
            },
            hoverinfo: 'skip',
            showlegend: false
        };
        
        const layout = {
            scene: {
                xaxis: { 
                    title: { 
                        text: 'Tree Width',
                        font: { color: '#00ff7f', size: 16 }
                    },
                    showgrid: true,
                    gridcolor: 'rgba(0, 255, 127, 0.2)',
                    zerolinecolor: 'rgba(0, 255, 127, 0.4)',
                    tickfont: { color: '#cccccc' },
                    backgroundcolor: 'rgba(0, 0, 0, 0.9)'
                },
                yaxis: { 
                    title: { 
                        text: 'Tree Depth',
                        font: { color: '#00ff7f', size: 16 }
                    },
                    showgrid: true,
                    gridcolor: 'rgba(0, 255, 127, 0.2)',
                    zerolinecolor: 'rgba(0, 255, 127, 0.4)',
                    tickfont: { color: '#cccccc' },
                    backgroundcolor: 'rgba(0, 0, 0, 0.9)'
                },
                zaxis: { 
                    title: '',
                    showgrid: false,
                    showticklabels: false,
                    backgroundcolor: 'rgba(0, 0, 0, 0.9)'
                },
                camera: { eye: { x: 1.2, y: 1.2, z: 1.5 } },
                bgcolor: 'rgba(0, 0, 0, 0.95)'
            },
            title: {
                text: `🌳 Decision Tree Structure (${nodes.length} nodes)`,
                x: 0.5,
                font: { 
                    size: 20, 
                    color: '#00ff7f',
                    family: 'Arial Black, sans-serif'
                }
            },
            paper_bgcolor: 'rgba(0, 0, 0, 0)',
            plot_bgcolor: 'rgba(0, 0, 0, 0)',
            margin: { l: 0, r: 0, b: 0, t: 50 },
            annotations: [{
                x: 0.02,
                y: 0.98,
                text: `🟢 Decision Nodes<br>🔶 Yes Predictions<br>🔴 No Predictions`,
                showarrow: false,
                xref: 'paper',
                yref: 'paper',
                bgcolor: 'rgba(20, 20, 20, 0.9)',
                bordercolor: 'rgba(0, 255, 127, 0.5)',
                borderwidth: 2,
                font: { 
                    size: 12, 
                    color: '#cccccc' 
                }
            }]
        };
        
        Plotly.newPlot('decisionTreePlot', [edgeGlowTrace, edgeTrace, nodeTrace], layout, {
            displayModeBar: true,
            modeBarButtonsToRemove: ['pan2d', 'select2d', 'lasso2d', 'autoScale2d'],
            displaylogo: false
        });
    }

    collectNodes(node, x = 0, y = 0, level = 0) {
        if (!node) return [];
        
        const nodes = [];
        
        // Create display text
        let text, hoverText;
        if (node.isLeaf) {
            const className = this.classNames[node.prediction];
            text = `${className}\n(${node.samples})`;
            hoverText = `<b>Leaf Node</b><br>Class: ${className}<br>Samples: ${node.samples}`;
        } else {
            const featureName = this.featureNames[node.feature];
            text = `${featureName}\n≤ ${node.threshold.toFixed(2)}`;
            hoverText = `<b>Decision Node</b><br>Feature: ${featureName}<br>Threshold: ${node.threshold.toFixed(2)}<br>Samples: ${node.samples}`;
        }
        
        nodes.push({
            x: x,
            y: -level * 2,
            z: 0,
            text: text,
            hoverText: hoverText,
            isLeaf: node.isLeaf,
            prediction: node.prediction,
            samples: node.samples,
            level: level
        });
        
        // Add child nodes
        if (!node.isLeaf && node.left && node.right) {
            const spacing = Math.pow(2, Math.max(0, 4 - level));
            nodes.push(...this.collectNodes(node.left, x - spacing, y, level + 1));
            nodes.push(...this.collectNodes(node.right, x + spacing, y, level + 1));
        }
        
        return nodes;
    }

    collectEdges(node, x = 0, y = 0, level = 0) {
        if (!node || node.isLeaf) {
            return { x: [], y: [], z: [] };
        }
        
        const edges = { x: [], y: [], z: [] };
        const spacing = Math.pow(2, Math.max(0, 4 - level));
        
        if (node.left) {
            const leftX = x - spacing;
            const leftY = -(level + 1) * 2;
            
            edges.x.push(x, leftX, null);
            edges.y.push(-level * 2, leftY, null);
            edges.z.push(0, 0, null);
            
            const leftEdges = this.collectEdges(node.left, leftX, leftY, level + 1);
            edges.x.push(...leftEdges.x);
            edges.y.push(...leftEdges.y);
            edges.z.push(...leftEdges.z);
        }
        
        if (node.right) {
            const rightX = x + spacing;
            const rightY = -(level + 1) * 2;
            
            edges.x.push(x, rightX, null);
            edges.y.push(-level * 2, rightY, null);
            edges.z.push(0, 0, null);
            
            const rightEdges = this.collectEdges(node.right, rightX, rightY, level + 1);
            edges.x.push(...rightEdges.x);
            edges.y.push(...rightEdges.y);
            edges.z.push(...rightEdges.z);
        }
        
        return edges;
    }

    updateMetrics() {
        if (!this.tree) return;
        
        // Calculate accuracy
        let correct = 0;
        for (let i = 0; i < this.data.length; i++) {
            const predicted = this.predictSample(this.data[i], this.tree);
            if (predicted === this.labels[i]) correct++;
        }
        const accuracy = ((correct / this.data.length) * 100).toFixed(1);
        
        document.getElementById('accuracyMetric').textContent = accuracy + '%';
        document.getElementById('treeDepth').textContent = this.calculateTreeDepth(this.tree);
        document.getElementById('leafNodes').textContent = this.countLeafNodes(this.tree);
        
        const rootFeature = this.tree.isLeaf ? 'None' : this.featureNames[this.tree.feature];
        document.getElementById('featureImportance').textContent = rootFeature;
    }

    predictSample(sample, node) {
        if (node.isLeaf) return node.prediction;
        
        if (sample[node.feature] <= node.threshold) {
            return this.predictSample(sample, node.left);
        } else {
            return this.predictSample(sample, node.right);
        }
    }

    calculateTreeDepth(node) {
        if (!node || node.isLeaf) return 0;
        return 1 + Math.max(
            this.calculateTreeDepth(node.left), 
            this.calculateTreeDepth(node.right)
        );
    }

    countLeafNodes(node) {
        if (!node) return 0;
        if (node.isLeaf) return 1;
        return this.countLeafNodes(node.left) + this.countLeafNodes(node.right);
    }

    updateTreeRules() {
        if (!this.tree) return;
        
        const rules = this.extractRules(this.tree);
        const rulesHtml = rules.map((rule, index) => 
            `<strong>${index + 1}.</strong> ${rule}`
        ).join('<br>');
        
        document.getElementById('treeRules').innerHTML = 
            `<strong>🌳 Generated Decision Rules:</strong><br><br>${rulesHtml}`;
    }

    extractRules(node, conditions = []) {
        if (node.isLeaf) {
            const conditionStr = conditions.length > 0 ? conditions.join(' AND ') : 'Default';
            const className = this.classNames[node.prediction];
            return [`If ${conditionStr} → Predict <strong>${className}</strong>`];
        }
        
        const featureName = this.featureNames[node.feature];
        const threshold = node.threshold.toFixed(2);
        
        const leftConditions = [...conditions, `${featureName} ≤ ${threshold}`];
        const rightConditions = [...conditions, `${featureName} > ${threshold}`];
        
        return [
            ...this.extractRules(node.left, leftConditions),
            ...this.extractRules(node.right, rightConditions)
        ];
    }

    resetTree() {
        this.tree = null;
        
        // Reset metrics
        document.getElementById('accuracyMetric').textContent = '--';
        document.getElementById('treeDepth').textContent = '--';
        document.getElementById('leafNodes').textContent = '--';
        document.getElementById('featureImportance').textContent = '--';
        
        // Reset rules
        document.getElementById('treeRules').innerHTML = 
            '<strong>🌳 Decision Rules will appear here after building the tree</strong><br>' +
            'Click "Build Decision Tree" to generate the classification rules.';
        
        // Show data visualization if data exists, otherwise show initial message
        if (this.data.length > 0) {
            this.showDataVisualization();
        } else {
            this.showInitialMessage();
        }
        
        this.updateStatusMessage("🔄 Tree reset. Ready to build a new decision tree!");
    }

    animateTreeBuilding() {
        if (this.data.length === 0) {
            this.updateStatusMessage("❌ No data available. Please generate a dataset first.");
            return;
        }
        
        if (this.isAnimating) return;
        
        this.isAnimating = true;
        const button = document.getElementById('animateBtn');
        button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Animating...';
        button.disabled = true;
        
        this.updateStatusMessage("🎬 Building tree step by step...");
        
        // Build tree with animation
        this.animateTreeRecursive(this.data, this.labels, 0, '1')
            .then(tree => {
                this.tree = tree;
                this.updateMetrics();
                this.updateTreeRules();
                this.updateStatusMessage("✅ Animated tree building complete!");
            })
            .catch(error => {
                console.error('Animation error:', error);
                this.updateStatusMessage("❌ Animation failed: " + error.message);
            })
            .finally(() => {
                this.isAnimating = false;
                button.innerHTML = '<i class="fas fa-play-circle"></i> Animate Tree Building';
                button.disabled = false;
            });
    }

    async animateTreeRecursive(data, labels, depth, nodeId, delay = 800) {
        // Show current state
        await new Promise(resolve => setTimeout(resolve, delay));
        
        // Same logic as buildTreeRecursive but with animation
        const uniqueLabels = new Set(labels);
        
        if (depth >= this.maxDepth || 
            data.length < this.minSamplesSplit || 
            uniqueLabels.size === 1) {
            
            const classCounts = {};
            for (let label of labels) {
                classCounts[label] = (classCounts[label] || 0) + 1;
            }
            
            const prediction = Object.keys(classCounts).reduce((a, b) => 
                classCounts[a] > classCounts[b] ? a : b);
            
            return {
                id: nodeId,
                isLeaf: true,
                prediction: parseInt(prediction),
                samples: labels.length,
                classCounts: classCounts,
                depth: depth
            };
        }
        
        const split = this.findBestSplit(data, labels);
        
        if (split.feature === -1) {
            const classCounts = {};
            for (let label of labels) {
                classCounts[label] = (classCounts[label] || 0) + 1;
            }
            
            const prediction = Object.keys(classCounts).reduce((a, b) => 
                classCounts[a] > classCounts[b] ? a : b);
            
            return {
                id: nodeId,
                isLeaf: true,
                prediction: parseInt(prediction),
                samples: labels.length,
                classCounts: classCounts,
                depth: depth
            };
        }
        
        // Create intermediate tree for visualization
        const partialTree = {
            id: nodeId,
            isLeaf: false,
            feature: split.feature,
            threshold: split.threshold,
            samples: labels.length,
            depth: depth,
            left: null,
            right: null
        };
        
        // Visualize current state
        this.tree = partialTree;
        this.visualizeDecisionTree();
        
        // Recursively build children with animation
        const leftData = split.leftIndices.map(idx => data[idx]);
        const leftLabels = split.leftIndices.map(idx => labels[idx]);
        const rightData = split.rightIndices.map(idx => data[idx]);
        const rightLabels = split.rightIndices.map(idx => labels[idx]);
        
        partialTree.left = await this.animateTreeRecursive(
            leftData, leftLabels, depth + 1, nodeId + 'L', delay * 0.8
        );
        partialTree.right = await this.animateTreeRecursive(
            rightData, rightLabels, depth + 1, nodeId + 'R', delay * 0.8
        );
        
        // Final visualization of complete subtree
        this.tree = partialTree;
        this.visualizeDecisionTree();
        
        return partialTree;
    }

    updateStatusMessage(message) {
        document.getElementById('statusMessage').textContent = message;
    }
}

// Initialize the demo when the page loads
document.addEventListener('DOMContentLoaded', () => {
    console.log('🌳 Decision Tree Demo initialized');
    new DecisionTreeDemo();
});