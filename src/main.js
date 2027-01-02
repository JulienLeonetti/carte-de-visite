import { openCamera, stopCamera } from "./ar/camera";
import "./style.css";

const feed = document.getElementById("camera");
const image = document.getElementById("card-image");
const status = document.getElementById("status");

function showError(error) {
  console.error(error);
  status.textContent = error.name === "NotAllowedError"
    ? "Autorise la caméra dans les réglages du site, puis recharge la page."
    : "Impossible de lancer le scan. Vérifie que la caméra est disponible, puis recharge la page.";
  status.hidden = false;
}

async function launch() {
  try {
    await openCamera(feed);
    // La caméra s'affiche avant le chargement du moteur AR et des médias.
    image.src = image.dataset.src;
    const { launchExperience } = await import("./ar/experience");
    await launchExperience(showError);
  } catch (error) {
    stopCamera(feed);
    showError(error);
  }
}

void launch();
