# Example session: delayed delivery complaint

## Input

"Hello, my order was supposed to arrive two days ago. The tracking page has not changed since Monday. I contacted support yesterday but I still do not have an update. Please tell me what is happening."

## VaaniDesk output

### Issue summary

The customer reports that an order is two days past its expected delivery date. Tracking has not changed since Monday, and the customer says a previous support contact did not provide an update.

### Ticket classification

- **Intent:** `delivery_delay`
- **Sentiment:** `negative`
- **Priority:** `high`
- **Reason:** The delivery is overdue and the customer reports an unresolved earlier contact. No evidence of immediate safety or security risk is present.

### Key issues

- Delivery is reportedly two days late.
- Tracking information has not changed since Monday.
- The customer says they contacted support previously and did not receive an update.
- Order number and verified carrier status were not provided.

### Suggested customer response

"I'm sorry your order has not arrived as expected, especially after you already contacted us for an update. I can understand how frustrating that is. We need to check the latest shipment information and review your earlier support request before confirming the next step. Could you share your order reference through our secure support channel? Please do not send payment details or account passwords."

### Ticket record

| Field | Value |
|---|---|
| Customer name | Not provided |
| Primary intent | delivery_delay |
| Sentiment | negative |
| Priority | high |
| Priority reason | Overdue delivery with a reported unresolved prior contact |
| Suggested status | open |
| Order reference | Not provided |
| Tracking status | Customer reports no change since Monday |
| Previous contact | Customer reports contacting support yesterday |

**Recommended next step:** A support representative should retrieve the order using the secure order reference, verify carrier status, and review the previous interaction.

**Storage status:** Prepared record only. No external helpdesk was connected or updated.
