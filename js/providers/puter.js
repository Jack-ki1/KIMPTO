export async function callPuter(promptOrMessages, modelId, opts={}){
  // promptOrMessages may be string or messages array
  const prompt = Array.isArray(promptOrMessages) ? promptOrMessages.map(m=> `${m.role.toUpperCase()}:\n${m.content}`).join("\n\n") : promptOrMessages;
  if (!window.puter || !window.puter.ai || !window.puter.ai.chat) {
    // wait a bit for Puter to load
    for(let i=0;i<20;i++){
      await new Promise(r=>setTimeout(r,200));
      if(window.puter && window.puter.ai && window.puter.ai.chat) break;
    }
    if(!window.puter || !window.puter.ai || !window.puter.ai.chat) throw new Error("Puter.js hasn't loaded — check connection or try another provider.");
  }
  const result = await window.puter.ai.chat(prompt, { model: modelId });
  if (typeof result === "string") return result;
  if (result && result.message && result.message.content) {
    const c = result.message.content;
    return typeof c === "string" ? c : (c[0] && c[0].text) || "";
  }
  if (result && result.text) return result.text;
  return String(result);
}
