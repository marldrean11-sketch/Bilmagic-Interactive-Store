// Vertex-lit path for Auto, Medium and Low. Light vectors in set space, independent of orbit.
import {MeshBasicMaterial} from './vendor/three.module.min.js';
export function daylight(color,options={}){
 const {roughness,metalness,emissive,emissiveIntensity,...settings}=options;
 const m=new MeshBasicMaterial({color:emissive||color,...settings});
 const unlit=emissive||settings.transparent;
 m.customProgramCacheKey=()=>unlit?'daylight-plain':'daylight-lit';
 m.onBeforeCompile=shader=>{
  // The static room target stores display bytes. Match the canvas before blending fog and decals.
  shader.fragmentShader=shader.fragmentShader.replace('#include <colorspace_fragment>','gl_FragColor=sRGBTransferOETF(gl_FragColor);');
  if(unlit)return;
  shader.vertexShader='varying vec3 vLight;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   vec4 wp=vec4(transformed,1.);
   vec3 n=normal;
   #ifdef USE_INSTANCING
    wp=instanceMatrix*wp;
    n=mat3(instanceMatrix)*n;
   #endif
   wp=modelMatrix*wp;
   n=normalize(mat3(modelMatrix)*n);
   vec3 beam=vec3(-1.48,1.95,-1.27)-wp.xyz;
   float lamp=max(0.,dot(normalize(beam),n))*1.8/(.55+dot(beam,beam));
   vLight=vec3(.38,.33,.29)+.105*n.y+vec3(.80,.72,.60)*max(0.,dot(n,normalize(vec3(-3.,5.,3.))))
       +vec3(.18,.29,.34)*max(0.,dot(n,normalize(vec3(2.,3.,-4.))))+vec3(1.,.55,.14)*lamp;
  `);
  shader.fragmentShader='varying vec3 vLight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`outgoingLight*=vLight;\n#include <opaque_fragment>`);
 };
 return m;
}
