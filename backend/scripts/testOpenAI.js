require('dotenv').config();
const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

async function testOpenAI() {
  try {
    console.log('Testing OpenAI API connection...');
    console.log('API Key:', process.env.OPENAI_API_KEY?.substring(0, 20) + '...');
    
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are a helpful assistant."
        },
        {
          role: "user",
          content: "Say 'Hello from OpenAI!' in Arabic."
        }
      ],
      max_tokens: 50
    });

    console.log('Success! Response:', completion.choices[0].message.content);
  } catch (error) {
    console.error('Error:', error.message);
    console.error('Status:', error.status);
    console.error('Type:', error.type);
    console.error('Code:', error.code);
  }
}

testOpenAI();
