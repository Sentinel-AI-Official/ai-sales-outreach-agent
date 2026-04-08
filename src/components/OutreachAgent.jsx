import { useAgent } from '../hooks/useAgent.js';
import { useTheme } from '../hooks/useTheme.js';
import InputForm from './InputForm.jsx';
import AgentActivityFeed from './AgentActivityFeed.jsx';
import ResearchBrief from './ResearchBrief.jsx';
import EmailOutput from './EmailOutput.jsx';
import ThemeToggle from './ThemeToggle.jsx';

export default function OutreachAgent() {
  const { status, toolCalls, emailResult, error, run, reset } = useAgent();
  const { theme, toggle } = useTheme();

  const isRunning = status === 'running';
  const isDone = status === 'done';
  const hasActivity = toolCalls.length > 0;

  // Extract the analyse_pain_point result once it's available
  const analysisCall = toolCalls.find(
    (tc) => tc.tool === 'analyse_pain_point' && tc.status === 'done'
  );
  const analysis = analysisCall?.result ?? null;

  return (
    <div className="outreach-agent">
      <ThemeToggle theme={theme} onToggle={toggle} />

      {/* ── Left column: Input ── */}
      <div className="panel panel-input">
        <div className="panel-header">
          <div className="header-title">
            <span className="live-dot" />
            <h1>AI Outreach Agent</h1>
          </div>
          <p className="tagline">
            Watch the agent research any company and write a personalised cold email
          </p>
        </div>

        <InputForm onSubmit={run} isRunning={isRunning} />

        {status === 'error' && error && (
          <div className="error-banner">
            {error}
            {error.includes('popular today') ? null : (
              <button className="btn-ghost" onClick={reset}>Try again</button>
            )}
          </div>
        )}

        <div className="sentinel-badge">
          <span className="sentinel-dot" />
          <span>Built by <strong>Sentinel AI</strong></span>
          <span className="sentinel-tm">™</span>
        </div>
      </div>

      {/* ── Right column: Activity + Brief + Output ── */}
      <div className="panel panel-output">
        {!hasActivity && !isDone && (
          <div className="placeholder">
            <div className="placeholder-icon">✉️</div>
            <p>Enter a company on the left to watch the agent research and write</p>
          </div>
        )}

        {isRunning && !hasActivity && (
          <div className="starting">
            <span className="spinner" /> Starting agent…
          </div>
        )}

        {hasActivity && (
          <>
            <p className="output-section-label">Agent activity</p>
            <AgentActivityFeed toolCalls={toolCalls} collapsed={isDone} />
          </>
        )}

        {analysis && (
          <>
            <p className="output-section-label">Research brief</p>
            <ResearchBrief analysis={analysis} />
          </>
        )}

        {isDone && emailResult && (
          <>
            <p className="output-section-label" style={{ marginTop: 28 }}>Generated email</p>
            <EmailOutput
              email={emailResult}
              toolCallCount={toolCalls.length}
              onReset={reset}
            />
          </>
        )}
      </div>
    </div>
  );
}
