const HUNT_TARGETS = document.querySelectorAll("[data-hunt-id]");
const REQUIRED_COUNT = 4; // Adjust to match how many hidden images you place
const PRIZE_URL = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";
const STORAGE_KEY = "boringSiteHuntFound";

function getFoundIds() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveFoundIds(ids) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage restrictions if needed
  }
}

if (HUNT_TARGETS.length > 0) {
  HUNT_TARGETS.forEach((el) => {
    el.style.cursor = "pointer";
    el.addEventListener("click", () => {
      const id = el.getAttribute("data-hunt-id");
      const found = new Set(getFoundIds());
      found.add(id);
      const updated = Array.from(found);
      saveFoundIds(updated);

      if (updated.length >= REQUIRED_COUNT) {
        sessionStorage.removeItem(STORAGE_KEY);
        window.location.href = PRIZE_URL;
      }
    });
  });
}