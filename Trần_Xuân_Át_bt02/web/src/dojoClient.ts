// Minimal placeholder for future Dojo client wiring.
// You can replace this with a generated client or dojo.js integration.

export type Config = {
  toriiUrl: string;
  rpcUrl: string;
  world?: string;
};

export function loadConfig(): Config {
  return {
    toriiUrl: import.meta.env.VITE_TORII_URL ?? 'http://localhost:8080',
    rpcUrl: import.meta.env.VITE_KATANA_RPC ?? 'http://localhost:5050',
    world: import.meta.env.VITE_WORLD_ADDRESS,
  };
}
