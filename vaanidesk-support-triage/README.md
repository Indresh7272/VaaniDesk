# VaaniDesk Support Triage

A portable Agensi AI-agent skill for classifying support conversations, prioritizing customer issues, drafting empathetic replies, and preparing structured helpdesk records.

## Package contents

- `SKILL.md` — activation metadata and workflow instructions
- `references/triage-rubric.md` — intent, sentiment, priority, and grounding criteria
- `templates/ticket-record-template.md` — reusable ticket output layout
- `examples/demo-session.md` — sample input and expected result

## Optional voice tools

The skill can use Agensi's ElevenLabs Speech to Text, List Voices, and Text to Speech tools. Tool use is optional and charged separately from the skill purchase price according to the buyer's Agensi balance.

## Boundaries

The skill prepares support analysis and ticket records. It does not automatically connect to a buyer's proprietary order system or helpdesk, issue refunds, or update customer accounts. A separate authorized connector is required for those actions.

## Test prompt

"Triage this customer complaint, classify intent, sentiment and priority, draft an empathetic reply, and prepare a structured ticket record."

See `examples/demo-session.md` for an example.
