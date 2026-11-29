// Voice commands via the browser SpeechRecognition API. Commands are parsed
// locally and ALWAYS confirmed by the caller before any important change.
export function isVoiceSupported(): boolean {
  return typeof window !== 'undefined' && !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
}

export type VoiceCommand =
  | { type: 'complete-habit'; habitName: string }
  | { type: 'log-study'; minutes: number; subject: string }
  | { type: 'show-progress' }
  | { type: 'start-focus' }
  | { type: 'create-habit'; habitName: string }
  | { type: 'unknown'; text: string };

export function parseVoiceCommand(text: string): VoiceCommand {
  const t = text.toLowerCase().trim();
  let m = t.match(/mark (?:my )?(.+?) (?:habit )?complete/);
  if (m) return { type: 'complete-habit', habitName: m[1] };
  m = t.match(/add (\d+) (?:hours?|hrs?) (?:of )?(.+)/);
  if (m) return { type: 'log-study', minutes: Number(m[1]) * 60, subject: m[2] };
  m = t.match(/add (\d+) minutes? (?:of )?(.+)/);
  if (m) return { type: 'log-study', minutes: Number(m[1]), subject: m[2] };
  if (t.includes('weekly progress') || t.includes('show my progress')) return { type: 'show-progress' };
  if (t.includes('start a focus session') || t.includes('start focus')) return { type: 'start-focus' };
  m = t.match(/create (?:a )?new (.+?) habit/);
  if (m) return { type: 'create-habit', habitName: m[1] };
  return { type: 'unknown', text };
}

export function listenOnce(onResult: (text: string) => void, onError: (e: any) => void) {
  const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!SR) { onError(new Error('Speech recognition is not supported in this browser')); return; }
  const rec = new SR();
  rec.lang = 'en-US';
  rec.interimResults = false;
  rec.onresult = (e: any) => onResult(e.results[0][0].transcript);
  rec.onerror = onError;
  rec.start();
}
