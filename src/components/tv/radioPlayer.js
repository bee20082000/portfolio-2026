export const RADIO_TRACKS = [
  {
    id: 'javajive',
    freq: '88.5 FM',
    dialPos: 0.14,
    title: 'Java Jive',
    src: '/asset/audio/javajife.mp3',
  },
  {
    id: 'sweettalkingguy',
    freq: '96.4 FM',
    dialPos: 0.52,
    title: 'Sweet Talking Guy',
    src: '/asset/audio/SweetTalkingGuy.mp3',
  },
  {
    id: 'tuxedojunction',
    freq: '104.9 FM',
    dialPos: 0.86,
    title: 'Tuxedo Junction',
    src: '/asset/audio/tuxedojunction.mp3',
  },
];

class RetroRadioPlayer {
  constructor() {
    this.audio = null;
    this.trackIndex = 0;
    this.isPlaying = false;
    this.muted = false;
    this.listeners = new Set();
  }

  _ensureAudio() {
    if (this.audio || typeof window === 'undefined') return this.audio;
    const el = new Audio();
    el.preload = 'none';
    el.volume = 0.42;
    el.loop = RADIO_TRACKS.length === 1;
    el.src = RADIO_TRACKS[this.trackIndex].src;
    el.addEventListener('ended', () => {
      if (RADIO_TRACKS.length > 1) {
        this.next(true);
      }
    });
    el.addEventListener('pause', () => {
      if (this.isPlaying && !el.ended) {
        this.isPlaying = false;
        this._emit();
      }
    });
    el.addEventListener('play', () => {
      if (!this.isPlaying) {
        this.isPlaying = true;
        this._emit();
      }
    });
    this.audio = el;
    return el;
  }

  _emit() {
    const state = this.getState();
    this.listeners.forEach((fn) => fn(state));
  }

  getState() {
    return {
      isPlaying: this.isPlaying,
      muted: this.muted,
      trackIndex: this.trackIndex,
      track: RADIO_TRACKS[this.trackIndex],
    };
  }

  subscribe(fn) {
    this.listeners.add(fn);
    fn(this.getState());
    return () => this.listeners.delete(fn);
  }

  play() {
    const el = this._ensureAudio();
    if (!el) return;
    el.muted = this.muted;
    el.play().then(() => {
      this.isPlaying = true;
      this._emit();
    }).catch(() => {});
  }

  toggle() {
    const el = this._ensureAudio();
    if (!el) return;
    if (this.isPlaying) {
      el.pause();
      this.isPlaying = false;
      this._emit();
    } else {
      el.muted = this.muted;
      el.play().then(() => {
        this.isPlaying = true;
        this._emit();
      }).catch(() => {});
    }
  }

  playIndex(idx, forcePlay = true) {
    const nextIdx = ((idx % RADIO_TRACKS.length) + RADIO_TRACKS.length) % RADIO_TRACKS.length;
    this.trackIndex = nextIdx;
    const el = this._ensureAudio();
    if (!el) return;
    el.src = RADIO_TRACKS[nextIdx].src;
    el.muted = this.muted;
    if (forcePlay || this.isPlaying) {
      el.play().then(() => {
        this.isPlaying = true;
        this._emit();
      }).catch(() => {});
    } else {
      this._emit();
    }
  }

  next(forcePlay = true) {
    this.playIndex(this.trackIndex + 1, forcePlay);
  }

  prev(forcePlay = true) {
    this.playIndex(this.trackIndex - 1, forcePlay);
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.audio) {
      this.audio.muted = this.muted;
    }
    this._emit();
  }

  stop() {
    if (this.audio) {
      this.audio.pause();
      this.isPlaying = false;
      this._emit();
    }
  }
}

export const radioPlayer = new RetroRadioPlayer();
