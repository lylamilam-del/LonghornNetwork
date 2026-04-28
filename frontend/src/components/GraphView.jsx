import React, { useRef, useEffect, useCallback, useState } from 'react'
import ForceGraph2D from 'react-force-graph-2d'

const MAJOR_COLORS = {
  'Computer Science':                '#4CAF50',
  'Mathematics':                     '#2196F3',
  'Biology':                         '#9C27B0',
  'Chemistry':                       '#FF9800',
  'Economics':                       '#F44336',
  'Physics':                         '#00BCD4',
  'History':                         '#795548',
  'ECE':                             '#FF5722',
  'Electrical Engineering':          '#5C6BC0',
  'Business':                        '#26A69A',
  'Early Elementary Education':      '#EC407A',
  'Philosophy':                      '#7E57C2',
  'Undecided':                       '#78909C',
}
const colorOf = m => MAJOR_COLORS[m] || '#BF5700'

export default function GraphView({ graphData, highlightPath = [] }) {
  const containerRef = useRef(null)
  const [dims, setDims] = useState({ w: 800, h: 500 })

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    setDims({ w: el.offsetWidth, h: el.offsetHeight })
    const ro = new ResizeObserver(() => setDims({ w: el.offsetWidth, h: el.offsetHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const pathSet = new Set(highlightPath)

  const nodeCanvas = useCallback((node, ctx, scale) => {
    const r = 10
    const inPath = pathSet.has(node.id)
    ctx.beginPath()
    ctx.arc(node.x, node.y, r, 0, 2 * Math.PI)
    ctx.fillStyle = colorOf(node.major)
    ctx.fill()
    if (inPath) {
      ctx.strokeStyle = '#FFD700'
      ctx.lineWidth = 3
      ctx.stroke()
    }
    const fs = Math.max(12 / scale, 5)
    ctx.font = `bold ${fs}px Inter, sans-serif`
    ctx.fillStyle = '#fff'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ctx.fillText(node.name, node.x, node.y + r + 2)
    node.__r = r
  }, [highlightPath])

  const linkCanvas = useCallback((link, ctx, scale) => {
    const s = link.source, t = link.target
    if (typeof s !== 'object' || typeof t !== 'object') return
    const inPath = pathSet.has(s.id) && pathSet.has(t.id)
    const midX = (s.x + t.x) / 2
    const midY = (s.y + t.y) / 2
    const fs = Math.max(11 / scale, 5)
    ctx.save()
    ctx.font = `bold ${fs}px Inter, sans-serif`
    ctx.fillStyle = inPath ? '#FFD700' : 'rgba(255,255,255,0.7)'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(link.weight, midX, midY)
    ctx.restore()
  }, [highlightPath])

  const majors = [...new Set((graphData.nodes || []).map(n => n.major))]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, padding: '8px 12px', background: '#16213e' }}>
        {majors.map(m => (
          <span key={m} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#ccc' }}>
            <span style={{ width: 12, height: 12, borderRadius: '50%', background: colorOf(m), display: 'inline-block' }} />
            {m}
          </span>
        ))}
      </div>
      <div ref={containerRef} style={{ flex: 1, minHeight: 400, background: '#0d1117' }}>
        {dims.w > 0 && (
          <ForceGraph2D
            graphData={graphData}
            width={dims.w}
            height={dims.h}
            backgroundColor="#0d1117"
            nodeCanvasObject={nodeCanvas}
            nodeCanvasObjectMode={() => 'replace'}
            nodePointerAreaPaint={(node, color, ctx) => {
              ctx.fillStyle = color
              ctx.beginPath()
              ctx.arc(node.x, node.y, node.__r || 10, 0, 2 * Math.PI)
              ctx.fill()
            }}
            linkColor={link => {
              const s = typeof link.source === 'object' ? link.source.id : link.source
              const t = typeof link.target === 'object' ? link.target.id : link.target
              return pathSet.has(s) && pathSet.has(t) ? '#FFD700' : `rgba(191,87,0,${0.3 + link.weight * 0.06})`
            }}
            linkWidth={link => {
              const s = typeof link.source === 'object' ? link.source.id : link.source
              const t = typeof link.target === 'object' ? link.target.id : link.target
              return pathSet.has(s) && pathSet.has(t) ? 3 : link.weight * 0.4 + 0.5
            }}
            linkCanvasObject={linkCanvas}
            linkCanvasObjectMode={() => 'after'}
          />
        )}
      </div>
    </div>
  )
}
