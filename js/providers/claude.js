export async function callClaude(messagesOrPrompt, model, apiKey, maxTokens){
  const promptText = Array.isArray(messagesOrPrompt) ? messagesOrPrompt.map(m=> `${m.role}:\n${m.content}`).join("\n\n") : messagesOrPrompt;
  if(!apiKey) throw new Error("Claude API key required.");
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({ model, max_tokens: maxTokens || 1200, messages: [{ role: "user", content: promptText }] }),
  });
  const data = await res.json().catch(()=> ({}));
  if (!res.ok) throw new Error((data.error && data.error.message) || `Claude request failed (${res.status}).`);
  return (data.content || []).filter((b) => b.type === "text").map((b) => b.text).join("\n");
}
