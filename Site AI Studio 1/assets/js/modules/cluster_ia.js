/**
 * Módulo: Clusterização e IA
 * Funcionalidade: Gestão de features futuras e animações interativas.
 */

const ClusterIA = {
    isInitialized: false,
    animationInstance: null,

    init: function () {
        if (this.isInitialized) return;
        console.log("ClusterIA Module Initialized");
        this.isInitialized = true;
    },

    /**
     * Inicia a animação "Neural Swarm" no container especificado.
     * @param {string} containerId - ID do container pai.
     * @param {string} buttonId - ID do botão de CTA (para efeito de atração).
     */
    startAnimation: function (containerId, buttonId) {
        console.log("ClusterIA: Starting animation...");
        const container = document.getElementById(containerId);
        if (!container) {
            console.error("ClusterIA: Container not found:", containerId);
            return;
        }

        // Cleanup previous instance if exists
        if (this.animationInstance) {
            this.animationInstance.destroy();
        }

        // Create Canvas overlay
        let canvas = document.getElementById('cluster-neural-canvas');
        if (!canvas) {
            canvas = document.createElement('canvas');
            canvas.id = 'cluster-neural-canvas';
            canvas.className = 'absolute inset-0 w-full h-full pointer-events-none';
            canvas.style.zIndex = '5'; // Explicit Z-Index between BG (0) and Content (10)
            container.insertBefore(canvas, container.firstChild);
        }

        this.animationInstance = new NeuralSwarm(canvas, buttonId);
        this.animationInstance.animate();
        console.log("ClusterIA: Animation running.");
    },

    hide: function () {
        if (this.animationInstance) {
            this.animationInstance.paused = true;
            const canvas = document.getElementById('cluster-neural-canvas');
            if (canvas) canvas.style.display = 'none';
        }
    },

    show: function () {
        const canvas = document.getElementById('cluster-neural-canvas');
        if (canvas) canvas.style.display = 'block';

        if (this.animationInstance) {
            this.animationInstance.paused = false;
            // Re-trigger loop if it stopped completely, but checking internal flag is safer
            this.animationInstance.animate();
        }
    }
};

/**
 * Classe de Animação: Enxame Neural + MiniGame "Soccer Decoded"
 */
class NeuralSwarm {
    constructor(canvas, buttonId) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.button = document.getElementById(buttonId);
        this.particles = [];
        this.fireworks = []; // Fireworks system
        this.mouse = { x: 0, y: 0, isActive: false };
        this.resizeObserver = null;
        this.animationId = null;

        // Game State
        this.score = { home: 0, away: 0 };
        this.activeMessage = { text: '', alpha: 0, timer: 0 }; // For humor messages

        this.goal = {
            active: false,
            x: 0,
            y: 0,
            width: 130, // Wider
            height: 80, // Classic proportions
            pulse: 0
        };
        this.gameConfig = {
            connectionsThreshold: 650, // Calculated for ~30 particles (Hard)
            ballMode: false
        };

        // Milestones Configuration
        this.milestones = {
            1: "Goooooooollllll!",
            300: "Lá vem eles de novo amigo!",
            600: "Uai, ta doido sô!",
            900: "Nem Romário fez tantos gols assim",
            1250: "Isso que eu chamo de disciplina, SIUUU!!!",
            1650: "Beleza, já pode parar...",
            2000: "PELÉ ETERNO!!!",
            2500: "Agora acabou mesmo viu!"
        };

        this.config = {
            particleCount: 60,
            connectionDistance: 120,
            mouseDistance: 200,
            baseColor: '212, 175, 55', // Campo Gold
            pulseSpeed: 0.02
        };

