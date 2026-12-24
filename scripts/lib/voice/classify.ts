import type { ProviderName, VoiceErrorKind } from './types.ts';

/**
 * Maps an HTTP error to a VoiceErrorKind.
 *
 * Fish Audio (documented): 402 insufficient_balance / api_key_spend_limit_exceeded,
 * 401 invalid_api_key, 429 concurrency_exceeded, 400 bad request.
 *
 * ElevenLabs: its public docs only document 422. The quota and permission markers below
 * ("quota_exceeded", "payment_required", free-tier voice restrictions) are assumptions based on
 * observed API behaviour and are matched loosely on the response body.
 */
export function classifyHttpError(provider: ProviderName, status: number, body: string): VoiceErrorKind {
  const text = body.toLowerCase();
  if (status === 429) {
    // ElevenLabs may also use 429 for a finished quota.
    if (provider === 'elevenlabs' && text.includes('quota')) return 'exhausted';
    return 'rate_limit';
  }
  if (status === 402) return 'exhausted';
  if (status >= 500) return 'network';
  if (provider === 'elevenlabs') {
    const exhaustedMarkers = [
      'quota_exceeded',
      'payment_required',
      'paid_plan_required',
      'free_users_not_allowed',
      'subscription',
      'credits',
    ];
    if (exhaustedMarkers.some((marker) => text.includes(marker))) return 'exhausted';
  }
  if (provider === 'fish' && (text.includes('insufficient') || text.includes('spend_limit'))) return 'exhausted';
  return 'setup';
}
