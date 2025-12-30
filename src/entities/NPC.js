export class NPC {
    constructor(x, y, tileSize, range = 100, color = '#8B4513', scale = 1) {
        this.x = x;
        this.startX = x;
        this.y = y;
        this.tileSize = tileSize;
        this.width = tileSize * 0.8 * scale;
        this.height = tileSize * 0.8 * scale;
        this.range = range;
        this.speed = 1.5;
        this.direction = 1;
        this.isDead = false;
        this.color = color;
        this.scale = Math.min(scale, 1.2);
        this.vy = 0;
        this.gravity = 0.8;
        this.grounded = false;
    }

    update(level) {
        if (this.isDead) return;

        // Apply Gravity
        this.vy += this.gravity;
        this.y += this.vy;

        // Vertical Collision (Ground)
        this.grounded = false;
        const margin = 4;
        const left = Math.floor((this.x + margin) / level.tileSize);
        const right = Math.floor((this.x + this.width - margin) / level.tileSize);
        const bottom = Math.floor((this.y + this.height) / level.tileSize);

        for (let x = left; x <= right; x++) {
            const tile = level.getTile(x, bottom);
            if (tile === 1 || tile === 2) {
                this.y = bottom * level.tileSize - this.height;
                this.vy = 0;
                this.grounded = true;
                break;
            }
        }

        // Horizontal Movement & Collision
        const nextX = this.x + (this.speed * this.direction);
        const nextLeft = Math.floor(nextX / level.tileSize);
        const nextRight = Math.floor((nextX + this.width) / level.tileSize);
        const top = Math.floor((this.y + margin) / level.tileSize);
        const mid = Math.floor((this.y + this.height / 2) / level.tileSize);
        const low = Math.floor((this.y + this.height - margin) / level.tileSize);

        let collision = false;
        if (this.direction === 1) {
            if (level.getTile(nextRight, top) !== 0 ||
                level.getTile(nextRight, mid) !== 0 ||
                level.getTile(nextRight, low) !== 0) collision = true;
        } else {
            if (level.getTile(nextLeft, top) !== 0 ||
                level.getTile(nextLeft, mid) !== 0 ||
                level.getTile(nextLeft, low) !== 0) collision = true;
        }

        if (collision) {
            this.direction *= -1;
        } else {
            this.x = nextX;
        }

        // Ledge Detection (Reverse if at edge)
        const frontX = this.direction === 1 ? right : left;
        const frontTileBelow = level.getTile(frontX, bottom);
        if (this.grounded && frontTileBelow === 0) {
            this.direction *= -1;
        }

        // Range Control (Optional but kept)
        if (Math.abs(this.x - this.startX) > this.range) {
            this.direction *= -1;
        }

        // Death by falling
        if (this.y > (level.height + 2) * level.tileSize) {
            this.isDead = true;
        }
    }

    render(ctx, cameraX) {
        if (this.isDead) return;
        ctx.save();
        const drawX = this.x - cameraX;
        ctx.translate(drawX + this.width / 2, this.y + this.height / 2);
        if (this.direction === -1) ctx.scale(-1, 1);

        // Draw Monkey Rival (Procedural Pixel Art)
        const s = this.width / 8;

        // Face/Body (Dynamic Color)
        ctx.fillStyle = this.color;
        ctx.fillRect(-3 * s, -3 * s, 6 * s, 6 * s);

        // Ears
        ctx.fillRect(-4 * s, -2 * s, 2 * s, 2 * s);
        ctx.fillRect(2 * s, -2 * s, 2 * s, 2 * s);

        // Face Detail (Lighter version of color or beige)
        ctx.fillStyle = '#D2B48C';
        ctx.fillRect(-2 * s, 0, 4 * s, 3 * s);

        // Eyes (Black)
        ctx.fillStyle = '#000';
        ctx.fillRect(1 * s, -1 * s, 1 * s, 1 * s);
        ctx.fillRect(-2 * s, -1 * s, 1 * s, 1 * s);

        ctx.restore();
    }
}
