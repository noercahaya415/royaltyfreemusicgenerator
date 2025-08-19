// Web Audio API-based music generator
export class AudioGenerator {
    constructor() {
        this.audioContext = null;
        this.isPlaying = false;
        this.visualizerCallback = null;
        this.audioNodes = [];
        this.analyser = null;
        this.currentSource = null;
    }

    async init() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.analyser = this.audioContext.createAnalyser();
            this.analyser.fftSize = 256;
            
            // For visualizer
            this.bufferLength = this.analyser.frequencyBinCount;
            this.dataArray = new Uint8Array(this.bufferLength);
            
            return true;
        } catch (error) {
            console.error('Error initializing audio context:', error);
            return false;
        }
    }

    setVisualizerCallback(callback) {
        this.visualizerCallback = callback;
    }

    async generate(genre, duration) {
        if (!this.audioContext) {
            await this.init();
        }
        
        // Stop any currently playing audio
        this.stop();
        
        // Create a new audio graph
        this.createAudioGraph();
        
        // Generate music based on genre
        this.generateByGenre(genre, duration);
        
        // Return a promise that resolves when generation is complete
        return new Promise((resolve) => {
            setTimeout(() => {
                const audioData = this.getAudioData();
                resolve({ audioData });
            }, duration * 1000);
        });
    }

    createAudioGraph() {
        // Clear any existing nodes
        this.audioNodes.forEach(node => {
            if (node.disconnect) node.disconnect();
        });
        this.audioNodes = [];
        
        // Create analyser node for visualization
        this.analyser = this.audioContext.createAnalyser();
        this.analyser.fftSize = 256;
        this.audioNodes.push(this.analyser);
        
        // Connect to destination
        this.analyser.connect(this.audioContext.destination);
        
        // Set up visualization
        if (this.visualizerCallback) {
            this.visualize();
        }
    }

    generateByGenre(genre, duration) {
        // Base parameters for all genres
        const now = this.audioContext.currentTime;
        const bpm = this.getBpmForGenre(genre);
        const measures = Math.ceil(duration / (60 / bpm * 4));
        
        // Create instruments based on genre
        this.createInstrumentsForGenre(genre, bpm, measures, now);
        
        this.isPlaying = true;
    }

    getBpmForGenre(genre) {
        const bpmMap = {
            ambient: 70,
            jazz: 120,
            pop: 100,
            electronic: 128,
            classical: 80
        };
        return bpmMap[genre] || 100;
    }

    createInstrumentsForGenre(genre, bpm, measures, startTime) {
        // This is a simplified version - in a real app you would have more sophisticated generation
        
        // Common parameters
        const quarterNoteTime = 60 / bpm;
        const measureTime = quarterNoteTime * 4;
        const duration = measures * measureTime;
        
        // Create a rhythm section (drums/bass) for most genres
        if (genre !== 'classical' && genre !== 'ambient') {
            this.createRhythmSection(genre, bpm, measures, startTime);
        }
        
        // Create melodic elements based on genre
        switch (genre) {
            case 'ambient':
                this.createPad('sine', 0.3, startTime, duration);
                this.createRandomNotes('sine', 0.2, 12, bpm, measures, startTime);
                break;
            case 'jazz':
                this.createBass('sawtooth', 0.4, bpm, measures, startTime);
                this.createChordProgression('triangle', 0.3, bpm, measures, startTime, [0, 5, 3, 7]);
                break;
            case 'pop':
                this.createBass('square', 0.3, bpm, measures, startTime);
                this.createChordProgression('sine', 0.4, bpm, measures, startTime, [0, 5, 3, 4]);
                this.createMelody('sawtooth', 0.3, bpm, measures, startTime);
                break;
            case 'electronic':
                this.createBass('square', 0.5, bpm, measures, startTime);
                this.createArpeggiator('sawtooth', 0.4, bpm, measures, startTime);
                break;
            case 'classical':
                this.createStringSection('sine', 0.4, bpm, measures, startTime);
                this.createMelody('triangle', 0.3, bpm, measures, startTime);
                break;
        }
    }

    createRhythmSection(genre, bpm, measures, startTime) {
        const quarterNoteTime = 60 / bpm;
        const kickPattern = [1, 0, 0, 0, 1, 0, 0, 0]; // Basic kick on beats 1 and 3
        const snarePattern = [0, 0, 1, 0, 0, 0, 1, 0]; // Basic snare on beats 2 and 4
        
        for (let measure = 0; measure < measures; measure++) {
            const measureStart = startTime + measure * quarterNoteTime * 4;
            
            // Kick drum
            for (let i = 0; i < kickPattern.length; i++) {
                if (kickPattern[i]) {
                    const time = measureStart + i * quarterNoteTime / 2;
                    this.createDrumHit('kick', time, 0.5);
                }
            }
            
            // Snare drum
            for (let i = 0; i < snarePattern.length; i++) {
                if (snarePattern[i]) {
                    const time = measureStart + i * quarterNoteTime / 2;
                    this.createDrumHit('snare', time, 0.4);
                }
            }
            
            // Hi-hat (more frequent for electronic)
            const hihatDensity = genre === 'electronic' ? 2 : 1;
            for (let i = 0; i < 8 * hihatDensity; i++) {
                const time = measureStart + i * quarterNoteTime / (2 * hihatDensity);
                this.createDrumHit('hihat', time, 0.2);
            }
        }
    }

    createDrumHit(type, time, volume) {
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        
        let frequency;
        switch (type) {
            case 'kick':
                frequency = 60;
                osc.type = 'sine';
                gain.gain.setValueAtTime(volume, time);
                gain.gain.exponentialRampToValueAtTime(0.001, time + 0.5);
                osc.frequency.setValueAtTime(frequency, time);
                osc.frequency.exponentialRampToValueAtTime(0.001, time + 0.5);
                break;
            case 'snare':
                frequency = 200;
                osc.type = 'white');
                gain.gain.setValueAtTime(volume, time);
                gain.gain.exponentialRampToValueAtTime(0.001, time + 0.3);
                break;
            case 'hihat':
                frequency = 8000;
                osc.type = 'highpass');
                gain.gain.setValueAtTime(volume, time);
                gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
                break;
        }
        
        osc.connect(gain);
        gain.connect(this.analyser);
        
        osc.start(time);
        osc.stop(time + 0.5);
        
        this.audioNodes.push(osc, gain);
    }

    createBass(waveType, volume, bpm, measures, startTime) {
        const quarterNoteTime = 60 / bpm;
        const rootNote = 48; // C2
        
        for (let measure = 0; measure < measures; measure++) {
            const measureStart = startTime + measure * quarterNoteTime * 4;
            
            // Simple bass line playing root and fifth
            this.createNote(waveType, rootNote, volume, measureStart, quarterNoteTime);
            this.createNote(waveType, rootNote + 7, volume, measureStart + quarterNoteTime * 2, quarterNoteTime);
        }
    }

    createChordProgression(waveType, volume, bpm, measures, startTime, progression) {
        const quarterNoteTime = 60 / bpm;
        const rootNote = 60; // C3
        const chords = [
            [0, 4, 7],  // I
            [2, 5, 9],   // ii
            [4, 7, 11],  // iii
            [5, 9, 12],  // IV
            [7, 11, 14], // V
            [9, 12, 16], // vi
            [11, 14, 17] // vii°
        ];
        
        for (let measure = 0; measure < measures; measure++) {
            const chordIndex = progression[measure % progression.length];
            const chordNotes = chords[chordIndex % chords.length];
            const measureStart = startTime + measure * quarterNoteTime * 4;
            
            // Play chord on beat 1
            chordNotes.forEach(note => {
                this.createNote(waveType, rootNote + note, volume * 0.7, measureStart, quarterNoteTime * 4);
            });
        }
    }

    createMelody(waveType, volume, bpm, measures, startTime) {
        const quarterNoteTime = 60 / bpm;
        const rootNote = 72; // C5
        const scale = [0, 2, 4, 5, 7, 9, 11]; // Major scale
        
        for (let measure = 0; measure < measures; measure++) {
            const measureStart = startTime + measure * quarterNoteTime * 4;
            
            // Simple melody using scale notes
            this.createNote(waveType, rootNote + scale[measure % scale.length], volume, 
                          measureStart, quarterNoteTime);
            this.createNote(waveType, rootNote + scale[(measure + 2) % scale.length], volume, 
                          measureStart + quarterNoteTime * 2, quarterNoteTime);
        }
    }

    createPad(waveType, volume, startTime, duration) {
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        
        osc.type = waveType;
        osc.frequency.value = 110; // A2
        
        gain.gain.value = volume;
        
        // Add some LFO for movement
        const lfo = this.audioContext.createOscillator();
        const lfoGain = this.audioContext.createGain();
        lfo.frequency.value = 0.2;
        lfoGain.gain.value = 10;
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        
        osc.connect(gain);
        gain.connect(this.analyser);
        
        osc.start(startTime);
        osc.stop(startTime + duration);
        lfo.start(startTime);
        lfo.stop(startTime + duration);
        
        this.audioNodes.push(osc, gain, lfo, lfoGain);
    }

    createRandomNotes(waveType, volume, count, bpm, measures, startTime) {
        const quarterNoteTime = 60 / bpm;
        const totalTime = measures * quarterNoteTime * 4;
        const rootNote = 60; // C3
        const scale = [0, 2, 4, 5, 7, 9, 11]; // Major scale
        
        for (let i = 0; i < count; i++) {
            const time = startTime + Math.random() * totalTime;
            const duration = quarterNoteTime * (0.5 + Math.random());
            const note = rootNote + scale[Math.floor(Math.random() * scale.length)];
            
            this.createNote(waveType, note, volume * 0.5, time, duration);
        }
    }

    createArpeggiator(waveType, volume, bpm, measures, startTime) {
        const quarterNoteTime = 60 / bpm;
        const rootNote = 60; // C3
        const arpeggio = [0, 4, 7, 12, 7, 4]; // C major arpeggio
        
        for (let measure = 0; measure < measures; measure++) {
            const measureStart = startTime + measure * quarterNoteTime * 4;
            
            for (let i = 0; i < arpeggio.length; i++) {
                const time = measureStart + i * quarterNoteTime / 2;
                this.createNote(waveType, rootNote + arpeggio[i], volume, time, quarterNoteTime / 2);
            }
        }
    }

    createStringSection(waveType, volume, bpm, measures, startTime) {
        const quarterNoteTime = 60 / bpm;
        const rootNote = 60; // C3
        const chord = [0, 4, 7, 12]; // C major
        
        for (let measure = 0; measure < measures; measure++) {
            const measureStart = startTime + measure * quarterNoteTime * 4;
            
            chord.forEach(note => {
                this.createNote(waveType, rootNote + note, volume * 0.6, measureStart, quarterNoteTime * 4);
            });
        }
    }

    createNote(waveType, midiNote, volume, startTime, duration) {
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        
        osc.type = waveType;
        osc.frequency.value = this.midiToFrequency(midiNote);
        
        // ADSR envelope
        const attackTime = 0.05;
        const decayTime = 0.1;
        const sustainLevel = 0.7;
        const releaseTime = 0.2;
        
        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(volume, startTime + attackTime);
        gain.gain.linearRampToValueAtTime(volume * sustainLevel, startTime + attackTime + decayTime);
        gain.gain.setValueAtTime(volume * sustainLevel, startTime + duration - releaseTime);
        gain.gain.linearRampToValueAtTime(0, startTime + duration);
        
        osc.connect(gain);
        gain.connect(this.analyser);
        
        osc.start(startTime);
        osc.stop(startTime + duration);
        
        this.audioNodes.push(osc, gain);
    }

    midiToFrequency(midiNote) {
        return 440 * Math.pow(2, (midiNote - 69) / 12);
    }

    visualize() {
        if (!this.visualizerCallback || !this.analyser) return;
        
        const analyze = () => {
            if (!this.isPlaying) return;
            
            this.analyser.getByteFrequencyData(this.dataArray);
            this.visualizerCallback(this.dataArray);
            
            requestAnimationFrame(analyze);
        };
        
        analyze();
    }

    playFromData(audioData) {
        if (!this.audioContext) {
            this.init();
        }
        
        this.stop();
        this.createAudioGraph();
        
        // In a real app, you would decode the audio data and play it
        // For this demo, we'll just generate similar music again
        this.generateByGenre(audioData.genre || 'pop', audioData.duration || 120);
        
        this.isPlaying = true;
    }

    stop() {
        if (!this.audioContext) return;
        
        this.isPlaying = false;
        
        // Stop all audio nodes
        this.audioNodes.forEach(node => {
            if (node.stop) node.stop();
            if (node.disconnect) node.disconnect();
        });
        this.audioNodes = [];
    }

    getAudioData() {
        // In a real app, you would capture the audio data
        // For this demo, we'll return a simple object
        return {
            genre: document.getElementById('genre-select').value,
            duration: parseInt(document.getElementById('duration-slider').value),
            audioData: {
                // This would contain the actual audio data in a real implementation
                format: 'generated',
                parameters: {
                    bpm: this.getBpmForGenre(document.getElementById('genre-select').value),
                    key: 'C'
                }
            }
        };
    }
}