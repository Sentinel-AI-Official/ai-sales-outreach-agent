// Extracts and parses the JSON email object from the agent's final text output

export function parseAgentOutput(text) {
  if (!text) return null;

  // Strip code fences
  const cleaned = text.replace(/```json\s*/gi, '').replace(/```/g, '').trim();

  // Find the JSON object
  const match = cleaned.match(/\{[\s\S]*\}/);
  if (!match) return null;

  try {
    return JSON.parse(match[0]);
  } catch {
    return null;
  }
}
