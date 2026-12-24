export type ProviderName = 'fish' | 'elevenlabs';

export interface SynthesisRequest {
  text: string;
}

export interface SynthesisResult {
  audio: Uint8Array;
  /** File extension without dot, e.g. "mp3". */
  extension: string;
  model: string;
  voiceId: string;
}

export interface CreditStatus {
  /** Remaining units if the API reports them, otherwise null (unknown). */
  remaining: number | null;
  unit: 'characters' | 'bytes' | 'unknown';
  note: string;
}

export interface VoiceProvider {
  readonly name: ProviderName;
  /** Throws VoiceError(kind: 'setup') if keys, voice or model are not usable. Costs no credit. */
  check(): Promise<string>;
  credits(): Promise<CreditStatus>;
  /** How many units of `unit` this text will consume. */
  cost(text: string): number;
  synthesize(request: SynthesisRequest): Promise<SynthesisResult>;
}

/**
 * exhausted: credits or quota finished, or plan does not allow voice/model -> switch provider.
 * rate_limit: temporary -> retry with backoff.
 * setup: wrong key or invalid request -> report and stop, never hide by switching.
 */
export type VoiceErrorKind = 'exhausted' | 'rate_limit' | 'setup' | 'network';

export class VoiceError extends Error {
  readonly kind: VoiceErrorKind;
  readonly provider: ProviderName;
  readonly status: number | null;

  constructor(provider: ProviderName, kind: VoiceErrorKind, message: string, status: number | null = null) {
    super(`[${provider}] ${kind}: ${message}`);
    this.name = 'VoiceError';
    this.provider = provider;
    this.kind = kind;
    this.status = status;
  }
}
