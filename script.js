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
