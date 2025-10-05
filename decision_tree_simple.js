// Decision Tree Simple Demo - Interactive JavaScript

// Scenario configurations
const scenarios = {
    weather: {
        title: 'Play Tennis?',
        inputs: [
            { label: 'Weather Outlook', min: 0, max: 10, unit: '', 
              display: (v) => v < 3 ? '☀️ Sunny' : v < 7 ? '☁️ Overcast' : '🌧️ Rainy' },
            { label: 'Temperature (°C)', min: 10, max: 40, unit: '°C',
              display: (v) => `${Math.round(v * 3 + 10)}°C` },
            { label: 'Humidity (%)', min: 30, max: 95, unit: '%',
              display: (v) => `${Math.round(v * 6.5 + 30)}%` }
        ],
        tree: (v1, v2, v3) => {
            // v1: outlook (0-2=sunny, 3-6=overcast, 7-10=rainy)
            // v2: temperature (10-40°C)
            // v3: humidity (30-95%)
            
            const temp = v2 * 3 + 10;
            const humidity = v3 * 6.5 + 30;
            
            const path = [];
            let decision;
            
            // Root: Check outlook
            if (v1 >= 3 && v1 <= 6) {
                // Overcast - always play!
                path.push('🌥️ Outlook = Overcast');
                path.push('✅ Overcast weather is perfect!');
                decision = true;
            } else if (v1 < 3) {
                // Sunny - check humidity
                path.push('☀️ Outlook = Sunny');
                if (humidity <= 70) {
                    path.push(`💧 Humidity = ${Math.round(humidity)}% (Low)`);
                    path.push('✅ Not too humid, great for tennis!');
                    decision = true;
                } else {
                    path.push(`💧 Humidity = ${Math.round(humidity)}% (High)`);
                    path.push('❌ Too humid to play comfortably');
                    decision = false;
                }
            } else {
                // Rainy - check temperature
                path.push('🌧️ Outlook = Rainy');
                if (temp >= 20) {
                    path.push(`🌡️ Temperature = ${Math.round(temp)}°C (Mild)`);
                    path.push('✅ Light rain but warm enough!');
                    decision = true;
                } else {
                    path.push(`🌡️ Temperature = ${Math.round(temp)}°C (Cold)`);
                    path.push('❌ Too cold and rainy');
                    decision = false;
                }
            }
            
            return { decision, path };
        },
        explanation: 'This tree decides whether conditions are good for playing tennis based on weather outlook, temperature, and humidity. Overcast weather is always good, sunny weather depends on humidity, and rainy weather depends on temperature.'
    },
    
    loan: {
        title: 'Loan Approval',
        inputs: [
            { label: 'Credit Score', min: 300, max: 850, unit: '',
              display: (v) => `${Math.round(v * 55 + 300)}` },
            { label: 'Annual Income ($K)', min: 20, max: 200, unit: 'K',
              display: (v) => `$${Math.round(v * 18 + 20)}K` },
            { label: 'Debt-to-Income Ratio', min: 0, max: 50, unit: '%',
              display: (v) => `${Math.round(v * 5)}%` }
        ],
        tree: (v1, v2, v3) => {
            const credit = v1 * 55 + 300;
            const income = v2 * 18 + 20;
            const dti = v3 * 5;
            
            const path = [];
            let decision;
            
            // Root: Check credit score
            path.push(`💳 Credit Score = ${Math.round(credit)}`);
            
            if (credit >= 700) {
                path.push('✅ Excellent credit score!');
                // Check debt-to-income
                path.push(`📊 Debt-to-Income = ${Math.round(dti)}%`);
                if (dti <= 35) {
                    path.push('✅ Healthy debt ratio');
                    decision = true;
                } else {
                    path.push('⚠️ High debt ratio');
                    decision = false;
                }
            } else if (credit >= 600) {
                path.push('⚠️ Fair credit score');
                // Check income
                path.push(`💰 Income = $${Math.round(income)}K`);
                if (income >= 75) {
                    path.push('✅ Good income compensates');
                    decision = true;
                } else {
                    path.push('❌ Income too low');
                    decision = false;
                }
            } else {
                path.push('❌ Poor credit score');
                path.push('Loan denied due to credit risk');
                decision = false;
            }
            
            return { decision, path };
        },
        explanation: 'This tree decides loan approval based on credit score, income, and debt-to-income ratio. High credit scores with low debt are approved, fair credit needs high income, and poor credit is rejected.'
    },
    
    health: {
        title: 'Medical Diagnosis',
        inputs: [
            { label: 'Age (years)', min: 18, max: 80, unit: 'yrs',
              display: (v) => `${Math.round(v * 6.2 + 18)} years` },
            { label: 'Blood Pressure', min: 90, max: 180, unit: 'mmHg',
              display: (v) => `${Math.round(v * 9 + 90)} mmHg` },
            { label: 'Cholesterol Level', min: 150, max: 300, unit: 'mg/dL',
              display: (v) => `${Math.round(v * 15 + 150)} mg/dL` }
        ],
        tree: (v1, v2, v3) => {
            const age = v1 * 6.2 + 18;
            const bp = v2 * 9 + 90;
            const cholesterol = v3 * 15 + 150;
            
            const path = [];
            let decision;
            
            // Root: Check blood pressure
            path.push(`🩺 Blood Pressure = ${Math.round(bp)} mmHg`);
            
            if (bp <= 120) {
                path.push('✅ Normal blood pressure');
                // Check cholesterol
                path.push(`🧪 Cholesterol = ${Math.round(cholesterol)} mg/dL`);
                if (cholesterol <= 200) {
                    path.push('✅ Healthy cholesterol level');
                    decision = true;
                } else {
                    path.push('⚠️ High cholesterol - monitor required');
                    decision = false;
                }
            } else if (bp <= 140) {
                path.push('⚠️ Elevated blood pressure');
                // Check age
                path.push(`👤 Age = ${Math.round(age)} years`);
                if (age < 50) {
                    path.push('✅ Young enough to manage with lifestyle');
                    decision = true;
                } else {
                    path.push('⚠️ Age + BP require medical attention');
                    decision = false;
                }
            } else {
                path.push('❌ High blood pressure - hypertension risk');
                path.push('Medical intervention recommended');
                decision = false;
            }
            
            return { decision, path };
        },
        explanation: 'This tree assesses cardiovascular health risk. Normal blood pressure with healthy cholesterol is low risk, elevated BP depends on age, and high BP indicates high risk requiring medical attention.'
    },
    
    hiring: {
        title: 'Job Candidate',
        inputs: [
            { label: 'Years of Experience', min: 0, max: 20, unit: 'yrs',
              display: (v) => `${Math.round(v * 2)} years` },
            { label: 'Education Level', min: 0, max: 10, unit: '',
              display: (v) => v < 3 ? '🎓 Bachelor' : v < 7 ? '🎓 Master' : '🎓 PhD' },
            { label: 'Interview Score', min: 0, max: 100, unit: '/100',
              display: (v) => `${Math.round(v * 10)}/100` }
        ],
        tree: (v1, v2, v3) => {
            const experience = v1 * 2;
            const education = v2;
            const interview = v3 * 10;
            
            const path = [];
            let decision;
            
            // Root: Check experience
            path.push(`💼 Experience = ${Math.round(experience)} years`);
            
            if (experience >= 5) {
                path.push('✅ Experienced candidate');
                // Check interview score
                path.push(`📝 Interview Score = ${Math.round(interview)}/100`);
                if (interview >= 70) {
                    path.push('✅ Strong interview performance');
                    decision = true;
                } else {
                    path.push('❌ Interview performance below threshold');
                    decision = false;
                }
            } else if (experience >= 2) {
                path.push('⚠️ Moderate experience');
                // Check education
                const eduLevel = education < 3 ? 'Bachelor' : education < 7 ? 'Master' : 'PhD';
                path.push(`🎓 Education = ${eduLevel}`);
                if (education >= 7) {
                    path.push('✅ Advanced degree compensates');
                    decision = true;
                } else {
                    path.push('❌ Needs more experience or education');
                    decision = false;
                }
            } else {
                path.push('⚠️ Entry level');
                // Check interview score
                path.push(`📝 Interview Score = ${Math.round(interview)}/100`);
                if (interview >= 85) {
                    path.push('✅ Exceptional interview - worth the risk!');
                    decision = true;
                } else {
                    path.push('❌ Not enough experience or interview score');
                    decision = false;
                }
            }
            
            return { decision, path };
        },
        explanation: 'This tree decides whether to hire a candidate based on experience, education, and interview performance. Experienced candidates need good interviews, moderate experience needs advanced degrees, and entry-level needs exceptional interviews.'
    }
};

