export class Gem {
    constructor(x, y, tileSize, color = '#00FFFF', scale = 1) {
        this.x = x;
        this.y = y;
        this.tileSize = tileSize;
        this.width = tileSize * 0.5 * scale;
        this.height = tileSize * 0.5 * scale;
        this.collected = false;
        this.bobOffset = 0;
        this.bobSpeed = 0.05;
        this.color = color;
        this.scale = scale;
    }

    update() {
        this.bobOffset += this.bobSpeed;
    }

    render(ctx, cameraX) {
        if (this.collected) return;

        ctx.save();
        const drawX = this.x - cameraX;
        const bob = Math.sin(this.bobOffset) * 5;

        // Gem shape (Diamond)
        ctx.translate(drawX + this.width / 2, this.y + this.height / 2 + bob);

        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.moveTo(0, -this.height / 2);
        ctx.lineTo(this.width / 2, 0);
        ctx.lineTo(0, this.height / 2);
        ctx.lineTo(-this.width / 2, 0);
        ctx.closePath();
        ctx.fill();

        // Shine
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.fillRect(-2, -this.height / 4, 4, this.height / 2);

        ctx.restore();
    }
}
