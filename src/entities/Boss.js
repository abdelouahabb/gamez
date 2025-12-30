export class Boss {
    constructor(x, y, tileSize) {
        this.x = x;
        this.y = y;
        this.tileSize = tileSize;
        this.width = tileSize * 3;
        this.height = tileSize * 3;
        this.baseY = y;
        this.health = 3;
        this.isDead = false;
        this.bobOffset = 0;
        this.bobPulse = 0;
        this.direction = -1;
        this.speed = 2;
    }

    update() {
        if (this.isDead) return;

        // Horizontal movement
        this.x += this.speed * this.direction;
        if (Math.random() < 0.02) this.direction *= -1;
        if (this.x < 1000) this.direction = 1;
        if (this.x > 2100) this.direction = -1;

        // Bobbing animation
        this.bobOffset = Math.sin(Date.now() * 0.005) * 10;
        this.bobPulse = Math.sin(Date.now() * 0.01) * 2;
    }

    render(ctx, cameraX) {
        if (this.isDead) return;

        const drawX = this.x - cameraX;
        const drawY = this.y + this.bobOffset;
        const s = this.width / 10;

        ctx.save();
        ctx.translate(drawX + this.width / 2, drawY + this.height / 2);
        if (this.direction === 1) ctx.scale(-1, 1);

        // Body (Color shifts based on health: Green -> Yellow -> Red)
        let bodyColor = '#FF0000'; // Default Red (1 HP)
        if (this.health === 3) bodyColor = '#32CD32'; // Lime Green
        else if (this.health === 2) bodyColor = '#FFFF00'; // Yellow

        ctx.fillStyle = bodyColor;
        ctx.fillRect(-5 * s, -5 * s, 10 * s, 10 * s);

        // Ears
        ctx.fillRect(-6 * s, -4 * s, 2 * s, 2 * s);
        ctx.fillRect(4 * s, -4 * s, 2 * s, 2 * s);

        // Face
        ctx.fillStyle = '#D2B48C';
        ctx.fillRect(-3 * s, 0, 6 * s, 4 * s);

        // Eyes (Evil red glow)
        ctx.fillStyle = '#FF0000';
        ctx.fillRect(1 * s, -2 * s, 1.5 * s, 1.5 * s);
        ctx.fillRect(-2.5 * s, -2 * s, 1.5 * s, 1.5 * s);

        // Crown
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.moveTo(-4 * s, -5 * s);
        ctx.lineTo(-4 * s, -7 * s);
        ctx.lineTo(-2 * s, -6 * s);
        ctx.lineTo(0 * s, -8 * s);
        ctx.lineTo(2 * s, -6 * s);
        ctx.lineTo(4 * s, -7 * s);
        ctx.lineTo(4 * s, -5 * s);
        ctx.fill();

        // Health Bar UI above boss
        ctx.restore();
        ctx.fillStyle = '#000';
        ctx.fillRect(drawX, drawY - 30, this.width, 10);
        ctx.fillStyle = '#FF0000';
        ctx.fillRect(drawX, drawY - 30, (this.health / 3) * this.width, 10);
    }

    takeDamage() {
        this.health--;
        if (this.health <= 0) {
            this.isDead = true;
            return true;
        }
        return false;
    }
}
