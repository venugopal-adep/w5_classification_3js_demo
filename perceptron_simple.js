// Understanding Perceptron - Simple Interactive Demo
// Real-world scenarios with decision boundary visualization

class PerceptronDemo {
    constructor() {
        this.scenarios = {
            bouncer: {
                name: '🚪 Nightclub Bouncer',
                input1: { label: 'Age Score', unit: '/10', min: 0, max: 10, default: 7 },
                input2: { label: 'VIP Status', unit: '/10', min: 0, max: 10, default: 5 },
                input3: { label: 'Dress Code', unit: '/10', min: 0, max: 10, default: 6 },
                weight1: { label: 'Age Weight', default: 3 },
                weight2: { label: 'VIP Weight', default: 2 },
                weight3: { label: 'Dress Weight', default: 1 },
                threshold: 25,
                description: 'Deciding who gets into the nightclub',
                yesLabel: 'LET IN ✅',
                noLabel: 'DENIED ❌'
            },
            spam: {
                name: '📧 Spam Email Filter',
                input1: { label: '"FREE" Count', unit: 'words', min: 0, max: 10, default: 5 },
                input2: { label: 'Exclamation!!!', unit: 'marks', min: 0, max: 10, default: 6 },
                input3: { label: 'Sender Trust', unit: '/10', min: 0, max: 10, default: 3 },
                weight1: { label: '"FREE" Weight', default: 2.5 },
                weight2: { label: '!!! Weight', default: 1.5 },
                weight3: { label: 'Trust Weight', default: -3 },
                threshold: 10,
                description: 'Detecting spam emails',
                yesLabel: 'SPAM 🚫',
                noLabel: 'SAFE ✅'
            },
            loan: {
                name: '💰 Loan Approval System',
                input1: { label: 'Credit Score', unit: '/10', min: 0, max: 10, default: 7 },
                input2: { label: 'Income Level', unit: '/10', min: 0, max: 10, default: 6 },
                input3: { label: 'Debt Ratio', unit: '/10', min: 0, max: 10, default: 4 },
                weight1: { label: 'Credit Weight', default: 3 },
                weight2: { label: 'Income Weight', default: 2.5 },
                weight3: { label: 'Debt Weight', default: -2 },
                threshold: 20,
                description: 'Approving or denying loan applications',
                yesLabel: 'APPROVED 💰',
                noLabel: 'DENIED ❌'
            },
            fruit: {
                name: '🍎 Fruit Classifier (Apple vs Orange)',
                input1: { label: 'Redness', unit: '/10', min: 0, max: 10, default: 8 },
                input2: { label: 'Roundness', unit: '/10', min: 0, max: 10, default: 6 },
                input3: { label: 'Size', unit: '/10', min: 0, max: 10, default: 5 },
                weight1: { label: 'Red Weight', default: 3 },
                weight2: { label: 'Round Weight', default: 1 },
                weight3: { label: 'Size Weight', default: 0.5 },
                threshold: 15,
                description: 'Classifying if fruit is an Apple or Orange',
                yesLabel: 'APPLE 🍎',
                noLabel: 'ORANGE 🍊'
            }
        };

        this.currentScenario = 'bouncer';
        this.inputs = [5, 5, 5];
        this.weights = [1, 1, 1];
        this.threshold = 10;
        
        this.initializeEventListeners();
        this.loadScenario('bouncer');
    }

