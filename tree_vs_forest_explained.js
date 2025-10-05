// Decision Tree vs Random Forest - Explained Simply
// Interactive demo with real scenarios

class TreeForestDemo {
    constructor() {
        this.scenarios = {
            simple: {
                name: '🍎 Simple Data (Clean)',
                description: 'Perfect apples and oranges - easy to tell apart!',
                treeAccuracy: 96,
                forestAccuracy: 97,
                treeConfidence: 'Very High',
                forestAgreement: '10/10 agree',
                explanation: `
                    <strong>📊 Simple, Clean Data:</strong><br><br>
                    Both models do great! The data is so clean that even ONE tree can figure it out.<br><br>
                    
                    <strong>🌲 Decision Tree (96%):</strong> "If it's red and round → Apple. If it's orange and oval → Orange."<br>
                    Simple rule works perfectly!<br><br>
                    
                    <strong>🌳 Random Forest (97%):</strong> All 10 trees agree on almost everything. 
                    The tiny extra accuracy comes from averaging out a few edge cases.<br><br>
                    
                    <strong>💡 Lesson:</strong> When data is simple and clean, both work great! 
                    The single tree is actually fine here - no need for complexity.
                `,
                visual: {
                    tree: 'One clear path: Red+Round → Apple ✅',
                    forest: 'All 10 trees say the same thing!'
                }
            },
            noisy: {
                name: '🌪️ Noisy Data (Messy)',
                description: 'Some apples look orange-ish, some oranges look reddish...',
                treeAccuracy: 78,
                forestAccuracy: 89,
                treeConfidence: 'Medium',
                forestAgreement: '8/10 agree',
                explanation: `
                    <strong>📊 Noisy, Messy Data:</strong><br><br>
                    Now Random Forest really shines! Real-world data is always messy.<br><br>
                    
                    <strong>🌲 Decision Tree (78%):</strong> Gets confused by the noise. 
                    "This apple is kind of orange... is it an orange? 🤔" 
                    Makes mistakes because it only sees things one way.<br><br>
                    
                    <strong>🌳 Random Forest (89%):</strong> Different trees notice different patterns:
                    <ul style="margin: 10px 0 10px 20px;">
                        <li>Tree 1: "Focus on color" → Says Orange</li>
                        <li>Tree 2: "Focus on shape" → Says Apple</li>
                        <li>Tree 3: "Focus on size" → Says Apple</li>
                        <li>Majority vote: <strong>Apple!</strong> ✅</li>
                    </ul>
                    
                    <strong>💡 Lesson:</strong> With noisy data, asking multiple "opinions" is much better! 
                    This is why Random Forest is used in real-world applications.
                `,
                visual: {
                    tree: 'Confused by borderline cases ❓',
                    forest: '8 out of 10 trees agree → more confident!'
                }
            },
            complex: {
                name: '🎯 Complex Data (Tricky)',
                description: 'Multiple varieties of apples and oranges with overlapping features!',
                treeAccuracy: 72,
                forestAccuracy: 91,
                treeConfidence: 'Low',
                forestAgreement: '7/10 agree',
                explanation: `
                    <strong>📊 Complex, Overlapping Data:</strong><br><br>
                    This is where Random Forest CRUSHES the single tree!<br><br>
                    
                    <strong>🌲 Decision Tree (72%):</strong> Tries to create one rule for everything:
                    "If color > 0.5 → Orange, else Apple"
                    But this is too simplistic for complex patterns. Like trying to explain all of weather with one rule!<br><br>
                    
                    <strong>🌳 Random Forest (91%):</strong> Each tree specializes in different aspects:
                    <ul style="margin: 10px 0 10px 20px;">
                        <li>Trees 1-3: Look at color + texture</li>
                        <li>Trees 4-6: Look at size + weight</li>
                        <li>Trees 7-10: Look at different combinations</li>
                        <li>Together they see the FULL PICTURE! 🎯</li>
                    </ul>
                    
                    <strong>💡 Lesson:</strong> Complex problems need multiple perspectives! 
                    Just like you wouldn't diagnose a disease with ONE test - doctors run multiple tests and combine results.
                    <br><br>
                    <strong>🌟 This is why Random Forest is the "go-to" algorithm in industry!</strong>
                `,
                visual: {
                    tree: 'Overwhelmed by complexity 😵',
                    forest: 'Different trees catch different patterns! 🎯'
                }
            }
        };

        this.currentScenario = 'simple';
        this.initializeEventListeners();
        this.loadScenario('simple');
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

        // Forest tree hover effects
        document.querySelectorAll('.forest-tree').forEach((tree, index) => {
            tree.addEventListener('mouseenter', () => {
                tree.textContent = '👍';
                tree.style.transform = 'scale(1.2)';
            });

            tree.addEventListener('mouseleave', () => {
                tree.textContent = '🌲';
                tree.style.transform = 'scale(1)';
            });

            tree.addEventListener('click', () => {
                this.showTreeVote(index + 1);
            });
        });
    }

