import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ensureKenney, kenneyClips, kenneyTemplate } from "./kenney";
import * as SkeletonUtils from "three/addons/utils/SkeletonUtils.js";
import { sfx } from "./sound";

export type Cam = "face" | "chase";
export type Mood = "cabinet" | "coast" | "space";

type Opt = { d?: number; lift?: number; metal?: number; rough?: number; glow?: number; glass?: boolean };

export type Placed = {
  part: (name: string) => THREE.Object3D | undefined;
};

type Bit = {
  mesh: THREE.Mesh;
  kind: "box" | "ball" | "coin";
};

type Floater = {
  sprite: THREE.Sprite;
  vy: number;
  life: number;
  max: number;
};

type CoinBit = {
  mesh: THREE.Mesh;
  v: THREE.Vector3;
  life: number;
};

export type Stage = {
  cam: (c: Cam) => void;
  box: (x: number, y: number, w: number, h: number, color: string, opt?: Opt) => void;
  ball: (x: number, y: number, r: number, color: string) => void;
  token: (x: number, y: number, r: number) => void;
  coin: (x: number, y: number, r: number, color?: string) => void;
  label: (x: number, y: number, text: string, color?: string) => void;
  prop: (key: string, x: number, y: number, scale?: number, rotY?: number, lay?: boolean, z?: number, clip?: string) => Placed | null;
  mood: (m: Mood) => void;
  win: (n: number, x?: number, y?: number) => void;
  lose: (x?: number, y?: number) => void;
  banner: (kind: "win" | "lose", title: string, sub: string) => void;
  dismiss: () => void;
  veil: (title: string, sub: string) => void;
  begin: () => void;
  end: (cssW: number, cssH: number, dt: number) => void;
  dispose: () => void;
};

