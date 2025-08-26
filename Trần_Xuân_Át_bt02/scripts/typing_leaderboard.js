#!/usr/bin/env node

/**
 * Typing Speed Test Leaderboard (WPM)
 * Fetches PlayerTyping models and prints a leaderboard of best_wpm (higher is better).
 */

async function fetchTypingStats() {
  const graphqlEndpoint = 'http://0.0.0.0:8080/graphql';
  const query = `
  query GetTyping {
    entities(keys: ["*"], first: 50) {
      edges {
        node {
          keys
          models {
            ... on dojo_starter_PlayerTyping {
              player
              last_wpm
              best_wpm
            }
          }
        }
      }
    }
  }
  `;

  try {
    const response = await fetch(graphqlEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ query })
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (e) {
    console.error('Failed to fetch. Showing sample data. Error:', e.message);
    return null;
  }
}

function shorten(addr) {
  if (!addr) return 'unknown';
  return addr.length > 18 ? `${addr.slice(0, 10)}...${addr.slice(-8)}` : addr;
}

async function main() {
  const data = await fetchTypingStats();
  let rows = [];
  if (data && data.data) {
    for (const edge of data.data.entities.edges) {
      for (const m of edge.node.models) {
        if (m && typeof m.best_wpm === 'number') rows.push(m);
      }
    }
  } else {
    rows = [
      { player: '0xabc...123', last_wpm: 52, best_wpm: 72 },
      { player: '0xdef...456', last_wpm: 39, best_wpm: 60 },
      { player: '0xghi...789', last_wpm: 80, best_wpm: 80 }
    ];
  }

  rows.sort((a, b) => b.best_wpm - a.best_wpm);
  console.log('\nTYPING SPEED LEADERBOARD (higher is better)');
  console.log('Rank | Player                             | Last WPM | Best WPM');
  console.log('---------------------------------------------------------------');
  rows.forEach((r, i) => {
    console.log(`${String(i + 1).padStart(4)} | ${shorten(r.player).padEnd(34)} | ${String(r.last_wpm).padStart(8)} | ${String(r.best_wpm).padStart(8)}`);
  });
}

main();
