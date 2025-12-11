// =============================
// ELEMENT REFERENCES
// =============================
const enableBtn = document.getElementById("enableCamera");
const startScreen = document.getElementById("startScreen");
const content = document.getElementById("content");
const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const logBox = document.getElementById("log");

let lastImageData = null;


// =============================
// ENABLE CAMERA
// =============================
enableBtn.onclick = async () => {
  startScreen.style.display = "none";
  content.style.display = "block";

  const stream = await navigator.mediaDevices.getUserMedia({ video: true });
  video.srcObject = stream;

  video.addEventListener("playing", startGlitchScanner);
};


// =============================
// GLITCH SCANNER LOOP
// =============================
function startGlitchScanner() {
  const ctx = canvas.getContext("2d");

  function loop() {
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    glitchify(ctx, canvas.width, canvas.height);

    placeScan(canvas.toDataURL("image/jpeg", 0.7));

    detectMotion();

    const delay = 800 + Math.random() * 1200;
    setTimeout(loop, delay);
  }

  loop();
}


// =============================
// GLITCH & TEXTURE
// =============================
function glitchify(ctx, w, h) {
  const frame = ctx.getImageData(0, 0, w, h);
  const data = frame.data;

  for (let i = 0; i < data.length; i += 4) {
    let avg = (data[i] + data[i+1] + data[i+2]) / 3;
    avg += (Math.random() - 0.5) * 15;
    data[i] = avg;
    data[i+1] = avg;
    data[i+2] = avg;
  }

  ctx.putImageData(frame, 0, 0);

  const scanTex = generateScanTexture(w, h);
  ctx.drawImage(scanTex, 0, 0);
}


function generateScanTexture(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");

  const img = g.createImageData(w, h);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 230 + Math.round((Math.random() - 0.5) * 40);
    img.data[i] = v;
    img.data[i+1] = v;
    img.data[i+2] = v;
    img.data[i+3] = 25;
  }
  g.putImageData(img, 0, 0);

  for (let y = 0; y < h; y += 2 + Math.floor(Math.random()*6)) {
    g.fillStyle = `rgba(0,0,0,${0.02 + Math.random()*0.04})`;
    g.fillRect(0, y, w, 1);
  }

  for (let i = 0; i < 5; i++) {
    const yy = Math.floor(Math.random() * h);
    g.fillStyle = `rgba(0,0,0,0.07)`;
    g.fillRect(0, yy, w, 1 + Math.random() * 2);
  }

  return c;
}


// =============================
// PLACE SCAN IMAGE
// =============================
function placeScan(dataUrl) {
  const wrapper = document.createElement("div");
  wrapper.className = "scan-wrapper";

  wrapper.style.zIndex = (1000 + document.querySelectorAll(".scan-wrapper").length);
  wrapper.style.top = `${Math.random() * (window.innerHeight - 300)}px`;
  wrapper.style.left = `${Math.random() * (window.innerWidth - 260)}px`;

  const img = document.createElement("img");
  img.src = dataUrl;
  img.className = "scan";

  const close = document.createElement("div");
  close.className = "scan-close";
  close.textContent = "✕";

  close.onclick = (e) => {
    e.stopPropagation();
    unleashVerses();
  };

  wrapper.appendChild(img);
  wrapper.appendChild(close);
  document.body.appendChild(wrapper);
}


// =============================
// MOTION DETECTION LOGGING
// =============================
function detectMotion() {
  const ctx = canvas.getContext("2d");
  const current = ctx.getImageData(0, 0, canvas.width, canvas.height);

  if (!lastImageData) {
    lastImageData = current;
    return;
  }

  let diff = 0, horizontalShift = 0, verticalShift = 0;

  for (let i = 0; i < current.data.length; i += 4) {
    const curr = current.data[i];
    const last = lastImageData.data[i];

    diff += Math.abs(curr - last);

    const pixelIndex = i / 4;
    const x = pixelIndex % canvas.width;

    horizontalShift += (curr - last) * (x - canvas.width / 2);
    verticalShift += (curr - last);
  }

  let msg = null;

  if (diff > 14000000) msg = "user moved rapidly";
  else if (diff > 2000000) msg = "excessive movement detected";
  else if (diff > 1000000) msg = "movement detected";

  if (horizontalShift > 15000000) msg = "user moved right";
  if (horizontalShift < -15000000) msg = "user moved left";
  if (verticalShift > 12000000) msg = "user advanced toward camera";
  if (verticalShift < -12000000) msg = "user moved away from camera";

  if (msg) addToLog(msg);

  lastImageData = current;
}


