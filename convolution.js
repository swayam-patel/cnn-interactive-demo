// Convolution Visualization Module

class ConvolutionVisualizer {
    constructor() {
        this.animating = false;
        this.paused = false;
        this.currentPosition = null;
        this.calculationHistory = [];

        this.initializeData();
        this.draw();
        this.updateFormulaDisplay();
        this.updateMatrixTables();
    }

    initializeData() {
        this.inputSize = parseInt(document.getElementById('conv-input-size').value) || 5;
        this.filterSize = parseInt(document.getElementById('conv-filter-size').value) || 3;
        this.padding = parseInt(document.getElementById('conv-padding').value) || 0;
        this.stride = parseInt(document.getElementById('conv-stride').value) || 1;
        this.dilation = parseInt(document.getElementById('conv-dilation').value) || 1;
        this.speed = parseInt(document.getElementById('conv-speed').value) || 800;

        // Generate random input matrix
        this.inputMatrix = this.generateRandomMatrix(this.inputSize);

        // Generate random filter
        this.filter = this.generateRandomMatrix(this.filterSize);

        // Calculate output dimensions
        this.calculateOutputDimensions();

        // Initialize output matrix
        this.outputMatrix = Array(this.outputHeight)
            .fill(null)
            .map(() => Array(this.outputWidth).fill(0));

        this.performConvolution();
    }

    generateRandomMatrix(size) {
        return Array(size)
            .fill(null)
            .map(() =>
                Array(size)
                    .fill(null)
                    .map(() => Math.floor(Math.random() * 10))
            );
    }

    calculateOutputDimensions() {
        const paddedSize = this.inputSize + 2 * this.padding;
        const filterExtent = this.dilation * (this.filterSize - 1) + 1;
        this.outputHeight = Math.floor((paddedSize - filterExtent) / this.stride) + 1;
        this.outputWidth = Math.floor((paddedSize - filterExtent) / this.stride) + 1;

        // Handle invalid dimensions
        if (this.outputHeight <= 0 || this.outputWidth <= 0) {
            this.outputHeight = 0;
            this.outputWidth = 0;
        }

        this.updateOutputDimensions();
    }

    updateOutputDimensions() {
        const elements = this.outputHeight * this.outputWidth;
        const filterExtent = this.dilation * (this.filterSize - 1) + 1;
        document.getElementById('conv-output-dims').textContent =
            `Output: ${this.outputHeight}×${this.outputWidth} (${elements} elements) | Calculation: ⌊(${this.inputSize} - ${filterExtent} + 2×${this.padding}) / ${this.stride}⌋ + 1 = ${this.outputHeight}`;
    }

    updateFormulaDisplay() {
        console.log("updateFormulaDisplay");
        console.log(this.inputSize, this.filterSize, this.padding, this.stride, this.dilation, this.outputHeight, this.outputWidth);

        const filterExtent = this.dilation * (this.filterSize - 1) + 1;
        const formula = `Output_Size = ⌊(${this.inputSize} - ${filterExtent} + 2×${this.padding}) / ${this.stride}⌋ + 1 = ${this.outputHeight}×${this.outputWidth}`;
        document.getElementById('conv-formula-display').textContent = formula;
    }

