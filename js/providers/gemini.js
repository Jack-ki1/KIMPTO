export async function callGemini(messagesOrPrompt, model, apiKey, maxTokens){
  if(!apiKey) throw new Error("Gemini API key required.");
  const promptText = Array.isArray(messagesOrPrompt) ? messagesOrPrompt.map(m=> `${m.role}: ${m.content}`).join("\n\n") : messagesOrPrompt;
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify({
      contents: [{ parts: [{ text: promptText }] }],
      generationConfig: { maxOutputTokens: maxTokens || 1200 },
    }),
  });
  const data = await res.json().catch(()=> ({}));
  if (!res.ok) throw new Error((data.error && data.error.message) || `Gemini request failed (${res.status}).`);
  const candidate = data.candidates && data.candidates[0];
  const parts = candidate && candidate.content && candidate.content.parts;
  return parts ? parts.map((p) => p.text || "").join("") : "";
}
