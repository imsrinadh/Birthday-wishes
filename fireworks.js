const AGE = 18;
let userName = "Friend";

/* ==================== LOAD SAVED NAME ==================== */
const savedName = sessionStorage.getItem("birthdayName");
if (savedName) {
  userName = savedName;
  document.getElementById("nameHeading").textContent = userName;
}

/* ==================== CANVAS SETUP ==================== */
const canvas = document.getElementById("fireworks");
const ctx    = canvas.getContext("2d");

function resizeCanvas() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

/* ==================== JS BACKGROUND COLOR CYCLING ==================== */
const bgLayer = document.createElement("div");
bgLayer.style.cssText = `
  position: fixed; inset: 0; z-index: -1;
  transition: background 1.6s ease-in-out;
`;
document.body.appendChild(bgLayer);

const BG_STOPS = [
  "radial-gradient(ellipse at 18% 48%, #cc0060 0%, #220012 50%, #060003 100%)",
  "radial-gradient(ellipse at 78% 22%, #008899 0%, #001418 50%, #000508 100%)",
  "radial-gradient(ellipse at 50% 82%, #cc4400 0%, #200900 50%, #050000 100%)",
  "radial-gradient(ellipse at 12% 32%, #00aa55 0%, #00180a 50%, #000503 100%)",
  "radial-gradient(ellipse at 85% 68%, #7700cc 0%, #110020 50%, #040008 100%)",
  "radial-gradient(ellipse at 42% 12%, #aaaa00 0%, #181800 50%, #050500 100%)",
  "radial-gradient(ellipse at 68% 88%, #cc1133 0%, #200008 50%, #050000 100%)",
  "radial-gradient(ellipse at 28% 62%, #0066cc 0%, #001020 50%, #000308 100%)",
  "radial-gradient(ellipse at 60% 30%, #ff00aa 0%, #280020 50%, #070006 100%)",
  "radial-gradient(ellipse at 10% 80%, #33ff00 0%, #0b2200 50%, #020500 100%)",
];
let bgIdx = 0;
function cycleBg() {
  bgLayer.style.background = BG_STOPS[bgIdx];
  bgIdx = (bgIdx + 1) % BG_STOPS.length;
}
cycleBg();
setInterval(cycleBg, 2000);

/* ==================== NEON PALETTE ==================== */
const NEON = [
  "#ff0080","#ff00cc","#cc00ff","#6600ff",
  "#00ccff","#00ffff","#00ff88","#aaff00",
  "#ffee00","#ff8800","#ff3300","#ff0044",
];
const rn = () => NEON[Math.floor(Math.random() * NEON.length)];

