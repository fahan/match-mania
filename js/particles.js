// Particle System
class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 5;
        this.vy = (Math.random() - 0.5) * 5 - 2;
        this.gravity = 0.2;
        this.life = 1;
        this.decay = 0.02;
        this.size = Math.random() * 8 + 4;
        this.color = color;
    }

    update() {
        this.vx *= 0.98;
        this.vy += this.gravity;
        this.x += this.vx;
        this.y += this.vy;
        this.life -= this.decay;
        this.size *= 0.98;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    isDead() {
        return this.life <= 0;
    }
}

class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    emit(x, y, color, count = 10) {
        for (let i = 0; i < count; i++) {
            this.particles.push(new Particle(x, y, color));
        }
    }

    update() {
        this.particles = this.particles.filter(particle => {
            particle.update();
            return !particle.isDead();
        });
    }

    draw(ctx) {
        this.particles.forEach(particle => particle.draw(ctx));
    }

    clear() {
        this.particles = [];
    }
}

// Combo Text Effect
class ComboText {
    constructor(text, x, y) {
        this.text = text;
        this.x = x;
        this.y = y;
        this.startY = y;
        this.life = 1;
        this.scale = 1;
    }

    update() {
        this.y -= 2;
        this.life -= 0.02;
        this.scale = 1 + (1 - this.life) * 0.5;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.font = `bold ${30 * this.scale}px Arial`;
        ctx.fillStyle = '#FF6B6B';
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 3;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeText(this.text, this.x, this.y);
        ctx.fillText(this.text, this.x, this.y);
        ctx.restore();
    }

    isDead() {
        return this.life <= 0;
    }
}

class FloatingTextSystem {
    constructor() {
        this.texts = [];
    }

    add(text, x, y) {
        this.texts.push(new ComboText(text, x, y));
    }

    update() {
        this.texts = this.texts.filter(text => {
            text.update();
            return !text.isDead();
        });
    }

    draw(ctx) {
        this.texts.forEach(text => text.draw(ctx));
    }

    clear() {
        this.texts = [];
    }
}
