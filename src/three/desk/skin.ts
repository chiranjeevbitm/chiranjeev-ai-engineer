// Skin that looks soft instead of painted. Light entering skin spreads out and
// leaves again nearby, red the farthest, so shadows on a face have a warm, gentle
// edge. This widens the falloff per colour, which costs next to nothing. The
// face is one texture, so shine follows what is painted: none on brows and beard,
// and a calmer reflection of the sky on the eyes, the only smooth part.
import * as THREE from "three";

export function softenSkin(material: THREE.MeshStandardMaterial) {
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <lights_physical_fragment>",
        `#include <lights_physical_fragment>
        bool eye = roughnessFactor < 0.3;
        if ( ! eye ) material.specularColor *= smoothstep( 0.02, 0.22, dot( diffuseColor.rgb, vec3( 0.3, 0.6, 0.1 ) ) );`,
      )
      .replace(
        "#include <lights_fragment_maps>",
        `#include <lights_fragment_maps>
        if ( eye ) radiance *= 0.35;`,
      )
      .replace(
        "#include <lights_physical_pars_fragment>",
        THREE.ShaderChunk.lights_physical_pars_fragment.replace(
          "reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );",
          `vec3 spread = vec3( 0.26, 0.15, 0.11 );
        vec3 soft = saturate( ( dot( geometryNormal, directLight.direction ) + spread ) / ( 1.0 + spread ) );
        reflectedLight.directDiffuse += soft * directLight.color * BRDF_Lambert( material.diffuseColor );`,
        ),
      );
  };
  material.customProgramCacheKey = () => "skin";
}

/** Hair: every strand takes the light of the head shape under it, whichever side of the strand is seen. */
export function combHair(material: THREE.MeshStandardMaterial) {
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <normal_fragment_begin>",
      THREE.ShaderChunk.normal_fragment_begin.replace("gl_FrontFacing ? 1.0 : - 1.0", "1.0"),
    );
  };
  material.customProgramCacheKey = () => "hair";
}
