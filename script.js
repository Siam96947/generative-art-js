// Cache the canvas and context
const canvas = document.getElementById('generative-art-canvas');
const ctx = canvas.getContext('2d');

// Canvas setup - Match to window size
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Configuration options
const config = {
    particleCount: 150,     // Initial particle pool size
    maxDistance: 130,      // Max distance for connecting lines
    mouseRadius: 160,      // Mouse attraction radius
    baseHue: Math.random() * 360, // Random starting hue for unique color each load
};

// Application state
const particles = [];
const mouse = { x: null, y: null };

// Handle window resizing to keep the canvas full-screen
window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    config.baseHue = Math.random() * 360; // Refresh color scheme
    initParticles();
});

// Track mouse position
window.addEventListener('mousemove', (e) => {
    mouse.x = e.x;
    mouse.y = e.y;
});

// Particle Class to manage individual particle logic
class Particle {
    constructor(x, y) {
        this.reset(x, y);
    }

    // Set or reset particle properties
    reset(x, y) {
        this.x = x || Math.random() * canvas.width;
        this.y = y || Math.random() * canvas.height;
        this.size = Math.random() * 3 + 1; // Size variation
        this.speedX = (Math.random() - 0.5) * 1.8; // Random horizontal speed
        this.speedY = (Math.random() - 0.5) * 1.8; // Random vertical speed
    }

    // Update particle position and keep it within bounds
    update() {
        this.x += this.speedX;
        this.y += this.speedY;

        // Wrap around screen edges
        if (this.x < 0) this.x = canvas.width;
        if (this.x > canvas.width) this.x = 0;
        if (this.y < 0) this.y = canvas.height;
        if (this.y > canvas.height) this.y = 0;
    }

    // Draw the particle as a circle
    draw(hue) {
        ctx.fillStyle = `hsla(${hue}, 80%, 65%, 0.9)`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Initial creation of the particle pool
function initParticles() {
    particles.length = 0; // Clear existing
    for (let i = 0; i < config.particleCount; i++) {
        particles.push(new Particle());
    }
}

// Draw the connecting lines between particles and to the mouse
function drawLines() {
    // Increment hue for a smooth, dynamic gradient over time
    config.baseHue += 0.05;

    for (let i = 0; i < particles.length; i++) {
        const p1 = particles[i];

        // Draw line to mouse if within radius
        const dxMouse = p1.x - mouse.x;
        const dyMouse = p1.y - mouse.y;
        const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);

        if (distMouse < config.mouseRadius) {
            ctx.strokeStyle = `hsla(${config.baseHue + 50}, 80%, 75%, ${1 - distMouse / config.mouseRadius})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
        }

        // Draw lines between particles if within radius
        for (let j = i + 1; j < particles.length; j++) {
            const p2 = particles[j];
            const dx = p1.x - p2.x;
            const dy = p1.y - p2.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < config.maxDistance) {
                // Line color uses base hue with some alpha transparency based on distance
                ctx.strokeStyle = `hsla(${config.baseHue}, 80%, 60%, ${1 - distance / config.maxDistance})`;
                ctx.lineWidth = 0.5;
                ctx.beginPath();
                ctx.moveTo(p1.x, p1.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.stroke();
            }
        }
    }
}

// Main animation loop
function animate() {
    // Clear canvas with a slightly semi-transparent dark navy to create trails
    ctx.fillStyle = 'rgba(13, 17, 23, 0.3)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let p of particles) {
        p.update();
        p.draw(config.baseHue);
    }
    
    drawLines();
    
    requestAnimationFrame(animate); // Keep the animation going
}

// Entry point: Initialize and start the animation
initParticles();
animate();