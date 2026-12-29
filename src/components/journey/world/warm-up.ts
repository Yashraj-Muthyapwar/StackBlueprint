import type { Camera, Scene, WebGLRenderer } from "three";

/**
 * Starts all the shaders of a finished scene at once and calls `done` when they can draw. Without
 * this the first frame builds them one after the other, and the page freezes for seconds on a
 * first visit. Returns a function that stops the wait.
 */
export function warmUp(renderer: WebGLRenderer, scene: Scene, camera: Camera, done: () => void) {
  renderer.compile(scene, camera);
  let timer = 0;
  const check = () => {
    const programs = (renderer.info.programs ?? []) as unknown as { isReady: () => boolean }[];
    if (programs.every((program) => program.isReady())) done();
    else timer = window.setTimeout(check, 16);
  };
  timer = window.setTimeout(check, 0);
  return () => window.clearTimeout(timer);
}
