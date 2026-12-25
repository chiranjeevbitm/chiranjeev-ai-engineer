// The career tree and the bit of garden it stands in. Built once from a plan;
// after that only a handful of numbers change from frame to frame.
import * as THREE from "three";
import { clamp, damp, lerp, seeded } from "../kit";
import { plan, type Spot, type Swarm } from "./grow";
import { enliven, makeUniforms, type Part } from "./shaders";

const GROWING = 6.5; // seconds from bare ground to full bloom

// ---------- shapes ----------

function leafShape(): THREE.BufferGeometry {
  const rows: [along: number, half: number][] = [[0, 0.02], [0.22, 0.2], [0.5, 0.27], [0.78, 0.17], [1, 0]];
  const position: number[] = [];
  const index: number[] = [];
  rows.forEach(([z, w], i) => {
    for (const side of [-1, 0, 1]) position.push(side * w, Math.abs(side) * w * 0.38 - z * z * 0.2, z);
    if (!i) return;
    const a = (i - 1) * 3;
    for (const o of [0, 1]) index.push(a + o, a + 3 + o, a + 1 + o, a + 1 + o, a + 3 + o, a + 4 + o);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

/** Five round petals with a notch at the tip, a second ring inside them and a golden middle. */
function flowerShape(full: boolean): THREE.BufferGeometry {
  const position: number[] = [];
  const normal: number[] = [];
  const petal: number[] = [];
  const index: number[] = [];
  const S = full ? 6 : 3;
  const Q = full ? 4 : 2;
  for (const ring of full ? [0, 1] : [0])
    for (let k = 0; k < 5; k++) {
      const angle = ((k + ring * 0.5) / 5) * Math.PI * 2;
      const first = petal.length / 4;
      for (let i = 0; i <= S; i++)
        for (let j = 0; j <= Q; j++) {
          const s = i / S;
          const c = (j / Q) * 2 - 1;
          const width = 0.05 + 0.44 * Math.sin(Math.PI * Math.min(0.93, s * 0.86 + 0.02)) ** 0.8;
          const along = s * (1 - 0.13 * s ** 4 * (1 - Math.abs(c)) - 0.16 * s ** 2 * c * c);
          petal.push(along, c * width, angle, ring);
          position.push(Math.cos(angle) * along, 0.2, Math.sin(angle) * along); // rough, for bounds only
          normal.push(0, 1, 0);
          if (i && j) {
            const d = first + i * (Q + 1) + j;
            index.push(d, d - 1, d - Q - 1, d - 1, d - Q - 2, d - Q - 1);
          }
        }
    }
  const middle = (g: THREE.BufferGeometry) => {
    const first = petal.length / 4;
    const p = g.getAttribute("position");
    const n = g.getAttribute("normal");
    for (let i = 0; i < p.count; i++) {
      position.push(p.getX(i), p.getY(i), p.getZ(i));
      normal.push(n.getX(i), n.getY(i), n.getZ(i));
      petal.push(0, 0, 0, 2);
    }
    index.push(...Array.from(g.getIndex()!.array, (v) => v + first));
    g.dispose();
  };
  middle(new THREE.SphereGeometry(full ? 0.1 : 0.16, full ? 9 : 5, full ? 5 : 3).translate(0, 0.07, 0));
  if (full)
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4;
      const lean = 0.35 + (i % 3) * 0.16;
      const place = (g: THREE.BufferGeometry, up: number) => g.translate(0, up, 0).rotateZ(-lean).rotateY(a);
      middle(place(new THREE.CylinderGeometry(0.007, 0.01, 0.34, 3, 1, true), 0.17));
      middle(place(new THREE.SphereGeometry(0.03, 5, 3), 0.35));
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  g.setAttribute("aPetal", new THREE.Float32BufferAttribute(petal, 4));
  g.setIndex(index);
  return g;
}

function petalShape(): THREE.BufferGeometry {
  const position: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= 4; i++)
    for (let j = 0; j <= 2; j++) {
      const s = i / 4;
      const c = j - 1;
      position.push(c * 0.42 * Math.sin(Math.PI * Math.min(0.92, s * 0.85 + 0.04)), 0.16 * c * c * s + 0.14 * s * s, s - 0.5);
      if (i && j) index.push(i * 3 + j, i * 3 + j - 3, i * 3 + j - 1, i * 3 + j - 1, i * 3 + j - 3, i * 3 + j - 4);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

function bladeShape(): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([-0.05, 0, 0, 0.05, 0, 0, -0.035, 0.55, 0.05, 0.035, 0.55, 0.05, 0, 1, 0.2], 3));
  g.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]);
  g.computeVertexNormals();
  return g;
}