// Current state
let currentScenario = 'weather';

// Initialize the demo
function init() {
    setupEventListeners();
    updateScenario('weather');
}

// Setup event listeners
function setupEventListeners() {
    // Scenario buttons
    document.querySelectorAll('.demo-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const scenario = btn.dataset.scenario;
            
            // Update active button
            document.querySelectorAll('.demo-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Update scenario
            updateScenario(scenario);
        });
    });
    
    // Slider inputs
    ['input1', 'input2', 'input3'].forEach(id => {
        const slider = document.getElementById(`${id}Slider`);
        slider.addEventListener('input', updateTree);
    });
}

// Update scenario
function updateScenario(scenarioName) {
    currentScenario = scenarioName;
    const scenario = scenarios[scenarioName];
    
    // Update input labels and ranges
    scenario.inputs.forEach((input, index) => {
        const inputNum = index + 1;
        document.getElementById(`input${inputNum}Label`).textContent = input.label + ':';
        
        const slider = document.getElementById(`input${inputNum}Slider`);
        slider.min = 0;
        slider.max = 10;
        slider.value = 5;
    });
    
    // Update explanation
    document.getElementById('explanationText').textContent = scenario.explanation;
    
    // Update tree visualization
    updateTree();
}

// Update tree visualization and decision
function updateTree() {
    const scenario = scenarios[currentScenario];
    
    // Get slider values
    const v1 = parseFloat(document.getElementById('input1Slider').value);
    const v2 = parseFloat(document.getElementById('input2Slider').value);
    const v3 = parseFloat(document.getElementById('input3Slider').value);
    
    // Update value displays
    document.getElementById('input1Value').textContent = scenario.inputs[0].display(v1);
    document.getElementById('input2Value').textContent = scenario.inputs[1].display(v2);
    document.getElementById('input3Value').textContent = scenario.inputs[2].display(v3);
    
    // Get decision and path
    const result = scenario.tree(v1, v2, v3);
    
    // Update decision box
    const decisionBox = document.getElementById('decisionBox');
    if (result.decision) {
        decisionBox.className = 'decision-box decision-yes';
        decisionBox.textContent = getPositiveMessage(currentScenario);
    } else {
        decisionBox.className = 'decision-box decision-no';
        decisionBox.textContent = getNegativeMessage(currentScenario);
    }
    
    // Update path display
    const pathSteps = document.getElementById('pathSteps');
    pathSteps.innerHTML = result.path.map(step => 
        `<div class="path-step">${step}</div>`
    ).join('');
    
    // Draw tree visualization
    drawTree(result);
}

