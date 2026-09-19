// api.js — provider dispatch for static build (GH Pages, no backend)
// New: unified provider registry (puter | openrouter | huggingface | groq | openai-compatible | claude | gemini)

import { buildSystemPrompt, buildUserMessage, buildMessages, buildRefineMessages, extractJSON, deriveConvention, getContextWindow } from "./catalog.js";
import { callPuter } from "./providers/puter.js";
import { callClaude } from "./providers/claude.js";
import { callGemini } from "./providers/gemini.js";
import { callOpenRouter } from "./providers/openrouter.js";
import { callHuggingFace } from "./providers/huggingface.js";
import { callGroq } from "./providers/groq.js";
import { callOpenAICompatible } from "./providers/openai-compatible.js";

function chunk(arr, size){
  const out=[]; for(let i=0;i<arr.length;i+=size) out.push(arr.slice(i,i+size)); return out;
}

function normalizeChoice(mc){
  if(!mc) return {provider:"puter", model:"claude-sonnet-5", apiKey:"", endpoint:""};
  if(mc.provider) return mc;
  // legacy: mode free/byok
  if(mc.mode==="byok"){
    return { provider: mc.byokProvider || "claude", model: mc.byokModel || "claude-sonnet-5", apiKey: mc.byokKey||"", endpoint: mc.endpoint||"" };
  }
  // free -> puter
  return { provider:"puter", model: mc.free || "claude-sonnet-5", apiKey:"", endpoint:"" };
}

function maxTokensFor(provider, modelSpec, settings){
  const base = settings && settings.length==="short" ? 700 : settings.length==="long" ? 1600 : 1200;
  if(provider==="huggingface") return Math.min(base, 800); // HF text gen cheaper limit
  return base;
}

async function callForChoice(normalized, messages, maxTokens){
  const {provider, model, apiKey, endpoint} = normalized;
  if(provider==="puter") return callPuter(messages, model, {maxTokens});
  if(provider==="claude") return callClaude(messages, model, apiKey, maxTokens);
  if(provider==="gemini") return callGemini(messages, model, apiKey, maxTokens);
  if(provider==="openrouter") return callOpenRouter(messages, model, apiKey, maxTokens);
  if(provider==="huggingface") return callHuggingFace(messages, model, apiKey, maxTokens);
  if(provider==="groq") return callGroq(messages, model, apiKey, maxTokens);
  if(provider==="openai-compatible") return callOpenAICompatible(messages, model, endpoint, apiKey, maxTokens);
  throw new Error(`Unknown provider: ${provider}`);
}

// retry on 429/503 with backoff
async function withRetry(fn, retries=1){
  let last;
  for(let i=0;i<=retries;i++){
    try{ return await fn(); } catch(e){
      last=e;
      const msg = e.message||"";
      const isRate = msg.includes("429") || msg.toLowerCase().includes("rate") || msg.includes("503");
      if(!isRate || i===retries) throw e;
      await new Promise(r=> setTimeout(r, 900*(i+1)));
    }
  }
  throw last;
}

function toMessagesOrString(messages, provider){
  // puter + hf legacy + claude/gemini concatenation prefer string; openai families need messages array
  if(provider==="puter" || provider==="huggingface" || provider==="claude" || provider==="gemini"){
    // turn messages array into single prompt string
    if(Array.isArray(messages)) return messages.map(m=> `${m.role.toUpperCase()}:\n${m.content}`).join("\n\n---\n\n");
    return messages;
  }
  return messages;
}

/**
 * Generate one prompt per selected technique.
 * Returns {techId:{label,prompt,rationale}}
 */
export async function generate({ modelChoice, task, details, techniqueIds, settings, onProgress }){
  const normalized = normalizeChoice(modelChoice);
  const convention = deriveConvention(normalized.provider ? normalized : modelChoice);
  // adaptive chunk: openrouter/hf rate limit lower -> chunk 2, puter chunk 3
  const chunkSize = (normalized.provider==="openrouter"||normalized.provider==="huggingface") ? 2 : 3;
  const chunks = chunk(techniqueIds, chunkSize);
  let merged={};
  const windowTokens = getContextWindow(normalized);
  for(let i=0;i<chunks.length;i++){
    if(onProgress) onProgress(chunks.length>1 ? `Generating ${i+1}/${chunks.length}…` : null);
    const messages = buildMessages({task, details, techniqueIds: chunks[i], settings, convention, modelChoice: normalized});
    const payload = toMessagesOrString(messages, normalized.provider);
    const mt = maxTokensFor(normalized.provider, null, settings);
    // adaptive max tokens vs window
    const safeMt = windowTokens < 8192 ? Math.min(mt, 700) : mt;
    const raw = await withRetry(()=> callForChoice(normalized, payload, safeMt), 1);
    let parsed;
    try{
      parsed = extractJSON(raw);
    } catch(e){
      // attempt repair call for open small models that wrap badly: one more try with explicit fix prompt
      if(normalized.provider==="puter" || normalized.provider==="openrouter"){
        throw e; // keep original error for bigger models
      }
      // try to salvage: if raw contains JSON-like but parse failed, re-throw with hint
      throw new Error(e.message + " — raw preview: " + String(raw).slice(0,300));
    }
    merged = {...merged, ...parsed};
  }
  return merged;
}

export async function refine({ modelChoice, entry, instruction, settings }){
  const normalized = normalizeChoice(modelChoice);
  const convention = deriveConvention(normalized.provider ? normalized : modelChoice);
  const messages = buildRefineMessages(entry.prompt, instruction, settings, convention, normalized);
  const payload = toMessagesOrString(messages, normalized.provider);
  const mt = maxTokensFor(normalized.provider, null, settings);
  const raw = await withRetry(()=> callForChoice(normalized, payload, Math.min(mt,1000)), 1);
  return extractJSON(raw);
}

export async function testRun({ modelChoice, promptText, sampleInput }){
  const normalized = normalizeChoice(modelChoice);
  const combined = Array.isArray(promptText) ? promptText : promptText + "\n\n---\n\nUser input:\n" + (sampleInput || "Respond to the instructions above using a realistic example.");
  // for chat providers, send as two messages
  const messages = normalized.provider==="puter" || normalized.provider==="claude" || normalized.provider==="gemini" || normalized.provider==="huggingface"
    ? combined
    : [{role:"system", content: promptText}, {role:"user", content: sampleInput || "Respond with a realistic example."}];
  const mt = maxTokensFor(normalized.provider, null, {length:"standard"});
  const output = await callForChoice(normalized, messages, 1000);
  return { output };
}

// expose for UI health check
export function needsKeyFor(providerId){
  const needs = { openrouter:true, huggingface:true, groq:true, claude:true, gemini:true, puter:false, "openai-compatible": false };
  return !!needs[providerId];
}
