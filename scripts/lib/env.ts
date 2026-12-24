import { config } from 'dotenv';

// Loads the root .env into process.env. Values are never printed by any script.
config({ quiet: true });

export function readEnv(name: string): string | undefined {
  const value = process.env[name];
  return value && value.trim() !== '' ? value.trim() : undefined;
}

/** Reports which variable names are present, never their values. */
export function describeEnvPresence(names: readonly string[]): string {
  return names.map((name) => `${name}: ${readEnv(name) ? 'set' : 'MISSING'}`).join('\n');
}
