const host = document.querySelector('.key-heart-art');
const canvas = host?.querySelector('.heart-canvas');
const status = host?.querySelector('.heart-load');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let visible = false, initialize;

function whenQuiet(callback){return window.foriMotion ? window.foriMotion.whenIdle(callback) : (setTimeout(callback,180),()=>{});}
if(canvas){
  let cancelPending;
  const initializeWhenQuiet=()=>{
    cancelPending?.();
    if(!visible||initialize)return;
    cancelPending=whenQuiet(()=>{if(!visible||initialize)return;initialize=buildScene().catch(()=>{host.classList.add('is-unavailable');status.hidden=false;status.textContent=document.documentElement.lang==='en'?'3D is unavailable in this browser':'3D-сцена недоступна в этом браузере';});});
  };
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;initializeWhenQuiet();},{rootMargin:'180px'}).observe(host);
}

async function buildScene() {
  const [T, response] = await Promise.all([
    import('./work/apartment/vendor/three.module.js'),
    fetch(new URL(typeof DecompressionStream==='function'?'./assets/heart.mesh.gz':'./assets/heart.mesh',import.meta.url)),
  ]);
  if (!response.ok) throw new Error('Heart geometry unavailable');
  let data=await response.arrayBuffer();
  if(new Uint8Array(data)[0]===0x1f&&new Uint8Array(data)[1]===0x8b)data=await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  await new Promise(resolve=>whenQuiet(resolve));
  const header = new DataView(data);
  if (header.getUint32(0, true) !== 0x54485246) throw new Error('Invalid heart geometry');
  const vertexCount = header.getUint32(4,true), indexCount = header.getUint32(8,true), indexBytes = header.getUint32(12,true);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(data,16,vertexCount*3),3));
  geometry.setAttribute('normal',new T.BufferAttribute(new Int16Array(data,16+vertexCount*12,vertexCount*3),3,true));
  const offset = 16 + vertexCount * 18;
  geometry.setIndex(new T.BufferAttribute(indexBytes === 2 ? new Uint16Array(data,offset,indexCount) : new Uint32Array(data.slice(offset),0,indexCount),1));
  geometry.computeBoundingSphere();

  const renderer = new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setClearColor(0x000000,0);
  renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<760?1.5:1.75));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.28;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(33,1,.1,40);
  const target = new T.Vector3(.05,.1,.85);

  // Real studio reflections, baked once into an environment map.
  const studio = new T.Scene();
  studio.add(new T.Mesh(new T.BoxGeometry(18,14,18),new T.MeshBasicMaterial({color:0x4a5b50,side:T.BackSide})));
  function softbox(w,h,x,y,z,power,color) {
    const light = new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(power),side:T.DoubleSide}));
    light.position.set(x,y,z);light.lookAt(0,0,0);studio.add(light);
  }
  softbox(3,9,-5,2,4,4,0xe5ffec);
  softbox(2,7,5,1,1,3,0xffffff);
  softbox(7,2,0,6,-3,3,0xc0e6cf);
  softbox(1.5,6,-2,1,-6,2,0x6ab78b);
  const pmrem = new T.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(studio,.035);
  scene.environment = environment.texture;
  pmrem.dispose();
  studio.traverse(object => {object.geometry?.dispose();object.material?.dispose();});

  const keyLight = new T.DirectionalLight(0xeefff2,4.5);
  keyLight.position.set(-3,6,6);keyLight.castShadow=true;
  const shadowSize = innerWidth < 760 ? 512 : 1024;
  keyLight.shadow.mapSize.set(shadowSize,shadowSize);
  Object.assign(keyLight.shadow.camera,{left:-5,right:5,top:5,bottom:-4,near:.5,far:20});
  keyLight.shadow.normalBias=.035;keyLight.shadow.bias=-.0002;
  scene.add(keyLight);
  const edgeLight = new T.DirectionalLight(0x90d6ab,3.8);edgeLight.position.set(4,2,-4);scene.add(edgeLight);
  scene.add(new T.HemisphereLight(0xd9eee1,0x12251a,1.2));
  const socketLight = new T.PointLight(0x8affbd,0,3,2);socketLight.position.set(.35,.25,1.1);scene.add(socketLight);

  const assembly = new T.Group();scene.add(assembly);assembly.add(socketLight);
  const heartMaterial = new T.MeshPhysicalMaterial({color:0x216342,metalness:.48,roughness:.25,clearcoat:1,clearcoatRoughness:.13,envMapIntensity:1.5,emissive:0x0d4022,emissiveIntensity:0});
  const heart = new T.Mesh(geometry,heartMaterial);
  heart.position.set(.78,.15,0);heart.scale.setScalar(1.08);heart.castShadow=true;heart.receiveShadow=false;assembly.add(heart);
  const metal = new T.MeshStandardMaterial({color:0xc2cec4,metalness:1,roughness:.19,envMapIntensity:1.7});
  const darkMetal = new T.MeshStandardMaterial({color:0x335342,metalness:.9,roughness:.26});
  const key = new T.Group();
  key.position.set(.78-.24*1.35*1.08,.15+.10*1.35*1.08,1.2);
  assembly.add(key);
  function part(geometry,material,x,y,z,rotationX=0) {
    const mesh=new T.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.rotation.x=rotationX;mesh.castShadow=true;mesh.receiveShadow=true;key.add(mesh);return mesh;
  }
  part(new T.CylinderGeometry(.065,.065,1.8,40),metal,0,0,1.15,Math.PI/2);
  part(new T.SphereGeometry(.065,24,16),metal,0,0,.25);
  part(new T.CylinderGeometry(.09,.09,.3,40),metal,0,0,2.01,Math.PI/2);
  part(new T.TorusGeometry(.36,.07,20,80),metal,0,0,2.4,Math.PI/2);
  part(new T.TorusGeometry(.36,.014,8,80),darkMetal,0,.061,2.4,Math.PI/2);
  // The key's cut teeth have real bevels, rather than flat rectangular artwork.
  function bit(z,height) {
    const shape=new T.Shape();shape.moveTo(-.055,0);shape.lineTo(.055,0);shape.lineTo(.055,-height);shape.lineTo(-.055,-height);shape.closePath();
    const geo=new T.ExtrudeGeometry(shape,{depth:.115,bevelEnabled:true,bevelThickness:.018,bevelSize:.014,bevelSegments:3,steps:1});
    part(geo,metal,0,-.015,z);
  }
  bit(.40,.16);bit(.65,.12);bit(.89,.17);
  const groove=part(new T.BoxGeometry(.012,.012,1.22),darkMetal,.06,.025,1.28);groove.rotation.z=.2;
  const floor = new T.Mesh(new T.PlaneGeometry(30,30),new T.ShadowMaterial({opacity:.13}));
  floor.rotation.x=-Math.PI/2;floor.position.y=-1.52;floor.receiveShadow=true;scene.add(floor);

  let width=0,height=0,scrolling=Boolean(window.foriMotion?.scrolling),frame=0,lastPaint=0,lastTick=0,elapsed=0,ready=false,onScreen=false,overlay=Boolean(document.querySelector('dialog[open]')),lost=false;
  let pointerDown=false,dragStart=0,dragAngle=0;
  const angles={x:0,y:0,targetX:0,targetY:0};
  const smooth=(value)=>{const t=Math.max(0,Math.min(1,value));return t*t*(3-2*t);};
  function resize() {
    const nextWidth=host.clientWidth,nextHeight=canvas.clientHeight;
    if(nextWidth===width&&nextHeight===height)return;
    width=nextWidth;height=nextHeight;
    renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();
    if(ready)paint();
  }
  function paint() {
    const seconds=elapsed/1000;
    const phase=motion.matches ? .28 : (seconds%9.2)/9.2;
    const insertion=smooth((phase-.10)/.22)*(1-smooth((phase-.74)/.17));
    const turn=smooth((phase-.36)/.12)*(1-smooth((phase-.62)/.10));
    const pulse=motion.matches ? 0 : Math.exp(-(((phase-.52)/.035)**2))+.65*Math.exp(-(((phase-.62)/.025)**2));
    key.position.z=1.2-insertion*1.65;
    key.rotation.z=-.6+turn*Math.PI*.5;
    key.rotation.y=motion.matches ? 0 : (1-insertion)*Math.sin(seconds*.8)*.04;
    heart.scale.setScalar(1.08+pulse*.018);
    heartMaterial.emissiveIntensity=pulse*.18;socketLight.intensity=pulse*1.8;
    const orbit=motion.matches?0:Math.sin(seconds*.32)*.12;
    const azimuth=.58+orbit;
    const radius=8.5;
    camera.position.set(target.x+Math.sin(azimuth)*radius,2.0,target.z+Math.cos(azimuth)*radius);
    camera.lookAt(target);
    angles.x+=(angles.targetX-angles.x)*.12;angles.y+=(angles.targetY-angles.y)*.12;
    assembly.rotation.set(angles.x,angles.y,0);
    renderer.render(scene,camera);
    const label=phase<.32?'approach':phase<.62?'turn':'release';
    if(canvas.dataset.phase!==label)canvas.dataset.phase=label;
  }
  function tick(now) {
    frame=0;
    if (!running()) return;
    if(now-lastPaint<(pointerDown?16:32)){schedule();return;}
    elapsed+=lastTick ? Math.min(60,now-lastTick):0;lastTick=now;lastPaint=now;
    paint();schedule();
  }
  function running(){return ready&&onScreen&&!document.hidden&&!overlay&&!lost&&!scrolling&&!motion.matches;}
  function schedule(){if(!frame&&running())frame=requestAnimationFrame(tick);}
  function update(){canvas.dataset.running=String(running());cancelAnimationFrame(frame);frame=0;lastTick=0;if(ready&&!lost){if(motion.matches)paint();else schedule();}}
  new ResizeObserver(resize).observe(host);
  new IntersectionObserver(([entry])=>{onScreen=entry.isIntersecting;update();}).observe(host);
  document.addEventListener('visibilitychange',update);
  document.addEventListener('fori:scroll',event=>{scrolling=event.detail;update();});
  document.addEventListener('fori:overlay',event=>{overlay=event.detail;update();});
  motion.addEventListener('change',update);
  canvas.addEventListener('pointerdown',event=>{pointerDown=true;dragStart=event.clientX;dragAngle=angles.targetY;canvas.setPointerCapture(event.pointerId);});
  canvas.addEventListener('pointermove',event=>{
    const bounds=canvas.getBoundingClientRect();
    if(pointerDown)angles.targetY=dragAngle+(event.clientX-dragStart)/width*2.7;
    else if(event.pointerType!=='touch'){angles.targetY=(event.clientX-bounds.left)/width*.45-.225;angles.targetX=((event.clientY-bounds.top)/height-.5)*.16;}
    if(motion.matches)paint();
  },{passive:true});
  function release(){pointerDown=false;}
  canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);
  canvas.addEventListener('pointerleave',()=>{if(!pointerDown){angles.targetY=0;angles.targetX=0;}});
  canvas.addEventListener('keydown',event=>{
    if(['ArrowLeft','ArrowRight','Home'].includes(event.key)){
      event.preventDefault();angles.targetY=event.key==='Home'?0:angles.targetY+(event.key==='ArrowLeft'?-.3:.3);if(motion.matches)paint();
    }
  });
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();lost=true;update();});
  canvas.addEventListener('webglcontextrestored',()=>{lost=false;update();});
  resize();
  if(renderer.compileAsync)await renderer.compileAsync(scene,camera);
  ready=true;status.hidden=true;host.classList.add('is-3d-ready');
  canvas.dataset.engine='three-webgl';canvas.dataset.vertices=String(vertexCount);canvas.dataset.running=String(running());
  update();paint();
}
