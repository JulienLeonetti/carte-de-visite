import "@fontsource/dm-sans/latin-500.css";
import "@fontsource/dm-sans/latin-700.css";
import "./style.css";
import { media } from "./config";
const get = (id: string) => document.getElementById(id)!;
const sound = get("sound"),
  status = get("status"),
  stage = get("stage");
let gain: GainNode | undefined;
let enabled = true;
function volume() {
  if (gain) gain.gain.value = enabled ? media.volume : 0;
}
sound.onclick = () => {
  enabled = !enabled;
  volume();
  sound.setAttribute("aria-pressed", String(enabled));
  sound.title = enabled ? "Couper le son" : "Activer le son";
};
async function garden(audio: AudioContext) {
  gain = audio.createGain();
  gain.connect(audio.destination);
  volume();
  const source = audio.createBufferSource();
  source.buffer = await audio.decodeAudioData(
    await (await fetch(media.sound)).arrayBuffer(),
  );
  source.loop = true;
  source.connect(gain);
  source.start();
}
async function launch(preview: boolean) {
  document.body.classList.add("running");
  status.textContent = "Préparation de la scène…";
  try {
    let audio: AudioContext | undefined;
    try {
      audio = new AudioContext();
      await audio.resume();
      await audio.suspend();
      void garden(audio).catch(() => {
        sound.hidden = true;
      });
    } catch {
      sound.hidden = true;
      audio = undefined;
    }
    const { experience } = await import("./experience");
    await experience(preview, stage, status, audio);
  } catch (error) {
    console.error(error);
    stage
      .querySelectorAll("video")
      .forEach((v) =>
        (v.srcObject as MediaStream | null)
          ?.getTracks()
          .forEach((t) => t.stop()),
      );
    status.textContent = preview
      ? "Aperçu indisponible. Vérifiez WebGL et rechargez la page."
      : "Caméra indisponible. Autorisez son accès en HTTPS ou essayez l’aperçu.";
    get("retry").hidden = preview;
  }
}
get("start").onclick = () => launch(false);
get("demo").onclick = () => launch(true);
get("exit").onclick = () => location.assign(location.pathname);
get("retry").onclick = () => location.assign("?demo");
if (location.search === "?demo") get("demo").focus();
