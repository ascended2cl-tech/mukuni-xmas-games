
class AudioService {
  private ctx: AudioContext | null = null;
  private enabled: boolean = true;
  private bgmGain: GainNode | null = null;
  private humGain: GainNode | null = null;
  private isBgmPlaying: boolean = false;
  private currentPlaylistIndex: number = 0;
  private playlistTimeout: ReturnType<typeof setTimeout> | null = null;

  // Frequencies for common notes
  private notes = {
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77,
    R: 0 // Rest
  };

  private playlists = [
    // Theme Song: Upbeat Jingle Bells
    [
      { n: 'E5', d: 200 }, { n: 'E5', d: 200 }, { n: 'E5', d: 400 },
      { n: 'E5', d: 200 }, { n: 'E5', d: 200 }, { n: 'E5', d: 400 },
      { n: 'E5', d: 200 }, { n: 'G5', d: 200 }, { n: 'C5', d: 300 }, { n: 'D5', d: 100 }, { n: 'E5', d: 800 },
      { n: 'F5', d: 200 }, { n: 'F5', d: 200 }, { n: 'F5', d: 300 }, { n: 'F5', d: 100 },
      { n: 'F5', d: 200 }, { n: 'E5', d: 200 }, { n: 'E5', d: 200 }, { n: 'E5', d: 100 }, { n: 'E5', d: 100 },
      { n: 'E5', d: 200 }, { n: 'D5', d: 200 }, { n: 'D5', d: 200 }, { n: 'E5', d: 200 }, { n: 'D5', d: 400 }, { n: 'G5', d: 400 }
    ],
    // Deck the Halls
    [
      { n: 'G5', d: 300 }, { n: 'F5', d: 100 }, { n: 'E5', d: 200 }, { n: 'D5', d: 200 },
      { n: 'C5', d: 200 }, { n: 'D5', d: 200 }, { n: 'E5', d: 200 }, { n: 'C5', d: 200 },
      { n: 'D5', d: 100 }, { n: 'E5', d: 100 }, { n: 'F5', d: 100 }, { n: 'D5', d: 100 }, { n: 'E5', d: 300 }, { n: 'D5', d: 100 },
      { n: 'C5', d: 200 }, { n: 'B4', d: 200 }, { n: 'C5', d: 400 }
    ],
    // We Wish You a Merry Christmas
    [
      { n: 'C5', d: 400 },
      { n: 'F5', d: 400 }, { n: 'F5', d: 200 }, { n: 'G5', d: 200 }, { n: 'F5', d: 200 }, { n: 'E5', d: 200 },
      { n: 'D5', d: 400 }, { n: 'D5', d: 400 }, { n: 'D5', d: 400 },
      { n: 'G5', d: 400 }, { n: 'G5', d: 200 }, { n: 'A5', d: 200 }, { n: 'G5', d: 200 }, { n: 'F5', d: 200 },
      { n: 'E5', d: 400 }, { n: 'C5', d: 400 }, { n: 'C5', d: 400 },
      { n: 'A5', d: 400 }, { n: 'A5', d: 200 }, { n: 'B5', d: 200 }, { n: 'A5', d: 200 }, { n: 'G5', d: 200 },
      { n: 'F5', d: 400 }, { n: 'D5', d: 400 }, { n: 'C5', d: 200 }, { n: 'C5', d: 200 },
      { n: 'D5', d: 400 }, { n: 'G5', d: 400 }, { n: 'E5', d: 400 }, { n: 'F5', d: 800 }
    ]
  ];

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      this.bgmGain = this.ctx.createGain();
      this.bgmGain.connect(this.ctx.destination);
      this.bgmGain.gain.value = 0.05; 