    generateMatrixTable(matrix, tableId, options = {}) {
        const table = document.getElementById(tableId);
        
        if (!matrix || matrix.length === 0) {
            table.innerHTML = '<tr><td>Invalid Dimensions</td></tr>';
            return;
        }
        
        const { highlightRows = [], highlightCols = [], isPadded = false, padding = 0, outputHighlight = null, editable = false, onEdit = null } = options;

        let requiresFullRender = true;
        if (table.rows.length === matrix.length && table.rows.length > 0 && table.rows[0].cells.length === matrix[0].length) {
            requiresFullRender = false;
        }

        if (requiresFullRender) {
            table.innerHTML = '';
            matrix.forEach((row, i) => {
                const tr = document.createElement('tr');
                row.forEach((value, j) => {
                    const td = document.createElement('td');
                    const isEditableCell = editable && (!isPadded || (i >= padding && i < matrix.length - padding && j >= padding && j < matrix.length - padding));
                    
                    if (isEditableCell) {
                        const input = document.createElement('input');
                        input.type = 'number';
                        input.className = 'matrix-input';
                        input.value = (typeof value === 'number') ? value : '';
                        input.step = 'any';
                        input.addEventListener('input', (e) => {
                            const val = parseFloat(e.target.value);
                            if (!isNaN(val)) {
                                if (onEdit) onEdit(isPadded ? i - padding : i, isPadded ? j - padding : j, val);
                            }
                        });
                        td.appendChild(input);
                    } else {
                        td.textContent = (typeof value === 'number') ? value.toFixed(2) : value;
                    }
                    tr.appendChild(td);
                });
                table.appendChild(tr);
            });
        } else {
            matrix.forEach((row, i) => {
                row.forEach((value, j) => {
                    const td = table.rows[i].cells[j];
                    const isEditableCell = editable && (!isPadded || (i >= padding && i < matrix.length - padding && j >= padding && j < matrix.length - padding));
                    
                    if (isEditableCell) {
                        let input = td.querySelector('input');
                        if (!input) {
                            requiresFullRender = true;
                        } else if (document.activeElement !== input) {
                            input.value = (typeof value === 'number') ? value : '';
                        }
                    } else {
                        if (td.querySelector('input')) {
                            requiresFullRender = true;
                        } else {
                            td.textContent = (typeof value === 'number') ? value.toFixed(2) : value;
                        }
                    }
                });
            });
            
            if (requiresFullRender) {
                table.innerHTML = '';
                return this.generateMatrixTable(matrix, tableId, options);
            }
        }

        matrix.forEach((row, i) => {
            row.forEach((value, j) => {
                const td = table.rows[i].cells[j];
                td.className = '';

                if (isPadded && padding > 0) {
                    if (i < padding || i >= matrix.length - padding || j < padding || j >= matrix.length - padding) {
                        td.classList.add('padded');
                    }
                }

                let isHighlighted = false;
                for (let k = 0; k < highlightRows.length; k++) {
                    if (highlightRows[k] === i && highlightCols[k] === j) {
                        isHighlighted = true;
                        break;
                    }
                }
                
                if (isHighlighted) {
                    td.classList.add('highlight');
                }

                if (outputHighlight && outputHighlight.row === i && outputHighlight.col === j) {
                    td.classList.add('output-highlight');
                }
            });
        });
    }

    updateMatrixTables() {
        const paddedInput = this.getPaddedInput();

        const highlightRows = [];
        const highlightCols = [];
        if (this.currentPosition) {
            const row = this.currentPosition.row * this.stride;
            const col = this.currentPosition.col * this.stride;
            for (let fi = 0; fi < this.filterSize; fi++) {
                for (let fj = 0; fj < this.filterSize; fj++) {
                    highlightRows.push(row + fi * this.dilation);
                    highlightCols.push(col + fj * this.dilation);
                }
            }
        }

        this.generateMatrixTable(paddedInput, 'conv-input-table', { 
            highlightRows, 
            highlightCols, 
            isPadded: true, 
            padding: this.padding,
            editable: true,
            onEdit: (r, c, v) => {
                this.inputMatrix[r][c] = v;
                this.stop();
            }
        });
        
        this.generateMatrixTable(this.filter, 'conv-filter-table', {
            editable: true,
            onEdit: (r, c, v) => {
                this.filter[r][c] = v;
                this.stop();
            }
        });

        const outputHighlight = (this.currentPosition) ? { row: this.currentPosition.row, col: this.currentPosition.col } : null;
        this.generateMatrixTable(this.outputMatrix, 'conv-output-table', { outputHighlight });
    }

    getPaddedInput() {
        if (this.padding === 0) return this.inputMatrix;

        const paddedSize = this.inputMatrix.length + 2 * this.padding;
        const padded = Array(paddedSize)
            .fill(null)
            .map(() => Array(paddedSize).fill(0));

        for (let i = 0; i < this.inputMatrix.length; i++) {
            for (let j = 0; j < this.inputMatrix[0].length; j++) {
                padded[i + this.padding][j + this.padding] = this.inputMatrix[i][j];
            }
        }

        return padded;
    }