        this.init();
    }

    init() {
        this.resize();
        this.createParticles();
        this.bindEvents();
    }

    bindEvents() {
        this.resizeObserver = new ResizeObserver(() => this.resize());
        this.resizeObserver.observe(this.canvas.parentElement);
        window.addEventListener('resize', () => this.resize());

        document.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mouse.x = e.clientX - rect.left;
            this.mouse.y = e.clientY - rect.top;
            this.mouse.isActive = true;
        });

        document.addEventListener('mouseleave', () => {
            this.mouse.isActive = false;
        });
    }

    resize() {
        const parent = this.canvas.parentElement;
        this.canvas.width = parent.offsetWidth;
        this.canvas.height = parent.offsetHeight;
        this.w = this.canvas.width;
        this.h = this.canvas.height;

        // Reposition Goal if active (Bottom Right)
        this.goal.x = this.w - 150;
        this.goal.y = this.h - 120; // Bottom corner (Height 80 + 40 padding)
    }

    createParticles() {
        this.particles = [];
        for (let i = 0; i < this.config.particleCount; i++) {
            this.particles.push(new Particle(this.w, this.h));
        }
    }

    animate() {
        if (this.paused) return; // Stop loop if paused

        this.ctx.clearRect(0, 0, this.w, this.h);

        // Reset Frame Counters
        let activeConnections = 0;
        const previousBallMode = this.gameConfig.ballMode;

        // --- 1. Draw Connections & Calculate Metric ---
        // Optimization: Reset particle "active" state for this frame
        this.particles.forEach(p => p.hasActiveConnection = false);

        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const dx = this.particles[i].x - this.particles[j].x;
                const dy = this.particles[i].y - this.particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < this.config.connectionDistance) {
                    // Visual Line
                    const opacity = 1 - (distance / this.config.connectionDistance);
                    this.ctx.strokeStyle = `rgba(${this.config.baseColor}, ${opacity * 0.2})`;
                    this.ctx.lineWidth = 1;
                    this.ctx.beginPath();
                    this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
                    this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
                    this.ctx.stroke();

                    // Logic: Count "Active" Connections (Near Mouse)
                    if (this.mouse.isActive) {
                        const distI = Math.hypot(this.mouse.x - this.particles[i].x, this.mouse.y - this.particles[i].y);
                        const distJ = Math.hypot(this.mouse.x - this.particles[j].x, this.mouse.y - this.particles[j].y);

                        // Only count if within "Control Radius"
                        if (distI < 180 || distJ < 180) {
                            activeConnections++;
                            this.particles[i].hasActiveConnection = true;
                            this.particles[j].hasActiveConnection = true;
                        }
                    }
                }
            }
        }

        // --- 2. Game Logic ---
        this.gameConfig.ballMode = activeConnections >= this.gameConfig.connectionsThreshold;

        // Activate Goal if threshold reached
        if (this.gameConfig.ballMode && !this.goal.active) {
            this.goal.active = true;
            this.goal.x = this.w - 150; // Bottom Right
            this.goal.y = this.h - 200;
        }

        // Draw Goal
        if (this.goal.active) {
            this.drawGoal();
            this.checkGoal();
        }

        // --- 3. Update and Draw Particles ---
        this.particles.forEach(p => {
            p.update(this.mouse, this.w, this.h);
            p.draw(this.ctx, this.config.baseColor, this.gameConfig.ballMode && p.hasActiveConnection);
        });

        // --- 4. Fireworks System ---
        this.updateFireworks();

        // --- 5. UI & Messaging ---
        this.drawScoreboard();
        this.drawMessage();

        this.animationId = requestAnimationFrame(() => this.animate());
    }

    drawGoal() {
        this.goal.pulse += 0.1;
        const glow = Math.abs(Math.sin(this.goal.pulse)) * 20;

        this.ctx.save();
        this.ctx.shadowColor = `rgba(${this.config.baseColor}, 0.8)`;
        this.ctx.shadowBlur = 15 + glow;

        // Goal Net Pattern
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        this.ctx.strokeStyle = `rgba(${this.config.baseColor}, 0.8)`;
        this.ctx.lineWidth = 2;

        const gx = this.goal.x;
        const gy = this.goal.y;
        const gw = this.goal.width;
        const gh = this.goal.height;

        this.ctx.strokeRect(gx, gy, gw, gh);

        // Net
        this.ctx.beginPath();
        this.ctx.lineWidth = 0.5;
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        for (let i = 0; i <= gw; i += 10) { this.ctx.moveTo(gx + i, gy); this.ctx.lineTo(gx + i, gy + gh); }
        for (let i = 0; i <= gh; i += 10) { this.ctx.moveTo(gx, gy + i); this.ctx.lineTo(gx + gw, gy + i); }
        this.ctx.stroke();

        this.ctx.restore();

        // Text Hint
        if (this.goal.active && !this.score.justScored) {
            this.ctx.fillStyle = `rgba(255, 255, 255, ${0.5 + Math.sin(this.goal.pulse) * 0.4})`;
            this.ctx.font = "10px monospace";
            this.ctx.fillText("LEVE A BOLA ->", gx - 80, gy + gh / 2 + 3);
        }
    }

    checkGoal() {
        if (!this.goal.active) return;

        // Check if mouse (holding the ball cluster) is inside goal
        if (this.mouse.x > this.goal.x && this.mouse.x < this.goal.x + this.goal.width &&
            this.mouse.y > this.goal.y && this.mouse.y < this.goal.y + this.goal.height) {

            this.triggerGoal();
        }
    }

    triggerGoal() {
        this.score.home++;
        this.goal.active = false; // Hide goal
        this.goal.pulse = 0;

        // Check Milestones
        if (this.milestones[this.score.home]) {
            this.showToast(this.milestones[this.score.home]);

            // Endgame Trigger
            if (this.score.home === 2500) {
                setTimeout(() => {
                    window.open('sobre_autor.html', '_blank');
                }, 2000); // 2s delay to read the message
            }
        }

        // Spawn Fireworks
        for (let i = 0; i < 5; i++) {
            this.spawnFirework(this.goal.x + this.goal.width / 2, this.goal.y + this.goal.height / 2);
        }

        // Temporarily reduce particle count or disperse them for effect? 
        // For now just keep running.
    }

    drawScoreboard() {
        if (this.score.home > 0) {
            this.ctx.save();
            this.ctx.font = "bold 20px 'Courier New', monospace";
            this.ctx.fillStyle = `rgba(${this.config.baseColor}, 0.9)`;
            this.ctx.textAlign = "right";
            this.ctx.fillText(`PLACAR: ${this.score.home} x 0`, this.w - 30, this.h - 20);
            this.ctx.restore();
        }
    }

    showToast(text) {
        this.activeMessage.text = text;
        this.activeMessage.alpha = 1.0;
        this.activeMessage.timer = 300; // Frames ~ 5 seconds
    }

    drawMessage() {
        if (this.activeMessage.alpha > 0) {
            this.ctx.save();
            this.ctx.globalAlpha = Math.min(1, this.activeMessage.alpha);

            // Background Strip
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            this.ctx.fillRect(0, this.h - 80, this.w, 50);

            // Text
            this.ctx.font = "bold 18px 'Inter', sans-serif";
            this.ctx.fillStyle = '#D4AF37'; // Gold
            this.ctx.textAlign = "center";
            this.ctx.textBaseline = "middle";
            this.ctx.fillText(this.activeMessage.text, this.w / 2, this.h - 55);

            this.ctx.restore();

            // Fade out logic
            this.activeMessage.timer--;
            if (this.activeMessage.timer < 50) {
                this.activeMessage.alpha -= 0.02;
            }
        }
    }

    // --- Fireworks System ---
    spawnFirework(x, y) {
        const count = 30;
        for (let i = 0; i < count; i++) {
            this.fireworks.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 8,
                vy: (Math.random() - 0.5) * 8,
                life: 1.0,
                color: Math.random() > 0.5 ? '255, 255, 255' : this.config.baseColor
            });
        }
    }

    updateFireworks() {
        for (let i = this.fireworks.length - 1; i >= 0; i--) {
            const fw = this.fireworks[i];
            fw.x += fw.vx;
            fw.y += fw.vy;
            fw.vy += 0.1; // Gravity
            fw.life -= 0.02;

            this.ctx.fillStyle = `rgba(${fw.color}, ${fw.life})`;
            this.ctx.beginPath();
            this.ctx.arc(fw.x, fw.y, 2, 0, Math.PI * 2);
            this.ctx.fill();

            if (fw.life <= 0) {
                this.fireworks.splice(i, 1);
            }
        }
    }


    destroy() {
        if (this.animationId) cancelAnimationFrame(this.animationId);
        if (this.resizeObserver) this.resizeObserver.disconnect();
    }
}

