// ---------- twinkling star background ----------

// uses particles.js (https://github.com/VincentGarreau/particles.js)

particlesJS('stars', {
  particles: {
    number: { value: 260, density: { enable: true, value_area: 800 } },
    color: { value: ['#ffffff', '#ffffff', '#bcd4ff', '#f3c9cf'] },
    shape: { type: 'circle' },
    size: { value: 1.7, random: true },
    opacity: {
      value: 1,
      random: true,
      anim: { enable: true, speed: 2, opacity_min: 0.2, sync: false }   // the twinkle
    },
    line_linked: { enable: false },
    move: { enable: true, speed: 0.12, direction: 'none', random: true, out_mode: 'out' }   // very slow drift
  },
  interactivity: {
    events: {
      onhover: { enable: false },
      onclick: { enable: false },
      resize: true
    }
  },
  retina_detect: true
});


// ---------- cable along the nav bar ----------
// the further you scroll, the more cable is "deployed" (0 m at the top, 1000 m at the bottom)

const scrollCable = document.getElementById('scrollCable');
const scrollMeters = document.getElementById('scrollMeters');

function updateScrollCable() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const fraction = window.scrollY / scrollable;
  scrollCable.style.width = (fraction * 100) + '%';

  // the wheel at the end of the cable rolls as the page moves
  document.getElementById('scrollWheel').style.transform = 'rotate(' + window.scrollY + 'deg)';
  scrollMeters.textContent = Math.round(fraction * 1000);
}

window.addEventListener('scroll', updateScrollCable);
updateScrollCable();


// ---------- gravity comparison ----------
// the same 1 m drop on Earth and on Psyche (about 1.5% of Earth's gravity), at roughly real speed

const DROP_HEIGHT = 1;                   // meters
const EARTH_GRAVITY = 9.81;              // m/s^2
const PSYCHE_GRAVITY = 9.81 * 0.015;     // m/s^2

const earthBall = document.getElementById('earthBall');
const psycheBall = document.getElementById('psycheBall');
let dropTime = 0;          // seconds since the balls were let go
let dropStarted = false;   // stays false until you scroll to the challenge section

function updateDrop() {
  if (!dropStarted) return;

  dropTime += 0.02;

  // distance fallen = 1/2 * g * t^2, and it stops at the ground
  const earthFall = Math.min(0.5 * EARTH_GRAVITY * dropTime * dropTime, DROP_HEIGHT);
  const psycheFall = Math.min(0.5 * PSYCHE_GRAVITY * dropTime * dropTime, DROP_HEIGHT);

  // in the drawing the ball starts at y = 25 and the ground is 88 px lower
  earthBall.setAttribute('cy', 25 + earthFall / DROP_HEIGHT * 88);
  psycheBall.setAttribute('cy', 25 + psycheFall / DROP_HEIGHT * 88);

  // the timers stop when each ball lands
  const earthLanding = Math.sqrt(2 * DROP_HEIGHT / EARTH_GRAVITY);
  const psycheLanding = Math.sqrt(2 * DROP_HEIGHT / PSYCHE_GRAVITY);
  document.getElementById('earthTime').textContent = Math.min(dropTime, earthLanding).toFixed(2) + ' s';
  document.getElementById('psycheTime').textContent = Math.min(dropTime, psycheLanding).toFixed(2) + ' s';

  // wait a moment after the Psyche ball lands, then drop them again
  if (dropTime > psycheLanding + 1.5) {
    dropTime = 0;
  }
}

setInterval(updateDrop, 20);


// ---------- cable feed demo ----------
// Not real data. It just shows the control sequence:
// feed at the set speed -> sensor sees the node -> ramp motors down -> stop at 1000 m

const TOTAL_LENGTH = 1000;   // meters

const runButton = document.getElementById('runBtn');
const speedSlider = document.getElementById('speedSlider');
const nodeSlider = document.getElementById('nodeSlider');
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
  // the two sliders under the diagram
  const feedSpeed = Number(speedSlider.value);       // 0.5x to 3x
  const nodePosition = Number(nodeSlider.value);     // where on the cable the node is, in meters
  document.getElementById('speedLabel').textContent = feedSpeed;
  document.getElementById('nodeLabel').textContent = nodePosition;

  let status = 'Standby';

  if (running) {
    status = 'Feeding cable';

    // once the node is detected, slow down as we get closer to the end
    if (deployed >= nodePosition) {
      motorSpeed = (TOTAL_LENGTH - deployed) / (TOTAL_LENGTH - nodePosition);
      if (motorSpeed < 0.05) motorSpeed = 0.05;
      status = 'Node detected, ramping down';
    }

    deployed += motorSpeed * 2.5 * feedSpeed;
    wheelAngle += motorSpeed * 6 * feedSpeed;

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

  // the node slides along the cable and is under the sensor (x = 654) when deployed = nodePosition
  const nodeX = 654 + (deployed - nodePosition) * 4;
  node.setAttribute('cx', nodeX);
  if (running && nodeX > 174 && nodeX < 740) {
    node.setAttribute('visibility', 'visible');
  } else {
    node.setAttribute('visibility', 'hidden');
  }

  // sensor light: grey = off, green = feeding, pink = node detected
  if (hasRun && deployed >= nodePosition) {
    led.setAttribute('fill', '#ebb0c0');
  } else if (running) {
    led.setAttribute('fill', '#5fe08a');
  } else {
    led.setAttribute('fill', '#3a3c4a');
  }

  document.getElementById('length').textContent = Math.round(deployed);
  document.getElementById('speed').textContent = Math.round(motorSpeed * 100);
  document.getElementById('status').textContent = status;
  document.getElementById('progress').style.width = (deployed / TOTAL_LENGTH * 100) + '%';
}

runButton.addEventListener('click', startDeployment);
setInterval(updateDemo, 20);


// ---------- count the key numbers up from zero ----------
// each number in index.html has data-target (and optional data-prefix / data-suffix / data-decimals)

function countUp(element) {
  const target = Number(element.dataset.target);
  const decimals = Number(element.dataset.decimals || 0);
  const prefix = element.dataset.prefix || '';
  const suffix = element.dataset.suffix || '';
  const totalSteps = 60;
  let step = 0;

  const timer = setInterval(function () {
    step++;
    const value = target * step / totalSteps;
    const text = value.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
    element.textContent = prefix + text + suffix;

    if (step == totalSteps) {
      clearInterval(timer);
    }
  }, 25);
}


// ---------- fade sections in when you scroll to them ----------

const observer = new IntersectionObserver(function (entries) {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      // the first time a number box shows up, count it up
      if (entry.target.classList.contains('stat') && !entry.target.classList.contains('in')) {
        countUp(entry.target.querySelector('.num'));
      }

      entry.target.classList.add('in');

      // let the balls go from the top every time the drop comes on screen
      if (entry.target.classList.contains('drop')) {
        dropTime = 0;
        dropStarted = true;
      }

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
