import React, { useState, useEffect } from 'react'

const buildInitialFriendsMap = (students) =>
  Object.fromEntries(
    students.filter(s => s.friends?.length).map(s => [s.name, [...s.friends]])
  )

export default function SocialView({ students }) {
  const [selected,   setSelected]   = useState(students[0]?.name || '')
  const [friendsMap, setFriendsMap] = useState(() => buildInitialFriendsMap(students))
  const [chatsMap,   setChatsMap]   = useState({})
  const [msgTarget,  setMsgTarget]  = useState('')
  const [msgText,    setMsgText]    = useState('')

  useEffect(() => {
    setSelected(students[0]?.name || '')
    setFriendsMap(buildInitialFriendsMap(students))
    setChatsMap({})
    setMsgTarget('')
    setMsgText('')
  }, [students])

  const student = students.find(s => s.name === selected)
  const friends = friendsMap[selected] || []
  const chats   = chatsMap[selected]   || {}

  const sendFriendRequest = (toName) => {
    if (!toName || toName === selected) return
    setFriendsMap(prev => {
      const updated = { ...prev }
      updated[selected]  = [...new Set([...(updated[selected]  || []), toName])]
      updated[toName]    = [...new Set([...(updated[toName]    || []), selected])]
      return updated
    })
  }

  const sendMessage = () => {
    if (!msgTarget || !msgText.trim()) return
    const msg = msgText.trim()
    setChatsMap(prev => {
      const updated = { ...prev }
      updated[selected] = {
        ...updated[selected],
        [msgTarget]: [...(updated[selected]?.[msgTarget] || []), `[To ${msgTarget}]: ${msg}`],
      }
      updated[msgTarget] = {
        ...updated[msgTarget],
        [selected]: [...(updated[msgTarget]?.[selected] || []), `[From ${selected}]: ${msg}`],
      }
      return updated
    })
    setMsgText('')
  }

  const others = students.filter(s => s.name !== selected)

  return (
    <div style={{ padding: 24, display: 'grid', gridTemplateColumns: '220px 1fr', gap: 20, height: '100%' }}>
      {/* Student list */}
      <div>
        <h3 style={{ color: '#BF5700', marginBottom: 12 }}>Students</h3>
        {students.map(s => (
          <div
            key={s.name}
            onClick={() => setSelected(s.name)}
            style={{
              padding: '10px 14px', borderRadius: 8, marginBottom: 6, cursor: 'pointer',
              background: selected === s.name ? '#BF5700' : '#0f2040',
              border: `1px solid ${selected === s.name ? '#BF5700' : '#333'}`,
              color: '#fff', fontWeight: selected === s.name ? 700 : 400,
            }}
          >
            <div>{s.name}</div>
            <div style={{ fontSize: 11, color: selected === s.name ? '#ffd' : '#888' }}>{s.major}</div>
          </div>
        ))}
      </div>

      {/* Profile panel */}
      <div>
        <div style={{ background: '#0f2040', borderRadius: 12, padding: 20, marginBottom: 16, border: '1px solid #1a3a6a' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 12 }}>
            <div style={{ width: 52, height: 52, borderRadius: '50%', background: '#BF5700', color: '#fff', fontWeight: 700, fontSize: 22, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {student?.name[0]}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 18, color: '#fff' }}>{student?.name}</div>
              <div style={{ fontSize: 13, color: '#aaa' }}>{student?.major} · Year {student?.year} · GPA {student?.gpa}</div>
            </div>
          </div>
          <div style={{ fontSize: 12, color: '#aaa' }}>
            Internships: {student?.previousInternships.join(', ') || 'None'}
          </div>
        </div>

        {/* Friends */}
        <div style={sectionCard}>
          <h4 style={{ color: '#BF5700', marginBottom: 10 }}>Friends</h4>
          {friends.length === 0
            ? <div style={{ color: '#888', fontSize: 13 }}>None</div>
            : <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {friends.map(f => <span key={f} style={tagStyle}>{f}</span>)}
              </div>
          }
          <div style={{ marginTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {others.filter(s => !friends.includes(s.name)).map(s => (
              <button key={s.name} onClick={() => sendFriendRequest(s.name)} style={smallBtnStyle}>
                + Add {s.name}
              </button>
            ))}
          </div>
        </div>

        {/* Chat */}
        <div style={sectionCard}>
          <h4 style={{ color: '#BF5700', marginBottom: 10 }}>Chat History</h4>
          {Object.keys(chats).length === 0
            ? <div style={{ color: '#888', fontSize: 13 }}>None</div>
            : Object.entries(chats).map(([partner, msgs]) => (
                <div key={partner} style={{ marginBottom: 12 }}>
                  <div style={{ color: '#aaa', fontSize: 12, marginBottom: 4 }}>with {partner}</div>
                  {msgs.map((m, i) => (
                    <div key={i} style={{ background: '#060f1e', borderRadius: 6, padding: '5px 10px', marginBottom: 4, fontSize: 13, color: '#ddd' }}>
                      {m}
                    </div>
                  ))}
                </div>
              ))
          }
          <div style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <select value={msgTarget} onChange={e => setMsgTarget(e.target.value)} style={{ ...inputStyle, minWidth: 130 }}>
              <option value="">To...</option>
              {others.map(s => <option key={s.name} value={s.name}>{s.name}</option>)}
            </select>
            <input
              value={msgText}
              onChange={e => setMsgText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendMessage()}
              placeholder="Type a message..."
              style={{ ...inputStyle, flex: 1, minWidth: 160 }}
            />
            <button onClick={sendMessage} style={sendBtnStyle}>Send</button>
          </div>
        </div>
      </div>
    </div>
  )
}

const sectionCard = {
  background: '#0f2040', borderRadius: 12, padding: 16,
  border: '1px solid #1a3a6a', marginBottom: 16,
}
const tagStyle = {
  background: '#BF5700', color: '#fff', borderRadius: 20,
  padding: '3px 12px', fontSize: 13,
}
const smallBtnStyle = {
  background: '#0d2a5c', color: '#aaa', border: '1px solid #1a3a6a',
  borderRadius: 6, padding: '4px 10px', fontSize: 12, cursor: 'pointer',
}
const inputStyle = {
  background: '#060f1e', color: '#fff', border: '1px solid #1a3a6a',
  borderRadius: 8, padding: '7px 12px', fontSize: 13,
}
const sendBtnStyle = {
  background: '#BF5700', color: '#fff', border: 'none',
  borderRadius: 8, padding: '7px 18px', fontWeight: 600, cursor: 'pointer',
}
