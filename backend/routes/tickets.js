
const express = require("express");
const db = require("../db");

const {
  analyzeTranscript: analyzeWithGemini
} = require("../services/aiAnalysis");

const router = express.Router();

// =====================================================
// GET /api/tickets/analytics
// Retrieve overall ticket analytics
// =====================================================

router.get("/analytics", async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT
        COUNT(*) AS total_tickets,

        SUM(CASE WHEN status = 'open' THEN 1 ELSE 0 END) AS tickets_open,
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) AS tickets_in_progress,
        SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) AS tickets_resolved,
        SUM(CASE WHEN status = 'escalated' THEN 1 ELSE 0 END) AS tickets_escalated,

        SUM(CASE WHEN priority = 'low' THEN 1 ELSE 0 END) AS tickets_priority_low,
        SUM(CASE WHEN priority = 'medium' THEN 1 ELSE 0 END) AS tickets_priority_medium,
        SUM(CASE WHEN priority = 'high' THEN 1 ELSE 0 END) AS tickets_priority_high,
        SUM(CASE WHEN priority = 'urgent' THEN 1 ELSE 0 END) AS tickets_priority_urgent,

        SUM(CASE WHEN sentiment = 'positive' THEN 1 ELSE 0 END) AS sentiment_positive,
        SUM(CASE WHEN sentiment = 'neutral' THEN 1 ELSE 0 END) AS sentiment_neutral,
        SUM(CASE WHEN sentiment = 'negative' THEN 1 ELSE 0 END) AS sentiment_negative,

        SUM(CASE WHEN analysis_type = 'gemini' THEN 1 ELSE 0 END) AS gemini_tickets,
        SUM(CASE WHEN analysis_type = 'rule_based' THEN 1 ELSE 0 END) AS rule_based_tickets

      FROM support_tickets
    `);

    const analytics = rows[0];

    Object.keys(analytics).forEach((key) => {
      analytics[key] = Number(analytics[key] || 0);
    });

    return res.json({
      success: true,
      analytics
    });

  } catch (error) {
    console.error("TICKET ANALYTICS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve ticket analytics."
    });
  }
});


// =====================================================
// GET /api/tickets/analytics/trends
// Retrieve ticket creation trends for the last 7 days
// =====================================================

router.get("/analytics/trends", async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT
        DATE(created_at) AS ticket_date,
        COUNT(*) AS total_tickets
      FROM support_tickets
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
        AND created_at < DATE_ADD(CURDATE(), INTERVAL 1 DAY)
      GROUP BY DATE(created_at)
      ORDER BY ticket_date ASC
    `);

    const trends = [];

    // Include dates with zero tickets
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);

      const dateKey = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0")
      ].join("-");

      const matchingRow = rows.find((row) => {
        const rowDate = new Date(row.ticket_date);

        const rowKey = [
          rowDate.getFullYear(),
          String(rowDate.getMonth() + 1).padStart(2, "0"),
          String(rowDate.getDate()).padStart(2, "0")
        ].join("-");

        return rowKey === dateKey;
      });

      trends.push({
        date: dateKey,
        total_tickets: Number(matchingRow?.total_tickets || 0)
      });
    }

    return res.json({
      success: true,
      trends
    });

  } catch (error) {
    console.error("TICKET TRENDS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve ticket trends."
    });
  }
});


// =====================================================
// RULE-BASED FALLBACK ANALYSIS
// Used when Gemini API is unavailable
// =====================================================

function analyzeTranscript(transcript) {
  const text = transcript.toLowerCase();

  let intent = "general_inquiry";
  let priority = "medium";
  let sentiment = "neutral";

  let summary = transcript.trim();

  let suggestedResponse =
    "Thank you for contacting support. We will review your request and assist you shortly.";

  const keyIssues = [];

  // Identify customer support intent

  if (
    text.includes("delivery") ||
    text.includes("order") ||
    text.includes("shipment") ||
    text.includes("tracking")
  ) {
    intent = "order_status";

    summary =
      "Customer is asking about an order or its delivery.";

    suggestedResponse =
      "Thank you for contacting us. We will check your order status and confirm the expected delivery date.";

    keyIssues.push("Order or delivery enquiry");

  } else if (
    text.includes("refund") ||
    text.includes("return") ||
    text.includes("money back")
  ) {
    intent = "refund_request";

    summary =
      "Customer is asking for a refund or return.";

    suggestedResponse =
      "Thank you for reaching out. We will review your refund or return request and update you on the next steps.";

    keyIssues.push("Refund or return request");

  } else if (
    text.includes("payment") ||
    text.includes("charged") ||
    text.includes("billing") ||
    text.includes("invoice")
  ) {
    intent = "billing_issue";

    summary =
      "Customer needs assistance with a billing or payment issue.";

    suggestedResponse =
      "We are sorry for the inconvenience. Our support team will review the billing details and help resolve the issue.";

    keyIssues.push("Billing or payment issue");

  } else if (
    text.includes("login") ||
    text.includes("password") ||
    text.includes("account")
  ) {
    intent = "account_support";

    summary =
      "Customer needs help with an account or login issue.";

    suggestedResponse =
      "We can help with your account issue. Please avoid sharing your password or other sensitive credentials.";

    keyIssues.push("Account or login issue");

  } else if (
    text.includes("broken") ||
    text.includes("not working") ||
    text.includes("error") ||
    text.includes("failed")
  ) {
    intent = "technical_issue";

    summary =
      "Customer is reporting a technical problem.";

    suggestedResponse =
      "We are sorry you are experiencing this problem. We will investigate the issue and guide you through the next steps.";

    keyIssues.push("Technical problem");
  }


  // Identify priority

  if (
    /\b(fraud|unauthorized|security breach|immediately|urgent)\b/.test(text)
  ) {
    priority = "urgent";

    keyIssues.push("Urgent security or fraud concern");

  } else if (
    /\b(not received|overdue|very late|complaint|angry|multiple times)\b/.test(text)
  ) {
    priority = "high";

    keyIssues.push("Serious or unresolved customer complaint");

  } else if (
    /\b(thank you|thanks|please)\b/.test(text) &&
    !/\b(not received|overdue|very late|complaint|angry|multiple times)\b/.test(text)
  ) {
    priority = "low";
  }


  // Basic sentiment detection

  if (
    /\b(happy|great|excellent|satisfied|thank you|thanks)\b/.test(text)
  ) {
    sentiment = "positive";

  } else if (
    /\b(angry|frustrated|disappointed|terrible|bad|upset|unhappy)\b/.test(text)
  ) {
    sentiment = "negative";
  }


  return {
    summary,
    intent,
    priority,
    sentiment,
    suggested_response: suggestedResponse,
    key_issues: keyIssues
  };
}