    performConvolution() {
        if (this.outputHeight <= 0 || this.outputWidth <= 0) return;

        const paddedInput = this.getPaddedInput();

        for (let i = 0; i < this.outputHeight; i++) {
            for (let j = 0; j < this.outputWidth; j++) {
                const row = i * this.stride;
                const col = j * this.stride;

                let sum = 0;
                for (let fi = 0; fi < this.filterSize; fi++) {
                    for (let fj = 0; fj < this.filterSize; fj++) {
                        sum += paddedInput[row + fi * this.dilation][col + fj * this.dilation] * this.filter[fi][fj];
                    }
                }

                this.outputMatrix[i][j] = Math.round(sum * 100) / 100;
            }
        }
    }

    calculateConvolutionStep(outputRow, outputCol) {
        const paddedInput = this.getPaddedInput();
        const row = outputRow * this.stride;
        const col = outputCol * this.stride;

        const values = [];
        const filterValues = [];
        let sum = 0;

        for (let fi = 0; fi < this.filterSize; fi++) {
            for (let fj = 0; fj < this.filterSize; fj++) {
                const inputVal = paddedInput[row + fi * this.dilation][col + fj * this.dilation];
                const filterVal = this.filter[fi][fj];
                values.push(`${inputVal}×${filterVal}`);
                filterValues.push(inputVal * filterVal);
                sum += inputVal * filterVal;
            }
        }

        return {
            position: `(${outputRow}, ${outputCol})`,
            calculation: values.join(' + '),
            values: filterValues,
            result: Math.round(sum * 100) / 100,
            fullCalculation: `${values.join(' + ')} = ${filterValues.join(' + ')} = ${Math.round(sum * 100) / 100}`
        };
    }

    updateCalculationDisplay(calc) {
        const display = document.getElementById('conv-calculation-display');
        if (calc) {
            display.innerHTML = `
                <p><strong>Position:</strong> Output[${calc.position}]</p>
                <p><strong>Calculation:</strong> ${calc.fullCalculation}</p>
                <p><strong>Result:</strong> ${calc.result}</p>
            `;
        } else {
            display.innerHTML = `
                <p>Position: --</p>
                <p>Values: --</p>
                <p>Result: --</p>
            `;
        }
    }

    addToCalculationHistory(calc) {
        this.calculationHistory.push({
            step: this.calculationHistory.length + 1,
            position: calc.position,
            calculation: calc.fullCalculation,
            result: calc.result
        });
        this.updateCalculationLog();
    }

    updateCalculationLog() {
        const logDiv = document.getElementById('conv-calculations-log');
        logDiv.innerHTML = '';

        this.calculationHistory.forEach(calc => {
            const div = document.createElement('div');
            div.className = 'calc-step';
            div.innerHTML = `
                <span class="calc-step-number">Step ${calc.step}:</span> 
                Output${calc.position} = ${calc.calculation} = <strong>${calc.result}</strong>
            `;
            logDiv.appendChild(div);
        });
        // Scroll to bottom
        logDiv.scrollTop = logDiv.scrollHeight;
    }

    clearCalculationHistory() {
        this.calculationHistory = [];
        const logDiv = document.getElementById('conv-calculations-log');
        logDiv.innerHTML = '<p>Run animation to see calculations...</p>';
    }

    draw() {
        this.updateMatrixTables();
    }

    async animate() {
        if (this.animating) {
            // If already animating, this button press means "Pause"
            this.paused = !this.paused;
            const btn = document.getElementById('conv-play-pause');
            if (this.paused) {
                btn.querySelector('span').textContent = '▶ Resume';
                btn.classList.remove('playing');
            } else {
                btn.querySelector('span').textContent = '⏸ Pause';
                btn.classList.add('playing');
            }
            return;
        }

        if (this.outputHeight <= 0 || this.outputWidth <= 0) return;

        this.animating = true;
        this.paused = false;

        // Only clear if starting from beginning
        if (!this.currentPosition) {
            this.clearCalculationHistory();
            // Reset output matrix visually
            this.outputMatrix = Array(this.outputHeight).fill(null).map(() => Array(this.outputWidth).fill(0));
            this.currentPosition = { row: 0, col: 0 };
        }

        const btn = document.getElementById('conv-play-pause');
        btn.classList.add('playing');
        btn.querySelector('span').textContent = '⏸ Pause';

        let { row, col } = this.currentPosition;

        while (row < this.outputHeight && this.animating) {
            while (col < this.outputWidth && this.animating) {
                // Wait if paused
                while (this.paused && this.animating) {
                    await this.sleep(100);
                }

                if (!this.animating) break;

                this.currentPosition = { row, col };

                // Calculate and display the convolution for this step
                const calc = this.calculateConvolutionStep(row, col);
                this.updateCalculationDisplay(calc);
                this.addToCalculationHistory(calc);
                this.outputMatrix[row][col] = calc.result;

                this.draw();

                // Use dynamic speed
                await this.sleep(this.speed);

                col++;
            }
            if (!this.animating) break;
            col = 0;
            row++;
        }

        if (this.animating) {
            // Finished naturally
            this.stop();
        }
    }

