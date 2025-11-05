/* Three‑Body Problem — p5.js visualization (mobile‑responsive, static) */
/* Author: Generated for Joseph — 2025 */

let bodies = [];
let paused = false;
let gScale = 1.0;
let dt = 1.0;
let showVectors = true;
let lockCenter = true;
let zoomScale = 1.0;
let trailFade = 10; // background alpha (0-40) - slower fade for longer trails
let trailLayer; // offscreen graphics for trails
let pixelScale; // fit-to-container scalar
let lastResizeW = 0, lastResizeH = 0;

// Color palette - Muted, sophisticated colors
const colA = [200, 210, 220]; // Cool silver
const colB = [220, 200, 180]; // Warm beige-gold
const colC = [180, 185, 210]; // Muted lavender-blue

function setup() {
  pixelDensity(2);
  const c = createCanvas(windowWidth, windowHeight);
  c.parent('canvas-container');
  trailLayer = createGraphics(width, height);
  trailLayer.clear();
  pixelScale = min(width, height) / 1200;

  initPreset();
  hookUI();

  document.getElementById('loading').style.display = 'none';
}

function windowResized() {
  if (windowWidth === lastResizeW && windowHeight === lastResizeH) return;
  lastResizeW = windowWidth;
  lastResizeH = windowHeight;
  resizeCanvas(windowWidth, windowHeight);
  const newLayer = createGraphics(width, height);
  newLayer.clear();
  newLayer.image(trailLayer, 0, 0, width, height);
  trailLayer = newLayer;
  pixelScale = min(width, height) / 1200;
}

class Body {
  constructor(pos, vel, mass, col) {
    this.pos = pos.copy();
    this.vel = vel.copy();
    this.mass = mass;
    this.col = col;
    this.r = max(6, sqrt(mass) * 1.3);
  }
}

function initPreset() {
  bodies = [];
  // Scale
  const s = 160 * pixelScale;
  // Generate random bodies with random positions, velocities, and masses
  for (let i=0;i<3;i++) {
    let p = p5.Vector.random2D().mult(random(s*0.4, s*1.0));
    let v = p5.Vector.random2D().mult(random(0.3,1.2));
    let m = random(10, 40);
    const col = i===0?colA:(i===1?colB:colC);
    bodies.push(new Body(p, v, m, col));
  }
  // Clear trails
  trailLayer.clear();
}

function leapfrogStep() {
  // Compute accelerations
  const acc = [createVector(0,0), createVector(0,0), createVector(0,0)];
  for (let i=0;i<3;i++) {
    for (let j=i+1;j<3;j++) {
      const dir = p5.Vector.sub(bodies[j].pos, bodies[i].pos);
      const d2 = constrain(dir.magSq(), 30, 1e7);
      const d = sqrt(d2);
      const forceMag = (gScale * bodies[i].mass * bodies[j].mass) / d2;
      const f = dir.copy().mult(forceMag / d);
      acc[i].add(f.copy().div(bodies[i].mass));
      acc[j].sub(f.copy().div(bodies[j].mass));
    }
  }
  // Update velocities & positions (leapfrog)
  for (let i=0;i<3;i++) {
    bodies[i].vel.add(p5.Vector.mult(acc[i], dt));
    bodies[i].pos.add(p5.Vector.mult(bodies[i].vel, dt));
  }
}