// =====================================================
// GET /api/tickets
// Retrieve tickets with optional status and priority filters
// =====================================================

router.get("/", async (req, res) => {
  try {
    const allowedStatuses = [
      "open",
      "in_progress",
      "resolved",
      "escalated"
    ];

    const allowedPriorities = [
      "low",
      "medium",
      "high",
      "urgent"
    ];

    const { status, priority } = req.query;

    const conditions = [];
    const values = [];

    if (status && allowedStatuses.includes(status)) {
      conditions.push("status = ?");
      values.push(status);

    } else if (status) {
      return res.status(400).json({
        success: false,
        message: "Invalid status filter."
      });
    }

    if (priority && allowedPriorities.includes(priority)) {
      conditions.push("priority = ?");
      values.push(priority);

    } else if (priority) {
      return res.status(400).json({
        success: false,
        message: "Invalid priority filter."
      });
    }

    const whereClause = conditions.length
      ? `WHERE ${conditions.join(" AND ")}`
      : "";

    const [tickets] = await db.execute(
      `SELECT
        id,
        customer_name,
        summary,
        intent,
        priority,
        sentiment,
        key_issues,
        analysis_type,
        suggested_response,
        status,
        created_at
      FROM support_tickets
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT 100`,
      values
    );

    return res.json({
      success: true,
      count: tickets.length,
      tickets
    });

  } catch (error) {
    console.error("GET TICKETS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve tickets.",
      error: error.message,
      code: error.code
    });
  }
});


// =====================================================
// POST /api/tickets
// Create a support ticket using Gemini or rule-based fallback
// =====================================================

router.post("/", async (req, res) => {
  try {
    const {
      transcript,
      customer_name,
      customer_contact
    } = req.body;

    // Validate transcript

    if (
      typeof transcript !== "string" ||
      transcript.trim().length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "A non-empty transcript is required."
      });
    }

    if (transcript.length > 50000) {
      return res.status(413).json({
        success: false,
        message: "The transcript is too long."
      });
    }


    // Step 1: Try Gemini AI analysis

    let analysis;
    let analysisType = "gemini";

    try {
      console.log("Starting Gemini ticket analysis...");

      analysis = await analyzeWithGemini(transcript.trim());

      console.log("Gemini ticket analysis completed.");

    } catch (geminiError) {

      // Step 2: Switch to rule-based analysis if Gemini fails

      console.warn(
        "Gemini unavailable. Switching to rule-based analysis:",
        geminiError.message
      );

      analysis = analyzeTranscript(transcript.trim());

      analysisType = "rule_based";

      console.log("Rule-based fallback analysis completed.");
    }


    // Step 3: Save ticket in MySQL

    const [result] = await db.execute(
      `INSERT INTO support_tickets
      (
        customer_name,
        customer_contact,
        transcript,
        summary,
        intent,
        priority,
        suggested_response,
        sentiment,
        key_issues,
        analysis_type,
        status
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'open')`,
      [
        customer_name || null,
        customer_contact || null,
        transcript.trim(),
        analysis.summary,
        analysis.intent,
        analysis.priority,
        analysis.suggested_response,
        analysis.sentiment,
        JSON.stringify(analysis.key_issues),
        analysisType
      ]
    );


    // Step 4: Return created ticket

    return res.status(201).json({
      success: true,
      message: "Support ticket created successfully.",

      ticket: {
        id: result.insertId,
        customer_name: customer_name || null,
        summary: analysis.summary,
        intent: analysis.intent,
        priority: analysis.priority,
        sentiment: analysis.sentiment,
        key_issues: analysis.key_issues,
        suggested_response: analysis.suggested_response,
        status: "open",
        analysis_type: analysisType
      }
    });

  } catch (error) {
    console.error("Ticket creation failed:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create support ticket.",
      error: error.message
    });
  }
});


// =====================================================
// PATCH /api/tickets/:id/status
// Update an existing ticket's status
// =====================================================

router.patch("/:id/status", async (req, res) => {
  try {
    const id = Number(req.params.id);

    const { status } = req.body;

    const allowedStatuses = [
      "open",
      "in_progress",
      "resolved",
      "escalated"
    ];

    // Validate ticket ID

    if (!Number.isSafeInteger(id) || id < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID."
      });
    }

    // Validate status

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket status."
      });
    }

    // Update database

    const [result] = await db.execute(
      "UPDATE support_tickets SET status = ? WHERE id = ?",
      [status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found."
      });
    }

    return res.json({
      success: true,
      message: "Ticket status updated.",
      ticket: {
        id,
        status
      }
    });

  } catch (error) {
    console.error("Status update failed:", error.message);

    return res.status(500).json({
      success: false,
      message: "Could not update ticket status."
    });
  }
});


module.exports = router;
