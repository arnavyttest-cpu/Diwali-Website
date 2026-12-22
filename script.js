// 1. Diya rating
const diyas = document.querySelectorAll("#diyas button");
let rating = 0;

function light(count) {
  rating = count;
  diyas.forEach((diya, i) => {
    diya.classList.toggle("lit", i < count);
    diya.setAttribute("aria-pressed", i < count);
  });
}
diyas.forEach((diya, i) => diya.addEventListener("click", () => light(i + 1)));

// 2. Photo viewer
const viewer = document.querySelector("#viewer");
document.querySelectorAll(".gallery button").forEach((button) => {
  button.addEventListener("click", () => {
    viewer.querySelector("img").src = button.querySelector("img").src;
    viewer.showModal();
  });
});
viewer.addEventListener("click", () => viewer.close());

// 3. Show saved stories (textContent stops people injecting HTML)
function makeCard(story) {
  const card = document.createElement("li");
  const title = document.createElement("strong");
  title.textContent = story.city ? `${story.name} from ${story.city}` : story.name;
  const info = document.createElement("small");
  info.textContent = `${"🪔".repeat(story.rating)} Favourite: ${story.favourite}`;
  const text = document.createElement("p");
  text.textContent = story.message;
  card.append(title, info, text);
  return card;
}

async function loadStories() {
  const summary = document.querySelector("#summary");
  try {
    const response = await fetch("/api/responses");
    if (!response.ok) throw new Error();
    const data = await response.json();
    summary.textContent = data.total
      ? `Stories saved: ${data.total}. Average rating: ${data.average} out of 5.`
      : "No stories yet. Be the first!";
    document.querySelector("#stories").replaceChildren(...data.responses.map(makeCard));
  } catch {
    summary.textContent = "Run python app.py, then open http://127.0.0.1:5000 to see stories.";
  }
}

// 4. Send the form to the server
const form = document.querySelector("#diwali-form");
const note = document.querySelector("#note");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!rating) {
    note.textContent = "Light at least one diya to rate your Diwali.";
    return;
  }
  const data = Object.fromEntries(new FormData(form));
  data.rating = rating;

  try {
    const response = await fetch("/api/responses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error();
    note.textContent = `Saved. Happy Diwali, ${data.name}!`;
    form.reset();
    light(0);
    sparkle();
    loadStories();
  } catch {
    note.textContent = "Not saved. Fill in every field and check that app.py is running.";
  }
});

// 5. Sparkles
function sparkle() {
  for (let i = 0; i < 60; i++) {
    const spark = document.createElement("span");
    spark.className = "spark";
    spark.style.left = Math.random() * 100 + "vw";
    spark.style.top = Math.random() * 100 + "vh";
    spark.style.animationDelay = Math.random() * 0.6 + "s";
    document.body.append(spark);
    setTimeout(() => spark.remove(), 2000);
  }
}

loadStories();
