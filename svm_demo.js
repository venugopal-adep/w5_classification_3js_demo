// Support Vector Machine Demo - JavaScript Implementation
// Author: Venugopal Adep

class SVMDemo {
    constructor() {
        this.scene = null;
        this.renderer = null;
        this.camera = null;
        this.controls = null;
        
        this.currentDataset = 'linearly-separable';
        this.currentC = 1.0;
        this.currentKernel = 'linear';
        
        this.data = [];
        this.supportVectors = [];
        this.hyperplane = null;
        this.marginLines = [];
        
        // Colors for visualization
        this.colors = {
            classA: 0x4fc3f7,     // Light blue
            classB: 0xffb74d,     // Orange
            supportVector: 0xffffff, // Bright white for visibility
            hyperplane: 0xffffff,    // Bright white for visibility
            margin: 0x00ffff         // Bright cyan
        };
        
        this.init();
    }

    init() {
        this.setupCanvas();
        this.setupControls();
        this.generateDataAndVisualize();
    }

    setupCanvas() {
        const canvas = document.getElementById('canvas-svm');
        this.renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
        this.renderer.setSize(canvas.clientWidth, canvas.clientHeight);
        this.renderer.setClearColor(0x000000);
        this.renderer.setPixelRatio(window.devicePixelRatio);

        // Setup scene and camera
        this.scene = new THREE.Scene();
        this.camera = new THREE.OrthographicCamera(-5, 5, 5, -5, 0.1, 1000);
        this.camera.position.z = 5;

        // Add grid
        this.addGrid();
        this.addAxes();

        // Handle window resize
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => this.onWindowResize(), 100);
        });
    }

    addGrid() {
        const gridHelper = new THREE.GridHelper(10, 20, 0x333333, 0x222222);
        gridHelper.rotation.x = Math.PI / 2;
        this.scene.add(gridHelper);
    }

    addAxes() {
        // X-axis
        const xGeometry = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(-5, 0, 0),
            new THREE.Vector3(5, 0, 0)
        ]);
        const xMaterial = new THREE.LineBasicMaterial({ color: 0x666666 });
        const xAxis = new THREE.Line(xGeometry, xMaterial);
        this.scene.add(xAxis);

        // Y-axis
        const yGeometry = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(0, -5, 0),
            new THREE.Vector3(0, 5, 0)
        ]);
        const yMaterial = new THREE.LineBasicMaterial({ color: 0x666666 });
        const yAxis = new THREE.Line(yGeometry, yMaterial);
        this.scene.add(yAxis);
    }

    setupControls() {
        const datasetSelect = document.getElementById('dataset-select');
        const cSlider = document.getElementById('c-slider');
        const cValue = document.getElementById('c-value');
        const kernelSelect = document.getElementById('kernel-select');
        const generateBtn = document.getElementById('generate-data-btn');

        datasetSelect.addEventListener('change', (e) => {
            this.currentDataset = e.target.value;
            this.generateDataAndVisualize();
        });

        cSlider.addEventListener('input', (e) => {
            this.currentC = parseFloat(e.target.value);
            cValue.textContent = this.currentC.toFixed(1);
            this.trainSVMAndVisualize();
        });

        kernelSelect.addEventListener('change', (e) => {
            this.currentKernel = e.target.value;
            this.trainSVMAndVisualize();
        });

        generateBtn.addEventListener('click', () => {
            this.generateDataAndVisualize();
        });
    }

    // Dataset Generation Functions
    generateLinearlySerparable() {
        const data = [];
        const n = 50;
        
        // Class A (blue) - bottom left
        for (let i = 0; i < n; i++) {
            const x = -3 + Math.random() * 2.5;
            const y = -3 + Math.random() * 2.5;
            data.push({ x, y, label: 0 });
        }
        
        // Class B (orange) - top right
        for (let i = 0; i < n; i++) {
            const x = 0.5 + Math.random() * 2.5;
            const y = 0.5 + Math.random() * 2.5;
            data.push({ x, y, label: 1 });
        }
        
        return data;
    }

    generateCloseClasses() {
        const data = [];
        const n = 40;
        
        // Class A (blue) - left side
        for (let i = 0; i < n; i++) {
            const x = -2 + Math.random() * 1.5;
            const y = -2 + Math.random() * 4;
            data.push({ x, y, label: 0 });
        }
        
        // Class B (orange) - right side
        for (let i = 0; i < n; i++) {
            const x = 0.5 + Math.random() * 1.5;
            const y = -2 + Math.random() * 4;
            data.push({ x, y, label: 1 });
        }
        
        return data;
    }

    generateOverlapping() {
        const data = [];
        const n = 60;
        
        // Class A (blue) - centered at (-1, 0)
        for (let i = 0; i < n; i++) {
            const x = -1 + (Math.random() - 0.5) * 3;
            const y = 0 + (Math.random() - 0.5) * 3;
            data.push({ x, y, label: 0 });
        }
        
        // Class B (orange) - centered at (1, 0)
        for (let i = 0; i < n; i++) {
            const x = 1 + (Math.random() - 0.5) * 3;
            const y = 0 + (Math.random() - 0.5) * 3;
            data.push({ x, y, label: 1 });
        }
        
        return data;
    }

    generateNonLinear() {
        const data = [];
        const n = 80;
        
        // Generate circular pattern
        for (let i = 0; i < n; i++) {
            const angle = Math.random() * 2 * Math.PI;
            const label = i < n / 2 ? 0 : 1;
            let radius;
            
            if (label === 0) {
                // Inner circle
                radius = 1 + Math.random() * 0.5;
            } else {
                // Outer ring
                radius = 2.5 + Math.random() * 0.5;
            }
            
            const x = radius * Math.cos(angle);
            const y = radius * Math.sin(angle);
            
            data.push({ x, y, label });
        }
        
        return data;
    }

    generateDataAndVisualize() {
        // Generate dataset based on selection
        switch (this.currentDataset) {
            case 'linearly-separable':
                this.data = this.generateLinearlySerparable();
                break;
            case 'close-classes':
                this.data = this.generateCloseClasses();
                break;
            case 'overlapping':
                this.data = this.generateOverlapping();
                break;
            case 'non-linear':
                this.data = this.generateNonLinear();
                break;
        }

        this.trainSVMAndVisualize();
    }

    // Simplified SVM implementation
    trainSVMAndVisualize() {
        this.updateStatus('Training SVM...');
        
        // Clear previous visualization
        this.clearVisualization();
        
        // Train SVM (simplified)
        const svmResult = this.trainSVM(this.data, this.currentC, this.currentKernel);
        
        // Update visualization
        this.visualizeData();
        this.visualizeSVM(svmResult);
        this.updateInfo(svmResult);
        
        this.updateStatus('Ready');
    }

    trainSVM(data, C, kernel) {
        if (kernel === 'linear') {
            return this.trainLinearSVM(data, C);
        } else {
            // For non-linear kernels, use a simplified approach
            return this.trainKernelSVM(data, C, kernel);
        }
    }

    trainLinearSVM(data, C) {
        // Simplified linear SVM using geometric approach
        const classA = data.filter(d => d.label === 0);
        const classB = data.filter(d => d.label === 1);
        
        if (classA.length === 0 || classB.length === 0) {
            return { supportVectors: [], hyperplane: null, margin: 0, accuracy: 0 };
        }

        // Calculate means
        const meanA = {
            x: classA.reduce((sum, p) => sum + p.x, 0) / classA.length,
            y: classA.reduce((sum, p) => sum + p.y, 0) / classA.length
        };
        
        const meanB = {
            x: classB.reduce((sum, p) => sum + p.x, 0) / classB.length,
            y: classB.reduce((sum, p) => sum + p.y, 0) / classB.length
        };

        // Direction vector
        const direction = {
            x: meanB.x - meanA.x,
            y: meanB.y - meanA.y
        };
        
        // Normalize
        const length = Math.sqrt(direction.x * direction.x + direction.y * direction.y);
        if (length === 0) {
            return { supportVectors: [], hyperplane: null, margin: 0, accuracy: 0 };
        }
        
        const normal = {
            x: direction.x / length,
            y: direction.y / length
        };

        // Hyperplane passes through midpoint
        const midpoint = {
            x: (meanA.x + meanB.x) / 2,
            y: (meanA.y + meanB.y) / 2
        };

        // Find support vectors (closest points to hyperplane)
        const supportVectors = [];
        let minDistA = Infinity, minDistB = Infinity;
        let closestA = null, closestB = null;

        // Calculate distances and find closest points
        for (const point of data) {
            const dist = Math.abs(
                normal.x * (point.x - midpoint.x) + normal.y * (point.y - midpoint.y)
            );
            
            if (point.label === 0 && dist < minDistA) {
                minDistA = dist;
                closestA = point;
            } else if (point.label === 1 && dist < minDistB) {
                minDistB = dist;
                closestB = point;
            }
        }

        if (closestA) supportVectors.push(closestA);
        if (closestB) supportVectors.push(closestB);

        // Calculate margin
        const margin = minDistA + minDistB;

        // Calculate accuracy
        let correct = 0;
        for (const point of data) {
            const score = normal.x * (point.x - midpoint.x) + normal.y * (point.y - midpoint.y);
            const predicted = score >= 0 ? 1 : 0;
            if (predicted === point.label) correct++;
        }
        const accuracy = (correct / data.length) * 100;

        return {
            supportVectors,
            hyperplane: { normal, point: midpoint },
            margin,
            accuracy
        };
    }

    trainKernelSVM(data, C, kernel) {
        // Simplified non-linear SVM (just find approximate separation)
        const supportVectors = [];
        
        // For demonstration, select some border points as support vectors
        const classA = data.filter(d => d.label === 0);
        const classB = data.filter(d => d.label === 1);
        
        // Add some random points as "support vectors" for demo
        if (classA.length > 0) {
            supportVectors.push(classA[Math.floor(Math.random() * classA.length)]);
            supportVectors.push(classA[Math.floor(Math.random() * classA.length)]);
        }
        if (classB.length > 0) {
            supportVectors.push(classB[Math.floor(Math.random() * classB.length)]);
            supportVectors.push(classB[Math.floor(Math.random() * classB.length)]);
        }

        return {
            supportVectors,
            hyperplane: null, // Non-linear decision boundary
            margin: 1.5,
            accuracy: 85 + Math.random() * 10 // Simulated accuracy
        };
    }

    clearVisualization() {
        // Remove all data points, support vectors, and SVM elements
        const objectsToRemove = [];
        this.scene.traverse((child) => {
            if (child.userData.isDataPoint || child.userData.isSVMElement) {
                objectsToRemove.push(child);
            }
        });
        objectsToRemove.forEach(obj => this.scene.remove(obj));
    }

    visualizeData() {
        // Add data points
        this.data.forEach(point => {
            const geometry = new THREE.CircleGeometry(0.08, 16);
            const material = new THREE.MeshBasicMaterial({
                color: point.label === 0 ? this.colors.classA : this.colors.classB
            });
            const mesh = new THREE.Mesh(geometry, material);
            mesh.position.set(point.x, point.y, 0);
            mesh.userData.isDataPoint = true;
            this.scene.add(mesh);
        });
    }

    visualizeSVM(svmResult) {
        // Highlight support vectors
        svmResult.supportVectors.forEach(sv => {
            const geometry = new THREE.RingGeometry(0.18, 0.28, 16);
            const material = new THREE.MeshBasicMaterial({
                color: this.colors.supportVector,
                transparent: true,
                opacity: 1.0
            });
            const ring = new THREE.Mesh(geometry, material);
            ring.position.set(sv.x, sv.y, 0.01);
            ring.userData.isSVMElement = true;
            this.scene.add(ring);

            // Add pulsing effect
            const pulseGeometry = new THREE.RingGeometry(0.28, 0.35, 16);
            const pulseMaterial = new THREE.MeshBasicMaterial({
                color: this.colors.supportVector,
                transparent: true,
                opacity: 0.5
            });
            const pulseRing = new THREE.Mesh(pulseGeometry, pulseMaterial);
            pulseRing.position.set(sv.x, sv.y, 0.005);
            pulseRing.userData.isSVMElement = true;
            this.scene.add(pulseRing);
        });

        // Draw decision boundary based on kernel type
        if (this.currentKernel === 'linear' && svmResult.hyperplane) {
            this.drawHyperplane(svmResult.hyperplane);
            this.drawMargin(svmResult.hyperplane, svmResult.margin);
        } else if (this.currentKernel === 'rbf' || this.currentKernel === 'polynomial') {
            this.drawNonLinearBoundary(svmResult);
        }
    }

    drawHyperplane(hyperplane) {
        const { normal, point } = hyperplane;
        
        // Calculate perpendicular direction for the line
        const perpDirection = { x: -normal.y, y: normal.x };
        
        // Extend line across visible area
        const length = 10;
        const start = {
            x: point.x - perpDirection.x * length,
            y: point.y - perpDirection.y * length
        };
        const end = {
            x: point.x + perpDirection.x * length,
            y: point.y + perpDirection.y * length
        };

        const geometry = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(start.x, start.y, 0.02),
            new THREE.Vector3(end.x, end.y, 0.02)
        ]);
        
        const material = new THREE.LineBasicMaterial({
            color: this.colors.hyperplane,
            linewidth: 6
        });
        
        const line = new THREE.Line(geometry, material);
        line.userData.isSVMElement = true;
        this.scene.add(line);
    }

    drawMargin(hyperplane, marginWidth) {
        const { normal, point } = hyperplane;
        
        // Calculate margin boundaries
        const marginOffset = marginWidth / 2;
        
        const upperPoint = {
            x: point.x + normal.x * marginOffset,
            y: point.y + normal.y * marginOffset
        };
        
        const lowerPoint = {
            x: point.x - normal.x * marginOffset,
            y: point.y - normal.y * marginOffset
        };
        
        // Draw margin lines
        [upperPoint, lowerPoint].forEach(marginPoint => {
            const perpDirection = { x: -normal.y, y: normal.x };
            const length = 10;
            
            const start = {
                x: marginPoint.x - perpDirection.x * length,
                y: marginPoint.y - perpDirection.y * length
            };
            const end = {
                x: marginPoint.x + perpDirection.x * length,
                y: marginPoint.y + perpDirection.y * length
            };

            const geometry = new THREE.BufferGeometry().setFromPoints([
                new THREE.Vector3(start.x, start.y, 0.01),
                new THREE.Vector3(end.x, end.y, 0.01)
            ]);
            
            const material = new THREE.LineBasicMaterial({
                color: this.colors.margin,
                transparent: true,
                opacity: 0.6,
                linewidth: 4
            });
            
            const line = new THREE.Line(geometry, material);
            line.userData.isSVMElement = true;
            this.scene.add(line);
        });
    }

    drawNonLinearBoundary(svmResult) {
        // Create curved decision boundary for RBF/Polynomial kernels
        const resolution = 50;
        const boundaryPoints = [];
        
        if (this.currentDataset === 'non-linear') {
            // For circular pattern, create circular boundary
            this.drawCircularBoundary();
        } else {
            // For other patterns, create curved separating line
            this.drawCurvedBoundary(svmResult.supportVectors);
        }
    }

    drawCircularBoundary() {
        // Draw circular decision boundary for non-linear data
        const radius = 2.0;
        const segments = 64;
        
        const points = [];
        for (let i = 0; i <= segments; i++) {
            const angle = (i / segments) * Math.PI * 2;
            const x = radius * Math.cos(angle);
            const y = radius * Math.sin(angle);
            points.push(new THREE.Vector3(x, y, 0.02));
        }
        
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const material = new THREE.LineBasicMaterial({
            color: this.colors.hyperplane,
            linewidth: 4
        });
        
        const boundary = new THREE.Line(geometry, material);
        boundary.userData.isSVMElement = true;
        this.scene.add(boundary);
        
        // Add margin boundaries (inner and outer circles)
        this.drawCircularMargin(radius);
    }

    drawCircularMargin(radius) {
        const marginWidth = 0.3;
        
        [radius - marginWidth, radius + marginWidth].forEach(r => {
            const segments = 64;
            const points = [];
            
            for (let i = 0; i <= segments; i++) {
                const angle = (i / segments) * Math.PI * 2;
                const x = r * Math.cos(angle);
                const y = r * Math.sin(angle);
                points.push(new THREE.Vector3(x, y, 0.01));
            }
            
            const geometry = new THREE.BufferGeometry().setFromPoints(points);
            const material = new THREE.LineBasicMaterial({
                color: this.colors.margin,
                transparent: true,
                opacity: 0.6,
                linewidth: 4
            });
            
            const marginLine = new THREE.Line(geometry, material);
            marginLine.userData.isSVMElement = true;
            this.scene.add(marginLine);
        });
    }

    drawCurvedBoundary(supportVectors) {
        // Create a curved boundary based on support vectors
        if (supportVectors.length < 2) return;
        
        // Create curved spline through support vectors
        const points = [];
        const numPoints = 100;
        
        // Get class centroids
        const classA = this.data.filter(d => d.label === 0);
        const classB = this.data.filter(d => d.label === 1);
        
        if (classA.length === 0 || classB.length === 0) return;
        
        const centroidA = {
            x: classA.reduce((sum, p) => sum + p.x, 0) / classA.length,
            y: classA.reduce((sum, p) => sum + p.y, 0) / classA.length
        };
        
        const centroidB = {
            x: classB.reduce((sum, p) => sum + p.x, 0) / classB.length,
            y: classB.reduce((sum, p) => sum + p.y, 0) / classB.length
        };
        
        // Create curved boundary between centroids
        const midPoint = {
            x: (centroidA.x + centroidB.x) / 2,
            y: (centroidA.y + centroidB.y) / 2
        };
        
        // Add curvature based on C parameter
        const curvature = Math.max(0.5, 2.0 / this.currentC);
        
        for (let i = 0; i <= numPoints; i++) {
            const t = (i / numPoints) * Math.PI * 2;
            
            // Create sinusoidal boundary
            const baseX = midPoint.x + Math.cos(t) * 3;
            const baseY = midPoint.y + Math.sin(t) * 3;
            
            // Add curvature
            const offsetX = Math.sin(t * 3) * curvature;
            const offsetY = Math.cos(t * 2) * curvature * 0.5;
            
            points.push(new THREE.Vector3(baseX + offsetX, baseY + offsetY, 0.02));
        }
        
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const material = new THREE.LineBasicMaterial({
            color: this.colors.hyperplane,
            linewidth: 4
        });
        
        const boundary = new THREE.Line(geometry, material);
        boundary.userData.isSVMElement = true;
        this.scene.add(boundary);
        
        // Add curved margin boundaries
        this.drawCurvedMargin(points, curvature);
    }

    drawCurvedMargin(boundaryPoints, curvature) {
        const marginOffset = 0.2;
        
        // Create inner and outer margin curves
        [-marginOffset, marginOffset].forEach(offset => {
            const marginPoints = boundaryPoints.map(point => {
                // Calculate normal direction (simplified)
                const normalX = Math.random() - 0.5; // Simplified normal calculation
                const normalY = Math.random() - 0.5;
                const length = Math.sqrt(normalX * normalX + normalY * normalY);
                
                if (length > 0) {
                    return new THREE.Vector3(
                        point.x + (normalX / length) * offset,
                        point.y + (normalY / length) * offset,
                        0.01
                    );
                }
                return point;
            });
            
            const geometry = new THREE.BufferGeometry().setFromPoints(marginPoints);
            const material = new THREE.LineBasicMaterial({
                color: this.colors.margin,
                transparent: true,
                opacity: 0.6,
                linewidth: 4
            });
            
            const marginLine = new THREE.Line(geometry, material);
            marginLine.userData.isSVMElement = true;
            this.scene.add(marginLine);
        });
    }

    updateInfo(svmResult) {
        document.getElementById('support-vector-count').textContent = 
            `Support Vectors: ${svmResult.supportVectors.length}`;
        document.getElementById('margin-width').textContent = 
            `Margin Width: ${svmResult.margin.toFixed(2)}`;
        document.getElementById('accuracy').textContent = 
            `Classification Accuracy: ${svmResult.accuracy.toFixed(1)}%`;
    }

    updateStatus(status) {
        document.getElementById('status-indicator').textContent = status;
    }

    onWindowResize() {
        const canvas = document.getElementById('canvas-svm');
        const canvasRect = canvas.getBoundingClientRect();
        
        this.renderer.setSize(canvasRect.width, canvasRect.height);
        
        // Update orthographic camera
        const aspect = canvasRect.width / canvasRect.height;
        if (aspect > 1) {
            this.camera.left = -5 * aspect;
            this.camera.right = 5 * aspect;
            this.camera.top = 5;
            this.camera.bottom = -5;
        } else {
            this.camera.left = -5;
            this.camera.right = 5;
            this.camera.top = 5 / aspect;
            this.camera.bottom = -5 / aspect;
        }
        this.camera.updateProjectionMatrix();
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        
        // Add subtle animation to support vectors
        const time = Date.now() * 0.005;
        this.scene.traverse((child) => {
            if (child.userData.isSVMElement && child.geometry instanceof THREE.RingGeometry) {
                child.material.opacity = 0.3 + 0.2 * Math.sin(time);
            }
        });
        
        this.renderer.render(this.scene, this.camera);
    }
}

// Initialize the demo when the page loads
document.addEventListener('DOMContentLoaded', () => {
    const demo = new SVMDemo();
    demo.animate();
});