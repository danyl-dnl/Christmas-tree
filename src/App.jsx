import React, { useEffect, useRef, useState } from 'react';
import { createChristmasScene } from './scene/createScene';

export default function App() {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const [species, setSpecies] = useState('fir');
  const [lightsOn, setLightsOn] = useState(true);

  useEffect(() => {
    if (!mountRef.current) return undefined;
    const ctrl = createChristmasScene(mountRef.current, { species: 'fir', lightsOn: true });
    sceneRef.current = ctrl;
    return () => {
      ctrl.dispose();
      sceneRef.current = null;
    };
  }, []);

  const handleSpecies = (s) => {
    setSpecies(s);
    sceneRef.current?.setSpecies(s);
  };

  const handleLights = () => {
    const next = !lightsOn;
    setLightsOn(next);
    sceneRef.current?.setLightsOn(next);
  };

  return (
    <div className="step1-root">
      <div ref={mountRef} className="canvas-mount" />
      <header className="step1-title">
        <h1>Evergreen</h1>
        <p>Step 1 preview — room, tree and lighting</p>
      </header>
      <div className="step1-controls">
        {['fir', 'spruce', 'pine'].map((s) => (
          <button
            key={s}
            type="button"
            className={species === s ? 'active' : ''}
            onClick={() => handleSpecies(s)}
          >
            {s[0].toUpperCase() + s.slice(1)}
          </button>
        ))}
        <button type="button" onClick={handleLights}>
          {lightsOn ? 'Lights off' : 'Lights on'}
        </button>
      </div>
    </div>
  );
}