/** Bark: long uneven ridges, as a colour and as height. Repeats in both directions. */
function bark(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const W = 256;
  const H = 512;
  const rand = seeded(77);
  const make = (base: string) => {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const g = c.getContext("2d")!;
    g.fillStyle = base;
    g.fillRect(0, 0, W, H);
    return { c, g };
  };
  const a = make("#75594a");
  const b = make("#808080");
  for (let i = 0; i < 420; i++) {
    const dark = rand() < 0.55;
    const x = rand() * W;
    const y = rand() * H;
    const long = 40 + rand() * 170;
    const wide = 1 + rand() * (dark ? 4 : 6);
    const lean = (rand() - 0.5) * 18;
    const alpha = 0.12 + rand() * 0.3;
    for (const [t, light, shade] of [[a.g, "190,152,122", "44,30,23"], [b.g, "255,255,255", "0,0,0"]] as const) {
      t.strokeStyle = `rgba(${dark ? shade : light},${alpha})`;
      t.lineWidth = wide;
      t.lineCap = "round";
      for (const dx of [-W, 0, W])
        for (const dy of [-H, 0, H]) {
          t.beginPath();
          t.moveTo(x + dx, y + dy);
          t.quadraticCurveTo(x + dx + lean, y + dy + long / 2, x + dx, y + dy + long);
          t.stroke();
        }
    }
  }
  const texture = (c: HTMLCanvasElement) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
    return t;
  };
  const map = texture(a.c);
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, bump: texture(b.c) };
}

// ---------- the tree ----------

export interface TreeOptions {
  /** Number of flowers on each branch, from the ground up. */
  flowers: number[];
  colors: string[];
  small: boolean;
  still: boolean;
}

export class TreeWorld {
  readonly group = new THREE.Group();
  readonly spots: Spot[];
  readonly lines: THREE.Vector3[][];
  /** 0 is bare ground, 1 is full bloom. */
  grown: number;

  private uniforms = makeUniforms();
  private junk: { dispose(): void }[] = [];
  private heat: Float32Array;
  private goal: Float32Array;
  private hot: THREE.InstancedBufferAttribute;
  private flies: THREE.PointsMaterial;
  private bark: THREE.MeshStandardMaterial;
  private soil: THREE.MeshLambertMaterial;
  private still: boolean;
  private focus = -2;

