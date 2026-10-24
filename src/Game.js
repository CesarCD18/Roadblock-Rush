import * as THREE from 'three';

export const GameState = Object.freeze({
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  RESULTS: 'RESULTS',
});

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.state = GameState.MENU;
    this.clock = new THREE.Clock();

    // TODO: mover a src/core/ (Renderer, SceneManager, CameraRig)
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(60, 1, 0.1, 1000);
  }

  init() {
    this.scene.background = new THREE.Color(0x87ceeb);
    this.camera.position.set(0, 3, 8);
    this.resize();
    this.renderer.setAnimationLoop(() => this.loop());
  }

  setState(newState) {
    this.state = newState;
    document.getElementById('menu').classList.toggle('hidden', newState !== GameState.MENU);
    document.getElementById('hud').classList.toggle('hidden', newState !== GameState.PLAYING);
    document.getElementById('results').classList.toggle('hidden', newState !== GameState.RESULTS);
  }

  start() {
    this.setState(GameState.PLAYING);
  }

  pause() {
    if (this.state === GameState.PLAYING) this.setState(GameState.PAUSED);
  }

  finish() {
    this.setState(GameState.RESULTS);
  }

  update(delta) {
    if (this.state !== GameState.PLAYING) return;
    // TODO: jugador, rivales, física, nivel, HUD
  }

  loop() {
    const delta = this.clock.getDelta();
    this.update(delta);
    this.renderer.render(this.scene, this.camera);
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }
}