/* ==================== PARTICLE ==================== */
class Particle {
  constructor(x, y, color, size = 2.5, text = null, isLarge = false) {
    this.x = x; this.y = y;
    this.vx = (Math.random() - 0.5) * 8;
    this.vy = (Math.random() - 0.5) * 8;
    this.life = 130; this.maxLife = 130;
    this.color = color; this.size = size;
    this.text = text; this.isLarge = isLarge;
    this.gravity = 0.07;
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += this.gravity;
    this.vx *= 0.986;
    this.life--;
  }
  draw() {
    const a = this.life / this.maxLife;
    ctx.globalAlpha = a;
    if (this.text) {
      if (this.isLarge) {
        ctx.font = "bold 58px 'Fredoka One', Arial";
        ctx.shadowBlur = 40; ctx.shadowColor = this.color;
        ctx.strokeStyle = "rgba(0,0,0,0.85)"; ctx.lineWidth = 7;
        ctx.strokeText(this.text, this.x, this.y);
        ctx.fillStyle = this.color;
        ctx.fillText(this.text, this.x, this.y);
      } else {
        ctx.font = "bold 26px Arial";
        ctx.shadowBlur = 18; ctx.shadowColor = this.color;
        ctx.fillStyle = this.color;
        ctx.fillText(this.text, this.x, this.y);
      }
    } else {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.shadowBlur = 12; ctx.shadowColor = this.color;
      ctx.fillStyle = this.color;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }
}

let particles = [];

/* ====================  CRACKER  ====================
   Rising trail dot → radial ring burst at exact (x, y). */
function cracker(x, y) {
  const startY = canvas.height * 0.88;
  const frames = 20;

  // Rising trail
  const trail = new Particle(x, startY, "#ffffff", 2.5);
  trail.vx = 0;
  trail.vy = -(startY - y) / frames;
  trail.gravity = 0;
  trail.life = frames; trail.maxLife = frames;
  particles.push(trail);

  // Burst after ~340 ms
  setTimeout(() => {
    // Radial ring
    for (let i = 0; i < 32; i++) {
      const angle = (i / 32) * Math.PI * 2;
      const speed = 3.5 + Math.random() * 4.5;
      const p = new Particle(x, y, rn(), 2 + Math.random() * 2);
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed;
      p.life = 110; p.maxLife = 110; p.gravity = 0.06;
      particles.push(p);
    }
    // Scatter sparks
    for (let i = 0; i < 14; i++) {
      const p = new Particle(x, y, rn(), 1.2 + Math.random() * 1.2);
      p.vx = (Math.random() - 0.5) * 11;
      p.vy = (Math.random() - 0.5) * 11;
      p.life = 70; p.maxLife = 70; p.gravity = 0.09;
      particles.push(p);
    }
    // White core flash
    for (let i = 0; i < 6; i++) {
      const p = new Particle(x, y, "#ffffff", 3 + Math.random() * 2);
      p.vx = (Math.random() - 0.5) * 8;
      p.vy = (Math.random() - 0.5) * 8;
      p.life = 28; p.maxLife = 28; p.gravity = 0;
      particles.push(p);
    }
    // Emoji
    const emojis = ["✨","🎊","⭐","💫","🌟","🎉","🔥","💥"];
    if (Math.random() > 0.35) {
      const ep = new Particle(x - 10, y - 18, "#ffd700", 0,
        emojis[Math.floor(Math.random() * emojis.length)]);
      ep.vx = (Math.random() - 0.5) * 2.5;
      ep.vy = -3 - Math.random() * 2;
      ep.life = 110; ep.maxLife = 110; ep.gravity = 0.03;
      particles.push(ep);
    }
  }, 340);
}

/* ====================  HAPPY BIRTHDAY BLAST  ====================
   Text pair + sparkle ring + drifting particles at exact (x, y). */
function happyBirthdayBlast(x, y) {
  const hColor = rn();
  const bColor = rn();

  const hp = new Particle(x - 170, y, hColor, 0, "HAPPY", true);
  hp.vx = -1.2 + Math.random() * 0.8;
  hp.vy = -6.5 - Math.random() * 2.5;
  hp.life = 260; hp.maxLife = 260; hp.gravity = 0.022;
  particles.push(hp);

  const bp = new Particle(x + 18, y, bColor, 0, "BIRTHDAY", true);
  bp.vx = -0.8 + Math.random() * 0.8;
  bp.vy = -6.5 - Math.random() * 2.5;
  bp.life = 260; bp.maxLife = 260; bp.gravity = 0.022;
  particles.push(bp);

  for (let i = 0; i < 44; i++) {
    const angle = (i / 44) * Math.PI * 2;
    const speed = 3.5 + Math.random() * 5.5;
    const sp = new Particle(x, y, rn(), 2 + Math.random() * 2);
    sp.vx = Math.cos(angle) * speed;
    sp.vy = Math.sin(angle) * speed;
    sp.life = 190; sp.maxLife = 190; sp.gravity = 0.045;
    particles.push(sp);
  }
  for (let i = 0; i < 26; i++) {
    const sp = new Particle(x, y, rn(), 1.5 + Math.random() * 1.5);
    sp.vx = (Math.random() - 0.5) * 13;
    sp.vy = (Math.random() - 0.5) * 13;
    sp.life = 140; sp.maxLife = 140; sp.gravity = 0.07;
    particles.push(sp);
  }
  for (let i = 0; i < 8; i++) {
    const sp = new Particle(x, y, "#ffffff", 4 + Math.random() * 3);
    sp.vx = (Math.random() - 0.5) * 10;
    sp.vy = (Math.random() - 0.5) * 10;
    sp.life = 30; sp.maxLife = 30; sp.gravity = 0;
    particles.push(sp);
  }
}

/* ==================== ANIMATION LOOP ==================== */
function animate() {
  ctx.fillStyle = "rgba(0,0,0,0.13)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (let i = particles.length - 1; i >= 0; i--) {
    particles[i].update();
    particles[i].draw();
    if (particles[i].life <= 0) particles.splice(i, 1);
  }
  requestAnimationFrame(animate);
}
animate();

/* ====================  AMBIENT ZONES  ====================

   10 CRACKER ZONES — cover the full screen in a grid-like spread:
   corners, edge-centers, inner quadrants, screen center.
   Cycles in strict sequence so each blast is at a NEW spot.

   6 HB ZONES — 6 well-separated positions (no two adjacent).
   Also cycles in strict sequence.                              */

