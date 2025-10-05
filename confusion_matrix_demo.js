// Understanding Confusion Matrix - Interactive Demo
// Story-based learning with real-world scenarios

class ConfusionMatrixDemo {
    constructor() {
        this.scenarios = [
            {
                name: '🏥 Cancer Detection',
                context: 'You\'re a doctor screening patients for cancer',
                positive: 'Has Cancer',
                negative: 'Healthy',
                values: { tp: 95, fp: 20, fn: 5, tn: 80 },
                story: {
                    tp: 'You correctly identified a patient with cancer. Early detection saves lives! 🎯',
                    fp: 'You diagnosed cancer in a healthy patient. They\'ll need more tests and will be anxious 😰',
                    fn: 'You missed a cancer case. The patient thinks they\'re fine but they\'re sick. Very dangerous! 🚨',
                    tn: 'You correctly confirmed a patient is healthy. They can go home relieved! 👍'
                },
                insight: 'In cancer detection, HIGH RECALL is critical! Missing a sick patient (FN) can be fatal. We accept some false alarms (FP) to catch every case.'
            },
            {
                name: '📧 Email Spam Filter',
                context: 'You\'re filtering emails as spam or not spam',
                positive: 'Spam',
                negative: 'Important Email',
                values: { tp: 145, fp: 8, fn: 30, tn: 117 },
                story: {
                    tp: 'You caught a spam email! It went to junk folder where it belongs 🎯',
                    fp: 'Oops! You marked an important email as spam. User might miss something critical 😰',
                    fn: 'You let spam through. User\'s inbox gets cluttered with junk 📬',
                    tn: 'Important email correctly delivered to inbox. Perfect! 👍'
                },
                insight: 'In spam filtering, HIGH PRECISION is key! False positives (marking real emails as spam) are worse than letting some spam through.'
            },
            {
                name: '🔐 Security System',
                context: 'You\'re a security system detecting intruders',
                positive: 'Intruder',
                negative: 'Authorized Person',
                values: { tp: 18, fp: 35, fn: 2, tn: 145 },
                story: {
                    tp: 'Intruder detected! Security team alerted. Threat stopped! 🚨',
                    fp: 'False alarm! Authorized person flagged as intruder. Security rushed for nothing 😅',
                    fn: 'Intruder got through undetected! This is a security breach! 🚨',
                    tn: 'Authorized person allowed in. Normal operation 👍'
                },
                insight: 'Security needs HIGH RECALL! Missing an intruder (FN) is unacceptable. False alarms (FP) are annoying but safer.'
            },
            {
                name: '🎮 Fraud Detection',
                context: 'You\'re detecting fraudulent credit card transactions',
                positive: 'Fraud',
                negative: 'Legitimate',
                values: { tp: 42, fp: 25, fn: 8, tn: 425 },
                story: {
                    tp: 'Fraudulent transaction blocked! You saved the customer money! 💰',
                    fp: 'Legitimate transaction blocked. Customer annoyed, can\'t buy what they want 😤',
                    fn: 'Fraud went through! Customer loses money. Very bad! 💸',
                    tn: 'Legitimate transaction approved. Customer happy with their purchase! 👍'
                },
                insight: 'Fraud detection balances both! High recall catches fraud, but too many false positives frustrate customers. F1 Score helps balance this.'
            }
        ];

        this.currentScenario = 0;
        this.initializeEventListeners();
        this.loadScenario(0);
    }

