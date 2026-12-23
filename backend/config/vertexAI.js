const { VertexAI } = require('@google-cloud/vertexai');

const credentials = {
  type: process.env.VERTEX_TYPE,
  project_id: process.env.VERTEX_PROJECT_ID,
  private_key_id: process.env.VERTEX_PRIVATE_KEY_ID,
  private_key: process.env.VERTEX_PRIVATE_KEY
    ? process.env.VERTEX_PRIVATE_KEY.replace(/\\n/g, '\n')
    : '',
  client_email: process.env.VERTEX_CLIENT_EMAIL,
  client_id: process.env.VERTEX_CLIENT_ID,
  auth_uri: process.env.VERTEX_AUTH_URI,
  token_uri: process.env.VERTEX_TOKEN_URI,
  auth_provider_x509_cert_url: process.env.VERTEX_AUTH_PROVIDER_X509_CERT_URL,
  client_x509_cert_url: process.env.VERTEX_CLIENT_X509_CERT_URL,
};

const vertexAI = new VertexAI({
  project: process.env.VERTEX_PROJECT_ID,
  location: 'us-central1',
  googleAuthOptions: {
    credentials: credentials,
    scopes: ['https://www.googleapis.com/auth/cloud-platform'],
  },
});

const generativeModel = vertexAI.getGenerativeModel({
  model: 'gemini-2.5-flash', // ya jo model use kar rahe ho
  generationConfig: {
    temperature: 0.7,
    maxOutputTokens: 1024,
  },
});

async function askGemini(userMessage) {
  try {
    console.log('📝 Calling Gemini 2.5 Flash...');
    
    const result = await generativeModel.generateContent({
      contents: [{ role: 'user', parts: [{ text: userMessage }] }],
    });

    const reply = result.response.candidates?.[0]?.content?.parts?.[0]?.text;
    return reply || 'Sorry, I could not generate a response.';
  } catch (error) {
    console.error('❌ Vertex AI Error:', error.message);
    throw error;
  }
}

module.exports = { askGemini };