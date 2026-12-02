const HUNT_TARGETS = document.querySelectorAll("[data-hunt-id]");
const REQUIRED_COUNT = 1; // Setting this to total number of hidden targets across the site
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