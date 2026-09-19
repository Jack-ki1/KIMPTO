// ui.js — DOM rendering
import { h, clear } from "./dom.js";
import { icon } from "./icons.js";
import { getTechniques, getBaseTechniques, getUserTechniques, getModels, getProviders, getProviderById, getProviderModels, getModelSpec, currentModelLabel, lintPrompt, findVariables, resolveVariables, diffWords, TECH_ACCENTS, CONVENTION_META, formatPromptForTarget } from "./catalog.js";
import { voiceInputSupported, voiceOutputSupported } from "./voice.js";

export function showToast(msg){
  const container=document.getElementById("toastContainer");
  const el=h("div",{class:"toast", html: icon("check",12)+" "+escapeHtml(msg)});
  container.appendChild(el);
  setTimeout(()=>el.remove(),2600);
}

export function renderSidebar(state, handlers){
  const root=document.getElementById("sidebarList"); clear(root);
  const q=state.search.trim().toLowerCase();
  if(state.sidebarTab==="history"){
    let sessions = state.sessions;
    if(q) sessions = sessions.filter(s=>{
      const title = (s.title||"").toLowerCase();
      const threadText = (s.thread||[]).map(t=> t.task + " " + Object.values(t.results||{}).map(r=>r.prompt).join(" ")).join(" ").toLowerCase();
      return title.includes(q) || threadText.includes(q);
    });
    if(sessions.length===0) root.appendChild(h("p",{class:"sidebar-empty"}, q? "No matches." : "No past generations yet."));
    sessions.forEach(s=>{
      const row=h("div",{class:"session-row", onClick:()=>handlers.openSession(s.id)},[
        h("p",{class:"session-title", text:s.title}),
        h("button",{class:"row-delete", onClick:(e)=>{e.stopPropagation(); handlers.deleteSession(s.id);}, html: icon("trash",12)})
      ]);
      root.appendChild(row);
    });
  } else {
    let items = state.library;
    if(q) items = items.filter(it=> it.title.toLowerCase().includes(q) || it.prompt.toLowerCase().includes(q) || it.tags.some(t=>t.toLowerCase().includes(q)));
    if(items.length===0) root.appendChild(h("p",{class:"sidebar-empty"}, q?"No matches.":"No saved prompts yet."));
    items.forEach(item=>{
      const tagsRow=h("div",{class:"lib-tags"}, item.tags.map(t=> h("span",{class:"lib-tag", text:t})));
      const card=h("div",{class:"lib-card"},[
        h("div",{class:"lib-card-head"},[
          h("p",{class:"lib-title", text:item.title}),
          h("button",{class:"row-delete", onClick:()=>handlers.deleteLibraryItem(item.id), html: icon("trash",12)})
        ]),
        tagsRow,
        h("div",{class:"lib-actions"},[
          h("button",{class:"chip-btn", onClick:()=> handlers.copy(item.prompt,"Copied from library"), html: icon("check",10)+" Copy"}),
          h("button",{class:"chip-btn", onClick:()=> handlers.copy(item.prompt.replace(/{{.*?}}/g,""), "Copied plain"), text:"Copy plain"}),
        ])
      ]);
      root.appendChild(card);
    });
  }
  const counterEl=document.getElementById("todayCounter");
  if(state.promptsToday>0){ counterEl.hidden=false; counterEl.textContent=`${state.promptsToday} prompt${state.promptsToday>1?"s":""} engineered today`; } else counterEl.hidden=true;
  document.getElementById("tabHistoryBtn").classList.toggle("active", state.sidebarTab==="history");
  document.getElementById("tabLibraryBtn").classList.toggle("active", state.sidebarTab==="library");
}

