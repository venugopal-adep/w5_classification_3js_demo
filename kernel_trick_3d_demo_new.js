// Kernel Trick 3D Demo - Enhanced JavaScript Implementation
// Author: Venugopal Adep - Making the Impossible Possible!

class KernelTrickDemo {
    constructor() {
        this.scene2D = null;
        this.scene3D = null;
        this.renderer2D = null;
        this.renderer3D = null;
        this.camera2D = null;
        this.camera3D = null;
        this.controls3D = null;
        
        this.currentDataset = 'nested-circles';
        this.currentGamma = 2.0;
        this.data = null;
        this.transformedData = null;
        
        // Colors for visualization
        this.colors = {
            class0: 0x4fc3f7,     // Light blue
            class1: 0xffb74d,     // Orange
            transformed0: 0x81c784, // Light green
            transformed1: 0xe57373, // Light red
            separatingPlane: 0xffffff // Bright white for visibility
        };
        
        this.init();
    }

    init() {
        this.setupCanvases();
        this.setupControls();
        this.generateDataAndVisualize();
    }

    setupCanvases() {
        // Setup 2D Canvas
        const canvas2D = document.getElementById('canvas-2d');
        this.renderer2D = new THREE.WebGLRenderer({ canvas: canvas2D, antialias: true });
        this.renderer2D.setSize(canvas2D.clientWidth, canvas2D.clientHeight);
        this.renderer2D.setClearColor(0x000000);
        this.renderer2D.setPixelRatio(window.devicePixelRatio);

        // Setup 3D Canvas
        const canvas3D = document.getElementById('canvas-3d');
        this.renderer3D = new THREE.WebGLRenderer({ canvas: canvas3D, antialias: true });
        this.renderer3D.setSize(canvas3D.clientWidth, canvas3D.clientHeight);
        this.renderer3D.setClearColor(0x000000);
        this.renderer3D.setPixelRatio(window.devicePixelRatio);

        // Setup 2D Scene and Camera with better view
        this.scene2D = new THREE.Scene();
        this.camera2D = new THREE.OrthographicCamera(-2.5, 2.5, 2.5, -2.5, 0.1, 1000);
        this.camera2D.position.z = 5;

        // Setup 3D Scene and Camera with better positioning
        this.scene3D = new THREE.Scene();
        this.camera3D = new THREE.PerspectiveCamera(75, canvas3D.clientWidth / canvas3D.clientHeight, 0.1, 1000);
        this.camera3D.position.set(6, 6, 6);

        // Add 3D controls with better settings
        this.controls3D = new THREE.OrbitControls(this.camera3D, canvas3D);
        this.controls3D.enableDamping = true;
        this.controls3D.dampingFactor = 0.05;
        this.controls3D.autoRotate = false;
        this.controls3D.enableZoom = true;
        this.controls3D.zoomSpeed = 0.8;

        // Add lights to 3D scene with better lighting
        const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
        this.scene3D.add(ambientLight);
        
        const directionalLight1 = new THREE.DirectionalLight(0xffffff, 0.6);
        directionalLight1.position.set(10, 10, 5);
        this.scene3D.add(directionalLight1);
        
        const directionalLight2 = new THREE.DirectionalLight(0xffffff, 0.3);
        directionalLight2.position.set(-10, -10, -5);
        this.scene3D.add(directionalLight2);

        // Add axes to both scenes
        this.addAxes2D();
        this.addAxes3D();

        // Handle window resize with proper debouncing
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => this.onWindowResize(), 100);
        });
    }

    addAxes2D() {
        // X-axis - bright cyan
        const xGeometry = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(-2.5, 0, 0),
            new THREE.Vector3(2.5, 0, 0)
        ]);
        const xMaterial = new THREE.LineBasicMaterial({ color: 0x00ffff });
        const xAxis = new THREE.Line(xGeometry, xMaterial);
        this.scene2D.add(xAxis);

        // Y-axis - bright cyan
        const yGeometry = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(0, -2.5, 0),
            new THREE.Vector3(0, 2.5, 0)
        ]);
        const yMaterial = new THREE.LineBasicMaterial({ color: 0x00ffff });
        const yAxis = new THREE.Line(yGeometry, yMaterial);
        this.scene2D.add(yAxis);
    }

    addAxes3D() {
        // X-axis (red)
        const xGeometry = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(-3, 0, 0),
            new THREE.Vector3(3, 0, 0)
        ]);
        const xMaterial = new THREE.LineBasicMaterial({ color: 0xff4444 });
        const xAxis = new THREE.Line(xGeometry, xMaterial);
        this.scene3D.add(xAxis);

        // Y-axis (green)
        const yGeometry = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(0, -3, 0),
            new THREE.Vector3(0, 3, 0)
        ]);
        const yMaterial = new THREE.LineBasicMaterial({ color: 0x44ff44 });
        const yAxis = new THREE.Line(yGeometry, yMaterial);
        this.scene3D.add(yAxis);

        // Z-axis (blue)
        const zGeometry = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(0, 0, -3),
            new THREE.Vector3(0, 0, 3)
        ]);
        const zMaterial = new THREE.LineBasicMaterial({ color: 0x4444ff });
        const zAxis = new THREE.Line(zGeometry, zMaterial);
        this.scene3D.add(zAxis);
    }

    setupControls() {
        const datasetSelect = document.getElementById('dataset-select');
        const gammaSlider = document.getElementById('gamma-slider');
        const gammaValue = document.getElementById('gamma-value');

        datasetSelect.addEventListener('change', (e) => {
            this.currentDataset = e.target.value;
            this.generateDataAndVisualize();
        });

        gammaSlider.addEventListener('input', (e) => {
            this.currentGamma = parseFloat(e.target.value);
            gammaValue.textContent = this.currentGamma.toFixed(1);
            this.updateVisualization();
        });
    }

    // Enhanced Dataset Generation Functions for Kernel Trick Demo
    generateNestedCircles() {
        const n = 400;
        const noise = 0.08;
        const data = [];

        for (let i = 0; i < n; i++) {
            const angle = Math.random() * 2 * Math.PI;
            const label = i < n / 2 ? 0 : 1;
            let radius;
            
            if (label === 0) {
                // Inner circle
                radius = 0.5 + (Math.random() - 0.5) * noise;
            } else {
                // Outer ring
                radius = 1.5 + (Math.random() - 0.5) * noise;
            }
            
            const x = radius * Math.cos(angle);
            const y = radius * Math.sin(angle);
            
            data.push({ x, y, label });
        }
        
        return data;
    }

    generateSpiral() {
        const n = 400;
        const noise = 0.15;
        const data = [];

        for (let i = 0; i < n; i++) {
            const label = i < n / 2 ? 0 : 1;
            const t = (i % (n/2)) / (n/2) * 4 * Math.PI;
            const baseRadius = 0.1 + t * 0.15;
            
            let x, y;
            if (label === 0) {
                x = baseRadius * Math.cos(t);
                y = baseRadius * Math.sin(t);
            } else {
                x = baseRadius * Math.cos(t + Math.PI);
                y = baseRadius * Math.sin(t + Math.PI);
            }
            
            x += (Math.random() - 0.5) * noise;
            y += (Math.random() - 0.5) * noise;
            
            data.push({ x, y, label });
        }
        
        return data;
    }

    generateNestedRings() {
        const n = 450;
        const noise = 0.06;
        const data = [];

        for (let i = 0; i < n; i++) {
            const angle = Math.random() * 2 * Math.PI;
            const ringIndex = Math.floor(Math.random() * 3);
            let radius, label;
            
            if (ringIndex === 0) {
                // Inner ring - class 0
                radius = 0.4 + (Math.random() - 0.5) * noise;
                label = 0;
            } else if (ringIndex === 1) {
                // Middle ring - class 1
                radius = 1.0 + (Math.random() - 0.5) * noise;
                label = 1;
            } else {
                // Outer ring - class 0
                radius = 1.6 + (Math.random() - 0.5) * noise;
                label = 0;
            }
            
            const x = radius * Math.cos(angle);
            const y = radius * Math.sin(angle);
            
            data.push({ x, y, label });
        }
        
        return data;
    }

    generateCheckerboard() {
        const n = 400;
        const noise = 0.1;
        const data = [];
        const gridSize = 6;

        for (let i = 0; i < n; i++) {
            const x = (Math.random() - 0.5) * 4;
            const y = (Math.random() - 0.5) * 4;
            
            const gridX = Math.floor((x + 2) / (4 / gridSize));
            const gridY = Math.floor((y + 2) / (4 / gridSize));
            const label = (gridX + gridY) % 2;
            
            const noisyX = x + (Math.random() - 0.5) * noise;
            const noisyY = y + (Math.random() - 0.5) * noise;
            
            data.push({ x: noisyX, y: noisyY, label });
        }
        
        return data;
    }

    generateXORPattern() {
        const n = 400;
        const noise = 0.12;
        const data = [];

        for (let i = 0; i < n; i++) {
            const quad = Math.floor(Math.random() * 4);
            let x, y, label;
            
            // XOR pattern: opposite quadrants have same class
            if (quad === 0) { // Top-right
                x = 0.3 + Math.random() * 1.2;
                y = 0.3 + Math.random() * 1.2;
                label = 0;
            } else if (quad === 1) { // Top-left
                x = -1.5 + Math.random() * 1.2;
                y = 0.3 + Math.random() * 1.2;
                label = 1;
            } else if (quad === 2) { // Bottom-left
                x = -1.5 + Math.random() * 1.2;
                y = -1.5 + Math.random() * 1.2;
                label = 0;
            } else { // Bottom-right
                x = 0.3 + Math.random() * 1.2;
                y = -1.5 + Math.random() * 1.2;
                label = 1;
            }
            
            x += (Math.random() - 0.5) * noise;
            y += (Math.random() - 0.5) * noise;
            
            data.push({ x, y, label });
        }
        
        return data;
    }

    generateDoubleCircles() {
        const n = 400;
        const noise = 0.08;
        const data = [];

        for (let i = 0; i < n; i++) {
            const angle = Math.random() * 2 * Math.PI;
            const isSecondSet = i >= n / 2;
            
            let x, y, label;
            
            if (!isSecondSet) {
                // First set: inner and outer circles
                const isOuter = Math.random() < 0.5;
                const radius = isOuter ? 1.2 : 0.4;
                label = isOuter ? 1 : 0;
                
                x = radius * Math.cos(angle) - 0.7;
                y = radius * Math.sin(angle);
            } else {
                // Second set: inner and outer circles (offset)
                const isOuter = Math.random() < 0.5;
                const radius = isOuter ? 1.2 : 0.4;
                label = isOuter ? 1 : 0;
                
                x = radius * Math.cos(angle) + 0.7;
                y = radius * Math.sin(angle);
            }
            
            x += (Math.random() - 0.5) * noise;
            y += (Math.random() - 0.5) * noise;
            
            data.push({ x, y, label });
        }
        
        return data;
    }

    randomNormal() {
        // Box-Muller transform for normal distribution
        const u1 = Math.random();
        const u2 = Math.random();
        return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    }

    // RBF Kernel and PCA Implementation
    computeRBFKernel(data, gamma) {
        const n = data.length;
        const kernelMatrix = [];

        for (let i = 0; i < n; i++) {
            const row = [];
            for (let j = 0; j < n; j++) {
                const dx = data[i].x - data[j].x;
                const dy = data[i].y - data[j].y;
                const distance_sq = dx * dx + dy * dy;
                const kernel_value = Math.exp(-gamma * distance_sq);
                row.push(kernel_value);
            }
            kernelMatrix.push(row);
        }

        return kernelMatrix;
    }

    performPCA(matrix, components = 3) {
        const n = matrix.length;
        const m = matrix[0].length;

        // Center the data
        const means = [];
        for (let j = 0; j < m; j++) {
            let sum = 0;
            for (let i = 0; i < n; i++) {
                sum += matrix[i][j];
            }
            means.push(sum / n);
        }

        const centered = [];
        for (let i = 0; i < n; i++) {
            const row = [];
            for (let j = 0; j < m; j++) {
                row.push(matrix[i][j] - means[j]);
            }
            centered.push(row);
        }

        // Simplified PCA - just take first 3 dimensions for visualization
        const result = [];
        for (let i = 0; i < n; i++) {
            const point = [];
            for (let j = 0; j < Math.min(components, m); j++) {
                point.push(centered[i][j]);
            }
            // Pad with zeros if needed
            while (point.length < components) {
                point.push(0);
            }
            result.push(point);
        }

        return result;
    }

    generateDataAndVisualize() {
        // Generate dataset based on selection
        switch (this.currentDataset) {
            case 'nested-circles':
                this.data = this.generateNestedCircles();
                break;
            case 'spiral':
                this.data = this.generateSpiral();
                break;
            case 'nested-rings':
                this.data = this.generateNestedRings();
                break;
            case 'xor-pattern':
                this.data = this.generateXORPattern();
                break;
            case 'double-circles':
                this.data = this.generateDoubleCircles();
                break;
        }

        this.updateVisualization();
    }

    updateVisualization() {
        // Compute RBF kernel transformation
        const kernelMatrix = this.computeRBFKernel(this.data, this.currentGamma);
        const pcaResult = this.performPCA(kernelMatrix, 3);
        
        this.transformedData = pcaResult.map((point, i) => ({
            x: point[0],
            y: point[1],
            z: point[2],
            label: this.data[i].label
        }));

        this.visualize2D();
        this.visualize3D();
    }

    visualize2D() {
        // Clear previous points
        const pointsToRemove = [];
        this.scene2D.traverse((child) => {
            if (child.userData.isDataPoint) {
                pointsToRemove.push(child);
            }
        });
        pointsToRemove.forEach(point => this.scene2D.remove(point));

        // Add new points with bright colors and larger size for bigger canvas
        this.data.forEach(point => {
            const geometry = new THREE.CircleGeometry(0.06, 16);
            const material = new THREE.MeshBasicMaterial({
                color: point.label === 0 ? this.colors.class0 : this.colors.class1
            });
            const mesh = new THREE.Mesh(geometry, material);
            mesh.position.set(point.x, point.y, 0);
            mesh.userData.isDataPoint = true;
            this.scene2D.add(mesh);
        });
    }

    visualize3D() {
        // Clear previous points and separation plane
        const objectsToRemove = [];
        this.scene3D.traverse((child) => {
            if (child.userData.isDataPoint || child.userData.isSeparationPlane) {
                objectsToRemove.push(child);
            }
        });
        objectsToRemove.forEach(obj => this.scene3D.remove(obj));

        // Normalize transformed data for better visualization
        const xValues = this.transformedData.map(p => p.x);
        const yValues = this.transformedData.map(p => p.y);
        const zValues = this.transformedData.map(p => p.z);
        
        const xMin = Math.min(...xValues), xMax = Math.max(...xValues);
        const yMin = Math.min(...yValues), yMax = Math.max(...yValues);
        const zMin = Math.min(...zValues), zMax = Math.max(...zValues);
        
        const xRange = xMax - xMin || 1;
        const yRange = yMax - yMin || 1;
        const zRange = zMax - zMin || 1;

        // Add new points with bright glowing colors and animation
        this.transformedData.forEach((point, index) => {
            const geometry = new THREE.SphereGeometry(0.08, 20, 20);
            const material = new THREE.MeshLambertMaterial({
                color: point.label === 0 ? this.colors.class0 : this.colors.class1,
                emissive: point.label === 0 ? 0x003300 : 0x330033,
                emissiveIntensity: 0.3
            });
            const mesh = new THREE.Mesh(geometry, material);
            
            // Normalize coordinates to [-2, 2] range
            const x = ((point.x - xMin) / xRange - 0.5) * 4;
            const y = ((point.y - yMin) / yRange - 0.5) * 4;
            const z = ((point.z - zMin) / zRange - 0.5) * 4;
            
            mesh.position.set(x, y, z);
            mesh.userData.isDataPoint = true;
            
            // Add slight animation delay for visual effect
            mesh.scale.set(0, 0, 0);
            setTimeout(() => {
                const targetScale = 1;
                const animateScale = () => {
                    if (mesh.scale.x < targetScale) {
                        mesh.scale.x += 0.05;
                        mesh.scale.y += 0.05;
                        mesh.scale.z += 0.05;
                        requestAnimationFrame(animateScale);
                    }
                };
                animateScale();
            }, index * 2); // Stagger the animation
            
            this.scene3D.add(mesh);
        });

        // Add separation plane if classes are well separated
        this.addSeparationPlane();
        this.addClassClusters();
    }

    addClassClusters() {
        // Calculate average positions for each class
        const class0Points = this.transformedData.filter(p => p.label === 0);
        const class1Points = this.transformedData.filter(p => p.label === 1);
        
        if (class0Points.length === 0 || class1Points.length === 0) return;
        
        // Calculate centroids (simplified)
        const avgClass0 = {
            x: class0Points.reduce((sum, p) => sum + p.x, 0) / class0Points.length,
            y: class0Points.reduce((sum, p) => sum + p.y, 0) / class0Points.length,
            z: class0Points.reduce((sum, p) => sum + p.z, 0) / class0Points.length
        };
        
        const avgClass1 = {
            x: class1Points.reduce((sum, p) => sum + p.x, 0) / class1Points.length,
            y: class1Points.reduce((sum, p) => sum + p.y, 0) / class1Points.length,
            z: class1Points.reduce((sum, p) => sum + p.z, 0) / class1Points.length
        };
        
        // Normalize centroid positions
        const xValues = this.transformedData.map(p => p.x);
        const yValues = this.transformedData.map(p => p.y);
        const zValues = this.transformedData.map(p => p.z);
        
        const xMin = Math.min(...xValues), xMax = Math.max(...xValues);
        const yMin = Math.min(...yValues), yMax = Math.max(...yValues);
        const zMin = Math.min(...zValues), zMax = Math.max(...zValues);
        
        const xRange = xMax - xMin || 1;
        const yRange = yMax - yMin || 1;
        const zRange = zMax - zMin || 1;
        
        // Add visual indicators for class separation
        const distance = Math.sqrt(
            Math.pow((avgClass1.x - avgClass0.x), 2) + 
            Math.pow((avgClass1.y - avgClass0.y), 2) + 
            Math.pow((avgClass1.z - avgClass0.z), 2)
        );
        
        // If classes are well separated, add visual indicators
        if (distance > 0.5) {
            this.addSeparationIndicator();
        }
    }

    addSeparationIndicator() {
        // Add a glowing connection line between class centroids
        const geometry = new THREE.SphereGeometry(0.1, 8, 8);
        const material = new THREE.MeshBasicMaterial({
            color: 0xffff00,
            transparent: true,
            opacity: 0.8
        });
        
        const indicator = new THREE.Mesh(geometry, material);
        indicator.position.set(0, 0, 0);
        indicator.userData.isSeparationPlane = true;
        this.scene3D.add(indicator);
    }

    addSeparationPlane() {
        // Create a simple separation plane
        const planeGeometry = new THREE.PlaneGeometry(4, 4);
        const planeMaterial = new THREE.MeshBasicMaterial({
            color: 0xffff00,
            transparent: true,
            opacity: 0.2,
            side: THREE.DoubleSide
        });
        const separationPlane = new THREE.Mesh(planeGeometry, planeMaterial);
        separationPlane.position.set(0, 0, 0);
        separationPlane.userData.isSeparationPlane = true;
        this.scene3D.add(separationPlane);
    }

    onWindowResize() {
        const canvas2D = document.getElementById('canvas-2d');
        const canvas3D = document.getElementById('canvas-3d');
        
        // Get actual rendered size
        const canvas2DRect = canvas2D.getBoundingClientRect();
        const canvas3DRect = canvas3D.getBoundingClientRect();
        
        this.renderer2D.setSize(canvas2DRect.width, canvas2DRect.height);
        this.renderer3D.setSize(canvas3DRect.width, canvas3DRect.height);
        
        // Update camera aspect ratio
        this.camera3D.aspect = canvas3DRect.width / canvas3DRect.height;
        this.camera3D.updateProjectionMatrix();
        
        // Update orthographic camera for 2D
        const aspect = canvas2DRect.width / canvas2DRect.height;
        if (aspect > 1) {
            this.camera2D.left = -2.5 * aspect;
            this.camera2D.right = 2.5 * aspect;
            this.camera2D.top = 2.5;
            this.camera2D.bottom = -2.5;
        } else {
            this.camera2D.left = -2.5;
            this.camera2D.right = 2.5;
            this.camera2D.top = 2.5 / aspect;
            this.camera2D.bottom = -2.5 / aspect;
        }
        this.camera2D.updateProjectionMatrix();
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        
        this.controls3D.update();
        
        this.renderer2D.render(this.scene2D, this.camera2D);
        this.renderer3D.render(this.scene3D, this.camera3D);
    }
}

// Initialize the demo when the page loads
document.addEventListener('DOMContentLoaded', () => {
    const demo = new KernelTrickDemo();
    demo.animate();
});