export function createStage(canvas: HTMLCanvasElement): Stage {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const composer = new EffectComposer(renderer);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#0c1522");
  scene.fog = new THREE.Fog("#0c1522", 18, 36);
  scene.environmentIntensity = 0.8;

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
  const rig = new THREE.Group();
  scene.add(rig);
  rig.add(camera);

  scene.add(new THREE.HemisphereLight("#f4f7ff", "#2a1a10", 0.7));
  const key = new THREE.DirectionalLight("#fff6e8", 1.8);
  key.position.set(4, 9, 8);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 30;
  key.shadow.camera.left = -8;
  key.shadow.camera.right = 8;
  key.shadow.camera.top = 8;
  key.shadow.camera.bottom = -8;
  scene.add(key);
  const rim = new THREE.PointLight("#7ec8ff", 4, 24);
  rim.position.set(-4, 3, 4);
  scene.add(rim);
  const warm = new THREE.PointLight("#ffb15a", 3, 18);
  warm.position.set(3, 2, 5);
  scene.add(warm);

  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(18, 0.45, 8),
    new THREE.MeshStandardMaterial({ color: "#12161e", metalness: 0.78, roughness: 0.18 }),
  );
  deck.position.set(0, -5.7, -0.2);
  deck.receiveShadow = true;
  scene.add(deck);
  const asphalt = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 30),
    new THREE.MeshStandardMaterial({ color: "#1a222c", metalness: 0.25, roughness: 0.62 }),
  );
  asphalt.rotation.x = -Math.PI / 2;
  asphalt.position.set(0, -0.08, -3);
  asphalt.receiveShadow = true;
  scene.add(asphalt);

  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.14, 0.3, 0.9);
  composer.addPass(bloom);
  new RGBELoader().load("/arcade/cc0/env/studio.hdr", (tex) => {
    tex.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = tex;
  });

  const wall = new THREE.Mesh(
    new THREE.PlaneGeometry(28, 22),
    new THREE.MeshStandardMaterial({ color: "#1a2838", metalness: 0.35, roughness: 0.45 }),
  );
  wall.position.set(0, 0, -1.4);
  wall.receiveShadow = true;
  scene.add(wall);

  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const ballGeo = new THREE.SphereGeometry(1, 24, 18);
  const coinGeo = new THREE.CylinderGeometry(1, 1, 0.16, 24);
  const mats = new Map<string, THREE.MeshStandardMaterial>();
  const bits: Bit[] = [];
  let used = 0;
  let mode: Cam = "face";
  let mood: Mood = "cabinet";
  let time = 0;
  let shake = 0;
  let flash = 0;
  let flashColor = new THREE.Color("#ffd76a");
  const floaters: Floater[] = [];
  const bursts: CoinBit[] = [];
  let banner: { title: THREE.Sprite; sub: THREE.Sprite; kind: "win" | "lose" } | null = null;
  let veilHold: { title: string; sub: string } | null = null;
  const labelPool: THREE.Sprite[] = [];
  let labelsUsed = 0;
  const glassMat = new THREE.MeshStandardMaterial({
    color: "#d5f3ff",
    metalness: 0.05,
    roughness: 0.04,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  });
  type Slot = { key: string; obj: THREE.Object3D; parts: Map<string, THREE.Object3D>; mixer?: THREE.AnimationMixer; clip?: string };
  const slots: Slot[] = [];
  let slotUsed = 0;

  ensureKenney();
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
  } catch {
    /* primitives still render without an env map */
  }

  const mat = (color: string, metal = 0.35, rough = 0.32, glow = 0) => {
    const k = `${color}|${metal}|${rough}|${glow}`;
    let m = mats.get(k);
    if (!m) {
      m = new THREE.MeshStandardMaterial({
        color,
        metalness: metal,
        roughness: rough,
        emissive: glow ? color : "#000",
        emissiveIntensity: Math.min(glow, 1) * 0.4,
      });
      mats.set(k, m);
    }
    return m;
  };

  const take = (kind: Bit["kind"]) => {
    let bit = bits[used];
    const geo = kind === "box" ? boxGeo : kind === "ball" ? ballGeo : coinGeo;
    if (!bit || bit.kind !== kind) {
      if (bit) {
        // Keep the pooled mesh in the scene; removing it here made shapes vanish for good.
        bit.mesh.geometry = geo;
      } else {
        bit = { mesh: new THREE.Mesh(geo, mat("#fff")), kind };
        bit.mesh.castShadow = true;
        bit.mesh.receiveShadow = true;
        scene.add(bit.mesh);
        bits[used] = bit;
      }
      bit.kind = kind;
    }
    bit.mesh.visible = true;
    used++;
    return bit.mesh;
  };

  const place = (mesh: THREE.Mesh, x: number, y: number, w: number, h: number, d: number, lift: number) => {
    if (mode === "chase") {
      mesh.position.set((x + w / 2 - 0.5) * 6, lift + d / 2, 3.2 - (y + h / 2) * 12);
      mesh.scale.set(Math.max(0.12, w * 6), Math.max(0.12, d), Math.max(0.45, h * 8));
    } else {
      mesh.position.set((x + w / 2 - 0.5) * 8, (0.5 - (y + h / 2)) * 10.6, lift + d / 2);
      mesh.scale.set(Math.max(0.08, w * 8), Math.max(0.08, h * 10.6), Math.max(0.08, d));
    }
  };

  const sprite = (text: string, color: string, fontPx: number) => {
    const c = document.createElement("canvas");
    c.width = 768;
    c.height = 192;
    const g = c.getContext("2d")!;
    g.clearRect(0, 0, 768, 192);
    g.font = `700 ${fontPx}px Georgia, serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineWidth = 10;
    g.strokeStyle = "rgba(0,0,0,0.55)";
    g.strokeText(text, 384, 96);
    g.fillStyle = color;
    g.fillText(text, 384, 96);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    return s;
  };

  const dropBanner = () => {
    if (!banner) return;
    scene.remove(banner.title, banner.sub);
    banner.title.material.map?.dispose();
    banner.sub.material.map?.dispose();
    banner.title.material.dispose();
    banner.sub.material.dispose();
    banner = null;
  };

  const aim = () => {
    if (mode === "chase") {
      camera.position.set(0, 4.4, 6.4);
      camera.lookAt(0, 0.8, -4);
    } else {
      camera.position.set(0, 0.35, 13.2);
      camera.lookAt(0, 0, 0);
    }
    const kick = shake > 0 ? Math.sin(time * 48) * shake : 0;
    camera.position.x += kick;
    camera.position.y += kick * 0.4;
  };

  return {
    cam(c) {
      mode = c;
    },
    box(x, y, w, h, color, opt) {
      const mesh = take("box");
      const d = opt?.d ?? 0.28;
      mesh.material = opt?.glass ? glassMat : mat(color, opt?.metal ?? 0.4, opt?.rough ?? 0.34, opt?.glow ?? 0);
      mesh.rotation.set(0, 0, 0);
      place(mesh, x, y, w, h, d, opt?.lift ?? 0);
    },
    ball(x, y, r, color) {
      const mesh = take("ball");
      mesh.material = mat(color, 0.55, 0.22, 0.15);
      mesh.rotation.set(0, time * 0.6, 0);
      const d = r * 3.2;
      place(mesh, x - r, y - r, r * 2, r * 2, d, d * 0.2);
    },
    token(x, y, r) {
      // Round rolling token for side-on games. r is in the same units as ball's x radius.
      const cx = (x - 0.5) * 8, cy = (0.5 - y) * 10.6, R = r * 8;
      const body = take("ball");
      body.material = mat("#ffd24a", 0.35, 0.3, 0.35);
      body.rotation.set(0, 0, 0);
      body.position.set(cx, cy, 0.5);
      body.scale.set(R, R, R * 0.5);
      const hub = take("ball");
      hub.material = mat("#ff4fd8", 0.2, 0.3, 0.6);
      hub.rotation.set(0, 0, 0);
      hub.position.set(cx, cy, 0.5 + R * 0.45);
      hub.scale.set(R * 0.32, R * 0.32, R * 0.15);
      const spoke = take("box");
      spoke.material = mat("#ff4fd8", 0.2, 0.3, 0.6);
      spoke.rotation.set(0, 0, -time * 6);
      spoke.position.set(cx, cy, 0.5 + R * 0.5);
      spoke.scale.set(R * 1.5, R * 0.18, 0.05);
    },
    coin(x, y, r, color = "#e7c27a") {
      const mesh = take("coin");
      mesh.material = mat(color, 0.92, 0.18, 0.35);
      mesh.rotation.set(Math.PI / 2, 0, time * 1.4);
      const d = 0.18;
      place(mesh, x - r, y - r, r * 2, r * 2, d, 0.2);
    },
    label(x, y, text, color = "#f3ead8") {
      let s = labelPool[labelsUsed];
      if (!s) {
        s = sprite(text, color, 68);
        scene.add(s);
        labelPool[labelsUsed] = s;
      } else if (s.userData.t !== text || s.userData.c !== color) {
        s.material.map?.dispose();
        const next = sprite(text, color, 68);
        s.material.dispose();
        s.material = next.material;
        scene.remove(next);
      }
      s.userData.t = text;
      s.userData.c = color;
      s.visible = true;
      const p = new THREE.Vector3();
      if (mode === "chase") p.set((x - 0.5) * 6, 0.9, 3.2 - y * 12);
      else p.set((x - 0.5) * 8, (0.5 - y) * 10.6, 0.9);
      s.position.copy(p);
      s.scale.set(1.8, 0.45, 1);
      labelsUsed++;
    },
    mood(next) {
      mood = next;
    },
    prop(key, x, y, scale = 1, rotY = 0, lay = false, z = 0, clip) {
      const src = kenneyTemplate(key);
      if (!src) return null;
      let slot = slots[slotUsed];
      if (!slot || slot.key !== key) {
        if (slot) scene.remove(slot.obj);
        const obj = SkeletonUtils.clone(src) as THREE.Object3D;
        const parts = new Map<string, THREE.Object3D>();
        obj.traverse((node) => {
          if (node.name) parts.set(node.name, node);
        });
        const library = kenneyClips(key);
        const mixer = library.length ? new THREE.AnimationMixer(obj) : undefined;
        scene.add(obj);
        slot = { key, obj, parts, mixer };
        slots[slotUsed] = slot;
      }
      if (clip && slot.mixer && slot.clip !== clip) {
        const found = kenneyClips(key).find((c) => c.name === clip || c.name.endsWith("|" + clip) || c.name.includes(clip));
        if (found) {
          slot.mixer.stopAllAction();
          slot.mixer.clipAction(found).play();
          slot.clip = clip;
        }
      }
      slot.obj.visible = true;
      if (mode === "chase") {
        slot.obj.position.set((x - 0.5) * 6, 0.2, 3.2 - y * 12);
        slot.obj.rotation.set(0, rotY, 0);
      } else {
        slot.obj.position.set((x - 0.5) * 8, (0.5 - y) * 10.6, z);
        slot.obj.rotation.set(lay ? -Math.PI / 2 : 0, rotY, 0);
      }
      slot.obj.scale.setScalar(scale);
      slotUsed++;
      const parts = slot.parts;
      return { part: (name) => parts.get(name) };
    },
    win(n, x = 0.5, y = 0.42) {
    sfx.coin();
      flash = 0.55;
      flashColor = new THREE.Color("#ffe08a");
      shake = Math.max(shake, 0.08);
      const tag = sprite(n > 0 ? `+${n}` : "WIN", "#ffe08a", 92);
      const p = new THREE.Vector3((x - 0.5) * 8, (0.5 - y) * 10.6, 1.4);
      tag.position.copy(p);
      tag.scale.set(2.4, 0.7, 1);
      scene.add(tag);
      floaters.push({ sprite: tag, vy: 1.6, life: 1.1, max: 1.1 });
      for (let i = 0; i < 12; i++) {
        const mesh = new THREE.Mesh(coinGeo, mat("#ffd76a", 1, 0.15, 0.6));
        mesh.castShadow = true;
        mesh.position.copy(p);
        mesh.scale.setScalar(0.18);
        scene.add(mesh);
        const a = (i / 12) * Math.PI * 2;
        bursts.push({
          mesh,
          v: new THREE.Vector3(Math.cos(a) * 2.4, 1.2 + Math.random(), Math.sin(a) * 1.2),
          life: 0.9,
        });
      }
    },
    lose(x = 0.5, y = 0.46) {
    sfx.lose();
      flash = 0.5;
      flashColor = new THREE.Color("#ff4d6a");
      shake = 0.22;
      const tag = sprite("MISS", "#ff8aa0", 92);
      tag.position.set((x - 0.5) * 8, (0.5 - y) * 10.6, 1.4);
      tag.scale.set(2.6, 0.75, 1);
      scene.add(tag);
      floaters.push({ sprite: tag, vy: 0.4, life: 0.7, max: 0.7 });
    },
    banner(kind, title, sub) {
    if (kind === "win") sfx.win();
    else sfx.lose();
      dropBanner();
      const titleS = sprite(title, kind === "win" ? "#ffe08a" : "#ffd0d8", 96);
      const subS = sprite(sub, kind === "win" ? "#fff6d8" : "#ffb3c2", 48);
      titleS.position.set(0, 2.3, 2.2);
      subS.position.set(0, 1.35, 2.2);
      titleS.scale.set(4.2, 1.15, 1);
      subS.scale.set(4.4, 0.7, 1);
      scene.add(titleS, subS);
      banner = { title: titleS, sub: subS, kind };
      flash = 0.7;
      flashColor = new THREE.Color(kind === "win" ? "#ffe08a" : "#ff4d6a");
    },
    dismiss() {
      dropBanner();
      flash = 0;
    },
    veil(title, sub) {
      veilHold = { title, sub };
    },
    begin() {
      used = 0;
      labelsUsed = 0;
      slotUsed = 0;
      veilHold = null;
      mode = "face";
      mood = "cabinet";
    },
    end(cssW, cssH, dt) {
      time += dt;
      for (let i = used; i < bits.length; i++) bits[i].mesh.visible = false;
      for (let i = labelsUsed; i < labelPool.length; i++) labelPool[i].visible = false;
      for (let i = slotUsed; i < slots.length; i++) slots[i].obj.visible = false;
      if (veilHold) {
        this.label(0.5, 0.46, veilHold.title, "#f3ead8");
        this.label(0.5, 0.54, veilHold.sub, "#e7c27a");
      }
      aim();
      const aspect = Math.max(0.3, cssW / Math.max(1, cssH));
      if (camera.aspect !== aspect) {
        camera.aspect = aspect;
        camera.updateProjectionMatrix();
      }
      renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
      const w = Math.max(2, Math.floor(cssW * renderer.getPixelRatio()));
      const h = Math.max(2, Math.floor(cssH * renderer.getPixelRatio()));
      if (canvas.width !== w || canvas.height !== h) {
        renderer.setSize(cssW, cssH, false);
        composer.setSize(w, h);
      }
      shake = Math.max(0, shake - dt * 0.7);
      flash = Math.max(0, flash - dt * 1.4);
      const wash = flash;
      (wall.material as THREE.MeshStandardMaterial).emissive = flashColor;
      (wall.material as THREE.MeshStandardMaterial).emissiveIntensity = wash * 0.35;
      for (let i = floaters.length - 1; i >= 0; i--) {
        const f = floaters[i];
        f.life -= dt;
        f.sprite.position.y += f.vy * dt;
        const k = Math.max(0, f.life / f.max);
        f.sprite.material.opacity = k;
        if (f.life <= 0) {
          scene.remove(f.sprite);
          f.sprite.material.map?.dispose();
          f.sprite.material.dispose();
          floaters.splice(i, 1);
        }
      }
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.life -= dt;
        b.v.y -= dt * 3.2;
        b.mesh.position.addScaledVector(b.v, dt);
        b.mesh.rotation.z += dt * 6;
        if (b.life <= 0) {
          scene.remove(b.mesh);
          bursts.splice(i, 1);
        }
      }
      for (let i = 0; i < slotUsed; i++) slots[i].mixer?.update(dt);
      const coast = mood === "coast";
      const space = mood === "space";
      scene.background = new THREE.Color(coast ? "#1a3c52" : space ? "#070814" : "#0c1522");
      scene.fog = new THREE.Fog(coast ? "#1a3c52" : space ? "#070814" : "#0c1522", coast ? 22 : 18, 40);
      key.color.set(coast ? "#fff1d2" : space ? "#c9d4ff" : "#fff6e8");
      key.intensity = space ? 1.0 : 1.8;
      rim.color.set(coast ? "#7ec8ff" : space ? "#8a6cff" : "#7ec8ff");
      deck.visible = !coast && !space;
      asphalt.visible = coast;
      if (banner) {
        const pulse = 1 + Math.sin(time * 6) * 0.04;
        banner.title.scale.set(4.2 * pulse, 1.15 * pulse, 1);
      }
      composer.render();
    },
    dispose() {
      dropBanner();
      for (const f of floaters) {
        scene.remove(f.sprite);
        f.sprite.material.map?.dispose();
        f.sprite.material.dispose();
      }
      for (const b of bursts) scene.remove(b.mesh);
      composer.dispose();
      renderer.dispose();
    },
  };
}
