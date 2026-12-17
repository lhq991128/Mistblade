/* 雾隐刀谭 · User-initiated, entirely synthesized audio. */
(() => {
  'use strict';
  let ctx, out, room, noise, phraseTimer, phrase = 0;
  const rand = (a,b) => a + Math.random() * (b-a);

  function gain(volume, dest) {
    const node = ctx.createGain();
    node.gain.value = volume;
    node.connect(dest);
    return node;
  }

  function setup() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    ctx = new Audio();
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -10;
    limiter.ratio.value = 5;
    limiter.connect(ctx.destination);
    out = gain(0, limiter);
    out.gain.setTargetAtTime(.68, ctx.currentTime, .04);

    // Distant reflections off the hillside, rolled off on each return.
    room = ctx.createDelay();
    room.delayTime.value = .278;
    const wall = ctx.createBiquadFilter();
    wall.frequency.value = 1900;
    room.connect(wall);
    wall.connect(gain(.22, out));
    wall.connect(gain(.34, room));

    noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i=0; i<samples.length; i++) samples[i] = rand(-1,1);
    const wind = ctx.createBufferSource();
    wind.buffer = noise;
    wind.loop = true;
    const grove = ctx.createBiquadFilter();
    grove.type = 'bandpass';
    grove.frequency.value = 380;
    grove.Q.value = 1.25;
    const breeze = ctx.createOscillator();
    breeze.frequency.value = .064;
    breeze.connect(gain(170, grove.frequency));
    breeze.start();
    wind.connect(grove);
    grove.connect(gain(.073, out));
    wind.start();
  }

  function envelope(t, duration, volume, attack, pan) {
    let dest = out;
    if (ctx.createStereoPanner && pan) {
      dest = ctx.createStereoPanner();
      dest.pan.value = pan;
      dest.connect(out);
    }
    const env = gain(0, dest);
    env.connect(room);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(volume, t+attack);
    env.gain.exponentialRampToValueAtTime(.00005, t+duration);
    return env;
  }

  function tone(t, hz, duration, volume, end=hz, pan=0, type='sine') {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(hz, t);
    if (end !== hz) osc.frequency.exponentialRampToValueAtTime(end, t + duration * .65);
    osc.connect(envelope(t, duration, volume, .005, pan));
    osc.start(t);
    osc.stop(t+duration);
  }

  function rush(t, from, to, duration, volume, attack=.025, pan=0) {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = .9;
    f.frequency.setValueAtTime(from, t);
    f.frequency.exponentialRampToValueAtTime(to, t+duration*.6);
    src.connect(f);
    f.connect(envelope(t, duration, volume, attack, pan));
    src.start(t, rand(0,2), duration);
  }

  function ring(t, hz, volume, pan=0) {
    tone(t,hz,2.45,volume,hz,pan);
    tone(t,hz*2.012,1.22,volume*.32,hz*2.01,pan);
    tone(t,hz*3.78,.46,volume*.13,hz*3.78,pan);
  }

  function pluck(t, hz, volume, pan=0) {
    tone(t,hz*1.015,1.95,volume,hz,pan,'triangle');
    tone(t,hz*2,.49,volume*.43,hz*1.998,pan);
    rush(t,2400,650,.075,volume*.73,.003,pan);
  }

  const phrases = [
    [146.83,220,293.66], [349.23,293.66], [196,261.63,220], [146.83],
    [220,293.66,440], [523.25,440,392], [349.23,293.66,220], [196,146.83]
  ];
  function music() {
    if (!ctx || document.hidden) return;
    const t = ctx.currentTime + .16;
    const pan = rand(-.5,.5);
    const notes = phrases[phrase++ % phrases.length];
    notes.forEach((hz,i) => pluck(t+[0,.67,1.88][i],hz,.043-i*.006,pan));
    if (phrase%4 === 0) ring(t+2.15,587.33,.012,-pan);
    phraseTimer = setTimeout(music, rand(4700,7400));
  }

  function visibility() {
    clearTimeout(phraseTimer);
    if (!ctx) return;
    if (document.hidden) ctx.suspend().catch(() => {});
    else {
      ctx.resume().catch(() => {});
      music();
    }
  }

  function enable(on) {
    if (!on) {
      if (!ctx) return false;
      clearTimeout(phraseTimer);
      document.removeEventListener('visibilitychange', visibility);
      const old = ctx;
      if (out) {
        out.gain.cancelScheduledValues(old.currentTime);
        out.gain.setTargetAtTime(0, old.currentTime, .006);
      }
      ctx = out = room = noise = null;
      setTimeout(() => old.close().catch(() => {}), 48);
      return false;
    }
    if (!ctx) {
      try { setup(); } catch { return enable(false); }
      if (!ctx) return false;
      document.addEventListener('visibilitychange', visibility);
      visibility();
    } else if (ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {});
    return true;
  }

  function play(key) {
    if (!ctx || document.hidden) return;
    const t = ctx.currentTime + .006;
    const cut = (at,pan) => {
      rush(at,520,6200,.29,.49,.061,pan);
      tone(at+.065,2100,.26,.05,1030,pan);
      tone(at+.078,162,.18,.17,52,pan);
    };
    switch (key) {
      case 'tap': tone(t,710,.095,.075,430); break;
      case 'slash': cut(t,.38); break;
      case 'double': cut(t,-.32); cut(t+.129,.42); break;
      case 'heavy':
        rush(t,280,4800,.38,.55,.12);
        tone(t+.11,166,.59,.39,33);
        rush(t+.12,1200,90,.38,.58);
        break;
      case 'shield':
        rush(t,4500,550,.3,.24);
        ring(t,587.33,.095); ring(t+.043,880,.05); break;
      case 'power':
        rush(t,410,3400,.54,.18,.13);
        [293.66,440,587.33].forEach((f,i) => ring(t+i*.085,f,.062)); break;
      case 'hit':
        tone(t,152,.36,.34,34,-.38,'triangle');
        rush(t,2000,80,.35,.59,.006,-.38); break;
      case 'turn': pluck(t,220,.095); pluck(t+.12,293.66,.067); break;
      case 'win':
        [293.66,392,440,587.33].forEach((f,i) => pluck(t+i*.163,f,.104));
        ring(t+.65,880,.05); break;
      case 'lose':
        [220,174.61,146.83,73.42].forEach((f,i) => pluck(t+i*.35,f,.117)); break;
      case 'reward': ring(t,880,.066); ring(t+.095,1174.66,.055); break;
      case 'event': ring(t,293.66,.1); rush(t,550,2350,.79,.11,.19); break;
      case 'summon': rush(t,900,3600,.26,.16,.04); ring(t,659.25,.075); ring(t+.06,987.77,.055); break;
      case 'hex': [392,587.33,783.99,1174.66].forEach((f,i)=>ring(t+i*.065,f,.058)); break;
      case 'roll': rush(t,1800,600,.14,.1,.01); tone(t,520,.11,.06,780); break;
      case 'boss': tone(t,110,.85,.28,55,0,'triangle'); rush(t,200,1200,.7,.2,.15); ring(t+.1,220,.08); break;
    }
  }
  window.Snd = {enable, play};
})();
