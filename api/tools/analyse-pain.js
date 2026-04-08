// Internal reasoning tool — no external API call.
// The agent fills in the structured fields; we echo them back as the result.
// This gives the agent a "checkpoint" that produces grounded context for email writing.

export async function analysePain({ company_summary, identified_pain, evidence, tone_recommendation }) {
  return {
    company_summary,
    identified_pain,
    evidence,
    tone_recommendation,
    status: 'Strategy locked. Proceed to write the cold email.',
  };
}
