// dom.js — tiny hyperscript DOM builder
export function h(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === "class") node.className = v;
    else if (k === "html") node.innerHTML = v;
    else if (k === "text") node.textContent = v;
    else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === "value") {
      node.value = v;
      // also set attribute for initial rendering / serialization
      node.setAttribute("value", v);
      if(tag==="textarea") node.textContent = v;
    }
    else if (k === "checked") {
      node.checked = !!v;
      if(v) node.setAttribute("checked", "");
    }
    else if (k === "selected") {
      node.selected = !!v;
      if(v) node.setAttribute("selected", "");
    }
    else if (k === "disabled") {
      node.disabled = !!v;
      if(v) node.setAttribute("disabled", "");
      else node.removeAttribute("disabled");
    }
    else if (k === "placeholder" || k === "rows" || k === "type" || k === "id" || k === "style" || k === "title" || k === "href" || k === "target" || k === "accept") {
      node.setAttribute(k, v === true ? "" : v);
    }
    else node.setAttribute(k, v === true ? "" : v);
  }
  (Array.isArray(children) ? children : [children]).forEach((c) => {
    if (c === null || c === undefined || c === false) return;
    node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
  });
  return node;
}

export function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}