      this.humGain = this.ctx.createGain();
      this.humGain.connect(this.ctx.destination);
      this.humGain.gain.value = 0;
      
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }
  }

  setEnabled(val: boolean) {
    this.enabled = val;
    if (this.bgmGain && this.ctx) {
      this.bgmGain.gain.setTargetAtTime(val ? 0.05 : 0, this.ctx.currentTime, 0.2);
    }
    if (this.humGain && this.ctx) {
      this.humGain.gain.setTargetAtTime(val ? 0.02 : 0, this.ctx.currentTime, 0.2);
    }
  }

  getIsEnabled() {
    return this.enabled;
  }

  startHum() {
    if (!this.ctx || !this.humGain) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(60, this.ctx.currentTime); // Standard CRT hum
    osc.connect(this.humGain);
    osc.start();
    this.humGain.gain.setTargetAtTime(this.enabled ? 0.02 : 0, this.ctx.currentTime, 1.0);
  }

  private playTone(freq: number, type: OscillatorType, duration: number, volume: number = 0.1) {
    if (!this.enabled || !this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.bgmGain || this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  hover() {
    this.playTone(660, 'sine', 0.05, 0.01);
  }

  appear() {
    this.playTone(523.25, 'sine', 0.2, 0.02);
  }

  typeClick() {
    this.playTone(150 + Math.random() * 50, 'triangle', 0.02, 0.005);
  }

  celebrate() {
    if (!this.ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 'sine', 0.4, 0.03), i * 150);
    });
  }

  victory() {
    if (!this.ctx) return;
    const fanFare = [this.notes.C5, this.notes.C5, this.notes.E5, this.notes.G5, this.notes.C5 * 2];
    fanFare.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 'square', 0.6, 0.06), i * 200);
    });
  }

  beep(success: boolean = true) {
    if (!this.ctx) return;
    if (success) {
      this.playTone(880, 'sine', 0.15, 0.03); 
    } else {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(80, this.ctx.currentTime + 0.3);
      g.gain.setValueAtTime(0.04, this.ctx.currentTime);
      g.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.3);
      osc.connect(g);
      g.connect(this.bgmGain || this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.3);
    }
  }

  hoHoHo() {
    if (!this.enabled || !this.ctx) return;
    [0, 300, 600].forEach((delay) => {
      setTimeout(() => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(70, this.ctx.currentTime + 0.4);
        g.gain.setValueAtTime(0.1, this.ctx.currentTime);
        g.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.4);
        osc.connect(g);
        g.connect(this.bgmGain || this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.4);
      }, delay);
    });
  }

  powerOn() {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(40, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(80, this.ctx.currentTime + 1.5);
    g.gain.setValueAtTime(0.15, this.ctx.currentTime);
    g.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 1.5);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 1.5);
  }

  startBGM() {
    if (this.isBgmPlaying || !this.ctx) return;
    this.isBgmPlaying = true;
    this.currentPlaylistIndex = 0;
    this.playNextInPlaylist();
  }

  private playNextInPlaylist() {
    if (!this.isBgmPlaying || !this.ctx) return;

    const currentMelody = this.playlists[this.currentPlaylistIndex];
    let noteIndex = 0;

    const playNote = () => {
      if (!this.isBgmPlaying || !this.ctx) return;
      
      if (noteIndex >= currentMelody.length) {
        // End of current melody, move to next
        this.currentPlaylistIndex = (this.currentPlaylistIndex + 1) % this.playlists.length;
        this.playlistTimeout = setTimeout(() => this.playNextInPlaylist(), 1000);
        return;
      }

      const noteData = currentMelody[noteIndex];
      const frequency = this.notes[noteData.n as keyof typeof this.notes];
      const duration = noteData.d;

      if (frequency > 0 && this.enabled) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        // Square wave for 8-bit sound
        osc.type = 'square'; 
        osc.frequency.setValueAtTime(frequency, this.ctx.currentTime);
        
        g.gain.setValueAtTime(0.01, this.ctx.currentTime);
        g.gain.setTargetAtTime(0, this.ctx.currentTime + (duration / 1000) * 0.8, 0.05);
        
        osc.connect(g);
        g.connect(this.bgmGain!);
        osc.start();
        osc.stop(this.ctx.currentTime + (duration / 1000));
      }

      noteIndex++;
      this.playlistTimeout = setTimeout(playNote, duration);
    };

    playNote();
  }

  stopBGM() {
    this.isBgmPlaying = false;
    if (this.playlistTimeout) {
      clearTimeout(this.playlistTimeout);
      this.playlistTimeout = null;
    }
  }
}

export const audioService = new AudioService();
