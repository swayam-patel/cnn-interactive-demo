// Pooling Visualization Module

class PoolingVisualizer {
    constructor() {
        this.animating = false;
        this.paused = false;
        this.currentPosition = null;

        this.initializeData();
        this.draw();
        this.updateMatrixTables();
    }

    initializeData() {
        this.inputSize = parseInt(document.getElementById('pool-input-size').value) || 6;
        this.poolSize = parseInt(document.getElementById('pool-size').value) || 2;
        this.poolType = document.getElementById('pool-type').value || 'max';
        this.stride = parseInt(document.getElementById('pool-stride').value) || 2;
        this.speed = parseInt(document.getElementById('pool-speed').value) || 800;

        // Generate random input matrix
        this.inputMatrix = this.generateRandomMatrix(this.inputSize);

        // Calculate output dimensions
        this.calculateOutputDimensions();

        // Initialize output matrix
        this.outputMatrix = Array(this.outputHeight)
            .fill(null)
            .map(() => Array(this.outputWidth).fill(0));

        // Perform pooling
        this.performPooling();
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
        const highlightRows = [];
        const highlightCols = [];

        if (this.currentPosition) {
            const row = this.currentPosition.row * this.stride;
            const col = this.currentPosition.col * this.stride;

            for (let i = 0; i < this.poolSize; i++) {
                for (let j = 0; j < this.poolSize; j++) {
                    if (row + i < this.inputSize && col + j < this.inputSize) {
                        highlightRows.push(row + i);
                        highlightCols.push(col + j);
                    }
                }
            }
        }

        this.generateMatrixTable(this.inputMatrix, 'pool-input-table', { 
            highlightRows, 
            highlightCols,
            editable: true,
            onEdit: (r, c, v) => {
                this.inputMatrix[r][c] = v;
                this.stop();
            }
        });
        
        const outputHighlight = (this.currentPosition) ? { row: this.currentPosition.row, col: this.currentPosition.col } : null;
        this.generateMatrixTable(this.outputMatrix, 'pool-output-table', { outputHighlight });
    }

    calculateOutputDimensions() {
        this.outputHeight = Math.floor((this.inputSize - this.poolSize) / this.stride) + 1;
        this.outputWidth = Math.floor((this.inputSize - this.poolSize) / this.stride) + 1;
        
        if (this.outputHeight <= 0 || this.outputWidth <= 0) {
            this.outputHeight = 0;
            this.outputWidth = 0;
        }
        
        this.updateOutputDimensions();
    }

    updateOutputDimensions() {
        const elements = this.outputHeight * this.outputWidth;
        const typeText = this.poolType === 'max' ? 'Max' : 'Average';
        document.getElementById('pool-output-dims').textContent = `Output: ${this.outputHeight}×${this.outputWidth} (${elements} elements)`;
        document.getElementById('pool-info').textContent = `${typeText} Pooling: Takes the ${typeText.toLowerCase()} value in each pool window`;
    }

    extractWindow(row, col) {
        const window = [];
        for (let i = 0; i < this.poolSize; i++) {
            const windowRow = [];
            for (let j = 0; j < this.poolSize; j++) {
                if (row + i < this.inputSize && col + j < this.inputSize) {
                    windowRow.push(this.inputMatrix[row + i][col + j]);
                }
            }
            if (windowRow.length > 0) window.push(windowRow);
        }
        return window;
    }

    performPooling() {
        if (this.outputHeight <= 0 || this.outputWidth <= 0) return;

        for (let i = 0; i < this.outputHeight; i++) {
            for (let j = 0; j < this.outputWidth; j++) {
                const row = i * this.stride;
                const col = j * this.stride;

                const window = this.extractWindow(row, col);
                let value;
                
                const flatWindow = window.flat();

                if (this.poolType === 'max') {
                    value = Math.max(...flatWindow);
                } else {
                    const sum = flatWindow.reduce((a, b) => a + b, 0);
                    value = Math.round((sum / (this.poolSize * this.poolSize)) * 100) / 100;
                }

                this.outputMatrix[i][j] = value;
            }
        }
    }

    draw() {
        this.updateMatrixTables();
    }
    
    updateCalculationDisplay(row, col, calcText, result) {
        const display = document.getElementById('pool-calculation-display');
        if (row !== null && col !== null) {
            display.innerHTML = `
                <p><strong>Position:</strong> Output(${row}, ${col})</p>
                <p><strong>Window Values:</strong> ${calcText}</p>
                <p><strong>Result:</strong> ${result}</p>
            `;
        } else {
            display.innerHTML = `
                <p>Position: --</p>
                <p>Window Values: --</p>
                <p>Result: --</p>
            `;
        }
    }

