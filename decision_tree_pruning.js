// Decision Tree Pruning Interactive Visualization

class TreeNode {
    constructor(id, feature = null, threshold = null, value = null, depth = 0) {
        this.id = id;
        this.feature = feature;
        this.threshold = threshold;
        this.value = value;
        this.depth = depth;
        this.left = null;
        this.right = null;
        this.samples = 0;
        this.impurity = 0;
        this.isPruned = false;
    }
}

class DecisionTree {
    constructor(maxDepth = 5, minSamples = 5) {
        this.maxDepth = maxDepth;
        this.minSamples = minSamples;
        this.root = null;
        this.nodeCounter = 0;
    }

    buildTree(X, y, depth = 0) {
        const n_samples = X.length;
        const n_features = X[0].length;
        
        // Calculate impurity
        const classes = [...new Set(y)];
        const impurity = this.calculateGini(y);
        
        // Create node
        const node = new TreeNode(this.nodeCounter++, null, null, null, depth);
        node.samples = n_samples;
        node.impurity = impurity;
        
        // Stopping conditions
        if (depth >= this.maxDepth || n_samples < this.minSamples || classes.length === 1) {
            node.value = this.mostCommonClass(y);
            return node;
        }
        
        // Find best split
        const bestSplit = this.findBestSplit(X, y, n_features);
        
        if (!bestSplit) {
            node.value = this.mostCommonClass(y);
            return node;
        }
        
        // Split the data
        const [leftIndices, rightIndices] = this.splitData(X, bestSplit.feature, bestSplit.threshold);
        
        if (leftIndices.length === 0 || rightIndices.length === 0) {
            node.value = this.mostCommonClass(y);
            return node;
        }
        
        node.feature = bestSplit.feature;
        node.threshold = bestSplit.threshold;
        
        // Build subtrees
        const X_left = leftIndices.map(i => X[i]);
        const y_left = leftIndices.map(i => y[i]);
        const X_right = rightIndices.map(i => X[i]);
        const y_right = rightIndices.map(i => y[i]);
        
        node.left = this.buildTree(X_left, y_left, depth + 1);
        node.right = this.buildTree(X_right, y_right, depth + 1);
        
        return node;
    }
    
    calculateGini(y) {
        const classes = [...new Set(y)];
        const n_samples = y.length;
        let gini = 1.0;
        
        for (const cls of classes) {
            const p = y.filter(val => val === cls).length / n_samples;
            gini -= p * p;
        }
        
        return gini;
    }
    
    mostCommonClass(y) {
        const counts = {};
        for (const val of y) {
            counts[val] = (counts[val] || 0) + 1;
        }
        return Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b);
    }
    
    findBestSplit(X, y, n_features) {
        let bestGain = -1;
        let bestSplit = null;
        
        for (let feature = 0; feature < n_features; feature++) {
            const values = X.map(row => row[feature]);
            const uniqueValues = [...new Set(values)].sort((a, b) => a - b);
            
            for (let i = 0; i < uniqueValues.length - 1; i++) {
                const threshold = (uniqueValues[i] + uniqueValues[i + 1]) / 2;
                const [leftIndices, rightIndices] = this.splitData(X, feature, threshold);
                
                if (leftIndices.length === 0 || rightIndices.length === 0) continue;
                
                const y_left = leftIndices.map(i => y[i]);
                const y_right = rightIndices.map(i => y[i]);
                
                const gain = this.informationGain(y, y_left, y_right);
                
                if (gain > bestGain) {
                    bestGain = gain;
                    bestSplit = { feature, threshold };
                }
            }
        }
        
        return bestSplit;
    }
    
    splitData(X, feature, threshold) {
        const leftIndices = [];
        const rightIndices = [];
        
        for (let i = 0; i < X.length; i++) {
            if (X[i][feature] <= threshold) {
                leftIndices.push(i);
            } else {
                rightIndices.push(i);
            }
        }
        
        return [leftIndices, rightIndices];
    }
    
    informationGain(parent, left, right) {
        const n = parent.length;
        const n_left = left.length;
        const n_right = right.length;
        
        const parentGini = this.calculateGini(parent);
        const leftGini = this.calculateGini(left);
        const rightGini = this.calculateGini(right);
        
        return parentGini - (n_left / n * leftGini + n_right / n * rightGini);
    }
}

