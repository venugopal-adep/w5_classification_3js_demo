// Understanding Impurity Measures - Simple Interactive Demo
// Fruit basket analogy for Gini and Entropy

class ImpurityDemo {
    constructor() {
        this.basket = [];
        this.maxBasketSize = 20;
        
        this.initializeEventListeners();
        this.updateDisplay();
    }

    initializeEventListeners() {
        // Add fruit buttons
        document.getElementById('addApple').addEventListener('click', () => this.addFruit('🍎', 'Apple'));
        document.getElementById('addOrange').addEventListener('click', () => this.addFruit('🍊', 'Orange'));
        document.getElementById('addBanana').addEventListener('click', () => this.addFruit('🍌', 'Banana'));
        
        // Clear button
        document.getElementById('clear').addEventListener('click', () => this.clearBasket());
        
        // Preset buttons
        document.getElementById('preset1').addEventListener('click', () => this.loadPreset('pure'));
        document.getElementById('preset2').addEventListener('click', () => this.loadPreset('mixed'));
        document.getElementById('preset3').addEventListener('click', () => this.loadPreset('verymixed'));

        // Example cards
        document.querySelectorAll('.example-card').forEach(card => {
            card.addEventListener('click', () => {
                const type = card.dataset.type;
                this.showExampleExplanation(type);
            });
        });
    }

    addFruit(emoji, name) {
        if (this.basket.length >= this.maxBasketSize) {
            this.showMessage('Basket is full! Clear it to add more fruits.', 'warning');
            return;
        }

        this.basket.push({ emoji, name });
        this.updateDisplay();
        this.animateAddition();
    }

    clearBasket() {
        this.basket = [];
        this.updateDisplay();
        this.showMessage('Basket cleared!', 'info');
    }

    loadPreset(type) {
        this.basket = [];
        
        switch(type) {
            case 'pure':
                // All apples - pure basket (impurity = 0)
                for (let i = 0; i < 10; i++) {
                    this.basket.push({ emoji: '🍎', name: 'Apple' });
                }
                this.showMessage('Pure Basket Loaded! All apples - Impurity = 0', 'success');
                break;
                
            case 'mixed':
                // 6 apples, 4 oranges - somewhat mixed
                for (let i = 0; i < 6; i++) {
                    this.basket.push({ emoji: '🍎', name: 'Apple' });
                }
                for (let i = 0; i < 4; i++) {
                    this.basket.push({ emoji: '🍊', name: 'Orange' });
                }
                this.showMessage('Mixed Basket Loaded! 60% apples, 40% oranges', 'info');
                break;
                
            case 'verymixed':
                // 5 apples, 5 oranges - maximum impurity
                for (let i = 0; i < 5; i++) {
                    this.basket.push({ emoji: '🍎', name: 'Apple' });
                }
                for (let i = 0; i < 5; i++) {
                    this.basket.push({ emoji: '🍊', name: 'Orange' });
                }
                this.showMessage('Very Mixed Basket! 50-50 split = Maximum impurity!', 'warning');
                break;
        }
        
        this.updateDisplay();
    }

    updateDisplay() {
        // Update basket visual
        const basketEl = document.getElementById('fruitBasket');
        basketEl.innerHTML = '';
        
        this.basket.forEach((fruit, index) => {
            const fruitEl = document.createElement('div');
            fruitEl.className = 'fruit';
            fruitEl.textContent = fruit.emoji;
            fruitEl.addEventListener('click', () => this.removeFruit(index));
            basketEl.appendChild(fruitEl);
        });

        // Update basket contents text
        if (this.basket.length === 0) {
            document.getElementById('basketContents').textContent = 'Empty';
        } else {
            const counts = this.countFruits();
            const parts = Object.entries(counts).map(([name, count]) => `${count} ${name}${count > 1 ? 's' : ''}`);
            document.getElementById('basketContents').textContent = parts.join(', ');
        }

        // Calculate and display impurity measures
        if (this.basket.length > 0) {
            this.calculateImpurity();
        } else {
            document.getElementById('giniValue').textContent = '--';
            document.getElementById('entropyValue').textContent = '--';
            document.getElementById('giniInterpretation').textContent = 'Add fruits to see calculation';
            document.getElementById('entropyInterpretation').textContent = 'Add fruits to see calculation';
        }
    }

    countFruits() {
        const counts = {};
        this.basket.forEach(fruit => {
            counts[fruit.name] = (counts[fruit.name] || 0) + 1;
        });
        return counts;
    }

    calculateImpurity() {
        const counts = this.countFruits();
        const total = this.basket.length;
        const types = Object.keys(counts);

        // Calculate proportions
        const proportions = types.map(type => counts[type] / total);

        // Calculate Gini Impurity
        const gini = this.calculateGini(proportions);
        
        // Calculate Entropy
        const entropy = this.calculateEntropy(proportions);

        // Update display
        document.getElementById('giniValue').textContent = gini.toFixed(3);
        document.getElementById('entropyValue').textContent = entropy.toFixed(3);

        // Interpretations
        document.getElementById('giniInterpretation').innerHTML = this.getGiniInterpretation(gini, proportions, counts);
        document.getElementById('entropyInterpretation').innerHTML = this.getEntropyInterpretation(entropy, proportions, counts);

        // Update comparison chart
        this.updateChart(gini, entropy, counts);
    }

