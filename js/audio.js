// A short noise burst for the hook-and-loop fastener and sine partials for a bell.
let context;
export let muted = false;
export function mute(value) { muted=!!value; }

function tone(at,hz,duration,level,end=hz) {
  const osc=context.createOscillator(), gain=context.createGain();
  osc.frequency.setValueAtTime(hz,at);
  osc.frequency.exponentialRampToValueAtTime(end,at+duration);
  gain.gain.setValueAtTime(.0001,at);
  gain.gain.exponentialRampToValueAtTime(level,at+.006);
  gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
  osc.connect(gain).connect(context.destination);
  osc.start(at); osc.stop(at+duration+.02);
}
function unlock() {
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC) return;
  try {
    if(!context) {
      context=new AC();
      const blank=context.createBufferSource();
      blank.buffer=context.createBuffer(1,1,context.sampleRate);
      blank.connect(context.destination);
      blank.start();
    }
    if(context.state!=='running') context.resume().catch(()=>{});
  } catch { /* Sound is optional when the device has no audio output. */ }
}
for(const event of ['touchstart','pointerdown','keydown','click'])
  window.addEventListener(event,unlock,{passive:true,capture:true});

function texture(t,length) {
  const buffer=context.createBuffer(1,Math.ceil(length*context.sampleRate),context.sampleRate);
  const data=buffer.getChannelData(0);
  for(let i=0;i<data.length;i++)
    data[i]=(Math.random()*2-1)*.34*Math.exp(-3*i/data.length)*(i%291<85?1:.25);
  const src=context.createBufferSource(),filter=context.createBiquadFilter();
  filter.type='bandpass'; filter.frequency.value=2740; filter.Q.value=.85;
  src.buffer=buffer; src.connect(filter).connect(context.destination); src.start(t);
}
export function play(name='wear') {
  if(muted||!context||context.state!=='running') return;
  const t=context.currentTime;
  if(name==='tab') return tone(t,620,.085,.055,880);
  if(name==='tear') return texture(t,.48);
  texture(t,name==='off'?.128:.06);
  tone(t+.012,490,.07,.12,100);
  if(name==='photo') {
    texture(t+.104,.08); tone(t+.123,820,.07,.09,140); return;
  }
  const notes=name==='gift'?[659,784,988,1319,1568]:name==='off'?[1047,784]:[988,1318];
  notes.forEach((hz,i)=>{
    const start=t+.037+i*.094;
    tone(start,hz,.48,.049); tone(start,hz*2.005,.24,.012); tone(start,hz*3.01,.126,.007);
  });
}
