// Match Detection and Processing
class MatchProcessor {
    constructor(grid) {
        this.grid = grid;
        this.combo = 0;
    }

    processMatches() {
        const results = {
            score: 0,
            removedItems: [],
            specialItemsCreated: [],
            combo: 0
        };

        let matchesFound = true;
        this.combo = 0;

        while (matchesFound) {
            const matches = this.grid.findAllMatches();

            if (matches.length === 0) {
                matchesFound = false;
                break;
            }

            this.combo++;
            results.combo = this.combo;

            // Process each match group
            matches.forEach(matchGroup => {
                const matchSize = matchGroup.length;
                const isHorizontal = this.isHorizontalMatch(matchGroup);

                // Calculate score
                const baseScore = CONFIG.SCORE.BASE_MATCH * matchSize;
                const comboBonus = baseScore * (this.combo - 1) * CONFIG.SCORE.COMBO_MULTIPLIER;
                results.score += baseScore + comboBonus;

                // Check if special item should be created
                if (matchSize >= 4) {
                    const centerItem = matchGroup[Math.floor(matchGroup.length / 2)];
                    const specialItem = Item.createSpecialItem(
                        centerItem.type,
                        centerItem.row,
                        centerItem.col,
                        matchSize,
                        isHorizontal
                    );

                    results.specialItemsCreated.push(specialItem);

                    // Remove all items except the center one (which becomes special)
                    matchGroup.forEach(item => {
                        if (item !== centerItem) {
                            results.removedItems.push({
                                row: item.row,
                                col: item.col,
                                type: item.type
                            });
                            this.grid.setCell(item.row, item.col, null);
                        }
                    });

                    // Replace center item with special item
                    this.grid.setCell(centerItem.row, centerItem.col, specialItem);
                } else {
                    // Remove all matched items
                    matchGroup.forEach(item => {
                        results.removedItems.push({
                            row: item.row,
                            col: item.col,
                            type: item.type
                        });
                        this.grid.setCell(item.row, item.col, null);
                    });
                }
            });

            // Apply gravity and fill
            this.grid.applyGravity();
            this.grid.fillEmptyCells();
        }

        return results;
    }

    isHorizontalMatch(matchGroup) {
        if (matchGroup.length < 2) return true;

        const firstRow = matchGroup[0].row;
        return matchGroup.every(item => item.row === firstRow);
    }

    checkSpecialItemActivation(item) {
        if (!item.isSpecial()) return null;

        const removedItems = item.activateSpecial(this.grid);

        // Calculate special item score
        const score = CONFIG.SCORE.SPECIAL_ITEM_BONUS + (removedItems.length * CONFIG.SCORE.BASE_MATCH);

        return {
            score,
            removedItems,
            type: item.specialType
        };
    }

    async processSwap(row1, col1, row2, col2) {
        // Swap cells
        this.grid.swapCells(row1, col1, row2, col2);

        // Check for special item activation
        const item1 = this.grid.getCell(row1, col1);
        const item2 = this.grid.getCell(row2, col2);

        let specialActivated = false;
        let totalScore = 0;
        const removedItems = [];

        if (item1?.isSpecial()) {
            const result = this.checkSpecialItemActivation(item1);
            if (result) {
                specialActivated = true;
                totalScore += result.score;
                removedItems.push(...result.removedItems);
            }
        }

        if (item2?.isSpecial()) {
            const result = this.checkSpecialItemActivation(item2);
            if (result) {
                specialActivated = true;
                totalScore += result.score;
                removedItems.push(...result.removedItems);
            }
        }

        // Check for matches
        const hasMatches = this.grid.hasMatches();

        if (!hasMatches && !specialActivated) {
            // Invalid move - swap back
            this.grid.swapCells(row1, col1, row2, col2);
            return {
                valid: false,
                score: 0,
                removedItems: []
            };
        }

        // Process matches
        if (specialActivated) {
            this.grid.applyGravity();
            this.grid.fillEmptyCells();
        }

        const matchResults = this.processMatches();

        return {
            valid: true,
            score: totalScore + matchResults.score,
            removedItems: [...removedItems, ...matchResults.removedItems],
            combo: matchResults.combo,
            specialItemsCreated: matchResults.specialItemsCreated
        };
    }

    findHint() {
        // Find first possible match
        for (let row = 0; row < this.grid.size; row++) {
            for (let col = 0; col < this.grid.size; col++) {
                // Try swapping with right neighbor
                if (col < this.grid.size - 1) {
                    this.grid.swapCells(row, col, row, col + 1);
                    if (this.grid.hasMatches()) {
                        this.grid.swapCells(row, col, row, col + 1);
                        return [
                            {row, col},
                            {row, col: col + 1}
                        ];
                    }
                    this.grid.swapCells(row, col, row, col + 1);
                }

                // Try swapping with bottom neighbor
                if (row < this.grid.size - 1) {
                    this.grid.swapCells(row, col, row + 1, col);
                    if (this.grid.hasMatches()) {
                        this.grid.swapCells(row, col, row + 1, col);
                        return [
                            {row, col},
                            {row: row + 1, col}
                        ];
                    }
                    this.grid.swapCells(row, col, row + 1, col);
                }
            }
        }

        return null;
    }
}
