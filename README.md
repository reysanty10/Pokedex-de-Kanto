# Pokédex de Kanto (1 - 151)

Aplicación web interactiva que consume la [PokeAPI](https://pokeapi.co/) para mostrar los primeros 151 Pokémon de la región de Kanto, con búsqueda en tiempo real, filtrado por tipo, ordenamiento por estadísticas base y tarjetas giratorias en 3D[cite: 1, 2].

## Características

* **Catálogo completo de Kanto:** Carga y ordena los Pokémon del `#001` al `#151` desde PokeAPI[cite: 1, 2].
* **Búsqueda instantánea:** Filtra por nombre o número de Pokédex mientras escribes[cite: 1, 2].
* **Filtro por tipo:** Permite mostrar Pokémon pertenecientes a un tipo específico[cite: 1, 2].
* **Ordenamiento por estadísticas:** Ordena de mayor a menor según `hp`, `attack`, `defense`, `special-attack`, `special-defense` o `speed`, o vuelve al orden numérico (`#1 - #151`).
* **Tarjetas giratorias 3D:** Al hacer clic (o pulsar `Enter` / `Espacio`) sobre una tarjeta, gira para mostrar sus estadísticas base con barras proporcionales; en el frente se mantienen el número, la ilustración oficial, el nombre y los tipos[cite: 1, 2].
* **Colores dinámicos por tipo:** Cada insignia y tarjeta adapta su tono según el tipo principal del Pokémon[cite: 3].

## Estructura del proyecto

* `index.html`: Estructura principal de la interfaz, controles de búsqueda/filtrado/ordenamiento y contenedor de la grilla[cite: 1].
* `app.js`: Obtención de datos desde PokeAPI, filtros y ordenamiento combinados, renderizado de tarjetas y delegación de eventos[cite: 2].
* `styles.css`: Diseño en modo oscuro, variables de color por tipo, grilla responsiva y animación de giro 3D[cite: 3].

## Uso

No requiere instalación de dependencias ni pasos de compilación:

1. Clona o descarga el repositorio en tu equipo.
2. Abre `index.html` directamente en tu navegador o sírvelo con un servidor local (por ejemplo, *Live Server* en VS Code)[cite: 1].

## API utilizada

* [PokeAPI v2](https://pokeapi.co/api/v2) — Endpoints `/pokemon` y detalle individual de cada Pokémon[cite: 2].
