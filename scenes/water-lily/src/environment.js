import * as THREE from 'three';
import { randomGenerator, vec } from '../../riverscape/src/math.js';
import { waterLitShader } from '../../riverscape/src/water.js';
import { floorHeight } from './layout.js';

export function createLilyEnvironment(scene, settings) {
  scene.background = new THREE.Color('#718c89');
  scene.fog = new THREE.FogExp2('#829a91', .0085);
  scene.add(new THREE.HemisphereLight(0xe3eddc, 0x282a1a, .70));
  const key = new THREE.DirectionalLight(0xfff6dd, 3.7);
  key.position.set(-8, 15, 2.5); key.target.position.set(-2, 2, -3);
  key.castShadow = true;
  key.shadow.mapSize.set(settings.shadowSize, settings.shadowSize);
  Object.assign(key.shadow.camera, { left: -15, right: 15, top: 13, bottom: -11, near: 1, far: 34 });
  key.shadow.bias = -.00012; key.shadow.normalBias = .015;
  key.shadow.radius = 3 * settings.shadowSize / 4096;
  scene.add(key, key.target);
  const fill = new THREE.DirectionalLight(0xd6e8e1, .34);
  fill.position.set(0, 6, 13); scene.add(fill);
  const back = new THREE.DirectionalLight(0xe4f1b7, 1.5);
  back.position.set(1, 11, -7); scene.add(back);

  const backing = new THREE.Mesh(new THREE.PlaneGeometry(160, 120), new THREE.ShaderMaterial({
    uniforms: { upper: { value: new THREE.Color('#91aba6') }, lower: { value: new THREE.Color('#142e29') } },
    vertexShader: `varying vec3 world;void main(){world=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
    fragmentShader: `uniform vec3 upper,lower;varying vec3 world;
      void main(){float height=smoothstep(.5,11.5,world.y);
      vec3 color=mix(lower,upper,height);color*=.91+.09*exp(-pow(world.x*.10,2.));
      gl_FragColor=vec4(color,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  }));
  backing.name = 'Softly lit rear glass'; backing.position.set(0, 6, -14); scene.add(backing);

  // Dark aquasoil is modelled as fine rounded granules, with a rough underlying bed.
  // Instancing keeps thousands of individual silhouettes in one draw call.
  const groundGeometry = new THREE.PlaneGeometry(56, 120, 180, 240);
  groundGeometry.rotateX(-Math.PI / 2);
  const positions = groundGeometry.attributes.position;
  for (let i = 0; i < positions.count; i++) positions.setY(i, floorHeight(positions.getX(i), positions.getZ(i)));
  groundGeometry.computeVertexNormals();
  const soilMaterial = new THREE.MeshStandardMaterial({ color: '#090a07', roughness: .99 });
  soilMaterial.onBeforeCompile = shader => {
    waterLitShader(shader);
    shader.fragmentShader = `
      float soilHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float soilNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(soilHash(i),soilHash(i+vec2(1,0)),f.x),
          mix(soilHash(i+vec2(0,1)),soilHash(i+vec2(1,1)),f.x),f.y);}
    ` + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', `
      #include <color_fragment>
      diffuseColor.rgb*=.72+.26*soilNoise(vWaterPosition.xz*35.)+.12*soilNoise(vWaterPosition.xz*110.);
    `);
    shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_maps>', `
      #include <normal_fragment_maps>
      float soilRelief=soilNoise(vWaterPosition.xz*35.)*.0018+soilNoise(vWaterPosition.xz*110.)*.0005;
      vec3 soilDP1=dFdx(-vViewPosition),soilDP2=dFdy(-vViewPosition);
      vec3 soilR1=cross(soilDP2,normal),soilR2=cross(normal,soilDP1);
      float soilDet=dot(soilDP1,soilR1);
      normal=normalize(abs(soilDet)*normal-sign(soilDet)*(dFdx(soilRelief)*soilR1+dFdy(soilRelief)*soilR2));
    `);
  };
  soilMaterial.customProgramCacheKey = () => 'water-lily-aquasoil-v2';
  const bed = new THREE.Mesh(groundGeometry, soilMaterial);
  bed.name = 'Dark aquasoil bed'; bed.receiveShadow = true; scene.add(bed);

  const count = 7800, random = randomGenerator(414798);
  const grains = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), soilMaterial, count);
  grains.name = 'Individual aquasoil grains'; grains.receiveShadow = true;
  const matrix = new THREE.Matrix4(), orientation = new THREE.Quaternion();
  for (let i = 0; i < count; i++) {
    const x = -16 + random() * 32, z = -14 + random() * 21, radius = .028 + random() * .040;
    matrix.compose(vec(x, floorHeight(x, z) + radius * .23, z), orientation,
      vec(radius, radius * (.62 + random() * .4), radius * (.7 + random() * .5)));
    grains.setMatrixAt(i, matrix);
    grains.setColorAt(i, new THREE.Color().setHSL(.12, .10 + random() * .12, .50 + random() * .35));
  }
  scene.add(grains);
  return { key };
}
