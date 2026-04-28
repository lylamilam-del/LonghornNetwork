// --- Connection Strength ---
export function calcStrength(a, b, roommateMap = {}) {
  let s = 0
  if (roommateMap[a.name] === b.name) s += 4
  for (const i of a.previousInternships) {
    if (i !== 'None' && b.previousInternships.includes(i)) s += 3
  }
  if (a.major === b.major) s += 2
  if (a.age === b.age) s += 1
  return s
}

export function buildGraphData(students, roommateMap = {}) {
  const nodes = students.map(s => ({
    id: s.name,
    ...s,
    roommate: roommateMap[s.name] || null,
  }))
  const links = []
  for (let i = 0; i < students.length; i++) {
    for (let j = i + 1; j < students.length; j++) {
      const w = calcStrength(students[i], students[j], roommateMap)
      if (w > 0) links.push({ source: students[i].name, target: students[j].name, weight: w })
    }
  }
  return { nodes, links }
}

// --- Gale-Shapley ---
export function runGaleShapley(students) {
  const nameMap = Object.fromEntries(students.map(s => [s.name, s]))
  const roommates = {}
  const nextIdx = Object.fromEntries(students.map(s => [s.name, 0]))
  const queue = students.filter(s => s.roommatePreferences.length > 0).map(s => s.name)

  while (queue.length > 0) {
    const pName = queue.shift()
    if (roommates[pName]) continue
    const proposer = nameMap[pName]
    const idx = nextIdx[pName]
    if (idx >= proposer.roommatePreferences.length) continue
    const tName = proposer.roommatePreferences[idx]
    nextIdx[pName]++
    const target = nameMap[tName]
    if (!target) { queue.push(pName); continue }

    if (!roommates[tName]) {
      roommates[pName] = tName
      roommates[tName] = pName
    } else {
      const curName = roommates[tName]
      const prefs = target.roommatePreferences
      const pRank = prefs.indexOf(pName)
      const cRank = prefs.indexOf(curName)
      const prefer = pRank !== -1 && (cRank === -1 || pRank < cRank)
      if (prefer) {
        delete roommates[curName]
        roommates[pName] = tName
        roommates[tName] = pName
        if (nextIdx[curName] < nameMap[curName].roommatePreferences.length) queue.push(curName)
      } else {
        if (nextIdx[pName] < proposer.roommatePreferences.length) queue.push(pName)
      }
    }
  }
  return roommates // { Alice: "Bob", Bob: "Alice", ... }
}

// --- Dijkstra (inverted weights: stronger = cheaper) ---
export function findReferralPath(students, links, startName, company) {
  const adj = Object.fromEntries(students.map(s => [s.name, []]))
  for (const link of links) {
    const src = typeof link.source === 'object' ? link.source.id : link.source
    const tgt = typeof link.target === 'object' ? link.target.id : link.target
    adj[src]?.push({ name: tgt, weight: link.weight })
    adj[tgt]?.push({ name: src, weight: link.weight })
  }

  const dist = Object.fromEntries(students.map(s => [s.name, Infinity]))
  const prev = {}
  dist[startName] = 0
  const visited = new Set()
  const nameMap = Object.fromEntries(students.map(s => [s.name, s]))
  const pq = [[0, startName]]

  while (pq.length > 0) {
    pq.sort((a, b) => a[0] - b[0])
    const [cost, cur] = pq.shift()
    if (visited.has(cur)) continue
    visited.add(cur)

    const student = nameMap[cur]
    if (cur !== startName && student?.previousInternships.includes(company)) {
      const path = []
      let c = cur
      while (c !== undefined) { path.unshift(c); c = prev[c] }
      return path
    }

    for (const edge of (adj[cur] || [])) {
      const newCost = cost + (10 - edge.weight)
      if (newCost < dist[edge.name]) {
        dist[edge.name] = newCost
        prev[edge.name] = cur
        pq.push([newCost, edge.name])
      }
    }
  }
  return []
}
