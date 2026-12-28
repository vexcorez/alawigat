export type TutorEvent =
  | { type: 'delta'; text: string }
  | { type: 'reset' }
  | { type: 'done'; model?: string }
  | { type: 'error'; error: string };

/** Decode our newline-delimited stream even when UTF-8 or JSON spans chunks. */
export async function* readTutorEvents(response: Response): AsyncGenerator<TutorEvent> {
  if (!response.body) throw new Error('Connection interrupted. Please try again.');
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
      if (buffer.length > 1_000_000) throw new Error('The response was too large. Please try again.');
      let boundary;
      while ((boundary = buffer.indexOf('\n')) !== -1) {
        const line = buffer.slice(0, boundary).trim();
        buffer = buffer.slice(boundary + 1);
        if (line) yield JSON.parse(line) as TutorEvent;
      }
      if (done) {
        if (buffer.trim()) yield JSON.parse(buffer) as TutorEvent;
        break;
      }
    }
  } finally { await reader.cancel().catch(() => {}); reader.releaseLock(); }
}
