/**
 * Premium Orbital Particle Loader Architecture
 * High-performance, delta-time normalized interactive rendering pipeline.
 */

class Particle {
    constructor(innerRadius, ringWidth) {
        // Uniform Area Distribution to prevent clustering across the orbital ring
        const rMinSq = innerRadius * innerRadius;
        const rMaxSq = (innerRadius + ringWidth) * (innerRadius + ringWidth);
        this.radiusFactor = Math.sqrt(Math.random() * (rMaxSq - rMinSq) + rMinSq) / innerRadius;
        
        // Phase and Speed Matrix
        this.angle = Math.random() * Math.PI * 2;
        this.baseSpeed = 0.0008 + Math.random() * 0.0012; // Slow luxury drift
        
        // Physical Vector Space
        this.x = 0;
        this.y = 0;
        this.vx = 0;
        this.vy = 0;
        
        // Visual Presentation Properties
        this.size = 0.7 + Math.random() * 1.1;
        this.alpha = 0.25 + Math.random() * 0.65;
        
        // Physics Fine-Tuning Coefficients
        this.springStrength = 0.05;
        this.damping = 0.88;
    }

    /**
     * Physics update tick driven by precise delta time mapping
     */
    update(centerX, centerY, currentBaseRadius, mouse, dt) {
        // 1. Progress current orbital trajectory frame-rate independently
        this.angle += this.baseSpeed * dt;

        // 2. Map current resolution radius
        const dynamicRadius = currentBaseRadius * this.radiusFactor;

        // 3. Compute current anchor node in orbit coordinate system
        const anchorX = centerX + Math.cos(this.angle) * dynamicRadius;
        const anchorY = centerY + Math.sin(this.angle) * dynamicRadius;

        // Initialize spatial initialization coordinate on first frame load
        if (this.x === 0 && this.y === 0) {
            this.x = anchorX;
            this.y = anchorY;
        }

        // 4. Interaction Repulsion Vectors (Calculated against current physics space)
        const mouseDx = this.x - mouse.x;
        const mouseDy = this.y - mouse.y;
        const mouseDistance = Math.hypot(mouseDx, mouseDy);

        if (mouseDistance < mouse.radius && mouseDistance > 0) {
            // Smooth, non-linear physical push curve
            const proximityForce = (mouse.radius - mouseDistance) / mouse.radius;
            const pushIntensity = proximityForce * proximityForce * mouse.strength;
            
            this.vx += (mouseDx / mouseDistance) * pushIntensity * dt;
            this.vy += (mouseDy / mouseDistance) * pushIntensity * dt;
        }

        // 5. Restorative Gravity Vector (Pulling back to moving anchor coordinate)
        const restoreDx = anchorX - this.x;
        const restoreDy = anchorY - this.y;

        this.vx += restoreDx * this.springStrength * dt;
        this.vy += restoreDy * this.springStrength * dt;

        // 6. Apply physical damping relative to delta timeline steps
        const currentDamping = Math.pow(this.damping, dt);
        this.vx *= currentDamping;
        this.vy *= currentDamping;

        // 7. Step coordinates forwards
        this.x += this.vx * dt;
        this.y += this.vy * dt;
    }

    /**
     * Render phase using unified high-efficiency composite layers
     */
    draw(ctx) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${this.alpha})`;
        ctx.fill();
    }
}

class SimulationManager {
    constructor() {
        this.canvas = document.getElementById('particleCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Core Variables
        this.particles = [];
        this.particleCount = 950; // Boosted slightly to keep ring density uniform at larger scale
        this.baseRadius = 0;
        this.ringWidth = 65; // Balanced for the wider ring dimension
        
        // Runtime Environment Anchors
        this.lastTime = performance.now();
        this.progress = 0;
        
        // Interaction settings - Tightened radius to 50 for a highly localized response
        this.mouse = { x: -1000, y: -1000, radius: 50, strength: 1.6 };
        
        this.initDOM();
        this.resize(false);
        this.buildParticleCloud();
        this.bindGlobalEvents();
        this.loop(this.lastTime);
    }

    initDOM() {
        this.percentText = document.getElementById('loaderPercentage');
        this.barFill = document.getElementById('loaderBarFill');
    }

    /**
     * Handle responsive geometric scaling without breaking loop structures
     */
    resize(isDynamicAdjustment = true) {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        
        // High-DPI Display normalization
        const dpr = window.devicePixelRatio || 1;
        this.canvas.width = this.width * dpr;
        this.canvas.height = this.height * dpr;
        this.ctx.scale(dpr, dpr);
        
        this.centerX = this.width / 2;
        this.centerY = this.height / 2;

        // Increased multiplier from 0.24 to 0.35 for a much grander orbital footprint
        this.baseRadius = Math.min(this.width, this.height) * 0.35;
        if (this.baseRadius < 180) this.baseRadius = 180; // Clamped protection size
    }

    buildParticleCloud() {
        this.particles = [];
        for (let i = 0; i < this.particleCount; i++) {
            this.particles.push(new Particle(this.baseRadius, this.ringWidth));
        }
    }

    bindGlobalEvents() {
        window.addEventListener('resize', () => {
            this.resize(true);
        });

        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });

        window.addEventListener('mouseleave', () => {
            this.mouse.x = -1000;
            this.mouse.y = -1000;
        });
    }

    /**
     * Non-linear counter progression for a luxury fluid aesthetic
     */
    processLoaderMetrics(dt) {
        if (this.progress < 100) {
            const balanceFactor = (100 - this.progress) * 0.012;
            const randomizedJitter = Math.random() * 0.35;
            const stepIncrement = Math.max(0.15, balanceFactor + randomizedJitter) * dt;
            
            this.progress = Math.min(100, this.progress + stepIncrement);
            
            const displayPercentage = Math.floor(this.progress);
            this.percentText.textContent = `${displayPercentage}%`;
            this.barFill.style.width = `${displayPercentage}%`;
        }
    }

    /**
     * High Performance Animation Loop Routine
     */
    loop(currentTime) {
        let dt = (currentTime - this.lastTime) / 16.666;
        this.lastTime = currentTime;

        if (dt > 4) dt = 4;

        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(0, 0, this.width, this.height);

        // Core visual composite soft-glow pass
        this.ctx.shadowBlur = 4;
        this.ctx.shadowColor = 'rgba(255, 255, 255, 0.3)';

        // Batch execution routine
        for (let i = 0; i < this.particles.length; i++) {
            const particle = this.particles[i];
            particle.update(this.centerX, this.centerY, this.baseRadius, this.mouse, dt);
            particle.draw(this.ctx);
        }

        this.ctx.shadowBlur = 0;

        this.processLoaderMetrics(dt);

        requestAnimationFrame((timestamp) => this.loop(timestamp));
    }
}

// Global execution wrapper
window.addEventListener('DOMContentLoaded', () => {
    new SimulationManager();
}); 