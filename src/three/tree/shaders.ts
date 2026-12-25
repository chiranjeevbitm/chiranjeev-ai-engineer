// Life for the tree, on the graphics card: growing, opening, wind and falling
// petals all happen in the vertex shaders, so thousands of leaves cost the
// processor nothing.
import * as THREE from "three";

export const makeUniforms = () => ({
  uTime: { value: 0 },
  uGrow: { value: 0 },
  uWind: { value: 1 },
  uBranch: { value: -2 }, // the branch in focus
  uDim: { value: 0 }, // how far the others step back
  uNight: { value: 0 },
});
export type Uniforms = ReturnType<typeof makeUniforms>;

export type Part = "wood" | "leaf" | "flower" | "grass" | "fall" | "rest";

const COMMON = /* glsl */ `
uniform float uTime; uniform float uGrow; uniform float uWind; uniform float uBranch; uniform float uDim;
attribute float aGrow; attribute float aBranch;
varying float vDim; varying vec3 vAt;
// Everything at one place moves as one, so leaves never leave their twig.
vec3 sway(vec3 p) {
  float far = clamp(length(p.xz) * 0.3 + max(p.y - 1.0, 0.0) * 0.1, 0.0, 1.4);
  float w = far * far * uWind;
  float gust = 0.6 + 0.4 * sin(uTime * 0.31 + p.x * 0.25);
  float a = sin(uTime * 0.95 + p.x * 0.7 + p.z * 0.45) * gust;
  float b = sin(uTime * 1.7 + p.z * 1.3 + p.y * 0.9);
  return vec3(a * 0.05 + b * 0.012, b * 0.014 - abs(a) * 0.01, a * 0.022 + b * 0.016) * w;
}
float dimmed() { return uDim * step(0.5, abs(aBranch - uBranch)); }
`;

const PROJECT = /* glsl */ `
vec4 mvPosition = instanceMatrix * vec4(transformed, 1.0);
mvPosition.xyz += sway(instanceMatrix[3].xyz);
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;
`;

const FLOWER = /* glsl */ `
attribute vec4 aPetal; // along, across, angle, ring (2 = the middle)
attribute float aHot;
varying float vAlong; varying float vMiddle; varying float vHot;
void bloom(out vec3 p, out vec3 n) {
  float open = smoothstep(aGrow, aGrow + 0.1, uGrow);
  float size = open * (1.0 + 0.34 * aHot);
  if (aPetal.w > 1.5) { p = position * size; n = normal; return; }
  float inner = aPetal.w;
  float breathe = 0.03 * sin(uTime * 1.1 + instanceMatrix[3].x * 5.0);
  // A closed bud first, then the petals fold down and out.
  float fold = mix(1.5, mix(0.42, 0.98, inner) - 0.2 * aHot + breathe, open);
  float bend = fold - aPetal.x * mix(0.1, 0.55, open);
  float len = aPetal.x * mix(1.0, 0.7, inner);
  vec3 l = vec3(cos(bend) * len, sin(bend) * len + aPetal.y * aPetal.y * 1.1 * aPetal.x, aPetal.y * mix(0.45, 1.0, open) * mix(1.0, 0.72, inner));
  vec3 m = normalize(vec3(-sin(bend), cos(bend), -aPetal.y * 2.0));
  float c = cos(aPetal.z), s = sin(aPetal.z);
  mat3 turn = mat3(c, 0.0, s, 0.0, 1.0, 0.0, -s, 0.0, c);
  p = turn * l * size; n = turn * m;
}
`;

const DECLARE: Partial<Record<Part, string>> = {
  wood: "attribute vec3 aCore;",
  leaf: "attribute vec3 aOut; varying float vAlong; varying float vAcross;",
  flower: FLOWER,
  grass: "varying float vAlong;",
  fall: "attribute vec4 aSeed;",
};

const NORMAL: Partial<Record<Part, string>> = {
  flower: "vec3 bp; vec3 objectNormal; bloom(bp, objectNormal);",
  grass: "vec3 objectNormal = vec3(0.0, 1.0, 0.0);",
};

