// catalog.js — static catalog + prompt assembly + linting
const LENGTH_WORDS = { short: 30, standard: 55, long: 95 };

let _techniques = null;
let _models = null;
let _userTechniques = [];

function loadUserTechniques() {
  try {
    const raw = localStorage.getItem("kimpto_user_techniques_v1");
    if (raw) _userTechniques = JSON.parse(raw);
  } catch {}
}

export function saveUserTechniques(list) {
  _userTechniques = list;
  try { localStorage.setItem("kimpto_user_techniques_v1", JSON.stringify(list)); } catch {}
}

export async function loadCatalog() {
  const [techRes, modelRes] = await Promise.all([
    fetch("./data/techniques.json").then((r) => r.json()),
    fetch("./data/models.json").then((r) => r.json()),
  ]);
  _techniques = techRes.techniques;
  _models = modelRes;
  loadUserTechniques();
  return { techniques: getTechniques(), models: _models };
}

export function getTechniques() {
  const base = _techniques || [];
  return [...base, ..._userTechniques];
}
export function getBaseTechniques(){ return _techniques||[]; }
export function getUserTechniques(){ return _userTechniques; }
export function getTechniqueById(id) {
  return getTechniques().find((t) => t.id === id);
}
export function getModels() { return _models; }
export function getProviders(){ return (_models && _models.providers) || []; }
export function getProviderById(id){ return getProviders().find(p=>p.id===id); }
export function getProviderModels(providerId){
  if(providerId==="puter"){
    const groups = (_models && _models.free) || [];
    const all=[];
    groups.forEach(g=> g.models.forEach(m=> all.push({...m, group:g.name, accent:g.accent, convention:g.convention})));
    return all;
  }
  if(_models && _models.providerModels && _models.providerModels[providerId]) return _models.providerModels[providerId];
  if(_models && _models.byok && _models.byok[providerId]) return _models.byok[providerId];
  return [];
}
export function getModelSpec(providerId, modelId){
  const list = getProviderModels(providerId);
  return list.find(m=>m.id===modelId) || null;
}

export function conventionForFreeModel(modelId) {
  const groups = (_models && _models.free) || [];
  const group = groups.find((g) => g.models.some((m) => m.id === modelId));
  return group ? group.convention : "universal";
}

export function currentModelLabel(modelChoice) {
  if(!modelChoice) return "unknown";
  // new unified shape: {provider, model}
  if(modelChoice.provider){
    const prov = getProviderById(modelChoice.provider);
    const spec = getModelSpec(modelChoice.provider, modelChoice.model);
    const label = spec ? spec.label : modelChoice.model;
    const provLabel = prov ? prov.shortLabel : modelChoice.provider;
    const suffix = modelChoice.provider==="puter" ? "· demo" : (prov && prov.needsKey ? "· your key" : "· free");
    return `${label} · ${provLabel} ${suffix}`;
  }
  // legacy fallback
  if (modelChoice.mode === "byok") {
    const list = (_models && _models.byok[modelChoice.byokProvider]) || [];
    const model = list.find((m) => m.id === modelChoice.byokModel);
    return (model ? model.label : modelChoice.byokModel) + " · your key";
  }
  const groups = (_models && _models.free) || [];
  const group = groups.find((g) => g.models.some((m) => m.id === modelChoice.free));
  const model = group ? group.models.find((m) => m.id === modelChoice.free) : null;
  return (model ? model.label : modelChoice.free) + " · free";
}

export function deriveConvention(modelChoice) {
  if(!modelChoice) return "universal";
  if(modelChoice.provider){
    const spec = getModelSpec(modelChoice.provider, modelChoice.model);
    if(spec && spec.convention) return spec.convention;
    if(modelChoice.provider==="claude") return "claude";
    if(modelChoice.provider==="gemini") return "gemini";
    // openrouter etc -> check model id hints
    if(modelChoice.model && modelChoice.model.includes("claude")) return "claude";
    if(modelChoice.model && modelChoice.model.includes("gemini")) return "gemini";
    if(modelChoice.model && modelChoice.model.toLowerCase().includes("gpt")) return "gpt";
    return "universal";
  }
  if (modelChoice.mode === "byok") return modelChoice.byokProvider;
  return conventionForFreeModel(modelChoice.free);
}

