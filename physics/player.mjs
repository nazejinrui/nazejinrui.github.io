import { illustration, sceneSeconds, topics } from "./scenes.mjs";

const section = document.querySelector("[data-topic]");
const topic = section.dataset.topic;
const scenes = topics[topic].lines;
const drawing = section.querySelector(".physics-drawing");
const caption = section.querySelector(".physics-caption");
const play = section.querySelector("[data-play]");
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
const motion = section.querySelector("[data-motion]");
let elapsed = 0;
let startedAt = null;
let request = 0;
let shownScene = -1;

function render() {
  const scene = Math.min(scenes.length - 1, Math.floor(elapsed / sceneSeconds));
  const progress = Math.min(1, (elapsed - scene * sceneSeconds) / sceneSeconds);
  if (scene !== shownScene) {
    caption.textContent = scenes[scene][0];
    shownScene = scene;
  }
  drawing.innerHTML = illustration(topic, scene, motion.checked ? .83 : progress);
}

function pause() {
  cancelAnimationFrame(request);
  startedAt = null;
  play.textContent = "再生";
}

function tick(now) {
  if (startedAt === null) startedAt = now - elapsed * 1000;
  elapsed = Math.min(scenes.length * sceneSeconds, (now - startedAt) / 1000);
  render();
  if (elapsed >= scenes.length * sceneSeconds) pause();
  else request = requestAnimationFrame(tick);
}

play.addEventListener("click", () => {
  if (startedAt !== null) {
    pause();
  } else {
    if (elapsed >= scenes.length * sceneSeconds) elapsed = 0;
    startedAt = performance.now() - elapsed * 1000;
    play.textContent = "一時停止";
    request = requestAnimationFrame(tick);
  }
});

section.querySelector("[data-restart]").addEventListener("click", () => {
  pause();
  elapsed = 0;
  render();
});

section.querySelector("[data-next]").addEventListener("click", () => {
  pause();
  elapsed = ((Math.floor(elapsed / sceneSeconds) + 1) % scenes.length) * sceneSeconds;
  render();
});

motion.addEventListener("change", render);
motion.checked = motionPreference.matches;
motionPreference.addEventListener("change", event => {
  motion.checked = event.matches;
  if (event.matches) pause();
  render();
});
section.querySelector(".physics-controls").hidden = false;
render();