// Get positive message for scenario
function getPositiveMessage(scenario) {
    const messages = {
        weather: '✅ PLAY TENNIS!',
        loan: '✅ LOAN APPROVED!',
        health: '✅ HEALTHY - LOW RISK',
        hiring: '✅ HIRE CANDIDATE!'
    };
    return messages[scenario];
}

// Get negative message for scenario
function getNegativeMessage(scenario) {
    const messages = {
        weather: '❌ DON\'T PLAY',
        loan: '❌ LOAN DENIED',
        health: '⚠️ RISK DETECTED',
        hiring: '❌ DON\'T HIRE'
    };
    return messages[scenario];
}

// Draw tree visualization
function drawTree(result) {
    const container = document.getElementById('treeContainer');
    const scenario = scenarios[currentScenario];
    
    // Get current values for branching
    const v1 = parseFloat(document.getElementById('input1Slider').value);
    const v2 = parseFloat(document.getElementById('input2Slider').value);
    const v3 = parseFloat(document.getElementById('input3Slider').value);
    
    // Build tree structure based on scenario
    let treeHTML = '';
    
    if (currentScenario === 'weather') {
        // Weather tree
        const outlook = v1 < 3 ? 'Sunny' : v1 < 7 ? 'Overcast' : 'Rainy';
        const humidity = v3 * 6.5 + 30;
        const temp = v2 * 3 + 10;
        
        treeHTML = `
            <div class="tree-node decision">
                🌤️ Outlook?<br>
                <small>${outlook}</small>
            </div>
        `;
        
        if (v1 >= 3 && v1 <= 6) {
            // Overcast path
            treeHTML += `
                <div style="text-align: center; margin: 10px 0; color: #667eea; font-weight: bold;">
                    ⬇️ Overcast
                </div>
                <div class="tree-node leaf-yes">
                    ✅ PLAY!
                </div>
            `;
        } else if (v1 < 3) {
            // Sunny path
            treeHTML += `
                <div style="text-align: center; margin: 10px 0; color: #667eea; font-weight: bold;">
                    ⬇️ Sunny
                </div>
                <div class="tree-node decision">
                    💧 Humidity?<br>
                    <small>${Math.round(humidity)}%</small>
                </div>
            `;
            if (humidity <= 70) {
                treeHTML += `
                    <div style="text-align: center; margin: 10px 0; color: #11998e; font-weight: bold;">
                        ⬇️ ≤ 70%
                    </div>
                    <div class="tree-node leaf-yes">
                        ✅ PLAY!
                    </div>
                `;
            } else {
                treeHTML += `
                    <div style="text-align: center; margin: 10px 0; color: #ee0979; font-weight: bold;">
                        ⬇️ > 70%
                    </div>
                    <div class="tree-node leaf-no">
                        ❌ DON'T PLAY
                    </div>
                `;
            }
        } else {
            // Rainy path
            treeHTML += `
                <div style="text-align: center; margin: 10px 0; color: #667eea; font-weight: bold;">
                    ⬇️ Rainy
                </div>
                <div class="tree-node decision">
                    🌡️ Temperature?<br>
                    <small>${Math.round(temp)}°C</small>
                </div>
            `;
            if (temp >= 20) {
                treeHTML += `
                    <div style="text-align: center; margin: 10px 0; color: #11998e; font-weight: bold;">
                        ⬇️ ≥ 20°C
                    </div>
                    <div class="tree-node leaf-yes">
                        ✅ PLAY!
                    </div>
                `;
            } else {
                treeHTML += `
                    <div style="text-align: center; margin: 10px 0; color: #ee0979; font-weight: bold;">
                        ⬇️ < 20°C
                    </div>
                    <div class="tree-node leaf-no">
                        ❌ DON'T PLAY
                    </div>
                `;
            }
        }
    } else {
        // Generic tree for other scenarios
        treeHTML = `
            <div class="tree-node decision">
                📊 ${scenario.inputs[0].label}<br>
                <small>${scenario.inputs[0].display(v1)}</small>
            </div>
            <div style="text-align: center; margin: 15px 0; color: #667eea; font-weight: bold;">
                ⬇️
            </div>
            <div class="tree-node decision">
                📊 ${scenario.inputs[1].label} / ${scenario.inputs[2].label}<br>
                <small>${scenario.inputs[1].display(v2)} / ${scenario.inputs[2].display(v3)}</small>
            </div>
            <div style="text-align: center; margin: 15px 0; color: #667eea; font-weight: bold;">
                ⬇️
            </div>
            <div class="tree-node ${result.decision ? 'leaf-yes' : 'leaf-no'}">
                ${result.decision ? '✅ APPROVED' : '❌ DENIED'}
            </div>
        `;
    }
    
    container.innerHTML = treeHTML;
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', init);