export function getContextWindow(modelChoice){
  if(!modelChoice) return 8192;
  if(modelChoice.provider){
    const spec = getModelSpec(modelChoice.provider, modelChoice.model);
    if(spec && spec.contextWindow) return spec.contextWindow;
  }
  if(modelChoice.mode==="byok"){
    const list = (_models && _models.byok[modelChoice.byokProvider])||[];
    const m=list.find(x=>x.id===modelChoice.byokModel);
    if(m && m.contextWindow) return m.contextWindow;
  } else {
    const groups=(_models && _models.free)||[];
    for(const g of groups){ const m=g.models.find(x=>x.id===modelChoice.free); if(m && m.contextWindow) return m.contextWindow; }
  }
  return 32768;
}

const CONVENTION_INSTRUCTIONS = {
  claude:
    "Formatting convention — Claude (Anthropic): wrap each part of every generated prompt in XML tags such as <role>, <task>, <context>, <examples>, <format>, <constraints> as applicable. Anthropic's documentation states Claude was trained to parse XML-tagged sections reliably.",
  gpt: "Formatting convention — GPT (OpenAI): structure each generated prompt with clear Markdown section headers (### Instructions, ### Context, ### Examples, ### Output Format) or triple-quote-delimited blocks, instructions before context. This matches OpenAI's documented convention.",
  gemini:
    'Formatting convention — Gemini (Google): structure each generated prompt using the labeled PTCF pattern inline — "Persona: ... Task: ... Context: ... Format: ..." — staying concise. This matches Google\'s documented PTCF framework.',
  universal:
    "Formatting convention — Universal: write each generated prompt as clear structured prose without vendor-specific markup, so it reads naturally when pasted into any model. Prefer short paragraphs and bullet constraints.",
  llama:
    "Formatting convention — Llama / Open universal: use plain ChatML-friendly structure with clear system intent. Keep it concise; Llama handles explicit system + user split well.",
  mistral:
    "Formatting convention — Mistral / Qwen universal: keep instructions tight, avoid heavy XML. Use Markdown headers and explicit bullet constraints; these models follow instruction lists best.",
  qwen: "Formatting convention — Qwen / multilingual: keep structure simple, specify language explicitly, and pin format with an inline schema.",
};

export function conventionInstruction(convention){
  return CONVENTION_INSTRUCTIONS[convention] || CONVENTION_INSTRUCTIONS.universal;
}

// --- prompt assembly ---------
export function buildSystemPrompt(techniqueIds, settings, convention, modelChoice) {
  const cw = modelChoice ? getContextWindow(modelChoice) : 32768;
  let base = LENGTH_WORDS[settings.length] || LENGTH_WORDS.standard;
  if(cw < 8192) base = Math.round(base*0.6);
  else if(cw < 16384) base = Math.round(base*0.85);
  const lang = settings.language || "English";
  const lines = [
    "You are an expert prompt engineer producing prompts for OTHER people to paste into an AI model — you are not answering the underlying task yourself.",
    "Given the task description below, generate ONE prompt for EACH technique key listed. Each must be a genuinely different construction.",
    `Write every generated prompt's own text in ${lang}. Keep JSON keys in English.`,
    settings.tone && settings.tone !== "Neutral" ? `Write the generated prompts in a ${settings.tone.toLowerCase()} register.` : "",
    settings.negativeConstraints ? `Across all versions, steer away from: ${settings.negativeConstraints}.` : "",
    settings.markdown ? "Light markdown is fine where it helps." : "Keep formatting plain aside from the target-model convention below.",
    conventionInstruction(convention),
    "",
    "TECHNIQUES TO PRODUCE:",
  ];
  const shape = {};
  techniqueIds.forEach((id) => {
    const t = getTechniqueById(id);
    if (!t) return;
    lines.push("- " + t.instructionTemplate.replace("{words}", String(base)));
    shape[t.id] = { label: t.label, prompt: "...", rationale: "..." };
  });
  lines.push("");
  lines.push('For each key also include "rationale": max 12 words on which prompt-engineering principle it applies.');
  lines.push("Respond with ONLY valid JSON (no markdown fences), shaped exactly as:");
  lines.push(JSON.stringify(shape));
  return lines.filter(Boolean).join("\n");
}

export function buildUserMessage(form) {
  const lines = ["TASK DESCRIPTION:", form.task || "(not provided)"];
  if (form.role) lines.push("Intended persona/role: " + form.role);
  if (form.audience) lines.push("Audience: " + form.audience);
  if (form.format) lines.push("Desired output format: " + form.format);
  if (form.constraints) lines.push("Constraints: " + form.constraints);
  return lines.join("\n");
}

