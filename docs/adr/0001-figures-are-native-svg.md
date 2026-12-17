# Figures Are Native SVG

A figure must open in Illustrator and Inkscape as editable shapes and print as vectors, so it
is built only from SVG shapes and text. Slides are HTML, which SVG can hold only through
`foreignObject`, and that renders in browsers alone. This is why figures have a kit of their
own instead of being slides exported as images.