const SHAPE: Record<Part, string> = {
  wood: /* glsl */ `
    float here = smoothstep(aGrow, aGrow + 0.05, uGrow);
    float girth = here * mix(0.45, 1.0, smoothstep(aGrow, aGrow + 0.55, uGrow));
    vec3 transformed = mix(aCore, position, girth) + sway(aCore);
    vAt = aCore; vDim = dimmed();`,
  leaf: /* glsl */ `
    vec3 transformed = position * smoothstep(aGrow, aGrow + 0.08, uGrow);
    transformed.y += sin(uTime * 2.3 + instanceMatrix[3].x * 9.0 + instanceMatrix[3].y * 7.0) * 0.13 * position.z * position.z * uWind;
    vAlong = position.z; vAcross = position.x; vAt = instanceMatrix[3].xyz; vDim = dimmed();`,
  flower: "vec3 transformed = bp; vAlong = aPetal.x; vMiddle = step(1.5, aPetal.w); vHot = aHot; vAt = instanceMatrix[3].xyz; vDim = dimmed() * 0.8;",
  grass: /* glsl */ `
    vec3 transformed = position * smoothstep(aGrow, aGrow + 0.12, uGrow);
    transformed.x += sin(uTime * 1.4 + instanceMatrix[3].x * 1.7 + instanceMatrix[3].z) * 0.22 * position.y * position.y * uWind;
    vAlong = position.y; vAt = instanceMatrix[3].xyz; vDim = uDim * 0.6;`,
  fall: /* glsl */ `
    float life = fract(uTime * (0.045 + 0.03 * aSeed.w) + aSeed.z);
    float a = uTime * (0.8 + aSeed.w) + aSeed.z * 40.0;
    vec3 t0 = position * 0.075 * smoothstep(0.0, 0.08, life) * (1.0 - smoothstep(0.93, 1.0, life)) * smoothstep(0.85, 1.0, uGrow);
    float c = cos(a), s = sin(a);
    t0.yz = mat2(c, s, -s, c) * t0.yz;
    c = cos(a * 0.7); s = sin(a * 0.7);
    t0.xz = mat2(c, s, -s, c) * t0.xz;
    vec3 where = vec3(aSeed.x + sin(a * 0.55) * 0.35 + life * 1.1, mix(4.6, 0.04, life), aSeed.y + cos(a * 0.4) * 0.3);
    vec3 transformed = t0 + where; vAt = where; vDim = uDim * 0.6;`,
  rest: "vec3 transformed = position * smoothstep(aGrow, aGrow + 0.06, uGrow); vAt = instanceMatrix[3].xyz; vDim = uDim * 0.6;",
};

const TINT: Partial<Record<Part, string>> = {
  leaf: /* glsl */ `
    diffuseColor.rgb *= 0.82 + 0.38 * vAlong;
    diffuseColor.rgb += diffuseColor.rgb * 0.45 * (1.0 - smoothstep(0.0, 0.05, abs(vAcross)));`,
  flower: /* glsl */ `
    vec3 petal = diffuseColor.rgb * mix(vec3(0.86, 0.55, 0.62), vec3(1.0), smoothstep(0.02, 0.62, vAlong));
    diffuseColor.rgb = mix(petal, vec3(1.0, 0.72, 0.2), vMiddle);`,
  grass: "diffuseColor.rgb *= 0.5 + 0.7 * vAlong;",
};

/** Teaches a standard three.js material how its part of the tree moves. */
export function enliven<M extends THREE.Material>(material: M, part: Part, uniforms: Uniforms): M {
  const depth = material instanceof THREE.MeshDepthMaterial;
  const instanced = part !== "wood";
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    const shape = `${depth && part === "flower" ? NORMAL.flower! : ""}${SHAPE[part]}`;
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${COMMON}${DECLARE[part] ?? ""}`).replace("#include <begin_vertex>", shape);
    if (!depth && NORMAL[part]) s.vertexShader = s.vertexShader.replace("#include <beginnormal_vertex>", NORMAL[part]);
    if (instanced && part !== "fall") s.vertexShader = s.vertexShader.replace("#include <project_vertex>", PROJECT);
    if (part === "leaf" && !depth)
      // Leaves are lit mostly like the round crown they belong to, which reads as soft foliage.
      s.vertexShader = s.vertexShader.replace("#include <defaultnormal_vertex>", "#include <defaultnormal_vertex>\ntransformedNormal = normalize(mix(normalize(transformedNormal), normalMatrix * aOut, 0.72));");
    if (depth) return;
    const extra = part === "leaf" ? "varying float vAlong; varying float vAcross;" : part === "flower" ? "varying float vAlong; varying float vMiddle; varying float vHot;" : part === "grass" ? "varying float vAlong;" : "";
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying float vDim; varying vec3 vAt; uniform float uNight;\n${extra}`)
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>\n${TINT[part] ?? ""}
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15))) * vec3(0.95, 1.0, 1.0) + 0.05, vDim * 0.7);`,
      );
    // Thin things are lit alike from both sides.
    if (part !== "wood") s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", "#include <normal_fragment_begin>\nnormal = normalize(vNormal);");
    // Light that shines through thin leaves and petals.
    const through = { leaf: "0.10 * (1.0 - 0.6 * uNight)", flower: "mix(0.30, 0.38, uNight) + 0.35 * vHot", fall: "0.25", rest: "0.12", grass: "0.05", wood: "" }[part];
    if (through) s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * (${through});`);
  };
  material.customProgramCacheKey = () => `tree-${part}-${depth}`;
  return material;
}
