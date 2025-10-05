// Real Decision Tree vs Random Forest Implementation
// Actual ML algorithms with real calculations

class RealDecisionTree {
    constructor(maxDepth = 5, minSamplesSplit = 10, criterion = 'gini') {
        this.maxDepth = maxDepth;
        this.minSamplesSplit = minSamplesSplit;
        this.criterion = criterion;
        this.root = null;
        this.nodeCount = 0;
        this.leafCount = 0;
        this.actualDepth = 0;
    }

    // Calculate Gini impurity
    calculateGini(classes) {
        if (classes.length === 0) return 0;
        
        const counts = {};
        classes.forEach(cls => counts[cls] = (counts[cls] || 0) + 1);
        
        const total = classes.length;
        let gini = 1.0;
        
        Object.values(counts).forEach(count => {
            const prob = count / total;
            gini -= prob * prob;
        });
        
        return gini;
    }

    // Calculate entropy for information gain
    calculateEntropy(classes) {
        if (classes.length === 0) return 0;
        
        const counts = {};
        classes.forEach(cls => counts[cls] = (counts[cls] || 0) + 1);
        
        const total = classes.length;
        let entropy = 0;
        
        Object.values(counts).forEach(count => {
            if (count > 0) {
                const prob = count / total;
                entropy -= prob * Math.log2(prob);
            }
        });
        
        return entropy;
    }

    // Calculate impurity based on criterion
    calculateImpurity(classes) {
        return this.criterion === 'gini' ? 
            this.calculateGini(classes) : 
            this.calculateEntropy(classes);
    }

    // Find best split for a feature
    findBestSplit(X, y) {
        let bestFeature = null;
        let bestThreshold = null;
        let bestImpurityReduction = -1;
        let bestLeftIndices = null;
        let bestRightIndices = null;

        const numFeatures = X[0].length;
        const currentImpurity = this.calculateImpurity(y);

        // Try each feature
        for (let featureIdx = 0; featureIdx < numFeatures; featureIdx++) {
            // Get unique values for this feature
            const featureValues = X.map(row => row[featureIdx]);
            const uniqueValues = [...new Set(featureValues)].sort((a, b) => a - b);

            // Try each threshold between unique values
            for (let i = 0; i < uniqueValues.length - 1; i++) {
                const threshold = (uniqueValues[i] + uniqueValues[i + 1]) / 2;

                // Split data based on threshold
                const leftIndices = [];
                const rightIndices = [];

                X.forEach((row, idx) => {
                    if (row[featureIdx] <= threshold) {
                        leftIndices.push(idx);
                    } else {
                        rightIndices.push(idx);
                    }
                });

                if (leftIndices.length === 0 || rightIndices.length === 0) continue;

                // Calculate weighted impurity after split
                const leftY = leftIndices.map(idx => y[idx]);
                const rightY = rightIndices.map(idx => y[idx]);

                const leftImpurity = this.calculateImpurity(leftY);
                const rightImpurity = this.calculateImpurity(rightY);

                const totalSamples = y.length;
                const weightedImpurity = 
                    (leftIndices.length / totalSamples) * leftImpurity +
                    (rightIndices.length / totalSamples) * rightImpurity;

                const impurityReduction = currentImpurity - weightedImpurity;

                if (impurityReduction > bestImpurityReduction) {
                    bestImpurityReduction = impurityReduction;
                    bestFeature = featureIdx;
                    bestThreshold = threshold;
                    bestLeftIndices = leftIndices;
                    bestRightIndices = rightIndices;
                }
            }
        }

        return {
            feature: bestFeature,
            threshold: bestThreshold,
            impurityReduction: bestImpurityReduction,
            leftIndices: bestLeftIndices,
            rightIndices: bestRightIndices
        };
    }

    // Build decision tree recursively
    buildTree(X, y, depth = 0) {
        this.nodeCount++;
        
        if (depth > this.actualDepth) {
            this.actualDepth = depth;
        }

        // Check stopping criteria
        if (depth >= this.maxDepth || 
            y.length < this.minSamplesSplit ||
            new Set(y).size === 1) {
            
            this.leafCount++;
            
            // Return leaf node with majority class
            const counts = {};
            y.forEach(cls => counts[cls] = (counts[cls] || 0) + 1);
            const majorityClass = Object.keys(counts).reduce((a, b) => 
                counts[a] > counts[b] ? a : b);
            
            return {
                isLeaf: true,
                prediction: majorityClass,
                samples: y.length,
                impurity: this.calculateImpurity(y),
                classDistribution: counts,
                depth: depth
            };
        }

        // Find best split
        const split = this.findBestSplit(X, y);
        
        if (split.feature === null || split.impurityReduction <= 0) {
            // Can't find good split, create leaf
            this.leafCount++;
            
            const counts = {};
            y.forEach(cls => counts[cls] = (counts[cls] || 0) + 1);
            const majorityClass = Object.keys(counts).reduce((a, b) => 
                counts[a] > counts[b] ? a : b);
            
            return {
                isLeaf: true,
                prediction: majorityClass,
                samples: y.length,
                impurity: this.calculateImpurity(y),
                classDistribution: counts,
                depth: depth
            };
        }

        // Create internal node and recursively build children
        const leftX = split.leftIndices.map(idx => X[idx]);
        const leftY = split.leftIndices.map(idx => y[idx]);
        const rightX = split.rightIndices.map(idx => X[idx]);
        const rightY = split.rightIndices.map(idx => y[idx]);

        return {
            isLeaf: false,
            feature: split.feature,
            threshold: split.threshold,
            impurityReduction: split.impurityReduction,
            samples: y.length,
            impurity: this.calculateImpurity(y),
            depth: depth,
            left: this.buildTree(leftX, leftY, depth + 1),
            right: this.buildTree(rightX, rightY, depth + 1)
        };
    }

    // Train the decision tree
    fit(X, y) {
        this.nodeCount = 0;
        this.leafCount = 0;
        this.actualDepth = 0;
        this.root = this.buildTree(X, y);
        return this;
    }

    // Make prediction for a single sample
    predictSample(x, node = null) {
        if (node === null) node = this.root;
        if (!node) return null;

        if (node.isLeaf) {
            return node.prediction;
        }

        if (x[node.feature] <= node.threshold) {
            return this.predictSample(x, node.left);
        } else {
            return this.predictSample(x, node.right);
        }
    }

    // Make predictions for multiple samples
    predict(X) {
        return X.map(x => this.predictSample(x));
    }

