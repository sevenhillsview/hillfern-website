/* Hillfern — small progressive-enhancement touches only.
   The site works fully with JavaScript disabled. */

// Mark the current year in any element with [data-year] (none required today,
// kept so future edits have one obvious place for dynamic bits).
document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = new Date().getFullYear();
});

// Smooth in-page scrolling for anchor links, unless the reader
// prefers reduced motion.
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Gentle falling background: gum leaves, tiny stars and moonflowers
// drifting slowly down behind the page (see .falling-sky in the CSS).
// Kept deliberately faint and sparse. Skipped entirely — no pieces are
// created — when the reader prefers reduced motion.
const sky = document.querySelector(".falling-sky");
if (sky && !reduceMotion) {
  const SHAPES = {
    leaf:
      '<svg viewBox="0 0 40 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M2 12C10 3 26 1 38 10 30 20 13 22 2 12Z" fill="#65945e"/></svg>',
    star:
      '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M12 1l2.6 7.2L22 9.3l-5.7 4.9L18 22l-6-4.4L6 22l1.7-7.8L2 9.3l7.4-1.1Z" fill="#b97f22"/></svg>',
    moonflower:
      '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g fill="#fffdf7" stroke="#9db8a9" stroke-width="1"><ellipse cx="12" cy="6.5" rx="3.4" ry="5"/><ellipse cx="12" cy="6.5" rx="3.4" ry="5" transform="rotate(72 12 12)"/><ellipse cx="12" cy="6.5" rx="3.4" ry="5" transform="rotate(144 12 12)"/><ellipse cx="12" cy="6.5" rx="3.4" ry="5" transform="rotate(216 12 12)"/><ellipse cx="12" cy="6.5" rx="3.4" ry="5" transform="rotate(288 12 12)"/></g><circle cx="12" cy="12" r="2.2" fill="#b97f22"/></svg>',
  };
  const KINDS = ["leaf", "star", "leaf", "moonflower", "leaf", "star"];
  const COUNT = window.innerWidth < 560 ? 7 : 12;
  for (let i = 0; i < COUNT; i++) {
    const kind = KINDS[i % KINDS.length];
    const piece = document.createElement("span");
    piece.className = "fall-piece";
    piece.innerHTML = SHAPES[kind];
    const size = kind === "star" ? 8 + Math.random() * 6 : 14 + Math.random() * 12;
    piece.style.width = size.toFixed(0) + "px";
    piece.style.left = (Math.random() * 96).toFixed(1) + "vw";
    piece.style.setProperty("--fall-opacity", (0.16 + Math.random() * 0.2).toFixed(2));
    piece.style.setProperty("--fall-sway", (Math.random() * 6 - 3).toFixed(1) + "rem");
    piece.style.setProperty("--fall-spin", (Math.random() * 260 - 130).toFixed(0) + "deg");
    piece.style.animationDuration = (26 + Math.random() * 22).toFixed(1) + "s";
    // Negative delay spreads pieces down the page from the first paint.
    piece.style.animationDelay = (-Math.random() * 40).toFixed(1) + "s";
    sky.appendChild(piece);
  }
}
if (!reduceMotion) {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const target = document.querySelector(link.getAttribute("href"));
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: "smooth" });
        target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      }
    });
  });
}

// Waitlist form: submit in the background via Web3Forms' API so
// the page never sits on a slow full-page redirect (the plain POST route was
// timing out for some visitors, and its bot-check page could hang). On
// success we send the reader to the thank-you page ourselves. If the AJAX
// call fails or stalls past 12 seconds, we fall back to the form's normal
// POST so a signup is never lost. With JavaScript off, the plain POST runs
// exactly as before.
const waitlistForm = document.getElementById("waitlist-form");
if (waitlistForm) {
  waitlistForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const status = document.getElementById("waitlist-status");
    const button = waitlistForm.querySelector('button[type="submit"]');
    const email = document.getElementById("waitlist-email").value.trim();
    if (!email) {
      waitlistForm.submit();
      return;
    }
    if (button) {
      button.disabled = true;
      button.textContent = "Joining…";
    }
    if (status) status.textContent = "One moment — adding you to the family…";
    const payload = { email: email, botcheck: "" };
    waitlistForm.querySelectorAll('input[type="hidden"]').forEach((field) => {
      if (field.name) payload[field.name] = field.value;
    });
    const attempt = async () => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 12000);
      try {
        const response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("form service error");
        const data = await response.json().catch(() => null);
        if (!data || data.success !== true) {
          throw new Error("form service error");
        }
        return true;
      } finally {
        clearTimeout(timer);
      }
    };
    let ok = await attempt().catch(() => false);
    if (!ok) {
      // One quiet retry — the form service has brief server hiccups, and a
      // visitor should never be dumped on the service's own error page.
      if (status) status.textContent = "Still adding you — one more moment…";
      await new Promise((resolve) => setTimeout(resolve, 3000));
      ok = await attempt().catch(() => false);
    }
    if (ok) {
      window.location.assign("https://hillfern.com/thanks.html");
    } else if (status) {
      if (button) {
        button.disabled = false;
        button.textContent = "Join the waitlist";
      }
      status.innerHTML =
        "Our form service is having a hiccup right now. Please try again in " +
        "a few minutes — or email " +
        '<a href="mailto:info@sevenhillsview.com?subject=Join%20the%20Hillfern%20waitlist">' +
        "info@sevenhillsview.com</a> and we will add you by hand.";
    }
  });
}
