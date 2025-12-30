export class Castle {
    constructor(x, y, tileSize) {
        this.x = x;
        this.y = y; // Baseline (ground level)
        this.tileSize = tileSize;
        this.width = tileSize * 4;
        this.height = tileSize * 5;
    }

    render(ctx, cameraX) {
        const drawX = this.x - cameraX;
        const s = this.tileSize;

        ctx.save();

        // --- Main Base Structure ---
        // Shadow/Outline base
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(drawX - 2, this.y - s * 3.5 - 2, s * 4 + 4, s * 3.5 + 4);

        // Brick Body (Warm Grey/Beige)
        ctx.fillStyle = '#BCBCBC';
        ctx.fillRect(drawX, this.y - s * 3.5, s * 4, s * 3.5);

        // Detail bricks
        ctx.fillStyle = '#666666';
        for (let row = 0; row < 7; row++) {
            for (let col = 0; col < 8; col++) {
                if ((row + col) % 3 === 0) {
                    const bx = drawX + col * (s / 2) + (row % 2 === 0 ? 5 : 0);
                    const by = this.y - s * 3.5 + row * (s / 2);
                    ctx.fillRect(bx, by, s / 4, s / 8);
                }
            }
        }

        // --- Towers ---
        // Left Tower
        this._drawTower(ctx, drawX, this.y - s * 4, s);
        // Right Tower
        this._drawTower(ctx, drawX + s * 3, this.y - s * 4, s);
        // Middle Tall Tower
        this._drawTower(ctx, drawX + s * 1.5, this.y - s * 5, s);

        // --- Battlements (Merlons) ---
        ctx.fillStyle = '#BCBCBC';
        for (let i = 0; i < 4; i++) {
            ctx.fillRect(drawX + i * s + s * 0.1, this.y - s * 3.8, s * 0.3, s * 0.3);
        }

        // --- The Great Doorway (Arched) ---
        ctx.fillStyle = '#000';
        // Door base
        ctx.fillRect(drawX + s * 1.5, this.y - s * 1.5, s, s * 1.5);
        // Arch top
        ctx.beginPath();
        ctx.arc(drawX + s * 2, this.y - s * 1.5, s / 2, Math.PI, 0);
        ctx.fill();

        // Door frame
        ctx.strokeStyle = '#444';
        ctx.lineWidth = 4;
        ctx.strokeRect(drawX + s * 1.5, this.y - s * 1.5, s, s * 1.5);
        ctx.beginPath();
        ctx.arc(drawX + s * 2, this.y - s * 1.5, s / 2, Math.PI, 0);
        ctx.stroke();

        // --- Flags ---
        this._drawFlag(ctx, drawX + s * 2, this.y - s * 5, '#FFD700'); // Gold

        ctx.restore();
    }

    _drawTower(ctx, x, y, s) {
        // Tower Body
        ctx.fillStyle = '#BCBCBC';
        ctx.fillRect(x, y, s, s * 2);

        // Outline
        ctx.strokeStyle = '#1a1a1a';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, s, s * 2);

        // Battlements
        ctx.fillStyle = '#4D4D4D';
        ctx.fillRect(x - 5, y - 5, s + 10, 15);
        ctx.fillStyle = '#BCBCBC';
        ctx.fillRect(x - 5, y - 15, s / 4, 15);
        ctx.fillRect(x + s / 2 - s / 8, y - 15, s / 4, 15);
        ctx.fillRect(x + s - s / 4 + 5, y - 15, s / 4, 15);
    }

    _drawFlag(ctx, x, y, color) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(x, y - 40);
        ctx.lineTo(x + 30, y - 25);
        ctx.lineTo(x, y - 10);
        ctx.fill();

        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y - 45);
        ctx.stroke();
    }
}