    // Get feature importance
    getFeatureImportance(numFeatures) {
        const importance = new Array(numFeatures).fill(0);
        
        const calculateImportance = (node) => {
            if (!node || node.isLeaf) return;
            
            const impurityReduction = node.impurityReduction * node.samples;
            importance[node.feature] += impurityReduction;
            
            calculateImportance(node.left);
            calculateImportance(node.right);
        };
        
        calculateImportance(this.root);
        
        // Normalize importance
        const totalImportance = importance.reduce((sum, imp) => sum + imp, 0);
        if (totalImportance > 0) {
            return importance.map(imp => imp / totalImportance);
        }
        
        return importance;
    }
}

class RealRandomForest {
    constructor(numTrees = 10, maxDepth = 5, minSamplesSplit = 10, 
                maxFeatures = 'sqrt', bootstrapSample = 1.0, criterion = 'gini', randomSeed = null) {
        this.numTrees = numTrees;
        this.maxDepth = maxDepth;
        this.minSamplesSplit = minSamplesSplit;
        this.maxFeatures = maxFeatures;
        this.bootstrapSampleRatio = bootstrapSample;
        this.criterion = criterion;
        this.trees = [];
        this.featureSubsets = [];
        this.oobScores = [];
        this.randomSeed = randomSeed;
        
        // Initialize seeded random number generator
        if (randomSeed !== null) {
            this.rng = this.seededRandom(randomSeed);
        } else {
            this.rng = Math.random;
        }
    }

    // Seeded random number generator
    seededRandom(seed) {
        let state = seed;
        return function() {
            state = (state * 1103515245 + 12345) & 0x7fffffff;
            return state / 0x7fffffff;
        };
    }

    // Bootstrap sampling with replacement
    createBootstrapSample(X, y, sampleRatio = 1.0) {
        const n = X.length;
        const sampleSize = Math.floor(n * sampleRatio);
        const indices = [];
        const oobIndices = new Set(Array.from({length: n}, (_, i) => i));

        // Sample with replacement using seeded random
        for (let i = 0; i < sampleSize; i++) {
            const idx = Math.floor(this.rng() * n);
            indices.push(idx);
            oobIndices.delete(idx);
        }

        const bootstrapX = indices.map(idx => X[idx]);
        const bootstrapY = indices.map(idx => y[idx]);
        const oobX = Array.from(oobIndices).map(idx => X[idx]);
        const oobY = Array.from(oobIndices).map(idx => y[idx]);

        return {
            X: bootstrapX,
            y: bootstrapY,
            oobX: oobX,
            oobY: oobY,
            oobIndices: Array.from(oobIndices)
        };
    }

    // Select random subset of features
    selectFeatures(numFeatures) {
        let maxFeaturesToUse;
        
        if (this.maxFeatures === 'sqrt') {
            maxFeaturesToUse = Math.floor(Math.sqrt(numFeatures));
        } else if (this.maxFeatures === 'log2') {
            maxFeaturesToUse = Math.floor(Math.log2(numFeatures));
        } else if (this.maxFeatures === 'all') {
            maxFeaturesToUse = numFeatures;
        } else if (typeof this.maxFeatures === 'number' && this.maxFeatures < 1) {
            maxFeaturesToUse = Math.floor(numFeatures * this.maxFeatures);
        } else {
            maxFeaturesToUse = Math.floor(Math.sqrt(numFeatures));
        }

        // For very small feature sets (<=3), use all features to avoid too much restriction
        if (numFeatures <= 3) {
            maxFeaturesToUse = numFeatures;
        } else {
            // Ensure at least 2 features for better performance (or all if fewer than 2)
            maxFeaturesToUse = Math.max(Math.min(2, numFeatures), Math.min(maxFeaturesToUse, numFeatures));
        }

        // Randomly select features using seeded random
        const allFeatures = Array.from({length: numFeatures}, (_, i) => i);
        const selectedFeatures = [];
        
        while (selectedFeatures.length < maxFeaturesToUse && allFeatures.length > 0) {
            const randomIdx = Math.floor(this.rng() * allFeatures.length);
            selectedFeatures.push(allFeatures.splice(randomIdx, 1)[0]);
        }

        return selectedFeatures.sort((a, b) => a - b);
    }

    // Train the random forest
    fit(X, y) {
        this.trees = [];
        this.featureSubsets = [];
        this.oobScores = [];
        
        const numFeatures = X[0].length;

        for (let i = 0; i < this.numTrees; i++) {
            // Bootstrap sampling
            const bootstrap = this.createBootstrapSample(X, y, this.bootstrapSampleRatio);
            
            // Feature selection
            const selectedFeatures = this.selectFeatures(numFeatures);
            this.featureSubsets.push(selectedFeatures);

            // Extract selected features from bootstrap sample
            const bootstrapXSelected = bootstrap.X.map(row => 
                selectedFeatures.map(featureIdx => row[featureIdx]));

            // Train decision tree on bootstrap sample with selected features
            const tree = new RealDecisionTree(
                this.maxDepth, 
                this.minSamplesSplit, 
                this.criterion
            );
            
            tree.fit(bootstrapXSelected, bootstrap.y);
            this.trees.push(tree);

            // Calculate OOB score if we have OOB samples
            if (bootstrap.oobX.length > 0) {
                const oobXSelected = bootstrap.oobX.map(row => 
                    selectedFeatures.map(featureIdx => row[featureIdx]));
                
                const oobPredictions = tree.predict(oobXSelected);
                const oobAccuracy = oobPredictions.reduce((acc, pred, idx) => 
                    acc + (pred == bootstrap.oobY[idx] ? 1 : 0), 0) / bootstrap.oobY.length;
                
                this.oobScores.push(oobAccuracy);
            } else {
                this.oobScores.push(0);
            }
        }

        return this;
    }

    // Make prediction for a single sample
    predictSample(x) {
        const predictions = this.trees.map((tree, idx) => {
            const selectedFeatures = this.featureSubsets[idx];
            const xSelected = selectedFeatures.map(featureIdx => x[featureIdx]);
            return tree.predictSample(xSelected);
        });

        // Majority voting
        const votes = {};
        predictions.forEach(pred => {
            votes[pred] = (votes[pred] || 0) + 1;
        });

        return Object.keys(votes).reduce((a, b) => 
            votes[a] > votes[b] ? a : b);
    }

    // Make predictions for multiple samples
    predict(X) {
        return X.map(x => this.predictSample(x));
    }

    // Get prediction probabilities
    predictProba(X) {
        return X.map(x => {
            const predictions = this.trees.map((tree, idx) => {
                const selectedFeatures = this.featureSubsets[idx];
                const xSelected = selectedFeatures.map(featureIdx => x[featureIdx]);
                return tree.predictSample(xSelected);
            });

            const votes = {};
            predictions.forEach(pred => {
                votes[pred] = (votes[pred] || 0) + 1;
            });

            const total = predictions.length;
            const probabilities = {};
            Object.keys(votes).forEach(cls => {
                probabilities[cls] = votes[cls] / total;
            });

            return probabilities;
        });
    }

