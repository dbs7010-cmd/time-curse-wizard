const MUSIC = new Set(['title','spring','summer','autumn','winter','battle','boss','chapter','death']);
const SFX = new Set(['tap','choice','cast','blade-cast','impact','enemy-hit','player-hit','reward','upgrade','boss-intro','death-sfx','rewind','heal','guard','focus']);
export class Soundscape {
  constructor(settings) { this.settings = settings; this.context = null; this.buffers = new Map(); this.loading = new Map(); this.current = null; this.desired = 'title'; this.generation = 0; this.played = new Set(); this.error = null; }
  async unlock() {
    try {
      if (!this.context) {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (!Context) return false;
        this.context = new Context();
        this.musicGain = this.context.createGain(); this.musicGain.connect(this.context.destination);
        this.fxGain = this.context.createGain(); this.fxGain.connect(this.context.destination);
        this.update(this.settings);
      }
      await this.context.resume();
      this.change(this.desired);
      return this.context.state === 'running';
    } catch (error) { this.error = error.message; return false; }
  }
  update(settings) {
    this.settings = settings;
    if (!this.context) return;
    const now = this.context.currentTime;
    this.musicGain.gain.setTargetAtTime(settings.muted ? 0 : settings.music,now,.08);
    this.fxGain.gain.setTargetAtTime(settings.muted ? 0 : settings.effects,now,.04);
  }
  async buffer(name, kind) {
    const extension = kind === 'music' ? 'mp3' : 'wav', key = name+'.'+extension;
    if (this.buffers.has(key)) return this.buffers.get(key);
    if (!this.loading.has(key)) this.loading.set(key,(async()=>{
      const response = await fetch(new URL('../assets/audio/'+key,import.meta.url));
      if (!response.ok) throw new Error('음원을 읽을 수 없어요.');
      const decoded = await this.context.decodeAudioData(await response.arrayBuffer());
      this.buffers.set(key,decoded); return decoded;
    })().finally(()=>this.loading.delete(key)));
    return this.loading.get(key);
  }
  async change(name) {
    if (!MUSIC.has(name)) return;
    this.desired = name;
    if (!this.context || (this.current?.name === name && !this.current.ended)) return;
    const generation = ++this.generation;
    try {
      const buffer = await this.buffer(name,'music');
      if (generation !== this.generation || this.desired !== name) return;
      const now = this.context.currentTime;
      if (this.current) {
        const previous = this.current;
        previous.gain.gain.cancelScheduledValues(now);
        previous.gain.gain.setTargetAtTime(0,now,.13);
        try { previous.source.stop(now+.7); } catch (_) {}
      }
      const source = this.context.createBufferSource(), gain = this.context.createGain();
      source.buffer = buffer; source.loop = name !== 'death'; source.connect(gain); gain.connect(this.musicGain);
      gain.gain.setValueAtTime(0,now); gain.gain.linearRampToValueAtTime(.5,now+.45);
      const current = {name,source,gain,ended:false};
      source.onended = () => { current.ended = true; source.disconnect(); gain.disconnect(); };
      source.start(); this.current = current; this.played.add(name);
    } catch (error) { this.error = error.message; }
  }
  // A short dry click for typewriter text: synthesized, no file to load.
  tick() {
    if (!this.context || this.settings.muted) return;
    try {
      const c = this.context, now = c.currentTime, osc = c.createOscillator(), gain = c.createGain();
      osc.type = 'square'; osc.frequency.value = 1300 + Math.random()*500;
      gain.gain.setValueAtTime(.045,now); gain.gain.exponentialRampToValueAtTime(.0001,now+.03);
      osc.connect(gain); gain.connect(this.fxGain); osc.start(now); osc.stop(now+.035);
      osc.onended = () => { osc.disconnect(); gain.disconnect(); };
    } catch (_) {}
  }
  async effect(name) {
    if (!SFX.has(name) || !this.context || this.settings.muted) return;
    try {
      const buffer = await this.buffer(name,'effect');
      const source = this.context.createBufferSource(), gain = this.context.createGain();
      source.buffer=buffer; gain.gain.value=.28; source.connect(gain); gain.connect(this.fxGain);
      source.onended=()=>{source.disconnect();gain.disconnect();}; source.start(); this.played.add(name);
    } catch(error) { this.error = error.message; }
  }
}
