import React, { useState, useEffect, useMemo } from 'react'
import { TEST_CASES } from './data/testCases.js'
import { buildGraphData, runGaleShapley } from './algorithms/index.js'
import GraphView from './components/GraphView.jsx'
import RoommateView from './components/RoommateView.jsx'
import ReferralView from './components/ReferralView.jsx'
import SocialView from './components/SocialView.jsx'

const TABS = [
  { id: 'graph',    label: '🗺  Graph' },
  { id: 'roommate', label: 'Roommates' },
  { id: 'referral', label: '🔗  Referral Path' },
  { id: 'social',   label: '💬  Social' },
]

export default function App() {
  const [caseIdx,  setCaseIdx]  = useState(0)
  const [tab,      setTab]      = useState('graph')
  const [loading,  setLoading]  = useState(false)

  const handleCaseChange = (i) => {
    if (i === caseIdx) return
    setLoading(true)
    setTimeout(() => { setCaseIdx(i); setLoading(false) }, 600)
  }

  const tc = TEST_CASES[caseIdx]

  const roommateMap = useMemo(() => runGaleShapley(tc.students), [caseIdx])
  const graphData   = useMemo(() => buildGraphData(tc.students, roommateMap), [caseIdx, roommateMap])

  return (
    <div style={{ minHeight: '100vh', background: '#060f1e', color: '#fff', fontFamily: 'Inter, sans-serif' }}>
      {/* Header */}
      <header style={{ background: '#BF5700', padding: '14px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 28 }}>🤘</span>
          <div>
            <div style={{ fontWeight: 700, fontSize: 20, color: '#fff', letterSpacing: 0.5 }}>Longhorn Network</div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.8)' }}>ECE 422C Lab 6: Longhorn Network</div>
          </div>
        </div>
        <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)' }}>
          {tc.students.length} students · {Object.keys(roommateMap).length / 2 | 0} roommate pairs
        </div>
      </header>

      {/* Test case selector */}
      <div style={{ background: '#0a1a35', borderBottom: '1px solid #0d2550', padding: '10px 28px', display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <span style={{ color: '#888', fontSize: 13, marginRight: 6 }}>Load Data:</span>
        {TEST_CASES.map((tc, i) => (
          <button key={i} onClick={() => handleCaseChange(i)} style={{
            background: caseIdx === i ? '#BF5700' : '#0f2040',
            color: caseIdx === i ? '#fff' : '#aaa',
            border: `1px solid ${caseIdx === i ? '#BF5700' : '#1a3a6a'}`,
            borderRadius: 8, padding: '6px 16px', fontSize: 13,
            fontWeight: caseIdx === i ? 700 : 400, cursor: 'pointer',
          }}>
            {tc.label}
          </button>
        ))}
        {loading && <span style={{ color: '#BF5700', fontSize: 13, marginLeft: 8 }}>⟳ Loading…</span>}
      </div>

      {/* Tab bar */}
      <div style={{ background: '#0a1a35', borderBottom: '1px solid #0d2550', padding: '0 28px', display: 'flex' }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            padding: '12px 20px', fontSize: 14, fontWeight: tab === t.id ? 700 : 400,
            color: tab === t.id ? '#BF5700' : '#888',
            borderBottom: tab === t.id ? '2px solid #BF5700' : '2px solid transparent',
          }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Student data panel (always visible) */}
      {!loading && (
        <div style={{ background: '#0a1a35', borderBottom: '1px solid #0a1a35', padding: '10px 28px', display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {tc.students.map(s => (
            <div key={s.name} style={{ background: '#0f2040', borderRadius: 8, padding: '6px 14px', border: '1px solid #1a3a6a', fontSize: 12 }}>
              <span style={{ fontWeight: 700, color: '#fff' }}>{s.name}</span>
              <span style={{ color: '#aaa', marginLeft: 6 }}>{s.major} · GPA {s.gpa}</span>
              {roommateMap[s.name] && (
                <span style={{ color: '#BF5700', marginLeft: 6 }}>{roommateMap[s.name]}</span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Main content */}
      <main style={{ padding: '0', minHeight: 500 }}>
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400, flexDirection: 'column', gap: 16 }}>
            <div style={{ fontSize: 40 }}>⟳</div>
            <div style={{ color: '#BF5700', fontSize: 18 }}>Loading {TEST_CASES[caseIdx].label}…</div>
          </div>
        ) : (
          <>
            {tab === 'graph'    && <GraphView graphData={graphData} />}
            {tab === 'roommate' && <RoommateView students={tc.students} roommateMap={roommateMap} />}
            {tab === 'referral' && <ReferralView students={tc.students} graphData={graphData} />}
            {tab === 'social'   && <SocialView students={tc.students} />}
          </>
        )}
      </main>

      <footer style={{ background: '#0a1a35', borderTop: '1px solid #0d2550', padding: '12px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, color: '#aaa' }}>
        <span>Created by <span style={{ color: '#BF5700', fontWeight: 600 }}>Lyla Milam</span> · April 2026</span>
        <span>Citations: <span style={{ color: '#BF5700', fontWeight: 600 }}>Claude Code</span></span>
      </footer>
    </div>
  )
}