    // Get feature importance (averaged across all trees)
    getFeatureImportance(numFeatures) {
        const importance = new Array(numFeatures).fill(0);
        
        this.trees.forEach((tree, treeIdx) => {
            const selectedFeatures = this.featureSubsets[treeIdx];
            const treeImportance = tree.getFeatureImportance(selectedFeatures.length);
            
            treeImportance.forEach((imp, localIdx) => {
                const globalIdx = selectedFeatures[localIdx];
                importance[globalIdx] += imp / this.numTrees;
            });
        });
        
        return importance;
    }

    // Get average tree statistics
    getTreeStats() {
        const stats = {
            avgDepth: 0,
            avgNodes: 0,
            avgLeaves: 0,
            avgOobScore: 0
        };

        this.trees.forEach((tree, idx) => {
            stats.avgDepth += tree.actualDepth;
            stats.avgNodes += tree.nodeCount;
            stats.avgLeaves += tree.leafCount;
            stats.avgOobScore += this.oobScores[idx];
        });

        stats.avgDepth /= this.numTrees;
        stats.avgNodes /= this.numTrees;
        stats.avgLeaves /= this.numTrees;
        stats.avgOobScore /= this.numTrees;

        return stats;
    }
}

// Data generation utilities
class DataGenerator {
    constructor(seed = 42) {
        this.seed = seed;
        this.rng = this.seededRandom(seed);
    }

    // Seeded random number generator
    seededRandom(seed) {
        let state = seed;
        return function() {
            state = (state * 1103515245 + 12345) & 0x7fffffff;
            return state / 0x7fffffff;
        };
    }

    // Generate synthetic 2D classification data
    generateSynthetic2D(numSamples = 300, numClasses = 3, noise = 0.1) {
        const X = [];
        const y = [];
        
        // Create clusters for each class
        const centers = [];
        for (let i = 0; i < numClasses; i++) {
            centers.push([
                this.rng() * 8 - 4, // x coordinate
                this.rng() * 8 - 4  // y coordinate
            ]);
        }

        const samplesPerClass = Math.floor(numSamples / numClasses);
        
        for (let cls = 0; cls < numClasses; cls++) {
            const center = centers[cls];
            const actualSamples = cls === numClasses - 1 ? 
                numSamples - cls * samplesPerClass : samplesPerClass;
            
            for (let i = 0; i < actualSamples; i++) {
                const x = center[0] + (this.rng() - 0.5) * 2 + (this.rng() - 0.5) * noise * 4;
                const y_coord = center[1] + (this.rng() - 0.5) * 2 + (this.rng() - 0.5) * noise * 4;
                
                X.push([x, y_coord]);
                y.push(cls);
            }
        }

        return { X, y, centers };
    }

    // Generate Iris-like dataset
    generateIris(numSamples = 150) {
        const X = [];
        const y = [];
        
        // Iris-like features: sepal length, sepal width, petal length, petal width
        const classParams = [
            // Setosa
            { means: [5.0, 3.5, 1.4, 0.2], stds: [0.3, 0.3, 0.1, 0.1] },
            // Versicolor  
            { means: [6.0, 2.8, 4.3, 1.3], stds: [0.5, 0.3, 0.4, 0.2] },
            // Virginica
            { means: [6.5, 3.0, 5.5, 2.0], stds: [0.6, 0.3, 0.5, 0.3] }
        ];

        const samplesPerClass = Math.floor(numSamples / 3);

        for (let cls = 0; cls < 3; cls++) {
            const params = classParams[cls];
            const actualSamples = cls === 2 ? numSamples - cls * samplesPerClass : samplesPerClass;

            for (let i = 0; i < actualSamples; i++) {
                const sample = [];
                for (let feature = 0; feature < 4; feature++) {
                    // Box-Muller transform for normal distribution
                    const u1 = this.rng();
                    const u2 = this.rng();
                    const normal = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
                    const value = params.means[feature] + normal * params.stds[feature];
                    sample.push(Math.max(0, value)); // Ensure positive values
                }
                X.push(sample);
                y.push(cls);
            }
        }

        return { X, y };
    }

    // Generate Wine-like dataset
    generateWine(numSamples = 178) {
        const X = [];
        const y = [];
        
        // Wine-like features (13 features)
        const classParams = [
            // Class 0
            { 
                means: [13.7, 2.0, 2.4, 17.0, 106, 2.8, 2.9, 0.29, 1.9, 5.6, 1.0, 3.9, 1065],
                stds: [0.5, 0.3, 0.3, 1.0, 8, 0.3, 0.3, 0.05, 0.3, 0.5, 0.1, 0.3, 100]
            },
            // Class 1
            { 
                means: [12.3, 1.9, 2.2, 20.0, 94, 2.5, 2.3, 0.34, 1.6, 3.0, 1.1, 2.1, 428],
                stds: [0.6, 0.4, 0.2, 2.0, 12, 0.4, 0.3, 0.08, 0.4, 0.8, 0.1, 0.5, 50]
            },
            // Class 2
            { 
                means: [13.2, 3.3, 2.4, 21.0, 99, 1.7, 0.4, 0.43, 1.4, 4.0, 0.9, 1.2, 630],
                stds: [0.4, 0.3, 0.2, 1.5, 15, 0.2, 0.1, 0.10, 0.2, 1.0, 0.1, 0.2, 80]
            }
        ];

        const classDistribution = [59, 71, 48]; // Approximate original distribution

        for (let cls = 0; cls < 3; cls++) {
            const params = classParams[cls];
            const samplesForClass = Math.min(classDistribution[cls], 
                Math.floor(numSamples * classDistribution[cls] / 178));

            for (let i = 0; i < samplesForClass; i++) {
                const sample = [];
                for (let feature = 0; feature < 13; feature++) {
                    const u1 = this.rng();
                    const u2 = this.rng();
                    const normal = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
                    const value = params.means[feature] + normal * params.stds[feature];
                    sample.push(Math.max(0.1, value));
                }
                X.push(sample);
                y.push(cls);
            }
        }

        return { X, y };
    }

    // Generate complex Moons dataset (nonlinear decision boundary)
    generateMoons(numSamples = 300, noise = 0.15) {
        const X = [];
        const y = [];
        const samplesPerClass = Math.floor(numSamples / 2);

        // Generate two interleaving half circles (moons)
        for (let cls = 0; cls < 2; cls++) {
            for (let i = 0; i < samplesPerClass; i++) {
                const angle = (i / samplesPerClass) * Math.PI;
                
                if (cls === 0) {
                    // Upper moon
                    const x1 = Math.cos(angle);
                    const x2 = Math.sin(angle);
                    X.push([
                        x1 + (this.rng() - 0.5) * noise,
                        x2 + (this.rng() - 0.5) * noise
                    ]);
                } else {
                    // Lower moon (inverted and shifted)
                    const x1 = 1 - Math.cos(angle);
                    const x2 = 0.5 - Math.sin(angle);
                    X.push([
                        x1 + (this.rng() - 0.5) * noise,
                        x2 + (this.rng() - 0.5) * noise
                    ]);
                }
                y.push(cls);
            }
        }

        return { X, y };
    }

