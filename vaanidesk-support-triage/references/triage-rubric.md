# VaaniDesk triage rubric

Use this rubric as a consistent decision aid, not as a substitute for a company's own escalation policy. When a company policy is supplied and is lawful and safe, apply that policy and identify any conflict with this baseline.

## Intent categories

Choose one primary intent. Use a concise snake_case label.

| Intent | Typical evidence |
|---|---|
| `order_status` | Customer asks for an order's current status. |
| `delivery_delay` | Shipment is late, missing, or not delivered. |
| `refund_request` | Customer asks for money back. |
| `return_request` | Customer wants to return or exchange an item. |
| `billing_issue` | Incorrect charge, invoice, payment failure, or billing question. |
| `account_support` | Login, password reset, profile, or account access problem. |
| `technical_issue` | App, website, device, or service malfunction. |
| `product_complaint` | Product defect, damage, quality or feature complaint. |
| `service_feedback` | Feedback about support or service quality. |
| `general_inquiry` | Information request with no more specific category. |
| `other` | The issue does not fit the categories above. |

## Sentiment

- **Positive:** Clearly expresses satisfaction, gratitude, or praise.
- **Neutral:** Mainly factual, informational, or ambiguous.
- **Negative:** Expresses dissatisfaction, frustration, disappointment, or complaint.

If multiple tones are present, classify the dominant tone and note the mixed context briefly.

## Priority

| Priority | Baseline criteria | Response handling |
|---|---|---|
| **Urgent** | Credible fraud, unauthorized activity, account/security compromise, immediate safety risk, or a serious issue with imminent harm. | Recommend immediate review through the organization's verified escalation path. Do not attempt high-risk account actions. |
| **High** | Significant service disruption, repeated unresolved complaint, substantial customer impact, or a critical deadline that is documented in the conversation. | Recommend prompt human review. |
| **Medium** | A normal support request or a problem requiring investigation without evidence of urgent harm. | Place in the standard support queue. |
| **Low** | General information, minor feedback, or a request with little apparent impact. | Handle through the routine queue or self-service information. |

Do not classify a case as urgent solely because the customer is angry, uses capital letters, repeats a demand, or writes in an emphatic style. Explain the evidence for every high or urgent classification. If the impact is unclear, use medium and identify what needs to be checked.

## Grounding rules

- Preserve exact identifiers only when supplied, and do not expose unnecessary personal data.
- Never infer that an order is delayed, a refund is eligible, or an account is compromised without supporting evidence.
- Distinguish what the customer says from what the business has verified.
- Do not invent policies, service-level targets, refund windows, compensation, or resolution promises.
- Ask for a safe reference number only when needed; never request passwords, OTPs, or full payment credentials.
