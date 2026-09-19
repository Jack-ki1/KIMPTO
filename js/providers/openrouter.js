export async function callOpenRouter(messages, model, apiKey, maxTokens){
  if(!apiKey) throw new Error("OpenRouter API key required. Get one at openrouter.ai/keys (free :free models available).");
  const msgs = Array.isArray(messages) ? messages : [{role:"user", content: messages}];
  const referer = (typeof location !== "undefined" && location.origin) ? location.origin : (typeof window !== "undefined" && window.location ? window.location.origin : "http://localhost");
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method:"POST",
    headers:{
      "content-type":"application/json",
      "Authorization": `Bearer ${apiKey}`,
      "HTTP-Referer": referer,
      "X-Title": "Kimpto"
    },
    body: JSON.stringify({
      model,
      messages: msgs,
      max_tokens: maxTokens || 1200,
      temperature: 0.7
    })
  });
  const data = await res.json().catch(()=>({}));
  if(!res.ok) throw new Error((data.error && data.error.message) || `OpenRouter failed (${res.status}). ${data.error ? JSON.stringify(data.error) : ""}`);
  const choice = data.choices && data.choices[0];
  return choice && choice.message ? choice.message.content : (choice && choice.text) || "";
}
