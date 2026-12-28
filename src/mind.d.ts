declare module "mind-ar/dist/mindar-image-three.prod.js" {
  import type { Group, WebGLRenderer, Scene, PerspectiveCamera } from "three";
  export class MindARThree {
    constructor(options: {
      container: HTMLElement;
      imageTargetSrc: string;
      maxTrack: number;
      uiLoading: string;
      uiError: string;
      uiScanning: string;
      missTolerance: number;
      warmupTolerance: number;
    });
    video: HTMLVideoElement;
    _startVideo(): Promise<void>;
    scene: Scene;
    camera: PerspectiveCamera;
    renderer: WebGLRenderer;
    addAnchor(index: number): {
      group: Group;
      onTargetFound: () => void;
      onTargetLost: () => void;
    };
    start(): Promise<void>;
    stop(): void;
  }
}
