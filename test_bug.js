const fs = require('fs');

class ConvolutionVisualizer {
    constructor() {
        this.inputSize = 5;
        this.filterSize = 3;
        this.padding = 0;
        this.stride = 1;
        this.dilation = 1;
        
        this.inputMatrix = this.generateRandomMatrix(this.inputSize);
        this.filter = this.generateRandomMatrix(this.filterSize);
        
        this.calculateOutputDimensions();
        this.outputMatrix = Array(this.outputHeight)
            .fill(null)
            .map(() => Array(this.outputWidth).fill(0));
            
        this.performConvolution();
    }

    generateRandomMatrix(size) {
        return Array(size).fill(null).map(() => Array(size).fill(null).map(() => Math.floor(Math.random() * 10)));
    }

    calculateOutputDimensions() {
        const paddedSize = this.inputSize + 2 * this.padding;
        const filterExtent = this.dilation * (this.filterSize - 1) + 1;
        this.outputHeight = Math.floor((paddedSize - filterExtent) / this.stride) + 1;
        this.outputWidth = Math.floor((paddedSize - filterExtent) / this.stride) + 1;
        if (this.outputHeight <= 0 || this.outputWidth <= 0) {
            this.outputHeight = 0;
            this.outputWidth = 0;
        }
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
}

// Test various combinations
for (let inputSize = 5; inputSize <= 10; inputSize++) {
    for (let filterSize = 2; filterSize <= 4; filterSize++) {
        for (let padding = 0; padding <= 3; padding++) {
            for (let stride = 1; stride <= 3; stride++) {
                for (let dilation = 1; dilation <= 3; dilation++) {
                    try {
                        const viz = new ConvolutionVisualizer();
                        viz.inputSize = inputSize;
                        viz.filterSize = filterSize;
                        viz.padding = padding;
                        viz.stride = stride;
                        viz.dilation = dilation;
                        
                        viz.inputMatrix = viz.generateRandomMatrix(inputSize);
                        viz.filter = viz.generateRandomMatrix(filterSize);
                        
                        viz.calculateOutputDimensions();
                        viz.outputMatrix = Array(viz.outputHeight).fill(null).map(() => Array(viz.outputWidth).fill(0));
                        viz.performConvolution();
                    } catch (e) {
                        console.log(`Failed for input=${inputSize}, filter=${filterSize}, padding=${padding}, stride=${stride}, dilation=${dilation}`);
                        console.error(e.message);
                        process.exit(1);
                    }
                }
            }
        }
    }
}
console.log("All passed");
