export async function callOpenAICompatible(messages, model, endpoint, apiKey, maxTokens){
  if(!endpoint) throw new Error("Custom endpoint required — set your Ollama/LM Studio URL in Settings.");
  let url = endpoint.trim();
  // Normalize: if user gave base like http://localhost:11434, append /v1/chat/completions
  if(url.endsWith("/")) url=url.slice(0,-1);
  if(!url.includes("/chat/completions")){
    if(url.includes("/v1")) url = url + "/chat/completions";
    else if(url.includes("localhost:11434") && !url.includes("/v1")) url = url + "/v1/chat/completions";
    else if(!url.includes("/chat")) url = url + "/v1/chat/completions";
  }
  const msgs = Array.isArray(messages) ? messages : [{role:"user", content: messages}];
  const headers = { "content-type":"application/json" };
  if(apiKey) headers["Authorization"] = `Bearer ${apiKey}`;
  let res;
  try{
    res = await fetch(url, {
      method:"POST",
      headers,
      body: JSON.stringify({ model, messages: msgs, max_tokens: maxTokens||1200, stream:false })
    });
  } catch(e){
    const isLocal = url.includes("localhost") || url.includes("127.0.0.1");
    throw new Error(isLocal ? `Can't reach ${url}. For Ollama run: OLLAMA_ORIGINS=* ollama serve ; for GH Pages deploy, serve locally via python3 -m http.server.` : `Fetch failed for ${url}: ${e.message}`);
  }
  const data = await res.json().catch(async ()=> ({error: await res.text().catch(()=>res.statusText)}));
  if(!res.ok){
    const msg = (data && data.error && (data.error.message || data.error)) || res.statusText || `Request failed (${res.status})`;
    throw new Error(msg);
  }
  // OpenAI format
  if(data.choices && data.choices[0]){
    const c=data.choices[0];
    if(c.message && c.message.content) return c.message.content;
    if(c.text) return c.text;
  }
  // Ollama non-chat fallback shape
  if(data.message && data.message.content) return data.message.content;
  if(data.response) return data.response;
  return typeof data==="string" ? data : JSON.stringify(data);
}
