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