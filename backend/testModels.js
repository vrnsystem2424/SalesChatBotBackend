require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function testAllModels() {
  // Extended list - try all free tier models
  const models = [
    "gemini-flash-latest",
    "gemini-flash-lite-latest",
    "gemini-pro-latest",
    "gemini-2.5-flash",
    "gemini-2.5-flash-lite",
    "gemini-2.5-pro",
    "gemini-2.0-flash",
    "gemini-2.0-flash-001",
    "gemini-2.0-flash-lite",
    "gemini-2.0-flash-lite-001",
    "gemini-3-flash-preview",
    "gemini-3.5-flash",
    "gemini-3.5-flash-lite",
    "gemini-3.6-flash",
    "gemini-3.1-flash-lite",
  ];
  
  const testPrompt = `Customer: Abhinandan Sir
Message: "12pm sunday visit karunga heritage"
Project: Signature Heritage (Mahawadia)
Task: Give COMPLETE site visit confirmation in Hinglish with all details including date, time, project name, location link, and office address. 3-4 lines.`;
  
  console.log("\n🧪 Testing All Available Models for Quality...\n");
  console.log("=".repeat(70));
  
  const results = [];
  
  for (const modelName of models) {
    try {
      console.log(`\n🔄 Testing: ${modelName}`);
      const model = genAI.getGenerativeModel({ 
        model: modelName,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 800,
        }
      });
      
      const start = Date.now();
      const result = await model.generateContent(testPrompt);
      const text = result.response.text().trim();
      const time = Date.now() - start;
      
      console.log(`✅ SUCCESS (${time}ms, ${text.length} chars)`);
      console.log(`   Preview: "${text.substring(0, 200)}..."`);
      
      results.push({
        model: modelName,
        length: text.length,
        time: time,
        working: true,
        preview: text.substring(0, 100)
      });
    } catch (err) {
      const shortErr = err.message.includes('429') ? 'QUOTA EXCEEDED' :
                       err.message.includes('404') ? 'NOT FOUND' :
                       'OTHER ERROR';
      console.log(`❌ ${shortErr}`);
      
      results.push({
        model: modelName,
        working: false,
        error: shortErr
      });
    }
    await new Promise(r => setTimeout(r, 3000));
  }
  
  // Show summary
  console.log("\n" + "=".repeat(70));
  console.log("\n📊 QUALITY RANKING (Working Models):\n");
  
  const workingModels = results
    .filter(r => r.working)
    .sort((a, b) => b.length - a.length); // Sort by response length (more = better)
  
  if (workingModels.length === 0) {
    console.log("❌ No models working! Try:");
    console.log("   1. Wait for quota reset (24 hrs)");
    console.log("   2. Enable paid API");
    console.log("   3. Create new API key");
  } else {
    workingModels.forEach((r, i) => {
      const rank = i + 1;
      const emoji = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `${rank}.`;
      console.log(`\n${emoji} ${r.model}`);
      console.log(`   Response length: ${r.length} chars`);
      console.log(`   Speed: ${r.time}ms`);
      console.log(`   Preview: "${r.preview}..."`);
    });
    
    console.log("\n" + "=".repeat(70));
    console.log(`\n🏆 BEST MODEL: "${workingModels[0].model}"`);
    console.log(`\n📝 Update in webhookController.js:`);
    console.log(`   model: "${workingModels[0].model}"`);
  }
  
  console.log("\n" + "=".repeat(70));
}

testAllModels();