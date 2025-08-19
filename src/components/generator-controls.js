export class GeneratorControls {
    constructor(audioGenerator, visualizer) {
        this.audioGenerator = audioGenerator;
        this.visualizer = visualizer;
        this.isGenerating = false;
        this.currentGenre = 'ambient';
        this.currentDuration = 2; // minutes
    }

    init() {
        // Set up event listeners for UI elements
        document.getElementById('generate-btn').addEventListener('click', () => this.handleGenerate());
        document.getElementById('stop-btn').addEventListener('click', () => this.handleStop());
        document.getElementById('genre-select').addEventListener('change', (e) => {
            this.currentGenre = e.target.value;
        });
        document.getElementById('duration-slider').addEventListener('input', (e) => {
            this.currentDuration = parseInt(e.target.value);
            document.getElementById('duration-value').textContent = this.currentDuration;
        });

        // Initialize visualizer
        this.audioGenerator.setVisualizerCallback((audioData) => {
            this.visualizer.update(audioData);
        });
    }

    async handleGenerate() {
        if (this.isGenerating) return;

        const generateBtn = document.getElementById('generate-btn');
        const stopBtn = document.getElementById('stop-btn');
        const trackInfo = document.getElementById('track-info');

        // Update UI
        generateBtn.disabled = true;
        generateBtn.textContent = 'Generating...';
        this.isGenerating = true;

        try {
            // Generate music
            const durationInSeconds = this.currentDuration * 60;
            await this.audioGenerator.generate(this.currentGenre, durationInSeconds);

            // Update UI after generation
            document.getElementById('track-title').textContent = 
                `${this.currentGenre.charAt(0).toUpperCase() + this.currentGenre.slice(1)} Instrumental`;
            trackInfo.classList.remove('hidden');
            stopBtn.classList.remove('hidden');

            // For demo purposes, we'll simulate a generation limit
            this.updateGenerationsLeft();
        } catch (error) {
            console.error('Generation error:', error);
            alert('Failed to generate music. Please try again.');
        } finally {
            generateBtn.textContent = 'Generate Music';
            generateBtn.disabled = false;
            this.isGenerating = false;
        }
    }

    handleStop() {
        this.audioGenerator.stop();
        document.getElementById('stop-btn').classList.add('hidden');
    }

    updateGenerationsLeft() {
        // In a real app, this would check the user's account
        const generationsLeftEl = document.getElementById('generations-left');
        let generationsLeft = parseInt(generationsLeftEl.textContent);

        if (!isNaN(generationsLeft) && generationsLeft > 0) {
            generationsLeft--;
            generationsLeftEl.textContent = generationsLeft;
            
            if (generationsLeft === 0) {
                document.getElementById('generate-btn').disabled = true;
            }
        }
    }

    saveCurrentTrack() {
        // In a real app, this would save to the user's playlist
        const trackInfo = {
            title: document.getElementById('track-title').textContent,
            genre: this.currentGenre,
            duration: this.currentDuration,
            timestamp: new Date().toISOString()
        };

        // Show save confirmation
        const saveStatus = document.getElementById('save-status');
        saveStatus.textContent = 'Saved to playlist!';
        setTimeout(() => {
            saveStatus.textContent = '';
        }, 2000);

        return trackInfo;
    }
}