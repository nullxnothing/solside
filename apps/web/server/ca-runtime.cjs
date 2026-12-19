const TTL = 15_000;
const hidden = state => ({ state, ca: null });

// The reserved address and RPC configuration never enter the static build.
function createHandler({ env = process.env, loadKit = () => require('./ca-watch.bundle.cjs'), now = Date.now } = {}) {
  let cached = hidden('tba');
  let expires = 0;
  let pending;
  let watch;
  let rpcFailed = false;

  async function read() {
    if (!env.SOLSIDE_MINT?.trim() && !env.SOLSIDE_CREATOR?.trim()) return hidden('tba');
    if (!env.SOLSIDE_MINT?.trim() || !env.SOLSIDE_CREATOR?.trim()) return hidden('unavailable');
    try {
      if (!watch) {
        const { createContractAddressWatch, Connection, PublicKey } = loadKit();
        new PublicKey(env.SOLSIDE_MINT.trim());
        new PublicKey(env.SOLSIDE_CREATOR.trim());
        const endpoint = env.SOLSIDE_RPC_URL?.trim() || (env.HELIUS_API_KEY?.trim()
          ? `https://beta.helius-rpc.com/?api-key=${encodeURIComponent(env.HELIUS_API_KEY.trim())}`
          : 'https://api.mainnet-beta.solana.com');
        const connection = new Connection(endpoint, {
          commitment: 'finalized',
          disableRetryOnRateLimit: true,
          fetch: (url, options) => fetch(url, { ...options, signal: AbortSignal.timeout(5000) }),
        });
        watch = createContractAddressWatch({
          mint: env.SOLSIDE_MINT,
          creator: env.SOLSIDE_CREATOR,
          connection: {
            async getMultipleAccountsInfo(...args) {
              try { return await connection.getMultipleAccountsInfo(...args); }
              catch { rpcFailed = true; throw new Error('RPC unavailable'); }
            },
          },
        });
      }
      rpcFailed = false;
      const result = await watch.check();
      if (rpcFailed) return hidden('unavailable');
      return result.state === 'live' && result.ca === env.SOLSIDE_MINT.trim()
        ? { state: 'live', ca: result.ca }
        : hidden('tba');
    } catch {
      return hidden('unavailable');
    }
  }

  return async function handler(req, res) {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    // No stale-while-revalidate: a failed verification must not publish a CA.
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=15, must-revalidate');
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET');
      res.statusCode = 405;
      res.end(JSON.stringify(hidden('unavailable')));
      return;
    }
    if (now() >= expires) {
      pending ??= read().then(value => {
        cached = value;
        expires = now() + TTL;
      }).finally(() => { pending = undefined; });
      await pending;
    }
    res.statusCode = 200;
    res.end(JSON.stringify(cached));
  };
}

module.exports = { createHandler };
