import { classifyHttpError } from './classify.ts';
import { VoiceError, type ProviderName } from './types.ts';

/** fetch wrapper that turns failures into VoiceError. Never includes request headers in errors. */
export async function request(provider: ProviderName, url: string, init: RequestInit): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(url, { ...init, signal: AbortSignal.timeout(120_000) });
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new VoiceError(provider, 'network', `request failed: ${reason}`);
  }
  if (!response.ok) {
    const body = await response.text().catch(() => '');
    const kind = classifyHttpError(provider, response.status, body);
    throw new VoiceError(provider, kind, `HTTP ${response.status}: ${body.slice(0, 300)}`, response.status);
  }
  return response;
}