export function buildComposer(state, handlers, {showShuffle, showIndicator}){
  const wrap=h("div",{class:"composer"});
  if(state.refineTarget){
    wrap.appendChild(h("div",{class:"refine-chip", html: icon("settings",12)+" Refining: "+escapeHtml(state.refineTarget.label)},[ h("button",{onClick: handlers.cancelRefine, html: icon("x",12)})]));
  } else if(showIndicator){
    const label=`${state.selectedTech.length} technique${state.selectedTech.length>1?"s":""} · ${escapeHtml(currentModelLabel(state.modelChoice))}`;
    const btn=h("button",{class:"indicator-pill", onClick: handlers.openSettings, html: icon("settings",10)+" "+label});
    wrap.appendChild(btn);
  }
  if(!state.refineTarget && state.showDetails){
    const grid=h("div",{class:"details-grid"});
    ["role","audience","format","constraints"].forEach(field=>{
      const input=h("input",{class:"text-input", placeholder: field[0].toUpperCase()+field.slice(1)+" (optional)", value: state.details[field]||"", oninput:(e)=> handlers.setDetail(field,e.target.value)});
      grid.appendChild(input);
    });
    wrap.appendChild(grid);
  }
  const bar=h("div",{class:"composer-bar"});
  if(!state.refineTarget){
    bar.appendChild(h("button",{class:"icon-btn", title:"Add role, audience, format, constraints", onClick: handlers.toggleDetails, html: icon("plus",16)}));
  }
  const textarea=h("textarea",{
    id:"composerTextarea", class:"composer-input", rows:1,
    placeholder: state.refineTarget ? "How should I adjust it? e.g. make it shorter, add a persona…" : "Describe what you want a prompt for…",
    value: state.composerText,
    oninput:(e)=>{ handlers.setComposerText(e.target.value); e.target.style.height="auto"; e.target.style.height=Math.min(e.target.scrollHeight,200)+"px"; },
    onkeydown:(e)=>{ if(e.key==="Enter"&&!e.shiftKey){ e.preventDefault(); handlers.send(); } }
  });
  bar.appendChild(textarea);
  if(!state.refineTarget && showShuffle){
    bar.appendChild(h("button",{class:"icon-btn", title:"Surprise me", onClick: handlers.surpriseMe, html: icon("shuffle",15)}));
  }
  const micBtn=h("button",{class:"icon-btn"+(state.listening?" active":""), title: voiceInputSupported?"Voice input":"Voice input not available", style: voiceInputSupported?"":"opacity:.4", onClick: handlers.toggleListen, html: icon("mic",16)});
  bar.appendChild(micBtn);
  const sendBtn=h("button",{class:"send-btn", disabled: state.isGenerating||!state.composerText.trim(), onClick: handlers.send, html: state.isGenerating?'<span class="spinner"></span>': icon("send",15)});
  bar.appendChild(sendBtn);
  wrap.appendChild(bar);
  return wrap;
}
function escapeHtml(s){ const d=document.createElement("div"); d.textContent=s; return d.innerHTML; }

export function renderEmptyState(show){
  document.getElementById("emptyState").hidden=!show;
  document.getElementById("threadArea").hidden=show;
}

export function renderThread(state, handlers){
  const root=document.getElementById("threadArea"); clear(root);
  state.currentThread.forEach(turn=> root.appendChild(renderTurn(turn,state,handlers)));
  if(state.isGenerating) root.appendChild(renderGeneratingPlaceholder(state));
  if(state.error){
    const errBox = h("div",{class:"error-banner show"});
    errBox.appendChild(h("span",{html: icon("alert",13)}));
    errBox.appendChild(h("span",{style:"flex:1", text: state.error}));
    const low = state.error.toLowerCase();
    if(low.includes("api key") || low.includes("token") || low.includes("needs key") || low.includes("unauthorized") || low.includes("401")){
      errBox.appendChild(h("button",{class:"chip-btn", style:"background:var(--danger);color:#fff;border-color:var(--danger)", onClick: handlers.openSettings, text:"Open settings"}));
    } else if(low.includes("localhost") || low.includes("ollama") || low.includes("endpoint")){
      errBox.appendChild(h("button",{class:"chip-btn", onClick: handlers.openSettings, text:"Check endpoint"}));
    }
    root.appendChild(errBox);
  }
  root.appendChild(h("div",{id:"threadEnd"}));
  setTimeout(()=> document.getElementById("threadEnd")?.scrollIntoView?.({behavior:"smooth"}), 50);
}
function renderGeneratingPlaceholder(state){
  const wrap=h("div",{class:"turn"});
  wrap.appendChild(h("div",{class:"bubble user-bubble"},"…"));
  const grid=h("div",{class:"card-grid", style: gridCols(Math.min(3, state.selectedTech.length))});
  state.selectedTech.forEach(()=>{ const skel=h("div",{class:"card skeleton-card"}); [100,85,90,70].forEach(w=> skel.appendChild(h("div",{class:"skel-line", style:`width:${w}%`}))); grid.appendChild(skel); });
  wrap.appendChild(grid);
  if(state.genProgress) wrap.appendChild(h("p",{class:"muted small"}, state.genProgress));
  return wrap;
}
function gridCols(n){ return `grid-template-columns:repeat(${Math.max(1,n)},minmax(0,1fr))`; }

