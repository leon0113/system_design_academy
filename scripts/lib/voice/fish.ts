import { utf8Bytes } from './hash.ts';
import { request } from './http.ts';
import { VoiceError, type CreditStatus, type SynthesisRequest, type SynthesisResult, type VoiceProvider } from './types.ts';

const BASE_URL = 'https://api.fish.audio';
/**
 * Fish Audio docs (checked 2026-12-24): "s3-pro-free" is the $0 developer-tier model and replaces
 * "s2.1-pro-free". Unknown model names are billed as the paid "s3-pro", so only "-free" models are allowed.
 */
export const FISH_DEFAULT_MODEL = 's3-pro-free';

export function isFreeFishModel(model: string): boolean {
  return /^[a-z0-9.]+(-[a-z0-9.]+)*-free$/.test(model);
}

export class FishProvider implements VoiceProvider {
  readonly name = 'fish' as const;
  private readonly apiKey: string;
  private readonly voiceId: string;
  private readonly model: string;

  constructor(options: { apiKey: string | undefined; voiceId: string | undefined; model: string | undefined }) {
    if (!options.apiKey) throw new VoiceError('fish', 'setup', 'FISH_API_KEY is missing in .env');
    if (!options.voiceId) throw new VoiceError('fish', 'setup', 'FISH_VOICE_ID is missing in .env');
    const model = options.model ?? FISH_DEFAULT_MODEL;
    if (!isFreeFishModel(model)) {
      throw new VoiceError('fish', 'setup', `model "${model}" is not a free model. Only "-free" models are allowed.`);
    }
    this.apiKey = options.apiKey;
    this.voiceId = options.voiceId;
    this.model = model;
  }

  private headers(): Record<string, string> {
    return { Authorization: `Bearer ${this.apiKey}` };
  }

  async check(): Promise<string> {
    // Validates the key without spending credit.
    await request('fish', `${BASE_URL}/apikey/self`, { headers: this.headers() });
    let voiceNote: string;
    try {
      const response = await request('fish', `${BASE_URL}/model/${encodeURIComponent(this.voiceId)}`, { headers: this.headers() });
      const data = (await response.json()) as { title?: string; languages?: string[] };
      voiceNote = `voice found (languages: ${data.languages?.join(', ') || 'not listed'})`;
    } catch (error) {
      if (error instanceof VoiceError && error.status === 404) {
        throw new VoiceError('fish', 'setup', 'FISH_VOICE_ID was not found on Fish Audio', 404);
      }
      voiceNote = 'voice lookup failed, will be verified on first synthesis';
    }
    return `key valid, model ${this.model}, ${voiceNote}`;
  }

  async credits(): Promise<CreditStatus> {
    // The public REST docs have no credit-balance endpoint; free model runs under fair-use limits.
    return { remaining: null, unit: 'bytes', note: 'Fish Audio API does not report remaining free usage' };
  }

  cost(text: string): number {
    return utf8Bytes(text);
  }

  async synthesize({ text }: SynthesisRequest): Promise<SynthesisResult> {
    const response = await request('fish', `${BASE_URL}/v1/tts`, {
      method: 'POST',
      headers: { ...this.headers(), 'Content-Type': 'application/json', model: this.model },
      body: JSON.stringify({
        text,
        reference_id: this.voiceId,
        format: 'mp3',
        mp3_bitrate: 128,
        normalize: true,
        latency: 'balanced',
      }),
    });
    const audio = new Uint8Array(await response.arrayBuffer());
    if (audio.byteLength === 0) throw new VoiceError('fish', 'network', 'empty audio response');
    return { audio, extension: 'mp3', model: this.model, voiceId: this.voiceId };
  }
}
