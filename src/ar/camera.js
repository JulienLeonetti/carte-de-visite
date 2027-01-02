let stopSizing;

export async function openCamera(feed) {
  if (!navigator.mediaDevices?.getUserMedia) throw Error("Caméra indisponible");
  feed.srcObject = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: { ideal: "environment" } },
    audio: false,
  });

  const stage = feed.parentElement;
  function cover() {
    const { videoWidth, videoHeight } = feed;
    const { clientWidth, clientHeight } = stage;
    if (!videoWidth || !videoHeight || !clientWidth || !clientHeight) return;
    // Dimensionner aussi le rectangle vidéo lui-même au format cover.
    // Le débordement est recadré par #stage, y compris sur iOS.
    const scale = Math.max(clientWidth / videoWidth, clientHeight / videoHeight);
    feed.style.width = `${Math.ceil(videoWidth * scale)}px`;
    feed.style.height = `${Math.ceil(videoHeight * scale)}px`;
  }
  const observer = new ResizeObserver(cover);
  observer.observe(stage);
  feed.addEventListener("loadedmetadata", cover);
  feed.addEventListener("resize", cover);
  stopSizing = () => {
    observer.disconnect();
    feed.removeEventListener("loadedmetadata", cover);
    feed.removeEventListener("resize", cover);
    feed.style.removeProperty("width");
    feed.style.removeProperty("height");
  };
  feed.hidden = false;
  cover();
  await feed.play();
}

export function stopCamera(feed) {
  stopSizing?.();
  stopSizing = undefined;
  feed.srcObject?.getTracks().forEach((track) => track.stop());
  feed.srcObject = null;
  feed.hidden = true;
}
