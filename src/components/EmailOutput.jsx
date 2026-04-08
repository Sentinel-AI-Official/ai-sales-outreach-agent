import { useState } from 'react';

export default function EmailOutput({ email, toolCallCount, onReset }) {
  const [copied, setCopied] = useState(null); // null | 'email' | 'subject'

  if (!email) return null;

  function copyToClipboard(text, key) {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(key);
      setTimeout(() => setCopied(null), 2000);
    });
  }

  const fullEmail = `Subject: ${email.subject}\n\n${email.body}`;

  return (
    <div className="email-output">
      <div className="email-client">
        <div className="email-header">
          <div className="email-field">
            <span className="email-field-label">Subject</span>
            <span className="email-subject">{email.subject}</span>
          </div>
          {email.to_email && (
            <div className="email-field">
              <span className="email-field-label">To</span>
              <span className="email-to">
                {email.to_name ? `${email.to_name} <${email.to_email}>` : email.to_email}
              </span>
            </div>
          )}
        </div>
        <div className="email-body">{email.body}</div>
      </div>

      <div className="email-actions">
        <button
          className="btn-secondary"
          onClick={() => copyToClipboard(fullEmail, 'email')}
        >
          {copied === 'email' ? '✓ Copied' : 'Copy email'}
        </button>
        <button
          className="btn-secondary"
          onClick={() => copyToClipboard(email.subject, 'subject')}
        >
          {copied === 'subject' ? '✓ Copied' : 'Copy subject only'}
        </button>
        <button className="btn-ghost" onClick={onReset}>
          Try another company →
        </button>
      </div>

      <div className="email-metadata">
        {email.pain_point && (
          <span>Pain identified: {email.pain_point}</span>
        )}
        {email.tone_used && <span>Tone: {email.tone_used}</span>}
        {toolCallCount > 0 && <span>{toolCallCount} tool calls</span>}
      </div>

      {email.key_research_finding && (
        <div className="research-finding">
          <span className="research-label">Key finding:</span> {email.key_research_finding}
        </div>
      )}
    </div>
  );
}
