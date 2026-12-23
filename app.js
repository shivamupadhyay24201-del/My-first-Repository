const form = document.querySelector("#unlock-form");
const passwordInput = document.querySelector("#password");
const statusText = document.querySelector("#status");
const unlockButton = document.querySelector("#unlock-button");
const welcome = document.querySelector("#welcome");
const gallery = document.querySelector("#gallery");
const photoGrid = document.querySelector("#photo-grid");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const password = passwordInput.value.trim();
  if (!password) return;
  unlockButton.disabled = true;
  statusText.textContent = "Unlocking your surprise…";

  try {
    const response = await fetch("/.netlify/functions/unlock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "That password didn't work.");

    document.querySelector("#gallery-title").textContent = result.title;
    document.querySelector("#gallery-message").textContent = result.message;
    photoGrid.replaceChildren();

    result.photos.forEach((photo, index) => {
      const card = document.createElement("article");
      card.className = "photo-card";
      card.style.setProperty("--tilt", `${index % 2 ? 1.2 : -1.2}deg`);
      const img = document.createElement("img");
      img.src = photo.url;
      img.alt = photo.alt || "A special memory";
      img.loading = "lazy";
      const caption = document.createElement("p");
      caption.textContent = photo.caption || "A memory to keep";
      card.append(img, caption);
      photoGrid.append(card);
    });

    welcome.classList.add("hidden");
    gallery.classList.remove("hidden");
    passwordInput.value = "";
    statusText.textContent = "";
  } catch (error) {
    statusText.textContent = error.message || "Something went wrong. Please try again.";
  } finally {
    unlockButton.disabled = false;
  }
});

document.querySelector("#back-button").addEventListener("click", () => {
  gallery.classList.add("hidden");
  welcome.classList.remove("hidden");
  photoGrid.replaceChildren();
  statusText.textContent = "";
});
