import { charCount } from './hash.ts';
import { request } from './http.ts';
import { VoiceError, type CreditStatus, type SynthesisRequest, type SynthesisResult, type VoiceProvider } from './types.ts';

const BASE_URL = 'https://api.elevenlabs.io';
/** Preference order. Verified at runtime against GET /v1/models: the chosen model must list "bn". */
export const ELEVENLABS_MODEL_PREFERENCE = ['eleven_v3', 'eleven_v4', 'eleven_v4_turbo'] as const;

/**
 * Used only when the API key lacks the models_read permission, so GET /v1/models cannot verify Bengali.
 * ElevenLabs docs (checked 2026-12-24) list Bengali (bn) for eleven_v3. This is a documented fallback, not a runtime check.
 */
export const ELEVENLABS_FALLBACK_MODEL = 'eleven_v3';

export function isMissingPermission(error: unknown): boolean {
  return error instanceof VoiceError && error.status === 401 && error.message.includes('missing_permissions');
}

export interface ElevenLabsModel {
  model_id: string;
  can_do_text_to_speech?: boolean;
  requires_alpha_access?: boolean;
  languages?: { language_id: string; name: string }[];
}

export function supportsBengali(model: ElevenLabsModel): boolean {
  return Boolean(model.can_do_text_to_speech) && !model.requires_alpha_access &&
    (model.languages ?? []).some((language) => language.language_id.toLowerCase() === 'bn');
}

/** Picks the configured model if it supports Bengali, else the first preferred one that does. */
export function pickBengaliModel(models: ElevenLabsModel[], configured: string | undefined): string | null {
  if (configured) {
    const match = models.find((model) => model.model_id === configured);
    return match && supportsBengali(match) ? configured : null;
  }
  for (const id of ELEVENLABS_MODEL_PREFERENCE) {
    const match = models.find((model) => model.model_id === id);
    if (match && supportsBengali(match)) return id;
  }
  return models.find(supportsBengali)?.model_id ?? null;
}

export class ElevenLabsProvider implements VoiceProvider {
  readonly name = 'elevenlabs' as const;
  private readonly apiKey: string;
  private readonly voiceId: string;
  private readonly configuredModel: string | undefined;
  private model: string | null = null;
  private readonly warnings: string[] = [];

  constructor(options: { apiKey: string | undefined; voiceId: string | undefined; model: string | undefined }) {
    if (!options.apiKey) throw new VoiceError('elevenlabs', 'setup', 'ELEVENLABS_API_KEY is missing in .env');
    if (!options.voiceId) throw new VoiceError('elevenlabs', 'setup', 'ELEVENLABS_VOICE_ID is missing in .env');
    this.apiKey = options.apiKey;
    this.voiceId = options.voiceId;
    this.configuredModel = options.model;
  }

  private headers(): Record<string, string> {
    return { 'xi-api-key': this.apiKey };
  }

  private async resolveModel(): Promise<string> {
    if (this.model) return this.model;
    let models: ElevenLabsModel[];
    try {
      const response = await request('elevenlabs', `${BASE_URL}/v1/models`, { headers: this.headers() });
      models = (await response.json()) as ElevenLabsModel[];
    } catch (error) {
      if (!isMissingPermission(error)) throw error;
      this.model = this.configuredModel ?? ELEVENLABS_FALLBACK_MODEL;
      this.warnings.push(`key lacks models_read; Bengali support of ${this.model} not verified at runtime`);
      return this.model;
    }
    const picked = pickBengaliModel(models, this.configuredModel);
    if (!picked) {
      const reason = this.configuredModel
        ? `ELEVENLABS_MODEL "${this.configuredModel}" does not list Bengali (bn)`
        : 'no available model lists Bengali (bn)';
      throw new VoiceError('elevenlabs', 'setup', reason);
    }
    this.model = picked;
    return picked;
  }

  async check(): Promise<string> {
    const model = await this.resolveModel();
    let voiceNote = 'voice found';
    try {
      await request('elevenlabs', `${BASE_URL}/v1/voices/${encodeURIComponent(this.voiceId)}`, { headers: this.headers() });
    } catch (error) {
      if (!isMissingPermission(error)) throw error;
      this.warnings.push('key lacks voices_read; voice not verified');
      voiceNote = 'voice not verified';
    }
    const credit = await this.credits();
    const warnings = this.warnings.length > 0 ? ` | WARNING: ${this.warnings.join('; ')}` : '';
    return `model ${model}, ${voiceNote}, ${credit.note}${warnings}`;
  }

  async credits(): Promise<CreditStatus> {
    let response: Response;
    try {
      response = await request('elevenlabs', `${BASE_URL}/v1/user/subscription`, { headers: this.headers() });
    } catch (error) {
      if (!isMissingPermission(error)) throw error;
      return { remaining: null, unit: 'characters', note: 'credits unknown (key lacks user_read)' };
    }
    const data = (await response.json()) as { tier?: string; character_count: number; character_limit: number };
    const remaining = Math.max(0, data.character_limit - data.character_count);
    return { remaining, unit: 'characters', note: `${remaining} characters left (tier: ${data.tier ?? 'unknown'})` };
  }

  cost(text: string): number {
    return charCount(text);
  }

  async synthesize({ text }: SynthesisRequest): Promise<SynthesisResult> {
    const model = await this.resolveModel();
    const url = `${BASE_URL}/v1/text-to-speech/${encodeURIComponent(this.voiceId)}?output_format=mp3_44100_128`;
    const response = await request('elevenlabs', url, {
      method: 'POST',
      headers: { ...this.headers(), 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
      body: JSON.stringify({ text, model_id: model, language_code: 'bn' }),
    });
    const audio = new Uint8Array(await response.arrayBuffer());
    if (audio.byteLength === 0) throw new VoiceError('elevenlabs', 'network', 'empty audio response');
    return { audio, extension: 'mp3', model, voiceId: this.voiceId };
  }
}
