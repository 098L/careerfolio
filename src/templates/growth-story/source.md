# Growth Story Source

## Source

- Name: Picto - Personal Portfolio Free Template (Community)
- Figma URL: https://www.figma.com/design/7GD2KOFr8sTH3QbSucxzR1/Picto---Personal-Portfolio-Free-Template--Community---Community-?node-id=2-5
- MCP frame used: `135:701` / `Homepage`
- Template direction: Growth Story / personal traits

## MCP Findings

- The user-provided node `2:5` is a canvas. The actual homepage frame is `135:701`.
- Visual system: white base, soft lavender/cyan radial background, purple accent `#a53dff`, dark text `#132238`, muted text `#556070`.
- Structure: nav, hero with portrait and metrics, about card, work process cards, portfolio grid, capability cards, dark footer.

## Usage

This template uses the Figma file as a visual and structural reference. The implementation is recreated as React + Tailwind and mapped to `ResumeData`; it does not directly copy generated absolute-position code into the app.

## Adaptation Notes

- Preserved the Picto-style purple accent, soft hero background, portrait card, metrics strip, work process card rhythm, portfolio cards, and dark footer.
- Rebuilt layout with responsive semantic sections instead of fixed Figma coordinates.
- Mapped static text to `ResumeData` fields.
- Added dynamic repeated sections for traits, timeline items, skills, and projects.

## License Note

This is a Figma Community resource. Before reusing original assets directly in a public deployment, verify the author and license terms from the Figma resource page. Current implementation treats the design as visual reference and uses separate sample images.