    calculateGini(proportions) {
        // Gini = 1 - Σ(p²)
        const sumSquares = proportions.reduce((sum, p) => sum + p * p, 0);
        return 1 - sumSquares;
    }

    calculateEntropy(proportions) {
        // Entropy = -Σ(p × log₂(p))
        return -proportions.reduce((sum, p) => {
            if (p === 0) return sum;
            return sum + p * Math.log2(p);
        }, 0);
    }

    getGiniInterpretation(gini, proportions, counts) {
        let interpretation = '';
        
        if (gini < 0.1) {
            interpretation = '<strong style="color: #4CAF50;">🟢 VERY PURE!</strong><br>';
            interpretation += 'Almost all fruits are the same type. ';
            interpretation += 'If you pick two random fruits, there\'s only a ' + (gini * 100).toFixed(1) + '% chance they\'re different!<br><br>';
            interpretation += '<em>Decision Tree loves this! ✅</em>';
        } else if (gini < 0.3) {
            interpretation = '<strong style="color: #8BC34A;">🟢 Pretty Pure</strong><br>';
            interpretation += 'One type clearly dominates. ';
            interpretation += (gini * 100).toFixed(1) + '% chance of picking different types.<br><br>';
            interpretation += '<em>Still quite good for Decision Tree!</em>';
        } else if (gini < 0.45) {
            interpretation = '<strong style="color: #FF9800;">🟡 Mixed</strong><br>';
            interpretation += 'Fairly mixed basket. ';
            interpretation += (gini * 100).toFixed(1) + '% chance of different types.<br><br>';
            interpretation += '<em>Decision Tree will try to split this better.</em>';
        } else {
            interpretation = '<strong style="color: #F44336;">🔴 VERY MIXED!</strong><br>';
            interpretation += 'Maximum impurity! Nearly 50-50 split. ';
            interpretation += (gini * 100).toFixed(1) + '% chance of different types.<br><br>';
            interpretation += '<em>Decision Tree really wants to split this! ❌</em>';
        }

        // Add calculation details
        interpretation += '<br><div style="background: rgba(0,0,0,0.2); padding: 10px; border-radius: 8px; margin-top: 10px; font-size: 0.9em;">';
        interpretation += '<strong>Calculation:</strong> Gini = 1 - (';
        const details = proportions.map(p => p.toFixed(2) + '²').join(' + ');
        interpretation += details + ')';
        interpretation += '</div>';

        return interpretation;
    }

    getEntropyInterpretation(entropy, proportions, counts) {
        let interpretation = '';
        
        const maxEntropy = Math.log2(proportions.length); // Max entropy for this many types
        const purity = 1 - (entropy / maxEntropy);
        
        if (purity > 0.9) {
            interpretation = '<strong style="color: #4CAF50;">🟢 LOW UNCERTAINTY!</strong><br>';
            interpretation += 'Very little "surprise" when picking a fruit. ';
            interpretation += 'You mostly know what you\'ll get!<br><br>';
            interpretation += '<em>High information, low disorder ✅</em>';
        } else if (purity > 0.7) {
            interpretation = '<strong style="color: #8BC34A;">🟢 Some Uncertainty</strong><br>';
            interpretation += 'Moderate surprise when picking. ';
            interpretation += 'One type is more likely.<br><br>';
            interpretation += '<em>Reasonable information content</em>';
        } else if (purity > 0.5) {
            interpretation = '<strong style="color: #FF9800;">🟡 High Uncertainty</strong><br>';
            interpretation += 'Quite a bit of surprise! ';
            interpretation += 'Hard to predict what you\'ll pick.<br><br>';
            interpretation += '<em>Lower information, more disorder</em>';
        } else {
            interpretation = '<strong style="color: #F44336;">🔴 MAXIMUM UNCERTAINTY!</strong><br>';
            interpretation += 'Maximum surprise! All types equally likely. ';
            interpretation += 'No way to predict!<br><br>';
            interpretation += '<em>Minimum information, maximum disorder ❌</em>';
        }

        // Add calculation details
        interpretation += '<br><div style="background: rgba(0,0,0,0.2); padding: 10px; border-radius: 8px; margin-top: 10px; font-size: 0.9em;">';
        interpretation += '<strong>Calculation:</strong> Entropy = -(';
        const details = proportions.map(p => p.toFixed(2) + '×log₂(' + p.toFixed(2) + ')').join(' + ');
        interpretation += details + ')';
        interpretation += '</div>';

        return interpretation;
    }

