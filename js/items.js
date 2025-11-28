// Item Class
class Item {
    constructor(type, row, col, specialType = null) {
        this.type = type;
        this.row = row;
        this.col = col;
        this.specialType = specialType;
        this.x = col * CONFIG.CELL_SIZE;
        this.y = row * CONFIG.CELL_SIZE;
        this.targetX = this.x;
        this.targetY = this.y;
        this.scale = 1;
        this.targetScale = 1;
        this.alpha = 1;
        this.rotation = 0;
    }

    isSpecial() {
        return this.specialType !== null;
    }

    draw(ctx, offsetX, offsetY) {
        ctx.save();

        const centerX = offsetX + this.x + CONFIG.CELL_SIZE / 2;
        const centerY = offsetY + this.y + CONFIG.CELL_SIZE / 2;

        ctx.globalAlpha = this.alpha;
        ctx.translate(centerX, centerY);
        ctx.rotate(this.rotation);
        ctx.scale(this.scale, this.scale);

        // Draw item background
        const radius = CONFIG.CELL_SIZE * 0.4;
        ctx.fillStyle = CONFIG.COLORS[this.type];
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.fill();

        // Draw highlight
        const gradient = ctx.createRadialGradient(-radius * 0.3, -radius * 0.3, 0, 0, 0, radius);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0.6)');
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.fill();

        // Draw symbol for colorblind mode
        if (GAME_STATE.settings.colorblindMode) {
            ctx.fillStyle = 'white';
            ctx.font = `bold ${radius}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(CONFIG.SYMBOLS[this.type], 0, 0);
        }

        // Draw special item indicator
        if (this.isSpecial()) {
            this.drawSpecialIndicator(ctx, radius);
        }

        ctx.restore();
    }

    drawSpecialIndicator(ctx, radius) {
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 3;

        switch (this.specialType) {
            case CONFIG.SPECIAL_ITEMS.HORIZONTAL_LINE:
                ctx.beginPath();
                ctx.moveTo(-radius * 0.7, 0);
                ctx.lineTo(radius * 0.7, 0);
                ctx.stroke();
                break;

            case CONFIG.SPECIAL_ITEMS.VERTICAL_LINE:
                ctx.beginPath();
                ctx.moveTo(0, -radius * 0.7);
                ctx.lineTo(0, radius * 0.7);
                ctx.stroke();
                break;

            case CONFIG.SPECIAL_ITEMS.BOMB:
                ctx.fillStyle = 'white';
                ctx.font = `${radius * 0.8}px Arial`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('💣', 0, 0);
                break;

            case CONFIG.SPECIAL_ITEMS.RAINBOW:
                // Draw rainbow gradient
                const rainbowGradient = ctx.createLinearGradient(-radius, 0, radius, 0);
                rainbowGradient.addColorStop(0, '#FF0000');
                rainbowGradient.addColorStop(0.33, '#00FF00');
                rainbowGradient.addColorStop(0.66, '#0000FF');
                rainbowGradient.addColorStop(1, '#FF00FF');
                ctx.fillStyle = rainbowGradient;
                ctx.beginPath();
                ctx.arc(0, 0, radius * 0.6, 0, Math.PI * 2);
                ctx.fill();
                break;
        }
    }

    update(deltaTime) {
        // Smooth position interpolation
        const lerpFactor = 0.2;
        this.x += (this.targetX - this.x) * lerpFactor;
        this.y += (this.targetY - this.y) * lerpFactor;

        // Smooth scale interpolation
        this.scale += (this.targetScale - this.scale) * lerpFactor;
    }

    setPosition(row, col) {
        this.row = row;
        this.col = col;
        this.targetX = col * CONFIG.CELL_SIZE;
        this.targetY = row * CONFIG.CELL_SIZE;
    }

    animateRemoval() {
        this.targetScale = 0;
        this.rotation = Math.PI * 2;
    }

    animatePop() {
        this.targetScale = 1.2;
        setTimeout(() => {
            this.targetScale = 1;
        }, 100);
    }

    static createSpecialItem(type, row, col, matchSize, isHorizontal) {
        let specialType = null;

        if (matchSize === 4) {
            // Create line item based on match direction
            specialType = isHorizontal ?
                CONFIG.SPECIAL_ITEMS.HORIZONTAL_LINE :
                CONFIG.SPECIAL_ITEMS.VERTICAL_LINE;
        } else if (matchSize === 5) {
            // Create rainbow item for 5-match
            specialType = CONFIG.SPECIAL_ITEMS.RAINBOW;
        } else if (matchSize >= 6) {
            // Create bomb for L-shape or T-shape
            specialType = CONFIG.SPECIAL_ITEMS.BOMB;
        }

        return new Item(type, row, col, specialType);
    }

    activateSpecial(grid) {
        const itemsToRemove = [];

        switch (this.specialType) {
            case CONFIG.SPECIAL_ITEMS.HORIZONTAL_LINE:
                // Remove entire row
                for (let col = 0; col < grid.size; col++) {
                    const item = grid.getCell(this.row, col);
                    if (item) {
                        itemsToRemove.push({row: this.row, col, type: item.type});
                        grid.setCell(this.row, col, null);
                    }
                }
                break;

            case CONFIG.SPECIAL_ITEMS.VERTICAL_LINE:
                // Remove entire column
                for (let row = 0; row < grid.size; row++) {
                    const item = grid.getCell(row, this.col);
                    if (item) {
                        itemsToRemove.push({row, col: this.col, type: item.type});
                        grid.setCell(row, this.col, null);
                    }
                }
                break;

            case CONFIG.SPECIAL_ITEMS.BOMB:
                // Remove 3x3 area
                for (let dr = -1; dr <= 1; dr++) {
                    for (let dc = -1; dc <= 1; dc++) {
                        const row = this.row + dr;
                        const col = this.col + dc;
                        const item = grid.getCell(row, col);
                        if (item) {
                            itemsToRemove.push({row, col, type: item.type});
                            grid.setCell(row, col, null);
                        }
                    }
                }
                break;

            case CONFIG.SPECIAL_ITEMS.RAINBOW:
                // Remove all items of a random type
                const targetType = CONFIG.ITEM_TYPES[Math.floor(Math.random() * CONFIG.ITEM_TYPES.length)];
                for (let row = 0; row < grid.size; row++) {
                    for (let col = 0; col < grid.size; col++) {
                        const item = grid.getCell(row, col);
                        if (item && item.type === targetType) {
                            itemsToRemove.push({row, col, type: item.type});
                            grid.setCell(row, col, null);
                        }
                    }
                }
                break;
        }

        return itemsToRemove;
    }
}