    // Generate complex Circles dataset (nested circles)
    generateCircles(numSamples = 300, noise = 0.1, factor = 0.5) {
        const X = [];
        const y = [];
        const samplesPerClass = Math.floor(numSamples / 2);

        for (let cls = 0; cls < 2; cls++) {
            const radius = cls === 0 ? 1.0 : factor;
            
            for (let i = 0; i < samplesPerClass; i++) {
                const angle = (i / samplesPerClass) * 2 * Math.PI;
                const r = radius + (this.rng() - 0.5) * noise;
                
                X.push([
                    r * Math.cos(angle),
                    r * Math.sin(angle)
                ]);
                y.push(cls);
            }
        }

        return { X, y };
    }

    // Generate complex Breast Cancer-like dataset (high dimensional, noisy)
    generateBreastCancer(numSamples = 569) {
        const X = [];
        const y = [];
        
        // 30 features similar to breast cancer dataset
        const classParams = [
            // Malignant (class 0) - more extreme values
            { 
                means: [
                    17.99, 20.57, 122.8, 1001, 0.118, 0.278, 0.300, 0.147, 0.242, 0.079,
                    1.095, 0.905, 8.589, 153.4, 0.006, 0.046, 0.054, 0.019, 0.023, 0.004,
                    25.38, 25.2, 152.5, 1681, 0.162, 0.666, 0.712, 0.265, 0.460, 0.119
                ],
                stds: [
                    2.0, 1.5, 15.0, 150.0, 0.015, 0.05, 0.06, 0.03, 0.03, 0.01,
                    0.3, 0.2, 2.0, 30.0, 0.002, 0.015, 0.02, 0.008, 0.008, 0.002,
                    3.0, 2.0, 20.0, 200.0, 0.02, 0.1, 0.12, 0.05, 0.06, 0.02
                ]
            },
            // Benign (class 1) - smaller, more regular values
            { 
                means: [
                    12.45, 15.87, 82.5, 477.1, 0.088, 0.081, 0.048, 0.039, 0.158, 0.062,
                    0.284, 0.578, 2.103, 21.95, 0.005, 0.013, 0.016, 0.008, 0.014, 0.003,
                    13.74, 18.6, 91.97, 644.6, 0.108, 0.132, 0.123, 0.075, 0.257, 0.075
                ],
                stds: [
                    1.5, 1.2, 10.0, 100.0, 0.012, 0.03, 0.04, 0.02, 0.025, 0.008,
                    0.2, 0.15, 1.5, 20.0, 0.0015, 0.01, 0.015, 0.006, 0.006, 0.0015,
                    2.0, 1.5, 15.0, 150.0, 0.015, 0.06, 0.08, 0.04, 0.05, 0.015
                ]
            }
        ];

        // 37% malignant, 63% benign (similar to real dataset)
        const malignantCount = Math.floor(numSamples * 0.37);
        const benignCount = numSamples - malignantCount;
        const counts = [malignantCount, benignCount];

        for (let cls = 0; cls < 2; cls++) {
            const params = classParams[cls];
            
            for (let i = 0; i < counts[cls]; i++) {
                const sample = [];
                for (let feature = 0; feature < 30; feature++) {
                    // Box-Muller transform for normal distribution
                    const u1 = this.rng();
                    const u2 = this.rng();
                    const normal = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
                    const value = params.means[feature] + normal * params.stds[feature];
                    sample.push(Math.max(0.01, value)); // Ensure positive values
                }
                X.push(sample);
                y.push(cls);
            }
        }

        // Shuffle the data
        const indices = Array.from({length: X.length}, (_, i) => i);
        for (let i = indices.length - 1; i > 0; i--) {
            const j = Math.floor(this.rng() * (i + 1));
            [indices[i], indices[j]] = [indices[j], indices[i]];
        }

        const shuffledX = indices.map(i => X[i]);
        const shuffledY = indices.map(i => y[i]);

        return { X: shuffledX, y: shuffledY };
    }

    // Generate complex XOR-like dataset with multiple clusters
    generateXOR(numSamples = 300, noise = 0.15) {
        const X = [];
        const y = [];
        const samplesPerQuadrant = Math.floor(numSamples / 4);

        // Create 4 clusters in XOR pattern
        const centers = [
            [1, 1, 0],   // Top-right: class 0
            [-1, 1, 1],  // Top-left: class 1
            [-1, -1, 0], // Bottom-left: class 0
            [1, -1, 1]   // Bottom-right: class 1
        ];

        for (let i = 0; i < 4; i++) {
            const [cx, cy, cls] = centers[i];
            const actualSamples = i === 3 ? 
                numSamples - i * samplesPerQuadrant : samplesPerQuadrant;
            
            for (let j = 0; j < actualSamples; j++) {
                const x1 = cx + (this.rng() - 0.5) * noise * 4;
                const x2 = cy + (this.rng() - 0.5) * noise * 4;
                X.push([x1, x2]);
                y.push(cls);
            }
        }

        return { X, y };
    }

    // Generate complex Diagonal dataset with multiple features
    generateDiagonal(numSamples = 300, numFeatures = 10, noise = 0.2) {
        const X = [];
        const y = [];
        const samplesPerClass = Math.floor(numSamples / 2);

        for (let cls = 0; cls < 2; cls++) {
            const actualSamples = cls === 1 ? 
                numSamples - samplesPerClass : samplesPerClass;
            
            for (let i = 0; i < actualSamples; i++) {
                const sample = [];
                const baseValue = (cls === 0 ? -1 : 1) + (this.rng() - 0.5) * noise * 2;
                
                for (let f = 0; f < numFeatures; f++) {
                    // Correlated features with noise
                    const correlation = Math.cos(f * Math.PI / numFeatures);
                    const value = baseValue * correlation + (this.rng() - 0.5) * noise;
                    sample.push(value);
                }
                X.push(sample);
                y.push(cls);
            }
        }

        return { X, y };
    }

