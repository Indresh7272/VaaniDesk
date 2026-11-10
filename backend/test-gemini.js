
require("dotenv").config();

const { analyzeTranscript } = require("./services/aiAnalysis");

async function testGemini() {
  try {
    const transcript = `
      I ordered a laptop three days ago, but it has not arrived.
      I have contacted customer support twice and nobody has helped me.
      I am very disappointed with this service.
    `;

    console.log("Analyzing customer transcript...\n");

    const result = await analyzeTranscript(transcript);

    console.log("GEMINI ANALYSIS RESULT:");
    console.log(JSON.stringify(result, null, 2));

  } catch (error) {
  console.error("Gemini test failed:");
  console.error("Message:", error.message);
  console.error("Status:", error.status);
  console.error("Details:", error);
 }
}

testGemini();
