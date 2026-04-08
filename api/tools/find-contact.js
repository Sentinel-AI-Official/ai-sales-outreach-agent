// Hunter.io Domain Search API wrapper

export async function findContact({ domain }) {
  const apiKey = process.env.HUNTER_API_KEY;

  if (!apiKey || apiKey === '...') {
    console.warn('HUNTER_API_KEY not set — returning stub result');
    return { found: false, note: 'Email lookup not configured — add HUNTER_API_KEY to enable' };
  }

  const res = await fetch(
    `https://api.hunter.io/v2/domain-search?domain=${encodeURIComponent(domain)}&api_key=${apiKey}`
  );

  if (!res.ok) {
    return { found: false, note: `Hunter.io returned ${res.status}` };
  }

  const data = await res.json();
  const emails = data.data?.emails ?? [];

  if (emails.length === 0) {
    return { found: false, note: 'No emails found for this domain' };
  }

  const top = emails[0];
  return {
    found: true,
    email: top.value,
    first_name: top.first_name ?? null,
    last_name: top.last_name ?? null,
    position: top.position ?? null,
    confidence: top.confidence ?? null,
  };
}
