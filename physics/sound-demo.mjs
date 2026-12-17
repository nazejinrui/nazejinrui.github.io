const demo = document.querySelector(".sound-demo");
const status = demo.querySelector(".sound-status");
let context;
let recording;
let active = [];

function stop() {
  for (const node of active) {
    try { node.stop(); } catch {}
  }
  active = [];
}

async function sample(quiet, button) {
  stop();
  button.disabled = true;
  try {
    context ??= new AudioContext();
    await context.resume();
    if (!recording) {
      const response = await fetch(new URL("./sound-amplitude/ohayou.wav", import.meta.url));
      if (!response.ok) throw new Error("Audio unavailable");
      recording = await context.decodeAudioData(await response.arrayBuffer());
    }
    stop();
    const voice = context.createBufferSource();
    voice.buffer = recording;
    const gain = context.createGain();
    gain.gain.value = quiet ? .035 : .18;
    voice.connect(gain).connect(context.destination);
    active.push(voice);
    if (demo.querySelector("[data-noise]").checked) {
      const length = Math.ceil((recording.duration + .25) * context.sampleRate);
      const buffer = context.createBuffer(1, length, context.sampleRate);
      const signal = buffer.getChannelData(0);
      let previous = 0;
      for (let index = 0; index < length; index++) {
        previous = .9 * previous + .1 * (2 * Math.random() - 1);
        signal[index] = previous * Math.min(1, index / 1500, (length - index) / 1500);
      }
      const noise = context.createBufferSource();
      const level = context.createGain();
      noise.buffer = buffer;
      level.gain.value = .12;
      noise.connect(level).connect(context.destination);
      active.push(noise);
      noise.start();
    }
    voice.start();
    status.textContent = quiet ? "同じ録音・小さい音量" : "同じ録音・ふつうの音量";
  } catch {
    status.textContent = "音声を再生できませんでした。下の説明も読めます。";
  } finally {
    button.disabled = false;
  }
}

demo.querySelectorAll("[data-listen]").forEach(button => {
  button.addEventListener("click", () => sample(button.dataset.listen === "quiet", button));
});
demo.querySelector("[data-stop]").addEventListener("click", () => {
  stop();
  status.textContent = "音声を止めました。";
});
