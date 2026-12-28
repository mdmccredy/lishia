// Shared shell: national bar, hamburger menu (with "More" docs), footer.
// Each page sets <body data-root="../" data-site="gov.lh"> (root = path back to the portal).
(function () {
  var b = document.body;
  var root = b.getAttribute("data-root") || "./";
  var site = b.getAttribute("data-site") || "gov.lh";
  var here = location.pathname.replace(/index\.html$/, "");

  var sections = [
    { h: "Republic of Lishia", items: [
      ["Home", ""],
      ["Map", "map/"],
    ]},
    { h: "Coming soon", soon: ["Government", "Regions", "News"] },
  ];
  var more = [
    ["World Bible", "docs/world-bible/"],
    ["Update Log", "docs/update-log/"],
    ["Stats & Comparisons", "docs/stats/"],
    ["The People of Lishia", "docs/people/"],
  ];

  function link(label, path) {
    var href = root + path;
    var a = document.createElement("a");
    a.href = href; a.textContent = label;
    var abs = new URL(href, location.href).pathname.replace(/index\.html$/, "");
    if (abs === here) a.setAttribute("aria-current", "page");
    return a;
  }

  var flag = document.createElement("div");
  flag.className = "ls-flag";
  flag.innerHTML = '<i class="g"></i><i class="w"></i><i class="r"></i>';

  var bar = document.createElement("header");
  bar.className = "ls-bar";
  bar.innerHTML =
    '<div class="ls-bar-in">' +
    '<a class="ls-brand" href="' + root + '"><span class="ls-mark" aria-hidden="true"></span>' +
    '<span>Republic of Lishia<small>' + site + '</small></span></a>' +
    '<span class="ls-spacer"></span>' +
    '<button class="ls-menu-btn" aria-label="Open menu" aria-expanded="false"><span></span></button>' +
    "</div>";

  var drawer = document.createElement("div");
  drawer.className = "ls-drawer";
  var panel = document.createElement("nav");
  panel.className = "ls-panel";
  panel.setAttribute("aria-label", "Site menu");
  var close = document.createElement("button");
  close.className = "ls-close"; close.setAttribute("aria-label", "Close menu"); close.textContent = "\u00d7";
  panel.appendChild(close);
  sections.forEach(function (s) {
    var h = document.createElement("h2"); h.textContent = s.h; panel.appendChild(h);
    (s.items || []).forEach(function (it) { panel.appendChild(link(it[0], it[1])); });
    (s.soon || []).forEach(function (t) {
      var sp = document.createElement("span"); sp.className = "soon"; sp.textContent = t; panel.appendChild(sp);
    });
  });
  var moreBox = document.createElement("div"); moreBox.className = "more";
  var mh = document.createElement("h2"); mh.textContent = "More"; moreBox.appendChild(mh);
  more.forEach(function (it) { moreBox.appendChild(link(it[0], it[1])); });
  panel.appendChild(moreBox);
  var scrim = document.createElement("div"); scrim.className = "ls-scrim";
  drawer.appendChild(scrim); drawer.appendChild(panel);

  var btn = bar.querySelector(".ls-menu-btn");
  function setOpen(v) {
    drawer.classList.toggle("open", v);
    btn.setAttribute("aria-expanded", v ? "true" : "false");
    if (v) close.focus(); else btn.focus();
  }
  btn.addEventListener("click", function () { setOpen(true); });
  close.addEventListener("click", function () { setOpen(false); });
  scrim.addEventListener("click", function () { setOpen(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && drawer.classList.contains("open")) setOpen(false); });

  var foot = document.createElement("footer");
  foot.className = "ls-foot";
  foot.innerHTML = "<div>Republic of Lishia \u00b7 a fictional country by Max McCredy \u00b7 \u00a9 2026, all rights reserved</div>";

  b.insertBefore(drawer, b.firstChild);
  b.insertBefore(bar, b.firstChild);
  b.insertBefore(flag, b.firstChild);

  // The site was frozen on 12/28/2026.
  var stop = document.createElement("div");
  stop.className = "ls-stop";
  stop.setAttribute("role", "note");
  stop.textContent = "This website is no longer being updated.";
  b.insertBefore(stop, b.firstChild);
  b.appendChild(foot);
})();
