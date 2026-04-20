const { detectIntent } = require('../src/services/chatbotService');

describe('chatbot intent detection', () => {
  it('detects attendance intent', () => {
    expect(detectIntent('What is my attendance?')).toBe('attendance_query');
  });

  it('detects fee intent', () => {
    expect(detectIntent('show fee dues')).toBe('fee_query');
  });

  it('falls back on unknown query', () => {
    expect(detectIntent('tell me a joke')).toBe('fallback');
  });
});
