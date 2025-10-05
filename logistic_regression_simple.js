// Understanding Logistic Regression - Simple Interactive Demo
// Real-world scenarios with sigmoid curve visualization

class LogisticRegressionDemo {
    constructor() {
        this.scenarios = {
            exam: {
                name: '🎓 Exam Pass Prediction',
                featureLabel: 'Study Hours',
                unit: 'hours',
                min: 0,
                max: 10,
                step: 0.1,
                threshold: 5,
                steepness: 1.5,
                description: 'Predict if a student will pass based on study hours',
                positiveLabel: 'PASS ✅',
                negativeLabel: 'FAIL ❌',
                uncertainLabel: 'UNCERTAIN 🤷'
            },
            email: {
                name: '📧 Email Spam Detection',
                featureLabel: 'Spam Score',
                unit: 'points',
                min: 0,
                max: 10,
                step: 0.1,
                threshold: 5,
                steepness: 2,
                description: 'Predict if an email is spam based on spam indicators',
                positiveLabel: 'SPAM 🚫',
                negativeLabel: 'SAFE ✅',
                uncertainLabel: 'CHECK 🤔'
            },
            disease: {
                name: '🏥 Disease Risk Assessment',
                featureLabel: 'Risk Factors',
                unit: 'factors',
                min: 0,
                max: 10,
                step: 0.1,
                threshold: 5,
                steepness: 1.2,
                description: 'Predict disease risk based on multiple factors',
                positiveLabel: 'HIGH RISK ⚠️',
                negativeLabel: 'LOW RISK ✅',
                uncertainLabel: 'MEDIUM 🤷'
            },
            purchase: {
                name: '🛒 Customer Purchase Prediction',
                featureLabel: 'Engagement Score',
                unit: 'points',
                min: 0,
                max: 10,
                step: 0.1,
                threshold: 5,
                steepness: 1.8,
                description: 'Predict if customer will buy based on engagement',
                positiveLabel: 'WILL BUY 💰',
                negativeLabel: 'WON\'T BUY ❌',
                uncertainLabel: 'MAYBE 🤷'
            }
        };

        this.currentScenario = 'exam';
        this.currentValue = 5;
        
        this.initializeEventListeners();
        this.loadScenario('exam');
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

        // Slider
        const slider = document.getElementById('featureSlider');
        slider.addEventListener('input', (e) => {
            this.currentValue = parseFloat(e.target.value);
            this.updatePrediction();
        });
    }

    loadScenario(scenarioKey) {
        this.currentScenario = scenarioKey;
        const scenario = this.scenarios[scenarioKey];

        // Update slider
        const slider = document.getElementById('featureSlider');
        slider.min = scenario.min;
        slider.max = scenario.max;
        slider.step = scenario.step;
        slider.value = scenario.threshold;
        this.currentValue = scenario.threshold;

        // Update labels
        document.getElementById('featureLabel').textContent = scenario.featureLabel + ':';

        // Update display and chart
        this.updatePrediction();
        this.updateChart();

        // Show scenario message
        this.showMessage(
            `<strong>${scenario.name}</strong><br><br>` +
            `${scenario.description}<br><br>` +
            `<em>Adjust the slider to see how probability changes with the S-curve!</em>`,
            'info',
            4000
        );
    }

    sigmoid(x, threshold, steepness) {
        // Sigmoid function: 1 / (1 + e^(-steepness * (x - threshold)))
        return 1 / (1 + Math.exp(-steepness * (x - threshold)));
    }

    updatePrediction() {
        const scenario = this.scenarios[this.currentScenario];
        const value = this.currentValue;

        // Calculate probability using sigmoid
        const probability = this.sigmoid(value, scenario.threshold, scenario.steepness);
        const percentProb = (probability * 100).toFixed(1);

        // Update display
        document.getElementById('featureValue').textContent = value.toFixed(1) + ' ' + scenario.unit;
        document.getElementById('inputValue').textContent = value.toFixed(1);
        document.getElementById('probability').textContent = percentProb + '%';

        // Determine prediction
        let predictionText, predictionEmoji;
        if (probability >= 0.7) {
            predictionText = scenario.positiveLabel;
            predictionEmoji = '✅';
        } else if (probability <= 0.3) {
            predictionText = scenario.negativeLabel;
            predictionEmoji = '❌';
        } else {
            predictionText = scenario.uncertainLabel;
            predictionEmoji = '🤷';
        }
        document.getElementById('prediction').textContent = predictionEmoji;

        // Update interpretation
        const interpretation = this.getInterpretation(probability, scenario);
        document.getElementById('interpretation').innerHTML = interpretation;

        // Update chart with current point
        this.updateChart();
    }

