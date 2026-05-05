import re

with open('pooling.js', 'r') as f:
    content = f.read()

generate_matrix_table = """    generateMatrixTable(matrix, tableId, options = {}) {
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
    }"""

content = re.sub(r'    generateMatrixTable\(matrix, tableId, options = \{\}\) \{.*?(?=    updateMatrixTables\(\) \{)', generate_matrix_table + '\n\n', content, flags=re.DOTALL)

update_matrix = """    updateMatrixTables() {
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
    }"""

content = re.sub(r'    updateMatrixTables\(\) \{.*?(?=    calculateOutputDimensions\(\) \{)', update_matrix + '\n\n', content, flags=re.DOTALL)

with open('pooling.js', 'w') as f:
    f.write(content)

