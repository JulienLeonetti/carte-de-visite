import "@fontsource/dm-sans/latin-500.css";
import "./style.css";
import { media } from "./config";
const camera = document.querySelector("video")!;
const get = (id: string) => document.getElementById(id)!;
const status = get("status"),
  sound = get("sound");
const preview = new URLSearchParams(location.search).has("demo");
let audio: AudioContext | undefined,
  enabled = false,
  active = false;
function sync() {
  if (!audio) return;
  if (active && enabled) void audio.resume();
  else void audio.suspend();
}
sound.onclick = async () => {
  try {
    enabled = !enabled;
    sound.setAttribute("aria-pressed", String(enabled));
    sound.setAttribute("aria-label", enabled ? "Couper le son" : "Activer le son");
    if (audio) return sync();
    audio = new AudioContext();
    await audio.resume();
    sync();
    const gain = audio.createGain();
    gain.gain.value = media.volume;
    gain.connect(audio.destination);
    const source = audio.createBufferSource();
    source.buffer = await audio.decodeAudioData(await (await fetch(media.sound)).arrayBuffer());
    source.loop = true;
    source.connect(gain);
    source.start();
  } catch {
    sound.hidden = true;
  }
};
async function openCamera() {
  if (preview) {
    camera.remove();
    get("back").hidden = false;
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia) throw Error("Caméra indisponible");
  camera.srcObject = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: { ideal: "environment" } },
    audio: false,
  });
  await camera.play();
  status.textContent = "Initialisation du suivi…";
}
async function launch() {
  try {
    const feed = openCamera();
    const [, { experience }] = await Promise.all([feed, import("./experience")]);
    await experience(preview, get("stage"), status, (value) => {
      active = value;
      document.body.classList.toggle("active", value);
      sync();
    });
  } catch (error) {
    console.error(error);
    (camera.srcObject as MediaStream | null)?.getTracks().forEach((t) => t.stop());
    document.body.className = "error";
    status.textContent = preview
      ? "WebGL indisponible sur ce navigateur."
      : error instanceof DOMException && error.name === "NotAllowedError"
        ? "Autorisez la caméra dans les réglages du site."
        : "Impossible de lancer la caméra ou le suivi.";
    get("fallback").hidden = false;
  }
}
void launch();
