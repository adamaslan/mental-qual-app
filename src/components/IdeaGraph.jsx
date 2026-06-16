import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { NODES, EDGES, CLUSTER_LABELS } from '../data/graphData';
import { SYSTEMS } from '../data/philosophy';

export default function IdeaGraph({ highlightSystem }) {
  const svgRef = useRef(null);
  const [selected, setSelected] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const svgEl = d3.select(svgRef.current);
    svgEl.selectAll('*').remove();

    const svg = svgEl
      .attr('width', width)
      .attr('height', height)
      .style('background', '#050508');

    const g = svg.append('g');

    // Zoom
    const zoom = d3.zoom()
      .scaleExtent([0.1, 4])
      .on('zoom', (e) => g.attr('transform', e.transform));
    svg.call(zoom);
    svg.call(zoom.transform, d3.zoomIdentity.translate(width / 2, height / 2).scale(0.65));

    // Build nodes + links arrays for simulation
    const nodes = NODES.map(n => ({ ...n }));
    const nodeById = {};
    nodes.forEach(n => { nodeById[n.id] = n; });

    const links = EDGES.map(e => ({
      ...e,
      source: nodeById[e.source],
      target: nodeById[e.target],
    }));

    // Simulation
    const sim = d3.forceSimulation(nodes)
      .force('link', d3.forceLink(links).id(d => d.id).distance(d => {
        if (d.source.type === 'system' || d.target.type === 'system') return 180;
        return 100;
      }).strength(0.4))
      .force('charge', d3.forceManyBody().strength(d => d.type === 'system' ? -800 : -200))
      .force('center', d3.forceCenter(0, 0))
      .force('collision', d3.forceCollide().radius(d => d.type === 'system' ? 60 : 30));

    // Cluster grouping force (soft)
    const clusterCenters = {
      unconscious: { x: -500, y: -300 },
      transformation: { x: 300, y: -400 },
      self: { x: 500, y: 100 },
      distortion: { x: 0, y: 400 },
      desire: { x: -400, y: 300 },
      ethics: { x: -200, y: -400 },
      consciousness: { x: 400, y: -200 },
      power: { x: 200, y: 350 },
    };

    sim.force('cluster', alpha => {
      nodes.forEach(n => {
        if (n.type === 'concept' && n.cluster) {
          const center = clusterCenters[n.cluster];
          if (center) {
            n.vx += (center.x - n.x) * alpha * 0.05;
            n.vy += (center.y - n.y) * alpha * 0.05;
          }
        }
      });
    });

    // Arrow marker
    svg.append('defs').append('marker')
      .attr('id', 'arrow')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 22)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-5L10,0L0,5')
      .attr('fill', '#374151');

    // Links
    const link = g.append('g').selectAll('line')
      .data(links)
      .join('line')
      .attr('stroke', d => {
        const sNode = typeof d.source === 'object' ? d.source : nodeById[d.source];
        if (sNode?.type === 'system') return sNode.color + '55';
        return '#1f2937';
      })
      .attr('stroke-width', 1.5)
      .attr('stroke-opacity', 0.7);

    // Node groups
    const node = g.append('g').selectAll('g')
      .data(nodes)
      .join('g')
      .attr('cursor', 'pointer')
      .call(d3.drag()
        .on('start', (e, d) => { if (!e.active) sim.alphaTarget(0.3).restart(); d.fx = d.x; d.fy = d.y; })
        .on('drag', (e, d) => { d.fx = e.x; d.fy = e.y; })
        .on('end', (e, d) => { if (!e.active) sim.alphaTarget(0); d.fx = null; d.fy = null; })
      )
      .on('click', (e, d) => { e.stopPropagation(); setSelected(d); });

    // Circles
    node.append('circle')
      .attr('r', d => d.type === 'system' ? 40 : 16)
      .attr('fill', d => d.type === 'system' ? d.color + 'dd' : d.color + '33')
      .attr('stroke', d => d.color)
      .attr('stroke-width', d => d.type === 'system' ? 2.5 : 1.5);

    // System icons / initials
    node.filter(d => d.type === 'system')
      .append('text')
      .text(d => d.label.slice(0, 2).toUpperCase())
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'central')
      .attr('fill', '#fff')
      .attr('font-size', '13px')
      .attr('font-weight', '700')
      .attr('pointer-events', 'none');

    // Labels
    node.append('text')
      .text(d => d.label)
      .attr('text-anchor', 'middle')
      .attr('y', d => d.type === 'system' ? 55 : 28)
      .attr('fill', d => d.type === 'system' ? d.color : '#9ca3af')
      .attr('font-size', d => d.type === 'system' ? '13px' : '9px')
      .attr('font-weight', d => d.type === 'system' ? '700' : '400')
      .attr('pointer-events', 'none')
      .each(function(d) {
        if (d.type === 'concept') {
          const words = d.label.split(' / ');
          d3.select(this).text('');
          words.forEach((w, i) => {
            d3.select(this).append('tspan')
              .text(w)
              .attr('x', 0)
              .attr('dy', i === 0 ? 0 : '1.1em');
          });
        }
      });

    // Cluster label bubbles
    Object.entries(clusterCenters).forEach(([key, center]) => {
      const info = CLUSTER_LABELS[key];
      if (!info) return;
      g.append('text')
        .attr('x', center.x)
        .attr('y', center.y - 80)
        .text(info.label.toUpperCase())
        .attr('text-anchor', 'middle')
        .attr('fill', info.color + '44')
        .attr('font-size', '10px')
        .attr('letter-spacing', '2px')
        .attr('pointer-events', 'none');
    });

    svg.on('click', () => setSelected(null));

    sim.on('tick', () => {
      link
        .attr('x1', d => d.source.x)
        .attr('y1', d => d.source.y)
        .attr('x2', d => d.target.x)
        .attr('y2', d => d.target.y);
      node.attr('transform', d => `translate(${d.x},${d.y})`);
    });

    // Run simulation longer for initial layout
    sim.alpha(1).restart();
    for (let i = 0; i < 200; i++) sim.tick();

    return () => sim.stop();
  }, []);

  // Filtered info for search
  const searchResults = searchTerm.length > 1
    ? NODES.filter(n => n.label.toLowerCase().includes(searchTerm.toLowerCase()))
    : [];

  return (
    <div className="relative w-full h-screen overflow-hidden">
      <svg ref={svgRef} className="w-full h-full" />

      {/* Header bar */}
      <div className="absolute top-0 left-0 right-0 bg-black/70 backdrop-blur-sm border-b border-gray-800 px-4 py-3 flex items-center gap-4 z-10">
        <h1 className="text-white font-bold text-lg shrink-0">Idea Graph</h1>
        <input
          className="flex-1 max-w-xs bg-gray-900 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-indigo-500"
          placeholder="Search concepts..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
        <span className="text-xs text-gray-500">Scroll to zoom · Drag to pan · Click nodes for detail</span>

        {/* Legend */}
        <div className="hidden lg:flex items-center gap-3 ml-auto">
          {SYSTEMS.map(s => (
            <div key={s.id} className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: s.color }} />
              <span className="text-xs text-gray-400">{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Search dropdown */}
      {searchResults.length > 0 && (
        <div className="absolute top-14 left-32 bg-gray-900 border border-gray-700 rounded-xl shadow-xl z-20 w-80 max-h-60 overflow-y-auto">
          {searchResults.map(n => (
            <button
              key={n.id}
              onClick={() => { setSelected(n); setSearchTerm(''); }}
              className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-800 border-b border-gray-800 last:border-0"
            >
              <span style={{ color: n.color }}>{n.label}</span>
              {n.cluster && <span className="ml-2 text-xs text-gray-500">({CLUSTER_LABELS[n.cluster]?.label})</span>}
            </button>
          ))}
        </div>
      )}

      {/* Detail panel */}
      {selected && (
        <div className="absolute top-16 right-4 w-80 bg-gray-900/95 backdrop-blur border border-gray-700 rounded-xl p-5 z-20 shadow-2xl">
          <div className="flex justify-between items-start mb-3">
            <div>
              <div className="text-xs uppercase tracking-wide mb-1" style={{ color: selected.color }}>
                {selected.type === 'system' ? 'Belief System' : `Concept · ${CLUSTER_LABELS[selected.cluster]?.label || ''}`}
              </div>
              <h3 className="font-bold text-white text-lg leading-tight">{selected.label}</h3>
            </div>
            <button onClick={() => setSelected(null)} className="text-gray-500 hover:text-gray-300 text-xl leading-none">&times;</button>
          </div>

          {selected.type === 'system' && (
            <p className="text-sm text-gray-400 leading-relaxed">
              {SYSTEMS.find(s => s.id === selected.id)?.description}
            </p>
          )}

          {selected.type === 'concept' && (
            <>
              <div className="mt-3">
                <div className="text-xs text-gray-500 uppercase tracking-wide mb-2">Connected Systems</div>
                <div className="flex flex-wrap gap-2">
                  {EDGES
                    .filter(e => e.source === selected.id || e.target === selected.id)
                    .map((e, i) => {
                      const otherId = e.source === selected.id ? e.target : e.source;
                      const otherNode = NODES.find(n => n.id === otherId);
                      if (!otherNode) return null;
                      return (
                        <span key={i} className="text-xs px-2 py-1 rounded-full border"
                          style={{ borderColor: otherNode.color + '88', color: otherNode.color }}>
                          {otherNode.label}
                        </span>
                      );
                    })}
                </div>
              </div>
              <div className="mt-3">
                <div className="text-xs text-gray-500 uppercase tracking-wide mb-2">Connection Labels</div>
                <div className="space-y-1">
                  {EDGES
                    .filter(e => (e.source === selected.id || e.target === selected.id) && e.label)
                    .map((e, i) => (
                      <div key={i} className="text-xs text-gray-400">· {e.label}</div>
                    ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Stats bar */}
      <div className="absolute bottom-4 left-4 bg-black/60 rounded-lg px-3 py-2 text-xs text-gray-500">
        {NODES.filter(n => n.type === 'system').length} systems · {NODES.filter(n => n.type === 'concept').length} concepts · {EDGES.length / 2} connections
      </div>
    </div>
  );
}