function renderTurn(turn, state, handlers){
  const techniques=getTechniques();
  const resultsList=techniques.filter(t=> turn.results[t.id]).map(t=> ({tech:t, entry: turn.results[t.id]}));
  const compareIds=state.compareState[turn.id]||[];
  const wrap=h("div",{class:"turn"});
  wrap.appendChild(h("div",{class:"bubble user-bubble", text: turn.task}));
  if(turn.modelLabel){
    const metaRow=h("div",{class:"turn-meta"},[ h("span",{class:"model-pill", text: turn.modelLabel}) ]);
    if(resultsList.length>1) metaRow.appendChild(h("button",{class:"text-btn", onClick:()=> handlers.copyAll(turn, resultsList), html: icon("check",10)+" Copy all"}));
    metaRow.appendChild(h("button",{class:"text-btn", onClick:()=> handlers.exportTurnMarkdown(turn), html: icon("book",10)+" Export md"}));
    wrap.appendChild(metaRow);
  }
  const grid=h("div",{class:"card-grid", style: gridCols(Math.min(3, resultsList.length))});
  resultsList.forEach(({tech,entry})=> grid.appendChild(renderCard(turn, tech, entry, state, handlers)));
  wrap.appendChild(grid);
  if(compareIds.length===2) wrap.appendChild(h("button",{class:"compare-cta", onClick:()=> handlers.openCompare(turn.id), html: icon("chevronDown",13)+" Compare selected"}));
  return wrap;
}

