const axios = require('axios');
const { getAccessToken, projectId } = require('../config/vertexAI');

async function askGemini(userMessage) {
  try {
    const token = await getAccessToken();
    const location = 'us-central1'; // Vertex AI region

    const url = `https://${location}-aiplatform.googleapis.com/v1/projects/${projectId}/locations/${location}/publishers/google/models/gemini-1.5-flash:generateContent`;

    const response = await axios.post(
      url,
      {
        contents: [
          {
            role: 'user',
            parts: [{ text: userMessage }],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1024,
        },
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const reply =
      response.data.candidates?.[0]?.content?.parts?.[0]?.text;
    return reply || 'Sorry, I could not generate a response.';
  } catch (error) {
    console.error(
      '❌ Gemini API Error:',
      error.response?.data || error.message
    );
    throw error;
  }
}

module.exports = { askGemini };