/* =========================================================
   Genet Gashaw - Portfolio scripts
   ========================================================= */

/* CONTACT FORM SETTING
   Leave empty: the form opens the visitor's email app with the message filled in.
   For direct delivery: create a free form at https://formspree.io and paste its
   URL here, e.g. "https://formspree.io/f/abcdwxyz"                              */
const FORM_ENDPOINT = "";
const MY_EMAIL = "genetgashaw843@gmail.com";

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

/* ---------- Profile photo: fall back to the placeholder if missing ---------- */
const profileImg = $("#profile-img");
const hidePhoto = () => (profileImg.style.display = "none");
profileImg.addEventListener("error", hidePhoto);
if (profileImg.complete && profileImg.naturalWidth === 0) hidePhoto();

/* ---------- Dark / light mode ---------- */
const themeBtn = $("#theme-toggle");

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeBtn.querySelector("i").className =
    theme === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon";
  try { localStorage.setItem("theme", theme); } catch (e) { /* storage blocked */ }
}

let savedTheme = "dark";
try { savedTheme = localStorage.getItem("theme") || "dark"; } catch (e) {}
setTheme(savedTheme);

themeBtn.addEventListener("click", () => {
  setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
});

/* ---------- Mobile menu ---------- */
const menu = $("#nav-menu");
const menuBtn = $("#menu-btn");

function setMenu(open) {
  menu.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", open);
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  menuBtn.querySelector("i").className = open ? "fa-solid fa-xmark" : "fa-solid fa-bars";
}

menuBtn.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
$$(".nav-link").forEach((link) => link.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
document.addEventListener("click", (e) => { if (!e.target.closest(".nav")) setMenu(false); });

/* ---------- Smooth scrolling for all in-page links ---------- */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const behavior = reduceMotion ? "auto" : "smooth";

$$('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (e) => {
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior });
  });
});

/* ---------- Header style, active link, back-to-top ---------- */
const header = $("#header");
const toTop = $("#to-top");
const sections = $$("main section[id]");

function onScroll() {
  header.classList.toggle("scrolled", window.scrollY > 20);
  toTop.classList.toggle("show", window.scrollY > 500);

  let current = "home";
  sections.forEach((section) => {
    if (section.getBoundingClientRect().top <= window.innerHeight * 0.35) current = section.id;
  });
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 5;
  if (atBottom) current = "contact";

  $$(".nav-link").forEach((link) =>
    link.classList.toggle("active", link.hash === "#" + current)
  );
}

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();
toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior }));

/* ---------- Scroll animations + animated skill bars ---------- */
function fillSkills(container) {
  container.querySelectorAll(".skill").forEach((skill) => {
    const level = Number(skill.dataset.level);
    skill.querySelector(".fill").style.width = level + "%";
    skill.querySelector(".pct").textContent = level + "%";
  });
}

if ("IntersectionObserver" in window) {
  document.documentElement.classList.add("js");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("visible");
      fillSkills(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  $$(".reveal").forEach((el) => observer.observe(el));
} else {
  fillSkills(document);
}

/* ---------- Project filtering ---------- */
$$(".filter").forEach((button) => {
  button.addEventListener("click", () => {
    $$(".filter").forEach((b) => {
      b.classList.toggle("active", b === button);
      b.setAttribute("aria-pressed", b === button);
    });
    const filter = button.dataset.filter;
    $$(".project").forEach((card) => {
      const match = filter === "all" || card.dataset.category.split(" ").includes(filter);
      card.classList.toggle("hidden", !match);
      if (match) card.classList.add("visible");
    });
  });
});

/* ---------- Message for demo links that have no URL yet ---------- */
const toast = $("#toast");
let toastTimer;

function showToast(text) {
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2500);
}

$$('.project-links a[href=""]').forEach((link) => {
  link.addEventListener("click", (e) => {
    if (link.getAttribute("href")) return;
    e.preventDefault();
    showToast("Live demo coming soon!");
  });
});

/* ---------- Contact form validation ---------- */
const form = $("#contact-form");
const statusBox = $("#form-status");
const submitBtn = $("#submit-btn");

const rules = {
  name: (v) => (v.length < 2 ? "Please enter your full name." : ""),
  email: (v) => (!/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(v) ? "Please enter a valid email address." : ""),
  subject: (v) => (v.length < 3 ? "Subject must be at least 3 characters." : ""),
  message: (v) => (v.length < 10 ? "Message must be at least 10 characters." : ""),
};

function validateField(input) {
  const error = rules[input.name](input.value.trim());
  input.closest(".field").classList.toggle("invalid", Boolean(error));
  input.setAttribute("aria-invalid", Boolean(error));
  $("#" + input.id + "-error").textContent = error;
  return !error;
}

const fields = Object.keys(rules).map((id) => document.getElementById(id));
fields.forEach((input) => {
  input.addEventListener("input", () => {
    if (input.closest(".field").classList.contains("invalid")) validateField(input);
  });
});

function showStatus(text, failed = false) {
  statusBox.textContent = text;
  statusBox.classList.toggle("fail", failed);
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  showStatus("");
  const invalid = fields.filter((input) => !validateField(input));
  if (invalid.length) return invalid[0].focus();

  const data = new FormData(form);

  // No service connected yet: hand the message to the visitor's email app
  if (!FORM_ENDPOINT) {
    const body = `${data.get("message")}\n\nFrom: ${data.get("name")} (${data.get("email")})`;
    window.location.href = `mailto:${MY_EMAIL}?subject=${encodeURIComponent(data.get("subject"))}&body=${encodeURIComponent(body)}`;
    showStatus(`Your message is ready. Press Send in your email app to deliver it. If nothing opened, email ${MY_EMAIL}`);
    return;
  }

  submitBtn.disabled = true;
  try {
    const response = await fetch(FORM_ENDPOINT, {
      method: "POST",
      body: data,
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error("Request failed: " + response.status);
    form.reset();
    showStatus("Thank you! Your message was sent successfully.");
  } catch (err) {
    showStatus(`Sorry, the message could not be sent. Please email ${MY_EMAIL}`, true);
  } finally {
    submitBtn.disabled = false;
  }
});

/* ---------- Copyright year ---------- */
$("#year").textContent = new Date().getFullYear();