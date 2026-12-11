
const API_URL = "https://pokeapi.co/api/v2/pokemon/";

const pokemonList = document.getElementById("pokemonList");
const searchInput = document.getElementById("searchInput");
const typeFilter = document.getElementById("typeFilter");
const loadMoreButton = document.getElementById("loadMore");
const message = document.getElementById("message");
const totalPokemon = document.getElementById("totalPokemon");

const modal = document.getElementById("modal");
const pokemonDetails = document.getElementById("pokemonDetails");
const closeModal = document.getElementById("closeModal");

let pokemons = [];
let offset = 0;
const limit = 20;
let carregando = false;

// Tradução dos tipos
const tipos = {
    normal: "Normal",
    fire: "Fogo",
    water: "Água",
    grass: "Planta",
    electric: "Elétrico",
    ice: "Gelo",
    fighting: "Lutador",
    poison: "Veneno",
    ground: "Terra",
    flying: "Voador",
    psychic: "Psíquico",
    bug: "Inseto",
    rock: "Pedra",
    ghost: "Fantasma",
    dragon: "Dragão",
    dark: "Sombrio",
    steel: "Aço",
    fairy: "Fada"
};

// Busca os Pokémon na API
async function buscarPokemons() {
    if (carregando) return;

    carregando = true;
    loadMoreButton.disabled = true;
    message.textContent = "Carregando Pokémon...";

    try {
        const resposta = await fetch(
            `${API_URL}?limit=${limit}&offset=${offset}`
        );

        if (!resposta.ok) {
            throw new Error("Erro ao acessar a PokéAPI.");
        }

        const dados = await resposta.json();

        // Busca os detalhes dos Pokémon
        const detalhes = await Promise.all(
            dados.results.map(async (pokemon) => {
                const respostaDetalhes = await fetch(pokemon.url);

                if (!respostaDetalhes.ok) {
                    throw new Error("Erro ao buscar detalhes.");
                }

                return await respostaDetalhes.json();
            })
        );

        pokemons.push(...detalhes);
        offset += limit;

        totalPokemon.textContent = pokemons.length;

        mostrarPokemons();

    } catch (erro) {
        console.error(erro);
        message.textContent =
            "Não foi possível carregar os Pokémon. Tente novamente.";

    } finally {
        carregando = false;
        loadMoreButton.disabled = false;
        loadMoreButton.textContent = "Carregar mais Pokémon";
    }
}

// Cria os cartões dos Pokémon
function mostrarPokemons() {
    const pesquisa = searchInput.value.toLowerCase().trim();
    const tipoSelecionado = typeFilter.value;

    const filtrados = pokemons.filter(pokemon => {
        const nomeCorresponde =
            pokemon.name.includes(pesquisa) ||
            String(pokemon.id).includes(pesquisa);

        const tipoCorresponde =
            !tipoSelecionado ||
            pokemon.types.some(tipo =>
                tipo.type.name === tipoSelecionado
            );

        return nomeCorresponde && tipoCorresponde;
    });

    pokemonList.innerHTML = "";

    if (filtrados.length === 0) {
        message.textContent = "Nenhum Pokémon encontrado.";
        return;
    }

    message.textContent =
        `${filtrados.length} Pokémon encontrados.`;

    filtrados.forEach(pokemon => {
        const card = document.createElement("article");
        card.className = "pokemon-card";

        const numero = String(pokemon.id).padStart(3, "0");

        const imagem =
            pokemon.sprites.other["official-artwork"].front_default ||
            pokemon.sprites.front_default;

        const tiposHTML = pokemon.types.map(tipo => `
            <span class="type ${tipo.type.name}">
                ${tipos[tipo.type.name] || tipo.type.name}
            </span>
        `).join("");

        card.innerHTML = `
            <span class="number">#${numero}</span>

            <img
                src="${imagem || ""}"
                alt="${pokemon.name}"
                loading="lazy"
            >

            <h3>${pokemon.name}</h3>

            <div class="types">
                ${tiposHTML}
            </div>
        `;

        // Abre os detalhes ao clicar
        card.addEventListener("click", () => {
            abrirDetalhes(pokemon);
        });

        pokemonList.appendChild(card);
    });
}

// Abre a janela de detalhes
function abrirDetalhes(pokemon) {
    const numero = String(pokemon.id).padStart(3, "0");

    const imagem =
        pokemon.sprites.other["official-artwork"].front_default ||
        pokemon.sprites.front_default;

    const tiposHTML = pokemon.types.map(tipo => `
        <span class="type ${tipo.type.name}">
            ${tipos[tipo.type.name] || tipo.type.name}
        </span>
    `).join("");

    const habilidades = pokemon.abilities.map(item =>
        item.ability.name.replace("-", " ")
    ).join(", ");

    pokemonDetails.innerHTML = `
        <img src="${imagem || ""}" alt="${pokemon.name}">

        <h2>${pokemon.name}</h2>

        <p>Número: #${numero}</p>

        <div class="types">
            ${tiposHTML}
        </div>

        <p><strong>Altura:</strong> ${(pokemon.height / 10).toFixed(1)} m</p>

        <p><strong>Peso:</strong> ${(pokemon.weight / 10).toFixed(1)} kg</p>

        <p><strong>Experiência base:</strong> ${pokemon.base_experience ?? "Não disponível"}</p>

        <p><strong>Habilidades:</strong> ${habilidades}</p>
    `;

    modal.classList.remove("hidden");
}

// Fecha a janela de detalhes
function fecharModal() {
    modal.classList.add("hidden");
}

closeModal.addEventListener("click", fecharModal);

modal.addEventListener("click", (evento) => {
    if (evento.target === modal) {
        fecharModal();
    }
});

document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape") {
        fecharModal();
    }
});

// Pesquisa Pokémon
searchInput.addEventListener("input", mostrarPokemons);

// Filtra Pokémon por tipo
typeFilter.addEventListener("change", mostrarPokemons);

// Carrega mais Pokémon
loadMoreButton.addEventListener("click", buscarPokemons);

// Inicia a aplicação
buscarPokemons();
