import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

/** CC0 models. Kenney via shorepine/kenney. Quaternius via trebeljahr/quaternius-showcase. No logos. */
export const KENNEY: Record<string, string> = {
  air: "/arcade/cc0/mini-arcade/air-hockey.glb",
  cabinet: "/arcade/cc0/mini-arcade/arcade-machine.glb",
  hoops: "/arcade/cc0/mini-arcade/basketball-game.glb",
  claw: "/arcade/cc0/mini-arcade/claw-machine.glb",
  dance: "/arcade/cc0/mini-arcade/dance-machine.glb",
  gamble: "/arcade/cc0/mini-arcade/gambling-machine.glb",
  pinball: "/arcade/cc0/mini-arcade/pinball.glb",
  wheel: "/arcade/cc0/mini-arcade/prize-wheel.glb",
  prizes: "/arcade/cc0/mini-arcade/prizes.glb",
  horse: "/arcade/cc0/quaternius/Horse.glb",
  hero: "/arcade/cc0/quaternius/Character.glb",
  street: "/arcade/cc0/quaternius/Street.glb",
  lamp: "/arcade/cc0/quaternius/Lamp.glb",
  sign: "/arcade/cc0/quaternius/Sign.glb",
  token: "/arcade/cc0/quaternius/Coin.glb",
  coin: "/arcade/cc0/prototype/coin.glb",
  carRed: "/arcade/cc0/racing/raceCarRed.glb",
  carOrange: "/arcade/cc0/racing/raceCarOrange.glb",
  carWhite: "/arcade/cc0/racing/raceCarWhite.glb",
  carGreen: "/arcade/cc0/racing/raceCarGreen.glb",
  road: "/arcade/cc0/racing/roadStraightLong.glb",
  barrier: "/arcade/cc0/racing/barrierWhite.glb",
};

const templates = new Map<string, THREE.Object3D>();
const clipbook = new Map<string, THREE.AnimationClip[]>();
let started = false;

export function ensureKenney() {
  if (started || typeof window === "undefined") return;
  started = true;
  const loader = new GLTFLoader();
  for (const [key, url] of Object.entries(KENNEY)) {
    loader.load(url, (gltf) => {
      const root = gltf.scene;
      root.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.castShadow = true;
          mesh.receiveShadow = true;
        }
      });
      const box = new THREE.Box3().setFromObject(root);
      const center = box.getCenter(new THREE.Vector3());
      root.position.sub(center);
      const wrap = new THREE.Group();
      wrap.name = key;
      wrap.add(root);
      templates.set(key, wrap);
      clipbook.set(key, gltf.animations ?? []);
    });
  }
}

export function kenneyTemplate(key: string) {
  return templates.get(key) ?? null;
}

export function kenneyClips(key: string) {
  return clipbook.get(key) ?? [];
}