    initializeEventListeners() {
        // Scenario buttons
        document.querySelectorAll('.scenario-btn').forEach((btn, index) => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.scenario-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.loadScenario(index);
            });
        });

        // Tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const tab = btn.dataset.tab;
                this.switchTab(tab);
            });
        });

        // Matrix cell interactions
        document.querySelectorAll('.matrix-cell').forEach(cell => {
            cell.addEventListener('click', () => {
                const cellType = cell.dataset.cell;
                this.showCellStory(cellType);
            });

            cell.addEventListener('mouseenter', (e) => {
                const cellType = cell.dataset.cell;
                this.showTooltip(e, cellType);
            });

            cell.addEventListener('mouseleave', () => {
                this.hideTooltip();
            });
        });
    }

    loadScenario(index) {
        this.currentScenario = index;
        const scenario = this.scenarios[index];

        // Update matrix values
        this.tp = scenario.values.tp;
        this.fp = scenario.values.fp;
        this.fn = scenario.values.fn;
        this.tn = scenario.values.tn;

        // Update display
        this.updateMatrix();
        this.updateMetrics();

        // Show scenario insight
        this.showMessage(
            `<strong>${scenario.name}</strong><br><br>` +
            `${scenario.context}<br><br>` +
            `<em>${scenario.insight}</em>`,
            'info',
            6000
        );
    }

    updateMatrix() {
        const scenario = this.scenarios[this.currentScenario];
        
        document.getElementById('tpValue').textContent = this.tp;
        document.getElementById('fpValue').textContent = this.fp;
        document.getElementById('fnValue').textContent = this.fn;
        document.getElementById('tnValue').textContent = this.tn;

        // Update cell labels with context
        const cells = document.querySelectorAll('.matrix-cell');
        cells.forEach(cell => {
            const cellType = cell.dataset.cell;
            const label = cell.querySelector('.cell-label');
            
            const labels = {
                tp: `Correct!<br>You caught ${scenario.positive.toLowerCase()}`,
                fp: `False Alarm!<br>Said ${scenario.positive.toLowerCase()}, was ${scenario.negative.toLowerCase()}`,
                fn: `Missed!<br>Said ${scenario.negative.toLowerCase()}, was ${scenario.positive.toLowerCase()}`,
                tn: `Correct!<br>${scenario.negative} is ${scenario.negative.toLowerCase()}`
            };
            
            if (label && labels[cellType]) {
                label.innerHTML = labels[cellType];
            }
        });
    }

    updateMetrics() {
        const total = this.tp + this.fp + this.fn + this.tn;
        
        if (total === 0) return;

        // Calculate metrics
        const accuracy = (this.tp + this.tn) / total;
        const precision = (this.tp + this.fp) > 0 ? this.tp / (this.tp + this.fp) : 0;
        const recall = (this.tp + this.fn) > 0 ? this.tp / (this.tp + this.fn) : 0;
        const f1Score = (precision + recall) > 0 ? 
            2 * (precision * recall) / (precision + recall) : 0;

        // Update display
        this.updateMetricDisplay('accuracy', accuracy);
        this.updateMetricDisplay('precision', precision);
        this.updateMetricDisplay('recall', recall);
        this.updateMetricDisplay('f1', f1Score);
    }

    updateMetricDisplay(metric, value) {
        const percentage = (value * 100).toFixed(1);
        
        document.getElementById(`${metric}Value`).textContent = percentage + '%';
        
        const bar = document.getElementById(`${metric}Bar`);
        if (bar) {
            bar.style.width = percentage + '%';
        }
    }

    showCellStory(cellType) {
        const scenario = this.scenarios[this.currentScenario];
        const story = scenario.story[cellType];
        
        const titles = {
            tp: '✅ True Positive - You Got It Right!',
            fp: '⚠️ False Positive - False Alarm',
            fn: '❌ False Negative - You Missed It',
            tn: '✅ True Negative - Correctly Ruled Out'
        };

        const counts = {
            tp: this.tp,
            fp: this.fp,
            fn: this.fn,
            tn: this.tn
        };

        this.showMessage(
            `<strong>${titles[cellType]}</strong><br><br>` +
            `<strong>Count:</strong> ${counts[cellType]} cases<br><br>` +
            `${story}`,
            'info',
            5000
        );
    }

    showTooltip(event, cellType) {
        const tooltip = document.getElementById('tooltip');
        const scenario = this.scenarios[this.currentScenario];
        
        const tooltips = {
            tp: `Predicted: ${scenario.positive}<br>Reality: ${scenario.positive}<br>✅ CORRECT`,
            fp: `Predicted: ${scenario.positive}<br>Reality: ${scenario.negative}<br>⚠️ FALSE ALARM`,
            fn: `Predicted: ${scenario.negative}<br>Reality: ${scenario.positive}<br>❌ MISSED`,
            tn: `Predicted: ${scenario.negative}<br>Reality: ${scenario.negative}<br>✅ CORRECT`
        };

        tooltip.innerHTML = tooltips[cellType];
        tooltip.classList.add('show');
        
        // Position tooltip
        tooltip.style.left = (event.pageX + 15) + 'px';
        tooltip.style.top = (event.pageY + 15) + 'px';
    }

    hideTooltip() {
        const tooltip = document.getElementById('tooltip');
        tooltip.classList.remove('show');
    }

    switchTab(tabName) {
        // Update buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.tab === tabName) {
                btn.classList.add('active');
            }
        });

        // Update content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        
        const targetContent = document.getElementById(`${tabName}-content`);
        if (targetContent) {
            targetContent.classList.add('active');
        }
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
                max-width: 450px;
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
    const demo = new ConfusionMatrixDemo();
    
    console.log('Understanding Confusion Matrix Demo Loaded');
    
    // Welcome message
    setTimeout(() => {
        demo.showMessage(
            '<strong>🎉 Welcome to Confusion Matrix Learning!</strong><br><br>' +
            '👆 Click on the colored boxes to learn what each means<br>' +
            '🎯 Try different scenarios to see how metrics change<br>' +
            '📚 Read the tabs below to understand when to use each metric',
            'info',
            7000
        );
    }, 500);
});