    initializeEventListeners() {
        // Scenario buttons
        document.querySelectorAll('.demo-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const scenario = btn.dataset.scenario;
                
                // Update active state
                document.querySelectorAll('.demo-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                // Load scenario
                this.loadScenario(scenario);
            });
        });

        // Input sliders
        for (let i = 1; i <= 3; i++) {
            document.getElementById(`input${i}Slider`).addEventListener('input', (e) => {
                this.inputs[i-1] = parseFloat(e.target.value);
                this.updateCalculation();
            });
        }

        // Weight sliders
        for (let i = 1; i <= 3; i++) {
            document.getElementById(`weight${i}Slider`).addEventListener('input', (e) => {
                this.weights[i-1] = parseFloat(e.target.value);
                this.updateCalculation();
            });
        }

        // Threshold slider
        document.getElementById('thresholdSlider').addEventListener('input', (e) => {
            this.threshold = parseFloat(e.target.value);
            this.updateCalculation();
        });
    }

    loadScenario(scenarioKey) {
        this.currentScenario = scenarioKey;
        const scenario = this.scenarios[scenarioKey];

        // Update input sliders and labels
        for (let i = 1; i <= 3; i++) {
            const input = scenario[`input${i}`];
            const slider = document.getElementById(`input${i}Slider`);
            
            slider.min = input.min;
            slider.max = input.max;
            slider.value = input.default;
            this.inputs[i-1] = input.default;
            
            document.getElementById(`input${i}Label`).textContent = input.label + ':';
        }

        // Update weight sliders and labels
        for (let i = 1; i <= 3; i++) {
            const weight = scenario[`weight${i}`];
            const slider = document.getElementById(`weight${i}Slider`);
            
            slider.value = weight.default;
            this.weights[i-1] = weight.default;
            
            document.getElementById(`weight${i}Label`).textContent = weight.label + ':';
        }

        // Update threshold
        document.getElementById('thresholdSlider').value = scenario.threshold;
        this.threshold = scenario.threshold;

        // Update calculation and chart
        this.updateCalculation();
        this.updateChart();

        // Show scenario message
        this.showMessage(
            `<strong>${scenario.name}</strong><br><br>` +
            `${scenario.description}<br><br>` +
            `<em>Adjust inputs and weights to see how the perceptron decides!</em>`,
            'info',
            4000
        );
    }

    calculateOutput() {
        // Weighted sum: w1*x1 + w2*x2 + w3*x3
        const weightedSum = this.inputs.reduce((sum, input, i) => 
            sum + (input * this.weights[i]), 0
        );

        // Apply step function
        const output = weightedSum >= this.threshold ? 1 : 0;

        return { weightedSum, output };
    }

    updateCalculation() {
        const scenario = this.scenarios[this.currentScenario];
        const { weightedSum, output } = this.calculateOutput();

        // Update input value displays
        for (let i = 1; i <= 3; i++) {
            const input = scenario[`input${i}`];
            document.getElementById(`input${i}Value`).textContent = 
                this.inputs[i-1].toFixed(1) + ' ' + input.unit;
        }

        // Update weight value displays
        for (let i = 1; i <= 3; i++) {
            document.getElementById(`weight${i}Value`).textContent = this.weights[i-1].toFixed(1);
        }

        // Update threshold display
        document.getElementById('thresholdValue').textContent = this.threshold.toFixed(1);
        document.getElementById('thresholdDisplay').textContent = this.threshold.toFixed(1);

        // Update calculation results
        document.getElementById('weightedSum').textContent = weightedSum.toFixed(2);
        document.getElementById('output').textContent = output;
        
        const decision = output === 1 ? scenario.yesLabel : scenario.noLabel;
        document.getElementById('decision').textContent = decision;

        // Update interpretation
        this.updateInterpretation(weightedSum, output);

        // Update chart
        this.updateChart();
    }

    updateInterpretation(weightedSum, output) {
        const scenario = this.scenarios[this.currentScenario];
        const margin = Math.abs(weightedSum - this.threshold);
        const marginPercent = ((margin / this.threshold) * 100).toFixed(1);

        let interpretation = '';

        // Build detailed calculation
        const calculation = `
            <strong>📐 Detailed Calculation:</strong><br>
            (${this.inputs[0].toFixed(1)} × ${this.weights[0].toFixed(1)}) + 
            (${this.inputs[1].toFixed(1)} × ${this.weights[1].toFixed(1)}) + 
            (${this.inputs[2].toFixed(1)} × ${this.weights[2].toFixed(1)}) = 
            <strong style="color: #60A5FA;">${weightedSum.toFixed(2)}</strong>
            <br><br>
        `;

        if (output === 1) {
            if (margin > this.threshold * 0.5) {
                interpretation = `${calculation}<strong style="color: #10B981;">🟢 STRONG YES!</strong><br>`;
                interpretation += `Weighted sum (${weightedSum.toFixed(2)}) is <strong>way above</strong> threshold (${this.threshold})!<br>`;
                interpretation += `Margin: <strong>+${margin.toFixed(2)}</strong> (${marginPercent}% above threshold)<br>`;
                interpretation += `<strong>Confident decision: ${scenario.yesLabel}</strong>`;
            } else if (margin > this.threshold * 0.2) {
                interpretation = `${calculation}<strong style="color: #22C55E;">🟢 YES</strong><br>`;
                interpretation += `Weighted sum (${weightedSum.toFixed(2)}) is <strong>above</strong> threshold (${this.threshold})<br>`;
                interpretation += `Margin: <strong>+${margin.toFixed(2)}</strong> (${marginPercent}% above threshold)<br>`;
                interpretation += `<strong>Decision: ${scenario.yesLabel}</strong>`;
            } else {
                interpretation = `${calculation}<strong style="color: #84CC16;">🟡 BARELY YES</strong><br>`;
                interpretation += `Weighted sum (${weightedSum.toFixed(2)}) is <strong>just barely above</strong> threshold (${this.threshold})<br>`;
                interpretation += `Margin: <strong>+${margin.toFixed(2)}</strong> (only ${marginPercent}% above)<br>`;
                interpretation += `<strong>Close call! Decision: ${scenario.yesLabel}</strong>`;
            }
        } else {
            if (margin > this.threshold * 0.5) {
                interpretation = `${calculation}<strong style="color: #EF4444;">🔴 STRONG NO!</strong><br>`;
                interpretation += `Weighted sum (${weightedSum.toFixed(2)}) is <strong>way below</strong> threshold (${this.threshold})!<br>`;
                interpretation += `Margin: <strong>-${margin.toFixed(2)}</strong> (${marginPercent}% below threshold)<br>`;
                interpretation += `<strong>Confident decision: ${scenario.noLabel}</strong>`;
            } else if (margin > this.threshold * 0.2) {
                interpretation = `${calculation}<strong style="color: #F87171;">🔴 NO</strong><br>`;
                interpretation += `Weighted sum (${weightedSum.toFixed(2)}) is <strong>below</strong> threshold (${this.threshold})<br>`;
                interpretation += `Margin: <strong>-${margin.toFixed(2)}</strong> (${marginPercent}% below threshold)<br>`;
                interpretation += `<strong>Decision: ${scenario.noLabel}</strong>`;
            } else {
                interpretation = `${calculation}<strong style="color: #FB923C;">🟠 BARELY NO</strong><br>`;
                interpretation += `Weighted sum (${weightedSum.toFixed(2)}) is <strong>just barely below</strong> threshold (${this.threshold})<br>`;
                interpretation += `Margin: <strong>-${margin.toFixed(2)}</strong> (only ${marginPercent}% below)<br>`;
                interpretation += `<strong>Close call! Decision: ${scenario.noLabel}</strong>`;
            }
        }

        document.getElementById('interpretation').innerHTML = interpretation;
    }

    updateChart() {
        const scenario = this.scenarios[this.currentScenario];
        
        // Generate data points for 2D visualization (using first two inputs)
        const resolution = 30;
        const input1Range = [];
        const input2Range = [];
        const decisions = [];

        for (let i = 0; i <= resolution; i++) {
            const x1 = (i / resolution) * 10;
            for (let j = 0; j <= resolution; j++) {
                const x2 = (j / resolution) * 10;
                
                // Calculate weighted sum with current weights and fixed third input
                const sum = (x1 * this.weights[0]) + 
                           (x2 * this.weights[1]) + 
                           (this.inputs[2] * this.weights[2]);
                
                input1Range.push(x1);
                input2Range.push(x2);
                decisions.push(sum >= this.threshold ? 1 : 0);
            }
        }

        // Create decision boundary heatmap
        const heatmapTrace = {
            x: input1Range,
            y: input2Range,
            z: decisions,
            type: 'scatter',
            mode: 'markers',
            marker: {
                size: 8,
                color: decisions,
                colorscale: [
                    [0, 'rgba(239, 68, 68, 0.3)'],
                    [1, 'rgba(16, 185, 129, 0.3)']
                ],
                showscale: false
            },
            name: 'Decision Region',
            hovertemplate: `${scenario.input1.label}: %{x:.1f}<br>` +
                          `${scenario.input2.label}: %{y:.1f}<br>` +
                          '<extra></extra>'
        };

        // Add current point
        const currentPoint = {
            x: [this.inputs[0]],
            y: [this.inputs[1]],
            type: 'scatter',
            mode: 'markers',
            name: 'Current Input',
            marker: {
                size: 20,
                color: '#FFD700',
                line: {
                    color: 'white',
                    width: 3
                },
                symbol: 'star'
            },
            hovertemplate: `Current Position<br>` +
                          `${scenario.input1.label}: ${this.inputs[0].toFixed(1)}<br>` +
                          `${scenario.input2.label}: ${this.inputs[1].toFixed(1)}<br>` +
                          '<extra></extra>'
        };

        // Calculate and plot decision boundary line
        // For 2D: w1*x1 + w2*x2 + w3*x3 = threshold
        // Solve for x2: x2 = (threshold - w1*x1 - w3*x3) / w2
        const boundaryX = [];
        const boundaryY = [];
        
        if (Math.abs(this.weights[1]) > 0.01) {
            for (let x1 = 0; x1 <= 10; x1 += 0.5) {
                const x2 = (this.threshold - this.weights[0] * x1 - this.weights[2] * this.inputs[2]) / this.weights[1];
                if (x2 >= 0 && x2 <= 10) {
                    boundaryX.push(x1);
                    boundaryY.push(x2);
                }
            }
        }

        const boundaryLine = {
            x: boundaryX,
            y: boundaryY,
            type: 'scatter',
            mode: 'lines',
            name: 'Decision Boundary',
            line: {
                color: '#60A5FA',
                width: 4,
                dash: 'dash'
            },
            hovertemplate: 'Decision Boundary<extra></extra>'
        };

        const data = [heatmapTrace, boundaryLine, currentPoint];

        const layout = {
            title: {
                text: `${scenario.name} - Decision Boundary`,
                font: { color: 'white', size: 20 }
            },
            xaxis: {
                title: scenario.input1.label,
                color: 'white',
                gridcolor: 'rgba(255, 255, 255, 0.1)',
                range: [0, 10]
            },
            yaxis: {
                title: scenario.input2.label,
                color: 'white',
                gridcolor: 'rgba(255, 255, 255, 0.1)',
                range: [0, 10]
            },
            paper_bgcolor: 'transparent',
            plot_bgcolor: 'rgba(255, 255, 255, 0.05)',
            font: { color: 'white' },
            showlegend: true,
            legend: {
                x: 0.02,
                y: 0.98,
                bgcolor: 'rgba(0, 0, 0, 0.5)',
                bordercolor: 'rgba(255, 255, 255, 0.3)',
                borderwidth: 1
            },
            annotations: [
                {
                    x: 8,
                    y: 8,
                    text: `<b>${scenario.yesLabel}</b>`,
                    showarrow: false,
                    font: { color: '#10B981', size: 16, weight: 'bold' },
                    bgcolor: 'rgba(16, 185, 129, 0.2)',
                    borderpad: 8
                },
                {
                    x: 2,
                    y: 2,
                    text: `<b>${scenario.noLabel}</b>`,
                    showarrow: false,
                    font: { color: '#EF4444', size: 16, weight: 'bold' },
                    bgcolor: 'rgba(239, 68, 68, 0.2)',
                    borderpad: 8
                }
            ]
        };

        const config = {
            responsive: true,
            displayModeBar: false
        };

        Plotly.newPlot('mainChart', data, layout, config);
    }

    showMessage(message, type = 'info', duration = 4000) {
        let messageDiv = document.getElementById('messageDisplay');
        if (!messageDiv) {
            messageDiv = document.createElement('div');
            messageDiv.id = 'messageDisplay';
            messageDiv.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                max-width: 500px;
                padding: 20px 25px;
                border-radius: 15px;
                color: white;
                font-weight: normal;
                z-index: 10000;
                box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
                opacity: 0;
                transform: translateX(100%);
                transition: all 0.3s ease;
                backdrop-filter: blur(10px);
                line-height: 1.6;
            `;
            document.body.appendChild(messageDiv);
        }

        const colors = {
            success: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
            error: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
            warning: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
            info: 'linear-gradient(135deg, #60A5FA 0%, #3B82F6 100%)'
        };

        messageDiv.style.background = colors[type] || colors.info;
        messageDiv.innerHTML = message;

        setTimeout(() => {
            messageDiv.style.opacity = '1';
            messageDiv.style.transform = 'translateX(0)';
        }, 100);

        setTimeout(() => {
            messageDiv.style.opacity = '0';
            messageDiv.style.transform = 'translateX(100%)';
        }, duration);
    }
}

// Initialize the demo when page loads
document.addEventListener('DOMContentLoaded', () => {
    const demo = new PerceptronDemo();
    
    console.log('Perceptron Demo Loaded');
    
    // Welcome message
    setTimeout(() => {
        demo.showMessage(
            '<strong>🎉 Welcome to the Perceptron!</strong><br><br>' +
            '🎯 Try different scenarios using the buttons<br>' +
            '🎚️ Adjust inputs to see how decisions change<br>' +
            '⚖️ Modify weights to change importance levels<br>' +
            '🎪 Move the threshold to shift the decision boundary<br><br>' +
            '<em>Watch how the perceptron draws a straight line to separate YES from NO!</em>',
            'info',
            7000
        );
    }, 500);
});
