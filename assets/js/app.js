// Progressive enhancement only. Nothing here is required to read the site.
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ── header state ────────────────────────────────────────────
  var onScrollHeader = function () {
    document.body.classList.toggle("is-scrolled", window.scrollY > 8);
  };
  onScrollHeader();
  window.addEventListener("scroll", onScrollHeader, { passive: true });

  // ── reading progress ────────────────────────────────────────
  var bar = document.querySelector("[data-progress]");
  if (bar) {
    var updateProgress = function () {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? window.scrollY / max : 0;
      bar.style.width = Math.min(100, Math.max(0, ratio * 100)) + "%";
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
  }

  // ── code blocks: language label + copy ──────────────────────
  var LANGS = {
    bash: "shell",
    sh: "shell",
    console: "shell",
    plaintext: "text",
    zsh: "shell",
    yaml: "yaml",
    yml: "yaml",
    js: "javascript",
    ts: "typescript"
  };

  var langFrom = function (el) {
    if (!el || !el.className) return "";
    var match = /language-([\w-]+)/.exec(el.className);
    return match ? match[1].toLowerCase() : "";
  };

  var findLang = function (block) {
    var candidates = [
      block,
      block.parentElement,
      block.querySelector("[class*='language-']"),
      block.querySelector("code")
    ];
    for (var i = 0; i < candidates.length; i++) {
      var name = langFrom(candidates[i]);
      if (name) return LANGS[name] || name;
    }
    return "";
  };

  var copyText = function (text, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        done(true);
      }, function () {
        done(false);
      });
      return;
    }
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(ta);
    done(ok);
  };

  document.querySelectorAll(".prose .highlight").forEach(function (block) {
    var pre = block.querySelector("pre");
    if (!pre) return;

    var head = document.createElement("div");
    head.className = "code-head";

    var lang = document.createElement("span");
    lang.className = "lang";
    lang.textContent = findLang(block) || "código";

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "copy";
    btn.textContent = "copiar";
    btn.setAttribute("aria-label", "Copiar bloque de código");

    btn.addEventListener("click", function () {
      var code = pre.querySelector("code");
      var text = code ? code.innerText : pre.innerText;
      copyText(text, function (ok) {
        btn.textContent = ok ? "copiado" : "error";
        btn.classList.toggle("is-done", ok);
        setTimeout(function () {
          btn.textContent = "copiar";
          btn.classList.remove("is-done");
        }, 1600);
      });
    });

    head.appendChild(lang);
    head.appendChild(btn);
    block.insertBefore(head, pre);
  });

  // ── table of contents ───────────────────────────────────────
  var toc = document.querySelector(".toc");
  var tocList = toc && toc.querySelector("[data-toc]");
  var prose = document.querySelector(".post-body .prose");

  if (toc && tocList && prose) {
    var heads = Array.prototype.filter.call(
      prose.querySelectorAll("h2, h3"),
      function (h) {
        return h.id;
      }
    );

    if (heads.length >= 3) {
      heads.forEach(function (h) {
        var li = document.createElement("li");
        li.className = "depth-" + h.tagName.slice(1);
        var a = document.createElement("a");
        a.href = "#" + h.id;
        a.textContent = h.textContent;
        li.appendChild(a);
        tocList.appendChild(li);
      });

      toc.hidden = false;

      var links = tocList.querySelectorAll("a");
      var byId = {};
      links.forEach(function (a) {
        byId[a.getAttribute("href").slice(1)] = a;
      });

      var setActive = function (id) {
        links.forEach(function (a) {
          a.classList.toggle("is-active", a === byId[id]);
        });
      };

      if ("IntersectionObserver" in window) {
        var visible = new Map();
        var observer = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                visible.set(entry.target.id, entry.target.offsetTop);
              } else {
                visible.delete(entry.target.id);
              }
            });
            if (!visible.size) return;
            var top = null;
            visible.forEach(function (offset, id) {
              if (top === null || offset < top) {
                top = offset;
                setActive(id);
              }
            });
          },
          { rootMargin: "-88px 0px -68% 0px", threshold: 0 }
        );
        heads.forEach(function (h) {
          observer.observe(h);
        });
      }
    }
  }

  // ── archive filter ──────────────────────────────────────────
  var filters = document.querySelectorAll("[data-filter]");
  if (filters.length) {
    var years = document.querySelectorAll(".year");
    var counter = document.querySelector("[data-count]");
    var empty = document.querySelector("[data-empty]");

    var applyFilter = function (tag) {
      var shown = 0;

      years.forEach(function (year) {
        var items = year.querySelectorAll("li[data-tags]");
        var yearShown = 0;

        items.forEach(function (li) {
          var tags = (li.getAttribute("data-tags") || "").split(/\s+/);
          var hit = tag === "*" || tags.indexOf(tag) !== -1;
          li.hidden = !hit;
          if (hit) {
            yearShown += 1;
            shown += 1;
          }
        });

        year.hidden = yearShown === 0;
      });

      if (counter) {
        counter.textContent = shown + (shown === 1 ? " entrada" : " entradas");
      }
      if (empty) {
        empty.hidden = shown !== 0;
      }

      filters.forEach(function (btn) {
        var on = btn.getAttribute("data-filter") === tag;
        btn.classList.toggle("is-on", on);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
      });

      if (!reduceMotion) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    };

    filters.forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyFilter(btn.getAttribute("data-filter"));
      });
    });

    var initial = new URLSearchParams(window.location.search).get("tag");
    if (initial) {
      var match = Array.prototype.find.call(filters, function (btn) {
        return btn.getAttribute("data-filter") === initial;
      });
      if (match) applyFilter(initial);
    }
  }
})();

// one line for whoever opens devtools
try {
  console.log(
    "%c c-137 // el portal sigue abierto ",
    "background:#7cf29b;color:#04170c;font:12px 'JetBrains Mono',monospace;padding:4px 8px;border-radius:3px"
  );
} catch (e) {}