// New: structured messages for providers that support system role
export function buildMessages({task, details, techniqueIds, settings, convention, modelChoice}){
  const system = buildSystemPrompt(techniqueIds, settings, convention, modelChoice);
  const user = buildUserMessage({task, ...details});
  return [
    {role:"system", content: system},
    {role:"user", content: user}
  ];
}

export function buildRefinePrompt(currentPrompt, instruction, settings, convention) {
  return [
    "You are an expert prompt engineer revising an existing prompt based on user feedback.",
    "CURRENT PROMPT:",
    currentPrompt,
    "",
    "USER'S REQUESTED CHANGE:",
    instruction,
    "",
    conventionInstruction(convention),
    settings.markdown ? "Light markdown is fine." : "Keep formatting plain aside from the convention above.",
    "",
    'Respond with ONLY valid JSON: {"prompt": "...", "rationale": "max 12 words on what changed"}',
  ].join("\n");
}

export function buildRefineMessages(currentPrompt, instruction, settings, convention, modelChoice){
  const sys = buildRefinePrompt(currentPrompt, instruction, settings, convention);
  return [{role:"system", content: sys}, {role:"user", content: "Apply the requested change and return the JSON."}];
}

export function extractJSON(raw) {
  if (!raw) throw new Error("Empty response from the model.");
  let text = String(raw).trim();
  // strip markdown fences anywhere
  text = text.replace(/```json\s*/gi, "").replace(/```\s*/g, "").trim();
  // also strip leading/trailing fences if still present
  text = text.replace(/^```/, "").replace(/```$/, "").trim();
  const start = text.indexOf("{");
  if (start === -1) throw new Error("Model response didn't contain JSON.");
  let depth = 0, end = -1, inStr=false, esc=false;
  for(let i=start;i<text.length;i++){
    const c=text[i];
    if(inStr){
      if(esc) esc=false;
      else if(c==="\\") esc=true;
      else if(c==='"') inStr=false;
    } else {
      if(c==='"') inStr=true;
      else if(c==="{") depth++;
      else if(c==="}"){
        depth--;
        if(depth===0){ end=i; break; }
      }
    }
  }
  if (end === -1) throw new Error("Incomplete JSON in model response.");
  const slice = text.slice(start, end+1);
  // try direct parse, then trailing comma fix, then single-quote normalisation
  const attempts = [
    slice,
    slice.replace(/,\s*}/g, "}").replace(/,\s*]/g, "]"),
    slice.replace(/,\s*}/g, "}").replace(/,\s*]/g, "]").replace(/'/g, '"')
  ];
  let lastErr;
  for(const a of attempts){
    try { return JSON.parse(a); } catch(e){ lastErr=e; }
  }
  // try to salvage: find JSON key fallback — if top-level not parseable but contains technique keys
  throw new Error("JSON parse failed: " + (lastErr && lastErr.message));
}

