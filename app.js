// Main Application Module

class CNNApp {
    constructor() {
        this.currentOperation = 'convolution';
        this.setupNavigation();
        this.initializeVisualization();
    }

    setupNavigation() {
        const navButtons = document.querySelectorAll('.nav-btn');

        navButtons.forEach((btn) => {
            btn.addEventListener('click', (e) => {
                this.switchOperation(e.target.dataset.operation);
            });
        });
    }

    switchOperation(operation) {
        // Remove active class from all buttons and sections
        document.querySelectorAll('.nav-btn').forEach((btn) => {
            btn.classList.remove('active');
        });
        document.querySelectorAll('.operation-section').forEach((section) => {
            section.classList.remove('active');
        });

        // Add active class to selected button and section
        document.querySelector(`[data-operation="${operation}"]`).classList.add('active');
        document.getElementById(operation).classList.add('active');

        // Stop any ongoing animations
        this.stopAllAnimations();

        this.currentOperation = operation;

        // Trigger animation for new canvases
        setTimeout(() => {
            this.redrawCurrentOperation();
        }, 100);
    }

    stopAllAnimations() {
        if (convolutionViz.animating) {
            convolutionViz.animating = false;
            document.getElementById('conv-play-pause').classList.remove('playing');
            document.getElementById('conv-play-pause').querySelector('span').textContent = '▶ Play';
        }

        if (poolingViz.animating) {
            poolingViz.animating = false;
            document.getElementById('pool-play-pause').classList.remove('playing');
            document.getElementById('pool-play-pause').querySelector('span').textContent = '▶ Play';
        }
    }

    redrawCurrentOperation() {
        if (this.currentOperation === 'convolution') {
            convolutionViz.draw();
        } else if (this.currentOperation === 'pooling') {
            poolingViz.draw();
        }
    }

    initializeVisualization() {
        // Trigger initial draws
        convolutionViz.draw();
        poolingViz.draw();
    }
}

// Initialize the app
const app = new CNNApp();

// Handle window resize
window.addEventListener('resize', () => {
    // Redraw current operation on resize
    app.redrawCurrentOperation();
});

// Add keyboard shortcuts
// document.addEventListener('keydown', (e) => {
//     // if (e.key === '1') {
//     //     app.switchOperation('convolution');
//     // } else if (e.key === '2') {
//     //     app.switchOperation('pooling');
//     // } else 
//     if (e.key === ' ') {
//         e.preventDefault();
//         if (app.currentOperation === 'convolution') {
//             document.getElementById('conv-play-pause').click();
//         } else if (app.currentOperation === 'pooling') {
//             document.getElementById('pool-play-pause').click();
//         }
//     }
// });

// Console message
console.log(
    '%cCNN Interactive Visualizer',
    'color: #6366f1; font-size: 20px; font-weight: bold;'
);
console.log(
    '%cUse keyboard shortcuts: 1=Convolution, 2=Pooling, Space=Animate',
    'color: #ec4899; font-size: 14px;'
);
console.log(
    '%cTry changing parameters to see how they affect the operations!',
    'color: #f59e0b; font-size: 14px;'
);
