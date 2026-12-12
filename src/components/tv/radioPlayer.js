export const RADIO_TRACKS = [
  {
    id: 'promise',
    freq: '88.5 FM',
    dialPos: 0.14,
    title: 'The Promise of the World',
    src: '/asset/audio/the_promise_of_the_world.mp3',
  },
  {
    id: 'opalite',
    freq: '96.4 FM',
    dialPos: 0.52,
    title: 'Opalite',
    src: '/asset/audio/Taylor-Swift-Opalite-Lyric-Video.mp3',
  },
  {
    id: 'highway',
    freq: '104.9 FM',
    dialPos: 0.86,
    title: 'Highway to Hell',
    src: '/asset/audio/highway_to_hell.mp3',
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
    el.src = RADIO_TRACKS[this.trackIndex].src;
    el.addEventListener('ended', () => {
      this.next(true);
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
