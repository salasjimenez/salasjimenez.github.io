/* ─────────────────────────────────────────────────────────────────────────────
   Lógica de la terminal (JavaScript independiente).
   Se incrusta en docs/index.html al compilar (ver src/components/TerminalScript.astro).
   Los datos llegan por <script id="pt-data"> (ver PortfolioData.astro y src/data/*).
   Secciones: 1 Datos · 2 Ajustes · 3 Typewriter · 4 Render · 5 Cursor · 6 Panel de temas
              7 Efectos · 8 Comandos · 9 Ejecución · 10 Ventana/Dock · 11 Arranque
   ───────────────────────────────────────────────────────────────────────────── */
(function () {
  "use strict";

  /* ── 1. Datos ── */
  var DATA = JSON.parse(document.getElementById("pt-data").textContent);
  var D = DATA.D,
    S = DATA.S,
    I = DATA.I,
    THEMES = DATA.THEMES,
    HELP = DATA.HELP,
    GROUPS = DATA.GROUPS;
  var art = DATA.art.join("\n"),
    ALIAS = DATA.alias,
    root = document.documentElement;
  var L = "es";
  function x(a) {
    return Array.isArray(a) ? a[L === "es" ? 0 : 1] : a;
  }
  function s(k) {
    return S[L][k];
  }
  function esc(t) {
    return String(t).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function lsGet(k) {
    try {
      return localStorage.getItem(k);
    } catch (e) {
      return null;
    }
  }
  function lsSet(k, v) {
    try {
      localStorage.setItem(k, v);
    } catch (e) {}
  }
  function lsDel(k) {
    try {
      localStorage.removeItem(k);
    } catch (e) {}
  }

  /* archivos subidos a public/ (certificados, capturas, CV) */
  function slug(t) {
    return String(t)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }
  function indexFiles(list) {
    var m = {};
    list.forEach(function (f) {
      m[f.replace(/\.[^.]+$/, "").toLowerCase()] = f;
    });
    return m;
  }
  var CERTS = indexFiles(DATA.files.certs),
    SHOTS = indexFiles(DATA.files.projects),
    CV = DATA.files.cv;

  var log = document.getElementById("log"),
    inp = document.getElementById("inp"),
    screen = document.getElementById("screen");
  var win = document.getElementById("win"),
    mirror = document.getElementById("mirror"),
    field = document.getElementById("field");
  var sr = document.getElementById("sr"),
    dock = document.getElementById("dock"),
    fx = document.getElementById("fx");
  var toastEl = document.getElementById("toast"),
    conf = document.getElementById("confetti");
  var reduce =
    window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hist = [],
    hi = 0,
    theme = "default",
    names = [];

  /* ── 2. Ajustes guardados: velocidad de escritura, efectos, acento ── */
  var TY = D.typing || { speed: 14, max: 4000 };
  var cfg = { speed: TY.speed, max: TY.max > 0 ? TY.max : 1e9 };
  var savedSpeed = lsGet("speed");
  if (savedSpeed !== null && !isNaN(+savedSpeed)) cfg.speed = +savedSpeed;
  var PRESETS = { slow: 30, normal: 14, fast: 6, instant: 0 };
  function speedLabel(v) {
    return v <= 0 ? s("instant") : v + " " + s("perChar");
  }
  function setSpeed(v) {
    cfg.speed = v;
    lsSet("speed", String(v));
  }

  var FXS = { crt: "fxCrt", glow: "fxGlow", rainbow: "fxRainbow" },
    fxState = { crt: false, glow: false, rainbow: false };
  try {
    var sf = JSON.parse(lsGet("fx") || "{}");
    Object.keys(FXS).forEach(function (k) {
      fxState[k] = !!sf[k];
    });
  } catch (e) {}
  function setFx(name, on) {
    fxState[name] = on;
    root.classList.toggle("fx-" + name, on);
    lsSet("fx", JSON.stringify(fxState));
  }

  var ACCENTS = {
    red: "#ff5c57",
    orange: "#ff9f1c",
    yellow: "#f3f99d",
    green: "#5af78e",
    cyan: "#4cd9f0",
    blue: "#57a0ff",
    purple: "#b86bff",
    pink: "#ff6ac1",
  };
  function hex6(h) {
    h = String(h).trim();
    if (/^#[0-9a-f]{3}$/i.test(h))
      h =
        "#" +
        h
          .slice(1)
          .split("")
          .map(function (c) {
            return c + c;
          })
          .join("");
    return /^#[0-9a-f]{6}$/i.test(h) ? h.toLowerCase() : null;
  }
  function setAccent(h) {
    root.style.setProperty("--green", h);
    lsSet("accent", h);
  }
  function resetAccent() {
    root.style.removeProperty("--green");
    lsDel("accent");
  }

  /* ── 3. Efecto Typewriter: una sola animación a la vez, letra por letra ── */
  var anim = null,
    stick = true;
  function scroll() {
    if (stick) screen.scrollTop = screen.scrollHeight;
  }
  screen.addEventListener(
    "wheel",
    function (e) {
      if (e.deltaY < 0) stick = false;
    },
    { passive: true },
  );
  screen.addEventListener(
    "touchmove",
    function () {
      stick = false;
    },
    { passive: true },
  );
  screen.addEventListener("scroll", function () {
    if (screen.scrollHeight - screen.scrollTop - screen.clientHeight < 24)
      stick = true;
  });

  function finishAnim() {
    if (anim) anim.finish();
  }

  /* Recorre el DOM del bloque: guarda cada texto y oculta iconos/cuadros hasta que les toque aparecer */
  function collect(el) {
    var items = [],
      total = 0,
      n,
      w = document.createTreeWalker(
        el,
        NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
        null,
      );
    while ((n = w.nextNode())) {
      if (n.nodeType === 1) {
        if (n.matches("svg, .tag, .chip, button")) {
          n.style.visibility = "hidden";
          items.push({ el: n });
        }
      } else if (n.nodeValue) {
        items.push({ n: n, s: n.nodeValue });
        total += n.nodeValue.replace(/\s/g, "").length;
        n.nodeValue = "";
      }
    }
    return { items: items, total: total };
  }

  /* typeInto(bloque, callback): escribe letra por letra; el ritmo sale de cfg.speed (ms por letra),
     con tope cfg.max para respuestas largas. Los espacios y saltos de línea no cuestan tiempo. */
  function typeInto(el, done) {
    finishAnim();
    if (reduce || cfg.speed <= 0) {
      if (done) done();
      return;
    }
    var c = collect(el),
      items = c.items;
    if (!c.total) {
      items.forEach(function (it) {
        if (it.el) it.el.style.visibility = "";
      });
      if (done) done();
      return;
    }
    var per = Math.min(cfg.speed, cfg.max / c.total),
      ii = 0,
      ic = 0,
      shown = 0,
      t0 = 0,
      raf = 0,
      over = false;
    var caret = document.createElement("span");
    caret.className = "tw-cur";
    caret.setAttribute("aria-hidden", "true");
    el.insertBefore(caret, el.firstChild);

    function reveal(budget) {
      while (ii < items.length) {
        var it = items[ii];
        if (it.el) {
          it.el.style.visibility = "";
          ii++;
          continue;
        }
        if (budget <= 0) break;
        var str = it.s;
        while (ic < str.length && budget > 0) {
          if (!/\s/.test(str.charAt(ic))) budget--;
          ic++;
        }
        while (ic < str.length && /\s/.test(str.charAt(ic))) ic++;
        it.n.nodeValue = str.slice(0, ic);
        it.n.parentNode.insertBefore(caret, it.n.nextSibling);
        if (ic >= str.length) {
          ii++;
          ic = 0;
        } else break;
      }
    }
    function end() {
      if (over) return;
      over = true;
      cancelAnimationFrame(raf);
      caret.remove();
      anim = null;
      scroll();
      if (done) done();
    }
    function frame(t) {
      if (!t0) t0 = t;
      var want = Math.min(c.total, Math.floor((t - t0) / per));
      if (want > shown) {
        reveal(want - shown);
        shown = want;
        scroll();
      }
      if (shown < c.total) raf = requestAnimationFrame(frame);
      else anim.finish();
    }
    anim = {
      finish: function () {
        if (over) return;
        items.forEach(function (it) {
          if (it.el) it.el.style.visibility = "";
          else it.n.nodeValue = it.s;
        });
        end();
      },
    };
    raf = requestAnimationFrame(frame);
  }

  function add(html, cls, animate, done) {
    var el = document.createElement("div");
    el.className = cls || "out";
    el.innerHTML = html;
    log.appendChild(el);
    scroll();
    if (animate) {
      sr.textContent = el.textContent;
      typeInto(el, done);
    } else if (done) done();
    return el;
  }

  /* ── 4. Piezas de render ── */
  var CC = ["green", "blue", "pink", "yellow", "red"];
  function H(icon, t) {
    return '<span class="h">' + I[icon] + esc(t) + "</span>";
  }
  function tags(list, ci) {
    var col = CC[(ci || 0) % CC.length];
    return (
      '<div class="tags">' +
      list
        .map(function (t, i) {
          return (
            '<span class="tag" style="--i:' +
            i +
            ";--tc:var(--" +
            col +
            ')">' +
            esc(x(t)) +
            "</span>"
          );
        })
        .join("") +
      "</div>"
    );
  }
  function a(href, icon, label) {
    return (
      '<a href="' +
      esc(href) +
      '" target="_blank" rel="noopener">' +
      I[icon] +
      esc(label) +
      "</a>"
    );
  }
  function certLinks(name, verify) {
    var o = "",
      f = CERTS[slug(name)];
    if (f) o += "  " + a("certificados/" + encodeURI(f), "link", s("viewCert"));
    if (verify) o += "  " + a(verify, "shield", s("verify"));
    return o;
  }
  var chipIcon = {
    about: "user",
    skills: "code",
    experience: "brief",
    projects: "folder",
    certificates: "award",
    events: "cal",
    cv: "file",
    contact: "mail",
    github: "git",
    theme: "palette",
    help: "help",
  };
  function chips(list) {
    return (
      '<div class="row">' +
      list
        .map(function (c, i) {
          return (
            '<button type="button" class="chip" data-cmd="' +
            c +
            '" style="--i:' +
            i +
            '">' +
            I[chipIcon[c]] +
            c +
            "</button>"
          );
        })
        .join("") +
      "</div>"
    );
  }
  function pad(str, n) {
    return new Array(Math.max(1, n - str.length + 1)).join(" ");
  }
  function rainbow(t, off) {
    var o = "",
      n = 0,
      lum = root.getAttribute("data-tone") === "light" ? "40%" : "64%";
    for (var i = 0; i < t.length; i++) {
      var ch = t.charAt(i);
      if (/\s/.test(ch)) o += esc(ch);
      else
        o +=
          '<span style="color:hsl(' +
          ((n++ * 16 + off) % 360) +
          ",88%," +
          lum +
          ')">' +
          esc(ch) +
          "</span>";
    }
    return o;
  }
  var tt;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(tt);
    tt = setTimeout(function () {
      toastEl.classList.remove("show");
    }, 2200);
  }
  function copyText(t) {
    function ok() {
      toast(s("copied") + ": " + t);
    }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = t;
      ta.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        ok();
      } catch (e) {}
      ta.remove();
      inp.focus();
    }
    if (navigator.clipboard && navigator.clipboard.writeText)
      navigator.clipboard.writeText(t).then(ok, fallback);
    else fallback();
  }
  function ripple(btn, e) {
    if (reduce) return;
    var r = btn.getBoundingClientRect(),
      sp = document.createElement("span");
    sp.className = "rip";
    var cx = e.clientX || r.left + r.width / 2,
      cy = e.clientY || r.top + r.height / 2;
    sp.style.left = cx - r.left + "px";
    sp.style.top = cy - r.top + "px";
    btn.appendChild(sp);
    setTimeout(function () {
      sp.remove();
    }, 650);
  }

  /* ── 5. Línea de comandos: cursor de bloque + autocompletado fantasma ── */
  function ghostFor(v) {
    if (!v) return "";
    var lv = v.toLowerCase(),
      m = names.filter(function (n) {
        return n !== lv && n.indexOf(lv) === 0 && (n !== "cv" || CV);
      });
    return m.length === 1 ? m[0].slice(v.length) : "";
  }
  function sync() {
    var v = inp.value,
      p = inp.selectionStart == null ? v.length : inp.selectionStart,
      g = p === v.length ? ghostFor(v) : "";
    mirror.innerHTML =
      esc(v.slice(0, p)) +
      '<span class="cur">' +
      (g ? esc(g.charAt(0)) : esc(v.charAt(p)) || "&nbsp;") +
      "</span>" +
      (g
        ? '<span class="ghost">' + esc(g.slice(1)) + "</span>"
        : esc(v.slice(p + 1)));
  }
  ["input", "keyup", "click", "select"].forEach(function (ev) {
    inp.addEventListener(ev, sync);
  });
  document.addEventListener("selectionchange", function () {
    if (document.activeElement === inp) sync();
  });
  inp.addEventListener("focus", function () {
    field.classList.remove("off");
    sync();
  });
  inp.addEventListener("blur", function () {
    field.classList.add("off");
  });

  /* ── 6. Temas y panel de apariencia ── */
  function findTheme(id) {
    return THEMES.filter(function (t) {
      return t.id === id;
    })[0];
  }
  function setThemeAttrs(id) {
    var t = findTheme(id);
    if (id === "default") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", id);
    root.setAttribute("data-tone", t && t.tone === "light" ? "light" : "dark");
  }
  function applyTheme(id) {
    theme = id;
    setThemeAttrs(id);
    lsSet("theme", id);
    markPanel();
  }

  var tp = document.getElementById("tp"),
    tpGrid = document.getElementById("tp-grid"),
    tpOpen = false;
  var tpSpeed = document.getElementById("tp-speed"),
    tpOut = document.getElementById("tp-speed-out"),
    tpAccent = document.getElementById("tp-accent");
  function markPanel() {
    tpGrid.querySelectorAll(".sw").forEach(function (b) {
      b.setAttribute(
        "aria-pressed",
        b.getAttribute("data-th") === theme ? "true" : "false",
      );
    });
  }
  function buildPanel() {
    document.getElementById("tp-title").textContent = s("pTitle");
    document.getElementById("tp-h-themes").textContent = s("pThemes");
    document.getElementById("tp-h-fx").textContent = s("pFx");
    document.getElementById("tp-h-accent").textContent = s("pAccent");
    document.getElementById("tp-h-speed").textContent = s("pSpeed");
    document.getElementById("tp-close").setAttribute("aria-label", s("pClose"));
    document.getElementById("tp-random").textContent = s("pRandom");
    document.getElementById("tp-accent-reset").textContent = s("pReset");
    tpGrid.innerHTML = THEMES.map(function (t, i) {
      var c = t.c;
      return (
        '<button type="button" class="sw" data-th="' +
        t.id +
        '" aria-pressed="false" style="--i:' +
        i +
        ";--b:" +
        c[0] +
        ";--c0:" +
        c[1] +
        ";--c1:" +
        c[2] +
        ";--c2:" +
        c[3] +
        ";--c3:" +
        c[4] +
        ";--c4:" +
        c[5] +
        '">' +
        '<span class="pv"><i style="width:44%;background:var(--c1)"></i><i style="width:80%;background:var(--c0)"></i><i style="width:62%;background:var(--c2)"></i><i style="width:36%;background:var(--c3)"></i></span>' +
        '<span class="nm">' +
        esc(x(t.label)) +
        "</span></button>"
      );
    }).join("");
    document.getElementById("tp-fx").innerHTML = Object.keys(FXS)
      .map(function (k) {
        return (
          '<label class="tg"><input type="checkbox" data-fx="' +
          k +
          '"' +
          (fxState[k] ? " checked" : "") +
          "><span>" +
          esc(s(FXS[k])) +
          "</span></label>"
        );
      })
      .join("");
    document.getElementById("tp-presets").innerHTML = Object.keys(PRESETS)
      .map(function (k) {
        return (
          '<button type="button" class="pb" data-sp="' +
          PRESETS[k] +
          '" aria-pressed="' +
          (cfg.speed === PRESETS[k]) +
          '">' +
          k +
          "</button>"
        );
      })
      .join("");
    tpSpeed.value = Math.min(60, cfg.speed);
    tpOut.textContent = speedLabel(cfg.speed);
    var cur = hex6(getComputedStyle(root).getPropertyValue("--green"));
    if (cur) tpAccent.value = cur;
    markPanel();
  }
  function openPanel() {
    buildPanel();
    tp.classList.add("open");
    tp.setAttribute("aria-hidden", "false");
    tpOpen = true;
    setTimeout(function () {
      var b =
        tpGrid.querySelector('.sw[aria-pressed="true"]') ||
        tpGrid.querySelector(".sw");
      if (b) b.focus({ preventScroll: true });
    }, 60);
  }
  function closePanel() {
    if (!tpOpen) return;
    tp.classList.remove("open");
    tp.setAttribute("aria-hidden", "true");
    tpOpen = false;
    setThemeAttrs(theme);
    inp.focus({ preventScroll: true });
  }
  tpGrid.addEventListener("click", function (e) {
    var b = e.target.closest(".sw");
    if (b) applyTheme(b.getAttribute("data-th"));
  });
  tpGrid.addEventListener("pointerover", function (e) {
    if (e.pointerType !== "mouse") return;
    var b = e.target.closest(".sw");
    if (b) setThemeAttrs(b.getAttribute("data-th"));
  });
  tpGrid.addEventListener("pointerleave", function () {
    setThemeAttrs(theme);
  });
  document.getElementById("tp-fx").addEventListener("change", function (e) {
    var k = e.target.getAttribute("data-fx");
    if (k) setFx(k, e.target.checked);
  });
  tpSpeed.addEventListener("input", function () {
    setSpeed(+tpSpeed.value);
    tpOut.textContent = speedLabel(cfg.speed);
    document.querySelectorAll("#tp-presets .pb").forEach(function (b) {
      b.setAttribute(
        "aria-pressed",
        String(+b.getAttribute("data-sp") === cfg.speed),
      );
    });
  });
  document.getElementById("tp-presets").addEventListener("click", function (e) {
    var b = e.target.closest(".pb");
    if (!b) return;
    setSpeed(+b.getAttribute("data-sp"));
    tpSpeed.value = Math.min(60, cfg.speed);
    tpOut.textContent = speedLabel(cfg.speed);
    document.querySelectorAll("#tp-presets .pb").forEach(function (p) {
      p.setAttribute("aria-pressed", String(p === b));
    });
  });
  tpAccent.addEventListener("input", function () {
    setAccent(tpAccent.value);
  });
  document
    .getElementById("tp-accent-reset")
    .addEventListener("click", function () {
      resetAccent();
      var cur = hex6(getComputedStyle(root).getPropertyValue("--green"));
      if (cur) tpAccent.value = cur;
    });
  document.getElementById("tp-random").addEventListener("click", function () {
    randomTheme();
  });
  document.getElementById("tp-close").addEventListener("click", closePanel);
  tp.addEventListener("click", function (e) {
    if (e.target === tp) closePanel();
  });
  function randomTheme() {
    var others = THEMES.filter(function (t) {
      return t.id !== theme;
    });
    var t = others[Math.floor(Math.random() * others.length)];
    applyTheme(t.id);
    return t;
  }

  /* ── 7. Efectos: matrix y confeti ── */
  var mx = 0;
  function matrixStop(say) {
    if (!mx) return;
    cancelAnimationFrame(mx);
    mx = 0;
    fx.classList.remove("on");
    setTimeout(function () {
      var c = fx.getContext("2d");
      c.clearRect(0, 0, fx.width, fx.height);
    }, 650);
    if (say) add(s("mxOff"), "out");
  }
  function matrixStart() {
    var c = fx,
      ctx = c.getContext("2d"),
      size = 15,
      last = 0;
    c.width = c.offsetWidth;
    c.height = c.offsetHeight;
    var cols = Math.ceil(c.width / size),
      heads = [],
      chars = "01アイウエオカキクケコサシスセソ{}[]<>/=+*$#";
    for (var i = 0; i < cols; i++) heads[i] = Math.random() * -40;
    c.classList.add("on");
    function frame(t) {
      mx = requestAnimationFrame(frame);
      if (t - last < 60) return;
      last = t;
      var col =
        getComputedStyle(root).getPropertyValue("--green").trim() || "#5af78e";
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.font = size + "px monospace";
      ctx.fillStyle = col;
      for (var i = 0; i < cols; i++) {
        for (var j = 0; j < 12; j++) {
          var y = (heads[i] - j) * size;
          if (y < -size || y > c.height + size) continue;
          ctx.globalAlpha = Math.max(0, 1 - j / 12);
          ctx.fillText(
            chars.charAt(Math.floor(Math.random() * chars.length)),
            i * size,
            y,
          );
        }
        heads[i] += 1;
        if (heads[i] * size > c.height + 12 * size && Math.random() > 0.96)
          heads[i] = Math.random() * -10;
      }
      ctx.globalAlpha = 1;
    }
    mx = requestAnimationFrame(frame);
  }
  function confetti() {
    if (reduce) return;
    var ctx = conf.getContext("2d"),
      cs = getComputedStyle(root),
      P = [],
      t0 = 0,
      i;
    conf.width = innerWidth;
    conf.height = innerHeight;
    var cols = ["--green", "--blue", "--pink", "--yellow", "--red"].map(
      function (v) {
        return cs.getPropertyValue(v).trim() || "#fff";
      },
    );
    for (i = 0; i < 150; i++)
      P.push({
        x: innerWidth / 2 + (Math.random() - 0.5) * 180,
        y: innerHeight * 0.55,
        vx: (Math.random() - 0.5) * 15,
        vy: -(Math.random() * 13 + 5),
        r: Math.random() * 5 + 3,
        rot: Math.random() * 6,
        vr: (Math.random() - 0.5) * 0.4,
        c: cols[i % cols.length],
      });
    function f(t) {
      if (!t0) t0 = t;
      ctx.clearRect(0, 0, conf.width, conf.height);
      var alive = false;
      P.forEach(function (p) {
        p.vy += 0.34;
        p.vx *= 0.995;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        if (p.y < conf.height + 20) alive = true;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.c;
        ctx.globalAlpha = Math.max(0, 1 - (t - t0) / 3200);
        ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
        ctx.restore();
      });
      if (alive && t - t0 < 3200) requestAnimationFrame(f);
      else ctx.clearRect(0, 0, conf.width, conf.height);
    }
    requestAnimationFrame(f);
  }

  /* ── 8. Comandos ── */
  function ghRender(u, repos) {
    var user = D.github.replace(/\/+$/, "").split("/").pop();
    var o =
      H("git", "github.com/" + user) +
      "\n" +
      '<span class="y">' +
      s("ghRepos") +
      '</span> <span class="n">' +
      (Number(u.public_repos) || 0) +
      '</span>   <span class="y">' +
      s("ghFollowers") +
      '</span> <span class="n">' +
      (Number(u.followers) || 0) +
      "</span>\n\n" +
      '<span class="y">' +
      I.folder +
      s("ghLatest") +
      "</span>";
    (Array.isArray(repos) ? repos : []).slice(0, 6).forEach(function (r) {
      var url = /^https:\/\/github\.com\//.test(r.html_url || "")
        ? r.html_url
        : D.github;
      o +=
        '\n  <span class="g">▸</span> ' +
        a(url, "link", String(r.name || "")) +
        ' <span class="d">' +
        (r.language ? "· " + esc(r.language) + " " : "") +
        "· ★ " +
        (Number(r.stargazers_count) || 0) +
        "</span>" +
        (r.description
          ? '\n     <span class="d">' +
            esc(String(r.description).slice(0, 80)) +
            "</span>"
          : "");
    });
    return o;
  }
  var FILES = [
    ["about.md", "about"],
    ["skills.md", "skills"],
    ["experience.md", "experience"],
    ["projects.md", "projects"],
    ["certificates.md", "certificates"],
    ["events.md", "events"],
    ["contact.md", "contact"],
    ["github.url", "github"],
    ["cv.pdf", "cv"],
  ];
  var GCLASS = { main: "k", look: "h", fun: "y", sys: "g" };

  var C = {
    help: function () {
      var o = H("help", s("cmds")),
        gi = 0;
      Object.keys(GROUPS).forEach(function (g) {
        o +=
          '\n\n<span class="cc' +
          (gi++ % 5) +
          '">' +
          I.tool +
          esc(x(GROUPS[g])) +
          "</span>";
        HELP.filter(function (r) {
          return r[0] === g && (!r[4] || CV);
        }).forEach(function (r) {
          o +=
            '\n  <span class="' +
            GCLASS[g] +
            '">' +
            I[r[2]] +
            r[1] +
            "</span>" +
            pad(r[1], 15) +
            x(r[3]);
        });
      });
      return o + '\n\n<span class="d">' + s("tip2") + "</span>";
    },
    about: function () {
      return (
        H("user", D.nombre) +
        "\n" +
        esc(x(D.rol)) +
        " · " +
        esc(x(D.exp)) +
        ".\n\n" +
        '<span class="y">' +
        I.cap +
        s("edu") +
        "</span>  " +
        esc(x(D.edu)) +
        "\n" +
        '<span class="y">' +
        I.pin +
        s("loc") +
        "</span>  " +
        esc(D.lugar) +
        "\n" +
        '<span class="y">' +
        I.globe +
        s("lang") +
        "</span>  " +
        esc(x(D.langs)) +
        "\n\n" +
        '<span class="y">' +
        I.code +
        s("int") +
        "</span>" +
        tags(D.interests, 2)
      );
    },
    skills: function () {
      return D.skills
        .map(function (g, gi) {
          return (
            '<span class="cc' +
            (gi % 5) +
            '">' +
            I[g[1]] +
            esc(x(g[0])) +
            "</span>" +
            tags(g[2], gi)
          );
        })
        .join("");
    },
    experience: function () {
      var bar = '<span class="d">│</span>';
      return D.experience
        .map(function (e, i) {
          var o =
            '<span class="cc' +
            (i % 5) +
            '">●</span> <span class="h">' +
            esc(x(e.r)) +
            "</span>\n" +
            bar +
            '  <span class="k">' +
            esc(e.o) +
            '</span> <span class="d">·</span> <span class="n">' +
            esc(x(e.d)) +
            "</span>";
          if (e.note)
            o += "\n" + bar + '  <span class="d">' + esc(x(e.note)) + "</span>";
          if (e.wins && e.wins.length)
            o +=
              "\n" +
              bar +
              '  <span class="y">' +
              s("wins") +
              "</span>\n" +
              e.wins
                .map(function (w) {
                  return bar + '  <span class="g">▸</span> ' + esc(x(w));
                })
                .join("\n");
          return o;
        })
        .join("\n" + bar + "\n");
    },
    projects: function () {
      return (
        D.projects
          .map(function (p, i) {
            var o =
              '<span class="cc' +
              (i % 5) +
              '">' +
              I.folder +
              '</span><span class="n">' +
              p.y +
              '</span>  <span class="cc' +
              (i % 5) +
              '">' +
              esc(p.n) +
              "</span>";
            if (p.d) o += '\n     <span class="d">' + esc(x(p.d)) + "</span>";
            var links = [],
              shot = SHOTS[slug(p.n)];
            if (p.u) links.push(a(p.u, "play", s("demo")));
            if (p.r) links.push(a(p.r, "git", s("repo")));
            if (shot)
              links.push(a("proyectos/" + encodeURI(shot), "image", s("shot")));
            if (links.length) o += "\n     " + links.join("  ");
            return o;
          })
          .join("\n") +
        "\n\n" +
        a(D.github, "git", s("more"))
      );
    },
    certificates: function () {
      return D.certificates
        .map(function (g, gi) {
          return (
            '<span class="cc' +
            (gi % 5) +
            '">' +
            I.award +
            esc(g[0]) +
            "</span>\n" +
            g[1]
              .map(function (c) {
                return (
                  '  <span class="g">' +
                  I.check +
                  "</span>" +
                  esc(c[0]) +
                  ' <span class="n">· ' +
                  c[1] +
                  "</span>" +
                  certLinks(c[0], c[2])
                );
              })
              .join("\n")
          );
        })
        .join("\n\n");
    },
    events: function () {
      return (
        '<span class="y">' +
        I.cal +
        s("ev") +
        "</span>\n" +
        D.events
          .map(function (e) {
            return (
              '  <span class="n">' +
              e[0] +
              "</span>  " +
              esc(L === "es" ? e[1] : e[2]) +
              certLinks(e[1], e[3])
            );
          })
          .join("\n")
      );
    },
    cv: function () {
      if (!CV) return s("cvNone");
      return (
        '<span class="y">' +
        I.file +
        'CV</span>  <a href="cv/' +
        encodeURI(CV) +
        '" target="_blank" rel="noopener" download>' +
        I.download +
        s("cvDl") +
        "</a>"
      );
    },
    contact: function () {
      var cp = function (t) {
        return (
          '<button type="button" class="chip mini" data-copy="' +
          esc(t) +
          '">' +
          s("copy") +
          "</button>"
        );
      };
      var o =
        '<span class="y">' +
        I.mail +
        'Email</span>     <a href="mailto:' +
        D.email +
        '">' +
        esc(D.email) +
        "</a>" +
        cp(D.email) +
        "\n" +
        '<span class="y">' +
        I.phone +
        'WhatsApp</span>  <a href="' +
        D.wa +
        '" target="_blank" rel="noopener">' +
        D.phone +
        "</a>" +
        cp(D.phone) +
        "\n" +
        '<span class="y">' +
        I.git +
        'GitHub</span>    <a href="' +
        D.github +
        '" target="_blank" rel="noopener">github.com/salasjimenez</a>';
      if (D.links.linkedin)
        o +=
          '\n<span class="y">' +
          I.linkedin +
          "LinkedIn</span>  " +
          a(
            D.links.linkedin,
            "link",
            D.links.linkedin.replace(/^https?:\/\/(www\.)?/, ""),
          );
      if (D.links.credly)
        o +=
          '\n<span class="y">' +
          I.shield +
          "Credly</span>    " +
          a(
            D.links.credly,
            "link",
            D.links.credly.replace(/^https?:\/\/(www\.)?/, ""),
          );
      return (
        o +
        '\n<span class="y">' +
        I.pin +
        s("place") +
        "</span>   " +
        esc(D.lugar)
      );
    },
    github: function () {
      var user = D.github.replace(/\/+$/, "").split("/").pop(),
        api = "https://api.github.com/users/" + encodeURIComponent(user);
      var el = add('<span class="y spin">⠋</span> ' + s("gh"), "out"),
        fr = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"],
        n = 0;
      var iv = setInterval(function () {
        el.innerHTML =
          '<span class="y spin">' + fr[++n % fr.length] + "</span> " + s("gh");
        scroll();
      }, 80);
      Promise.all([fetch(api), fetch(api + "/repos?sort=updated&per_page=6")])
        .then(function (rs) {
          if (!rs[0].ok || !rs[1].ok) throw new Error("api");
          return Promise.all([rs[0].json(), rs[1].json()]);
        })
        .then(function (r) {
          clearInterval(iv);
          el.innerHTML = ghRender(r[0], r[1]);
          sr.textContent = el.textContent;
          typeInto(el);
        })
        .catch(function () {
          clearInterval(iv);
          el.innerHTML = '<span class="y">✖</span> ' + s("ghErr");
        });
      return null;
    },
    neofetch: function () {
      var kv = function (k, v) {
        return (
          '<span class="y">' +
          esc(k) +
          '</span><span class="d">:</span> ' +
          esc(v)
        );
      };
      var up = Math.round(performance.now() / 1000),
        upS = up < 60 ? up + "s" : Math.floor(up / 60) + "m " + (up % 60) + "s";
      var logo = [
        "  ╭──────────────╮",
        "  │ ● ● ●        │",
        "  │ $ ./portfolio│",
        "  │ █            │",
        "  ╰──────────────╯",
      ];
      var pal = ["red", "yellow", "green", "blue", "pink"]
        .map(function (c) {
          return '<span style="color:var(--' + c + ')">███</span>';
        })
        .join("");
      var info = [
        '<span class="h">' +
          ALIAS.toLowerCase() +
          '</span><span class="d">@</span><span class="h">portafolio</span>',
        '<span class="d">' + new Array(24).join("─") + "</span>",
        kv(s("nfRole"), x(D.rol)),
        kv(s("nfExp"), x(D.exp)),
        kv(s("nfStack"), "Angular · Vue · Kubernetes · Terraform · GCP · AWS"),
        kv(s("nfLoc"), D.lugar),
        kv(s("nfLang"), L.toUpperCase()),
        kv(s("nfTheme"), theme),
        kv(s("nfShell"), "zsh · Astro"),
        kv(s("nfUp"), upS),
        pal,
      ];
      var rows = [],
        n = Math.max(logo.length, info.length),
        blank = new Array(21).join(" ");
      for (var i = 0; i < n; i++)
        rows.push(
          '<span class="g">' +
            (logo[i] || blank) +
            "</span>  " +
            (info[i] || ""),
        );
      return '<div class="nf">' + rows.join("\n") + "</div>";
    },
    matrix: function () {
      if (mx) {
        matrixStop(true);
        return null;
      }
      if (reduce) return s("mxReduce");
      matrixStart();
      return s("mxOn");
    },
    theme: function (arg) {
      if (!arg) {
        openPanel();
        return (
          H("palette", s("themeNow") + ": " + theme) +
          "\n" +
          s("panelOpen") +
          tags(
            THEMES.map(function (t) {
              return t.id;
            }),
            2,
          ) +
          '<span class="d">' +
          s("themeUse") +
          "</span>"
        );
      }
      var ids = THEMES.map(function (t) {
          return t.id;
        }),
        t;
      if (arg === "random") t = randomTheme();
      else if (arg === "next" || arg === "prev") {
        var i = ids.indexOf(theme) + (arg === "next" ? 1 : -1 + ids.length);
        t = THEMES[i % ids.length];
        applyTheme(t.id);
      } else {
        t = findTheme(arg);
        if (!t) return s("themeBad") + " " + s("themeUse");
        applyTheme(t.id);
      }
      return (
        '<span class="g">✔</span> ' +
        s("themeSet") +
        ' <span class="y">' +
        t.id +
        "</span> · " +
        esc(x(t.label)) +
        "."
      );
    },
    speed: function (arg) {
      if (!arg)
        return (
          H("play", s("speedNow") + ": " + speedLabel(cfg.speed)) +
          "\n" +
          Object.keys(PRESETS)
            .map(function (k) {
              return (
                '  <span class="k">' +
                k +
                "</span>" +
                pad(k, 10) +
                speedLabel(PRESETS[k])
              );
            })
            .join("\n") +
          '\n<span class="d">' +
          s("speedUse") +
          "</span>"
        );
      var v = PRESETS.hasOwnProperty(arg)
        ? PRESETS[arg]
        : /^\d+$/.test(arg)
          ? +arg
          : -1;
      if (v < 0 || v > 200) return s("speedBad") + " " + s("speedUse");
      setSpeed(v);
      return (
        '<span class="g">✔</span> ' +
        s("speedSet") +
        ' <span class="y">' +
        speedLabel(v) +
        "</span>"
      );
    },
    fx: function (arg, rest) {
      var p = rest.toLowerCase().split(/\s+/),
        name = p[0],
        mode = p[1];
      if (!name)
        return (
          H("code", s("pFx")) +
          "\n" +
          Object.keys(FXS)
            .map(function (k) {
              return (
                '  <span class="k">' +
                k +
                "</span>" +
                pad(k, 10) +
                (fxState[k]
                  ? '<span class="g">' + s("on") + "</span>"
                  : '<span class="d">' + s("off") + "</span>")
              );
            })
            .join("\n") +
          '\n<span class="d">' +
          s("fxUse") +
          "</span>"
        );
      if (!FXS[name]) return s("fxBad") + " " + s("fxUse");
      var on = mode === "on" ? true : mode === "off" ? false : !fxState[name];
      setFx(name, on);
      return (
        '<span class="g">✔</span> ' +
        esc(s(FXS[name])) +
        ': <span class="y">' +
        s(on ? "on" : "off") +
        "</span>"
      );
    },
    accent: function (arg) {
      if (!arg) return s("accentUse");
      if (arg === "reset") {
        resetAccent();
        return '<span class="g">✔</span> ' + s("accentReset");
      }
      var h = hex6(ACCENTS[arg] || arg);
      if (!h) return s("accentBad") + " " + s("accentUse");
      setAccent(h);
      return (
        '<span class="g">✔</span> ' +
        s("accentSet") +
        ' <span style="color:' +
        h +
        '">' +
        h +
        "</span>"
      );
    },
    lang: function (arg) {
      if (arg === "es" || arg === "en") {
        setLang(arg, true);
        return null;
      }
      return s("langNow");
    },
    lolcat: function (arg, rest) {
      return rainbow(rest || D.nombre, Math.floor(Math.random() * 360));
    },
    cowsay: function (arg, rest) {
      var t = (rest || s("cowDef")).slice(0, 38),
        bar = new Array(t.length + 3).join("_"),
        dash = new Array(t.length + 3).join("-");
      return (
        '<div class="nf cc2">' +
        " " +
        bar +
        "\n&lt; " +
        esc(t) +
        " &gt;\n " +
        dash +
        "\n        \\   ^__^\n         \\  (oo)\\_______\n            (__)\\       )\\/\\\n                ||----w |\n                ||     ||</div>"
      );
    },
    fortune: function () {
      var f = D.fortunes[Math.floor(Math.random() * D.fortunes.length)];
      return (
        '<span class="cc2">“</span>' + esc(x(f)) + '<span class="cc2">”</span>'
      );
    },
    confetti: function () {
      confetti();
      return '<span class="y">🎉</span> ' + rainbow("Confetti!", 40);
    },
    hire: function () {
      confetti();
      return '<span class="h">' + s("hire") + "</span>\n\n" + C.contact();
    },
    ls: function () {
      var f = FILES.filter(function (r) {
        return r[1] !== "cv" || CV;
      });
      return f
        .map(function (r, i) {
          return '<span class="cc' + (i % 5) + '">' + r[0] + "</span>";
        })
        .join("   ");
    },
    cat: function (arg) {
      if (!arg) return "cat: " + s("lsNone");
      var f = FILES.filter(function (r) {
        return r[0] === arg && (r[1] !== "cv" || CV);
      })[0];
      return f ? C[f[1]]() : "cat: " + esc(arg) + ": " + s("lsNone");
    },
    open: function (arg) {
      if (!arg) return s("openUse");
      var map = {
        github: D.github,
        whatsapp: D.wa,
        email: "mailto:" + D.email,
        linkedin: D.links.linkedin,
        credly: D.links.credly,
        cv: CV ? "cv/" + encodeURI(CV) : null,
      };
      if (!map.hasOwnProperty(arg)) return s("openUse");
      if (!map[arg]) return s("openNone") + " " + esc(arg) + ".";
      if (/^mailto:/.test(map[arg])) location.href = map[arg];
      else window.open(map[arg], "_blank", "noopener");
      return s("opening") + ' <span class="y">' + esc(arg) + "</span>…";
    },
    banner: function () {
      return '<pre class="art" style="margin:0">' + esc(art) + "</pre>";
    },
    history: function () {
      return hist.length
        ? hist
            .map(function (h, i) {
              return '  <span class="n">' + (i + 1) + "</span>  " + esc(h);
            })
            .join("\n")
        : s("histEmpty");
    },
    echo: function (arg, rest) {
      return esc(rest);
    },
    date: function () {
      return (
        '<span class="n">' +
        new Date().toLocaleString(L === "es" ? "es-PE" : "en-US", {
          dateStyle: "full",
          timeStyle: "medium",
        }) +
        "</span>"
      );
    },
    pwd: function () {
      return "/home/visitante/portafolio";
    },
    whoami: function () {
      return s("who");
    },
    sudo: function () {
      return '<span class="y">' + s("sudo") + "</span>";
    },
    rm: function () {
      return '<span class="y">' + s("rm") + "</span>";
    },
    clear: function () {
      log.innerHTML = "";
      intro(false);
      return null;
    },
  };
  names = Object.keys(C).filter(function (n) {
    return n !== "sudo" && n !== "rm";
  });

  /* ── 9. Ejecución: un solo comando y una sola animación a la vez ── */
  var PS =
    '<span class="ps"><b>' +
    ALIAS.toLowerCase() +
    "</b><i>@</i>portafolio <i>~</i> %</span>";
  function run(raw) {
    finishAnim();
    stick = true;
    var tokens = raw.trim().split(/\s+/),
      cmd = (tokens[0] || "").toLowerCase(),
      args = tokens.slice(1),
      rest = args.join(" ");
    add(PS + " <span>" + esc(raw) + "</span>", "out");
    if (!cmd) return;
    hist.push(raw);
    hi = hist.length;
    document.querySelectorAll(".chip[data-cmd]").forEach(function (c) {
      c.classList.toggle("on", c.getAttribute("data-cmd") === cmd);
    });
    if (C.hasOwnProperty(cmd)) {
      var r = C[cmd](args[0] ? args[0].toLowerCase() : undefined, rest, args);
      if (r !== null && r !== undefined) add(r, "out", true);
    } else
      add(
        "zsh: " +
          s("nf") +
          ': <span class="y">' +
          esc(cmd) +
          "</span>. " +
          s("seeHelp") +
          ' <span class="k">help</span> ' +
          s("toSee"),
        "out",
        true,
      );
  }

  /* Escribe el comando en la línea del prompt (letra por letra) y luego lo ejecuta. */
  var pending = null;
  function settle() {
    finishAnim();
    if (pending) {
      var p = pending;
      pending = null;
      clearTimeout(p.timer);
      inp.value = "";
      sync();
      run(p.cmd);
      finishAnim();
    }
  }
  function typeCmd(cmd) {
    settle();
    if (reduce || cfg.speed <= 0) {
      run(cmd);
      return;
    }
    var step = Math.max(22, Math.min(70, cfg.speed * 3)),
      i = 0,
      p = (pending = { cmd: cmd, timer: 0 });
    inp.value = "";
    (function tick() {
      if (pending !== p) return;
      inp.value = cmd.slice(0, i);
      sync();
      if (i++ < cmd.length) p.timer = setTimeout(tick, step);
      else
        p.timer = setTimeout(function () {
          if (pending !== p) return;
          pending = null;
          inp.value = "";
          sync();
          run(cmd);
        }, 160);
    })();
  }

  inp.addEventListener("keydown", function (e) {
    if (pending) settle();
    if (e.key === "Enter") {
      var v = inp.value;
      inp.value = "";
      sync();
      run(v);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (hi > 0) {
        inp.value = hist[--hi];
        sync();
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      inp.value = hi < hist.length - 1 ? hist[++hi] : ((hi = hist.length), "");
      sync();
    } else if (
      e.key === "ArrowRight" &&
      inp.selectionStart === inp.value.length
    ) {
      var g = ghostFor(inp.value);
      if (g) {
        e.preventDefault();
        inp.value += g;
        sync();
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      var m = names.filter(function (n) {
        return n.indexOf(inp.value.toLowerCase()) === 0 && (n !== "cv" || CV);
      });
      if (m.length === 1) {
        inp.value = m[0];
        sync();
      }
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      C.clear();
    } else finishAnim();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (tpOpen) closePanel();
    else {
      settle();
      matrixStop(true);
    }
  });
  screen.addEventListener("click", function (e) {
    var chip = e.target.closest && e.target.closest(".chip");
    if (chip) ripple(chip, e);
    var cp = e.target.closest && e.target.closest("[data-copy]");
    if (cp) {
      copyText(cp.getAttribute("data-copy"));
      return;
    }
    var b = e.target.closest && e.target.closest("[data-cmd]");
    if (b) {
      typeCmd(b.getAttribute("data-cmd"));
      inp.focus();
      return;
    }
    if (!window.getSelection().toString()) inp.focus();
  });

  /* ── 10. Ventana: limpiar, minimizar al dock, maximizar, arrastrar; dock con lupa ── */
  var pos = { x: 0, y: 0 },
    MB = 30;
  function applyPos() {
    win.style.setProperty("--dx", pos.x + "px");
    win.style.setProperty("--dy", pos.y + "px");
  }
  function setGone(g) {
    win.classList.toggle("gone", g);
    dock.classList.toggle("closed", g);
    if (g) win.setAttribute("inert", "");
    else {
      win.removeAttribute("inert");
      setTimeout(function () {
        inp.focus({ preventScroll: true });
      }, 60);
    }
  }
  function toggleMax() {
    win.classList.toggle("max");
  }
  document.getElementById("b-close").onclick = function () {
    settle();
    C.clear();
    inp.focus();
  };
  document.getElementById("b-min").onclick = function () {
    setGone(true);
  };
  document.getElementById("b-max").onclick = toggleMax;

  var bar = document.querySelector(".bar"),
    drag = null;
  bar.addEventListener("pointerdown", function (e) {
    if (
      e.target.closest(".dots") ||
      win.classList.contains("max") ||
      window.innerWidth <= 640 ||
      (e.button && e.pointerType === "mouse")
    )
      return;
    var r = win.getBoundingClientRect();
    drag = {
      sx: e.clientX,
      sy: e.clientY,
      ox: pos.x,
      oy: pos.y,
      bl: r.left - pos.x,
      bt: r.top - pos.y,
      w: r.width,
    };
    win.classList.add("dragging");
    try {
      bar.setPointerCapture(e.pointerId);
    } catch (er) {}
  });
  bar.addEventListener("pointermove", function (e) {
    if (!drag) return;
    var left = drag.bl + drag.ox + e.clientX - drag.sx,
      top = drag.bt + drag.oy + e.clientY - drag.sy;
    left = Math.min(Math.max(left, -(drag.w - 120)), window.innerWidth - 120);
    top = Math.min(Math.max(top, MB), window.innerHeight - 60);
    pos.x = left - drag.bl;
    pos.y = top - drag.bt;
    applyPos();
  });
  function endDrag() {
    drag = null;
    win.classList.remove("dragging");
  }
  bar.addEventListener("pointerup", endDrag);
  bar.addEventListener("pointercancel", endDrag);
  bar.addEventListener("dblclick", function (e) {
    if (!e.target.closest(".dots")) toggleMax();
  });

  var DK = [
    ["terminal", "term", "#2b2c36", "#0d0e12"],
    ["about", "user", "#5b8cff", "#3558d6"],
    ["projects", "folder", "#f5a623", "#e07b00"],
    ["certificates", "award", "#ff6a8a", "#d62f5a"],
    ["github", "git", "#7a5cc2", "#43307a"],
    ["cv", "file", "#34c7a0", "#14917a"],
    ["contact", "mail", "#4cc9f0", "#1b8fc0"],
    ["theme", "palette", "#b86bff", "#7a35d6"],
  ];
  function buildDock() {
    dock.innerHTML = DK.filter(function (d) {
      return d[0] !== "cv" || CV;
    })
      .map(function (d) {
        var tip = d[0] === "terminal" ? s("dockTerm") : d[0];
        return (
          '<button type="button" class="dk" data-dk="' +
          d[0] +
          '" data-tip="' +
          esc(tip) +
          '" aria-label="' +
          esc(tip) +
          '" style="--c1:' +
          d[2] +
          ";--c2:" +
          d[3] +
          '">' +
          I[d[1]] +
          "</button>"
        );
      })
      .join("");
  }
  dock.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse" || reduce) return;
    dock.querySelectorAll(".dk").forEach(function (b) {
      var r = b.getBoundingClientRect(),
        d = Math.abs(e.clientX - (r.left + r.width / 2)),
        sc = 1 + 0.75 * Math.max(0, 1 - d / 110);
      b.style.transform =
        "scale(" +
        sc.toFixed(3) +
        ") translateY(" +
        (-(sc - 1) * 6).toFixed(1) +
        "px)";
    });
  });
  dock.addEventListener("pointerleave", function () {
    dock.querySelectorAll(".dk").forEach(function (b) {
      b.style.transform = "";
    });
  });
  dock.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".dk");
    if (!b) return;
    var k = b.getAttribute("data-dk");
    if (!reduce) {
      b.classList.remove("bounce");
      void b.offsetWidth;
      b.classList.add("bounce");
    }
    if (k === "terminal") {
      setGone(!win.classList.contains("gone"));
      return;
    }
    if (win.classList.contains("gone")) setGone(false);
    typeCmd(k);
  });

  var praf = 0,
    pxv = 0,
    pyv = 0;
  if (!reduce)
    addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      pxv = (e.clientX / innerWidth - 0.5) * 2;
      pyv = (e.clientY / innerHeight - 0.5) * 2;
      if (!praf)
        praf = requestAnimationFrame(function () {
          praf = 0;
          root.style.setProperty("--px", pxv.toFixed(3));
          root.style.setProperty("--py", pyv.toFixed(3));
        });
    });

  /* ── 11. Bienvenida, idioma, reloj y arranque ── */
  function intro(withLogin) {
    if (withLogin)
      add(
        '<span class="d">' +
          s("login") +
          ": " +
          new Date().toLocaleString(L === "es" ? "es-PE" : "en-US") +
          " ttys001</span>",
      );
    add(
      '<pre class="art" style="margin:0 0 14px">' + esc(art) + "</pre>",
      "out",
    );
    var list = [
      "about",
      "skills",
      "experience",
      "projects",
      "certificates",
      "events",
    ];
    if (CV) list.push("cv");
    list.push("github", "contact", "theme", "help");
    add(
      s("hello") +
        ' <span class="grad">' +
        esc(D.nombre) +
        "</span> — " +
        esc(x(D.rol)) +
        ".\n" +
        s("tip"),
      "out",
      true,
      function () {
        add(chips(list), "out");
      },
    );
  }
  var booting = false,
    bootCancel = null;
  function boot(done) {
    var seen = null;
    try {
      seen = sessionStorage.getItem("booted");
    } catch (e) {}
    if (reduce || seen) {
      done();
      return;
    }
    booting = true;
    var lines = S[L].boot,
      i = 0,
      timer;
    function finish() {
      if (!booting) return;
      booting = false;
      clearTimeout(timer);
      removeEventListener("keydown", finish, true);
      removeEventListener("pointerdown", finish, true);
      try {
        sessionStorage.setItem("booted", "1");
      } catch (e) {}
      log.innerHTML = "";
      done();
    }
    bootCancel = finish;
    addEventListener("keydown", finish, true);
    addEventListener("pointerdown", finish, true);
    (function next() {
      if (!booting) return;
      if (i < lines.length) {
        add('<span class="g">[ OK ]</span> ' + esc(lines[i++]) + "…");
        timer = setTimeout(next, 280);
      } else timer = setTimeout(finish, 450);
    })();
  }

  function setLang(l, announce) {
    if (booting && bootCancel) bootCancel();
    settle();
    L = l;
    lsSet("lang", l);
    document.documentElement.lang = l;
    inp.setAttribute("aria-label", s("aria"));
    document.getElementById("b-close").setAttribute("aria-label", s("close"));
    document.getElementById("b-min").setAttribute("aria-label", s("min"));
    document.getElementById("b-max").setAttribute("aria-label", s("max"));
    document.querySelectorAll(".lang button").forEach(function (b) {
      b.setAttribute(
        "aria-pressed",
        b.getAttribute("data-l") === l ? "true" : "false",
      );
    });
    tick();
    buildDock();
    log.innerHTML = "";
    intro(false);
    if (announce) add('<span class="g">✔</span> ' + s("langSet"), "out");
  }
  document.querySelectorAll(".lang button").forEach(function (b) {
    b.addEventListener("click", function () {
      setLang(b.getAttribute("data-l"), false);
    });
  });

  function tick() {
    var d = new Date(),
      loc = L === "es" ? "es-PE" : "en-US";
    document.getElementById("clock").textContent =
      d.toLocaleDateString(loc, {
        weekday: "short",
        day: "numeric",
        month: "short",
      }) +
      "  " +
      d.toLocaleTimeString(loc, { hour: "2-digit", minute: "2-digit" });
  }
  setInterval(tick, 30000);

  var savedL = lsGet("lang"),
    savedT = lsGet("theme"),
    savedA = lsGet("accent");
  L =
    savedL === "en" || savedL === "es"
      ? savedL
      : (navigator.language || "es").slice(0, 2) === "en"
        ? "en"
        : "es";
  if (savedT && findTheme(savedT)) {
    theme = savedT;
    setThemeAttrs(savedT);
  } else setThemeAttrs("default");
  Object.keys(fxState).forEach(function (k) {
    root.classList.toggle("fx-" + k, fxState[k]);
  });
  if (savedA && hex6(savedA)) setAccent(hex6(savedA));
  document.documentElement.lang = L;
  inp.setAttribute("aria-label", s("aria"));
  document.querySelectorAll(".lang button").forEach(function (b) {
    b.setAttribute(
      "aria-pressed",
      b.getAttribute("data-l") === L ? "true" : "false",
    );
  });
  tick();
  buildDock();
  sync();
  boot(function () {
    intro(true);
  });
  inp.focus({ preventScroll: true });
})();