class Particle {
    constructor(w, h) {
        this.x = Math.random() * w;
        this.y = Math.random() * h;
        this.vx = (Math.random() - 0.5) * 1.5;
        this.vy = (Math.random() - 0.5) * 1.5;
        this.size = Math.random() * 2 + 1;
        this.pulse = Math.random() * Math.PI;
        this.hasActiveConnection = false;
    }

    update(mouse, w, h) { // Same physics as before
        this.x += this.vx;
        this.y += this.vy;
        this.pulse += 0.05;
        this.currentSize = this.size + Math.sin(this.pulse) * 0.5;

        // Mouse Attraction
        if (mouse.isActive) {
            const dx = mouse.x - this.x;
            const dy = mouse.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            // Stronger pull when forming a "Ball" (game mode)
            const pullRadius = 200;

            if (dist < pullRadius) {
                const force = (pullRadius - dist) / pullRadius;
                this.vx += (dx / dist) * force * 0.6; // Slightly stronger pull
                this.vy += (dy / dist) * force * 0.6;
            }
        }

        this.vx *= 0.95;
        this.vy *= 0.95;

        // Wandering
        if (Math.abs(this.vx) < 0.1) this.vx += (Math.random() - 0.5) * 0.2;
        if (Math.abs(this.vy) < 0.1) this.vy += (Math.random() - 0.5) * 0.2;

        // Boundaries
        if (this.x < 0) this.x = w;
        if (this.x > w) this.x = 0;
        if (this.y < 0) this.y = h;
        if (this.y > h) this.y = 0;
    }

    draw(ctx, color, isSoccerBall) {
        if (isSoccerBall) {
            ctx.font = `${Math.max(14, this.currentSize * 5)}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('⚽', this.x, this.y);
        } else {
            ctx.fillStyle = `rgba(${color}, 0.6)`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, Math.max(0, this.currentSize), 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

// Expose to window
window.ClusterIA = ClusterIA;