    async animate() {
        if (this.animating) {
            this.paused = !this.paused;
            const btn = document.getElementById('pool-play-pause');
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
        
        const btn = document.getElementById('pool-play-pause');
        btn.classList.add('playing');
        btn.querySelector('span').textContent = '⏸ Pause';
        
        const log = document.getElementById('pool-calculations-log');
        
        if (!this.currentPosition) {
            log.innerHTML = '';
            this.outputMatrix = Array(this.outputHeight).fill(null).map(() => Array(this.outputWidth).fill(0));
            this.currentPosition = { row: 0, col: 0 };
        }

        let { row: i, col: j } = this.currentPosition;

        while (i < this.outputHeight && this.animating) {
            while (j < this.outputWidth && this.animating) {
                while (this.paused && this.animating) {
                    await this.sleep(100);
                }
                
                if (!this.animating) break;

                this.currentPosition = { row: i, col: j };
                // compute pooling for current window and show in table/log
                const row = i * this.stride;
                const col = j * this.stride;
                const window = this.extractWindow(row, col);

                let value;
                let calcText = '';
                const flatWindow = window.flat();
                
                if (this.poolType === 'max') {
                    value = Math.max(...flatWindow);
                    calcText = `max(${flatWindow.join(', ')})`;
                } else {
                    const sum = flatWindow.reduce((a, b) => a + b, 0);
                    value = Math.round((sum / (this.poolSize * this.poolSize)) * 100) / 100;
                    calcText = `avg(${flatWindow.join(', ')})`;
                }

                this.outputMatrix[i][j] = value;
                this.updateCalculationDisplay(i, j, calcText, value);
                
                // log step
                const stepDiv = document.createElement('div');
                stepDiv.className = 'calc-step';
                stepDiv.innerHTML = `<span class="calc-step-number">Step ${i * this.outputWidth + j + 1}:</span> Output(${i},${j}) = ${calcText} = <strong>${value}</strong>`;
                log.appendChild(stepDiv);
                log.scrollTop = log.scrollHeight;

                this.draw();
                await this.sleep(this.speed);
                
                j++;
            }
            if (!this.animating) break;
            j = 0;
            i++;
        }

        if (this.animating) {
            this.stop();
        }
    }
    
    stop() {
        this.animating = false;
        this.paused = false;
        const btn = document.getElementById('pool-play-pause');
        btn.classList.remove('playing');
        btn.querySelector('span').textContent = '▶ Play';
        this.currentPosition = null;
        this.updateCalculationDisplay(null, null, null, null);
        this.performPooling();
        this.draw();
    }

    sleep(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }

    updateFromControls() {
        const newInputSize = parseInt(document.getElementById('pool-input-size').value);
        const newPoolSize = parseInt(document.getElementById('pool-size').value);
        const newPoolType = document.getElementById('pool-type').value;
        const newStride = parseInt(document.getElementById('pool-stride').value);
        this.speed = parseInt(document.getElementById('pool-speed').value);

        let changed = false;

        if (newInputSize !== this.inputSize || newPoolSize !== this.poolSize || newPoolType !== this.poolType || newStride !== this.stride) {
            changed = true;
        }

        if (changed) {
            // Stop ongoing animation
            this.animating = false;
            this.paused = false;
            const btn = document.getElementById('pool-play-pause');
            btn.classList.remove('playing');
            btn.querySelector('span').textContent = '▶ Play';
            this.currentPosition = null;
            this.updateCalculationDisplay(null, null, null, null);

            // Apply new parameters
            if (newInputSize !== this.inputSize) {
                this.inputSize = newInputSize;
                this.inputMatrix = this.generateRandomMatrix(this.inputSize);
            }
            this.poolSize = newPoolSize;
            this.poolType = newPoolType;
            this.stride = newStride;

            this.calculateOutputDimensions();
            if (this.outputHeight > 0 && this.outputWidth > 0) {
                this.outputMatrix = Array(this.outputHeight)
                    .fill(null)
                    .map(() => Array(this.outputWidth).fill(0));
                this.performPooling();
            } else {
                this.outputMatrix = [];
            }
            
            const log = document.getElementById('pool-calculations-log');
            log.innerHTML = '<p>Run animation to see pooling operations...</p>';
            
            this.draw();
        }
    }
}

// Initialize pooling visualizer
const poolingViz = new PoolingVisualizer();

// Setup event listeners
document.getElementById('pool-input-size').addEventListener('input', (e) => {
    document.getElementById('pool-input-display').textContent = `${e.target.value}x${e.target.value}`;
    poolingViz.updateFromControls();
});

document.getElementById('pool-size').addEventListener('input', (e) => {
    document.getElementById('pool-size-display').textContent = `${e.target.value}x${e.target.value}`;
    poolingViz.updateFromControls();
});

document.getElementById('pool-type').addEventListener('change', () => {
    poolingViz.updateFromControls();
});

document.getElementById('pool-stride').addEventListener('input', (e) => {
    document.getElementById('pool-stride-display').textContent = e.target.value;
    poolingViz.updateFromControls();
});

document.getElementById('pool-speed').addEventListener('input', (e) => {
    document.getElementById('pool-speed-display').textContent = `${e.target.value}ms`;
    poolingViz.updateFromControls();
});

document.getElementById('pool-play-pause').addEventListener('click', () => {
    poolingViz.animate();
});

document.getElementById('pool-stop').addEventListener('click', () => {
    poolingViz.stop();
});
