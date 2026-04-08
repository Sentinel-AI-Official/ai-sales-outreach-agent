// Serper.dev (Google Search) wrapper

const STUB_RESULTS = [
  {
    title: 'Example Company — Official Website',
    url: 'https://example.com',
    snippet: 'We help small businesses grow with modern tools and services.',
  },
  {
    title: 'Example Company Reviews — Trustpilot',
    url: 'https://trustpilot.com/review/example.com',
    snippet: 'Mixed reviews: customers praise product quality but note slow response times.',
  },
  {
    title: 'Example Company — LinkedIn',
    url: 'https://linkedin.com/company/example',
    snippet: '42 employees · Software · Founded 2018',
  },
];

export async function searchWeb({ query }) {
  const apiKey = process.env.SERPER_API_KEY;

  if (!apiKey || apiKey === '...') {
    console.warn('SERPER_API_KEY not set — returning stub results');
    return STUB_RESULTS;
  }

  const res = await fetch('https://google.serper.dev/search', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-KEY': apiKey,
    },
    body: JSON.stringify({ q: query, num: 5 }),
  });

  if (!res.ok) {
    console.error('Serper API error:', res.status);
    return STUB_RESULTS;
  }

  const data = await res.json();

  const results = [
    ...(data.organic ?? []),
    ...(data.knowledgeGraph ? [{
      title: data.knowledgeGraph.title,
      link: data.knowledgeGraph.website ?? '',
      snippet: data.knowledgeGraph.description ?? '',
    }] : []),
  ]
    .slice(0, 5)
    .map((r) => ({
      title: r.title,
      url: r.link,
      snippet: r.snippet ?? '',
    }));

  return results.length > 0 ? results : STUB_RESULTS;
}
