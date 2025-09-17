class ParticleGalaxy {
    constructor() {
        this.canvas = document.getElementById('particleCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.mouse = { x: 0, y: 0 };
        this.colorPalettes = [
            ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57'],
            ['#ff9a9e', '#fecfef', '#fecfef', '#a8edea', '#fed6e3'],
            ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe'],
            ['#43e97b', '#38f9d7', '#667eea', '#764ba2', '#f093fb']
        ];
        this.currentPalette = 0;
        this.speed = 1;
        
        this.init();
        this.setupEventListeners();
        this.animate();
        this.createCustomCursor();
    }

    init() {
        this.resizeCanvas();
        this.createParticles();
    }

    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    createParticles() {
        this.particles = [];
        const particleCount = Math.min(150, Math.floor((this.canvas.width * this.canvas.height) / 15000));
        
        for (let i = 0; i < particleCount; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 2,
                vy: (Math.random() - 0.5) * 2,
                radius: Math.random() * 3 + 1,
                color: this.getRandomColor(),
                alpha: Math.random() * 0.8 + 0.2,
                pulse: Math.random() * Math.PI * 2,
                originalRadius: 0
            });
            this.particles[i].originalRadius = this.particles[i].radius;
        }
    }

    getRandomColor() {
        const colors = this.colorPalettes[this.currentPalette];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    setupEventListeners() {
        window.addEventListener('resize', () => this.resizeCanvas());
        
        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
            this.updateCustomCursor(e.clientX, e.clientY);
        });

        document.getElementById('colorBtn').addEventListener('click', () => {
            this.currentPalette = (this.currentPalette + 1) % this.colorPalettes.length;
            this.particles.forEach(particle => {
                particle.color = this.getRandomColor();
            });
        });

        document.getElementById('speedBtn').addEventListener('click', () => {
            this.speed = this.speed === 1 ? 2 : this.speed === 2 ? 0.5 : 1;
        });

        document.getElementById('resetBtn').addEventListener('click', () => {
            this.createParticles();
        });
    }

    createCustomCursor() {
        const cursor = document.createElement('div');
        cursor.className = 'custom-cursor';
        document.body.appendChild(cursor);
        this.cursor = cursor;
    }

    updateCustomCursor(x, y) {
        if (this.cursor) {
            this.cursor.style.left = (x - 10) + 'px';
            this.cursor.style.top = (y - 10) + 'px';
        }
    }

    updateParticles() {
        this.particles.forEach(particle => {
            // Movimiento básico
            particle.x += particle.vx * this.speed;
            particle.y += particle.vy * this.speed;

            // Rebote en bordes
            if (particle.x < 0 || particle.x > this.canvas.width) particle.vx *= -1;
            if (particle.y < 0 || particle.y > this.canvas.height) particle.vy *= -1;

            // Interacción con el mouse
            const dx = this.mouse.x - particle.x;
            const dy = this.mouse.y - particle.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 100) {
                const force = (100 - distance) / 100;
                particle.vx -= (dx / distance) * force * 0.5;
                particle.vy -= (dy / distance) * force * 0.5;
                particle.radius = particle.originalRadius * (1 + force);
                particle.alpha = Math.min(1, particle.alpha + force * 0.02);
            } else {
                particle.radius += (particle.originalRadius - particle.radius) * 0.05;
                particle.alpha += (0.6 - particle.alpha) * 0.02;
            }

            // Efecto de pulso
            particle.pulse += 0.02;
            particle.radius += Math.sin(particle.pulse) * 0.3;

            // Limitar velocidad
            const maxSpeed = 3;
            const speed = Math.sqrt(particle.vx * particle.vx + particle.vy * particle.vy);
            if (speed > maxSpeed) {
                particle.vx = (particle.vx / speed) * maxSpeed;
                particle.vy = (particle.vy / speed) * maxSpeed;
            }
        });
    }

    drawConnections() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        this.ctx.lineWidth = 1;

        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const dx = this.particles[i].x - this.particles[j].x;
                const dy = this.particles[i].y - this.particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < 120) {
                    this.ctx.globalAlpha = (120 - distance) / 120 * 0.3;
                    this.ctx.beginPath();
                    this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
                    this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
                    this.ctx.stroke();
                }
            }
        }
        this.ctx.globalAlpha = 1;
    }

    drawParticles() {
        this.particles.forEach(particle => {
            this.ctx.globalAlpha = particle.alpha;
            
            // Sombra brillante
            this.ctx.shadowColor = particle.color;
            this.ctx.shadowBlur = particle.radius * 2;
            
            // Gradiente radial
            const gradient = this.ctx.createRadialGradient(
                particle.x, particle.y, 0,
                particle.x, particle.y, particle.radius
            );
            gradient.addColorStop(0, particle.color);
            gradient.addColorStop(1, 'transparent');
            
            this.ctx.fillStyle = gradient;
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Punto central brillante
            this.ctx.shadowBlur = 0;
            this.ctx.fillStyle = 'white';
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.radius * 0.3, 0, Math.PI * 2);
            this.ctx.fill();
        });
        
        this.ctx.globalAlpha = 1;
        this.ctx.shadowBlur = 0;
    }

    animate() {
        this.ctx.fillStyle = 'rgba(12, 12, 12, 0.05)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.updateParticles();
        this.drawConnections();
        this.drawParticles();
        
        requestAnimationFrame(() => this.animate());
    }
}

// Inicializar cuando la página cargue
window.addEventListener('load', () => {
    new ParticleGalaxy();
});