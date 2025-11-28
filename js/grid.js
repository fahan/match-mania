// Grid System
class Grid {
    constructor(size = CONFIG.GRID_SIZE) {
        this.size = size;
        this.cells = [];
        this.selectedCell = null;
        this.isAnimating = false;
        this.initialize();
    }

    initialize() {
        // Create empty grid
        this.cells = Array(this.size).fill(null).map(() =>
            Array(this.size).fill(null)
        );

        // Fill grid with random items ensuring no initial matches
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                this.cells[row][col] = this.createRandomItem(row, col);
            }
        }

        // Remove any initial matches
        while (this.hasMatches()) {
            this.removeMatches();
            this.fillEmptyCells();
        }
    }

    createRandomItem(row, col, excludeTypes = []) {
        // Get valid types (excluding types that would create immediate matches)
        let validTypes = CONFIG.ITEM_TYPES.filter(type => !excludeTypes.includes(type));

        // Check horizontal neighbors
        if (col >= 2) {
            const type1 = this.cells[row][col - 1]?.type;
            const type2 = this.cells[row][col - 2]?.type;
            if (type1 === type2) {
                validTypes = validTypes.filter(t => t !== type1);
            }
        }

        // Check vertical neighbors
        if (row >= 2) {
            const type1 = this.cells[row - 1][col]?.type;
            const type2 = this.cells[row - 2][col]?.type;
            if (type1 === type2) {
                validTypes = validTypes.filter(t => t !== type1);
            }
        }

        const randomType = validTypes[Math.floor(Math.random() * validTypes.length)];
        return new Item(randomType, row, col);
    }

    getCell(row, col) {
        if (row < 0 || row >= this.size || col < 0 || col >= this.size) {
            return null;
        }
        return this.cells[row][col];
    }

    setCell(row, col, item) {
        if (row >= 0 && row < this.size && col >= 0 && col < this.size) {
            this.cells[row][col] = item;
            if (item) {
                item.row = row;
                item.col = col;
            }
        }
    }

    swapCells(row1, col1, row2, col2) {
        const temp = this.cells[row1][col1];
        this.cells[row1][col1] = this.cells[row2][col2];
        this.cells[row2][col2] = temp;

        // Update positions
        if (this.cells[row1][col1]) {
            this.cells[row1][col1].row = row1;
            this.cells[row1][col1].col = col1;
        }
        if (this.cells[row2][col2]) {
            this.cells[row2][col2].row = row2;
            this.cells[row2][col2].col = col2;
        }
    }

    isAdjacent(row1, col1, row2, col2) {
        const rowDiff = Math.abs(row1 - row2);
        const colDiff = Math.abs(col1 - col2);
        return (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
    }

    hasMatches() {
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                if (this.findMatchesAt(row, col).length >= 3) {
                    return true;
                }
            }
        }
        return false;
    }

    findMatchesAt(row, col) {
        const item = this.getCell(row, col);
        if (!item || item.isSpecial()) return [];

        const matches = [item];

        // Check horizontal
        let left = col - 1;
        while (left >= 0 && this.getCell(row, left)?.type === item.type) {
            matches.push(this.getCell(row, left));
            left--;
        }

        let right = col + 1;
        while (right < this.size && this.getCell(row, right)?.type === item.type) {
            matches.push(this.getCell(row, right));
            right++;
        }

        // If horizontal match found, return it
        if (matches.length >= 3) {
            return matches;
        }

        // Reset and check vertical
        matches.length = 1;

        let up = row - 1;
        while (up >= 0 && this.getCell(up, col)?.type === item.type) {
            matches.push(this.getCell(up, col));
            up--;
        }

        let down = row + 1;
        while (down < this.size && this.getCell(down, col)?.type === item.type) {
            matches.push(this.getCell(down, col));
            down++;
        }

        return matches.length >= 3 ? matches : [];
    }

    findAllMatches() {
        const allMatches = [];
        const matchedItems = new Set();

        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                const item = this.getCell(row, col);
                if (!item || matchedItems.has(item)) continue;

                const matches = this.findMatchesAt(row, col);
                if (matches.length >= 3) {
                    allMatches.push(matches);
                    matches.forEach(m => matchedItems.add(m));
                }
            }
        }

        return allMatches;
    }

    removeMatches() {
        const matches = this.findAllMatches();
        const removedItems = [];

        matches.forEach(matchGroup => {
            matchGroup.forEach(item => {
                removedItems.push({row: item.row, col: item.col, type: item.type});
                this.setCell(item.row, item.col, null);
            });
        });

        return removedItems;
    }

    applyGravity() {
        const movements = [];

        for (let col = 0; col < this.size; col++) {
            let emptyRow = this.size - 1;

            for (let row = this.size - 1; row >= 0; row--) {
                if (this.cells[row][col] !== null) {
                    if (row !== emptyRow) {
                        movements.push({
                            from: {row, col},
                            to: {row: emptyRow, col},
                            item: this.cells[row][col]
                        });
                        this.cells[emptyRow][col] = this.cells[row][col];
                        this.cells[emptyRow][col].row = emptyRow;
                        this.cells[row][col] = null;
                    }
                    emptyRow--;
                }
            }
        }

        return movements;
    }

    fillEmptyCells() {
        const newItems = [];

        for (let col = 0; col < this.size; col++) {
            for (let row = 0; row < this.size; row++) {
                if (this.cells[row][col] === null) {
                    const item = this.createRandomItem(row, col);
                    this.setCell(row, col, item);
                    newItems.push(item);
                }
            }
        }

        return newItems;
    }

    hasPossibleMoves() {
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                // Try swapping with right neighbor
                if (col < this.size - 1) {
                    this.swapCells(row, col, row, col + 1);
                    if (this.hasMatches()) {
                        this.swapCells(row, col, row, col + 1); // Swap back
                        return true;
                    }
                    this.swapCells(row, col, row, col + 1); // Swap back
                }

                // Try swapping with bottom neighbor
                if (row < this.size - 1) {
                    this.swapCells(row, col, row + 1, col);
                    if (this.hasMatches()) {
                        this.swapCells(row, col, row + 1, col); // Swap back
                        return true;
                    }
                    this.swapCells(row, col, row + 1, col); // Swap back
                }
            }
        }
        return false;
    }

    shuffle() {
        const items = [];

        // Collect all items
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                if (this.cells[row][col]) {
                    items.push(this.cells[row][col].type);
                }
            }
        }

        // Shuffle using Fisher-Yates algorithm
        for (let i = items.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [items[i], items[j]] = [items[j], items[i]];
        }

        // Redistribute items
        let index = 0;
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                if (this.cells[row][col]) {
                    this.cells[row][col].type = items[index++];
                }
            }
        }

        // Make sure no matches exist after shuffle
        while (this.hasMatches()) {
            this.removeMatches();
            this.fillEmptyCells();
        }
    }
}
