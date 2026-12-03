const HUNT_TARGETS = document.querySelectorAll("[data-hunt-id]");
const REQUIRED_COUNT = 4; // Setting this to total number of hidden targets across the site
const PRIZE_URL = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";

const FOUND_KEY = "boringSiteHuntFound";
const UNLOCKED_KEY = "boringSiteHuntUnlocked";

const COMPLETE_MESSAGE =
    "Congrats! you found all the hidden secrets! Go look at the footer for a prize...";

function getFoundIds() {
    try {
        const raw = sessionStorage.getItem(FOUND_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

function saveFoundIds(ids) {
    try {
        sessionStorage.setItem(FOUND_KEY, JSON.stringify(ids));
    } catch {
        // Ignore storage restrictions if needed
    }
}

function isUnlocked() {
    try {
        return sessionStorage.getItem(UNLOCKED_KEY) === "true";
    } catch {
        return false;
    }
}

function setUnlocked() {
    try {
        sessionStorage.setItem(UNLOCKED_KEY, "true");
    } catch {
        // Ignore storage restrictions if needed
    }
}

function revealPrizeUI(showBanner) {
    const banner = document.getElementById("hunt-complete-banner");
    const prizeItem = document.getElementById("prize-link-item");
    const prizeLink = document.getElementById("prize-link");

    if (prizeLink) {
        prizeLink.href = PRIZE_URL;
    }
    if (prizeItem) {
        prizeItem.hidden = false;
    }
    if (banner && showBanner) {
        banner.textContent = COMPLETE_MESSAGE;
        banner.hidden = false;
    }
}

// If already unlocked earlier in this session, keep the footer prize link visible
if (isUnlocked()) {
    revealPrizeUI(false);
}

if (HUNT_TARGETS.length > 0) {
    HUNT_TARGETS.forEach((el) => {
        el.style.cursor = "pointer";

        el.addEventListener("click", (event) => {
            event.preventDefault(); // Prevents jumping to #hunt-... hash

            const id = el.getAttribute("data-hunt-id");
            if (!id) return;

            const found = new Set(getFoundIds());
            found.add(id);
            const updated = Array.from(found);
            saveFoundIds(updated);

            if (updated.length >= REQUIRED_COUNT) {
                setUnlocked();
                revealPrizeUI(true);
            }
        });
    });
}

const contactForm = document.getElementById("pointless-contact-form");
const formStatus = document.getElementById("pointless-form-status");

if (contactForm && formStatus) {
    contactForm.addEventListener("submit", (event) => {
        event.preventDefault();
        formStatus.textContent =
            "Thank you for your info! You wasted another few minutes of your life! The website didn't remember that.";
        formStatus.hidden = false;
        contactForm.reset();
    });
}

const SURVEY_FORM = document.getElementById("reference-survey-form");
const SURVEY_STATUS = document.getElementById("survey-status");
const PIE_CANVAS = document.getElementById("reference-pie-chart");
const PIE_LEGEND = document.getElementById("reference-chart-legend");

const SURVEY_STORAGE_KEY = "boringSiteReferenceVotes";

const SITE_OPTIONS = [
    { key: "nintendo.com", label: "nintendo.com", color: "hotpink", initialVotes: 3 },
    { key: "youtube.com", label: "youtube.com", color: "royalblue", initialVotes: 4 },
    { key: "kahoot.it", label: "kahoot.it", color: "mediumseagreen", initialVotes: 2 },
    { key: "utahtech.edu", label: "utahtech.edu", color: "goldenrod", initialVotes: 3 },
    { key: "desmos.com", label: "desmos.com", color: "mediumpurple", initialVotes: 2 }
];

function loadVotes() {
    const defaults = {};
    SITE_OPTIONS.forEach((opt) => {
        defaults[opt.key] = opt.initialVotes;
    });

    try {
        const raw = localStorage.getItem(SURVEY_STORAGE_KEY);
        if (!raw) return defaults;
        const parsed = JSON.parse(raw);
        SITE_OPTIONS.forEach((opt) => {
            if (typeof parsed[opt.key] === "number" && parsed[opt.key] >= 0) {
                defaults[opt.key] = parsed[opt.key];
            }
        });
    } catch {
        // Fall back to default counts if storage is blocked
    }
    return defaults;
}

function saveVotes(votes) {
    try {
        localStorage.setItem(SURVEY_STORAGE_KEY, JSON.stringify(votes));
    } catch {
        // Ignore storage write errors
    }
}

function renderPieChart(votes) {
    if (!PIE_CANVAS) return;
    const ctx = PIE_CANVAS.getContext("2d");
    if (!ctx) return;

    const total = SITE_OPTIONS.reduce((sum, opt) => sum + (votes[opt.key] || 0), 0);
    const width = PIE_CANVAS.width;
    const height = PIE_CANVAS.height;
    const radius = Math.min(width, height) / 2 - 14;
    const centerX = width / 2;
    const centerY = height / 2;

    ctx.clearRect(0, 0, width, height);

    let startAngle = -Math.PI / 2;

    SITE_OPTIONS.forEach((opt) => {
        const count = votes[opt.key] || 0;
        const sliceAngle = total > 0 ? (count / total) * Math.PI * 2 : 0;

        if (sliceAngle > 0) {
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
            ctx.closePath();
            ctx.fillStyle = opt.color;
            ctx.fill();
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2;
            ctx.stroke();
            startAngle += sliceAngle;
        }
    });

    if (PIE_LEGEND) {
        PIE_LEGEND.innerHTML = "";
        SITE_OPTIONS.forEach((opt) => {
            const count = votes[opt.key] || 0;
            const pct = total > 0 ? Math.round((count / total) * 100) : 0;
            const li = document.createElement("li");
            li.textContent = `${opt.label}: ${count} vote${count === 1 ? "" : "s"} (${pct}%)`;
            li.style.color = opt.color;
            li.style.fontWeight = "bold";
            PIE_LEGEND.appendChild(li);
        });
    }
}

if (PIE_CANVAS) {
    let currentVotes = loadVotes();
    renderPieChart(currentVotes);

    if (SURVEY_FORM) {
        SURVEY_FORM.addEventListener("submit", (event) => {
            event.preventDefault();
            const selected = SURVEY_FORM.querySelector('input[name="favoriteSite"]:checked');
            if (!selected) return;

            const choice = selected.value;
            currentVotes = loadVotes();
            currentVotes[choice] = (currentVotes[choice] || 0) + 1;
            saveVotes(currentVotes);
            renderPieChart(currentVotes);

            if (SURVEY_STATUS) {
                SURVEY_STATUS.textContent = `Recorded a vote for ${choice}. Thrilling democracy in action.`;
                SURVEY_STATUS.hidden = false;
            }
        });
    }
}

const TIME_WASTED_DISPLAY = document.getElementById("time-wasted-display");
const TIME_WASTED_KEY = "boringSiteVisitStartTime";

const PROJECT_PAGES = new Set([
    "index.html",
    "about.html",
    "contact.html",
    "references.html",
    "why.html",
    ""
]);

function isInternalProjectUrl(rawHref) {
    if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) {
        return true;
    }
    try {
        const targetUrl = new URL(rawHref, window.location.href);
        if (targetUrl.origin !== window.location.origin) {
            return false;
        }
        const lastSegment = targetUrl.pathname.split("/").pop().toLowerCase();
        return PROJECT_PAGES.has(lastSegment);
    } catch {
        return false;
    }
}

function getOrCreateStartTime() {
    try {
        const existing = sessionStorage.getItem(TIME_WASTED_KEY);
        if (existing) {
            const parsed = Number(existing);
            if (!Number.isNaN(parsed) && parsed > 0) {
                return parsed;
            }
        }
        const now = Date.now();
        sessionStorage.setItem(TIME_WASTED_KEY, String(now));
        return now;
    } catch {
        return Date.now();
    }
}

function clearStartTime() {
    try {
        sessionStorage.removeItem(TIME_WASTED_KEY);
    } catch {
        // Ignore storage errors
    }
}

function formatDuration(ms) {
    const totalSeconds = Math.max(0, Math.floor(ms / 1000));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours} hours, ${minutes} minutes, ${seconds} seconds`;
}

// Starts immediately on whichever page of the site the user opens first
const visitStartTime = getOrCreateStartTime();

if (TIME_WASTED_DISPLAY) {
    const updateTimerDisplay = () => {
        TIME_WASTED_DISPLAY.textContent = formatDuration(Date.now() - visitStartTime);
    };

    updateTimerDisplay();
    setInterval(updateTimerDisplay, 1000);
}

// Reset only when clicking a link that leaves this website for an external site
document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link) return;
    const href = link.getAttribute("href");
    if (!isInternalProjectUrl(href)) {
        clearStartTime();
    }
});
/*
const TIME_WASTED_DISPLAY = document.getElementById("time-wasted-display");
const TIME_WASTED_KEY = "boringSiteVisitStartTime";

function getOrCreateStartTime() {
  try {
    const existing = sessionStorage.getItem(TIME_WASTED_KEY);
    if (existing) {
      const parsed = Number(existing);
      if (!Number.isNaN(parsed) && parsed > 0) {
        return parsed;
      }
    }
    const now = Date.now();
    sessionStorage.setItem(TIME_WASTED_KEY, String(now));
    return now;
  } catch {
    return Date.now();
  }
}

function formatDuration(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${hours} hours, ${minutes} minutes, ${seconds} seconds`;
}

const visitStartTime = getOrCreateStartTime();

if (TIME_WASTED_DISPLAY) {
  const updateTimerDisplay = () => {
    TIME_WASTED_DISPLAY.textContent = formatDuration(Date.now() - visitStartTime);
  };

  updateTimerDisplay();
  setInterval(updateTimerDisplay, 1000);
}

window.addEventListener("pagehide", () => {
  try {
    sessionStorage.removeItem(TIME_WASTED_KEY);
  } catch {
    // Ignore storage errors on unload
  }
});
*/

/*
const mappedImg = document.querySelector('img[usemap="#gray-grass-map"]');
const area = document.querySelector('map area[shape="rect"]');

function updateDebugBox() {
  if (!mappedImg || !area) return;
  const figure = mappedImg.closest("figure");
  if (!figure) return;

  figure.style.position = "relative";
  let box = figure.querySelector(".area-debug-box");
  if (!box) {
    box = document.createElement("div");
    box.className = "area-debug-box";
    box.style.position = "absolute";
    box.style.border = "2px solid hotpink";
    box.style.backgroundColor = "rgba(255, 105, 180, 0.25)";
    box.style.pointerEvents = "none";
    figure.appendChild(box);
  }

  const [x1, y1, x2, y2] = area.coords.split(",").map(Number);
  const scaleX = mappedImg.clientWidth / (mappedImg.naturalWidth || mappedImg.clientWidth);
  const scaleY = mappedImg.clientHeight / (mappedImg.naturalHeight || mappedImg.clientHeight);

  box.style.left = `${mappedImg.offsetLeft + x1 * scaleX}px`;
  box.style.top = `${mappedImg.offsetTop + y1 * scaleY}px`;
  box.style.width = `${(x2 - x1) * scaleX}px`;
  box.style.height = `${(y2 - y1) * scaleY}px`;
}

if (mappedImg) {
  mappedImg.addEventListener("click", (e) => {
    const natW = mappedImg.naturalWidth || mappedImg.clientWidth;
    const natH = mappedImg.naturalHeight || mappedImg.clientHeight;
    const natX = Math.round((e.offsetX / mappedImg.clientWidth) * natW);
    const natY = Math.round((e.offsetY / mappedImg.clientHeight) * natH);
    console.log("Natural coords clicked:", natX, natY);
  });
  mappedImg.addEventListener("load", updateDebugBox);
  window.addEventListener("resize", updateDebugBox);
  updateDebugBox();
}

function showAreaDebugBoxes() {
  const mappedImg = document.querySelector('img[usemap]');
  const area = document.querySelector('map area[shape="rect"]');
  if (!mappedImg || !area) return;

  const figure = mappedImg.closest("figure");
  if (!figure) return;

  figure.style.position = "relative";

  const [x1, y1, x2, y2] = area.coords.split(",").map(Number);

  // Scale coordinates if the rendered image size differs from its natural pixel size
  const scaleX = mappedImg.clientWidth / (mappedImg.naturalWidth || mappedImg.clientWidth);
  const scaleY = mappedImg.clientHeight / (mappedImg.naturalHeight || mappedImg.clientHeight);

  const box = document.createElement("div");
  box.style.position = "absolute";
  box.style.left = `${mappedImg.offsetLeft + x1 * scaleX}px`;
  box.style.top = `${mappedImg.offsetTop + y1 * scaleY}px`;
  box.style.width = `${(x2 - x1) * scaleX}px`;
  box.style.height = `${(y2 - y1) * scaleY}px`;
  box.style.border = "2px solid hotpink";
  box.style.backgroundColor = "rgba(255, 105, 180, 0.25)";
  box.style.pointerEvents = "none"; // Lets clicks pass straight through to the image map

  figure.appendChild(box);
}

showAreaDebugBoxes();
*/