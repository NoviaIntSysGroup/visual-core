# Slides Are JSON

A deck's slides are one JSON array in its `index.html`. It was chosen because it makes a deck
easy to navigate: every slide, column and block is a named piece in a fixed place. The on-slide
editor now depends on it too, as it rewrites the whole array on save. The cost is that text is
wrapped in quotes and brackets, and the array can hold no comments.
