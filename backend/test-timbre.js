
require("dotenv").config();
const fs = require("node:fs/promises");

async function main() {
  if (!process.env.GNANI_API_KEY) {
    throw new Error("GNANI_API_KEY is missing from .env");
  }

  const response = await fetch(
    "https://api.gnani.ai/v1/tts/inference",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.GNANI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "timbre-2.5",
        language: "en-IN",
        voice: "Yashvi",
        sample_rate: 48000,
        text: "Welcome to VaaniDesk. How can we help you today?"
      })
    }
  );

  if (!response.ok) {
    const details = await response.text();
    throw new Error(
      `Gnani API returned ${response.status}: ${details}`
    );
  }

  const audio = Buffer.from(await response.arrayBuffer());

  if (audio.length === 0) {
    throw new Error("The API returned an empty audio response");
  }

  await fs.writeFile("timbre-test.wav", audio);
  console.log(`Audio saved: ${audio.length} bytes`);
}

main().catch(error => {
  console.error("Timbre test failed:", error.message);
  process.exitCode = 1;
});