// Tree Visualization
function visualizeTree(node, svgId, showPruned = false, fastMode = false) {
    const svg = d3.select(`#${svgId}`);
    svg.selectAll("*").remove();
    
    const width = svg.node().getBoundingClientRect().width;
    const height = 600;
    const transitionDuration = fastMode ? 150 : 500;
    
    const g = svg.append("g")
        .attr("transform", "translate(40,30)");
    
    const treeData = convertToD3Tree(node);
    const treeLayout = d3.tree().size([width - 100, height - 60]);
    const root = d3.hierarchy(treeData);
    
    treeLayout(root);
    
    // Draw links
    g.selectAll(".link")
        .data(root.links())
        .enter()
        .append("path")
        .attr("class", "link")
        .attr("d", d3.linkVertical()
            .x(d => d.x)
            .y(d => d.y))
        .style("opacity", 0)
        .transition()
        .duration(transitionDuration)
        .style("opacity", 1);
    
    // Draw nodes
    const nodes = g.selectAll(".node")
        .data(root.descendants())
        .enter()
        .append("g")
        .attr("class", "node")
        .attr("transform", d => `translate(${d.x},${d.y})`)
        .style("opacity", 0);
    
    nodes.transition()
        .duration(transitionDuration)
        .delay((d, i) => fastMode ? 0 : i * 30)
        .style("opacity", 1);
    
    nodes.append("circle")
        .attr("r", d => d.data.value !== null ? 16 : 14)
        .attr("fill", d => {
            if (d.data.value !== null) {
                // Leaf node
                return d.data.value === '0' ? "#ff6b6b" : "#51cf66";
            } else {
                // Internal node
                return "#4dabf7";
            }
        })
        .attr("stroke", d => {
            if (d.data.value !== null) {
                return d.data.value === '0' ? "#c92a2a" : "#2b8a3e";
            } else {
                return "#1971c2";
            }
        })
        .attr("stroke-width", 3);
    
    // Add labels
    nodes.append("text")
        .attr("dy", d => d.data.value !== null ? "0.35em" : "-2em")
        .attr("text-anchor", "middle")
        .text(d => {
            if (d.data.value !== null) {
                return `Class ${d.data.value}`;
            } else {
                return `Feature X${d.data.feature}`;
            }
        })
        .style("fill", d => d.data.value !== null ? "white" : "#333")
        .style("font-weight", "bold")
        .style("font-size", "13px");
    
    // Add threshold for internal nodes
    nodes.filter(d => d.data.value === null)
        .append("text")
        .attr("dy", "1.2em")
        .attr("text-anchor", "middle")
        .text(d => `≤ ${d.data.threshold.toFixed(2)}`)
        .style("fill", "#666")
        .style("font-size", "11px")
        .style("font-weight", "600");
}

function convertToD3Tree(node) {
    if (!node) return null;
    
    const d3Node = {
        feature: node.feature,
        threshold: node.threshold,
        value: node.value,
        samples: node.samples,
        impurity: node.impurity,
        isPruned: node.isPruned,
        children: []
    };
    
    // Only add children if they exist and node is not a leaf
    if (node.value === null) {
        if (node.left) {
            d3Node.children.push(convertToD3Tree(node.left));
        }
        if (node.right) {
            d3Node.children.push(convertToD3Tree(node.right));
        }
    }
    
    return d3Node;
}

// Simple pruning by complexity parameter
function pruneTree(node, pruningLevel) {
    if (!node || node.value !== null) {
        return node;
    }
    
    // Recursively prune children first
    if (node.left) {
        node.left = pruneTree(node.left, pruningLevel);
    }
    if (node.right) {
        node.right = pruneTree(node.right, pruningLevel);
    }
    
    // Check if both children are leaves now
    const leftIsLeaf = node.left && node.left.value !== null;
    const rightIsLeaf = node.right && node.right.value !== null;
    
    if (leftIsLeaf && rightIsLeaf) {
        // Calculate information gain
        const parentGini = node.impurity;
        const leftGini = node.left.impurity;
        const rightGini = node.right.impurity;
        const n = node.samples;
        const n_left = node.left.samples;
        const n_right = node.right.samples;
        
        const weightedChildGini = (n_left / n) * leftGini + (n_right / n) * rightGini;
        const gain = parentGini - weightedChildGini;
        
        // Prune if gain is less than threshold
        const threshold = 0.01 * (pruningLevel / 10); // 0 to 0.01
        
        if (gain < threshold) {
            // Merge to leaf - take majority class
            node.value = node.left.samples >= node.right.samples ? node.left.value : node.right.value;
            node.left = null;
            node.right = null;
        }
    }
    
    return node;
}

function cloneTree(node) {
    if (!node) return null;
    
    const cloned = new TreeNode(
        node.id,
        node.feature,
        node.threshold,
        node.value,
        node.depth
    );
    
    cloned.samples = node.samples;
    cloned.impurity = node.impurity;
    cloned.isPruned = node.isPruned;
    
    if (node.left) {
        cloned.left = cloneTree(node.left);
    }
    if (node.right) {
        cloned.right = cloneTree(node.right);
    }
    
    return cloned;
}

