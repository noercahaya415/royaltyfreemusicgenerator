export class MusicPlayer {
    constructor(audioContext, analyser) {
        this.audioContext = audioContext;
        this.analyser = analyser;
        this.currentSource = null;
        this.isPlaying = false;
        this.startTime = 0;
        this.pauseTime = 0;
        this.buffer = null;
    }

    async loadAudioBuffer(audioData) {
        // In a real app, this would decode the actual audio data
        // For this demo, we'll simulate loading
        return new Promise((resolve) => {
            this.buffer = {
                duration: audioData.duration * 60, // Convert minutes to seconds
                sampleRate: this.audioContext.sampleRate,
                numberOfChannels: 2,
                getChannelData: () => new Float32Array(0)
            };
            resolve(this.buffer);
        });
    }

    play() {
        if (!this.buffer) return;

        if (this.isPlaying) {
            this.pause();
            return;
        }

        // Create a new source node
        this.currentSource = this.audioContext.createBufferSource();
        this.currentSource.buffer = this.buffer;
        this.currentSource.connect(this.analyser);
        this.analyser.connect(this.audioContext.destination);

        // Handle timing for pause/resume
        if (this.pauseTime > 0) {
            this.startTime = this.audioContext.currentTime - this.pauseTime;
            this.currentSource.start(0, this.pauseTime);
        } else {
            this.startTime = this.audioContext.currentTime;
            this.currentSource.start(0);
        }

        this.isPlaying = true;

        // Handle when the audio finishes naturally
        this.currentSource.onended = () => {
            this.isPlaying = false;
            this.startTime = 0;
            this.pauseTime = 0;
        };
    }

    pause() {
        if (!this.isPlaying || !this.currentSource) return;

        this.currentSource.stop();
        this.currentSource.disconnect();
        this.pauseTime = this.audioContext.currentTime - this.startTime;
        this.isPlaying = false;
    }

    stop() {
        if (!this.currentSource) return;

        this.currentSource.stop();
        this.currentSource.disconnect();
        this.isPlaying = false;
        this.startTime = 0;
        this.pauseTime = 0;
    }

    getCurrentTime() {
        if (!this.isPlaying) return this.pauseTime;
        return this.audioContext.currentTime - this.startTime;
    }

    getDuration() {
        return this.buffer ? this.buffer.duration : 0;
    }

    seek(time) {
        if (!this.buffer) return;

        // Clamp the time within the duration
        time = Math.max(0, Math.min(time, this.getDuration()));

        if (this.isPlaying) {
            this.pause();
            this.pauseTime = time;
            this.play();
        } else {
            this.pauseTime = time;
        }
    }
}