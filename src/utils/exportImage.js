export function exportTreeAsPng(svgElement, scene, fileName = 'my-christmas-tree.png') {
  if (!svgElement) return;

  const clone = svgElement.cloneNode(true);
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', '1200');
  clone.setAttribute('height', '1440');

  // Remove interactive-only hints/selection rings from export
  clone.querySelectorAll('.export-ignore').forEach((node) => node.remove());

  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(clone);
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 1440;
    const ctx = canvas.getContext('2d');

    // Draw background gradient matching active scene
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, scene.bgTop);
    grad.addColorStop(0.55, scene.bgMid);
    grad.addColorStop(1, scene.bgBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle snow dots on export
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    for (let i = 0; i < 90; i += 1) {
      const sx = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const sy = (Math.cos(i * 78.233) * 19283.1234) % 1;
      const px = Math.abs(sx) * canvas.width;
      const py = Math.abs(sy) * canvas.height * 0.85;
      const r = 1.5 + (i % 4) * 1.1;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);

    const pngUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
  };
  img.src = url;
}
