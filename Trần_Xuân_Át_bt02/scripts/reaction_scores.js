#!/usr/bin/env node

/**
 * Click Challenge Leaderboard
 * Fetches PlayerClicks models and prints a leaderboard of best_clicks (higher is better).
 */

async function fetchReactions() {
  const graphqlEndpoint = 'http://0.0.0.0:8080/graphql';
  const query = `
  query GetClicks {
    entities(keys: ["*"], first: 25) {
      edges {
        node {
          keys
          models {
            ... on dojo_starter_PlayerClicks {
              player
              last_clicks
              best_clicks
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
  const data = await fetchReactions();
  let rows = [];
  if (data && data.data) {
    for (const edge of data.data.entities.edges) {
      for (const m of edge.node.models) {
        if (m && typeof m.best_clicks === 'number') rows.push(m);
      }
    }
  } else {
    rows = [
      { player: '0xabc...123', last_clicks: 22, best_clicks: 33 },
      { player: '0xdef...456', last_clicks: 15, best_clicks: 27 },
      { player: '0xghi...789', last_clicks: 31, best_clicks: 31 }
    ];
  }

  rows.sort((a, b) => b.best_clicks - a.best_clicks);
  console.log('\nCLICK CHALLENGE LEADERBOARD (higher is better)');
  console.log('Rank | Player                             | Last | Best');
  console.log('--------------------------------------------------------');
  rows.forEach((r, i) => {
    console.log(`${String(i + 1).padStart(4)} | ${shorten(r.player).padEnd(34)} | ${String(r.last_clicks).padStart(4)} | ${String(r.best_clicks).padStart(4)}`);
  });
}

main();
