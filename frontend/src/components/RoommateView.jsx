import React from 'react'

export default function RoommateView({ students, roommateMap }) {
  const pairs = []
  const seen = new Set()

  for (const s of students) {
    if (seen.has(s.name)) continue
    const partnerName = roommateMap[s.name]
    if (partnerName) {
      pairs.push([s, students.find(x => x.name === partnerName)])
      seen.add(s.name)
      seen.add(partnerName)
    }
  }

  const unpaired = students.filter(s => !roommateMap[s.name] && s.roommatePreferences?.length > 0)
  const noPrefs  = students.filter(s => !roommateMap[s.name] && (!s.roommatePreferences || s.roommatePreferences.length === 0))

  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ color: '#BF5700', marginBottom: 20 }}>Roommate Assignments</h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
        {pairs.map(([a, b]) => (
          <div key={a.name} style={cardStyle('#0d2a5c')}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <StudentBadge student={a} />
              <span style={{ fontSize: 28, color: '#BF5700' }}>⇄</span>
              <StudentBadge student={b} />
            </div>
            <div style={{ marginTop: 10, fontSize: 12, color: '#aaa', textAlign: 'center' }}>
              Matched Roommates
            </div>
          </div>
        ))}
      </div>

      {(unpaired.length > 0 || noPrefs.length > 0) && (
        <div style={{ marginTop: 24 }}>
          <h3 style={{ color: '#aaa', marginBottom: 12 }}>Unpaired Students</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            {[...unpaired, ...noPrefs].map(s => (
              <div key={s.name} style={cardStyle('#0f2040')}>
                <StudentBadge student={s} />
                <div style={{ marginTop: 8, fontSize: 12, color: '#888', textAlign: 'center' }}>
                  {s.roommatePreferences?.length === 0 ? 'No preferences' : 'Unpaired'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function StudentBadge({ student }) {
  if (!student) return null
  return (
    <div style={{ textAlign: 'center', minWidth: 110 }}>
      <div style={avatarStyle}>{student.name[0]}</div>
      <div style={{ fontWeight: 700, color: '#fff', marginTop: 6 }}>{student.name}</div>
      <div style={{ fontSize: 11, color: '#aaa' }}>{student.major}</div>
      <div style={{ fontSize: 11, color: '#aaa' }}>GPA {student.gpa} · Yr {student.year}</div>
    </div>
  )
}

const cardStyle = bg => ({
  background: bg,
  borderRadius: 12,
  padding: '16px 20px',
  border: '1px solid #1a3a6a',
})

const avatarStyle = {
  width: 44,
  height: 44,
  borderRadius: '50%',
  background: '#BF5700',
  color: '#fff',
  fontWeight: 700,
  fontSize: 20,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  margin: '0 auto',
}
