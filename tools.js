// Small try-it tools used inside the lessons and on the home page.
// Plain JavaScript, no libraries. Each block looks for its own element and
// does nothing if the page does not have it.

// ---------- 1. Drag to compare two pictures ----------
// The page holds two pictures side by side. This stacks them and adds a handle.
document.querySelectorAll(".reveal").forEach(function (box) {
  const slider = document.createElement("input");     // used by the keyboard and screen readers
  slider.type = "range";
  slider.min = 0;
  slider.max = 100;
  slider.setAttribute("aria-label",
    "Compare: " + box.dataset.left + " on the left, " + box.dataset.right + " on the right");

  const handle = document.createElement("span");
  handle.className = "reveal-handle";
  handle.setAttribute("aria-hidden", "true");

  function show(percent) {
    const value = Math.max(0, Math.min(100, percent));
    slider.value = value;
    slider.setAttribute("aria-valuetext", Math.round(value) + "% " + box.dataset.left);
    box.style.setProperty("--split", value + "%");
  }

  function follow(event) {
    const area = box.getBoundingClientRect();
    show((event.clientX - area.left) / area.width * 100);
  }

  box.addEventListener("pointerdown", function (event) {
    if (event.button !== 0) return;
    box.setPointerCapture(event.pointerId);
    follow(event);
    slider.focus({ preventScroll: true });
    event.preventDefault();
  });
  box.addEventListener("pointermove", function (event) {
    if (box.hasPointerCapture(event.pointerId)) follow(event);
  });
  slider.addEventListener("input", function () { show(Number(slider.value)); });

  ["left", "right"].forEach(function (side) {
    const tag = document.createElement("span");
    tag.className = "reveal-tag " + side;
    tag.textContent = box.dataset[side];
    box.appendChild(tag);
  });
  box.append(slider, handle);
  box.classList.add("on");
  show(50);
});

// ---------- 2. Pixel size (Lesson 2) ----------
const pixelTool = document.getElementById("pixel-tool");
if (pixelTool) {
  const METRES_ACROSS = 250;                          // rough width of the view on the ground
  const sizes = [
    [0, "the original image"],
    [1, "1 m, like very high resolution images"],
    [2.5, "2.5 m, like Cartosat-1"],
    [5.8, "5.8 m, like ResourceSat LISS-IV"],
    [10, "10 m, like Sentinel-2"],
    [15, "15 m"],
    [30, "30 m, like Landsat"]
  ];
  const canvas = pixelTool.querySelector("canvas");
  const pen = canvas.getContext("2d");
  const slider = document.getElementById("pixel-size");
  const small = document.createElement("canvas");
  const photo = new Image();

  function drawPixels() {
    const [metres, label] = sizes[slider.value];
    document.getElementById("pixel-out").textContent = label;
    slider.setAttribute("aria-valuetext", label);
    const w = canvas.width, h = canvas.height;
    // Shrink the picture so that one dot equals one pixel of the chosen size.
    // Halving step by step averages the colours properly.
    let cols = w, rows = h;
    small.width = w;
    small.height = h;
    const smallPen = small.getContext("2d");
    smallPen.drawImage(photo, 120, 60, w, h, 0, 0, w, h);
    if (metres) {
      const wantCols = Math.round(METRES_ACROSS / metres);
      const wantRows = Math.round(METRES_ACROSS * h / w / metres);
      while (cols > wantCols) {
        const nextCols = Math.max(wantCols, Math.ceil(cols / 2));
        const nextRows = Math.max(wantRows, Math.ceil(rows / 2));
        smallPen.globalCompositeOperation = "copy";
        smallPen.drawImage(small, 0, 0, cols, rows, 0, 0, nextCols, nextRows);
        cols = nextCols;
        rows = nextRows;
      }
    }
    pen.imageSmoothingEnabled = false;                // keep the squares sharp
    pen.drawImage(small, 0, 0, cols, rows, 0, 0, w, h);
  }

  photo.onload = function () {
    pixelTool.hidden = false;
    drawPixels();
    slider.addEventListener("input", drawPixels);
  };
  photo.src = pixelTool.dataset.src;
}

// ---------- 3. NDVI calculator (Lesson 3) ----------
function ndvi(red, nir) {
  return (nir - red) / (nir + red);
}

