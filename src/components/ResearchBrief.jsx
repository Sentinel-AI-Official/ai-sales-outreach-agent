// Research Brief — shown between agent activity and the generated email.
// Data comes from the analyse_pain_point tool result.

const TONE_LABEL = {
  'FOMO': { label: 'FOMO', desc: 'Competitors are moving ahead' },
  'Risk Aversion': { label: 'Risk Aversion', desc: 'They are losing ground every month' },
};

export default function ResearchBrief({ analysis }) {
  if (!analysis) return null;

  const { company_summary, identified_pain, evidence, tone_recommendation } = analysis;
  const tone = TONE_LABEL[tone_recommendation] ?? { label: tone_recommendation, desc: '' };

  return (
    <div className="research-brief">
      <div className="brief-grid">

        <div className="brief-card">
          <div className="brief-card-header">
            <span className="brief-icon">🏢</span>
            <span className="brief-card-title">Company</span>
          </div>
          <p className="brief-card-body">{company_summary}</p>
        </div>

        <div className="brief-card brief-card-pain">
          <div className="brief-card-header">
            <span className="brief-icon">⚡</span>
            <span className="brief-card-title">Pain Point</span>
          </div>
          <p className="brief-card-body">{identified_pain}</p>
        </div>

        <div className="brief-card">
          <div className="brief-card-header">
            <span className="brief-icon">🔎</span>
            <span className="brief-card-title">Evidence</span>
          </div>
          <p className="brief-card-body brief-card-evidence">"{evidence}"</p>
        </div>

        <div className="brief-card">
          <div className="brief-card-header">
            <span className="brief-icon">🎯</span>
            <span className="brief-card-title">Email Angle</span>
          </div>
          <p className="brief-card-body">
            <span className="brief-tone-badge">{tone.label}</span>
            {tone.desc && <span className="brief-tone-desc"> — {tone.desc}</span>}
          </p>
        </div>

      </div>
    </div>
  );
}
