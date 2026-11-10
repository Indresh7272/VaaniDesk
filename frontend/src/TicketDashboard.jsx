
import { useCallback, useEffect, useState } from "react";
import "./TicketDashboard.css";

const API = "http://localhost:5000/api/tickets";
const SPEAK_API = "http://localhost:5000/api/speak";

function TicketDashboard() {
  const [tickets, setTickets] = useState([]);
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [speakingId, setSpeakingId] = useState(null);
  const [ttsError, setTtsError] = useState("");

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams();

      if (status) params.set("status", status);
      if (priority) params.set("priority", priority);

      const response = await fetch(`${API}?${params.toString()}`);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not load tickets.");
      }

      setTickets(result.tickets);
    } catch (err) {
      setError(err.message || "Unable to connect to the backend.");
    } finally {
      setLoading(false);
    }
  }, [status, priority]);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  // Safely handle MySQL JSON values
  function getKeyIssues(value) {
    if (!value) return [];

    if (Array.isArray(value)) return value;

    if (typeof value === "string") {
      try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }

    return [];
  }

  // Update ticket status
  async function updateTicketStatus(ticketId, newStatus) {
    setError("");

    try {
      const response = await fetch(`${API}/${ticketId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status: newStatus })
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Status update failed.");
      }

      await loadTickets();
    } catch (err) {
      setError(err.message || "Unable to update ticket status.");
    }
  }

  // Generate spoken response using Gnani Timbre
  async function speakResponse(ticket) {
    let audioUrl;

    try {
      setSpeakingId(ticket.id);
      setTtsError("");

      if (!ticket.suggested_response) {
        throw new Error("No suggested response available.");
      }

      const response = await fetch(SPEAK_API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          text: ticket.suggested_response
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || "Speech generation failed."
        );
      }

      const audioBlob = await response.blob();
      audioUrl = URL.createObjectURL(audioBlob);

      const audio = new Audio(audioUrl);

      audio.onended = () => {
        URL.revokeObjectURL(audioUrl);
        setSpeakingId(null);
      };

      audio.onerror = () => {
        URL.revokeObjectURL(audioUrl);
        setSpeakingId(null);
        setTtsError("Unable to play the generated audio.");
      };

      await audio.play();

    } catch (err) {
      console.error("TTS Error:", err);

      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }

      setTtsError(err.message || "Speech generation failed.");
      setSpeakingId(null);
    }
  }

  return (
    <section className="dashboard">

      <div className="dashboard-heading">
        <div>
          <h2>Support Dashboard</h2>
          <p>Monitor and review customer support tickets.</p>
        </div>

        <button
          type="button"
          onClick={loadTickets}
          disabled={loading}
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {/* Ticket filters */}
      <div className="dashboard-filters">
        <label>
          Status
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">All statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In progress</option>
            <option value="resolved">Resolved</option>
            <option value="escalated">Escalated</option>
          </select>
        </label>

        <label>
          Priority
          <select
            value={priority}
            onChange={(event) => setPriority(event.target.value)}
          >
            <option value="">All priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </label>
      </div>

      <div className="ticket-count">
        {tickets.length} ticket{tickets.length !== 1 ? "s" : ""} found
        {tickets.length === 100 ? " (maximum displayed)" : ""}
      </div>

      {error && <p className="dashboard-error">{error}</p>}

      {ttsError && <p className="dashboard-error">{ttsError}</p>}

      {!error && loading && <p>Loading tickets...</p>}

      {!error && !loading && tickets.length === 0 && (
        <p className="empty-state">
          No tickets match these filters.
        </p>
      )}

      {!error && !loading && tickets.length > 0 && (
        <div className="ticket-list">

          {tickets.map((ticket) => {
            const keyIssues = getKeyIssues(ticket.key_issues);

            // Older tickets have no Gemini analysis fields.
            const isGemini = ticket.analysis_type === "gemini";

            const sentiment = (
              ticket.sentiment || "neutral"
            ).toLowerCase();

            return (
              <article className="ticket-card" key={ticket.id}>

                {/* Ticket heading */}
                <div className="ticket-card-heading">
                  <strong>Ticket #{ticket.id}</strong>

                  <span className={`priority ${ticket.priority}`}>
                    {ticket.priority}
                  </span>
                </div>

                {/* Analysis source */}
                <div className="analysis-badges">
                  <span className={
                    isGemini ? "analysis-source gemini" : "analysis-source legacy"
                  }>
                    {isGemini ? "✨ Gemini AI" : "Rule-based"}
                  </span>

                  <span className={`sentiment ${sentiment}`}>
                    {sentiment.charAt(0).toUpperCase() + sentiment.slice(1)}
                  </span>
                </div>

                {/* AI summary */}
                <p className="ticket-summary">
                  {ticket.summary}
                </p>

                {/* Ticket metadata */}
                <div className="ticket-meta">
                  <span>
                    Intent: {(ticket.intent || "unknown").replaceAll("_", " ")}
                  </span>

                  <span>
                    Status: {ticket.status.replaceAll("_", " ")}
                  </span>
                </div>

                {/* Key issues */}
                {keyIssues.length > 0 && (
                  <div className="key-issues">
                    <strong>Key Issues Identified</strong>

                    <ul>
                      {keyIssues.map((issue, index) => (
                        <li key={index}>{issue}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Sentiment fallback for older tickets */}
                {!isGemini && (
                  <p className="legacy-note">
                    Detailed AI analysis is unavailable for this older ticket.
                  </p>
                )}

                {/* Status management */}
                <label className="status-control">
                  Update status

                  <select
                    value={ticket.status}
                    onChange={(event) =>
                      updateTicketStatus(ticket.id, event.target.value)
                    }
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="escalated">Escalated</option>
                  </select>
                </label>

                {/* Suggested response */}
                {ticket.suggested_response && (
                  <div className="suggested-response">
                    <p>
                      <strong>Suggested Response:</strong>
                    </p>

                    <p>{ticket.suggested_response}</p>

                    <button
                      type="button"
                      onClick={() => speakResponse(ticket)}
                      disabled={speakingId !== null}
                    >
                      {speakingId === ticket.id
                        ? "Generating / Playing..."
                        : "🔊 Speak Response"}
                    </button>
                  </div>
                )}

                <small>
                  Created:{" "}
                  {ticket.created_at
                    ? new Date(ticket.created_at).toLocaleString()
                    : "Date unavailable"}
                </small>

              </article>
            );
          })}

        </div>
      )}
    </section>
  );
}

export default TicketDashboard;
