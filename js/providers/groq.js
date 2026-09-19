export async function callGroq(messages, model, apiKey, maxTokens){
  if(!apiKey) throw new Error("Groq API key required.");
  const msgs = Array.isArray(messages) ? messages : [{role:"user", content: messages}];
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method:"POST",
    headers:{ "content-type":"application/json", "Authorization": `Bearer ${apiKey}` },
    body: JSON.stringify({ model, messages: msgs, max_tokens: maxTokens||1200, temperature:0.7 })
  });
  const data = await res.json().catch(()=>({}));
  if(!res.ok) throw new Error((data.error && data.error.message) || `Groq failed (${res.status})`);
  return data.choices && data.choices[0] && data.choices[0].message ? data.choices[0].message.content : "";
}