function renderCard(turn, tech, entry, state, handlers){
  const idx=getTechniques().findIndex(t=> t.id===tech.id);
  const accent=TECH_ACCENTS[idx % TECH_ACCENTS.length];
  const lint=lintPrompt(entry.prompt, tech.id);
  const vars=findVariables(entry.prompt);
  const key=turn.id+":"+tech.id;
  const resolved=state.showResolved[key];
  const displayText=resolved ? resolveVariables(entry.prompt, state.varValues[key]||{}) : entry.prompt;
  const tr=state.testRuns[key]||{};
  const inCompare=(state.compareState[turn.id]||[]).includes(tech.id);
  const isRefining=state.refineTarget && state.refineTarget.turnId===turn.id && state.refineTarget.techId===tech.id;
  const isSpeaking=state.speakingId===key;
  const card=h("div",{class:"card", style:`border-top-color:${accent};`+(isRefining?`border-color:${accent}`:"")});
  const head=h("div",{class:"card-head"});
  const headTop=h("div",{class:"card-head-top"},[
    h("span",{class:"card-tag", style:`color:${accent}`, text: entry.label.toUpperCase()}),
    renderScoreCluster(lint)
  ]);
  head.appendChild(headTop);
  if(entry.rationale) head.appendChild(h("p",{class:"card-rationale", text: entry.rationale}));
  const actions=h("div",{class:"card-actions"});
  actions.appendChild(actionBtn("Copy", ()=> handlers.copy(displayText,"Copied")));
  // copy as dropdown
  const copyAsWrap = h("div",{class:"copy-as-wrap"});
  const copyAsBtn = actionBtn("Copy as ▾", ()=> {
    const menu = copyAsWrap.querySelector(".copy-as-menu");
    menu.hidden = !menu.hidden;
  });
  const menu = h("div",{class:"copy-as-menu", hidden:true},[
    h("button",{class:"copy-as-item", onClick:()=>{ handlers.copyFormatted(displayText,"plain"); menu.hidden=true; }, text:"Plain"}),
    h("button",{class:"copy-as-item", onClick:()=>{ handlers.copyFormatted(displayText,"chatml"); menu.hidden=true; }, text:"ChatML"}),
    h("button",{class:"copy-as-item", onClick:()=>{ handlers.copyFormatted(displayText,"llama3"); menu.hidden=true; }, text:"Llama 3"}),
    h("button",{class:"copy-as-item", onClick:()=>{ handlers.copyFormatted(displayText,"mistral"); menu.hidden=true; }, text:"Mistral"}),
  ]);
  copyAsWrap.appendChild(copyAsBtn); copyAsWrap.appendChild(menu);
  actions.appendChild(copyAsWrap);
  actions.appendChild(actionBtn("Save", ()=> handlers.saveToLibrary(entry)));
  actions.appendChild(actionBtn("Test", ()=> handlers.toggleTestRun(turn.id, tech.id)));
  actions.appendChild(actionBtn("Code", ()=> handlers.copy(handlers.codeSnippet(entry.prompt),"Copied as Python")));
  actions.appendChild(actionBtn("Compare", ()=> handlers.toggleCompare(turn.id, tech.id), inCompare, accent));
  actions.appendChild(actionBtn("Refine", ()=> handlers.startRefine(turn.id, tech.id, entry.label), isRefining, accent));
  if(voiceOutputSupported) actions.appendChild(actionBtn(isSpeaking?"Stop":"Listen", ()=> handlers.toggleSpeak(key, entry.prompt), isSpeaking, accent));
  head.appendChild(actions);
  card.appendChild(head);
  card.appendChild(h("div",{class:"card-body", text: displayText}));
  if(vars.length>0){
    const varsWrap=h("div",{class:"card-vars"});
    const toggleLabel=`${resolved?"Hide":"Fill"} ${vars.length} variable${vars.length>1?"s":""}`;
    const toggle=h("button",{class:"text-btn", onClick:()=> handlers.toggleResolved(key), html: icon("chevronDown",11)+" "+toggleLabel});
    varsWrap.appendChild(toggle);
    if(resolved){
      const fields=h("div",{class:"var-fields"});
      vars.forEach(v=> fields.appendChild(h("input",{class:"text-input small", placeholder:v, value:(state.varValues[key]||{})[v]||"", oninput:(e)=> handlers.setVarValue(key,v,e.target.value)})));
      varsWrap.appendChild(fields);
    }
    card.appendChild(varsWrap);
  }
  if(lint.tips[0]){
    const tipRow=h("div",{class:"card-tip-wrap"});
    tipRow.appendChild(h("div",{class:"card-tip", title: lint.tips.join(" | ")}, lint.tips[0].length>70 ? lint.tips[0].slice(0,70)+"…" : lint.tips[0]));
    if(lint.fixes && lint.fixes.length) lint.fixes.forEach(f=>{
      tipRow.appendChild(h("button",{class:"tip-fix-btn", onClick:()=> handlers.copy(entry.prompt + f.insert, "Copied with fix"), text: f.label}));
    });
    card.appendChild(tipRow);
  }
  if(tr.open){
    const trWrap=h("div",{class:"test-run-panel"});
    trWrap.appendChild(h("input",{class:"text-input", placeholder:"Sample input to test with…", value: tr.input||"", oninput:(e)=> handlers.setTestRunInput(turn.id, tech.id, e.target.value)}));
    const runBtn=h("button",{class:"run-btn", disabled: tr.running, onClick:()=> handlers.runTest(turn.id, tech.id, entry.prompt)}, tr.running?"Running…":"Run test");
    trWrap.appendChild(runBtn);
    if(tr.error) trWrap.appendChild(h("p",{class:"error-text", text: tr.error}));
    if(tr.output) trWrap.appendChild(h("div",{class:"test-output", text: tr.output}));
    card.appendChild(trWrap);
  }
  return card;
}
function renderScoreCluster(lint){
  const wrap=h("div",{class:"score-cluster"});
  const dots=h("div",{class:"checklist-dots"});
  [["persona","Persona"],["format","Format"],["constraints","Constraints"],["length","Length"]].forEach(([key,label])=>{
    dots.appendChild(h("span",{class:"dot"+(lint.checks[key]?" on":""), title:(lint.checks[key]?"Has ":"Missing ")+label.toLowerCase()}));
  });
  wrap.appendChild(dots);
  const color=lint.score>=75?"var(--success)":lint.score>=50?"#f59e0b":"var(--danger)";
  wrap.appendChild(h("span",{class:"score-badge", style:`color:${color};border-color:${color}55;background:${color}16`, text:`${lint.score}/100`}));
  return wrap;
}
function actionBtn(label, onClick, active, accent){
  return h("button",{class:"chip-btn"+(active?" active":""), style: active&&accent?`border-color:${accent};color:${accent}`:"", onClick, text:label});
}

