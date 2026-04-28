import React, { useState } from 'react'
import { findReferralPath } from '../algorithms/index.js'
import GraphView from './GraphView.jsx'

export default function ReferralView({ students, graphData }) {
  const [startName, setStartName]   = useState(students[0]?.name || '')
  const [company,   setCompany]     = useState('')
  const [path,      setPath]        = useState(null)
  const [searched,  setSearched]    = useState(false)

  const handleSearch = () => {
    if (!startName || !company.trim()) return
    const result = findReferralPath(students, graphData.links, startName, company.trim())
    setPath(result)
    setSearched(true)
  }

  const allCompanies = [...new Set(
    students.flatMap(s => s.previousInternships.filter(i => i !== 'None'))
  )]

  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ color: '#BF5700', marginBottom: 20 }}>Internship Referral Path Finder</h2>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 24, alignItems: 'flex-end' }}>
        <div style={fieldGroup}>
          <label style={labelStyle}>Starting Student</label>
          <select value={startName} onChange={e => { setStartName(e.target.value); setSearched(false) }} style={selectStyle}>
            {students.map(s => <option key={s.name} value={s.name}>{s.name}</option>)}
          </select>
        </div>

        <div style={fieldGroup}>
          <label style={labelStyle}>Target Company</label>
          <input
            value={company}
            onChange={e => { setCompany(e.target.value); setSearched(false) }}
            placeholder="e.g. Google"
            style={inputStyle}
            list="companies"
          />
          <datalist id="companies">
            {allCompanies.map(c => <option key={c} value={c} />)}
          </datalist>
        </div>

        <button onClick={handleSearch} style={btnStyle}>
          Find Path
        </button>
      </div>

      {searched && (
        <div style={{ marginBottom: 20 }}>
          {path && path.length > 0 ? (
            <div style={{ background: '#0d2a5c', borderRadius: 10, padding: '14px 20px', border: '1px solid #BF5700' }}>
              <div style={{ color: '#aaa', fontSize: 13, marginBottom: 8 }}>Referral path to <strong style={{ color: '#FFD700' }}>{company}</strong></div>
              <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 4 }}>
                {path.map((name, i) => (
                  <React.Fragment key={name}>
                    <span style={pathNodeStyle(i === 0, i === path.length - 1)}>{name}</span>
                    {i < path.length - 1 && <span style={{ color: '#BF5700', fontSize: 20 }}>→</span>}
                  </React.Fragment>
                ))}
              </div>
              <div style={{ color: '#aaa', fontSize: 12, marginTop: 8 }}>
                {path.length - 1} hop{path.length !== 2 ? 's' : ''} — stronger connections preferred
              </div>
            </div>
          ) : (
            <div style={{ background: '#2a1a1a', borderRadius: 10, padding: '14px 20px', color: '#f88', border: '1px solid #f44' }}>
              No referral path found to <strong>{company}</strong> from <strong>{startName}</strong>.
            </div>
          )}
        </div>
      )}

      <div style={{ background: '#0a1a35', borderRadius: 12, overflow: 'hidden', height: 420 }}>
        <GraphView graphData={graphData} highlightPath={path || []} />
      </div>
    </div>
  )
}

const fieldGroup = { display: 'flex', flexDirection: 'column', gap: 4 }
const labelStyle = { color: '#aaa', fontSize: 13 }
const selectStyle = {
  background: '#0f2040', color: '#fff', border: '1px solid #1a3a6a',
  borderRadius: 8, padding: '8px 12px', fontSize: 14, minWidth: 160,
}
const inputStyle = {
  ...selectStyle, minWidth: 200,
}
const btnStyle = {
  background: '#BF5700', color: '#fff', border: 'none', borderRadius: 8,
  padding: '10px 24px', fontSize: 14, fontWeight: 600, cursor: 'pointer',
}
const pathNodeStyle = (isStart, isEnd) => ({
  background: isEnd ? '#BF5700' : isStart ? '#0d2a5c' : '#0f2040',
  color: '#fff', borderRadius: 20, padding: '4px 14px',
  fontWeight: 600, fontSize: 14,
  border: isEnd ? '2px solid #FFD700' : '1px solid #1a3a6a',
})
