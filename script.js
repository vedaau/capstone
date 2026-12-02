// ---------- twinkling star background ----------

const canvas = document.getElementById('stars');
const ctx = canvas.getContext('2d');
const starColors = ['white', 'white', 'white', '#bcd4ff', '#ffd9b0'];
let stars = [];

function makeStars() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  stars = [];
  for (let i = 0; i < 400; i++) {
    stars.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 1.4 + 0.3,
      speed: Math.random() * 3 + 1.5,          // how fast it twinkles
      offset: Math.random() * 6.28,            // so they don't all blink together
      color: starColors[Math.floor(Math.random() * starColors.length)]
    });
  }
}

function drawStars() {
  const time = Date.now() / 1000;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const star of stars) {
    // sin goes between -1 and 1, so brightness goes between 0.25 and 1
    ctx.globalAlpha = 0.625 + 0.375 * Math.sin(time * star.speed + star.offset);
    ctx.fillStyle = star.color;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    ctx.fill();
  }
  requestAnimationFrame(drawStars);
}

window.addEventListener('resize', makeStars);
makeStars();
drawStars();


// ---------- cable feed demo ----------
// Not real data. It just shows the control sequence:
// feed at full speed -> sensor sees the node -> ramp motors down -> stop at 1000 m

const TOTAL_LENGTH = 1000;   // meters
const NODE_POSITION = 900;   // node passes the sensor here

const runButton = document.getElementById('runBtn');
const wheelA = document.getElementById('wheelA');
const wheelB = document.getElementById('wheelB');
const spool = document.getElementById('spool');
const cable = document.getElementById('cable');
const node = document.getElementById('node');
const led = document.getElementById('led');

let deployed = 0;       // meters of cable out
let motorSpeed = 0;     // 0 to 1
let wheelAngle = 0;
let running = false;
let hasRun = false;

function startDeployment() {
  deployed = 0;
  motorSpeed = 1;
  running = true;
  hasRun = true;
  runButton.textContent = 'Running...';
  runButton.disabled = true;
}

function updateDemo() {
  let status = 'Standby';

  if (running) {
    status = 'Feeding cable';

    // once the node is detected, slow down as we get closer to the end
    if (deployed >= NODE_POSITION) {
      motorSpeed = (TOTAL_LENGTH - deployed) / (TOTAL_LENGTH - NODE_POSITION);
      if (motorSpeed < 0.05) motorSpeed = 0.05;
      status = 'Node detected, ramping down';
    }

    deployed += motorSpeed * 2.5;
    wheelAngle += motorSpeed * 6;

    if (deployed >= TOTAL_LENGTH) {
      deployed = TOTAL_LENGTH;
      motorSpeed = 0;
      running = false;
      runButton.textContent = 'Run again';
      runButton.disabled = false;
    }
  }

  if (!running && deployed == TOTAL_LENGTH) {
    status = 'Deployment complete';
  }

  // spin the wheels in opposite directions and move the cable dashes
  wheelA.setAttribute('transform', 'rotate(' + wheelAngle + ' 400 137)');
  wheelB.setAttribute('transform', 'rotate(' + -wheelAngle + ' 400 263)');
  spool.setAttribute('transform', 'rotate(' + wheelAngle + ' 110 200)');
  cable.setAttribute('stroke-dashoffset', -wheelAngle);

  // the node shows up near the end of the cable and slides toward the sensor
  const nodeX = 174 + (deployed - 780) * 4;
  node.setAttribute('cx', nodeX);
  if (deployed >= 780 && nodeX < 780) {
    node.setAttribute('visibility', 'visible');
  } else {
    node.setAttribute('visibility', 'hidden');
  }

  // sensor light: grey = off, green = feeding, pink = node detected
  if (deployed >= NODE_POSITION) {
    led.setAttribute('fill', '#e0527f');
  } else if (running) {
    led.setAttribute('fill', '#5fe08a');
  } else {
    led.setAttribute('fill', '#3a3f66');
  }

  document.getElementById('length').textContent = Math.round(deployed);
  document.getElementById('speed').textContent = Math.round(motorSpeed * 100);
  document.getElementById('status').textContent = status;
  document.getElementById('progress').style.width = (deployed / TOTAL_LENGTH * 100) + '%';
}

runButton.addEventListener('click', startDeployment);
setInterval(updateDemo, 20);


// ---------- fade sections in when you scroll to them ----------

const observer = new IntersectionObserver(function (entries) {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      entry.target.classList.add('in');

      // start the demo the first time it comes on screen
      if (entry.target.id == 'demo' && !hasRun) {
        startDeployment();
      }
    }
  }
}, { threshold: 0.2 });

document.querySelectorAll('.reveal').forEach(function (element) {
  observer.observe(element);
});

