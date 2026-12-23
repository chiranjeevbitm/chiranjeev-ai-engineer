import { useEffect, useLayoutEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";
import STUDIO from "../../assets/models/studio.webp?url";

// A real photo studio. Its light spans far more than a picture can hold, so the
// file stores log2(1 + 64 x light) / RANGE and the graphics card undoes that.
const RANGE = Math.log2(1 + 3730 * 64);

function unpack(gl: THREE.WebGLRenderer, map: THREE.Texture) {
  const light = new THREE.WebGLRenderTarget(map.image.width, map.image.height, { type: THREE.HalfFloatType, depthBuffer: false });
  light.texture.mapping = THREE.EquirectangularReflectionMapping;
  const material = new THREE.ShaderMaterial({
    uniforms: { map: { value: map } },
    vertexShader: "varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: `uniform sampler2D map; varying vec2 at; void main() { gl_FragColor = vec4((exp2(texture2D(map, at).rgb * ${RANGE.toFixed(5)}) - 1.0) / 64.0, 1.0); }`,
    toneMapped: false,
    depthTest: false,
    depthWrite: false,
  });
  const quad = new FullScreenQuad(material);
  const before = gl.getRenderTarget();
  gl.setRenderTarget(light);
  quad.render(gl);
  gl.setRenderTarget(before);
  quad.dispose();
  material.dispose();
  return light;
}

/** Image-based light for the whole scene. `onLit` is called once it is in place. */
export function Studio({ intensity, onLit }: { intensity: number; onLit: () => void }) {
  const get = useThree((s) => s.get);
  useEffect(() => {
    const { gl } = get();
    let target: THREE.WebGLRenderTarget | null = null;
    let gone = false;
    const use = (make: (pmrem: THREE.PMREMGenerator) => THREE.WebGLRenderTarget) => {
      const pmrem = new THREE.PMREMGenerator(gl);
      target = make(pmrem);
      pmrem.dispose();
      get().scene.environment = target.texture;
      onLit();
    };
    const map = new THREE.TextureLoader().load(
      STUDIO,
      () => {
        if (gone) return;
        const light = unpack(gl, map);
        use((pmrem) => pmrem.fromEquirectangular(light.texture));
        light.dispose();
        map.dispose();
      },
      undefined,
      () => {
        if (gone) return;
        // Without the picture, a generated room gives a similar light.
        const room = new RoomEnvironment();
        use((pmrem) => pmrem.fromScene(room, 0.04));
        room.dispose();
      },
    );
    map.generateMipmaps = false;
    map.minFilter = map.magFilter = THREE.NearestFilter;
    return () => {
      gone = true;
      get().scene.environment = null;
      target?.dispose();
      map.dispose();
    };
  }, [get, onLit]);
  useLayoutEffect(() => {
    get().scene.environmentIntensity = intensity;
  }, [get, intensity]);
  return null;
}
