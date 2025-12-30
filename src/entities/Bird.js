export class Bird {
    constructor(x, y, tileSize, speed = 2) {
        this.x = x;
        this.y = y;
        this.startX = x;
        this.startY = y;
        this.tileSize = tileSize;
        this.width = tileSize * 0.7;
        this.height = tileSize * 0.5;
        this.speed = speed;
        this.isDead = false;
        this.flapValue = 0;
        this.direction = -1;

        // Randomized movement variety
        this.sineAmplitude = 30 + Math.random() * 70;
        this.sineSpeed = 0.002 + Math.random() * 0.008;
        this.sinePhase = Math.random() * Math.PI * 2;
    }

    update() {
        if (this.isDead) return;

        // Horizontal movement
        this.x += this.speed * this.direction;

        // Sine wave vertical movement with variety
        this.y = this.startY + Math.sin(Date.now() * this.sineSpeed + this.sinePhase) * this.sineAmplitude;

        // Flapping animation
        this.flapValue = Math.sin(Date.now() * 0.02);

        // Reverse direction at level bounds (simplified)
        if (this.x < 100) this.direction = 1;
        if (this.x > 3000) this.direction = -1;
    }

    render(ctx, cameraX) {
        if (this.isDead) return;

        const drawX = this.x - cameraX;
        const s = this.width / 8;

        ctx.save();
        ctx.translate(drawX + this.width / 2, this.y + this.height / 2);
        if (this.direction === 1) ctx.scale(-1, 1);

        // Wings (Flapping)
        ctx.fillStyle = '#FF4500'; // Orange-red
        const wingTipY = -6 * s * this.flapValue;

        ctx.beginPath();
        ctx.moveTo(-2 * s, 0);
        ctx.lineTo(-6 * s, wingTipY);
        ctx.lineTo(-2 * s, -2 * s);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(4 * s, wingTipY);
        ctx.lineTo(0, -2 * s);
        ctx.fill();

        // Body (Circle)
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(0, 0, 3 * s, 0, Math.PI * 2);
        ctx.fill();

        // Beak
        ctx.fillStyle = '#F4A460';
        ctx.beginPath();
        ctx.moveTo(-3 * s, 0);
        ctx.lineTo(-6 * s, 1 * s);
        ctx.lineTo(-3 * s, 2 * s);
        ctx.fill();

        // Eye
        ctx.fillStyle = '#000';
        ctx.fillRect(-2 * s, -1 * s, 1 * s, 1 * s);

        ctx.restore();
    }
}
