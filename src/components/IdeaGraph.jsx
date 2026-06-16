import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { NODES, EDGES, CLUSTER_LABELS } from '../data/graphData';
import { SYSTEMS } from '../data/philosophy';

// Neon blue/white/pink palette — override per-node colors
const SYSTEM_COLOR = '#00e5ff';
const CONCEPT_FILL = '#ffffff12';
const CONCEPT_STROKE = '#ffffff30';
const EDGE_DEFAULT = '#ffffff0d';
const EDGE_SYSTEM = '#00e5ff22';
const CLUSTER_TEXT = '#ffffff18';

export default function IdeaGraph({ highlightSystem, background }) {
  const svgRef = useRef(null);
  const [selected, setSelected] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const container = svgRef.current?.parentElement;
    const width = container?.clientWidth || window.innerWidth;
    const height = container?.clientHeight || window.innerHeight;

    const svgEl = d3.select(svgRef.current);
    svgEl.selectAll('*').remove();

    const svg = svgEl
      .attr('width', width)
      .attr('height', height)
      .style('background', '#000');

    const g = svg.append('g');

    const zoom = d3.zoom()
      .scaleExtent([0.08, 5])
      .on('zoom', (e) => g.attr('transform', e.transform));

    if (!background) {
      svg.call(zoom);
      svg.call(zoom.transform, d3.zoomIdentity.translate(width / 2, height / 2).scale(0.6));
    } else {
      // background mode — slightly zoomed out, no interaction
      g.attr('transform', `translate(${width / 2}, ${height / 2}) scale(0.5)`);
    }

    const nodes = NODES.map(n => ({ ...n }));
    const nodeById = {};
    nodes.forEach(n => { nodeById[n.id] = n; });

    const links = EDGES.map(e => ({
      ...e,
      source: nodeById[e.source],
      target: nodeById[e.target],
    }));

    // Cluster centers
    const clusterCenters = {
      unconscious:    { x: -520, y: -280 },
      transformation: { x:  320, y: -420 },
      self:           { x:  520, y:  80  },
      distortion:     { x:   0,  y:  430 },
      desire:         { x: -420, y:  320 },
      ethics:         { x: -200, y: -420 },
      consciousness:  { x:  420, y: -200 },
      power:          { x:  200, y:  360 },
    };

    const sim = d3.forceSimulation(nodes)
      .force('link', d3.forceLink(links).id(d => d.id)
        .distance(d => (d.source.type === 'system' || d.target.type === 'system') ? 200 : 110)
        .strength(0.35))
      .force('charge', d3.forceManyBody().strength(d => d.type === 'system' ? -900 : -180))
      .force('center', d3.forceCenter(0, 0))
      .force('collision', d3.forceCollide().radius(d => d.type === 'system' ? 65 : 28));

    sim.force('cluster', alpha => {
      nodes.forEach(n => {
        if (n.type === 'concept' && n.cluster) {
          const c = clusterCenters[n.cluster];
          if (c) { n.vx += (c.x - n.x) * alpha * 0.04; n.vy += (c.y - n.y) * alpha * 0.04; }
        }
      });
    });

    // Defs — glow filter
    const defs = svg.append('defs');
    const filter = defs.append('filter').attr('id', 'glow').attr('x', '-50%').attr('y', '-50%').attr('width', '200%').attr('height', '200%');
    filter.append('feGaussianBlur').attr('stdDeviation', '4').attr('result', 'coloredBlur');
    const feMerge = filter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    const filterPink = defs.append('filter').attr('id', 'glow-pink').attr('x', '-50%').attr('y', '-50%').attr('width', '200%').attr('height', '200%');
    filterPink.append('feGaussianBlur').attr('stdDeviation', '3').attr('result', 'coloredBlur');
    const feMerge2 = filterPink.append('feMerge');
    feMerge2.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge2.append('feMergeNode').attr('in', 'SourceGraphic');

    // Links
    const link = g.append('g').selectAll('line')
      .data(links)
      .join('line')
      .attr('stroke', d => {
        const src = typeof d.source === 'object' ? d.source : nodeById[d.source];
        return src?.type === 'system' ? EDGE_SYSTEM : EDGE_DEFAULT;
      })
      .attr('stroke-width', d => {
        const src = typeof d.source === 'object' ? d.source : nodeById[d.source];
        return src?.type === 'system' ? 1.5 : 1;
      })
      .attr('stroke-opacity', 1);

    // Node groups
    const node = g.append('g').selectAll('g')
      .data(nodes)
      .join('g')
      .attr('cursor', background ? 'default' : 'pointer');

    if (!background) {
      node.call(d3.drag()
        .on('start', (e, d) => { if (!e.active) sim.alphaTarget(0.3).restart(); d.fx = d.x; d.fy = d.y; })
        .on('drag', (e, d) => { d.fx = e.x; d.fy = e.y; })
        .on('end', (e, d) => { if (!e.active) sim.alphaTarget(0); d.fx = null; d.fy = null; })
      ).on('click', (e, d) => { e.stopPropagation(); setSelected(d); });
    }

    // System nodes — neon blue circle with glow
    node.filter(d => d.type === 'system')
      .append('circle')
      .attr('r', 42)
      .attr('fill', '#000')
      .attr('stroke', SYSTEM_COLOR)
      .attr('stroke-width', 2)
      .attr('filter', 'url(#glow)');

    // System initials
    node.filter(d => d.type === 'system')
      .append('text')
      .text(d => d.label.slice(0, 2).toUpperCase())
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'central')
      .attr('fill', SYSTEM_COLOR)
      .attr('font-size', '14px')
      .attr('font-weight', '700')
      .attr('pointer-events', 'none')
      .attr('filter', 'url(#glow)');

    // System labels below
    node.filter(d => d.type === 'system')
      .append('text')
      .text(d => d.label)
      .attr('text-anchor', 'middle')
      .attr('y', 58)
      .attr('fill', SYSTEM_COLOR)
      .attr('font-size', '11px')
      .attr('font-weight', '600')
      .attr('letter-spacing', '0.05em')
      .attr('pointer-events', 'none');

    // Concept nodes — small white dots
    node.filter(d => d.type === 'concept')
      .append('circle')
      .attr('r', 14)
      .attr('fill', CONCEPT_FILL)
      .attr('stroke', CONCEPT_STROKE)
      .attr('stroke-width', 1);

    // Concept labels
    node.filter(d => d.type === 'concept')
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('y', 26)
      .attr('fill', '#ffffff45')
      .attr('font-size', '8px')
      .attr('pointer-events', 'none')
      .each(function(d) {
        const parts = d.label.split(' / ');
        const sel = d3.select(this);
        parts.forEach((p, i) => {
          sel.append('tspan').text(p).attr('x', 0).attr('dy', i === 0 ? 0 : '1.1em');
        });
      });

    // Highlighted system node (result) — pink ring
    if (highlightSystem) {
      node.filter(d => d.id === highlightSystem)
        .append('circle')
        .attr('r', 54)
        .attr('fill', 'none')
        .attr('stroke', '#ff2d78')
        .attr('stroke-width', 1.5)
        .attr('stroke-dasharray', '4,3')
        .attr('filter', 'url(#glow-pink)');
    }

    // Cluster text labels
    Object.entries(clusterCenters).forEach(([key, center]) => {
      const info = CLUSTER_LABELS[key];
      if (!info) return;
      g.append('text')
        .attr('x', center.x)
        .attr('y', center.y - 90)
        .text(info.label.toUpperCase())
        .attr('text-anchor', 'middle')
        .attr('fill', CLUSTER_TEXT)
        .attr('font-size', '9px')
        .attr('letter-spacing', '3px')
        .attr('pointer-events', 'none');
    });

    if (!background) svg.on('click', () => setSelected(null));

    sim.on('tick', () => {
      link
        .attr('x1', d => d.source.x).attr('y1', d => d.source.y)
        .attr('x2', d => d.target.x).attr('y2', d => d.target.y);
      node.attr('transform', d => `translate(${d.x},${d.y})`);
    });

    sim.alpha(1).restart();
    // Pre-warm layout
    for (let i = 0; i < 200; i++) sim.tick();

    return () => sim.stop();
  }, [highlightSystem, background]);

  const searchResults = searchTerm.length > 1
    ? NODES.filter(n => n.label.toLowerCase().includes(searchTerm.toLowerCase()))
    : [];

  if (background) {
    return <svg ref={svgRef} className="w-full h-full" />;
  }

  return (
    <div className="relative w-full h-screen overflow-hidden" style={{ background: '#000' }}>
      <svg ref={svgRef} className="w-full h-full" />

      {/* Top bar */}
      <div
        className="absolute top-0 left-0 right-0 px-5 py-3 flex items-center gap-4 z-10"
        style={{ background: 'linear-gradient(to bottom, #000000cc, transparent)' }}
      >
        <span className="font-bold text-sm tracking-wider" style={{ color: '#00e5ff', textShadow: '0 0 10px #00e5ff88' }}>
          IDEA GRAPH
        </span>
        <input
          className="max-w-xs rounded-lg px-3 py-1.5 text-sm outline-none flex-1"
          style={{
            background: '#ffffff08',
            border: '1px solid #ffffff18',
            color: '#fff',
          }}
          placeholder="Search concepts..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
        <span className="text-xs text-white/20 hidden sm:block">Scroll to zoom · Drag nodes · Click to inspect</span>
      </div>

      {/* Search dropdown */}
      {searchResults.length > 0 && (
        <div
          className="absolute top-14 left-40 rounded-xl shadow-2xl z-20 w-72 max-h-56 overflow-y-auto"
          style={{ background: '#111', border: '1px solid #ffffff18' }}
        >
          {searchResults.map(n => (
            <button
              key={n.id}
              onClick={() => { setSelected(n); setSearchTerm(''); }}
              className="w-full text-left px-4 py-2.5 text-sm transition-all hover:bg-white/5 border-b last:border-0"
              style={{ borderColor: '#ffffff0a', color: n.type === 'system' ? '#00e5ff' : '#ffffff60' }}
            >
              {n.label}
              {n.cluster && (
                <span className="ml-2 text-[10px] text-white/25">
                  {CLUSTER_LABELS[n.cluster]?.label}
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Detail panel */}
      {selected && (
        <div
          className="absolute top-16 right-4 w-76 rounded-xl p-5 z-20 shadow-2xl"
          style={{ background: '#0a0a0a', border: '1px solid #00e5ff22', width: '300px' }}
        >
          <div className="flex justify-between items-start mb-3">
            <div>
              <div className="text-xs uppercase tracking-wide mb-1 text-white/30">
                {selected.type === 'system' ? 'Belief System' : CLUSTER_LABELS[selected.cluster]?.label || 'Concept'}
              </div>
              <h3 className="font-bold text-white text-base leading-tight">{selected.label}</h3>
            </div>
            <button
              onClick={() => setSelected(null)}
              className="text-white/25 hover:text-white text-xl leading-none ml-3"
            >×</button>
          </div>

          {selected.type === 'system' && (
            <p className="text-xs text-white/45 leading-relaxed">
              {SYSTEMS.find(s => s.id === selected.id)?.description}
            </p>
          )}

          {selected.type === 'concept' && (
            <>
              <div className="mt-3">
                <div className="text-xs text-white/25 uppercase tracking-wide mb-2">Connected to</div>
                <div className="flex flex-wrap gap-1.5">
                  {EDGES
                    .filter(e => e.source === selected.id || e.target === selected.id)
                    .map((e, i) => {
                      const otherId = e.source === selected.id ? e.target : e.source;
                      const other = NODES.find(n => n.id === otherId);
                      if (!other) return null;
                      return (
                        <span
                          key={i}
                          className="text-xs px-2 py-0.5 rounded-full border"
                          style={{
                            borderColor: other.type === 'system' ? '#00e5ff44' : '#ffffff15',
                            color: other.type === 'system' ? '#00e5ff' : '#ffffff50',
                          }}
                        >
                          {other.label}
                        </span>
                      );
                    })}
                </div>
              </div>
              <div className="mt-3">
                <div className="text-xs text-white/25 uppercase tracking-wide mb-2">Connections</div>
                <div className="space-y-1">
                  {EDGES
                    .filter(e => (e.source === selected.id || e.target === selected.id) && e.label)
                    .map((e, i) => (
                      <div key={i} className="text-xs text-white/35">· {e.label}</div>
                    ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Stats */}
      <div
        className="absolute bottom-4 left-4 rounded-lg px-3 py-2 text-xs"
        style={{ background: '#000000aa', color: '#ffffff25' }}
      >
        {NODES.filter(n => n.type === 'system').length} systems · {NODES.filter(n => n.type === 'concept').length} concepts · {EDGES.length / 2} connections
      </div>

      {/* Mini legend */}
      <div
        className="absolute bottom-4 right-4 rounded-lg px-3 py-2 text-xs space-y-1"
        style={{ background: '#000000aa' }}
      >
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full border" style={{ borderColor: '#00e5ff', boxShadow: '0 0 6px #00e5ff88' }} />
          <span style={{ color: '#ffffff30' }}>Systems</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full" style={{ background: '#ffffff15', border: '1px solid #ffffff30' }} />
          <span style={{ color: '#ffffff30' }}>Concepts</span>
        </div>
        {highlightSystem && (
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full border border-dashed" style={{ borderColor: '#ff2d78' }} />
            <span style={{ color: '#ff2d7888' }}>Your result</span>
          </div>
        )}
      </div>
    </div>
  );
}