const CRACKER_ZONES = [
  { xr: 0.07, yr: 0.18 },   //  0  top-left corner
  { xr: 0.93, yr: 0.18 },   //  1  top-right corner
  { xr: 0.07, yr: 0.82 },   //  2  bottom-left corner
  { xr: 0.93, yr: 0.82 },   //  3  bottom-right corner
  { xr: 0.50, yr: 0.10 },   //  4  top-center edge
  { xr: 0.50, yr: 0.90 },   //  5  bottom-center edge
  { xr: 0.08, yr: 0.50 },   //  6  left-center edge
  { xr: 0.92, yr: 0.50 },   //  7  right-center edge
  { xr: 0.30, yr: 0.38 },   //  8  inner left
  { xr: 0.70, yr: 0.38 },   //  9  inner right
];

const HB_ZONES = [
  { xr: 0.14, yr: 0.20 },   //  0  upper-left
  { xr: 0.78, yr: 0.17 },   //  1  upper-right
  { xr: 0.46, yr: 0.12 },   //  2  top-center
  { xr: 0.16, yr: 0.58 },   //  3  lower-left
  { xr: 0.76, yr: 0.54 },   //  4  lower-right
  { xr: 0.50, yr: 0.36 },   //  5  screen center
];

let crackerIdx = 0;
let hbIdx      = 0;

/* Small jitter so repeated visits to the same zone don't look identical */
function jitter(zone) {
  return {
    x: zone.xr * canvas.width  + (Math.random() - 0.5) * 55,
    y: zone.yr * canvas.height + (Math.random() - 0.5) * 40,
  };
}

function startFireworks() {
  /* 1 cracker every 1 s — strict zone rotation (10 zones → full cycle = 10 s) */
  setInterval(() => {
    const { x, y } = jitter(CRACKER_ZONES[crackerIdx % CRACKER_ZONES.length]);
    crackerIdx++;
    cracker(x, y);
  }, 1000);

  /* 1 HB blast every 2 s — strict zone rotation (6 zones → full cycle = 12 s) */
  setInterval(() => {
    const { x, y } = jitter(HB_ZONES[hbIdx % HB_ZONES.length]);
    hbIdx++;
    happyBirthdayBlast(x, y);
  }, 2000);
}

/* ==================== BALLOONS ==================== */
const BALLOON_COLORS = [
  "#ff0080","#00ffff","#ff8800","#cc00ff",
  "#00ff88","#ffee00","#ff3366","#00ccff",
];
const balloonsContainer = document.getElementById("balloons");

function createBalloon() {
  const b = document.createElement("div");
  b.className = "balloon";
  b.style.left = Math.random() * 100 + "vw";
  const c = BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)];
  b.style.background = c;
  b.style.animationDuration = (9 + Math.random() * 8) + "s";
  b.style.animationDelay    = Math.random() * 1.5 + "s";
  b.style.boxShadow         = `0 0 18px ${c}`;
  balloonsContainer.appendChild(b);
  setTimeout(() => b.remove(), 22000);
}

function startBalloons() {
  setInterval(createBalloon, 900);
}

/* ==================== UI REFS ==================== */
const giftContainer = document.getElementById("giftContainer");
const giftWrapper   = document.getElementById("giftWrapper");
const cakeContainer = document.getElementById("cakeContainer");
const candleHolder  = document.getElementById("candleHolder");
const messageBox    = document.getElementById("messageBox");
const card          = document.querySelector(".card");
const bgMusic       = document.getElementById("bgMusic");
const openSound     = document.getElementById("openSound");

let giftOpened   = false;
let candlesBlown = false;

/* ==================== INIT ==================== */
setTimeout(() => {
  startFireworks();
  startBalloons();
  showClickInstruction();
  playBackgroundMusic();
}, 500);

/* ==================== MUSIC ==================== */
function playBackgroundMusic() {
  bgMusic.volume = 0.3;
  bgMusic.play().catch(() => {
    document.addEventListener("click", () => {
      if (bgMusic.paused) bgMusic.play().catch(() => {});
    }, { once: true });
  });
}

/* ==================== INSTRUCTIONS ==================== */
function showClickInstruction() {
  const el = document.createElement("div");
  el.className = "instruction";
  el.innerHTML = "👆 Click the Gift Box to Open!";
  document.body.appendChild(el);
  giftContainer.addEventListener("click", () => el.remove(), { once: true });
}

function showBlowInstruction() {
  const el = document.createElement("div");
  el.className = "instruction";
  el.innerHTML = "💨 Click Anywhere to Blow the Candles!";
  document.body.appendChild(el);
  document.addEventListener("click", () => {
    if (document.body.contains(el)) el.remove();
  }, { once: true });
}