function addToLog(text) {
  const line = document.createElement("div");
  line.className = "logline";
  line.textContent = `${new Date().toLocaleTimeString()} — ${text}`;

  document.body.appendChild(line);

  const count = document.querySelectorAll(".logline").length;

  const columnWidth = 260;
  const column = Math.floor((count - 1) / 40);
  const row = (count - 1) % 40;

  const x = (column * columnWidth) % window.innerWidth;
  const y = row * 18 + 20;

  line.style.position = "absolute";
  line.style.left = x + "px";
  line.style.top = y + "px";
  line.style.whiteSpace = "nowrap";
  line.style.fontSize = "14px";
  line.style.fontFamily = "monospace";
  line.style.opacity = 0.75;
}


// =============================
// VERSES
// =============================
const VERSES = [
    "Without me they shall bow down under the prisoners, and they shall fall under the slain. For all this his anger is not turned away, but his hand is stretched out still.",
    "Woe unto them that decree unrighteous decrees, and that write grievousness which they have prescribed;",
    "Behold, the hire of the labourers who have reaped down your fields, which is of you kept back by fraud, crieth: and the cries of them which have reaped are entered into the ears of the Lord of sabaoth.",
    "Go to now, ye rich men, weep and howl for your miseries that shall come upon you.",
    "Your riches are corrupted, and your garments are motheaten.",
    "Your gold and silver is cankered; and the rust of them shall be a witness against you, and shall eat your flesh as it were fire. Ye have heaped treasure together for the last days.",
    "Ye have lived in pleasure on the earth, and been wanton; ye have nourished your hearts, as in a day of slaughter.",
    "Ye have condemned and killed the just; and he doth not resist you.",
    "To turn aside the needy from judgment, and to take away the right from the poor of my people, that widows may be their prey, and that they may rob the fatherless!",
    "And what will ye do in the day of visitation, and in the desolation which shall come from far? to whom will ye flee for help? and where will ye leave your glory?",
    "Then said Jesus unto his disciples, Verily I say unto you, That a rich man shall hardly enter into the kingdom of heaven.",
    "And again I say unto you, It is easier for a camel to go through the eye of a needle, than for a rich man to enter into the kingdom of God.",
    " If thou seest the oppression of the poor, and violent perverting of judgment and justice in a province, marvel not at the matter: for he that is higher than the highest regardeth; and there be higher than they.",
    "He that loveth silver shall not be satisfied with silver; nor he that loveth abundance with increase: this is also vanity.",
    "Moreover the profit of the earth is for all: the king himself is served by the field.",
    "The sleep of a labouring man is sweet, whether he eat little or much: but the abundance of the rich will not suffer him to sleep.",
    "Better is a little with righteousness than great revenues without right.",
    "They that trust in their wealth, and boast themselves in the multitude of their riches; none of them can by any means redeem his brother, nor give to God a ransom for him",
    "(For the redemption of their soul is precious, and it ceaseth for ever:) That he should still live for ever, and not see corruption."

];


function unleashVerses() {
  const verse = VERSES[Math.floor(Math.random() * VERSES.length)];

  const el = document.createElement("div");
  el.className = "verse-float";
  el.textContent = verse;

  el.style.top = `${30 + Math.random() * (window.innerHeight - 120)}px`;
  el.style.left = `${30 + Math.random() * (window.innerWidth - 300)}px`;

  document.body.appendChild(el);
}


// =============================
// POPUP LOGIC (FIXED)
// =============================
document.addEventListener("DOMContentLoaded", () => {
  const infoButton = document.getElementById("infoButton");
  const infoPopup = document.getElementById("infoPopup");
  const closePopup = document.getElementById("closePopup");

  infoButton.addEventListener("click", (event) => {
    event.stopPropagation();
    infoPopup.classList.add("show");
  });

  closePopup.addEventListener("click", () => {
    infoPopup.classList.remove("show");
  });

  infoPopup.addEventListener("click", (event) => {
    if (event.target === infoPopup) infoPopup.classList.remove("show");
  });
});