    // Generate complex Spiral dataset
    generateSpiral(numSamples = 300, noise = 0.15, numSpirals = 3) {
        const X = [];
        const y = [];
        const samplesPerSpiral = Math.floor(numSamples / numSpirals);

        for (let cls = 0; cls < numSpirals; cls++) {
            const actualSamples = cls === numSpirals - 1 ? 
                numSamples - cls * samplesPerSpiral : samplesPerSpiral;
            
            for (let i = 0; i < actualSamples; i++) {
                const r = (i / samplesPerSpiral) * 5;
                const t = (i / samplesPerSpiral) * 4 * Math.PI + (cls * 2 * Math.PI / numSpirals);
                
                const x1 = r * Math.cos(t) + (this.rng() - 0.5) * noise * 2;
                const x2 = r * Math.sin(t) + (this.rng() - 0.5) * noise * 2;
                
                X.push([x1, x2]);
                y.push(cls % 2); // Binary classification
            }
        }

        return { X, y };
    }
}

// Performance metrics calculation
class PerformanceMetrics {
    static calculateConfusionMatrix(yTrue, yPred) {
        const classes = [...new Set([...yTrue, ...yPred])].sort();
        const matrix = {};
        
        classes.forEach(trueClass => {
            matrix[trueClass] = {};
            classes.forEach(predClass => {
                matrix[trueClass][predClass] = 0;
            });
        });

        yTrue.forEach((trueClass, idx) => {
            const predClass = yPred[idx];
            if (matrix[trueClass] && matrix[trueClass][predClass] !== undefined) {
                matrix[trueClass][predClass]++;
            }
        });

        return { matrix, classes };
    }

    static calculateAccuracy(yTrue, yPred) {
        if (yTrue.length !== yPred.length) return 0;
        const correct = yTrue.reduce((acc, trueVal, idx) => 
            acc + (trueVal == yPred[idx] ? 1 : 0), 0);
        return correct / yTrue.length;
    }

    static calculatePrecisionRecall(yTrue, yPred) {
        const { matrix, classes } = this.calculateConfusionMatrix(yTrue, yPred);
        
        let precision = 0;
        let recall = 0;
        let validClasses = 0;

        classes.forEach(cls => {
            // True positives for this class
            const tp = matrix[cls][cls] || 0;
            
            // False positives (predicted as this class but actually other classes)
            let fp = 0;
            classes.forEach(otherCls => {
                if (otherCls !== cls) {
                    fp += matrix[otherCls][cls] || 0;
                }
            });
            
            // False negatives (actually this class but predicted as other classes)
            let fn = 0;
            classes.forEach(predCls => {
                if (predCls !== cls) {
                    fn += matrix[cls][predCls] || 0;
                }
            });

            // Calculate precision and recall for this class
            const classPrecision = (tp + fp) > 0 ? tp / (tp + fp) : 0;
            const classRecall = (tp + fn) > 0 ? tp / (tp + fn) : 0;

            if (tp > 0) {
                precision += classPrecision;
                recall += classRecall;
                validClasses++;
            }
        });

        return {
            precision: validClasses > 0 ? precision / validClasses : 0,
            recall: validClasses > 0 ? recall / validClasses : 0
        };
    }
}

// Train-test split utility
function trainTestSplit(X, y, testSize = 0.3, randomSeed = 42) {
    const rng = function(seed) {
        let state = seed;
        return function() {
            state = (state * 1103515245 + 12345) & 0x7fffffff;
            return state / 0x7fffffff;
        };
    }(randomSeed);

    const n = X.length;
    const testSamples = Math.floor(n * testSize);
    const indices = Array.from({length: n}, (_, i) => i);

    // Shuffle indices
    for (let i = indices.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
    }

    const testIndices = indices.slice(0, testSamples);
    const trainIndices = indices.slice(testSamples);

    return {
        XTrain: trainIndices.map(idx => X[idx]),
        XTest: testIndices.map(idx => X[idx]),
        yTrain: trainIndices.map(idx => y[idx]),
        yTest: testIndices.map(idx => y[idx])
    };
}

// Main application class
class MLDemo {
    constructor() {
        this.currentData = null;
        this.decisionTree = null;
        this.randomForest = null;
        this.trainTestData = null;
        this.initializeEventListeners();
        this.initializeSliders();
        this.initializeTabs();
        this.updateStatus();
    }

    initializeEventListeners() {
        // Button event listeners
        document.getElementById('generateData').addEventListener('click', () => this.generateData());
        document.getElementById('trainModels').addEventListener('click', () => this.trainModels());
        document.getElementById('compareModels').addEventListener('click', () => this.compareModels());
        document.getElementById('visualizeTrees').addEventListener('click', () => this.visualizeTrees());
        document.getElementById('testPrediction').addEventListener('click', () => this.testPrediction());
    }

    initializeSliders() {
        // Slider event listeners with real-time updates
        const sliders = [
            'sampleSize', 'noiseLevel', 'maxDepth', 'minSamplesSplit',
            'numTrees', 'bootstrapSample', 'testSplit', 'randomSeed'
        ];

        sliders.forEach(sliderId => {
            const slider = document.getElementById(sliderId);
            const display = document.getElementById(sliderId + 'Display');
            const valueSpan = document.getElementById(sliderId + 'Value');

            if (slider && display) {
                slider.addEventListener('input', (e) => {
                    let value = parseFloat(e.target.value);
                    
                    // Format display value
                    if (sliderId === 'noiseLevel') {
                        display.textContent = value.toFixed(2);
                    } else if (sliderId === 'bootstrapSample') {
                        display.textContent = Math.round(value * 100) + '%';
                    } else if (sliderId === 'testSplit') {
                        display.textContent = Math.round(value * 100) + '%';
                    } else {
                        display.textContent = value;
                    }

                    if (valueSpan) {
                        valueSpan.textContent = display.textContent;
                    }
                });
            }
        });

        // Special handling for maxFeatures dropdown
        const maxFeaturesSelect = document.getElementById('maxFeatures');
        const maxFeaturesValueSpan = document.getElementById('maxFeaturesValue');
        if (maxFeaturesSelect && maxFeaturesValueSpan) {
            maxFeaturesSelect.addEventListener('change', (e) => {
                const value = e.target.value;
                const displayValue = {
                    'sqrt': '√(features)',
                    'log2': 'log₂(features)',
                    'all': 'All Features',
                    '0.5': '50% Features'
                }[value] || value;
                maxFeaturesValueSpan.textContent = displayValue;
            });
        }
    }