// Limit tree depth by converting deep nodes to leaves
function limitDepth(node, maxDepth, currentDepth = 0) {
    if (!node) return null;
    if (node.value !== null) return node; // Already a leaf
    
    // If at max depth, convert to leaf
    if (currentDepth >= maxDepth) {
        node.value = getMajorityClassFromSubtree(node);
        node.left = null;
        node.right = null;
        return node;
    }
    
    // Recursively process children
    if (node.left) {
        node.left = limitDepth(node.left, maxDepth, currentDepth + 1);
    }
    if (node.right) {
        node.right = limitDepth(node.right, maxDepth, currentDepth + 1);
    }
    
    return node;
}

// Prune nodes with too few samples
function pruneSmallNodes(node, minSamples) {
    if (!node) return null;
    if (node.value !== null) return node; // Already a leaf
    
    // Prune children first
    if (node.left) {
        node.left = pruneSmallNodes(node.left, minSamples);
    }
    if (node.right) {
        node.right = pruneSmallNodes(node.right, minSamples);
    }
    
    // If both children exist and are leaves with small samples
    if (node.left && node.right) {
        const leftIsLeaf = node.left.value !== null;
        const rightIsLeaf = node.right.value !== null;
        
        if (leftIsLeaf && rightIsLeaf) {
            const totalSamples = node.left.samples + node.right.samples;
            if (totalSamples < minSamples) {
                // Merge into single leaf
                node.value = node.left.samples >= node.right.samples ? node.left.value : node.right.value;
                node.left = null;
                node.right = null;
            }
        }
    }
    
    return node;
}

// Get majority class from entire subtree
function getMajorityClassFromSubtree(node) {
    if (!node) return '0';
    if (node.value !== null) return node.value;
    
    const counts = {'0': 0, '1': 0};
    collectLeafCounts(node, counts);
    
    return counts['1'] > counts['0'] ? '1' : '0';
}

function collectLeafCounts(node, counts) {
    if (!node) return;
    
    if (node.value !== null) {
        counts[node.value] = (counts[node.value] || 0) + node.samples;
        return;
    }
    
    collectLeafCounts(node.left, counts);
    collectLeafCounts(node.right, counts);
}

// Tree Metrics
function getTreeDepth(node) {
    if (!node || node.value !== null) return 0;
    return 1 + Math.max(
        node.left ? getTreeDepth(node.left) : 0,
        node.right ? getTreeDepth(node.right) : 0
    );
}

function countNodes(node) {
    if (!node) return 0;
    return 1 + countNodes(node.left) + countNodes(node.right);
}

function calculateAccuracy(node, X, y) {
    let correct = 0;
    for (let i = 0; i < X.length; i++) {
        const prediction = predictSample(node, X[i]);
        if (prediction === y[i]) correct++;
    }
    return (correct / X.length * 100).toFixed(1);
}

function predictSample(node, sample) {
    if (node.value !== null) {
        return node.value;
    }
    
    if (sample[node.feature] <= node.threshold) {
        return node.left ? predictSample(node.left, sample) : node.value;
    } else {
        return node.right ? predictSample(node.right, sample) : node.value;
    }
}

// Data Generation
function generateData(n_samples = 200) {
    const X_train = [];
    const y_train = [];
    const X_test = [];
    const y_test = [];
    
    for (let i = 0; i < n_samples; i++) {
        const x1 = Math.random() * 10;
        const x2 = Math.random() * 10;
        
        // Create non-linear decision boundary with noise
        const noise = (Math.random() - 0.5) * 2;
        const y = (x1 * x1 + x2 * x2 < 50 + noise * 10) ? '0' : '1';
        
        if (i < n_samples * 0.7) {
            X_train.push([x1, x2]);
            y_train.push(y);
        } else {
            X_test.push([x1, x2]);
            y_test.push(y);
        }
    }
    
    return { X_train, y_train, X_test, y_test };
}

// Global variables
let unprunedTree = null;
let prunedTree = null;
let currentData = null;

// Initialize
function init() {
    // Load D3.js
    const script = document.createElement('script');
    script.src = 'https://d3js.org/d3.v7.min.js';
    script.onload = function() {
        generateNewTree();
        
        // Set up all sliders
        const alphaSlider = document.getElementById('alphaSlider');
        alphaSlider.addEventListener('input', function() {
            document.getElementById('alphaValue').textContent = this.value;
            updatePruning();
        });
        
        const maxDepthSlider = document.getElementById('maxDepthSlider');
        maxDepthSlider.addEventListener('input', function() {
            document.getElementById('maxDepthValue').textContent = this.value;
            updatePruning();
        });
        
        const minSamplesSlider = document.getElementById('minSamplesSlider');
        minSamplesSlider.addEventListener('input', function() {
            document.getElementById('minSamplesValue').textContent = this.value;
            updatePruning();
        });
        
        const minImpuritySlider = document.getElementById('minImpuritySlider');
        minImpuritySlider.addEventListener('input', function() {
            const value = (parseInt(this.value) / 1000).toFixed(2);
            document.getElementById('minImpurityValue').textContent = value;
            updatePruning();
        });
    };
    document.head.appendChild(script);
}

