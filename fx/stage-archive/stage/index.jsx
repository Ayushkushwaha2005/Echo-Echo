/* The 3D stage: one fixed, click-through WebGL canvas behind the whole site.

   It draws two things:
     - a slow field of drifting light motes, everywhere (cheap, 30 fps)
     - the hero set (kulhad, iced coffee, softy, a campus orbit), only while
       the welcome page has a hero slot on screen, positioned over that slot

   The app redraws its DOM constantly, so the stage never holds a DOM node: each
   frame it asks for `.ee-hero-art` and follows whatever rectangle it finds.
   boot.js owns the shared state object (window.__echoFx). */
import { createRoot } from 'react-dom/client';
import { Canvas } from '@react-three/fiber';
import { Scene } from './Scene.jsx';

export function mount(host, fx) {
  const root = createRoot(host);
  root.render(
    <Canvas
      dpr={[1, 1.6]}
      frameloop="demand"
      shadows="soft"
      camera={{ fov: 19, position: [0, 5.2, 19.5], near: 0.5, far: 90 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      style={{ position: 'absolute', inset: 0 }}
      onCreated={({ gl, camera }) => { gl.setClearColor(0x000000, 0); camera.lookAt(0, 0, 0); }}
    >
      <Scene fx={fx} />
    </Canvas>,
  );
  return () => root.unmount();
}
