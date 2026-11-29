/* Gallery page: topic filter (kept in the URL hash) and a lightbox that walks the visible photos. */
(function () {
  "use strict";
  var items = Array.prototype.slice.call(document.querySelectorAll(".g-item"));
  var chips = Array.prototype.slice.call(document.querySelectorAll(".g-chip"));
  var lb = document.getElementById("lb");
  var img = document.getElementById("lb-img");
  var cap = document.getElementById("lb-cap");
  var count = document.getElementById("lb-count");
  var visible = items, current = 0;

  // Photo count on each chip.
  chips.forEach(function (c) {
    var f = c.getAttribute("data-filter");
    var n = f === "all" ? items.length : items.filter(function (it) { return it.getAttribute("data-cat") === f; }).length;
    var s = document.createElement("span");
    s.className = "n"; s.textContent = n;
    c.appendChild(s);
  });

  function setFilter(f) {
    if (!chips.some(function (c) { return c.getAttribute("data-filter") === f; })) f = "all";
    chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c.getAttribute("data-filter") === f)); });
    items.forEach(function (it) { it.classList.toggle("is-off", f !== "all" && it.getAttribute("data-cat") !== f); });
    visible = items.filter(function (it) { return !it.classList.contains("is-off"); });
  }

  chips.forEach(function (c) {
    c.addEventListener("click", function () {
      var f = c.getAttribute("data-filter");
      setFilter(f);
      history.replaceState(null, "", f === "all" ? location.pathname + location.search : "#" + f);
    });
  });
  setFilter(location.hash.slice(1) || "all");

  function show(i) {
    current = (i + visible.length) % visible.length;
    var it = visible[current];
    var a = it.querySelector("a");
    img.src = a.getAttribute("href");
    img.alt = it.querySelector("img").alt;
    cap.textContent = it.querySelector("figcaption").textContent;
    count.textContent = (current + 1) + " / " + visible.length;
    // Warm the cache for the next photo.
    var nx = visible[(current + 1) % visible.length];
    if (nx) { var pre = new Image(); pre.src = nx.querySelector("a").getAttribute("href"); }
  }

  items.forEach(function (it) {
    it.querySelector("a").addEventListener("click", function (e) {
      if (!lb || typeof lb.showModal !== "function") return; // old browser: plain link to the photo
      e.preventDefault();
      show(visible.indexOf(it));
      lb.showModal();
    });
  });

  if (!lb) return;
  document.getElementById("lb-prev").addEventListener("click", function () { show(current - 1); });
  document.getElementById("lb-next").addEventListener("click", function () { show(current + 1); });
  document.getElementById("lb-close").addEventListener("click", function () { lb.close(); });
  lb.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") show(current - 1);
    else if (e.key === "ArrowRight") show(current + 1);
  });
  // Click on the dark area (not the photo or a button) closes.
  lb.addEventListener("click", function (e) {
    if (e.target === lb || e.target.classList.contains("lb-stage")) lb.close();
  });
  lb.addEventListener("close", function () { img.removeAttribute("src"); });

  // Swipe left/right on touch screens.
  var x0 = null;
  lb.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
  });
})();
