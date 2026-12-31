const MUSIC = new Set(['title','spring','summer','autumn','winter','battle','boss','chapter','death']);
// LAME puts 1105 samples of silence (at the 32 kHz the score is rendered in) before the music.
// Decoders that ignore the gapless header keep it, which left a short gap and click at every loop.
const MP3_DELAY = 1105/32000;
const AMBIENCE = new Set(['spring','summer','autumn','winter']);
const SFX = new Set(['habit-ok','habit-fail','boss-phase','riposte','guard-block','victory','tap','choice','cast','blade-cast','blade-hit','foe-blade','foe-mage','foe-guard','foe-necro','foe-alch','impact','enemy-hit','player-hit','reward','upgrade','boss-intro','death-sfx','rewind','heal','guard','focus','cast-mage','cast-guard','cast-necro','cast-alch','sfx-fire','sfx-ice','sfx-shatter','sfx-arcane','sfx-rune','sfx-bash','sfx-charge','sfx-thorn','sfx-bone','sfx-dark','sfx-wisp','sfx-zap','sfx-venom','sfx-blast','sfx-combo','sfx-dodge','sfx-crit']);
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
        this.ambGain = this.context.createGain(); this.ambGain.connect(this.context.destination);
        this.update(this.settings);
      }
      await this.context.resume();
      this.change(this.desired);
      if (this.ambDesired) this.ambient(this.ambDesired);
      return this.context.state === 'running';
    } catch (error) { this.error = error.message; return false; }
  }
  update(settings) {
    this.settings = settings;
    if (!this.context) return;
    const now = this.context.currentTime;
    this.musicGain.gain.setTargetAtTime(settings.muted ? 0 : settings.music,now,.08);
    this.fxGain.gain.setTargetAtTime(settings.muted ? 0 : settings.effects,now,.04);
    this.ambGain.gain.setTargetAtTime(settings.muted ? 0 : (settings.ambience ?? .5)*.35,now,.2);
  }
  async loopLengths() {
    if (!this.loopTable) this.loopTable = fetch(new URL('../assets/audio/score.json',import.meta.url)).then(r=>r.ok?r.json():[]).then(list=>new Map(list.filter(e=>e.loop).map(e=>[e.file.replace(/\.mp3$/,''),e.seconds]))).catch(()=>new Map());
    return this.loopTable;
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
      const buffer = await this.buffer(name,'music'), length = (await this.loopLengths()).get(name);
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
      // Loop exactly the written length, skipping encoder padding at either end if the decoder kept it.
      let offset = 0;
      if (source.loop && length) {
        offset = buffer.duration - length > .02 ? MP3_DELAY : 0;
        source.loopStart = offset; source.loopEnd = Math.min(buffer.duration, offset+length);
      }
      gain.gain.setValueAtTime(0,now); gain.gain.linearRampToValueAtTime(.5,now+.45);
      const current = {name,source,gain,ended:false};
      source.onended = () => { current.ended = true; source.disconnect(); gain.disconnect(); };
      source.start(0,offset); this.current = current; this.played.add(name);
    } catch (error) { this.error = error.message; }
  }
  // 2026-12-29 (민건님 지시: 계절 환경음): a quiet season bed under the music, on its own switch.
  async ambient(season) {
    const name = AMBIENCE.has(season) ? season : null;
    this.ambDesired = name;
    if (!this.context || this.amb?.name === name) return;
    const now = this.context.currentTime;
    if (this.amb) { const old = this.amb; old.gain.gain.setTargetAtTime(0,now,.4); try { old.source.stop(now+2); } catch (_) {} this.amb = null; }
    if (!name) return;
    try {
      const buffer = await this.buffer('amb-'+name,'music');
      if (this.ambDesired !== name || this.amb) return;
      const source = this.context.createBufferSource(), gain = this.context.createGain();
      source.buffer = buffer; source.loop = true;
      const offset = buffer.duration - 24 > .02 ? MP3_DELAY : 0; source.loopStart = offset; source.loopEnd = Math.min(buffer.duration, offset+24);
      source.connect(gain); gain.connect(this.ambGain);
      const t = this.context.currentTime; gain.gain.setValueAtTime(0,t); gain.gain.linearRampToValueAtTime(1,t+1.5);
      this.amb = {name,source,gain}; source.onended = () => { source.disconnect(); gain.disconnect(); };
      source.start(0,offset); this.played.add('amb-'+name);
    } catch (error) { this.error = error.message; }
  }
  // A soft typewriter key: a few milliseconds of band-passed noise, synthesized, no file to load.
  tick() {
    if (!this.context || this.settings.muted) return;
    try {
      const c = this.context, now = c.currentTime;
      if (!this.tickBuffer) { const length = Math.round(c.sampleRate*.022), buffer = c.createBuffer(1,length,c.sampleRate), data = buffer.getChannelData(0); for (let i=0;i<length;i++) data[i]=(Math.random()*2-1)*Math.exp(-i/(length*.18)); this.tickBuffer = buffer; }
      const source = c.createBufferSource(), filter = c.createBiquadFilter(), gain = c.createGain();
      source.buffer = this.tickBuffer; source.playbackRate.value = .85 + Math.random()*.3;
      filter.type = 'bandpass'; filter.frequency.value = 2400 + Math.random()*900; filter.Q.value = 1.4;
      gain.gain.value = .22;
      source.connect(filter); filter.connect(gain); gain.connect(this.fxGain); source.start(now);
      source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect(); };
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