/* ---------------- settings drawer ---------------- */
export function renderSettings(state, handlers){
  const root=document.getElementById("settingsBody"); clear(root);
  const models=getModels(); if(!models) return;
  // Model section
  const modelSection=h("div",{class:"settings-section"});
  const modelHead=h("div",{class:"settings-head-row"},[
    h("h3",{class:"settings-label", text:"MODEL"}),
    h("span",{class:"convention-pill", text: `${CONVENTION_META[handlers.getConvention()]?.mark||"●"} ${CONVENTION_META[handlers.getConvention()]?.label||handlers.getConvention()} formatting`}),
  ]);
  modelSection.appendChild(modelHead);
  // Provider selector
  const providers=getProviders();
  const providerGrid=h("div",{class:"provider-grid"});
  providers.forEach(p=>{
    const selected= state.modelChoice.provider===p.id;
    const btn=h("button",{class:"provider-card"+(selected?" selected":""), style: selected?`border-color:${p.accent};`:"", onClick:()=> handlers.setProvider(p.id)},[
      h("div",{class:"provider-card-head"},[
        h("span",{class:"provider-dot", style:`background:${p.accent}`} ),
        h("span",{class:"provider-name", text:p.shortLabel || p.label}),
        selected ? h("span",{class:"provider-check", html: icon("check",12)}) : null
      ]),
      h("p",{class:"provider-blurb", text:p.blurb})
    ]);
    if(p.needsKey && !state.providerKeys[p.id] && selected) btn.appendChild(h("span",{class:"provider-warn", text:"Add key below"}));
    providerGrid.appendChild(btn);
  });
  modelSection.appendChild(providerGrid);
  // Model dropdown for selected provider
  const selProvider=getProviderById(state.modelChoice.provider);
  const providerModels=getProviderModels(state.modelChoice.provider);
  // searchable model list
  const modelListWrap=h("div",{class:"model-list-wrap"});
  modelListWrap.appendChild(h("p",{class:"muted small", text:`${providerModels.length} model${providerModels.length!==1?"s":""} for ${selProvider?selProvider.label:state.modelChoice.provider}`}));
  const modelSelect=h("select",{class:"select-input", onchange:(e)=> handlers.setModel(e.target.value)});
  providerModels.forEach(m=>{
    const opt=h("option",{value:m.id, selected: m.id===state.modelChoice.model ? "" : undefined}, `${m.label}${m.contextWindow?` · ${(m.contextWindow/1000).toFixed(0)}k`:""}`);
    modelSelect.appendChild(opt);
  });
  modelListWrap.appendChild(modelSelect);
  modelSection.appendChild(modelListWrap);
  // API key input if needed
  if(selProvider && selProvider.needsKey){
    const keyInput=h("input",{class:"text-input", type:"password", placeholder: selProvider.keyPlaceholder||"Paste API key", value: state.modelChoice.apiKey, oninput:(e)=> handlers.setApiKey(e.target.value)});
    modelSection.appendChild(keyInput);
    const keyHelpRow=h("div",{class:"key-help-row"});
    if(selProvider.helpUrl) keyHelpRow.appendChild(h("a",{class:"key-help-link", href: selProvider.helpUrl, target:"_blank"}, "Get key →"));
    keyHelpRow.appendChild(h("label",{class:"toggle-row small"},[ "Remember key (stored locally)", h("input",{type:"checkbox", checked: state.settings.persistKeys? "":"", onchange:(e)=> handlers.setPersistKeys(e.target.checked)}) ]));
    modelSection.appendChild(keyHelpRow);
    modelSection.appendChild(h("p",{class:"muted small"}, "Key goes directly to the provider's API — never to a Kimpto server (there is none)."));
  }
  if(selProvider && selProvider.needsEndpoint){
    const epInput=h("input",{class:"text-input", type:"text", placeholder: selProvider.endpointPlaceholder||"http://localhost:11434/v1/chat/completions", value: state.modelChoice.endpoint||"", oninput:(e)=> handlers.setEndpoint(e.target.value)});
    modelSection.appendChild(labeledField("Endpoint URL", epInput));
    modelSection.appendChild(h("p",{class:"muted small"}, "Ollama: run `OLLAMA_ORIGINS=* ollama serve`. LM Studio: enable CORS. On GH Pages, localhost only works when you serve locally (`python3 -m http.server`)."));
  }
  if(selProvider && selProvider.id==="puter"){
    modelSection.appendChild(h("p",{class:"muted small"}, "Puter = no key, rate-limited demo. For real open models use OpenRouter, Hugging Face, or Local."));
  }
  root.appendChild(modelSection);
  root.appendChild(h("hr",{class:"settings-divider"}));
  // Techniques
  const techSection=h("div",{class:"settings-section"});
  techSection.appendChild(h("div",{class:"settings-head-row"},[
    h("h3",{class:"settings-label", text:`TECHNIQUES (${state.selectedTech.length} selected)`}),
    h("button",{class:"text-btn", onClick:()=> { const el=document.getElementById("techEditorForm"); if(el) el.hidden=!el.hidden; }, text:"+ Custom"})
  ]));
  const chipRow=h("div",{class:"chip-row"});
  getTechniques().forEach((t, idx)=>{
    const active=state.selectedTech.includes(t.id);
    const accent=TECH_ACCENTS[idx % TECH_ACCENTS.length];
    const isCustom = getUserTechniques().find(x=>x.id===t.id);
    const chip=h("button",{
      class:"tech-chip"+(active?" active":"")+(isCustom?" custom":""),
      style: active?`border-color:${accent};color:${accent};background:${accent}1c`:"",
      title: `${t.short} (${t.principle})` + (isCustom?" — custom":""),
      onClick:()=> handlers.toggleTechnique(t.id),
      text: t.label + (isCustom?" ✎":"")
    });
    if(isCustom){
      const del = h("span",{class:"tech-del", html: icon("x",10), onClick:(e)=>{ e.stopPropagation(); handlers.deleteUserTechnique(t.id); }});
      chip.appendChild(del);
    }
    chipRow.appendChild(chip);
  });
  techSection.appendChild(chipRow);
  // technique editor form (hidden)
  const editorForm=h("div",{id:"techEditorForm", class:"tech-editor", hidden:true},[
    h("p",{class:"muted small", text:"Create a custom technique (stored locally)."}),
    h("input",{id:"customTechLabel", class:"text-input small", placeholder:"Label e.g. JSON-Schema First"}),
    h("input",{id:"customTechPrinciple", class:"text-input small", placeholder:"Principle e.g. Schema pinning"}),
    h("input",{id:"customTechShort", class:"text-input small", placeholder:"Short description"}),
    h("textarea",{id:"customTechTemplate", class:"text-input small", rows:3, placeholder:'Instruction template — must include {words} e.g. Key "myid" — do X in {words} words. Use {{variable}} if needed.'}),
    h("button",{class:"run-btn", onClick:()=>{
      const label=document.getElementById("customTechLabel").value.trim();
      const principle=document.getElementById("customTechPrinciple").value.trim();
      const short=document.getElementById("customTechShort").value.trim();
      const tmpl=document.getElementById("customTechTemplate").value.trim();
      if(!label||!tmpl){ showToast("Label and template required"); return; }
      handlers.addUserTechnique({label, principle: principle||"Custom", short, instructionTemplate: tmpl});
      document.getElementById("customTechLabel").value=""; document.getElementById("customTechTemplate").value="";
      document.getElementById("techEditorForm").hidden=true;
    }, text:"Add technique"})
  ]);
  techSection.appendChild(editorForm);
  root.appendChild(techSection);
  root.appendChild(h("hr",{class:"settings-divider"}));
  // Generation
  const genSection=h("div",{class:"settings-section"});
  genSection.appendChild(h("h3",{class:"settings-label", text:"GENERATION"}));
  genSection.appendChild(labeledField("Length", h("div",{class:"segmented"}, ["short","standard","long"].map(l=> h("button",{class: state.settings.length===l?"active":"", onClick:()=> handlers.setSetting("length",l), text:l})))));
  genSection.appendChild(labeledField("Content type", selectFor(["General","Marketing copy","Code / technical","Data analysis","Customer support","Creative writing"], state.settings.contentType, v=> handlers.setSetting("contentType",v))));
  genSection.appendChild(labeledField("Output language", selectFor(["English","Spanish","French","Swahili","German","Portuguese","Arabic","Chinese","Japanese"], state.settings.language, v=> handlers.setSetting("language",v))));
  genSection.appendChild(labeledField("Tone", selectFor(["Neutral","Friendly","Formal","Playful","Authoritative","Concise"], state.settings.tone, v=> handlers.setSetting("tone",v))));
  genSection.appendChild(labeledField("Negative constraints", h("input",{class:"text-input", value: state.settings.negativeConstraints, placeholder:"e.g. jargon, passive voice", oninput:(e)=> handlers.setSetting("negativeConstraints", e.target.value)})));
  genSection.appendChild(toggleField("Markdown formatting", state.settings.markdown, v=> handlers.setSetting("markdown",v)));
  genSection.appendChild(toggleField("Read first result aloud automatically", state.settings.autoSpeak, v=> handlers.setSetting("autoSpeak",v)));
  if(!voiceOutputSupported) genSection.appendChild(h("p",{class:"muted small"}, "Voice output isn't available in this browser."));
  root.appendChild(genSection);
  root.appendChild(h("hr",{class:"settings-divider"}));
  // Data / portability
  const dataSection=h("div",{class:"settings-section"});
  dataSection.appendChild(h("h3",{class:"settings-label", text:"DATA"}));
  const dataRow=h("div",{class:"data-actions"});
  dataRow.appendChild(h("button",{class:"chip-btn", onClick: handlers.exportState, html: icon("server",12)+" Export JSON"}));
  const importLabel=h("label",{class:"chip-btn"},[ icon("plus",10)+" Import JSON", h("input",{type:"file", accept:".json", style:"display:none", onchange:(e)=>{ if(e.target.files[0]) handlers.importStateFile(e.target.files[0]); }})]);
  dataRow.appendChild(importLabel);
  dataSection.appendChild(dataRow);
  dataSection.appendChild(h("p",{class:"muted small"}, `History: ${state.sessions.length} · Library: ${state.library.length}. Stored locally only (localStorage). Export to backup.`));
  root.appendChild(dataSection);
  // Footer hint
  root.appendChild(h("p",{class:"muted small", style:"text-align:center; padding:8px"}, "Tip: Press ⌘K / Ctrl+K to open settings. Works offline (shell cached)."));
}

