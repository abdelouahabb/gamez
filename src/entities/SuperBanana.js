export class SuperBanana {
    constructor(x, y, tileSize) {
        this.x = x;
        this.y = y;
        this.tileSize = tileSize;
        this.width = tileSize * 0.8;
        this.height = tileSize * 0.8;
        this.collected = false;
        this.timer = 0;
    }

    update() {
        this.timer += 0.1;
    }

    render(ctx, cameraX) {
        if (this.collected) return;

        ctx.save();
        const drawX = this.x - cameraX;
        const bob = Math.sin(this.timer) * 10;
        ctx.translate(drawX + this.width / 2, this.y + this.height / 2 + bob);

        // Procedural Flashing Gold Banana
        const s = this.width / 8;
        const hue = (Math.floor(this.timer * 50) % 360);
        ctx.fillStyle = `hsl(50, 100%, ${50 + Math.sin(this.timer * 5) * 20}%)`;
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#FFD700';

        // Banana shape
        ctx.beginPath();
        ctx.moveTo(-3 * s, -1 * s);
        ctx.quadraticCurveTo(0, -4 * s, 3 * s, -1 * s);
        ctx.quadraticCurveTo(4 * s, 2 * s, 0, 4 * s);
        ctx.quadraticCurveTo(-4 * s, 2 * s, -3 * s, -1 * s);
        ctx.fill();

        // Stem
        ctx.fillStyle = '#4b3621';
        ctx.fillRect(-1 * s, -4 * s, 2 * s, 2 * s);

        ctx.restore();
    }
}
