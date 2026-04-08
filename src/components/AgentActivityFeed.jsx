import ToolCallCard from './ToolCallCard.jsx';

export default function AgentActivityFeed({ toolCalls, collapsed }) {
  if (toolCalls.length === 0) return null;

  // Show latest 6 cards
  const visible = toolCalls.slice(-6);

  return (
    <div className={`activity-feed ${collapsed ? 'collapsed' : ''}`}>
      <div className="activity-feed-inner">
        {visible.map((tc, i) => (
          <ToolCallCard
            key={tc.id ?? `${tc.tool}-${i}`}
            tool={tc.tool}
            input={tc.input}
            status={tc.status}
            result={tc.result}
          />
        ))}
      </div>
    </div>
  );
}