// --- linter v2 ---------
export function lintPrompt(text, techniqueId) {
  const t = text || "";
  const words = t.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const checks = {
    format: /(format|json|bullet|steps|numbered|markdown|schema|output shape|structure)/i.test(t),
    constraints: /(must|only|do not|don't|avoid|no more than|limit|exactly|maximum|at most|minimum)/i.test(t),
    persona: /(you are|as a|acting as|you're a)/i.test(t),
    length: wordCount >= 12,
    vars: /{{\s*[\w. -]+?\s*}}/.test(t),
    example: /(input\s*:\s*.+output\s*:|example\s*:|e\.g\.|for example)/i.test(t),
    schema: /(\{[^}]*"[^"]+"\s*:|```json|schema|keys?\b|\bjson\b)/i.test(t),
  };
  const hasVague = /(\bsomething\b|\bstuff\b|\bmaybe\b|\bkind of\b|\bsort of\b|\betc\.?\b)/i.test(t);
  let score = 35;
  if (checks.length) score += 10;
  if (wordCount > 30) score += 5;
  if (wordCount > 80) score += 5;
  if (wordCount > 150) score -= 5;
  if (checks.format) score += 15;
  if (checks.constraints) score += 15;
  if (checks.persona) score += 8;
  if (checks.schema) score += 8;
  if (checks.vars) score += 4;
  if (checks.example) score += 4;
  score += hasVague ? -15 : 5;
  // technique-specific bonuses
  if(techniqueId==="direct" && wordCount<=45) score += 8;
  if(techniqueId==="role" && checks.persona && checks.format) score += 8;
  if(techniqueId==="fewshot" && checks.vars && checks.example) score += 10;
  if(techniqueId==="cot" && /step.by.step|think step|reason/i.test(t)) score += 8;
  if(techniqueId==="structured" && checks.schema) score += 10;
  if(techniqueId==="metaprompt" && /draft|critique|refine|iterate/i.test(t)) score += 6;
  score = Math.max(5, Math.min(100, score));
  const tips = [];
  if (!checks.format) tips.push("No explicit output format — add 'Output as JSON with keys...' or bullet spec.");
  if (!checks.constraints) tips.push("No hard constraints — add length/scope limits for determinism.");
  if (hasVague) tips.push("Contains vague hedge words (something/maybe/etc.) — be precise.");
  if (!checks.length) tips.push("Very short — may be under-specified (<12 words).");
  if(techniqueId==="fewshot" && !checks.vars) tips.push("Few-shot technique should include {{variable}} placeholders.");
  if(techniqueId==="fewshot" && !checks.example) tips.push("Few-shot: add an Input → Output example pair.");
  if(techniqueId==="structured" && !checks.schema) tips.push("Structured Output: pin a schema (JSON keys/types or Markdown shape).");
  if(techniqueId==="direct" && wordCount>50) tips.push("Direct & Concise should be <45 words — trim background context.");
  if(techniqueId==="cot" && !/step/i.test(t)) tips.push("Chain-of-Thought: instruct step-by-step reasoning explicitly.");
  if(tips.length===0) tips.push("Solid structure — has a clear format and constraints.");
  const fixes = [];
  if(!checks.format) fixes.push({label:"Add format", insert:" Output as JSON with keys title, body."});
  if(!checks.constraints) fixes.push({label:"Add constraint", insert:" Limit to ≤120 words."});
  return { score, wordCount, tips, checks, fixes };
}

// --- misc text utilities -------------------------------------------------
export function findVariables(text) {
  const set = new Set();
  const re = /{{\s*([\w. -]+?)\s*}}/g;
  let m;
  while ((m = re.exec(text || ""))) set.add(m[1]);
  return [...set];
}
export function resolveVariables(text, values) {
  return (text || "").replace(/{{\s*([\w. -]+?)\s*}}/g, (whole, name) => (values[name] && values[name].trim() ? values[name] : whole));
}

export function diffWords(a, b) {
  const aw = (a || "").split(/(\s+)/);
  const bw = (b || "").split(/(\s+)/);
  const n = aw.length, m = bw.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = aw[i] === bw[j] ? dp[i+1][j+1]+1 : Math.max(dp[i+1][j], dp[i][j+1]);
  const result = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (aw[i] === bw[j]) { result.push({ type: "same", text: aw[i] }); i++; j++; }
    else if (dp[i+1][j] >= dp[i][j+1]) { result.push({ type: "removed", text: aw[i] }); i++; }
    else { result.push({ type: "added", text: bw[j] }); j++; }
  }
  while (i < n) { result.push({ type: "removed", text: aw[i] }); i++; }
  while (j < m) { result.push({ type: "added", text: bw[j] }); j++; }
  return result;
}
export function uid() { return Math.random().toString(36).slice(2,10)+Date.now().toString(36); }
export const TECH_ACCENTS = ["#4f7cff", "#a855f7", "#ec4899", "#f59e0b", "#10b981", "#06b6d4"];
export const CONVENTION_META = {
  claude: { mark: "◆", label: "Claude" },
  gpt: { mark: "✦", label: "GPT" },
  gemini: { mark: "✳", label: "Gemini" },
  universal: { mark: "●", label: "Universal" },
  llama: { mark: "🦙", label: "Llama" },
  mistral: { mark: "🌬", label: "Mistral" },
  qwen: { mark: "◐", label: "Qwen" },
};

// Export helpers for prompt formatting per target
export function formatPromptForTarget(prompt, target){
  if(target==="chatml") return `<|im_start|>user\n${prompt}\n<|im_end|>\n<|im_start|>assistant\n`;
  if(target==="llama3") return `<|begin_of_text|><|start_header_id|>user<|end_header_id|>\n${prompt}<|eot_id|><|start_header_id|>assistant<|end_header_id|>\n`;
  if(target==="mistral") return `[INST] ${prompt} [/INST]`;
  if(target==="claude") return `<task>${prompt}</task>`;
  if(target==="gemma") return `<start_of_turn>user\n${prompt}<end_of_turn>\n<start_of_turn>model\n`;
  return prompt;
}