  constructor({ flowers, colors, small, still }: TreeOptions) {
    this.still = still;
    this.grown = still ? 1 : 0;
    this.uniforms.uWind.value = still ? 0 : 1;
    const { wood, leaves, buds, spots, lines } = plan(flowers, small ? 0.25 : 1);
    this.spots = spots;
    this.lines = lines;
    const rand = seeded(9);
    const lambert = () => new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });

    // wood
    const g = this.keep(new THREE.BufferGeometry());
    const attr = (name: string, list: number[], n: number) => g.setAttribute(name, new THREE.Float32BufferAttribute(list, n));
    attr("position", wood.position, 3);
    attr("normal", wood.normal, 3);
    attr("uv", wood.uv, 2);
    attr("aCore", wood.core, 3);
    attr("aGrow", wood.grow, 1);
    attr("aBranch", wood.branch, 1);
    g.setIndex(wood.index);
    const { map, bump } = bark();
    this.keep(map);
    this.keep(bump);
    this.bark = new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 5, roughness: 0.94 });
    this.add(new THREE.Mesh(g, this.bark), "wood", true);

    // foliage and blossoms
    this.many(leafShape(), lambert(), leaves, "leaf", true);
    this.many(flowerShape(false), lambert(), buds, "flower", false);

    // the flowers that can be opened
    const list: Swarm = { matrix: [], color: [], grow: [], branch: [], out: [] };
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    const up = new THREE.Vector3(0, 1, 0);
    spots.forEach((s, i) => {
      o.position.copy(s.at);
      o.quaternion.setFromUnitVectors(up, s.out).multiply(new THREE.Quaternion().setFromAxisAngle(up, i * 1.7));
      o.scale.setScalar(s.size);
      o.updateMatrix();
      list.matrix.push(...o.matrix.elements);
      c.set(colors[s.branch]);
      list.color.push(c.r, c.g, c.b);
      list.grow.push(s.grow);
      list.branch.push(s.branch);
      list.out.push(...s.out.toArray());
    });
    const bloom = this.many(flowerShape(true), lambert(), list, "flower", true);
    this.hot = bloom.geometry.getAttribute("aHot") as THREE.InstancedBufferAttribute;
    this.hot.setUsage(THREE.DynamicDrawUsage);
    this.heat = this.hot.array as Float32Array;
    this.goal = new Float32Array(this.heat.length);

    // petals in the air and on the grass
    const pink = (): [number, number, number] => {
      c.set("#ffc2d6").lerp(new THREE.Color("#ffffff"), rand() * 0.7);
      return [c.r, c.g, c.b];
    };
    const air: Swarm = { matrix: [], color: [], grow: [], branch: [], out: [] };
    const seeds: number[] = [];
    const one = new THREE.Matrix4();
    const count = still ? 0 : small ? 40 : 90;
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * 2.7;
      air.matrix.push(...one.elements);
      air.color.push(...pink());
      air.grow.push(0);
      air.branch.push(-1);
      seeds.push(Math.cos(a) * r - 0.5, Math.sin(a) * r, rand(), rand());
    }
    if (count) this.many(petalShape(), lambert(), air, "fall", false).geometry.setAttribute("aSeed", new THREE.InstancedBufferAttribute(new Float32Array(seeds), 4));

    const ground = (r: number) => -0.02 - 0.012 * r * r;
    const lying: Swarm = { matrix: [], color: [], grow: [], branch: [], out: [] };
    for (let i = 0; i < (small ? 90 : 240); i++) {
      const a = rand() * Math.PI * 2;
      const r = 0.6 + Math.sqrt(rand()) * 2.7;
      o.position.set(Math.cos(a) * r, ground(r) + 0.1 + rand() * 0.05, Math.sin(a) * r);
      o.rotation.set((rand() - 0.5) * 0.9, rand() * 6.3, (rand() - 0.5) * 0.9);
      o.scale.setScalar(0.07 + rand() * 0.035);
      o.updateMatrix();
      lying.matrix.push(...o.matrix.elements);
      lying.color.push(...pink());
      lying.grow.push(0.7 + rand() * 0.22);
      lying.branch.push(-1);
    }
    this.many(petalShape(), lambert(), lying, "rest", false);

    // grass on a patch of ground that fades into the page
    const grass: Swarm = { matrix: [], color: [], grow: [], branch: [], out: [] };
    for (let i = 0; i < (small ? 2200 : 6500); i++) {
      const a = rand() * Math.PI * 2;
      const r = 0.42 + Math.sqrt(rand()) * 3.5;
      const edge = clamp((4 - r) / 1.8, 0.05, 1);
      o.position.set(Math.cos(a) * r, ground(r) - 0.02, Math.sin(a) * r);
      o.rotation.set((rand() - 0.5) * 0.5, rand() * 6.3, (rand() - 0.5) * 0.5);
      const tall = (0.13 + rand() * 0.17) * lerp(0.35, 1, edge);
      o.scale.set(0.24 * (0.7 + rand() * 0.5), tall, tall);
      o.updateMatrix();
      grass.matrix.push(...o.matrix.elements);
      c.set("#4a7d38").lerp(new THREE.Color("#94b557"), rand() * 0.8);
      grass.color.push(c.r, c.g, c.b);
      grass.grow.push(r * 0.045);
      grass.branch.push(-1);
    }
    this.many(bladeShape(), lambert(), grass, "grass", false);

    const disc = this.keep(new THREE.RingGeometry(0, 4.3, 72, 14).rotateX(-Math.PI / 2));
    const p = disc.getAttribute("position");
    const rgba: number[] = [];
    for (let i = 0; i < p.count; i++) {
      const r = Math.hypot(p.getX(i), p.getZ(i));
      p.setY(i, ground(r));
      rgba.push(1, 1, 1, 1 - THREE.MathUtils.smoothstep(r, 2.3, 4.25));
    }
    disc.setAttribute("color", new THREE.Float32BufferAttribute(rgba, 4));
    disc.computeVertexNormals();
    this.soil = this.keep(new THREE.MeshLambertMaterial({ color: "#5d8a3c", vertexColors: true, transparent: true, depthWrite: false }));
    const earth = new THREE.Mesh(disc, this.soil);
    earth.receiveShadow = true;
    earth.renderOrder = -1;
    this.group.add(earth);

    // fireflies, for the dark themes
    const glow = document.createElement("canvas");
    glow.width = glow.height = 32;
    const x = glow.getContext("2d")!;
    const fade = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    fade.addColorStop(0, "rgba(255,255,255,1)");
    fade.addColorStop(0.25, "rgba(255,255,255,0.6)");
    fade.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = fade;
    x.fillRect(0, 0, 32, 32);
    const dots = this.keep(new THREE.BufferGeometry());
    dots.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(
        Array.from({ length: 54 }, () => {
          const a = rand() * Math.PI * 2;
          const r = 1.2 + rand() * 2.8;
          return [Math.cos(a) * r, 0.3 + rand() * 4.6, Math.sin(a) * r];
        }).flat(),
        3,
      ),
    );
    this.flies = this.keep(
      new THREE.PointsMaterial({ map: this.keep(new THREE.CanvasTexture(glow)), color: "#ffe7a3", size: 0.12, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
    );
    const points = new THREE.Points(dots, this.flies);
    points.name = "flies";
    points.frustumCulled = false;
    this.group.add(points);
  }

  private keep<T extends { dispose(): void }>(thing: T): T {
    this.junk.push(thing);
    return thing;
  }

  private add<T extends THREE.Mesh>(mesh: T, part: Part, casts: boolean): T {
    enliven(this.keep(mesh.material as THREE.Material), part, this.uniforms);
    mesh.frustumCulled = false; // the shaders move things, so bounds would be wrong
    mesh.receiveShadow = part !== "fall";
    if (casts) {
      mesh.castShadow = true;
      mesh.customDepthMaterial = enliven(this.keep(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide })), part, this.uniforms);
    }
    this.group.add(mesh);
    return mesh;
  }

  private many(shape: THREE.BufferGeometry, material: THREE.Material, s: Swarm, part: Part, casts: boolean) {
    const n = s.grow.length;
    this.keep(shape);
    const each = (name: string, list: number[] | Float32Array, k: number) =>
      shape.setAttribute(name, new THREE.InstancedBufferAttribute(list instanceof Float32Array ? list : new Float32Array(list), k));
    each("aGrow", s.grow, 1);
    each("aBranch", s.branch, 1);
    if (part === "leaf") each("aOut", s.out, 3);
    if (part === "flower") each("aHot", new Float32Array(n), 1);
    const mesh = new THREE.InstancedMesh(shape, material, n);
    mesh.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(s.matrix), 16);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(s.color), 3);
    this.keep(mesh);
    return this.add(mesh, part, casts);
  }

  /** Night or day, without building anything again. */
  setNight(night: boolean) {
    this.uniforms.uNight.value = night ? 1 : 0;
    this.flies.opacity = night ? 0.9 : 0;
    this.bark.color.set(night ? "#d9cfc0" : "#ffffff");
    this.soil.color.set(night ? "#4c6b3c" : "#5f8740");
  }

  /** Brings one branch forward (-1 for the whole tree) and warms its flowers. */
  setFocus(branch: number, hot: number) {
    this.focus = branch;
    this.spots.forEach((s, i) => {
      this.goal[i] = i === hot ? 1 : s.branch === branch ? 0.28 : 0;
    });
  }

  regrow() {
    if (!this.still) this.grown = 0;
  }

  update(time: number, dt: number) {
    const u = this.uniforms;
    if (!this.still) u.uTime.value = time;
    this.grown = Math.min(1, this.grown + dt / GROWING);
    // Quick out of the ground, unhurried at the end.
    u.uGrow.value = 1.02 * (1 - (1 - this.grown) ** 1.55);
    const on = this.focus >= 0;
    if (on) u.uBranch.value = this.focus;
    u.uDim.value = damp(u.uDim.value, on ? 1 : 0, 4, dt);
    let moved = false;
    for (let i = 0; i < this.heat.length; i++) {
      if (Math.abs(this.heat[i] - this.goal[i]) < 0.002) continue;
      this.heat[i] = damp(this.heat[i], this.goal[i], 9, dt);
      moved = true;
    }
    if (moved) this.hot.needsUpdate = true;
    if (!this.still) {
      const flies = this.group.getObjectByName("flies")!;
      flies.rotation.y = time * 0.03;
      flies.position.y = Math.sin(time * 0.4) * 0.15;
    }
  }

  get growth() {
    return this.uniforms.uGrow.value;
  }

  dispose() {
    this.junk.forEach((j) => j.dispose());
  }
}
