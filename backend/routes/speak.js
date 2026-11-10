const express = require("express");
const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        message: "Text is required for speech generation."
      });
    }

    const apiKey = process.env.GNANI_API_KEY_ID;

    if (!apiKey) {
      return res.status(500).json({
        message: "Gnani API key is not configured."
      });
    }

    const response = await fetch(
      "https://api.vachana.ai/api/v1/tts/inference",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-Key-ID": apiKey
        },
        body: JSON.stringify({
          text,
          voice: "Kaveri",
          model: "timbre-v2.5",
          language: "en-IN",
          speed: 1.0,
          audio_config: {
            sample_rate: 48000,
            num_channels: 1,
            sample_width: 2,
            encoding: "linear_pcm",
            container: "wav"
          }
        })
      }
    );

    if (!response.ok) {
      const errorDetails = await response.text();

      console.error("Gnani TTS Error:", errorDetails);

      return res.status(response.status).json({
        message: "Gnani speech generation failed.",
        details: errorDetails
      });
    }

    const audioBuffer = Buffer.from(
      await response.arrayBuffer()
    );

    res.setHeader("Content-Type", "audio/wav");
    res.setHeader(
      "Content-Disposition",
      "inline; filename=vaanidesk-response.wav"
    );

    return res.send(audioBuffer);

  } catch (error) {
    console.error("TTS Route Error:", error);

    return res.status(500).json({
      message: "Internal server error during speech generation."
    });
  }
});

module.exports = router;