const ndviTool = document.getElementById("ndvi-tool");
if (ndviTool) {
  const red = document.getElementById("ndvi-red");
  const nir = document.getElementById("ndvi-nir");

  function meaning(value) {
    if (value < 0) return "Below zero: usually water, cloud or snow";
    if (value < 0.2) return "Close to zero: bare soil or buildings";
    if (value < 0.5) return "Thin vegetation, or plants under stress";
    return "Healthy, dense plants";
  }

  function colour(value) {                            // background and text colour
    if (value < 0) return ["#1f5f8f", "#ffffff"];
    if (value < 0.2) return ["#cdb98a", "#14262c"];
    if (value < 0.5) return ["#b9cc6a", "#14262c"];
    return ["#1e6b3c", "#ffffff"];
  }

  function drawNdvi() {
    const r = Number(red.value), n = Number(nir.value);
    const value = ndvi(r, n);
    const result = document.getElementById("ndvi-result");
    document.getElementById("ndvi-red-out").textContent = r + "%";
    document.getElementById("ndvi-nir-out").textContent = n + "%";
    document.getElementById("ndvi-sum").textContent = "(" + n + " \u2212 " + r + ") \u00f7 (" + n + " + " + r + ") =";
    document.getElementById("ndvi-value").textContent = value.toFixed(2).replace("-", "\u2212");
    document.getElementById("ndvi-meaning").textContent = meaning(value);
    [result.style.background, result.style.color] = colour(value);
  }

  ndviTool.querySelectorAll("button").forEach(function (button) {
    button.addEventListener("click", function () {
      red.value = button.dataset.red;
      nir.value = button.dataset.nir;
      drawNdvi();
    });
  });
  red.addEventListener("input", drawNdvi);
  nir.addEventListener("input", drawNdvi);
  ndviTool.hidden = false;
  drawNdvi();
}

// ---------- 4. Hillshade (Lesson 6) ----------
// Brightness of a slope: how directly it faces the sun, from 0 to 1.
// slopeEast and slopeNorth say how fast the ground rises towards east and north.
function hillshade(slopeEast, slopeNorth, direction, altitude) {
  const d = direction * Math.PI / 180, a = altitude * Math.PI / 180;
  const sunEast = Math.sin(d) * Math.cos(a);
  const sunNorth = Math.cos(d) * Math.cos(a);
  const sunUp = Math.sin(a);
  const length = Math.sqrt(slopeEast ** 2 + slopeNorth ** 2 + 1);
  return Math.max(0, (sunUp - slopeEast * sunEast - slopeNorth * sunNorth) / length);
}

const shadeTool = document.getElementById("shade-tool");
if (shadeTool) {
  const canvas = shadeTool.querySelector("canvas");
  const pen = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;
  const direction = document.getElementById("sun-dir");
  const altitude = document.getElementById("sun-alt");
  const names = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];

  // The invented ground: gentle bumps, a square mound, a ditch round it, a bank.
  function groundHeight(x, y) {
    const square = Math.max(Math.abs(x - 270), Math.abs(y - 200));
    const mound = 13 / (1 + Math.exp((square - 72) / 7));
    const ditch = -7 * Math.exp(-(((square - 118) / 11) ** 2));
    // The bank runs along the 60 degree direction (from south-west to north-east).
    const t = 60 * Math.PI / 180;
    const across = (x - 625) * Math.cos(t) + (y - 200) * Math.sin(t);
    const bank = 7 * Math.exp(-((across / 9) ** 2));
    const bumps = 2.2 * Math.sin(x / 47) * Math.cos(y / 39) + 1.1 * Math.sin((x + 2 * y) / 31);
    return mound + ditch + bank + bumps;
  }

  const heights = new Float32Array((w + 2) * (h + 2));
  for (let y = 0; y < h + 2; y++) {
    for (let x = 0; x < w + 2; x++) heights[y * (w + 2) + x] = groundHeight(x, y);
  }

  function drawShade() {
    const dir = Number(direction.value), alt = Number(altitude.value);
    const picture = pen.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y + 1) * (w + 2) + x + 1;
        const east = (heights[i + 1] - heights[i - 1]) / 2;
        const north = (heights[i - (w + 2)] - heights[i + (w + 2)]) / 2;   // up the screen is north
        const light = hillshade(east, north, dir, alt);
        const p = (y * w + x) * 4;
        picture.data[p] = 20 + 232 * light;
        picture.data[p + 1] = 38 + 208 * light;
        picture.data[p + 2] = 50 + 170 * light;
        picture.data[p + 3] = 255;
      }
    }
    pen.putImageData(picture, 0, 0);

    // A small sun on a compass circle shows where the light comes from.
    const cx = w - 52, cy = 58, a = dir * Math.PI / 180;
    pen.fillStyle = "rgba(11, 40, 50, 0.85)";
    pen.beginPath(); pen.arc(cx, cy, 42, 0, 7); pen.fill();
    pen.fillStyle = "#ffffff";
    pen.font = "600 15px sans-serif";
    pen.textAlign = "center";
    pen.fillText("N", cx, cy - 12);
    pen.fillStyle = "#e8cf62";
    pen.beginPath(); pen.arc(cx + 32 * Math.sin(a), cy - 32 * Math.cos(a), 8, 0, 7); pen.fill();

    const words = "the " + names[Math.round(dir / 45) % 8] + " (" + dir + "\u00b0)";
    document.getElementById("sun-dir-out").textContent = words;
    document.getElementById("sun-alt-out").textContent = alt + "\u00b0";
    direction.setAttribute("aria-valuetext", words);
  }

  shadeTool.querySelectorAll("button").forEach(function (button) {
    button.addEventListener("click", function () {
      direction.value = button.dataset.dir;
      altitude.value = button.dataset.alt;
      drawShade();
    });
  });
  direction.addEventListener("input", drawShade);
  altitude.addEventListener("input", drawShade);
  shadeTool.hidden = false;
  drawShade();
}