function generateNewTree() {
    // Generate new data
    currentData = generateData(200);
    
    // Build unpruned tree - build it deep initially
    const tree = new DecisionTree(maxDepth = 8, minSamples = 2);
    unprunedTree = tree.buildTree(currentData.X_train, currentData.y_train);
    
    // Update visualization
    updatePruning();
}

function updatePruning(fastMode = false) {
    const alpha = parseInt(document.getElementById('alphaSlider').value);
    const maxDepth = parseInt(document.getElementById('maxDepthSlider').value);
    const minSamples = parseInt(document.getElementById('minSamplesSlider').value);
    const minImpurity = parseInt(document.getElementById('minImpuritySlider').value);
    
    // Clone tree for pruning
    prunedTree = cloneTree(unprunedTree);
    
    // Apply pruning in stages
    // 1. Limit depth first (hard constraint)
    prunedTree = limitDepth(prunedTree, maxDepth);
    
    // 2. Remove small nodes
    if (minSamples > 3) {
        prunedTree = pruneSmallNodes(prunedTree, minSamples);
    }
    
    // 3. Apply cost-complexity pruning
    if (alpha > 0) {
        prunedTree = pruneTree(prunedTree, alpha);
    }
    
    // Visualize both trees
    visualizeTree(unprunedTree, 'unprunedTree', false, fastMode);
    visualizeTree(prunedTree, 'prunedTree', true, fastMode);
    
    // Update metrics
    updateMetrics();
}

function updateMetrics() {
    if (!unprunedTree || !prunedTree || !currentData) return;
    
    // Calculate metrics for both trees
    const unprunedDepth = getTreeDepth(unprunedTree);
    const prunedDepth = getTreeDepth(prunedTree);
    const unprunedNodes = countNodes(unprunedTree);
    const prunedNodes = countNodes(prunedTree);
    
    const unprunedTrainAcc = calculateAccuracy(unprunedTree, currentData.X_train, currentData.y_train);
    const prunedTrainAcc = calculateAccuracy(prunedTree, currentData.X_train, currentData.y_train);
    const unprunedTestAcc = calculateAccuracy(unprunedTree, currentData.X_test, currentData.y_test);
    const prunedTestAcc = calculateAccuracy(prunedTree, currentData.X_test, currentData.y_test);
    
    // Update display
    document.getElementById('depthValue').textContent = prunedDepth;
    document.getElementById('depthComp').textContent = `Was ${unprunedDepth}`;
    
    document.getElementById('nodesValue').textContent = prunedNodes;
    document.getElementById('nodesComp').textContent = `Was ${unprunedNodes}`;
    
    document.getElementById('trainAccValue').textContent = prunedTrainAcc + '%';
    document.getElementById('trainComp').textContent = `Was ${unprunedTrainAcc}%`;
    
    document.getElementById('testAccValue').textContent = prunedTestAcc + '%';
    document.getElementById('testComp').textContent = `Was ${unprunedTestAcc}%`;
    
    // Color code test accuracy
    const testAccCard = document.getElementById('testAccValue').parentElement;
    if (parseFloat(prunedTestAcc) > parseFloat(unprunedTestAcc)) {
        testAccCard.style.background = 'linear-gradient(135deg, #51cf66, #37b24d)';
    } else if (parseFloat(prunedTestAcc) < parseFloat(unprunedTestAcc)) {
        testAccCard.style.background = 'linear-gradient(135deg, #ff6b6b, #ee5a6f)';
    } else {
        testAccCard.style.background = 'linear-gradient(135deg, #667eea, #764ba2)';
    }
}

async function animatePruning() {
    const slider = document.getElementById('pruningSlider');
    const button = event.target;
    
    // Disable button during animation
    button.disabled = true;
    button.style.opacity = '0.6';
    button.style.cursor = 'not-allowed';
    
    const startValue = 0;
    const endValue = 8;
    const steps = 20;
    const delay = 200;
    
    for (let i = 0; i <= steps; i++) {
        const value = startValue + (endValue - startValue) * (i / steps);
        slider.value = value.toFixed(1);
        document.getElementById('pruningValue').textContent = Math.round(value);
        updatePruning(true); // Use fast mode during animation
        
        // Wait for animation delay
        await new Promise(resolve => setTimeout(resolve, delay));
    }
    
    // Re-enable button
    button.disabled = false;
    button.style.opacity = '1';
    button.style.cursor = 'pointer';
}

// Initialize when page loads
window.addEventListener('load', init);
