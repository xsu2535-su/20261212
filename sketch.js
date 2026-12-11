const applePositions = [
  [0.42, 0.28], [0.58, 0.28], [0.33, 0.38], [0.67, 0.38],
  [0.49, 0.39], [0.25, 0.30], [0.75, 0.30], [0.40, 0.47],
  [0.60, 0.47], [0.50, 0.20], [0.31, 0.47], [0.69, 0.47]
];
let appleCount = 0;
let treeCanvas;

function setup() {
  const host = document.getElementById('tree-canvas');
  treeCanvas = createCanvas(Math.max(host.clientWidth, 280), Math.max(host.clientHeight, 360));
  treeCanvas.parent(host);
  pixelDensity(Math.min(window.devicePixelRatio || 1, 2));
  noLoop();
  redraw();

  window.addEventListener('h5p-answer', function (event) {
    if (event.detail && event.detail.correct) {
      appleCount += 1;
      updateAppleCount();
      redraw();
    }
  });

  window.addEventListener('quiz-reset', function () {
    appleCount = 0;
    updateAppleCount();
    redraw();
  });
}

function draw() {
  clear();
  drawTree();
  drawApples();
}

function drawTree() {
  const centerX = width * 0.5;
  const baseY = height * 0.92;
  const crownY = height * 0.20;

  noStroke();
  fill(130, 82, 45);
  beginShape();
  vertex(centerX - width * 0.055, baseY);
  vertex(centerX - width * 0.035, height * 0.57);
  vertex(centerX - width * 0.16, height * 0.38);
  vertex(centerX - width * 0.12, height * 0.35);
  vertex(centerX - width * 0.025, height * 0.49);
  vertex(centerX, crownY + height * 0.05);
  vertex(centerX + width * 0.025, height * 0.49);
  vertex(centerX + width * 0.13, height * 0.34);
  vertex(centerX + width * 0.17, height * 0.37);
  vertex(centerX + width * 0.04, height * 0.59);
  vertex(centerX + width * 0.055, baseY);
  endShape(CLOSE);

  stroke(130, 82, 45);
  strokeWeight(Math.max(4, width * 0.012));
  line(centerX, height * 0.58, centerX - width * 0.22, height * 0.32);
  line(centerX, height * 0.58, centerX + width * 0.22, height * 0.30);
  line(centerX, height * 0.48, centerX - width * 0.12, height * 0.21);
  line(centerX, height * 0.47, centerX + width * 0.10, height * 0.20);
}

function drawApples() {
  const appleSize = constrain(width * 0.038, 12, 21);
  for (let i = 0; i < appleCount; i += 1) {
    const position = applePositions[i % applePositions.length];
    const extraRow = Math.floor(i / applePositions.length);
    const x = width * position[0];
    const y = height * position[1] + extraRow * appleSize * 1.4;
    drawApple(x, y, appleSize);
  }
}

function drawApple(x, y, size) {
  noStroke();
  fill(211, 47, 47);
  circle(x, y, size);
  fill(176, 31, 35);
  circle(x - size * 0.2, y - size * 0.08, size * 0.72);

  stroke(91, 62, 35);
  strokeWeight(Math.max(1.5, size * 0.09));
  line(x, y - size * 0.37, x + size * 0.04, y - size * 0.58);

  noStroke();
  fill(63, 135, 71);
  ellipse(x + size * 0.22, y - size * 0.48, size * 0.38, size * 0.18);
}

function updateAppleCount() {
  const counter = document.getElementById('apple-count');
  if (counter) {
    counter.textContent = '目前有 ' + appleCount + ' 顆蘋果';
  }
}

function windowResized() {
  const host = document.getElementById('tree-canvas');
  if (host && treeCanvas) {
    resizeCanvas(Math.max(host.clientWidth, 280), Math.max(host.clientHeight, 360));
    redraw();
  }
}
