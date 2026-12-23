// Opens and closes the navigation menu on small screens.
const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".site-nav");

if (toggle && nav) {
  toggle.addEventListener("click", function () {
    const isOpen = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", isOpen);
  });
}

// ---------- Drop-down menus for Lessons and Hands-on ----------
// Each menu is a simple list of [page title, file]. A file of null means
// the page is not ready yet: it is shown greyed out as "coming soon".
const menus = {
  "#path": [
    ["1. Seeing from above", "lessons/01-seeing-from-above.html"],
    ["2. Reading satellite images", "lessons/02-reading-imagery.html"],
    ["3. Cropmarks and vegetation", "lessons/03-cropmarks.html"],
    ["4. Old maps as evidence", "lessons/04-old-maps.html"],
    ["5. Old satellite photographs", "lessons/05-old-satellite-images.html"],
    ["6. Height and terrain", "lessons/06-elevation.html"],
    ["7. Checking on the ground", "lessons/07-ground-truthing.html"],
    ["8. Putting a date on a site", null],
    ["9. Building a site database", "lessons/09-site-database.html"],
    ["10. Ethics and protection", "lessons/10-ethics-and-protection.html"]
  ],
  "#hands-on": [
    ["Google Earth Pro or GeoLibre", "hands-on/globe-viewers.html"],
    ["QGIS basics", "hands-on/qgis-basics.html"],
    ["Georeference an old map", "hands-on/qgis-georeference.html"],
    ["Make an NDVI image", "hands-on/qgis-ndvi.html"],
    ["Explore elevation", "hands-on/qgis-dem.html"]
  ]
};

// Pages inside a folder link to "../index.html", root pages to "index.html".
// The part before "index.html" is the prefix every menu link needs.
const brand = document.querySelector(".brand");
const prefix = brand ? brand.getAttribute("href").replace("index.html", "") : "";

if (nav) {
  for (const section in menus) {
    const topLink = nav.querySelector('a[href$="index.html' + section + '"]');
    if (!topLink) continue;

    const list = document.createElement("ul");
    list.className = "dropdown";

    menus[section].forEach(function (item) {
      const li = document.createElement("li");
      if (item[1]) {
        const a = document.createElement("a");
        a.href = prefix + item[1];
        a.textContent = item[0];
        if (a.pathname === window.location.pathname) {
          a.setAttribute("aria-current", "page");
        }
        li.appendChild(a);
      } else {
        const span = document.createElement("span");
        span.className = "soon";
        span.textContent = item[0] + " (coming soon)";
        li.appendChild(span);
      }
      list.appendChild(li);
    });

    topLink.parentElement.classList.add("has-dropdown");
    topLink.parentElement.appendChild(list);
  }
}

// ---------- Reader's progress ----------
// Lessons marked as done are kept only in this browser (localStorage).
function readDone() {
  try { return JSON.parse(localStorage.getItem("lessons-done")) || []; }
  catch (error) { return []; }
}
function saveDone(list) {
  try { localStorage.setItem("lessons-done", JSON.stringify(list)); }
  catch (error) { /* private browsing: progress is simply not kept */ }
}

const lessons = menus["#path"];
const openLessons = lessons.filter(function (item) { return item[1]; });
const here = lessons.findIndex(function (item) {
  return item[1] && window.location.pathname.endsWith(item[1]);
});

// ---------- Contents list beside the text ----------
const page = document.querySelector(".page");
if (page) {
  const headings = Array.from(page.querySelectorAll("section > h2"));
  const side = document.createElement("aside");
  side.className = "side";

  // On lessons: ten small numbered squares, like the index of a set of map sheets.
  if (window.location.pathname.includes("/lessons/")) {
    const sheets = document.createElement("nav");
    sheets.className = "sheets";
    sheets.setAttribute("aria-label", "All lessons");
    lessons.forEach(function (item, i) {
      const cell = document.createElement(item[1] ? "a" : "span");
      cell.textContent = i + 1;
      cell.title = item[0] + (item[1] ? "" : " (coming soon)");
      if (item[1]) {
        cell.href = prefix + item[1];
        cell.setAttribute("aria-label", "Lesson " + item[0]);
      }
      if (i === here) cell.setAttribute("aria-current", "page");
      sheets.appendChild(cell);
    });
    side.appendChild(sheets);
  }

  if (headings.length > 2) {
    const toc = document.createElement("details");
    toc.className = "toc";
    toc.open = window.matchMedia("(min-width: 1100px)").matches;
    const summary = document.createElement("summary");
    summary.textContent = "Contents";
    const list = document.createElement("ul");

    headings.forEach(function (heading, i) {
      const target = heading.id || heading.parentElement.id || "part-" + (i + 1);
      if (!document.getElementById(target)) heading.id = target;
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = "#" + target;
      a.textContent = heading.textContent;
      li.appendChild(a);
      list.appendChild(li);
    });
    toc.append(summary, list);
    side.appendChild(toc);

    // Highlight the part being read.
    const links = Array.from(list.querySelectorAll("a"));
    function markCurrent() {
      let current = 0;
      headings.forEach(function (heading, i) {
        if (heading.getBoundingClientRect().top < 140) current = i;
      });
      links.forEach(function (a, i) { a.classList.toggle("reading", i === current); });
    }
    window.addEventListener("scroll", markCurrent, { passive: true });
    markCurrent();
  }
  if (side.children.length) {
    page.prepend(side);
    page.classList.add("with-side");
  }
}

