export class Player {
    constructor(x, y, tileSize) {
        this.x = x;
        this.y = y;
        this.tileSize = tileSize;
        this.width = tileSize * 0.7;
        this.height = tileSize * 0.8;
        this.vx = 0;
        this.vy = 0;
        this.speed = 5;
        this.jumpForce = 14;
        this.gravity = 0.8;
        this.grounded = false;
        this.facing = 1;
        this.score = 0;
        this.isSuper = false;
        this.superTimer = 0;
    }

    update(input, level, audio) {
        if (this.superTimer > 0) {
            this.superTimer--;
            if (this.superTimer === 0) {
                this.isSuper = false;
            }
        }

        if (input.isPressed('ArrowLeft') || input.isPressed('KeyA')) {
            this.vx = Math.max(this.vx - 1.2, -this.speed);
            this.facing = -1;
        } else if (input.isPressed('ArrowRight') || input.isPressed('KeyD')) {
            this.vx = Math.min(this.vx + 1.2, this.speed);
            this.facing = 1;
        } else {
            this.vx *= 0.8;
        }

        if ((input.isPressed('ArrowUp') || input.isPressed('Space') || input.isPressed('KeyW')) && this.grounded) {
            this.vy = -this.jumpForce;
            this.grounded = false;
            if (audio) audio.playJump();
        }

        this.vy += this.gravity;
        this.x += this.vx;
        this.y += this.vy;

        this.grounded = false;
        const margin = 2;
        const left = Math.floor((this.x + margin) / level.tileSize);
        const right = Math.floor((this.x + this.width - margin) / level.tileSize);
        const bottom = Math.floor((this.y + this.height) / level.tileSize);

        for (let x = left; x <= right; x++) {
            if (level.getTile(x, bottom) === 1 || level.getTile(x, bottom) === 2) {
                this.y = bottom * level.tileSize - this.height;
                this.vy = 0;
                this.grounded = true;
                break;
            }
        }

        if (this.x < 0) this.x = 0;
        if (this.x + this.width > level.width * level.tileSize) this.x = level.width * level.tileSize - this.width;
    }

    render(ctx, cameraX) {
        ctx.save();
        const drawX = this.x - cameraX;

        let scaleFactor = this.isSuper ? 1.5 : 1;
        ctx.translate(drawX + this.width / 2, this.y + this.height / 2);
        ctx.scale(scaleFactor, scaleFactor);
        if (this.facing === -1) ctx.scale(-1, 1);

        // Draw Banana Hero (Procedural Pixel Art)
        const s = this.width / 8;

        // Body (Yellow or Rainbow if Super)
        if (this.isSuper) {
            const hue = (Date.now() / 2) % 360;
            ctx.fillStyle = `hsl(${hue}, 100%, 50%)`;
            ctx.shadowBlur = 10;
            ctx.shadowColor = ctx.fillStyle;
        } else {
            ctx.fillStyle = '#FFD700';
        }

        ctx.fillRect(-3 * s, -2 * s, 6 * s, 8 * s);
        ctx.fillRect(-4 * s, 0, 8 * s, 4 * s);

        // Cap (Red)
        ctx.fillStyle = this.isSuper ? '#FFF' : '#FF0000';
        ctx.fillRect(-3 * s, -4 * s, 6 * s, 2 * s);
        ctx.fillRect(-1 * s, -5 * s, 4 * s, 1 * s);

        // Eyes (White/Black)
        ctx.fillStyle = '#FFF';
        ctx.fillRect(1 * s, -1 * s, 2 * s, 2 * s);
        ctx.fillStyle = '#000';
        ctx.fillRect(2 * s, -0.5 * s, 1 * s, 1 * s);

        // Black Outline
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 1;
        ctx.strokeRect(-3 * s, -2 * s, 6 * s, 8 * s);

        ctx.restore();
    }
}