    initializeTabs() {
        const tabButtons = document.querySelectorAll('.tab-button');
        tabButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const targetTab = e.target.dataset.tab;
                this.switchTab(targetTab);
            });
        });
    }

    switchTab(targetTab) {
        // Update button states
        document.querySelectorAll('.tab-button').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${targetTab}"]`).classList.add('active');

        // Update panel visibility
        document.querySelectorAll('.tab-panel').forEach(panel => {
            panel.classList.remove('active');
        });
        document.getElementById(targetTab).classList.add('active');
    }

    updateStatus(dataLoaded = false, treeStatus = 'Not Trained', 
                 forestStatus = 'Not Trained', bestModel = 'TBD') {
        document.getElementById('dataStatus').textContent = 
            `📊 Data: ${dataLoaded ? 'Loaded' : 'Not Loaded'}`;
        document.getElementById('treeStatus').textContent = 
            `🌲 Tree: ${treeStatus}`;
        document.getElementById('forestStatus').textContent = 
            `🌳 Forest: ${forestStatus}`;
        document.getElementById('accuracyStatus').textContent = 
            `🎯 Best Model: ${bestModel}`;
    }

    generateData() {
        const button = document.getElementById('generateData');
        button.disabled = true;
        button.classList.add('loading');

        try {
            const datasetType = document.getElementById('datasetType').value;
            const sampleSize = parseInt(document.getElementById('sampleSize').value);
            const noiseLevel = parseFloat(document.getElementById('noiseLevel').value);
            const randomSeed = parseInt(document.getElementById('randomSeed').value);

            const generator = new DataGenerator(randomSeed);
            let data;

            switch (datasetType) {
                case 'synthetic':
                    data = generator.generateSynthetic2D(sampleSize, 3, noiseLevel);
                    break;
                case 'moons':
                    data = generator.generateMoons(sampleSize, noiseLevel);
                    break;
                case 'circles':
                    data = generator.generateCircles(sampleSize, noiseLevel);
                    break;
                case 'xor':
                    data = generator.generateXOR(sampleSize, noiseLevel);
                    break;
                case 'spiral':
                    data = generator.generateSpiral(sampleSize, noiseLevel);
                    break;
                case 'iris':
                    data = generator.generateIris(sampleSize);
                    break;
                case 'wine':
                    data = generator.generateWine(sampleSize);
                    break;
                case 'breast_cancer':
                    data = generator.generateBreastCancer(sampleSize);
                    break;
                case 'diagonal':
                    data = generator.generateDiagonal(sampleSize, 10, noiseLevel);
                    break;
                default:
                    throw new Error('Invalid dataset type');
            }

            this.currentData = data;
            this.visualizeData();
            this.updateStatus(true);

            // Show success message
            this.showMessage('Data generated successfully!', 'success');

        } catch (error) {
            console.error('Error generating data:', error);
            this.showMessage('Error generating data: ' + error.message, 'error');
        } finally {
            button.disabled = false;
            button.classList.remove('loading');
        }
    }

    async trainModels() {
        if (!this.currentData) {
            this.showMessage('Please generate data first!', 'warning');
            return;
        }

        const button = document.getElementById('trainModels');
        button.disabled = true;
        button.classList.add('loading');

        try {
            // Get parameters
            const maxDepth = parseInt(document.getElementById('maxDepth').value);
            const minSamplesSplit = parseInt(document.getElementById('minSamplesSplit').value);
            const splitCriterion = document.getElementById('splitCriterion').value;
            const numTrees = parseInt(document.getElementById('numTrees').value);
            const maxFeatures = document.getElementById('maxFeatures').value;
            const bootstrapSample = parseFloat(document.getElementById('bootstrapSample').value);
            const testSplit = parseFloat(document.getElementById('testSplit').value);
            const randomSeed = parseInt(document.getElementById('randomSeed').value);

            // Split data
            this.trainTestData = trainTestSplit(
                this.currentData.X, 
                this.currentData.y, 
                testSplit, 
                randomSeed
            );

            // Train Decision Tree
            this.updateStatus(true, 'Training...', 'Waiting...');
            await this.sleep(100); // Allow UI update

            this.decisionTree = new RealDecisionTree(
                maxDepth, 
                minSamplesSplit, 
                splitCriterion
            );
            this.decisionTree.fit(this.trainTestData.XTrain, this.trainTestData.yTrain);

            // Train Random Forest
            this.updateStatus(true, 'Trained', 'Training...');
            await this.sleep(100); // Allow UI update

            this.randomForest = new RealRandomForest(
                numTrees, 
                maxDepth, 
                minSamplesSplit, 
                maxFeatures, 
                bootstrapSample, 
                splitCriterion,
                randomSeed
            );
            this.randomForest.fit(this.trainTestData.XTrain, this.trainTestData.yTrain);

            // Calculate performance metrics
            const dtPredictions = this.decisionTree.predict(this.trainTestData.XTest);
            const rfPredictions = this.randomForest.predict(this.trainTestData.XTest);

            const dtMetrics = this.calculateMetrics(this.trainTestData.yTest, dtPredictions);
            const rfMetrics = this.calculateMetrics(this.trainTestData.yTest, rfPredictions);

            // Update UI
            this.updateDecisionTreeMetrics(dtMetrics, this.decisionTree);
            this.updateRandomForestMetrics(rfMetrics, this.randomForest);

            const bestModel = dtMetrics.accuracy > rfMetrics.accuracy ? 
                `Decision Tree (${(dtMetrics.accuracy * 100).toFixed(1)}%)` : 
                `Random Forest (${(rfMetrics.accuracy * 100).toFixed(1)}%)`;

            this.updateStatus(true, 'Trained', 'Trained', bestModel);

            // Generate algorithm details
            this.updateAlgorithmDetails();

            this.showMessage('Models trained successfully!', 'success');

        } catch (error) {
            console.error('Error training models:', error);
            this.showMessage('Error training models: ' + error.message, 'error');
            this.updateStatus(true, 'Error', 'Error');
        } finally {
            button.disabled = false;
            button.classList.remove('loading');
        }
    }

    calculateMetrics(yTrue, yPred) {
        const accuracy = PerformanceMetrics.calculateAccuracy(yTrue, yPred);
        const { precision, recall } = PerformanceMetrics.calculatePrecisionRecall(yTrue, yPred);
        
        return { accuracy, precision, recall };
    }

    updateDecisionTreeMetrics(metrics, tree) {
        document.getElementById('dtAccuracy').textContent = 
            (metrics.accuracy * 100).toFixed(1) + '%';
        document.getElementById('dtPrecision').textContent = 
            (metrics.precision * 100).toFixed(1) + '%';
        document.getElementById('dtRecall').textContent = 
            (metrics.recall * 100).toFixed(1) + '%';
        document.getElementById('dtDepth').textContent = tree.actualDepth;
        document.getElementById('dtNodes').textContent = tree.nodeCount;
        document.getElementById('dtLeaves').textContent = tree.leafCount;
    }

    updateRandomForestMetrics(metrics, forest) {
        const stats = forest.getTreeStats();
        
        document.getElementById('rfAccuracy').textContent = 
            (metrics.accuracy * 100).toFixed(1) + '%';
        document.getElementById('rfPrecision').textContent = 
            (metrics.precision * 100).toFixed(1) + '%';
        document.getElementById('rfRecall').textContent = 
            (metrics.recall * 100).toFixed(1) + '%';
        document.getElementById('rfAvgDepth').textContent = stats.avgDepth.toFixed(1);
        document.getElementById('rfAvgNodes').textContent = Math.round(stats.avgNodes);
        document.getElementById('rfTreeCount').textContent = forest.numTrees;
    }

    visualizeData() {
        if (!this.currentData) return;

        const { X, y } = this.currentData;
        
        // Create scatter plot
        const traces = [];
        const uniqueClasses = [...new Set(y)];
        const colors = ['#FF6B47', '#4CAF50', '#2196F3', '#9C27B0', '#FF9800'];

        uniqueClasses.forEach((cls, idx) => {
            const classIndices = y.map((label, i) => label === cls ? i : -1)
                                  .filter(i => i !== -1);
            
            const xData = classIndices.map(i => X[i][0]);
            const yData = classIndices.map(i => X[i].length > 1 ? X[i][1] : Math.random());

            traces.push({
                x: xData,
                y: yData,
                mode: 'markers',
                type: 'scatter',
                name: `Class ${cls}`,
                marker: {
                    color: colors[idx % colors.length],
                    size: 8,
                    line: { width: 1, color: 'white' }
                }
            });
        });

        const layout = {
            title: {
                text: 'Dataset Visualization',
                font: { color: 'white', size: 16 }
            },
            xaxis: { 
                title: 'Feature 1',
                gridcolor: 'rgba(255,255,255,0.2)',
                color: 'white'
            },
            yaxis: { 
                title: 'Feature 2',
                gridcolor: 'rgba(255,255,255,0.2)',
                color: 'white'
            },
            paper_bgcolor: 'transparent',
            plot_bgcolor: 'transparent',
            font: { color: 'white' },
            legend: {
                font: { color: 'white' }
            }
        };

        Plotly.newPlot('dataPlot', traces, layout, {responsive: true});
    }

    async compareModels() {
        if (!this.decisionTree || !this.randomForest) {
            this.showMessage('Please train models first!', 'warning');
            return;
        }

        // Create performance comparison chart
        const dtPredictions = this.decisionTree.predict(this.trainTestData.XTest);
        const rfPredictions = this.randomForest.predict(this.trainTestData.XTest);

        const dtMetrics = this.calculateMetrics(this.trainTestData.yTest, dtPredictions);
        const rfMetrics = this.calculateMetrics(this.trainTestData.yTest, rfPredictions);

        const comparisonData = [
            {
                x: ['Accuracy', 'Precision', 'Recall'],
                y: [dtMetrics.accuracy * 100, dtMetrics.precision * 100, dtMetrics.recall * 100],
                name: 'Decision Tree',
                type: 'bar',
                marker: { color: '#FF6B47' }
            },
            {
                x: ['Accuracy', 'Precision', 'Recall'],
                y: [rfMetrics.accuracy * 100, rfMetrics.precision * 100, rfMetrics.recall * 100],
                name: 'Random Forest',
                type: 'bar',
                marker: { color: '#4CAF50' }
            }
        ];

        const layout = {
            title: {
                text: 'Model Performance Comparison',
                font: { color: 'white', size: 16 }
            },
            xaxis: { 
                title: 'Metrics',
                color: 'white'
            },
            yaxis: { 
                title: 'Percentage (%)',
                color: 'white',
                range: [0, 100]
            },
            paper_bgcolor: 'transparent',
            plot_bgcolor: 'transparent',
            font: { color: 'white' },
            legend: {
                font: { color: 'white' }
            },
            barmode: 'group'
        };

        Plotly.newPlot('performancePlot', comparisonData, layout, {responsive: true});
        
        // Switch to comparison tab
        this.switchTab('comparison');
    }

    visualizeTrees() {
        if (!this.decisionTree || !this.randomForest) {
            this.showMessage('Please train models first!', 'warning');
            return;
        }

        // Visualize Decision Tree
        this.visualizeDecisionTree();
        
        // Visualize Random Forest
        this.visualizeRandomForest();
        
        this.showMessage('Tree visualizations updated!', 'success');
    }

    visualizeDecisionTree() {
        const container = document.getElementById('treeVisualization');
        container.innerHTML = '';

        // Create SVG for tree visualization
        const width = container.clientWidth || 400;
        const height = container.clientHeight || 350;

        const svg = d3.select(container)
            .append('svg')
            .attr('width', width)
            .attr('height', height)
            .style('background', 'transparent');

        // Simple tree visualization
        const treeData = this.convertTreeToD3Format(this.decisionTree.root);
        
        const root = d3.hierarchy(treeData);
        const treeLayout = d3.tree().size([width - 80, height - 80]);
        treeLayout(root);

        // Draw links
        svg.selectAll('.link')
            .data(root.links())
            .enter().append('path')
            .attr('class', 'link')
            .attr('d', d3.linkVertical()
                .x(d => d.x + 40)
                .y(d => d.y + 40))
            .attr('fill', 'none')
            .attr('stroke', 'rgba(255,255,255,0.6)')
            .attr('stroke-width', 2);

        // Draw nodes
        const nodes = svg.selectAll('.node')
            .data(root.descendants())
            .enter().append('g')
            .attr('class', 'node')
            .attr('transform', d => `translate(${d.x + 40}, ${d.y + 40})`);

        nodes.append('circle')
            .attr('r', d => d.data.isLeaf ? 8 : 12)
            .attr('fill', d => d.data.isLeaf ? '#4CAF50' : '#FF6B47')
            .attr('stroke', 'white')
            .attr('stroke-width', 2);

        nodes.append('text')
            .attr('dy', -15)
            .attr('text-anchor', 'middle')
            .attr('fill', 'white')
            .attr('font-size', '10px')
            .text(d => d.data.isLeaf ? 
                `Class: ${d.data.prediction}` : 
                `F${d.data.feature} <= ${d.data.threshold.toFixed(2)}`);
    }

    visualizeRandomForest() {
        const container = document.getElementById('forestVisualization');
        container.innerHTML = '';

        // Create grid of mini trees
        const numTrees = this.randomForest.numTrees;
        const cols = Math.ceil(Math.sqrt(numTrees));
        const rows = Math.ceil(numTrees / cols);

        for (let i = 0; i < numTrees; i++) {
            const tree = this.randomForest.trees[i];
            const treeDiv = document.createElement('div');
            treeDiv.className = 'mini-tree';
            treeDiv.innerHTML = `
                <div class="mini-tree-icon">🌲</div>
                <div class="mini-tree-info">
                    Tree ${i + 1}<br>
                    Depth: ${tree.actualDepth}<br>
                    Nodes: ${tree.nodeCount}
                </div>
            `;
            
            treeDiv.addEventListener('click', () => {
                this.showTreeDetails(i, tree);
            });
            
            container.appendChild(treeDiv);
        }
    }

    convertTreeToD3Format(node) {
        if (!node) return null;
        
        const d3Node = {
            name: node.isLeaf ? 
                `Leaf: ${node.prediction}` : 
                `Split: F${node.feature} <= ${node.threshold.toFixed(2)}`,
            isLeaf: node.isLeaf,
            prediction: node.prediction,
            feature: node.feature,
            threshold: node.threshold,
            children: []
        };

        if (!node.isLeaf) {
            if (node.left) {
                d3Node.children.push(this.convertTreeToD3Format(node.left));
            }
            if (node.right) {
                d3Node.children.push(this.convertTreeToD3Format(node.right));
            }
        }

        return d3Node;
    }

    testPrediction() {
        if (!this.decisionTree || !this.randomForest) {
            this.showMessage('Please train models first!', 'warning');
            return;
        }

        // Generate random test sample
        const testSample = this.generateRandomSample();
        
        const dtPrediction = this.decisionTree.predictSample(testSample);
        const rfPrediction = this.randomForest.predictSample(testSample);
        const rfProba = this.randomForest.predictProba([testSample])[0];

        const message = `
            Test Sample: [${testSample.map(x => x.toFixed(2)).join(', ')}]
            Decision Tree Prediction: Class ${dtPrediction}
            Random Forest Prediction: Class ${rfPrediction}
            Random Forest Probabilities: ${Object.entries(rfProba)
                .map(([cls, prob]) => `Class ${cls}: ${(prob * 100).toFixed(1)}%`)
                .join(', ')}
        `;

        this.showMessage(message, 'info');
    }

    generateRandomSample() {
        if (!this.currentData) return [];
        
        const numFeatures = this.currentData.X[0].length;
        const sample = [];
        
        // Generate sample within the data range
        for (let i = 0; i < numFeatures; i++) {
            const featureValues = this.currentData.X.map(row => row[i]);
            const min = Math.min(...featureValues);
            const max = Math.max(...featureValues);
            sample.push(Math.random() * (max - min) + min);
        }
        
        return sample;
    }

    updateAlgorithmDetails() {
        const content = document.getElementById('algorithmContent');
        
        const dtStats = this.decisionTree;
        const rfStats = this.randomForest.getTreeStats();
        
        content.innerHTML = `
            <h4>🌲 Decision Tree Algorithm</h4>
            <p><strong>Splitting Criterion:</strong> ${this.decisionTree.criterion === 'gini' ? 'Gini Impurity' : 'Information Gain (Entropy)'}</p>
            <p><strong>Tree Structure:</strong></p>
            <ul>
                <li>Max Depth: ${dtStats.maxDepth} (Actual: ${dtStats.actualDepth})</li>
                <li>Total Nodes: ${dtStats.nodeCount}</li>
                <li>Leaf Nodes: ${dtStats.leafCount}</li>
                <li>Internal Nodes: ${dtStats.nodeCount - dtStats.leafCount}</li>
            </ul>
            
            <h4>🌳 Random Forest Algorithm</h4>
            <p><strong>Ensemble Configuration:</strong></p>
            <ul>
                <li>Number of Trees: ${this.randomForest.numTrees}</li>
                <li>Bootstrap Sampling: ${(this.randomForest.bootstrapSampleRatio * 100).toFixed(0)}%</li>
                <li>Feature Bagging: ${this.randomForest.maxFeatures}</li>
                <li>Average Tree Depth: ${rfStats.avgDepth.toFixed(1)}</li>
                <li>Average Nodes per Tree: ${rfStats.avgNodes.toFixed(1)}</li>
                <li>Average OOB Score: ${(rfStats.avgOobScore * 100).toFixed(1)}%</li>
            </ul>
            
            <h4>🔧 Algorithm Steps</h4>
            <p><strong>Decision Tree:</strong></p>
            <ol>
                <li>Calculate impurity of current node</li>
                <li>For each feature and threshold, calculate information gain</li>
                <li>Select best split with highest information gain</li>
                <li>Recursively split until stopping criteria met</li>
                <li>Create leaf with majority class prediction</li>
            </ol>
            
            <p><strong>Random Forest:</strong></p>
            <ol>
                <li>For each tree in forest:</li>
                <li>&nbsp;&nbsp;a. Bootstrap sample from training data</li>
                <li>&nbsp;&nbsp;b. Select random subset of features</li>
                <li>&nbsp;&nbsp;c. Train decision tree on sampled data</li>
                <li>&nbsp;&nbsp;d. Calculate out-of-bag score</li>
                <li>For prediction: majority vote from all trees</li>
            </ol>
        `;
    }

    showTreeDetails(treeIndex, tree) {
        const message = `
            Tree ${treeIndex + 1} Details:
            - Depth: ${tree.actualDepth}
            - Total Nodes: ${tree.nodeCount}
            - Leaf Nodes: ${tree.leafCount}
            - OOB Score: ${(this.randomForest.oobScores[treeIndex] * 100).toFixed(1)}%
            - Selected Features: ${this.randomForest.featureSubsets[treeIndex].join(', ')}
        `;
        
        this.showMessage(message, 'info');
    }

    showMessage(message, type = 'info') {
        // Create or update message display
        let messageDiv = document.getElementById('messageDisplay');
        if (!messageDiv) {
            messageDiv = document.createElement('div');
            messageDiv.id = 'messageDisplay';
            messageDiv.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                max-width: 400px;
                padding: 15px 20px;
                border-radius: 10px;
                color: white;
                font-weight: bold;
                z-index: 1000;
                box-shadow: 0 4px 20px rgba(0,0,0,0.3);
                opacity: 0;
                transform: translateX(100%);
                transition: all 0.3s ease;
            `;
            document.body.appendChild(messageDiv);
        }

        // Set message style based on type
        const colors = {
            success: '#4CAF50',
            error: '#f44336',
            warning: '#ff9800',
            info: '#2196F3'
        };

        messageDiv.style.backgroundColor = colors[type] || colors.info;
        messageDiv.innerHTML = message.replace(/\n/g, '<br>');

        // Show message
        setTimeout(() => {
            messageDiv.style.opacity = '1';
            messageDiv.style.transform = 'translateX(0)';
        }, 100);

        // Hide message after delay
        setTimeout(() => {
            messageDiv.style.opacity = '0';
            messageDiv.style.transform = 'translateX(100%)';
        }, 5000);
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Initialize the demo when page loads
document.addEventListener('DOMContentLoaded', () => {
    const demo = new MLDemo();
    console.log('Real Decision Tree vs Random Forest Demo Loaded');
});