    updateChart(gini, entropy, counts) {
        const types = Object.keys(counts);
        const values = Object.values(counts);
        
        // Create comparison bar chart
        const trace1 = {
            x: ['Gini Impurity', 'Entropy (normalized)'],
            y: [gini, entropy / Math.log2(types.length)], // Normalize entropy to 0-1 scale
            type: 'bar',
            marker: {
                color: ['#4CAF50', '#2196F3']
            },
            text: [gini.toFixed(3), entropy.toFixed(3)],
            textposition: 'auto',
            textfont: {
                color: 'white',
                size: 16,
                family: 'Segoe UI, sans-serif',
                weight: 'bold'
            }
        };

        // Create fruit distribution pie chart
        const trace2 = {
            labels: types,
            values: values,
            type: 'pie',
            marker: {
                colors: types.map(t => {
                    if (t === 'Apple') return '#FF6B6B';
                    if (t === 'Orange') return '#FFA500';
                    if (t === 'Banana') return '#FFD93D';
                    return '#6C5CE7';
                })
            },
            textinfo: 'label+percent',
            textfont: {
                color: 'white',
                size: 14
            }
        };

        const data = [trace1];
        
        const layout = {
            title: {
                text: 'Impurity Comparison',
                font: { color: 'white', size: 18 }
            },
            xaxis: {
                title: 'Measure',
                color: 'white'
            },
            yaxis: {
                title: 'Impurity Score (0 = Pure, 1 = Mixed)',
                color: 'white',
                range: [0, 1]
            },
            paper_bgcolor: 'transparent',
            plot_bgcolor: 'transparent',
            font: { color: 'white' },
            showlegend: false
        };

        const config = {
            responsive: true,
            displayModeBar: false
        };

        Plotly.newPlot('comparisonChart', data, layout, config);
    }

    removeFruit(index) {
        this.basket.splice(index, 1);
        this.updateDisplay();
    }

    animateAddition() {
        const basket = document.getElementById('fruitBasket');
        const lastFruit = basket.lastElementChild;
        if (lastFruit) {
            lastFruit.style.animation = 'none';
            setTimeout(() => {
                lastFruit.style.animation = 'bounceIn 0.5s ease';
            }, 10);
        }
    }

    showExampleExplanation(type) {
        const explanations = {
            pure: `
                <strong>🟢 Pure Basket (Impurity = 0.0)</strong><br><br>
                All fruits are the same type!<br><br>
                <strong>Gini Calculation:</strong><br>
                • 100% apples (proportion = 1.0)<br>
                • Gini = 1 - (1.0²) = 1 - 1 = <strong>0.0</strong><br><br>
                <strong>Entropy Calculation:</strong><br>
                • Only one type = no uncertainty<br>
                • Entropy = <strong>0.0</strong><br><br>
                <em>This is exactly what Decision Trees want! Perfect purity! 🎯</em>
            `,
            mixed: `
                <strong>🟡 Somewhat Mixed (Impurity ≈ 0.48)</strong><br><br>
                60% apples, 40% oranges<br><br>
                <strong>Gini Calculation:</strong><br>
                • Gini = 1 - (0.6² + 0.4²)<br>
                • Gini = 1 - (0.36 + 0.16)<br>
                • Gini = 1 - 0.52 = <strong>0.48</strong><br><br>
                <strong>Entropy Calculation:</strong><br>
                • Entropy = -(0.6×log₂(0.6) + 0.4×log₂(0.4))<br>
                • Entropy ≈ <strong>0.97</strong><br><br>
                <em>Some impurity, but one type dominates. Decision Tree will try to split this better.</em>
            `,
            messy: `
                <strong>🔴 Very Mixed (Impurity = 0.5)</strong><br><br>
                50-50 split = Maximum impurity!<br><br>
                <strong>Gini Calculation:</strong><br>
                • Gini = 1 - (0.5² + 0.5²)<br>
                • Gini = 1 - (0.25 + 0.25)<br>
                • Gini = 1 - 0.5 = <strong>0.50</strong><br><br>
                <strong>Entropy Calculation:</strong><br>
                • Entropy = -(0.5×log₂(0.5) + 0.5×log₂(0.5))<br>
                • Entropy = <strong>1.0</strong> (maximum for 2 types)<br><br>
                <em>Worst case! Decision Tree REALLY wants to split this! ❌</em>
            `
        };

        this.showMessage(explanations[type], 'info', 8000);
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

// Add bounce animation
const style = document.createElement('style');
style.textContent = `
    @keyframes bounceIn {
        0% { transform: scale(0); opacity: 0; }
        50% { transform: scale(1.2); }
        100% { transform: scale(1); opacity: 1; }
    }
`;
document.head.appendChild(style);

// Initialize the demo when page loads
document.addEventListener('DOMContentLoaded', () => {
    const demo = new ImpurityDemo();
    
    console.log('Impurity Measures Demo Loaded');
    
    // Welcome message
    setTimeout(() => {
        demo.showMessage(
            '<strong>🎉 Welcome to Impurity Measures!</strong><br><br>' +
            '🍎 Add fruits to your basket<br>' +
            '📊 Watch Gini and Entropy change in real-time<br>' +
            '💡 Click on the example cards to learn more<br>' +
            '🎮 Try the preset buttons for quick examples!<br><br>' +
            '<em>Understanding impurity is key to understanding Decision Trees!</em>',
            'info',
            7000
        );
    }, 500);
});
