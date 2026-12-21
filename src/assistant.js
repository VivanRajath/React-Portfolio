const backendUrl = process.env.REACT_APP_BACKEND_URL || 'https://VivanRajath-Chatbot.hf.space';

// Sends a question, plus recent turns for context, to the chatbot backend.
export async function askAssistant(question, history = []) {
  const response = await fetch(`${backendUrl}/ask`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, history }),
  });
  if (!response.ok) throw new Error(`Assistant returned ${response.status}`);
  const result = await response.json();
  return result?.answer || 'No answer came back for that one. Try asking it another way.';
}
