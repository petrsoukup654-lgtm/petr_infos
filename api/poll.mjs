const POLL_KEY = 'zs_prednaska:poll';

function getMemoryStore() {
  if (!globalThis.__zsPollStore) {
    globalThis.__zsPollStore = { counts: [0, 0, 0], round: 1 };
  }
  return globalThis.__zsPollStore;
}

function getRedisConfig() {
  const url =
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    '';
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    '';
  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ''), token };
}

async function redisPipeline(cfg, commands) {
  const res = await fetch(`${cfg.url}/pipeline`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(commands),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Redis REST error ${res.status}: ${text}`);
  }
  return res.json();
}

function parseHashResult(arr) {
  const map = {};
  if (Array.isArray(arr)) {
    for (let i = 0; i < arr.length; i += 2) {
      map[arr[i]] = arr[i + 1];
    }
  }
  return {
    counts: [
      Math.max(0, Number(map.c0 || 0) || 0),
      Math.max(0, Number(map.c1 || 0) || 0),
      Math.max(0, Number(map.c2 || 0) || 0),
    ],
    round: Math.max(1, Number(map.round || 1) || 1),
  };
}

function jsonResponse(data, status = 200) {
  return Response.json(data, {
    status,
    headers: {
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    },
  });
}

export async function GET() {
  try {
    const cfg = getRedisConfig();
    if (!cfg) {
      const mem = getMemoryStore();
      return jsonResponse({ ...mem, persistent: false });
    }

    const out = await redisPipeline(cfg, [
      ['HSETNX', POLL_KEY, 'round', '1'],
      ['HGETALL', POLL_KEY],
    ]);
    const parsed = parseHashResult(out?.[1]?.result);
    return jsonResponse({ ...parsed, persistent: true });
  } catch (err) {
    console.error('GET /api/poll failed:', err);
    return jsonResponse({ error: 'Chyba načítání ankety.' }, 500);
  }
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return jsonResponse({ error: 'Neplatný JSON požadavek.' }, 400);
    }

    const cfg = getRedisConfig();

    if (body.action === 'reset') {
      if (!cfg) {
        const mem = getMemoryStore();
        mem.counts = [0, 0, 0];
        mem.round += 1;
        return jsonResponse({ ...mem, persistent: false });
      }

      const out = await redisPipeline(cfg, [
        ['HSET', POLL_KEY, 'c0', '0', 'c1', '0', 'c2', '0'],
        ['HINCRBY', POLL_KEY, 'round', '1'],
        ['HGETALL', POLL_KEY],
      ]);
      const parsed = parseHashResult(out?.[2]?.result);
      return jsonResponse({ ...parsed, persistent: true });
    }

    if (body.action === 'vote') {
      const option = Number(body.option);
      if (!Number.isInteger(option) || option < 0 || option > 2) {
        return jsonResponse({ error: 'Neplatná volba ankety.' }, 400);
      }

      if (!cfg) {
        const mem = getMemoryStore();
        mem.counts[option] += 1;
        return jsonResponse({ ...mem, persistent: false });
      }

      const out = await redisPipeline(cfg, [
        ['HSETNX', POLL_KEY, 'round', '1'],
        ['HINCRBY', POLL_KEY, `c${option}`, '1'],
        ['HGETALL', POLL_KEY],
      ]);
      const parsed = parseHashResult(out?.[2]?.result);
      return jsonResponse({ ...parsed, persistent: true });
    }

    return jsonResponse({ error: 'Neznámá akce.' }, 400);
  } catch (err) {
    console.error('POST /api/poll failed:', err);
    return jsonResponse({ error: 'Chyba uložení hlasu.' }, 500);
  }
}
