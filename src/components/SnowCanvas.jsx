import React, { useEffect, useRef } from 'react';

export default function SnowCanvas({ intensity = 0.7, sparkleBurst }) {
  const canvasRef = useRef(null);
  const sparklesRef = useRef([]);

  useEffect(() => {
    if (!sparkleBurst) return;
    const { count = 18 } = sparkleBurst;
    const originX = sparkleBurst.x ?? window.innerWidth * 0.45;
    const originY = sparkleBurst.y ?? window.innerHeight * 0.4;
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.35;
      const speed = 1.4 + Math.random() * 3.4;
      sparklesRef.current.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.8,
        life: 1,
        size: 2 + Math.random() * 3,
        color: i % 2 === 0 ? '#ffe066' : '#ffffff',
      });
    }
  }, [sparkleBurst]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const maxFlakes = 130;
    const flakes = Array.from({ length: maxFlakes }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 1.2 + Math.random() * 3.2,
      speedY: 0.4 + Math.random() * 1.15,
      drift: (Math.random() - 0.5) * 0.65,
      phase: Math.random() * Math.PI * 2,
      opacity: 0.35 + Math.random() * 0.55,
    }));

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const activeCount = Math.floor(maxFlakes * intensity);
      for (let i = 0; i < activeCount; i += 1) {
        const f = flakes[i];
        f.phase += 0.012;
        f.y += f.speedY;
        f.x += f.drift + Math.sin(f.phase) * 0.35;

        if (f.y > canvas.height + 8) {
          f.y = -8;
          f.x = Math.random() * canvas.width;
        }
        if (f.x > canvas.width + 8) f.x = -8;
        if (f.x < -8) f.x = canvas.width + 8;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(241, 245, 249, ${f.opacity})`;
        ctx.fill();
      }

      // Sparkle bursts
      for (let i = sparklesRef.current.length - 1; i >= 0; i -= 1) {
        const s = sparklesRef.current[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.06;
        s.life -= 0.028;
        if (s.life <= 0) {
          sparklesRef.current.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = s.life;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * s.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };
    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [intensity]);

  return <canvas ref={canvasRef} className="snow-canvas" aria-hidden="true" />;
}