    stop() {
        this.animating = false;
        this.paused = false;
        const btn = document.getElementById('conv-play-pause');
        btn.classList.remove('playing');
        btn.querySelector('span').textContent = '▶ Play';
        this.currentPosition = null;
        this.updateCalculationDisplay(null);
        // Recalculate full matrix to show final state
        this.performConvolution();
        this.draw();
    }

    sleep(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }

    updateFromControls() {
        const newInputSize = parseInt(document.getElementById('conv-input-size').value);
        const newFilterSize = parseInt(document.getElementById('conv-filter-size').value);
        const newPadding = parseInt(document.getElementById('conv-padding').value);
        const newStride = parseInt(document.getElementById('conv-stride').value);
        const newDilation = parseInt(document.getElementById('conv-dilation').value);
        this.speed = parseInt(document.getElementById('conv-speed').value);

        let changed = false;

        if (newInputSize !== this.inputSize || newFilterSize !== this.filterSize || newPadding !== this.padding || newStride !== this.stride || newDilation !== this.dilation) {
            changed = true;
        }

        if (changed) {
            // Stop ongoing animation
            this.animating = false;
            this.paused = false;
            const btn = document.getElementById('conv-play-pause');
            btn.classList.remove('playing');
            btn.querySelector('span').textContent = '▶ Play';
            this.currentPosition = null;
            this.updateCalculationDisplay(null);

            // Apply new sizes
            if (newInputSize !== this.inputSize) {
                this.inputSize = newInputSize;
                this.inputMatrix = this.generateRandomMatrix(this.inputSize);
            }
            if (newFilterSize !== this.filterSize) {
                this.filterSize = newFilterSize;
                this.filter = this.generateRandomMatrix(this.filterSize);
            }
            this.padding = newPadding;
            this.stride = newStride;
            this.dilation = newDilation;

            this.calculateOutputDimensions();
            this.updateFormulaDisplay();
            this.clearCalculationHistory();
            if (this.outputHeight > 0 && this.outputWidth > 0) {
                this.outputMatrix = Array(this.outputHeight)
                    .fill(null)
                    .map(() => Array(this.outputWidth).fill(0));
                this.performConvolution();
            } else {
                this.outputMatrix = [];
            }
            this.draw();
        }
    }
}

// Initialize convolution visualizer
const convolutionViz = new ConvolutionVisualizer();

// Setup event listeners
document.getElementById('conv-input-size').addEventListener('input', (e) => {
    document.getElementById('conv-input-display').textContent = `${e.target.value}x${e.target.value}`;
    convolutionViz.updateFromControls();
});

document.getElementById('conv-filter-size').addEventListener('input', (e) => {
    document.getElementById('conv-filter-display').textContent = `${e.target.value}x${e.target.value}`;
    convolutionViz.updateFromControls();
});

document.getElementById('conv-padding').addEventListener('input', (e) => {
    document.getElementById('conv-padding-display').textContent = e.target.value;
    convolutionViz.updateFromControls();
});

document.getElementById('conv-stride').addEventListener('input', (e) => {
    document.getElementById('conv-stride-display').textContent = e.target.value;
    convolutionViz.updateFromControls();
});

document.getElementById('conv-dilation').addEventListener('input', (e) => {
    document.getElementById('conv-dilation-display').textContent = e.target.value;
    convolutionViz.updateFromControls();
});

document.getElementById('conv-speed').addEventListener('input', (e) => {
    document.getElementById('conv-speed-display').textContent = `${e.target.value}ms`;
    convolutionViz.updateFromControls(); // Will update speed without resetting matrix if speed is the only change
});

document.getElementById('conv-play-pause').addEventListener('click', () => {
    convolutionViz.animate();
});

document.getElementById('conv-stop').addEventListener('click', () => {
    convolutionViz.stop();
});
