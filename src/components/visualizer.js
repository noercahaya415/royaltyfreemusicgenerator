export class Visualizer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width = canvas.offsetWidth;
        this.height = canvas.height = canvas.offsetHeight;
        
        // Style
        this.primaryColor = '#4fc3f7';
        this.secondaryColor = '#166088';
        
        // Handle resize
        window.addEventListener('resize', this.handleResize.bind(this));
    }

    handleResize() {
        this.width = this.canvas.width = this.canvas.offsetWidth;
        this.height = this.canvas.height = this.canvas.offsetHeight;
    }

    update(dataArray) {
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        // Draw frequency spectrum
        const barWidth = (this.width / dataArray.length) * 2.5;
        let x = 0;
        
        for (let i = 0; i < dataArray.length; i++) {
            const barHeight = (dataArray[i] / 255) * this.height;
            
            // Alternate colors for visual interest
            const color = i % 4 < 2 ? this.primaryColor : this.secondaryColor;
            this.ctx.fillStyle = color;
            
            this.ctx.fillRect(
                x,
                this.height - barHeight,
                barWidth,
                barHeight
            );
            
            x += barWidth + 1;
        }
        
        // Add a gradient overlay for depth
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);
        gradient.addColorStop(0, 'rgba(0,0,0,0.1)');
        gradient.addColorStop(1, 'rgba(0,0,0,0.5)');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);
    }
}