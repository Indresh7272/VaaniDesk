
import { useState } from "react";
import "./App.css";
import TicketDashboard from "./TicketDashboard";
import AnalyticsDashboard from "./AnalyticsDashboard";

function App() {
  const [activeTab, setActiveTab] = useState("tickets");

  const [audio, setAudio] = useState(null);
  const [transcript, setTranscript] = useState("");
  const [loading, setLoading] = useState(false);
  const [creatingTicket, setCreatingTicket] = useState(false);
  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState("");

  async function handleTranscribe(event) {
    event.preventDefault();

    if (!audio) {
      setError("Please select an audio file.");
      return;
    }

    setLoading(true);
    setError("");
    setTranscript("");
    setTicket(null);

    try {
      const formData = new FormData();
      formData.append("audio", audio);

      const response = await fetch(
        "http://localhost:5000/api/transcribe",
        {
          method: "POST",
          body: formData
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Transcription failed.");
      }

      setTranscript(result.transcript || "");
    } catch (err) {
      setError(err.message || "Unable to connect to the backend.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateTicket() {
    if (!transcript.trim()) {
      setError("Transcribe an audio recording first.");
      return;
    }

    setCreatingTicket(true);
    setError("");
    setTicket(null);

    try {
      const response = await fetch(
        "http://localhost:5000/api/tickets",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ transcript })
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Ticket creation failed.");
      }

      setTicket(result.ticket);
    } catch (err) {
      setError(err.message || "Unable to create the support ticket.");
    } finally {
      setCreatingTicket(false);
    }
  }

  return (
    <main className="app">
      <header className="header">
        <h1>VaaniDesk</h1>
        <p>Voice-powered customer support</p>
      </header>

      <nav className="main-navigation">
        <button
          className={activeTab === "tickets" ? "active" : ""}
          onClick={() => setActiveTab("tickets")}
        >
          Ticket Management
        </button>

        <button
          className={activeTab === "analytics" ? "active" : ""}
          onClick={() => setActiveTab("analytics")}
        >
          Analytics
        </button>
      </nav>

      {activeTab === "tickets" && (
        <>
          <section className="panel">
            <h2>Transcribe a customer call</h2>
            <p>Upload a short audio recording to get its transcript.</p>

            <form onSubmit={handleTranscribe}>
              <label htmlFor="audio">Choose an audio file</label>

              <input
                id="audio"
                type="file"
                accept=".wav,.mp3,.ogg,.flac,.aac,.m4a,audio/*"
                onChange={(event) => {
                  setAudio(event.target.files?.[0] || null);
                  setError("");
                  setTicket(null);
                  setTranscript("");
                }}
              />

              <button type="submit" disabled={loading || !audio}>
                {loading ? "Transcribing..." : "Transcribe Audio"}
              </button>
            </form>

            {transcript && (
              <section className="result">
                <h3>Customer transcript</h3>
                <p>{transcript}</p>

                <button
                  type="button"
                  onClick={handleCreateTicket}
                  disabled={creatingTicket}
                >
                  {creatingTicket ? "Creating Ticket..." : "Create Support Ticket"}
                </button>
              </section>
            )}

            {error && <p className="error">{error}</p>}

            {ticket && (
              <section className="result ticket">
                <h2>Ticket Created Successfully</h2>
                <p><strong>Ticket ID:</strong> {ticket.id}</p>
                <p><strong>Summary:</strong> {ticket.summary}</p>
                <p>
                  <strong>Intent:</strong>{" "}
                  {ticket.intent.replaceAll("_", " ")}
                </p>
                <p>
                  <strong>Priority:</strong>{" "}
                  {ticket.priority.toUpperCase()}
                </p>
                <p><strong>Status:</strong> {ticket.status}</p>
                <h3>Suggested response</h3>
                <p>{ticket.suggested_response}</p>
                <small>Analysis: {ticket.analysis_type}</small>
              </section>
            )}
          </section>

          <TicketDashboard />
        </>
      )}

      {activeTab === "analytics" && <AnalyticsDashboard />}
    </main>
  );
}

export default App;
