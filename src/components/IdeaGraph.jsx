import { useEffect, useRef, useState, useCallback } from 'react';
import * as d3 from 'd3';
import { NODES, EDGES, CLUSTER_LABELS } from '../data/graphData';
import { SYSTEMS } from '../data/philosophy';

const SYSTEM_COLOR  = '#00e5ff';
const CONCEPT_FILL  = '#ffffff25';
const CONCEPT_STROKE = '#ffffff65';
const EDGE_DEFAULT  = '#ffffff2a';
const EDGE_SYSTEM   = '#00e5ff50';
const CLUSTER_TEXT  = '#ffffff28';

export default function IdeaGraph({ highlightSystem, background }) {
  const svgRef       = useRef(null);
  const nodeGroupRef = useRef(null); // d3 selection of node <g> elements
  const linkRef      = useRef(null); // d3 selection of link <line> elements
  const [selected, setSelected]     = useState(null);
  const [prevSelected, setPrevSelected] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Restore previous node to default concept styling
  const restoreNode = useCallback((nodeData) => {
    if (!nodeGroupRef.current || !nodeData || nodeData.type === 'system') return;
    nodeGroupRef.current
      .filter(d => d.id === nodeData.id)
      .select('circle')
      .attr('stroke', CONCEPT_STROKE)
      .attr('stroke-width', 1)
      .attr('filter', null)
      .attr('fill', CONCEPT_FILL);
  }, []);

  // Highlight selected node neon blue
  const highlightNode = useCallback((nodeData) => {
    if (!nodeGroupRef.current || !nodeData || nodeData.type === 'system') return;
    nodeGroupRef.current
      .filter(d => d.id === nodeData.id)
      .select('circle')
      .attr('stroke', SYSTEM_COLOR)
      .attr('stroke-width', 2)
      .attr('filter', 'url(#glow)')
      .attr('fill', '#00e5ff12');
  }, []);

  // Highlight edges connected to selected node
  const highlightEdges = useCallback((nodeData) => {
    if (!linkRef.current || !nodeData) return;
    linkRef.current
      .attr('stroke', d => {
        const isConnected = d.source.id === nodeData.id || d.target.id === nodeData.id;
        if (isConnected) return '#00e5ffcc';

        const src = typeof d.source === 'object' ? d.source : d.source;
        return src?.type === 'system' ? EDGE_SYSTEM : EDGE_DEFAULT;
      })
      .attr('stroke-width', d => {
        const isConnected = d.source.id === nodeData.id || d.target.id === nodeData.id;
        if (isConnected) return 2.5;

        const src = typeof d.source === 'object' ? d.source : d.source;
        return src?.type === 'system' ? 1.5 : 1;
      })
      .attr('stroke-opacity', d => {
        const isConnected = d.source.id === nodeData.id || d.target.id === nodeData.id;
        return isConnected ? 1 : 0.6;
      });
  }, []);

  // Restore edges to default styling
  const restoreEdges = useCallback(() => {
    if (!linkRef.current) return;
    linkRef.current
      .attr('stroke', d => {
        const src = typeof d.source === 'object' ? d.source : d.source;
        return src?.type === 'system' ? EDGE_SYSTEM : EDGE_DEFAULT;
      })
      .attr('stroke-width', d => {
        const src = typeof d.source === 'object' ? d.source : d.source;
        return src?.type === 'system' ? 1.5 : 1;
      })
      .attr('stroke-opacity', 1);
  }, []);

  useEffect(() => {
    const container = svgRef.current?.parentElement;
    const width  = container?.clientWidth  || window.innerWidth;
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
      g.attr('transform', `translate(${width / 2}, ${height / 2}) scale(0.5)`);
    }

    const nodes    = NODES.map(n => ({ ...n }));
    const nodeById = {};
    nodes.forEach(n => { nodeById[n.id] = n; });

    const links = EDGES.map(e => ({
      ...e,
      source: nodeById[e.source],
      target: nodeById[e.target],
    }));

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

    // Defs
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

    // Links — brighter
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

    // Save ref so highlight/restore callbacks can use it
    linkRef.current = link;

    // Node groups
    const node = g.append('g').selectAll('g')
      .data(nodes)
      .join('g')
      .attr('cursor', background ? 'default' : 'pointer');

    // Save ref so highlight/restore callbacks can use it
    nodeGroupRef.current = node;

    if (!background) {
      node.call(d3.drag()
        .on('start', (e, d) => { if (!e.active) sim.alphaTarget(0.3).restart(); d.fx = d.x; d.fy = d.y; })
        .on('drag',  (e, d) => { d.fx = e.x; d.fy = e.y; })
        .on('end',   (e, d) => { if (!e.active) sim.alphaTarget(0); d.fx = null; d.fy = null; })
      )
      .on('click', (e, d) => {
        e.stopPropagation();
        setPrevSelected(prev => prev);
        setSelected(prev => {
          if (prev?.id === d.id) return null;
          return d;
        });
      })
      .on('mouseenter', function(e, d) {
        if (d.type === 'concept') {
          d3.select(this).select('circle')
            .attr('stroke', '#00e5ff')
            .attr('stroke-width', 2)
            .attr('filter', 'url(#glow)')
            .attr('fill', '#00e5ff12');
        } else {
          // System nodes — extra outer ring on hover
          d3.select(this).select('circle')
            .attr('r', 45);
        }
      })
      .on('mouseleave', function(e, d) {
        // Only restore if this node is not the selected one
        setSelected(sel => {
          if (sel?.id !== d.id) {
            if (d.type === 'concept') {
              d3.select(this).select('circle')
                .attr('stroke', CONCEPT_STROKE)
                .attr('stroke-width', 1)
                .attr('filter', null)
                .attr('fill', CONCEPT_FILL);
            } else {
              d3.select(this).select('circle').attr('r', 42);
            }
          }
          return sel;
        });
      });
    }

    // System nodes
    node.filter(d => d.type === 'system')
      .append('circle')
      .attr('r', 42)
      .attr('fill', '#000')
      .attr('stroke', SYSTEM_COLOR)
      .attr('stroke-width', 2)
      .attr('filter', 'url(#glow)');

    node.filter(d => d.type === 'system')
      .append('text')
      .text(d => d.label.slice(0, 2).toUpperCase())
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'central')
      .attr('fill', SYSTEM_COLOR)
      .attr('font-size', '17px')
      .attr('font-weight', '700')
      .attr('pointer-events', 'none')
      .attr('filter', 'url(#glow)');

    node.filter(d => d.type === 'system')
      .append('text')
      .text(d => d.label)
      .attr('text-anchor', 'middle')
      .attr('y', 58)
      .attr('fill', SYSTEM_COLOR)
      .attr('font-size', '13px')
      .attr('font-weight', '600')
      .attr('letter-spacing', '0.05em')
      .attr('pointer-events', 'none');

    // Concept nodes — brighter
    node.filter(d => d.type === 'concept')
      .append('circle')
      .attr('r', 14)
      .attr('fill', CONCEPT_FILL)
      .attr('stroke', CONCEPT_STROKE)
      .attr('stroke-width', 1);

    node.filter(d => d.type === 'concept')
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('y', 26)
      .attr('fill', '#ffffff55')
      .attr('font-size', '10px')
      .attr('pointer-events', 'none')
      .each(function(d) {
        const parts = d.label.split(' / ');
        const sel = d3.select(this);
        parts.forEach((p, i) => {
          sel.append('tspan').text(p).attr('x', 0).attr('dy', i === 0 ? 0 : '1.1em');
        });
      });

    // Highlighted system result — pink ring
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

    // Cluster labels
    Object.entries(clusterCenters).forEach(([key, center]) => {
      const info = CLUSTER_LABELS[key];
      if (!info) return;
      g.append('text')
        .attr('x', center.x)
        .attr('y', center.y - 90)
        .text(info.label.toUpperCase())
        .attr('text-anchor', 'middle')
        .attr('fill', CLUSTER_TEXT)
        .attr('font-size', '11px')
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
    for (let i = 0; i < 200; i++) sim.tick();

    return () => sim.stop();
  }, [highlightSystem, background]);

  // Apply/remove highlight whenever selection changes
  useEffect(() => {
    if (prevSelected?.id !== selected?.id) {
      restoreNode(prevSelected);
      restoreEdges();
    }
    highlightNode(selected);
    highlightEdges(selected);
    setPrevSelected(selected);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  const searchResults = searchTerm.length > 1
    ? NODES.filter(n => n.label.toLowerCase().includes(searchTerm.toLowerCase()))
    : [];

  if (background) {
    return <svg ref={svgRef} className="w-full h-full" />;
  }

  // Find full node data from NODES (has description) even if `selected` is the sim copy
  const selectedFull = selected ? NODES.find(n => n.id === selected.id) : null;
  const sysDef = selectedFull?.type === 'system' ? SYSTEMS.find(s => s.id === selectedFull.id) : null;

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
          className="max-w-xs rounded-lg px-3 py-1.5 outline-none flex-1"
          style={{ background: '#ffffff08', border: '1px solid #ffffff18', color: '#fff', fontSize: '14px' }}
          placeholder="Search concepts..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
        <span className="text-white hidden sm:block" style={{ fontSize: '10px' }}>Scroll to zoom · Drag nodes · Click to inspect</span>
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
                <span className="ml-2 text-[10px] text-white/25">{CLUSTER_LABELS[n.cluster]?.label}</span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Detail panel */}
      {selectedFull && (
        <div
          className="absolute top-16 right-4 rounded-xl p-5 z-20 shadow-2xl overflow-y-auto"
          style={{
            background: '#0a0a0a',
            border: '1px solid #00e5ff33',
            width: '320px',
            maxHeight: 'calc(100vh - 100px)',
          }}
        >
          <div className="flex justify-between items-start mb-3">
            <div>
              <div className="text-xs uppercase tracking-wide mb-1 text-white/30">
                {selectedFull.type === 'system'
                  ? 'Belief System'
                  : CLUSTER_LABELS[selectedFull.cluster]?.label || 'Concept'}
              </div>
              <h3 className="font-bold text-white text-base leading-tight">
                {selectedFull.title || selectedFull.label}
              </h3>
            </div>
            <button
              onClick={() => setSelected(null)}
              className="text-white/25 hover:text-white text-xl leading-none ml-3 flex-shrink-0"
            >×</button>
          </div>

          {/* System node detail */}
          {selectedFull.type === 'system' && (
            <>
              <p className="text-xs text-white/55 leading-relaxed mb-3">
                {selectedFull.description || sysDef?.description}
              </p>
              {selectedFull.keyTerms?.length > 0 && (
                <div>
                  <div className="text-xs text-white/25 uppercase tracking-wide mb-2">Key Terms</div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedFull.keyTerms.map((t, i) => (
                      <span
                        key={i}
                        className="text-[10px] px-2 py-0.5 rounded-full"
                        style={{ background: '#00e5ff10', border: '1px solid #00e5ff30', color: '#00e5ffcc' }}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* Concept node detail */}
          {selectedFull.type === 'concept' && (
            <>
              {/* Full connection description */}
              {selectedFull.body && (
                <p className="text-xs text-white/60 leading-relaxed mb-4">{selectedFull.body}</p>
              )}

              {/* Per-system key terms */}
              {selectedFull.terms && Object.keys(selectedFull.terms).length > 0 && (
                <div className="mb-4">
                  <div className="text-xs text-white/25 uppercase tracking-wide mb-2">Key Terms</div>
                  <div className="space-y-1.5">
                    {Object.entries(selectedFull.terms).map(([sys, def]) => (
                      <div key={sys}>
                        <span className="text-[10px] font-semibold" style={{ color: '#00e5ffaa' }}>{sys}: </span>
                        <span className="text-[10px] text-white/45">{def}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Contrast note */}
              {selectedFull.contrast && (
                <div
                  className="text-[10px] leading-relaxed rounded-lg p-2.5 mb-4"
                  style={{ background: '#ff2d7808', border: '1px solid #ff2d7820', color: '#ff2d78aa' }}
                >
                  <span className="font-semibold">Contrast: </span>{selectedFull.contrast}
                </div>
              )}

              {/* Connected systems */}
              <div className="mb-3">
                <div className="text-xs text-white/25 uppercase tracking-wide mb-2">Connected to</div>
                <div className="flex flex-wrap gap-1.5">
                  {EDGES
                    .filter(e => e.source === selectedFull.id || e.target === selectedFull.id)
                    .map((e, i) => {
                      const otherId = e.source === selectedFull.id ? e.target : e.source;
                      const other   = NODES.find(n => n.id === otherId);
                      if (!other) return null;
                      return (
                        <span
                          key={i}
                          className="text-xs px-2 py-0.5 rounded-full border"
                          style={{
                            borderColor: other.type === 'system' ? '#00e5ff44' : '#ffffff15',
                            color:       other.type === 'system' ? '#00e5ff'   : '#ffffff50',
                          }}
                        >
                          {other.label}
                        </span>
                      );
                    })}
                </div>
              </div>

              {/* Edge labels */}
              <div>
                <div className="text-xs text-white/25 uppercase tracking-wide mb-2">Connections</div>
                <div className="space-y-1">
                  {EDGES
                    .filter(e => (e.source === selectedFull.id || e.target === selectedFull.id) && e.label)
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
          <div className="w-3 h-3 rounded-full" style={{ background: CONCEPT_FILL, border: `1px solid ${CONCEPT_STROKE}` }} />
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