function drawBody(g, b) {
  g.push();

  // Subtle pulsing animation for transparency
  const pulse = sin(frameCount * 0.015) * 0.3 + 1;

  // Concentric ring system - geometric with brightness gradient
  const rings = [
    { radius: b.r * 4, strokeWeight: 1, alpha: 15 * pulse },      // Outermost: most transparent
    { radius: b.r * 2.5, strokeWeight: 1.2, alpha: 35 * pulse },  // Middle: medium transparency
    { radius: b.r * 1.5, strokeWeight: 1.5, alpha: 65 * pulse }   // Innermost: least transparent
  ];

  // Draw concentric rings
  g.noFill();
  for (let ring of rings) {
    g.stroke(...b.col, ring.alpha);
    g.strokeWeight(ring.strokeWeight);
    g.circle(b.pos.x, b.pos.y, ring.radius * 2);
  }

  // Inner glow - subtle
  g.noStroke();
  g.fill(...b.col, 30);
  g.circle(b.pos.x, b.pos.y, b.r * 2.8);

  // Precise core - slightly larger
  g.fill(...b.col, 220);
  g.circle(b.pos.x, b.pos.y, b.r * 1.6);

  // Bright center point
  g.fill(255, 255, 255, 180);
  g.circle(b.pos.x, b.pos.y, b.r * 0.6);

  g.pop();
}

function drawVectorsIfNeeded(g, b) {
  if (!showVectors) return;
  const v = b.vel.copy().mult(8);
  g.push();

  // Clean, precise velocity vector line
  g.stroke(...b.col, 100);
  g.strokeWeight(1);
  g.line(b.pos.x, b.pos.y, b.pos.x + v.x, b.pos.y + v.y);

  // Minimal arrow tip - small circle
  g.noStroke();
  g.fill(...b.col, 120);
  g.circle(b.pos.x + v.x, b.pos.y + v.y, 3);

  g.fill(255, 255, 255, 100);
  g.circle(b.pos.x + v.x, b.pos.y + v.y, 1.5);

  g.pop();
}

function centerOfMass() {
  let cm = createVector(0,0);
  let total = 0;
  for (const b of bodies) { cm.add(p5.Vector.mult(b.pos, b.mass)); total += b.mass; }
  if (total > 0) cm.div(total);
  return cm;
}

function draw() {
  if (!paused) {
    for (let k=0;k<2;k++) { // substeps for stability
      leapfrogStep();
    }
  }

  // Trails layer: fade a bit each frame
  trailLayer.push();
  trailLayer.noStroke();
  trailLayer.fill(0, 0, 0, trailFade); // alpha fade
  trailLayer.rect(0, 0, width, height);
  trailLayer.translate(width/2, height/2);
  trailLayer.scale(zoomScale);

  // Optional: lock center to center-of-mass
  let offset = createVector(0,0);
  if (lockCenter) {
    offset = centerOfMass();
  }

  // Draw orbits (minimal, precise trail points)
  for (const b of bodies) {
    trailLayer.push();
    trailLayer.translate(-offset.x, -offset.y);

    // Clean trail rings
    trailLayer.noFill();
    trailLayer.stroke(...b.col, 60);
    trailLayer.strokeWeight(0.8);
    trailLayer.circle(b.pos.x, b.pos.y, b.r * 1.5);

    // Precise center point
    trailLayer.noStroke();
    trailLayer.fill(...b.col, 150);
    trailLayer.circle(b.pos.x, b.pos.y, b.r * 0.6);

    trailLayer.fill(255, 255, 255, 100);
    trailLayer.circle(b.pos.x, b.pos.y, b.r * 0.3);

    trailLayer.pop();
  }
  trailLayer.pop();

  // Main canvas
  background(0, 0, 0, 0);
  image(trailLayer, 0, 0, width, height);

  push();
  translate(width/2, height/2);
  scale(zoomScale);
  translate(-offset.x, -offset.y);

  // Bodies with glow + velocity vectors
  for (const b of bodies) {
    drawVectorsIfNeeded(this, b);
  }
  for (const b of bodies) {
    drawBody(this, b);
  }
  pop();

}

// UI wiring
function hookUI() {
  const btnPlay = document.getElementById('btnPlay');
  const btnReset = document.getElementById('btnReset');

  btnPlay.onclick = () => {
    paused = !paused;
    btnPlay.textContent = paused ? 'Play' : 'Pause';
  };
  btnReset.onclick = () => {
    initPreset();
  };
}

