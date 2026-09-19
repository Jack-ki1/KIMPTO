// storage.js — localStorage wrapper with v1→v2 migration for open/free providers
const KEY_V2 = "kimpto_state_v2";
const KEY_V1 = "kimpto_state_v1";

const DEFAULTS_V2 = {
  sessions: [],
  library: [
    {
      id: "seed-1",
      title: "SEO blog outline",
      prompt: "You are a senior SEO content strategist. Produce a 6-section blog outline for {{topic}} targeting {{audience}}, with an H1, meta description under 155 characters.",
      techniqueLabel: "Role-Based & Detailed",
      tags: ["marketing", "starter"],
      ts: Date.now(),
    },
    {
      id: "seed-2",
      title: "Few-shot classifier",
      prompt: "Classify {{input}} as positive/neutral/negative.\n\nInput: I love this!\nOutput: positive\n\nInput: {{input}}\nOutput:",
      techniqueLabel: "Creative & Few-Shot",
      tags: ["starter", "fewshot"],
      ts: Date.now(),
    }
  ],
  currentThread: [],
  modelChoice: { provider: "puter", model: "claude-sonnet-5", apiKey: "", endpoint: "http://localhost:11434/v1/chat/completions" },
  providerKeys: { puter:"", openrouter:"", huggingface:"", groq:"", "openai-compatible":"", claude:"", gemini:"" },
  providerEndpoints: { "openai-compatible": "http://localhost:11434/v1/chat/completions" },
  selectedTech: ["direct", "role"],
  settings: {
    length: "standard",
    contentType: "General",
    language: "English",
    tone: "Neutral",
    markdown: false,
    negativeConstraints: "",
    autoSpeak: false,
    persistKeys: false,
    proxyUrl: "",
  },
  colorMode: null,
};

function migrateV1toV2(parsed){
  if(!parsed) return {...DEFAULTS_V2};
  const out = {...DEFAULTS_V2, ...parsed};
  // handle legacy modelChoice shapes
  if(parsed.modelChoice){
    const mc = parsed.modelChoice;
    if(mc.provider){
      out.modelChoice = { provider: mc.provider, model: mc.model||"claude-sonnet-5", apiKey: mc.apiKey||"", endpoint: mc.endpoint|| DEFAULTS_V2.providerEndpoints["openai-compatible"]};
    } else if(mc.mode==="byok"){
      out.modelChoice = { provider: mc.byokProvider||"claude", model: mc.byokModel||"claude-sonnet-5", apiKey: mc.byokKey||"", endpoint: DEFAULTS_V2.providerEndpoints["openai-compatible"]};
      out.providerKeys = {...DEFAULTS_V2.providerKeys, [mc.byokProvider]: mc.byokKey||""};
    } else if(mc.mode==="free"){
      out.modelChoice = { provider:"puter", model: mc.free||"claude-sonnet-5", apiKey:"", endpoint: DEFAULTS_V2.providerEndpoints["openai-compatible"]};
    }
  }
  // ensure providerKeys exists (merge, but preserve byok key)
  const baseKeys = {...DEFAULTS_V2.providerKeys, ...(parsed.providerKeys||{})};
  const baseEndpoints = {...DEFAULTS_V2.providerEndpoints, ...(parsed.providerEndpoints||{})};
  // if migrated from byok, ensure that key is preserved
  if(parsed.modelChoice && parsed.modelChoice.mode==="byok" && parsed.modelChoice.byokProvider){
    baseKeys[parsed.modelChoice.byokProvider] = parsed.modelChoice.byokKey|| baseKeys[parsed.modelChoice.byokProvider]||"";
  }
  out.providerKeys = baseKeys;
  out.providerEndpoints = baseEndpoints;
  // sync current provider key into modelChoice.apiKey if missing
  if(!out.modelChoice.apiKey && out.providerKeys[out.modelChoice.provider]) out.modelChoice.apiKey = out.providerKeys[out.modelChoice.provider];
  // merge settings defaults
  out.settings = {...DEFAULTS_V2.settings, ...(parsed.settings||{})};
  out.sessions = (parsed.sessions||[]).slice(0,20);
  out.library = parsed.library||DEFAULTS_V2.library;
  return out;
}

export function loadState(){
  try{
    const rawV2 = localStorage.getItem(KEY_V2);
    if(rawV2){
      const parsed = JSON.parse(rawV2);
      // ensure migration fields
      if(!parsed.providerKeys) return migrateV1toV2(parsed);
      return {...DEFAULTS_V2, ...parsed, settings:{...DEFAULTS_V2.settings, ...(parsed.settings||{})}, providerKeys:{...DEFAULTS_V2.providerKeys, ...(parsed.providerKeys||{})}, providerEndpoints:{...DEFAULTS_V2.providerEndpoints, ...(parsed.providerEndpoints||{})}};
    }
    const rawV1 = localStorage.getItem(KEY_V1);
    if(rawV1){
      const p1 = JSON.parse(rawV1);
      const migrated = migrateV1toV2(p1);
      // save as v2 for next time
      try{ localStorage.setItem(KEY_V2, JSON.stringify(migrated)); }catch{}
      return migrated;
    }
    return {...DEFAULTS_V2};
  } catch{
    return {...DEFAULTS_V2};
  }
}

export function saveState(state){
  try{
    // apply persistKeys policy
    const toSave = {
      sessions: (state.sessions||[]).slice(0,20),
      library: state.library,
      currentThread: state.currentThread,
      modelChoice: {...state.modelChoice},
      providerKeys: {...(state.providerKeys||{})},
      providerEndpoints: {...(state.providerEndpoints||{})},
      selectedTech: state.selectedTech,
      settings: {...state.settings},
      colorMode: state.colorMode,
    };
    // keep providerKeys map in sync with current modelChoice
    if(toSave.modelChoice && toSave.modelChoice.provider){
      toSave.providerKeys[toSave.modelChoice.provider] = toSave.modelChoice.apiKey || "";
      if(toSave.modelChoice.endpoint) toSave.providerEndpoints[toSave.modelChoice.provider] = toSave.modelChoice.endpoint;
    }
    if(!toSave.settings.persistKeys){
      // strip keys from persisted storage (keep endpoint)
      toSave.modelChoice = {...toSave.modelChoice, apiKey:""};
      for(const k of Object.keys(toSave.providerKeys)) toSave.providerKeys[k]="";
    }
    localStorage.setItem(KEY_V2, JSON.stringify(toSave));
    // also keep legacy key in sync for downgrade safety? optional
  } catch{}
}

export function exportState(state){
  const dump = {
    exportVersion: 2,
    exportedAt: new Date().toISOString(),
    state: {
      sessions: state.sessions,
      library: state.library,
      selectedTech: state.selectedTech,
      settings: state.settings,
      modelChoice: state.modelChoice,
      providerKeys: state.settings.persistKeys ? state.providerKeys : undefined,
      colorMode: state.colorMode,
    }
  };
  return JSON.stringify(dump, null, 2);
}

export function importState(jsonStr){
  const parsed = JSON.parse(jsonStr);
  const s = parsed.state || parsed;
  // basic validation
  if(!s.library && !s.sessions) throw new Error("Invalid import file.");
  return s;
}
