// A quiet, opt-in set of overlapping bell harmonics. No media requests or autoplay.
const button = document.getElementById('sound');
const label = document.getElementById('sound-label');
const Audio = window.AudioContext || window.webkitAudioContext;
button.hidden = !Audio;
let audio, output, interval, note = 0;
const melody = [62,69,74,77,76,69,65,72,70,65,69,64,62,57,60,65];
function play() {
  const now = audio.currentTime;
  const frequency = 440 * 2 ** ((melody[note++ % melody.length] - 69) / 12);
  for (const [ratio,strength] of [[.5,.06],[1,.035],[2.005,.009],[3,.004]]) {
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.frequency.value = frequency * ratio;
    gain.gain.setValueAtTime(0,now);
    gain.gain.linearRampToValueAtTime(strength,now+.14);
    gain.gain.exponentialRampToValueAtTime(.0001,now+6);
    osc.connect(gain).connect(output);
    osc.start(now); osc.stop(now+6);
  }
}
function setEnabled(enabled) {
  button.setAttribute('aria-pressed',String(enabled));
  label.textContent = enabled ? 'Sound on' : 'Sound off';
  clearInterval(interval);
  if (enabled) { play(); interval = setInterval(play,1850); }
  if (audio) output.gain.setTargetAtTime(enabled ? 1 : 0,audio.currentTime,.06);
}
button.addEventListener('click',async()=>{
  if(button.getAttribute('aria-pressed') === 'true') return setEnabled(false);
  try {
    if(!audio) {
      audio = new Audio();
      output = audio.createGain(); output.connect(audio.destination);
    }
    await audio.resume();
    if (!document.hidden) setEnabled(true);
  } catch { button.hidden = true; }
});
document.addEventListener('visibilitychange',()=>{ if(document.hidden) setEnabled(false); });
