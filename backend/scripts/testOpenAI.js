require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const OpenAI = require('openai');

const main = async () => {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is missing');
  }

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const res = await openai.chat.completions.create({
    model: 'gpt-5-mini',
    messages: [{ role: 'user', content: 'Say hello' }]
  });

  console.log(res.choices?.[0]?.message?.content || 'No response content returned');
};

main().catch((error) => {
  console.error('OpenAI smoke test failed:', error.message);
  process.exitCode = 1;
});
