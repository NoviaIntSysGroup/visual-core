# No Build Step

Decks and figures are plain HTML, CSS and scripts that the browser runs as they are written,
with nothing to install or compile. This keeps the core as simple as possible and makes sure
everything works offline, opened straight from a folder. The cost is that browsers refuse
modules and `fetch` on pages opened that way, so scripts are classic `<script>` tags and a
chart's data is copied into its deck.
