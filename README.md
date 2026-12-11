# Pazneria

The public site at https://pazneria.github.io/ runs on GitHub Pages from main, at the repository root. Publish changes through a pull request. The checked-in pages use plain HTML, two stylesheets and small browser modules. Node is only needed to regenerate pages and run tests.

## Editing

Edit projects.js to add, reorder, or update projects. Use a real launch URL on the shared domain and a cover in assets/art. Feature entries use a panoramic and a small crop. The project artwork is original illustrative cover art. Scene previews come from actual builds. Keep placeholder pages and private material out of the catalog.

Update the public reading editions in editions.json when their source content changes in Pazneria/library (src/library-books/welcome.json, src/library-books/notebook.json and src/jippity-book/content.json). No private desk or signed-in content is fetched.

Run the following with Node 22.12 or newer, from the repository root.

    node build.mjs
    node --test tests/catalog.test.mjs
    python -m http.server 5196 --bind 127.0.0.1

Commit the generated index.html files and assets/js/books.js along with source changes. Check desktop and phone layouts, the slash search shortcut, saved projects, project details, keyboard focus and reduced motion. The DM Sans files retain their existing OFL license.

## Boundaries

The hub serves /games/, /worlds/, /experiments/, /reading/, /saved/, and /scenes/. Original games, 3D rooms, wikis, and research pages use their existing routes and own their own data. The retired room handoff script and captures remain available for compatibility with older clients. The current homepage does not use them.

The scenes page loads the public Lab manifest and reuses the Lab's integrity-checking isolated viewer at /lab/walkable-3d/astra-6-3/. The Lab project must be served at that path to test the complete viewer. No scene starts until a visitor selects it. Search also reads that manifest on demand. No grading data or votes are written by the hub.

Only project IDs, most recent opening times, the selected sort, and the grid/list preference are stored locally under pazneria.discover.v1. No tracking or account is required. Browser storage restrictions may prevent persistence.

## The Rain Post

The standalone game is served from /the-rain-post/ with no separate runtime or remote assets. Its spoiler-free guide is at /the-rain-post/wiki/. The illustration in assets/art/rain-post.webp was generated for this game using its title screen and party art as references. The guide uses direct game captures. The game saves under rainpost.1.*, separate from older games. Saved catalog bookmarks follow the replacement. The arcade's cabinet and legacy links live in the arcade and sword-guys repositories.