    loadScenario(scenarioKey) {
        this.currentScenario = scenarioKey;
        const scenario = this.scenarios[scenarioKey];

        // Animate the update
        this.animateResults();

        // Update results after animation
        setTimeout(() => {
            document.getElementById('treeAccuracy').textContent = scenario.treeAccuracy + '%';
            document.getElementById('forestAccuracy').textContent = scenario.forestAccuracy + '%';
            document.getElementById('treeConfidence').textContent = scenario.treeConfidence;
            document.getElementById('forestAgreement').textContent = scenario.forestAgreement;
            document.getElementById('explanationText').innerHTML = scenario.explanation;

            // Highlight the winner
            this.highlightWinner(scenario.treeAccuracy, scenario.forestAccuracy);
        }, 300);

        // Show scenario info
        this.showScenarioMessage(scenario);
    }

    animateResults() {
        // Fade out
        const resultValues = document.querySelectorAll('.result-value');
        resultValues.forEach(val => {
            val.style.opacity = '0';
            val.style.transform = 'scale(0.8)';
        });

        // Fade back in
        setTimeout(() => {
            resultValues.forEach(val => {
                val.style.transition = 'all 0.3s ease';
                val.style.opacity = '1';
                val.style.transform = 'scale(1)';
            });
        }, 300);
    }

    highlightWinner(treeAcc, forestAcc) {
        const treeBoxes = document.querySelectorAll('.result-box.tree');
        const forestBoxes = document.querySelectorAll('.result-box.forest');

        // Reset all
        [...treeBoxes, ...forestBoxes].forEach(box => {
            box.style.transform = 'scale(1)';
            box.style.boxShadow = 'none';
        });

        // Highlight winner
        if (forestAcc > treeAcc) {
            forestBoxes.forEach(box => {
                box.style.transform = 'scale(1.05)';
                box.style.boxShadow = '0 0 20px rgba(76, 175, 80, 0.5)';
            });
        } else if (treeAcc > forestAcc) {
            treeBoxes.forEach(box => {
                box.style.transform = 'scale(1.05)';
                box.style.boxShadow = '0 0 20px rgba(255, 107, 71, 0.5)';
            });
        }
    }

    showScenarioMessage(scenario) {
        this.showMessage(
            `<strong>${scenario.name}</strong><br><br>` +
            `${scenario.description}<br><br>` +
            `<em>Watch how the accuracy changes!</em>`,
            'info',
            4000
        );
    }

    showTreeVote(treeNumber) {
        const scenario = this.scenarios[this.currentScenario];
        
        let voteMessage = '';
        if (scenario.name.includes('Simple')) {
            voteMessage = `<strong>🌲 Tree ${treeNumber} says:</strong><br><br>
                "This is clearly an Apple! Red, round, crunchy texture. Easy decision!" ✅<br><br>
                <em>All trees agree because the data is so clean.</em>`;
        } else if (scenario.name.includes('Noisy')) {
            const votes = ['Apple 🍎', 'Apple 🍎', 'Orange 🍊', 'Apple 🍎', 'Apple 🍎', 
                          'Apple 🍎', 'Orange 🍊', 'Apple 🍎', 'Apple 🍎', 'Apple 🍎'];
            voteMessage = `<strong>🌲 Tree ${treeNumber} says:</strong><br><br>
                "${votes[treeNumber - 1]}"<br><br>
                Different trees notice different features. Majority vote: <strong>Apple!</strong><br><br>
                <em>This is the power of ensemble learning!</em>`;
        } else {
            const confidence = ['High', 'Medium', 'High', 'Low', 'High', 'Medium', 'High', 'Medium', 'Low', 'High'];
            voteMessage = `<strong>🌲 Tree ${treeNumber} says:</strong><br><br>
                "I think it's an Apple, but I'm ${confidence[treeNumber - 1]} confidence..."<br><br>
                By combining all trees, Random Forest gets a more reliable answer!<br><br>
                <em>Complex problems need multiple perspectives!</em>`;
        }

        this.showMessage(voteMessage, 'info', 4000);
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
    const demo = new TreeForestDemo();
    
    console.log('Decision Tree vs Random Forest Demo Loaded');
    
    // Welcome message
    setTimeout(() => {
        demo.showMessage(
            '<strong>🎉 Welcome!</strong><br><br>' +
            '👆 Try the three different scenarios above<br>' +
            '🌲 Click on the forest trees to see individual votes<br>' +
            '📚 Scroll down to learn key concepts<br><br>' +
            '<em>No math required - just common sense!</em>',
            'info',
            6000
        );
    }, 500);
});