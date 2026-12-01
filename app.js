const KANTO_LIMIT = 151;
const API_BASE = "https://pokeapi.co/api/v2";
const MAX_BASE_STAT = 255;

const gridEl = document.getElementById("pokedex-grid");
const statusEl = document.getElementById("status-message");
const searchInput = document.getElementById("search-input");
const typeFilter = document.getElementById("type-filter");
const statSort = document.getElementById("stat-sort");
const modalEl = document.getElementById("pokemon-modal");
const modalContentEl = document.getElementById("modal-content");

let allPokemon = [];

function formatId(id) {
  return `#${String(id).padStart(3, "0")}`;
}

function getArtwork(pokemon) {
  return (
    pokemon.sprites.other?.["official-artwork"]?.front_default ||
    pokemon.sprites.front_default
  );
}

function getStatValue(pokemon, statName) {
  return pokemon.stats.find((s) => s.stat.name === statName)?.base_stat ?? 0;
}

function renderTypes(types) {
  return types
    .map(
      ({ type }) => `<span class="type-badge type-${type.name}">${type.name}</span>`
    )
    .join("");
}

function renderStats(stats) {
  return stats
    .map(({ stat, base_stat }) => {
      const pct = Math.min(100, Math.round((base_stat / MAX_BASE_STAT) * 100));
      const label = stat.name.replace("-", " ");
      return `
        <div class="stat-row">
          <div class="stat-label">
            <span>${label}</span>
            <strong>${base_stat}</strong>
          </div>
          <div class="stat-bar">
            <div class="stat-fill" style="width: ${pct}%"></div>
          </div>
        </div>
      `;
    })
    .join("");
}

function toggleCardFlip(card) {
  card.classList.toggle("is-flipped");
}

function createCardElement(pokemon) {
  const card = document.createElement("article");
  const primaryType = pokemon.types[0]?.type.name || "normal";

  card.className = `pokemon-card primary-${primaryType}`;
  card.dataset.pokemonId = String(pokemon.id);
  card.tabIndex = 0;

  card.innerHTML = `
    <div class="pokemon-card-inner">
      <div class="pokemon-card-front">
        <span class="pokemon-id">${formatId(pokemon.id)}</span>
        <img src="${getArtwork(pokemon)}" alt="${pokemon.name}" loading="lazy" />
        <h2 class="pokemon-name">${pokemon.name}</h2>
        <div class="types">${renderTypes(pokemon.types)}</div>
      </div>
      <div class="pokemon-card-back">
        <h3 class="back-title">${pokemon.name} · Stats</h3>
        <div class="stats">${renderStats(pokemon.stats)}</div>
      </div>
    </div>
  `;

  return card;
}

async function fetchKantoPokemon() {
  try {
    const listRes = await fetch(`${API_BASE}/pokemon?limit=${KANTO_LIMIT}&offset=0`);
    if (!listRes.ok) {
      throw new Error("No se pudo obtener la lista de Pokémon.");
    }

    const { results } = await listRes.json();

    const details = await Promise.all(
      results.map(async (item) => {
        const res = await fetch(item.url);
        if (!res.ok) {
          throw new Error(`Error al cargar ${item.name}`);
        }
        return res.json();
      })
    );

    allPokemon = details.sort((a, b) => a.id - b.id);
    populateTypeFilter(allPokemon);
    applyFilters();
    statusEl.textContent = `Mostrando ${allPokemon.length} de ${KANTO_LIMIT} Pokémon de Kanto`;
  } catch (error) {
    console.error(error);
    statusEl.textContent =
      "Ocurrió un error al consultar PokeAPI. Revisa tu conexión e intenta de nuevo.";
  }
}

function populateTypeFilter(pokemonList) {
  const typesSet = new Set();
  pokemonList.forEach((p) => {
    p.types.forEach((t) => typesSet.add(t.type.name));
  });

  [...typesSet].sort().forEach((typeName) => {
    const option = document.createElement("option");
    option.value = typeName;
    option.textContent = typeName.charAt(0).toUpperCase() + typeName.slice(1);
    typeFilter.appendChild(option);
  });
}

function renderPokemon(list) {
  gridEl.innerHTML = "";

  if (list.length === 0) {
    statusEl.textContent = "No se encontraron Pokémon con ese filtro.";
    return;
  }

  statusEl.textContent = `Mostrando ${list.length} Pokémon`;

  const fragment = document.createDocumentFragment();
  list.forEach((pokemon) => fragment.appendChild(createCardElement(pokemon)));
  gridEl.appendChild(fragment);
}

function sortPokemonList(list, sortBy) {
  const sorted = [...list];
  if (sortBy === "id") {
    return sorted.sort((a, b) => a.id - b.id);
  }
  return sorted.sort(
    (a, b) => getStatValue(b, sortBy) - getStatValue(a, sortBy) || a.id - b.id
  );
}

function applyFilters() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedType = typeFilter.value;
  const sortBy = statSort.value;

  const filtered = allPokemon.filter((pokemon) => {
    const matchesName = pokemon.name.toLowerCase().includes(query);
    const matchesNumber = String(pokemon.id).includes(query.replace("#", ""));
    const matchesSearch = query === "" || matchesName || matchesNumber;
    const matchesType =
      selectedType === "all" ||
      pokemon.types.some((t) => t.type.name === selectedType);

    return matchesSearch && matchesType;
  });

  renderPokemon(sortPokemonList(filtered, sortBy));
}

function openModal(pokemon) {
  const heightMeters = (pokemon.height / 10).toFixed(1);
  const weightKg = (pokemon.weight / 10).toFixed(1);

  modalContentEl.innerHTML = `
    <div class="modal-header">
      <div>
        <span class="pokemon-id">${formatId(pokemon.id)}</span>
        <h2 class="pokemon-name">${pokemon.name}</h2>
      </div>
      <button type="button" class="close-btn" id="close-modal" aria-label="Cerrar">✕</button>
    </div>
    <img src="${getArtwork(pokemon)}" alt="${pokemon.name}" class="modal-artwork" />
    <div class="types">${renderTypes(pokemon.types)}</div>
    <div class="modal-meta">
      <div><strong>Altura:</strong> ${heightMeters} m</div>
      <div><strong>Peso:</strong> ${weightKg} kg</div>
    </div>
    <div class="stats">${renderStats(pokemon.stats)}</div>
  `;

  document.getElementById("close-modal").addEventListener("click", () => modalEl.close());
  modalEl.showModal();
}

gridEl.addEventListener("click", (e) => {
  const card = e.target.closest(".pokemon-card");
  if (card) {
    toggleCardFlip(card);
  }
});

gridEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    const card = e.target.closest(".pokemon-card");
    if (card) {
      e.preventDefault();
      toggleCardFlip(card);
    }
  }
});

modalEl.addEventListener("click", (e) => {
  if (e.target === modalEl) {
    modalEl.close();
  }
});

searchInput.addEventListener("input", applyFilters);
typeFilter.addEventListener("change", applyFilters);
statSort.addEventListener("change", applyFilters);

fetchKantoPokemon();


const resetFiltersBtn = document.getElementById("reset-filters");
function resetFilters() {
  searchInput.value = "";
  typeFilter.value = "all";
  statSort.value = "id";
  applyFilters();
}
resetFiltersBtn.addEventListener("click", resetFilters);
const hasActiveFilters =
    query !== "" || selectedType !== "all" || sortBy !== "id";
  resetFiltersBtn.disabled = !hasActiveFilters;