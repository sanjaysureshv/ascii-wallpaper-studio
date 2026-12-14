/** A procedural placeholder scene so the studio shows something before an upload. */
export function createSampleImage(w = 1600, h = 900) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext('2d');
  const TAU = Math.PI * 2;

  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#0d1838');
  sky.addColorStop(0.7, '#05060c');
  sky.addColorStop(1, '#000');
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);

  // Stars (seeded so the scene is identical every load)
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 260; i++) {
    const r = rand() * 2.4 + 0.4;
    g.fillStyle = `rgba(255,255,255,${0.25 + rand() * 0.75})`;
    g.beginPath();
    g.arc(rand() * w, rand() * h * 0.8, r, 0, TAU);
    g.fill();
  }

  const cx = w * 0.5;
  const cy = h * 0.44;
  const R = h * 0.3;

  const halo = g.createRadialGradient(cx, cy, R * 0.8, cx, cy, R * 2);
  halo.addColorStop(0, 'rgba(110,150,255,0.45)');
  halo.addColorStop(1, 'rgba(110,150,255,0)');
  g.fillStyle = halo;
  g.fillRect(0, 0, w, h);

  const ring = (start, end) => {
    g.save();
    g.translate(cx, cy);
    g.rotate(-0.28);
    const grad = g.createLinearGradient(-R * 1.7, 0, R * 1.7, 0);
    grad.addColorStop(0, 'rgba(255,210,150,0.1)');
    grad.addColorStop(0.5, 'rgba(255,230,190,0.95)');
    grad.addColorStop(1, 'rgba(255,210,150,0.1)');
    g.strokeStyle = grad;
    g.lineWidth = R * 0.09;
    g.beginPath();
    g.ellipse(0, 0, R * 1.7, R * 0.4, 0, start, end);
    g.stroke();
    g.restore();
  };

  ring(Math.PI, TAU); // back half, behind the planet

  const planet = g.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.05, cx, cy, R);
  planet.addColorStop(0, '#fff7dc');
  planet.addColorStop(0.25, '#ffb86b');
  planet.addColorStop(0.62, '#c2366b');
  planet.addColorStop(1, '#16072b');
  g.fillStyle = planet;
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.fill();

  ring(0, Math.PI); // front half


  return canvas;
}
