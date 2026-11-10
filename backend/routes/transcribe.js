
const express = require("express");
const multer = require("multer");

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 }
});

router.post("/", upload.single("audio"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload an audio file using the 'audio' field."
      });
    }

    const apiKey = process.env.GNANI_API_KEY_ID;

    if (!apiKey) {
      return res.status(500).json({
        success: false,
        message: "Gnani API Key ID is missing from backend/.env."
      });
    }

    const form = new FormData();

    form.append(
      "audio_file",
      new Blob([req.file.buffer], {
        type: req.file.mimetype || "audio/wav"
      }),
      req.file.originalname
    );

    form.append("model", "prisma-v3.0");
    form.append("language_code", "en-IN");
    form.append("format", "transcribe");

    const response = await fetch(
      "https://api.vachana.ai/stt/v3",
      {
        method: "POST",
        headers: {
          "X-API-Key-ID": apiKey
        },
        body: form,
        signal: AbortSignal.timeout(60000)
      }
    );

    const result = await response.json();

    if (!response.ok) {
      console.error("Gnani API error:", response.status, result);

      return res.status(502).json({
        success: false,
        message: "Gnani transcription request failed.",
        upstreamStatus: response.status,
        details: result
      });
    }

    return res.json({
      success: true,
      transcript: result.transcript,
      model: result.model || "prisma-v3.0",
      requestId: result.request_id
    });
  } catch (error) {
    console.error("Transcription error:", error.message);

    return res.status(502).json({
      success: false,
      message: "Unable to complete transcription.",
      details:
        error.name === "TimeoutError"
          ? "Gnani request timed out."
          : "Check the backend connection and configuration."
    });
  }
});

module.exports = router;
