export class LevelManager {
    constructor(ctx, tileSize) {
        this.ctx = ctx;
        this.tileSize = tileSize;

        this.map = [
            [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0],
            [0, 0, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
            [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
        ];
        this.width = this.map[0].length;
        this.height = this.map.length;
    }

    getTile(x, y) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.height) return 0;
        return this.map[y][x];
    }

    render(cameraX) {
        const startCol = Math.floor(cameraX / this.tileSize);
        const endCol = startCol + Math.ceil(this.ctx.canvas.width / this.tileSize) + 1;

        for (let y = 0; y < this.height; y++) {
            for (let x = startCol; x <= endCol; x++) {
                if (x < 0 || x >= this.width) continue;

                const tile = this.map[y][x];
                const px = x * this.tileSize - cameraX;
                const py = y * this.tileSize;

                if (tile === 1) {
                    // Detailed Procedural Ground
                    // Main Dirt
                    this.ctx.fillStyle = '#8B4513'; // Saddle Brown
                    this.ctx.fillRect(px, py, this.tileSize, this.tileSize);

                    // Dirt Texture (Patches)
                    this.ctx.fillStyle = '#5D2E0A'; // Darker Brown
                    this.ctx.fillRect(px + this.tileSize * 0.2, py + this.tileSize * 0.4, this.tileSize * 0.2, this.tileSize * 0.2);
                    this.ctx.fillRect(px + this.tileSize * 0.6, py + this.tileSize * 0.7, this.tileSize * 0.1, this.tileSize * 0.1);
                    this.ctx.fillRect(px + this.tileSize * 0.4, py + this.tileSize * 0.1, this.tileSize * 0.2, this.tileSize * 0.1);

                    // Grass Top
                    const isGroundTop = this.getTile(x, y - 1) === 0;
                    if (isGroundTop) {
                        this.ctx.fillStyle = '#228B22'; // Forest Green
                        this.ctx.fillRect(px, py, this.tileSize, this.tileSize / 4);

                        // Procedural Grass Tufts
                        this.ctx.fillStyle = '#32CD32'; // Lime Green
                        for (let i = 0; i < 3; i++) {
                            const gx = px + (i * this.tileSize / 3) + 4;
                            this.ctx.fillRect(gx, py - 4, 4, 8);
                        }
                    }

                    // Hanging Vines / Roots (if floating)
                    const isGroundBottom = this.getTile(x, y + 1) === 0;
                    if (isGroundBottom) {
                        this.ctx.fillStyle = '#006400'; // Dark Green Vines
                        const vineWidth = 4;
                        const vineHeight = Math.sin(x * 0.5 + y) * 10 + 20;
                        this.ctx.fillRect(px + this.tileSize * 0.5 - vineWidth / 2, py + this.tileSize, vineWidth, vineHeight);

                        // Vine Leaves
                        this.ctx.fillStyle = '#228B22';
                        this.ctx.fillRect(px + this.tileSize * 0.5 - 6, py + this.tileSize + vineHeight * 0.5, 4, 4);
                        this.ctx.fillRect(px + this.tileSize * 0.5 + 2, py + this.tileSize + vineHeight * 0.8, 4, 4);
                    }

                } else if (tile === 2) {
                    // Enhanced 8-bit Block
                    this.ctx.fillStyle = '#CD853F'; // Peru (Beige-ish Brown)
                    this.ctx.fillRect(px, py, this.tileSize, this.tileSize);

                    // Bevel / Highlight
                    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
                    this.ctx.fillRect(px, py, this.tileSize, 4);
                    this.ctx.fillRect(px, py, 4, this.tileSize);

                    // Shadow
                    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
                    this.ctx.fillRect(px, py + this.tileSize - 4, this.tileSize, 4);
                    this.ctx.fillRect(px + this.tileSize - 4, py, 4, this.tileSize);

                    // Brick Screws/Dots
                    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
                    this.ctx.fillRect(px + 8, py + 8, 8, 8);
                    this.ctx.fillRect(px + this.tileSize - 16, py + 8, 8, 8);
                    this.ctx.fillRect(px + 8, py + this.tileSize - 16, 8, 8);
                    this.ctx.fillRect(px + this.tileSize - 16, py + this.tileSize - 16, 8, 8);
                }
            }
        }
    }
}
