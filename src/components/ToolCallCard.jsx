// Individual tool call card — appears in the activity feed as the agent runs

const TOOL_META = {
  search_web: {
    icon: '🔍',
    label: 'Searching web',
    tint: 'tint-amber',
    detail: (input) => `"${input.query}"`,
    badge: (result) => {
      const count = Array.isArray(result) ? result.length : 0;
      return count > 0 ? `${count} results` : 'No results';
    },
  },
  fetch_page: {
    icon: '🌐',
    label: 'Fetching page',
    tint: 'tint-blue',
    detail: (input) => input.url?.replace(/https?:\/\//, '').split('/')[0] ?? input.url,
    badge: (result) => {
      if (!result) return 'Done';
      const chars = typeof result === 'string' ? result.length : JSON.stringify(result).length;
      return `${(chars / 1000).toFixed(1)}k chars`;
    },
  },
  find_contact_email: {
    icon: '📧',
    label: 'Finding email',
    tint: 'tint-green',
    detail: (input) => input.domain,
    badge: (result) => (result?.found ? 'Found contact' : 'No email found'),
  },
  analyse_pain_point: {
    icon: '🧠',
    label: 'Analysing pain point',
    tint: 'tint-purple',
    detail: (input) => input.identified_pain ?? 'Synthesising research…',
    badge: () => 'Strategy locked',
  },
};

export default function ToolCallCard({ tool, input, status, result }) {
  const meta = TOOL_META[tool] ?? {
    icon: '⚙️',
    label: tool,
    tint: 'tint-grey',
    detail: () => '',
    badge: () => 'Done',
  };

  const detail = meta.detail(input);
  const badge = status === 'done' ? meta.badge(result) : null;

  return (
    <div className={`tool-card ${meta.tint} ${status === 'done' ? 'done' : ''}`}>
      <div className="tool-card-left">
        <span className="tool-icon">{meta.icon}</span>
        <div className="tool-info">
          <span className="tool-label">{meta.label}</span>
          <span className="tool-detail">{detail}</span>
        </div>
      </div>
      <div className="tool-card-right">
        {status === 'running' ? (
          <span className="spinner" />
        ) : (
          <span className="check">✓ {badge}</span>
        )}
      </div>
    </div>
  );
}