    getInterpretation(probability, scenario) {
        const percent = (probability * 100).toFixed(1);
        let interpretation = '';

        if (probability >= 0.9) {
            interpretation = `<strong style="color: #4CAF50;">🟢 HIGHLY CONFIDENT!</strong><br>`;
            interpretation += `${percent}% probability! This is a <strong>strong YES</strong> prediction.<br>`;
            interpretation += `The model is very confident about this outcome.`;
        } else if (probability >= 0.7) {
            interpretation = `<strong style="color: #8BC34A;">🟢 CONFIDENT</strong><br>`;
            interpretation += `${percent}% probability - leaning strongly towards YES.<br>`;
            interpretation += `The model predicts a positive outcome.`;
        } else if (probability >= 0.55) {
            interpretation = `<strong style="color: #FFD700;">🟡 SLIGHTLY POSITIVE</strong><br>`;
            interpretation += `${percent}% probability - slightly more likely to be YES than NO.<br>`;
            interpretation += `This is near the decision boundary. Close call!`;
        } else if (probability >= 0.45) {
            interpretation = `<strong style="color: #FF9800;">🟠 UNCERTAIN - TOSS UP!</strong><br>`;
            interpretation += `${percent}% probability - right at the decision boundary!<br>`;
            interpretation += `The model is very uncertain. This could go either way! 🤷`;
        } else if (probability >= 0.3) {
            interpretation = `<strong style="color: #FFD700;">🟡 SLIGHTLY NEGATIVE</strong><br>`;
            interpretation += `${percent}% probability - leaning towards NO.<br>`;
            interpretation += `More likely to be negative, but not certain.`;
        } else if (probability >= 0.1) {
            interpretation = `<strong style="color: #FF6B47;">🔴 CONFIDENT</strong><br>`;
            interpretation += `${percent}% probability - leaning strongly towards NO.<br>`;
            interpretation += `The model predicts a negative outcome.`;
        } else {
            interpretation = `<strong style="color: #F44336;">🔴 HIGHLY CONFIDENT!</strong><br>`;
            interpretation += `${percent}% probability! This is a <strong>strong NO</strong> prediction.<br>`;
            interpretation += `The model is very confident about this outcome.`;
        }

        return interpretation;
    }

    updateChart() {
        const scenario = this.scenarios[this.currentScenario];
        
        // Generate sigmoid curve data
        const xValues = [];
        const yValues = [];
        const steps = 100;
        
        for (let i = 0; i <= steps; i++) {
            const x = scenario.min + (i / steps) * (scenario.max - scenario.min);
            const y = this.sigmoid(x, scenario.threshold, scenario.steepness);
            xValues.push(x);
            yValues.push(y * 100); // Convert to percentage
        }

        // Create the sigmoid curve
        const curveTrace = {
            x: xValues,
            y: yValues,
            type: 'scatter',
            mode: 'lines',
            name: 'Sigmoid Curve',
            line: {
                color: '#4CAF50',
                width: 4
            }
        };

        // Create current point
        const currentProb = this.sigmoid(this.currentValue, scenario.threshold, scenario.steepness) * 100;
        const currentPoint = {
            x: [this.currentValue],
            y: [currentProb],
            type: 'scatter',
            mode: 'markers',
            name: 'Current Input',
            marker: {
                color: '#FFD700',
                size: 20,
                line: {
                    color: 'white',
                    width: 2
                }
            }
        };

        // Add threshold line (50%)
        const thresholdLine = {
            x: [scenario.min, scenario.max],
            y: [50, 50],
            type: 'scatter',
            mode: 'lines',
            name: '50% Threshold',
            line: {
                color: 'rgba(255, 255, 255, 0.5)',
                width: 2,
                dash: 'dash'
            }
        };

        // Add decision boundary vertical line
        const decisionBoundary = {
            x: [scenario.threshold, scenario.threshold],
            y: [0, 100],
            type: 'scatter',
            mode: 'lines',
            name: 'Decision Point',
            line: {
                color: 'rgba(255, 107, 71, 0.5)',
                width: 2,
                dash: 'dot'
            }
        };

        const data = [curveTrace, thresholdLine, decisionBoundary, currentPoint];

        const layout = {
            title: {
                text: `${scenario.name} - S-Curve Visualization`,
                font: { color: 'white', size: 20 }
            },
            xaxis: {
                title: scenario.featureLabel,
                color: 'white',
                gridcolor: 'rgba(255, 255, 255, 0.1)',
                range: [scenario.min, scenario.max]
            },
            yaxis: {
                title: 'Probability (%)',
                color: 'white',
                gridcolor: 'rgba(255, 255, 255, 0.1)',
                range: [0, 100]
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
                    x: this.currentValue,
                    y: currentProb + 10,
                    text: `${currentProb.toFixed(1)}%`,
                    showarrow: true,
                    arrowhead: 2,
                    arrowcolor: '#FFD700',
                    font: { color: '#FFD700', size: 14, weight: 'bold' },
                    bgcolor: 'rgba(0, 0, 0, 0.7)',
                    borderpad: 4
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
            success: 'linear-gradient(135deg, #4CAF50 0%, #45a049 100%)',
            error: 'linear-gradient(135deg, #f44336 0%, #d32f2f 100%)',
            warning: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)',
            info: 'linear-gradient(135deg, #2196F3 0%, #1976D2 100%)'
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
    const demo = new LogisticRegressionDemo();
    
    console.log('Logistic Regression Demo Loaded');
    
    // Welcome message
    setTimeout(() => {
        demo.showMessage(
            '<strong>🎉 Welcome to Logistic Regression!</strong><br><br>' +
            '🎯 Try different scenarios using the buttons<br>' +
            '🎚️ Move the slider to see the S-curve in action<br>' +
            '📊 Watch how probability smoothly changes from 0% to 100%<br>' +
            '💡 Notice how it never goes below 0% or above 100%!<br><br>' +
            '<em>This is why Logistic Regression is perfect for YES/NO predictions!</em>',
            'info',
            7000
        );
    }, 500);
});
