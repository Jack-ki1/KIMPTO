// HF Inference — supports both old Inference API and new Inference Providers
export async function callHuggingFace(messages, model, apiKey, maxTokens){
  if(!apiKey) throw new Error("Hugging Face token required (hf_...). Create at huggingface.co/settings/tokens.");
  const prompt = Array.isArray(messages) ? messages.map(m=> `${m.role.toUpperCase()}:\n${m.content}`).join("\n\n") : messages;
  // Try new Inference Providers chat completions endpoint first (OpenAI-compatible)
  // Fallback to legacy text generation
  const endpoints = [
    `https://api-inference.huggingface.co/models/${encodeURIComponent(model)}/v1/chat/completions`,
    `https://router.huggingface.co/hf-inference/models/${encodeURIComponent(model)}/v1/chat/completions`,
    `https://api-inference.huggingface.co/models/${encodeURIComponent(model)}`
  ];
  // Prefer chat endpoint
  for(const url of endpoints.slice(0,2)){
    try{
      const res = await fetch(url, {
        method:"POST",
        headers:{ "content-type":"application/json", "Authorization": `Bearer ${apiKey}` },
        body: JSON.stringify({ model, messages: Array.isArray(messages)? messages : [{role:"user", content: prompt}], max_tokens: maxTokens||1200, stream:false })
      });
      if(res.ok){
        const data= await res.json();
        if(data.choices && data.choices[0] && data.choices[0].message) return data.choices[0].message.content;
        if(data.choices && data.choices[0] && data.choices[0].text) return data.choices[0].text;
      } else if(res.status===404 || res.status===410) { continue; } else {
        const err = await res.json().catch(()=>({}));
        throw new Error(err.error || `HF request failed (${res.status})`);
      }
    } catch(e){ if(e.message && e.message.includes("HF request")) throw e; /* try next */ }
  }
  // Legacy conversational / text generation fallback
  const res = await fetch(endpoints[2], {
    method:"POST",
    headers:{ "content-type":"application/json", "Authorization": `Bearer ${apiKey}` },
    body: JSON.stringify({ inputs: prompt, parameters:{ max_new_tokens: maxTokens||512, return_full_text:false }, options:{ wait_for_model:true } })
  });
  const data = await res.json().catch(()=>({}));
  if(!res.ok) throw new Error((data.error) || `HuggingFace failed (${res.status}). Try a different model or endpoint.`);
  if(Array.isArray(data) && data[0] && data[0].generated_text) return data[0].generated_text;
  if(data.generated_text) return data.generated_text;
  return typeof data==="string" ? data : JSON.stringify(data);
}
