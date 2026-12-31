# Agensi listing copy — VaaniDesk Support Triage

Prepared from the current skill package. Check the preview in Agensi before submitting.

## Name
VaaniDesk Support Triage

## Summary
Turn customer messages and call transcripts into prioritized support tickets, sentiment assessments, and empathetic reply drafts, with optional speech transcription and voice output.

## What it does
- Transcribes supported customer-call recordings into text using Agensi Speech to Text.
- Classifies each case by intent, sentiment, and evidence-based urgency.
- Summarizes the customer's issue and highlights missing information.
- Drafts empathetic, fact-grounded customer responses.
- Prepares consistent, structured helpdesk ticket records.
- Reads approved responses aloud using Agensi Text to Speech.

## Who it's for
- **Support agents:** Turn messy customer messages into consistent ticket records. Try: "Triage this complaint and prepare the ticket."
- **Small businesses:** Prioritize incoming support issues and draft replies. Try: "Review these five customer messages and flag the high-priority cases."
- **Customer experience teams:** Standardize issue categories, sentiment labels, and response tone. Try: "Classify these call transcripts and summarize recurring problems."
- **Voice-support teams:** Convert supported call recordings into structured cases and generate spoken replies. Try: "Transcribe this call and draft a response."

## About this skill

### The problem
Customer conversations often arrive as long messages or call transcripts. Support teams need to identify the real issue, understand its urgency, respond empathetically, and record the case consistently. Doing this manually can lead to uneven classifications, missing details, and unsupported promises.

### How it works
VaaniDesk Support Triage reads a customer message or transcript, identifies one primary intent, assesses sentiment, and recommends a priority using a clear rubric. It then summarizes the issue, extracts key facts, identifies missing information, and drafts a professional response. It prepares a structured ticket record that can be copied into a helpdesk. Where Agensi voice tools are enabled, it can transcribe supported audio URLs and speak an approved response.

### Tools
The skill's core classification and drafting workflow runs in the buyer's AI agent. Optional Agensi ElevenLabs Speech to Text, List Voices, and Text to Speech tools support voice input and spoken output. Voice-tool charges are separate from the skill price and are shown by Agensi.

### Why this beats prompting it yourself
A one-off prompt may produce different categories and levels of urgency every time. VaaniDesk provides a reusable intent taxonomy, a consistent sentiment and priority rubric, a structured ticket template, explicit rules for missing information, and safeguards against invented facts or unauthorized promises. It also separates a prepared ticket from a ticket actually saved in a connected helpdesk.

### Use cases
- Triage a customer complaint or call transcript.
- Identify urgent or high-impact support cases.
- Draft empathetic replies grounded in the customer's actual message.
- Prepare a consistent ticket record for manual entry or a connected helpdesk.
- Transcribe a supported call recording and generate an approved spoken response.

### Known limitations
The skill does not independently access order systems, issue refunds, modify customer accounts, send customer communications, or save tickets to proprietary helpdesks. Those actions require a separate authorized connector and user approval. Speech tools require supported Agensi voice tools and accessible audio URLs. Tool charges are separate from the skill purchase price.

## Technical details
- Portable SKILL.md package with reference rubric, ticket template, and sample session.
- No Node.js server, MySQL database, or buyer-provided API key required for the core workflow.
- Optional Agensi ElevenLabs tools for speech-to-text, voice selection, and text-to-speech.
- No customer ticket is stored externally unless a connected helpdesk confirms the write.

## Example session
Customer message: "My order was supposed to arrive two days ago. The tracking page has not changed since Monday. I contacted support yesterday but I still do not have an update. Please tell me what is happening."

VaaniDesk identifies the primary intent as delivery_delay, sentiment as negative, and priority as high because the delivery is overdue and a previous contact is reportedly unresolved. It highlights that the order reference and verified carrier status are missing. It drafts a respectful response apologizing for the delay, explains that shipment details need to be checked, and asks the customer to share the order reference only through the secure support channel. It prepares an open-ticket record containing the issue summary, sentiment, priority reason, reported tracking condition, prior-contact note, and suggested response. It does not claim that the tracking system was checked, that a ticket was saved, or that a delivery date was confirmed.

## Compatibility
Works with an AI agent connected to Agensi. Speech input/output also requires the relevant Agensi ElevenLabs tools to be added to the listing and available to the buyer. A connected helpdesk is optional and is not included.

## Suggested launch pricing
Start as **Free** to collect usage feedback. Consider a paid one-time price only after the skill has been tested with users and improved from their feedback.