/* ==================== CAKE ==================== */
function createCakeWithCandles() {
  candleHolder.innerHTML = "";
  AGE.toString().split("").forEach(digit => {
    const d = document.createElement("div");
    d.className = "candle";
    d.innerHTML = '<div class="flame"></div>';
    d.dataset.digit = digit;
    candleHolder.appendChild(d);
  });
}
function showCake() {
  createCakeWithCandles();
  setTimeout(() => cakeContainer.classList.add("show"), 400);
}

/* ==================== TYPE MESSAGE — done in ~1.8 s ==================== */
function typeMessage() {
  const fullText = messageBox.textContent.trim();
  messageBox.textContent = "";
  messageBox.classList.add("show");
  const delay = Math.max(8, Math.floor(1800 / fullText.length));
  let i = 0;
  const t = setInterval(() => {
    if (i < fullText.length) { messageBox.textContent += fullText[i++]; }
    else clearInterval(t);
  }, delay);
}

/* ====================  GIFT OPEN EVENT  ====================

   On box click fires:
   • 10 crackers at 10 distinct fixed spots — spread over 1.5 s (150 ms apart)
   • 6 HB blasts at 6 distinct fixed spots — spread over 1.5 s (250 ms apart)

   Positions are hardcoded (not random) so they are guaranteed
   to be at DIFFERENT spots every time.                        */

giftContainer.addEventListener("click", () => {
  if (giftOpened) return;
  giftOpened = true;

  openSound.currentTime = 0;
  openSound.volume = 0.7;
  openSound.play().catch(() => {});
  if (bgMusic.paused) bgMusic.play().catch(() => {});

  giftWrapper.classList.add("opening");
  card.classList.add("shake");

  typeMessage(); // instant message

  // ── 10 CRACKERS — 10 truly different screen spots, 150 ms apart ──
  [
    { t:    0, xr: 0.05, yr: 0.14 },   // top-far-left
    { t:  150, xr: 0.95, yr: 0.12 },   // top-far-right
    { t:  300, xr: 0.50, yr: 0.07 },   // top-center
    { t:  450, xr: 0.08, yr: 0.48 },   // mid-left
    { t:  600, xr: 0.92, yr: 0.48 },   // mid-right
    { t:  750, xr: 0.25, yr: 0.32 },   // upper-center-left
    { t:  900, xr: 0.75, yr: 0.30 },   // upper-center-right
    { t: 1050, xr: 0.15, yr: 0.72 },   // lower-left
    { t: 1200, xr: 0.85, yr: 0.70 },   // lower-right
    { t: 1350, xr: 0.50, yr: 0.58 },   // lower-center
  ].forEach(({ t, xr, yr }) => {
    setTimeout(() => cracker(xr * canvas.width, yr * canvas.height), t);
  });

  // ── 6 HB BLASTS — 6 distinct spots, 250 ms apart ──
  [
    { t:    0, xr: 0.14, yr: 0.22 },   // upper-left
    { t:  250, xr: 0.78, yr: 0.18 },   // upper-right
    { t:  500, xr: 0.46, yr: 0.12 },   // top-center
    { t:  750, xr: 0.16, yr: 0.58 },   // lower-left
    { t: 1000, xr: 0.76, yr: 0.54 },   // lower-right
    { t: 1250, xr: 0.50, yr: 0.36 },   // screen center
  ].forEach(({ t, xr, yr }) => {
    setTimeout(() => happyBirthdayBlast(xr * canvas.width, yr * canvas.height), t);
  });

  // Show cake after everything settles
  setTimeout(() => {
    showCake();
    setTimeout(showBlowInstruction, 1500);
  }, 1900);
});

/* ==================== BLOW CANDLES ==================== */
document.addEventListener("click", (e) => {
  if (!giftOpened || candlesBlown || e.target.closest("#giftContainer")) return;
  const candles = document.querySelectorAll(".candle");
  if (!candles.length) return;
  candlesBlown = true;

  candles.forEach((candle, idx) => {
    setTimeout(() => {
      candle.classList.add("blown");
      const r = candle.getBoundingClientRect();
      cracker(r.left + r.width / 2, r.top - 10);
    }, idx * 400);
  });

  // Finale — 5 crackers + 1 HB blast, all at distinct spots
  setTimeout(() => {
    [
      { xr: 0.12, yr: 0.22 },
      { xr: 0.88, yr: 0.20 },
      { xr: 0.50, yr: 0.14 },
      { xr: 0.22, yr: 0.60 },
      { xr: 0.78, yr: 0.58 },
    ].forEach(({ xr, yr }, i) => {
      setTimeout(() => cracker(xr * canvas.width, yr * canvas.height), i * 160);
    });
    setTimeout(() => happyBirthdayBlast(canvas.width * 0.50, canvas.height * 0.30), 750);
  }, candles.length * 400 + 300);
});