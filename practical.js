const list = document.getElementById("food-truck-list");
const search = document.getElementById("search");
const sort = document.getElementById("sort");
const count = document.getElementById("result-count");
const noMatches = document.getElementById("no-matches");
const favoriteCount = document.getElementById("favorite-count");

let foodTrucks = [];
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

//get trucks from JSON file
fetch("foodtrucks.json")
  .then(response => {
    if (!response.ok) {
      throw new Error("Could not load foodtrucks.json");
    }
    return response.json();
  })
  .then(data => {
    foodTrucks = data;
    renderTrucks();
  })
  .catch(error => {
    console.log("Error loading food trucks:", error);
    list.innerHTML = "<p>Could not load food trucks. Check your JSON file.</p>";
  });

//display trucks
function renderTrucks() {

  const term = search.value.toLowerCase().trim().replace(/\s+/g, " ");

  const filtered = foodTrucks.filter(truck => {
    const info = (
      truck.name + " " +
      truck.cuisine + " " +
      truck.neighborhood + " " +
      truck.menu.join(" ")
    ).toLowerCase().replace(/\s+/g, " ");

    return info.includes(term);
  });

  //sorts food trucks by rating and alphabetically
  if (sort.value === "alphabetical") {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  }
  else if (sort.value === "rating") {
    filtered.sort((a, b) => b.rating - a.rating);
  }

  //updates result count
  count.textContent = `Showing ${filtered.length} of ${foodTrucks.length} terms`;

  //updates favorite count
  favoriteCount.textContent = `You have favorited ${favorites.length} trucks`;

  //show or hide no matches message
  noMatches.hidden = filtered.length !== 0;

  //food truck cards
  list.innerHTML = filtered.map(truck => `
        <article class="food-card" data-id="${truck.id}">

            <div class="food-emoji">${truck.emoji}</div>

            <h2>${truck.name}</h2>
            
            <p><strong>Cuisine:</strong> ${truck.cuisine}</p>

            <p><strong>Price:</strong> ${"$".repeat(truck.price)}</p>

            <p><strong>Rating:</strong> ⭐ ${truck.rating}</p>


            <button
                class="favorite-btn ${favorites.includes(truck.id) ? "favorited" : ""}"
                type="button"
                aria-pressed="${favorites.includes(truck.id)}"
            >
                ${favorites.includes(truck.id) ? "★ favorited" : "☆ favorite"}
            </button>

        </article>
    `).join("");
}

//one click listener handles all favorite buttons
list.addEventListener("click", event => {

  if (!event.target.classList.contains("favorite-btn")) return;

  const id = Number(event.target.closest(".food-card").dataset.id);

  if (favorites.includes(id)) {
    favorites = favorites.filter(fav => fav !== id);
  } else {
    favorites.push(id);
  }

  //favorites
  localStorage.setItem("favorites", JSON.stringify(favorites));

  renderTrucks();
});

//updates every time someone types
search.addEventListener("input", renderTrucks);

//updates when an option is selected
sort.addEventListener("change", renderTrucks);
