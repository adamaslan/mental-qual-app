# Interactive graph guide

## Where it lives

- Graph UI: `src/components/IdeaGraph.jsx`
- Graph nodes and edges: `src/data/graphData.js`
- Belief-system descriptions: `src/data/philosophy.js`
- Live site: https://adamaslan.github.io/mental-qual-app/

## Use it

- Open the Idea Graph from the welcome or results flow.
- Search concepts from the top bar.
- Click a system or concept for its detail panel and connected nodes.
- Scroll to zoom and drag nodes to rearrange the map.
- The graph also runs as a muted background on the welcome screen; that mode is not interactive.

## Live versus in review

The app deploys to GitHub Pages. Quiz results stay in the browser session. Do not publish screenshots that include a person's quiz answers or highlighted result.

## Verification after graph changes

Run `npm run lint` and `npm run build`. Open the production build and check graph search, node details, zoom, drag, the welcome background, the results-highlight path, and a phone-width viewport.
