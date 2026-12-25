// Client side of /api/llm. The model's answer is never trusted as-is:
// askJson parses and validates it, and returns null when it is not usable,
// so the caller can route the item to a human instead.

export async function askText(prompt: string, system = ''): Promise<string> {
  const res = await fetch('/api/llm', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ prompt, system }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'LLM request failed');
  return data.text as string;
}

export async function askJson<T>(
  prompt: string,
  isValid: (value: unknown) => value is T,
  system = 'Reply with a single JSON object and nothing else.',
): Promise<T | null> {
  try {
    const text = await askText(prompt, system);
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start === -1 || end <= start) return null;
    const value: unknown = JSON.parse(text.slice(start, end + 1));
    return isValid(value) ? value : null;
  } catch {
    return null;
  }
}