function selectFor(options, value, onChange){
  const select=h("select",{class:"select-input", onchange:(e)=> onChange(e.target.value)});
  options.forEach(opt=> select.appendChild(h("option",{value:opt, selected: opt===value ? "" : undefined}, opt)));
  return select;
}
function labeledField(label, control){ return h("div",{class:"field"},[ h("label",{class:"field-label", text:label}), control ]); }
function toggleField(label, checked, onChange){
  return h("label",{class:"toggle-row"},[ label, h("input",{type:"checkbox", checked: checked? "":"", onchange:(e)=> onChange(e.target.checked)}) ]);
}

/* ---------------- compare modal ---------------- */
export function renderCompareModal(turn, entry1, entry2){
  const backdrop=h("div",{class:"modal-backdrop", onClick:(e)=>{ if(e.target===backdrop) closeCompareModal(); }});
  const diffHtml=diffWords(entry1.prompt, entry2.prompt).map(d=>{
    if(d.type==="same") return escapeHtml(d.text);
    if(d.type==="added") return `<span class="diff-added">${escapeHtml(d.text)}</span>`;
    return `<span class="diff-removed">${escapeHtml(d.text)}</span>`;
  }).join("");
  const modal=h("div",{class:"modal"},[
    h("div",{class:"modal-head"},[ h("h2",{text:`${entry1.label} vs ${entry2.label}`}), h("button",{onClick: closeCompareModal, html: icon("x",16)})]),
    h("p",{class:"muted small"}, "Word-level diff — additions highlighted, removals struck through."),
    h("div",{class:"diff-box", html: diffHtml}),
    h("div",{class:"modal-actions"},[
      h("button",{class:"chip-btn", onClick:()=> {navigator.clipboard.writeText(entry1.prompt); showToast("Copied "+entry1.label);}, text:"Copy "+entry1.label}),
      h("button",{class:"chip-btn", onClick:()=> {navigator.clipboard.writeText(entry2.prompt); showToast("Copied "+entry2.label);}, text:"Copy "+entry2.label}),
    ])
  ]);
  backdrop.appendChild(modal); document.body.appendChild(backdrop);
}
function closeCompareModal(){ document.querySelectorAll(".modal-backdrop").forEach(el=> el.remove()); }
