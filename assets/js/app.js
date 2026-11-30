// Progressive enhancement only: copy-to-clipboard on code blocks.
(function () {
  "use strict";

  var blocks = document.querySelectorAll(".prose .highlight");
  if (!blocks.length) return;

  function label(btn, text) {
    btn.textContent = text;
  }

  blocks.forEach(function (block) {
    var pre = block.querySelector("pre");
    if (!pre) return;

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "copy";
    label(btn, "copiar");
    btn.setAttribute("aria-label", "Copiar bloque de código");

    btn.addEventListener("click", function () {
      var code = pre.querySelector("code");
      var text = code ? code.innerText : pre.innerText;

      var done = function (ok) {
        label(btn, ok ? "copiado ✓" : "error");
        setTimeout(function () { label(btn, "copiar"); }, 1500);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
        return;
      }

      // Fallback for non-secure contexts.
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      done(ok);
    });

    block.appendChild(btn);
  });
})();