// ---------- "Mark this lesson as done" ----------
function showDone() {
  const done = readDone();
  document.querySelectorAll(".sheets a").forEach(function (cell) {
    const isDone = openLessons.some(function (item) {
      return cell.pathname.endsWith(item[1]) && done.includes(item[1]);
    });
    cell.classList.toggle("done", isDone);
  });
}

const doneButton = document.getElementById("mark-done");
if (doneButton && here >= 0) {
  const file = lessons[here][1];
  function label() {
    const isDone = readDone().includes(file);
    doneButton.textContent = isDone ? "Done. Undo?" : "Mark this lesson as done";
    doneButton.classList.toggle("secondary", isDone);
    showDone();
  }
  doneButton.addEventListener("click", function () {
    const done = readDone();
    saveDone(done.includes(file)
      ? done.filter(function (item) { return item !== file; })
      : done.concat(file));
    label();
  });
  doneButton.hidden = false;
  document.getElementById("done-note").hidden = false;
  label();
}
showDone();

// Home page: show progress on the learning path.
const progress = document.getElementById("progress");
if (progress) {
  const done = openLessons.filter(function (item) { return readDone().includes(item[1]); });
  if (done.length) {
    progress.hidden = false;
    progress.textContent = "You have marked " + done.length + " of " + openLessons.length + " open lessons as done.";
    done.forEach(function (item) {
      const card = document.querySelector('.lesson-cards a[href="' + item[1] + '"]');
      const badge = document.createElement("span");
      badge.className = "done-badge";
      badge.textContent = "Done";
      if (card) card.appendChild(badge);
    });
  }
}

// ---------- Glossary: search box and A to Z ----------
const glossary = document.querySelector(".glossary");
if (glossary) {
  // Group each term with its explanation.
  const entries = [];
  Array.from(glossary.children).forEach(function (node) {
    if (node.tagName === "DT") entries.push({ term: node, nodes: [node] });
    else if (entries.length) entries[entries.length - 1].nodes.push(node);
  });

  const box = document.createElement("div");
  box.className = "glossary-tools";
  const label = document.createElement("label");
  label.htmlFor = "glossary-search";
  label.textContent = "Search the glossary";
  const input = document.createElement("input");
  input.type = "search";
  input.id = "glossary-search";
  const count = document.createElement("p");
  count.className = "tool-note";
  count.setAttribute("aria-live", "polite");

  const letters = document.createElement("nav");
  letters.className = "letters";
  letters.setAttribute("aria-label", "A to Z");
  const seen = new Set();
  entries.forEach(function (entry) {
    const letter = entry.term.textContent.trim()[0].toUpperCase();
    if (seen.has(letter)) return;
    seen.add(letter);
    const a = document.createElement("a");
    a.href = "#" + entry.term.id;
    a.textContent = letter;
    letters.appendChild(a);
  });

  function search() {
    const wanted = input.value.trim().toLowerCase();
    let shown = 0;
    entries.forEach(function (entry) {
      const text = entry.nodes.map(function (n) { return n.textContent; }).join(" ").toLowerCase();
      const match = text.includes(wanted);
      entry.nodes.forEach(function (n) { n.hidden = !match; });
      if (match) shown += 1;
    });
    letters.hidden = wanted !== "";
    count.textContent = shown === 0
      ? "No word matches. Try a shorter spelling."
      : shown + (shown === 1 ? " word" : " words");
  }
  input.addEventListener("input", search);
  box.append(label, input, letters, count);
  glossary.before(box);
  search();
}
