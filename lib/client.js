window.__ModuleLoader__.load({id:"dsh-plugin-category-view",factory:(require)=>{const module={exports:{}};var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.ts
var index_exports = {};
__export(index_exports, {
  NS: () => NS,
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);

// src/client/GroupedInventoryTab.tsx
var import_react = require("react");

// src/client/plugin-groups.ts
var CATEGORY_ORDER = ["grill", "sws", "compression", "subscriptions", "memory", "workflows", "tools", "interface", "official", "other"];
var items = [
  ["grill", "@slyr/dsh-grill-me", "Grill me", "registry", "0.2.1", "upstream"],
  ["grill", "dsh-doublecheck", "\u4EA4\u4ED8\u8D28\u68C0", "registry", "0.9.48", "upstream"],
  ["grill", "dsh-grill-gluon", "Grill Gluon", "file", "dsh-grill-gluon-0.1.1.tgz", "glue"],
  ["sws", "dsh-swarm-hub", "SWS \u603B\u63A7", "link", "/dsh-swarm-hub", "local"],
  ["sws", "dsh-submodel", "\u6D3E\u6D3B\u6A21\u578B\u8BBE\u7F6E", "file", "dsh-submodel-1.3.1.tgz", "patched"],
  ["sws", "dsh-plugin-subscriptions", "\u8BA2\u9605\u8D26\u6237\u4E0E\u989D\u5EA6", "file", "dsh-plugin-subscriptions-0.11.1.tgz", "patched"],
  ["compression", "billion-context", "billion-context", "file", "billion-context-0.1.219-coexist.1.tgz", "patched"],
  ["compression", "@magic6/dsh-compaction-policy-engine", "\u538B\u7F29\u7B56\u7565\u5F15\u64CE", "file", "magic6-dsh-compaction-policy-engine-0.5.24-coexist.1.tgz", "patched"],
  ["compression", "dsh-plugin-save-token", "Save Token", "", "", "unknown"],
  ["compression", "dsh-longsession", "Longsession", "git", "e422132996f805f138ba384bc7fd04f9dea17289", "upstream"],
  ["compression", "@chsw/dsh-lazy-tools", "Lazy Tools\uFF08\u8F85\u52A9\uFF09", "registry", "2.4.0", "upstream"]
];
var hidden = new Set(["base", "web-app", "desktop-host", "headless", "sdk-app", "sdk-preset", "acp-app", "sdk-minimal", "cua-mcp", "experimental-tool-worktree", "client-ui-exec-host"].map((n) => `@deepseek-ai/dsh-${n}`));
var more = new Set(["experimental-inspector-profile", "timeline", "experimental-terminal-bundle", "experimental-cot-translation-bundle", "experimental-session-search", "experimental-session-titles-bundle", "experimental-badge-skill-bundle", "experimental-ralph-bundle", "office-frame-forwarding-bundle", "session-auto-resume", "subagent-codex", "subagent-claude-code"].map((n) => `@deepseek-ai/dsh-${n}`));
var customTitles = {
  "dsh-codex-subscription": "Codex \u8BA2\u9605",
  "dsh-agy-link": "Antigravity \u8BA2\u9605\u6865\u63A5",
  "dsh-purge-community": "\u7834\u7532\uFF08Purge\uFF09"
};
var auxiliaryGroup = {
  "dsh-codex-subscription": "subscriptions",
  "dsh-agy-link": "subscriptions",
  "dsh-mnemon": "memory",
  "@michengai/dsh-skills-manager": "memory",
  "dsh-skill-picker": "memory",
  "@xiaoso/dsh-workflow-lite": "workflows",
  "dsh-orchestrator-mode": "workflows",
  "dsh-video-gen-plugin": "workflows",
  "dsh-free-search": "tools",
  "dsh-mcp-connector": "tools",
  "dsh-remote": "tools",
  "dshmarket": "tools",
  "dsh-better-sidebar": "interface"
};
function categorizedEntries(bundles, plugins = [], language = "zh") {
  const live = new Map(plugins.map((p) => [p.entryId, p]));
  const rules = new Map(items.map((rule) => [rule[1], rule]));
  const byName = new Map(bundles.filter((b) => b && typeof b.name === "string").map((b) => [b.name, b]));
  return [...byName.values()].flatMap((b) => {
    if (hidden.has(b.name) || !(b.installed || b.official || b.error !== void 0)) return [];
    const rows = (b.rows ?? []).flatMap((row) => row.entryId && live.has(row.entryId) ? [live.get(row.entryId)] : []);
    if (b.listedByDefault === false && !b.enabled && !b.installed && !rows.some((row) => row.enabled)) return [];
    if (b.official && more.has(b.name) && !b.enabled) return [];
    const rule = rules.get(b.name);
    const [group, , fallback, kind, marker, origin] = rule ?? [auxiliaryGroup[b.name] ?? (b.official ? "official" : "other"), b.name, b.name, "", "", "unknown"];
    const source = (b.source ?? "").replaceAll("\\", "/");
    const matched = kind === "registry" ? source === `${b.name}@${marker}` && b.version === marker : kind === "file" ? source.startsWith("file:") && source.endsWith(`/${marker}`) : kind === "link" ? source.startsWith("link:") && source.endsWith(marker) : kind === "git" ? /^(?:github:|https:\/\/github\.com\/)asots\/dsh-longsession(?:\.git)?#/i.test(source) && source.endsWith(`#${marker}`) : false;
    const installKind = source.startsWith("file:") ? "file" : source.startsWith("link:") ? "link" : /^(github:|git|https?:)/.test(source) ? "git" : source.startsWith(`${b.name}@`) ? "registry" : b.official && !b.installed ? "builtin" : "unknown";
    const title = b.meta?.title;
    const nativeTitle = typeof title === "string" ? title : title?.[language] ?? title?.[language.split("-")[0]] ?? title?.en;
    return [{ entryId: b.name, moduleName: b.name, title: customTitles[b.name] ?? (nativeTitle || fallback), group, version: b.version, enabled: b.enabled === true, origin: matched ? origin : "unknown", installKind, problem: b.error !== void 0 || rows.some((row) => row.fiberPhase === "failed") }];
  }).sort((a, b) => CATEGORY_ORDER.indexOf(a.group) - CATEGORY_ORDER.indexOf(b.group) || ruleRank(a.moduleName) - ruleRank(b.moduleName) || a.title.localeCompare(b.title, language));
}
function ruleRank(name) {
  const rank = items.findIndex((item) => item[1] === name);
  return rank < 0 ? Infinity : rank;
}

// src/client/layout.ts
var LAYOUT_STORAGE_KEY = "dsh-plugin-category-view:layout.v1";
function emptyLayout() {
  return { manual: false, groups: {} };
}
function browserStorage() {
  try {
    const candidate = globalThis.localStorage;
    return candidate ?? null;
  } catch {
    return null;
  }
}
function sanitizeGroups(raw) {
  const groups = {};
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) return groups;
  const seen = /* @__PURE__ */ new Set();
  const record = raw;
  for (const key of CATEGORY_ORDER) {
    const value = record[key];
    if (!Array.isArray(value)) continue;
    const list = [];
    for (const item of value) {
      if (typeof item !== "string" || item.length === 0 || seen.has(item)) continue;
      seen.add(item);
      list.push(item);
    }
    if (list.length > 0) groups[key] = list;
  }
  return groups;
}
function readLayout(storage) {
  if (!storage) return emptyLayout();
  let raw;
  try {
    raw = storage.getItem(LAYOUT_STORAGE_KEY);
  } catch {
    return emptyLayout();
  }
  if (typeof raw !== "string" || raw.length === 0) return emptyLayout();
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return emptyLayout();
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) return emptyLayout();
  const record = parsed;
  return { manual: record.manual === true, groups: sanitizeGroups(record.groups) };
}
function writeLayout(storage, layout) {
  if (!storage) return;
  try {
    storage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify({ version: 1, manual: layout.manual === true, groups: sanitizeGroups(layout.groups) }));
  } catch {
  }
}
function clearLayout(storage) {
  if (!storage) return;
  try {
    storage.removeItem(LAYOUT_STORAGE_KEY);
  } catch {
  }
}
function overrideMap(groups) {
  const map = /* @__PURE__ */ new Map();
  for (const key of CATEGORY_ORDER) {
    for (const id of groups[key] ?? []) {
      if (typeof id === "string" && !map.has(id)) map.set(id, key);
    }
  }
  return map;
}
function rankOf(order) {
  const rank = /* @__PURE__ */ new Map();
  order.forEach((id, index) => {
    if (typeof id === "string" && !rank.has(id)) rank.set(id, index);
  });
  return rank;
}
function arrangeEntries(entries, layout, options = {}) {
  const manual = options.manual ?? layout.manual;
  const overrides = overrideMap(layout.groups);
  const buckets = /* @__PURE__ */ new Map();
  entries.forEach((entry, index) => {
    const key = overrides.get(entry.entryId) ?? entry.group;
    const bucket = buckets.get(key);
    if (bucket) bucket.push({ entry, index });
    else buckets.set(key, [{ entry, index }]);
  });
  return CATEGORY_ORDER.flatMap((key) => {
    const bucket = buckets.get(key) ?? [];
    if (!manual && bucket.length === 0) return [];
    const rank = rankOf(layout.groups[key] ?? []);
    const sorted = [...bucket].sort((a, b) => {
      const ra = rank.get(a.entry.entryId);
      const rb = rank.get(b.entry.entryId);
      if (ra !== void 0 && rb !== void 0) return ra - rb;
      if (ra !== void 0) return -1;
      if (rb !== void 0) return 1;
      return a.index - b.index;
    });
    return [{ key, entries: sorted.map((item) => item.entry) }];
  });
}
function moveEntry(entries, layout, entryId, target) {
  const moving = entries.find((entry) => entry.entryId === entryId);
  if (!moving) return layout;
  if (!CATEGORY_ORDER.includes(target.group)) return layout;
  const overrides = overrideMap(layout.groups);
  const from = overrides.get(entryId) ?? moving.group;
  const arranged = arrangeEntries(entries, layout, { manual: true });
  const orders = new Map(arranged.map((group) => [group.key, group.entries.map((entry) => entry.entryId)]));
  const source = orders.get(from);
  const destination = orders.get(target.group);
  if (!source || !destination) return layout;
  const drop = (list) => {
    const index = list.indexOf(entryId);
    if (index >= 0) list.splice(index, 1);
  };
  drop(source);
  if (destination !== source) drop(destination);
  const beforeId = typeof target.beforeId === "string" ? target.beforeId : null;
  const at = beforeId === null ? -1 : destination.indexOf(beforeId);
  if (at < 0) destination.push(entryId);
  else destination.splice(at, 0, entryId);
  const groups = { ...layout.groups };
  for (const key of CATEGORY_ORDER) {
    if (key === from || key === target.group) continue;
    const stored = groups[key];
    if (stored?.includes(entryId)) groups[key] = stored.filter((id) => id !== entryId);
  }
  groups[from] = source;
  groups[target.group] = destination;
  return { ...layout, groups };
}
function matchesQuery(entry, normalizedQuery) {
  if (normalizedQuery.length === 0) return true;
  return [entry.title, entry.moduleName].some((value) => value.toLocaleLowerCase().includes(normalizedQuery));
}
function filterEntries(entries, query, origins) {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  return entries.filter((entry) => (origins.size === 0 || origins.has(entry.origin)) && matchesQuery(entry, normalizedQuery));
}

// src/client/GroupedInventoryTab.module.css
var GroupedInventoryTab_default = {
  section: "GroupedInventoryTab_section",
  catalogHeading: "GroupedInventoryTab_catalogHeading",
  status: "GroupedInventoryTab_status",
  failure: "GroupedInventoryTab_failure",
  catalog: "GroupedInventoryTab_catalog",
  search: "GroupedInventoryTab_search",
  cards: "GroupedInventoryTab_cards",
  card: "GroupedInventoryTab_card",
  cardContent: "GroupedInventoryTab_cardContent",
  cardTitle: "GroupedInventoryTab_cardTitle",
  cardTrailing: "GroupedInventoryTab_cardTrailing",
  statusDot: "GroupedInventoryTab_statusDot",
  configTag: "GroupedInventoryTab_configTag",
  chevron: "GroupedInventoryTab_chevron",
  cardDetails: "GroupedInventoryTab_cardDetails",
  entryValue: "GroupedInventoryTab_entryValue",
  details: "GroupedInventoryTab_details",
  visuallyHidden: "GroupedInventoryTab_visuallyHidden",
  groupControls: "GroupedInventoryTab_groupControls",
  groups: "GroupedInventoryTab_groups",
  group: "GroupedInventoryTab_group",
  groupToggle: "GroupedInventoryTab_groupToggle",
  groupChevron: "GroupedInventoryTab_groupChevron",
  groupName: "GroupedInventoryTab_groupName",
  groupCount: "GroupedInventoryTab_groupCount",
  originTag: "GroupedInventoryTab_originTag",
  emptyDrop: "GroupedInventoryTab_emptyDrop",
  manualHint: "GroupedInventoryTab_manualHint",
  originFilters: "GroupedInventoryTab_originFilters",
  filterChip: "GroupedInventoryTab_filterChip"
};

// src/client/GroupedInventoryTab.tsx
var import_jsx_runtime = require("react/jsx-runtime");
var groupKeys = { grill: "groupGrill", sws: "groupSws", compression: "groupCompression", subscriptions: "groupSubscriptions", memory: "groupMemory", workflows: "groupWorkflows", tools: "groupConnectors", interface: "groupInterface", official: "groupOfficial", other: "groupUncategorized" };
var originKeys = { upstream: "originUpstream", patched: "originPatched", glue: "originGlue", local: "originLocal", unknown: "originUnknown" };
var installKeys = { file: "installFile", link: "installLink", git: "installGit", registry: "installRegistry", builtin: "installBuiltin" };
var originFilters = ["glue", "patched"];
function officialItemIdOf(entry) {
  const id = entry.officialItemId;
  return typeof id === "string" && id.length > 0 ? id : void 0;
}
function GroupedInventoryTab({ list, subscribe, openOfficial, t, openPackage }) {
  const [request, setRequest] = (0, import_react.useState)(0);
  const [query, setQuery] = (0, import_react.useState)("");
  const [sort, setSort] = (0, import_react.useState)("curated");
  const [collapsedGroups, setCollapsedGroups] = (0, import_react.useState)(() => /* @__PURE__ */ new Set());
  const [origins, setOrigins] = (0, import_react.useState)(() => /* @__PURE__ */ new Set());
  const [layout, setLayout] = (0, import_react.useState)(() => readLayout(browserStorage()));
  const [dragging, setDragging] = (0, import_react.useState)(null);
  const [over, setOver] = (0, import_react.useState)(null);
  const [state, setState] = (0, import_react.useState)({ status: "loading" });
  const [latest] = (0, import_react.useState)(() => ({ token: 0 }));
  (0, import_react.useEffect)(() => {
    const token = ++latest.token;
    void Promise.resolve().then(() => list()).then(
      (snapshot2) => {
        if (latest.token === token) setState({ status: "ready", snapshot: snapshot2 });
      },
      () => {
        if (latest.token === token) setState({ status: "error" });
      }
    );
    return () => {
      if (latest.token === token) latest.token += 1;
    };
  }, [latest, list, request]);
  (0, import_react.useEffect)(() => {
    if (!subscribe) return;
    const refresh = () => {
      const token = ++latest.token;
      let request2;
      try {
        request2 = Promise.resolve(list());
      } catch {
        return;
      }
      void request2.then(
        (snapshot2) => {
          if (latest.token === token) setState({ status: "ready", snapshot: snapshot2 });
        },
        () => {
        }
      );
    };
    const off = subscribe(refresh);
    return () => {
      latest.token += 1;
      if (typeof off === "function") off();
    };
  }, [latest, list, subscribe]);
  const manual = layout.manual;
  const snapshot = state.status === "ready" ? state.snapshot : null;
  const fullGroups = (0, import_react.useMemo)(() => arrangeEntries(snapshot ?? [], layout, { manual }), [layout, manual, snapshot]);
  const fullOrders = (0, import_react.useMemo)(() => new Map(fullGroups.map((group) => [group.key, group.entries])), [fullGroups]);
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const filteredEntries = (0, import_react.useMemo)(
    () => snapshot === null ? [] : filterEntries(snapshot, normalizedQuery, origins),
    [normalizedQuery, origins, snapshot]
  );
  const groups = (0, import_react.useMemo)(
    () => arrangeEntries(filteredEntries, layout, { manual }).map((group) => ({
      ...group,
      entries: sort === "curated" ? group.entries : [...group.entries].sort((a, b) => (sort === "origin" ? a.origin.localeCompare(b.origin) : 0) || a.title.localeCompare(b.title))
    })),
    [filteredEntries, layout, manual, sort]
  );
  const exportJSON = () => {
    if (state.status !== "ready") return;
    const url = URL.createObjectURL(new Blob([JSON.stringify({ plugins: state.snapshot }, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "dsh-plugin-categories.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1e3);
  };
  const retry = () => {
    setState({ status: "loading" });
    setRequest((value) => value + 1);
  };
  const toggleGroup = (key) => {
    setCollapsedGroups((previous) => {
      const next = new Set(previous);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };
  const expandAll = () => {
    setCollapsedGroups(/* @__PURE__ */ new Set());
  };
  const collapseAll = () => {
    setCollapsedGroups(new Set(groups.map((group) => group.key)));
  };
  const toggleOrigin = (origin) => {
    setOrigins((previous) => {
      const next = new Set(previous);
      if (next.has(origin)) next.delete(origin);
      else next.add(origin);
      return next;
    });
  };
  const toggleManual = () => {
    setDragging(null);
    setOver(null);
    setLayout((previous) => {
      const next = { ...previous, manual: !previous.manual };
      writeLayout(browserStorage(), next);
      return next;
    });
  };
  const resetLayout = () => {
    setDragging(null);
    setOver(null);
    clearLayout(browserStorage());
    setLayout({ manual: false, groups: {} });
  };
  const dragIdFrom = (event) => {
    if (dragging) return dragging;
    try {
      return event.dataTransfer?.getData("text/plain") ?? "";
    } catch {
      return "";
    }
  };
  const startDrag = (event, entryId) => {
    try {
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", entryId);
    } catch {
    }
    setDragging(entryId);
  };
  const endDrag = () => {
    setDragging(null);
    setOver(null);
  };
  const placeOf = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return event.clientY < rect.top + rect.height / 2 ? "before" : "after";
  };
  const overGroup = (event, group) => {
    event.preventDefault();
    setOver((previous) => previous && previous.group === group && previous.entryId === void 0 ? previous : { group });
  };
  const overCard = (event, group, entryId) => {
    event.preventDefault();
    event.stopPropagation();
    const place = placeOf(event);
    setOver((previous) => previous && previous.group === group && previous.entryId === entryId && previous.place === place ? previous : { group, entryId, place });
  };
  const commitMove = (entryId, group, beforeId) => {
    if (snapshot === null) return;
    setLayout((previous) => {
      const next = moveEntry(snapshot, previous, entryId, { group, beforeId });
      if (next !== previous) writeLayout(browserStorage(), next);
      return next;
    });
    setDragging(null);
    setOver(null);
  };
  const dropOnGroup = (event, group) => {
    event.preventDefault();
    const entryId = dragIdFrom(event);
    if (entryId) commitMove(entryId, group, null);
  };
  const dropOnCard = (event, group, target) => {
    event.preventDefault();
    event.stopPropagation();
    const entryId = dragIdFrom(event);
    if (!entryId) return;
    if (entryId === target.entryId) {
      endDrag();
      return;
    }
    const members = fullOrders.get(group) ?? [];
    const index = members.findIndex((item) => item.entryId === target.entryId);
    const beforeId = placeOf(event) === "before" ? target.entryId : index >= 0 ? members[index + 1]?.entryId ?? null : null;
    commitMove(entryId, group, beforeId);
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: GroupedInventoryTab_default.section, "aria-busy": state.status === "loading", children: [
    state.status === "loading" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: GroupedInventoryTab_default.status, children: t("loading") }) : null,
    state.status === "error" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: GroupedInventoryTab_default.failure, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { role: "alert", children: t("error") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: retry, children: t("retry") })
    ] }) : null,
    state.status === "ready" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: GroupedInventoryTab_default.catalog, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: GroupedInventoryTab_default.search, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: GroupedInventoryTab_default.visuallyHidden, children: t("search") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "input",
          {
            type: "search",
            value: query,
            placeholder: t("search"),
            "aria-label": t("search"),
            onChange: (event) => {
              setQuery(event.currentTarget.value);
            }
          }
        )
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: GroupedInventoryTab_default.catalogHeading, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: t("catalog") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { "data-plugin-count": filteredEntries.length, children: [
          filteredEntries.length,
          " / ",
          state.snapshot.length
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: GroupedInventoryTab_default.groupControls, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
            t("sortLabel"),
            " ",
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", { value: sort, onChange: (e) => setSort(e.currentTarget.value), children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "curated", children: t("sortCurated") }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "name", children: t("sortName") }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "origin", children: t("sortOrigin") })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: retry, children: t("refreshList") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: exportJSON, children: t("exportList") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: GroupedInventoryTab_default.groupControls, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: GroupedInventoryTab_default.originFilters, role: "group", "aria-label": t("originFilter"), children: originFilters.map((origin) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "button",
            {
              type: "button",
              className: GroupedInventoryTab_default.filterChip,
              "data-origin-filter": origin,
              "aria-pressed": origins.has(origin),
              onClick: () => {
                toggleOrigin(origin);
              },
              children: t(originKeys[origin])
            },
            origin
          )) }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", "data-manual-toggle": "true", "aria-pressed": manual, onClick: toggleManual, children: t(manual ? "manualFinish" : "manualStart") }),
          manual ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", "data-reset-layout": "true", onClick: resetLayout, children: t("resetLayout") }) : null
        ] }),
        groups.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: GroupedInventoryTab_default.groupControls, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: expandAll, children: t("expandAll") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: collapseAll, children: t("collapseAll") })
        ] }) : null
      ] }),
      manual ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: GroupedInventoryTab_default.manualHint, children: t("manualHint") }) : null,
      state.snapshot.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: GroupedInventoryTab_default.status, children: t("empty") }) : null,
      state.snapshot.length > 0 && filteredEntries.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: GroupedInventoryTab_default.status, children: t("emptySearch") }) : null,
      groups.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: GroupedInventoryTab_default.groups, children: groups.map((group) => {
        const collapsed = collapsedGroups.has(group.key);
        const groupLabel = t(groupKeys[group.key]);
        const groupOver = manual && over?.group === group.key && over.entryId === void 0;
        return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "section",
          {
            className: GroupedInventoryTab_default.group,
            "data-group": group.key,
            "data-collapsed": collapsed ? "true" : void 0,
            "data-drop-target": groupOver ? "true" : void 0,
            onDragOver: manual ? (event) => {
              overGroup(event, group.key);
            } : void 0,
            onDrop: manual ? (event) => {
              dropOnGroup(event, group.key);
            } : void 0,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                "button",
                {
                  className: GroupedInventoryTab_default.groupToggle,
                  type: "button",
                  "aria-expanded": !collapsed,
                  "aria-label": groupLabel,
                  onClick: () => {
                    toggleGroup(group.key);
                  },
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: GroupedInventoryTab_default.groupChevron, "aria-hidden": "true", children: "\u2304" }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: GroupedInventoryTab_default.groupName, children: groupLabel }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: GroupedInventoryTab_default.groupCount, "data-group-count": group.key, children: group.entries.length })
                  ]
                }
              ),
              collapsed ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { className: GroupedInventoryTab_default.cards, children: [
                group.entries.length === 0 && manual ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { className: GroupedInventoryTab_default.emptyDrop, "data-empty-group": group.key, children: t("dragHere") }) : null,
                group.entries.map((entry) => {
                  const configuration = t(entry.enabled ? "enabledTag" : "disabledTag");
                  const officialItemId = officialItemIdOf(entry);
                  const open = () => {
                    if (officialItemId !== void 0) {
                      if (openOfficial) openOfficial(officialItemId);
                      return;
                    }
                    openPackage(entry.entryId);
                  };
                  const cardOver = manual && over?.group === group.key && over.entryId === entry.entryId;
                  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "li",
                    {
                      className: GroupedInventoryTab_default.card,
                      "data-plugin-entry": entry.entryId,
                      "data-origin": entry.origin,
                      "data-official-item": officialItemId,
                      draggable: manual ? true : void 0,
                      "data-dragging": manual && dragging === entry.entryId ? "true" : void 0,
                      "data-drop-before": cardOver && over.place === "before" ? "true" : void 0,
                      "data-drop-after": cardOver && over.place === "after" ? "true" : void 0,
                      onDragStart: manual ? (event) => {
                        startDrag(event, entry.entryId);
                      } : void 0,
                      onDragEnd: manual ? endDrag : void 0,
                      onDragOver: manual ? (event) => {
                        overCard(event, group.key, entry.entryId);
                      } : void 0,
                      onDrop: manual ? (event) => {
                        dropOnCard(event, group.key, entry);
                      } : void 0,
                      children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { className: GroupedInventoryTab_default.cardContent, type: "button", title: entry.moduleName, onClick: open, children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { className: GroupedInventoryTab_default.cardTitle, children: entry.title }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: GroupedInventoryTab_default.cardTrailing, children: [
                          entry.version ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: entry.version }) : null,
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `${GroupedInventoryTab_default.configTag} ${GroupedInventoryTab_default.originTag}`, "data-origin": entry.origin, children: t(originKeys[entry.origin]) }),
                          officialItemId === void 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: GroupedInventoryTab_default.configTag, "data-enabled": entry.enabled, children: configuration }) : null,
                          entry.installKind !== "unknown" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: t(installKeys[entry.installKind]) }) : null,
                          entry.problem ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: GroupedInventoryTab_default.configTag, children: t("failed") }) : null
                        ] })
                      ] })
                    },
                    entry.entryId
                  );
                })
              ] })
            ]
          },
          group.key
        );
      }) }) : null
    ] }) : null
  ] });
}

// src/client/locales.ts
var zh = {
  tab: "\u63D2\u4EF6\u5217\u8868",
  groupedTab: "\u6309\u7C7B\u522B",
  groupSubscriptions: "\u6A21\u578B\u8BA2\u9605",
  groupMemory: "\u8BB0\u5FC6\u4E0E\u6280\u80FD",
  groupWorkflows: "\u5DE5\u4F5C\u6D41\u4E0E\u7F16\u6392",
  groupConnectors: "\u641C\u7D22\u3001\u8FDE\u63A5\u4E0E\u5DE5\u5177",
  groupInterface: "\u754C\u9762",
  groupOfficial: "\u5B98\u65B9\u6269\u5C55",
  groupUncategorized: "\u5176\u4ED6 / \u672A\u5206\u7C7B",
  sortLabel: "\u6392\u5E8F",
  sortCurated: "\u63A8\u8350\u987A\u5E8F",
  sortName: "\u6309\u540D\u79F0",
  sortOrigin: "\u6309\u6765\u6E90",
  refreshList: "\u5237\u65B0",
  exportList: "\u5BFC\u51FA JSON",
  installFile: "\u672C\u5730\u5305",
  installLink: "\u672C\u5730\u94FE\u63A5",
  installGit: "Git \u6765\u6E90",
  installRegistry: "\u6CE8\u518C\u8868",
  installBuiltin: "\u5185\u7F6E",
  groupGrill: "Grill",
  groupSws: "SWS",
  groupCompression: "\u538B\u7F29",
  originUpstream: "\u4E0A\u6E38\u539F\u7248",
  originPatched: "\u672C\u5730\u8865\u4E01\u7248",
  originGlue: "\u672C\u5730\u80F6\u6C34",
  originLocal: "\u672C\u5730\u5957\u4EF6",
  originUnknown: "\u6765\u6E90\u5F85\u6838\u5B9E",
  loading: "\u6B63\u5728\u8BFB\u53D6\u63D2\u4EF6\u2026",
  error: "\u6682\u65F6\u65E0\u6CD5\u8BFB\u53D6\u63D2\u4EF6\u3002",
  retry: "\u91CD\u8BD5",
  search: "\u641C\u7D22\u63D2\u4EF6",
  catalog: "\u63D2\u4EF6\u5217\u8868",
  empty: "\u6682\u65E0\u63D2\u4EF6\u3002",
  emptySearch: "\u6CA1\u6709\u5339\u914D\u7684\u63D2\u4EF6\u3002",
  enabledTag: "\u5DF2\u542F\u7528",
  disabledTag: "\u5DF2\u505C\u7528",
  configuration: "\u914D\u7F6E\u72B6\u6001",
  cordis: "Cordis \u72B6\u6001",
  unobserved: "\u672A\u6302\u8F7D",
  pending: "\u7B49\u5F85\u4F9D\u8D56",
  loadingPhase: "\u52A0\u8F7D\u4E2D",
  active: "\u5DF2\u6302\u8F7D",
  failed: "\u6302\u8F7D\u5931\u8D25",
  unloading: "\u5378\u8F7D\u4E2D",
  expandAll: "\u5168\u90E8\u5C55\u5F00",
  collapseAll: "\u5168\u90E8\u6536\u8D77",
  groupToggle: "\u5207\u6362\u5206\u7EC4",
  manualStart: "\u624B\u52A8\u6574\u7406",
  manualFinish: "\u5B8C\u6210\u6574\u7406",
  resetLayout: "\u6062\u590D\u9ED8\u8BA4",
  manualHint: "\u624B\u52A8\u6A21\u5F0F\u4E0B\u62D6\u52A8\u5361\u7247\u53EF\u8C03\u6574\u5206\u7EC4\u548C\u987A\u5E8F\uFF1B\u5E03\u5C40\u4EC5\u4FDD\u5B58\u5728\u672C\u673A\u6D4F\u89C8\u5668\u3002",
  originFilter: "\u6309\u6765\u6E90\u7B5B\u9009",
  dragHere: "\u62D6\u5230\u8FD9\u91CC",
  marketplaceTab: "\u63D2\u4EF6\u5E02\u573A",
  marketplaceIntro: "\u6D4F\u89C8\u672C\u4ED3\u5E93\u53EF\u7528\u7684\u63D2\u4EF6\u76EE\u5F55\uFF1B\u590D\u5236\u5B89\u88C5\u547D\u4EE4\u540E\u5728\u7EC8\u7AEF\u4E2D\u8FD0\u884C\u5373\u53EF\u5B89\u88C5\u5230\u5F53\u524D\u90E8\u7F72\u3002",
  marketplaceLoading: "\u6B63\u5728\u8BFB\u53D6\u63D2\u4EF6\u76EE\u5F55\u2026",
  marketplaceError: "\u6682\u65F6\u65E0\u6CD5\u8BFB\u53D6\u63D2\u4EF6\u76EE\u5F55\u3002",
  marketplaceSearch: "\u641C\u7D22\u63D2\u4EF6\u5E02\u573A",
  marketplaceRefresh: "\u5237\u65B0",
  marketplaceInstalled: "\u5DF2\u5B89\u88C5",
  marketplaceCopyCommand: "\u590D\u5236\u5B89\u88C5\u547D\u4EE4",
  marketplaceCopied: "\u5DF2\u590D\u5236",
  marketplaceOpenNpm: "\u6253\u5F00 npm \u9875\u9762",
  marketplaceOpenSource: "\u67E5\u770B\u6E90\u7801",
  marketplaceAll: "\u5168\u90E8",
  groupFramework: "\u6846\u67B6\u4E0E\u5185\u6838",
  groupLlm: "\u5927\u6A21\u578B",
  groupSession: "\u4F1A\u8BDD\u4E0E\u8BB0\u5FC6",
  groupTools: "\u5DE5\u5177",
  groupExecution: "\u7EC8\u7AEF\u4E0E\u6C99\u7BB1",
  groupFilesystem: "\u6587\u4EF6\u7CFB\u7EDF",
  groupWeb: "\u7F51\u7EDC",
  groupSkills: "\u6280\u80FD",
  groupSubagents: "\u5B50\u4EE3\u7406",
  groupWorkflow: "\u5DE5\u4F5C\u6D41",
  groupGoals: "\u76EE\u6807\u4E0E\u8BA1\u5212",
  groupSettings: "\u8BBE\u7F6E\u4E0E\u6743\u9650",
  groupHost: "\u4E3B\u673A\u670D\u52A1",
  groupClient: "\u5BA2\u6237\u7AEF\u754C\u9762",
  groupOther: "\u5176\u4ED6"
};
var en = {
  tab: "Plugin list",
  groupedTab: "By category",
  groupSubscriptions: "Model subscriptions",
  groupMemory: "Memory and skills",
  groupWorkflows: "Workflow and orchestration",
  groupConnectors: "Search and tools",
  groupInterface: "Interface",
  groupOfficial: "Official extensions",
  groupUncategorized: "Other",
  sortLabel: "Sort",
  sortCurated: "Curated",
  sortName: "By name",
  sortOrigin: "By origin",
  refreshList: "Refresh",
  exportList: "Export JSON",
  installFile: "Local package",
  installLink: "Local link",
  installGit: "Git source",
  installRegistry: "Registry",
  installBuiltin: "Built-in",
  groupGrill: "Grill",
  groupSws: "SWS",
  groupCompression: "Compression",
  originUpstream: "Upstream",
  originPatched: "Local patch",
  originGlue: "Local glue",
  originLocal: "Local suite",
  originUnknown: "Unverified origin",
  loading: "Reading plugins\u2026",
  error: "Plugins are temporarily unavailable.",
  retry: "Retry",
  search: "Search plugins",
  catalog: "Plugin list",
  empty: "No plugins are available.",
  emptySearch: "No matching plugins.",
  enabledTag: "Enabled",
  disabledTag: "Disabled",
  configuration: "Configuration",
  cordis: "Cordis status",
  unobserved: "Not mounted",
  pending: "Waiting for dependencies",
  loadingPhase: "Loading",
  active: "Mounted",
  failed: "Mount failed",
  unloading: "Unloading",
  expandAll: "Expand all",
  collapseAll: "Collapse all",
  groupToggle: "Toggle group",
  manualStart: "Arrange manually",
  manualFinish: "Done arranging",
  resetLayout: "Restore defaults",
  manualHint: "In manual mode, drag cards to change their group or order. The layout is saved only in this browser.",
  originFilter: "Filter by origin",
  dragHere: "Drop here",
  marketplaceTab: "Plugin marketplace",
  marketplaceIntro: "Browse the plugin catalog shipped with this source tree; copy an install command and run it in a terminal to install into this deployment.",
  marketplaceLoading: "Loading plugin catalog\u2026",
  marketplaceError: "The plugin catalog is temporarily unavailable.",
  marketplaceSearch: "Search marketplace",
  marketplaceRefresh: "Refresh",
  marketplaceInstalled: "Installed",
  marketplaceCopyCommand: "Copy install command",
  marketplaceCopied: "Copied",
  marketplaceOpenNpm: "Open on npm",
  marketplaceOpenSource: "View source",
  marketplaceAll: "All",
  groupFramework: "Framework & core",
  groupLlm: "LLM",
  groupSession: "Session & memory",
  groupTools: "Tools",
  groupExecution: "Shell & sandbox",
  groupFilesystem: "Filesystem",
  groupWeb: "Web",
  groupSkills: "Skills",
  groupSubagents: "Subagents",
  groupWorkflow: "Workflow",
  groupGoals: "Goals & planning",
  groupSettings: "Settings & permissions",
  groupHost: "Host services",
  groupClient: "Client UI",
  groupOther: "Other"
};

// src/client/index.ts
var NS = "plugins.categoryView";
var inject = ["slots", "locale", "remote", "remote.pluginManager"];
function apply(ctx) {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), "plugin-category-view: dictionaries");
  const t = ctx.locale.bind(NS);
  const list = async () => {
    const [result, live] = await Promise.all([ctx.remote.pluginManager.listBundles({}), ctx.remote.pluginManager.listPlugins()]);
    if (!result.ok || !Array.isArray(result.value) || !live.ok || !Array.isArray(live.value)) throw new Error("Cannot read installed plugin bundles");
    const entries = categorizedEntries(result.value, live.value);
    const cards = ctx.slots.entries("plugins.item").flatMap(({ options }) => {
      if (!options.id) return [];
      let title;
      try {
        title = typeof options.label === "function" ? options.label() : options.label;
      } catch {
      }
      const key = `official-item:${options.id}`;
      return [{ officialItemId: options.id, entryId: key, moduleName: key, title: title || options.id, group: "official", enabled: false, origin: "unknown", installKind: "builtin", problem: false }];
    });
    return [...entries, ...cards];
  };
  const subscribe = (listener) => {
    const offChange = ctx.remote.$on("plugin-manager/changed", listener);
    const offReset = ctx.on("connection/reset", listener);
    const offItems = ctx.slots.subscribe("plugins.item", listener);
    const offLocale = ctx.locale.subscribe(listener);
    return () => {
      offLocale();
      offItems();
      offReset();
      offChange();
    };
  };
  ctx.slots.inject("plugins.tab", () => ctx.slots.register({
    name: "plugins.tab",
    id: "category-view",
    order: 11,
    label: () => t("groupedTab"),
    locale: NS,
    inject: () => ({ list, subscribe, openOfficial: (id) => ctx.get("pluginNavigation")?.openItem(id) })
  }, GroupedInventoryTab));
}

return module.exports},meta:()=>({stylesheets:{"dsh-plugin-category-view/inventory.css":{text:()=>"/* src/client/GroupedInventoryTab.module.css */\n.GroupedInventoryTab_section {\n  display: flex;\n  flex-direction: column;\n  gap: 14px;\n  width: 100%;\n  max-width: 760px;\n  color: var(--dsw-alias-label-primary);\n}\n.GroupedInventoryTab_catalogHeading h3,\n.GroupedInventoryTab_status,\n.GroupedInventoryTab_failure p {\n  margin: 0;\n}\n.GroupedInventoryTab_status,\n.GroupedInventoryTab_failure {\n  font-size: 13px;\n  line-height: 20px;\n  color: var(--dsw-alias-label-tertiary);\n}\n.GroupedInventoryTab_failure {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  color: var(--dsw-alias-state-error-primary);\n}\n.GroupedInventoryTab_failure button {\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 6px;\n  padding: 4px 10px;\n  background: transparent;\n  color: var(--dsw-alias-label-primary);\n  font: inherit;\n  cursor: pointer;\n}\n.GroupedInventoryTab_catalog {\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n}\n.GroupedInventoryTab_search {\n  position: relative;\n  display: flex;\n  align-items: center;\n  width: 100%;\n  color: var(--dsw-alias-label-tertiary);\n}\n.GroupedInventoryTab_search > svg {\n  position: absolute;\n  left: 12px;\n  pointer-events: none;\n}\n.GroupedInventoryTab_search input {\n  width: 100%;\n  height: 36px;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 8px;\n  padding: 0 34px 0 36px;\n  outline: none;\n  background: var(--dsw-alias-bg-layer-1);\n  color: var(--dsw-alias-label-primary);\n  font: inherit;\n  font-size: 13px;\n}\n.GroupedInventoryTab_search input::placeholder {\n  color: var(--dsw-alias-label-tertiary);\n}\n.GroupedInventoryTab_search input:focus-visible {\n  border-color: var(--dsw-alias-state-business-primary);\n  box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-state-business-primary) 18%, transparent);\n}\n.GroupedInventoryTab_catalogHeading {\n  display: flex;\n  align-items: baseline;\n  gap: 7px;\n  padding: 0 2px;\n}\n.GroupedInventoryTab_catalogHeading h3 {\n  font-size: 13px;\n  line-height: 20px;\n  font-weight: 600;\n}\n.GroupedInventoryTab_catalogHeading span {\n  font-size: 12px;\n  line-height: 18px;\n  color: var(--dsw-alias-label-tertiary);\n  font-variant-numeric: tabular-nums;\n}\n.GroupedInventoryTab_cards {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  align-items: start;\n  gap: 10px;\n  margin: 0;\n  padding: 0;\n  list-style: none;\n}\n.GroupedInventoryTab_card {\n  min-width: 0;\n  overflow: hidden;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 10px;\n  background: var(--dsw-alias-bg-layer-3);\n}\n.GroupedInventoryTab_card[data-open=true] {\n  border-color: var(--dsw-alias-border-l1);\n  box-shadow: var(--dsw-shadow-lv1);\n}\n.GroupedInventoryTab_cardContent {\n  box-sizing: border-box;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  width: 100%;\n  min-height: 52px;\n  border: 0;\n  padding: 12px 14px;\n  background: transparent;\n  color: inherit;\n  font: inherit;\n  text-align: left;\n  cursor: pointer;\n}\n.GroupedInventoryTab_cardContent:hover,\n.GroupedInventoryTab_card[data-open=true] > .GroupedInventoryTab_cardContent {\n  background: var(--dsw-alias-interactive-bg-hover);\n}\n.GroupedInventoryTab_cardContent:focus-visible {\n  outline: 2px solid var(--dsw-alias-state-business-primary);\n  outline-offset: -2px;\n}\n.GroupedInventoryTab_cardTitle {\n  min-width: 0;\n  overflow: hidden;\n  font-size: 14px;\n  line-height: 20px;\n  font-weight: 600;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.GroupedInventoryTab_cardTrailing {\n  display: inline-flex;\n  flex: none;\n  align-items: center;\n  gap: 7px;\n  color: var(--dsw-alias-label-tertiary);\n}\n.GroupedInventoryTab_statusDot {\n  display: inline-block;\n  width: 7px;\n  height: 7px;\n  flex: none;\n  border-radius: 999px;\n  background: var(--dsw-alias-label-tertiary);\n}\n.GroupedInventoryTab_statusDot[data-phase=active] {\n  background: var(--dsw-alias-state-success-primary);\n}\n.GroupedInventoryTab_statusDot[data-phase=failed] {\n  background: var(--dsw-alias-state-error-primary);\n}\n.GroupedInventoryTab_statusDot[data-phase=loading] {\n  background: var(--dsw-alias-state-business-primary);\n}\n.GroupedInventoryTab_configTag {\n  display: inline-flex;\n  align-items: center;\n  min-height: 20px;\n  border-radius: 5px;\n  padding: 1px 6px;\n  background: var(--dsw-alias-bg-layer-1);\n  color: var(--dsw-alias-label-secondary);\n  font-size: 11px;\n  line-height: 16px;\n  white-space: nowrap;\n}\n.GroupedInventoryTab_configTag[data-enabled=true] {\n  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 10%, transparent);\n  color: var(--dsw-alias-state-success-primary);\n}\n.GroupedInventoryTab_chevron {\n  flex: none;\n  color: var(--dsw-alias-label-tertiary);\n}\n.GroupedInventoryTab_card[data-open=true] .GroupedInventoryTab_chevron {\n  transform: rotate(180deg);\n}\n.GroupedInventoryTab_cardDetails {\n  border-top: 1px solid var(--dsw-alias-border-l2);\n  padding: 10px 14px 12px;\n  background: var(--dsw-alias-bg-module-platform);\n}\n.GroupedInventoryTab_entryValue {\n  display: block;\n  overflow-wrap: anywhere;\n  color: var(--dsw-alias-label-primary);\n  font-family: var(--ds-font-family-code);\n  font-size: 12px;\n  line-height: 18px;\n}\n.GroupedInventoryTab_details {\n  display: grid;\n  grid-template-columns: 76px minmax(0, 1fr);\n  gap: 6px 10px;\n  margin: 8px 0 0;\n}\n.GroupedInventoryTab_details div {\n  display: contents;\n}\n.GroupedInventoryTab_details dt {\n  color: var(--dsw-alias-label-tertiary);\n  font-size: 11px;\n  line-height: 17px;\n}\n.GroupedInventoryTab_details dd {\n  min-width: 0;\n  margin: 0;\n  overflow-wrap: anywhere;\n  color: var(--dsw-alias-label-secondary);\n  font-size: 12px;\n  line-height: 17px;\n}\n.GroupedInventoryTab_visuallyHidden {\n  position: absolute;\n  width: 1px;\n  height: 1px;\n  overflow: hidden;\n  clip: rect(0 0 0 0);\n  clip-path: inset(50%);\n  white-space: nowrap;\n}\n.GroupedInventoryTab_groupControls {\n  display: inline-flex;\n  gap: 6px;\n  margin-left: auto;\n}\n.GroupedInventoryTab_groupControls button {\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 6px;\n  padding: 3px 9px;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary);\n  font: inherit;\n  font-size: 12px;\n  line-height: 18px;\n  cursor: pointer;\n}\n.GroupedInventoryTab_groupControls button:hover {\n  background: var(--dsw-alias-interactive-bg-hover);\n  color: var(--dsw-alias-label-primary);\n}\n.GroupedInventoryTab_groupControls button:focus-visible {\n  outline: 2px solid var(--dsw-alias-state-business-primary);\n  outline-offset: 1px;\n}\n.GroupedInventoryTab_groups {\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n}\n.GroupedInventoryTab_group {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 10px;\n  padding: 6px;\n  background: var(--dsw-alias-bg-layer-2);\n}\n.GroupedInventoryTab_groupToggle {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  width: 100%;\n  border: 0;\n  border-radius: 8px;\n  padding: 8px 10px;\n  background: transparent;\n  color: inherit;\n  font: inherit;\n  text-align: left;\n  cursor: pointer;\n}\n.GroupedInventoryTab_groupToggle:hover {\n  background: var(--dsw-alias-interactive-bg-hover);\n}\n.GroupedInventoryTab_groupToggle:focus-visible {\n  outline: 2px solid var(--dsw-alias-state-business-primary);\n  outline-offset: -2px;\n}\n.GroupedInventoryTab_groupChevron {\n  flex: none;\n  color: var(--dsw-alias-label-tertiary);\n  transition: transform 140ms var(--ds-ease-in-out);\n}\n.GroupedInventoryTab_group[data-collapsed=true] .GroupedInventoryTab_groupChevron {\n  transform: rotate(-90deg);\n}\n.GroupedInventoryTab_groupName {\n  min-width: 0;\n  overflow: hidden;\n  font-size: 13px;\n  line-height: 20px;\n  font-weight: 600;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.GroupedInventoryTab_groupCount {\n  display: inline-flex;\n  align-items: center;\n  min-height: 18px;\n  margin-left: auto;\n  border-radius: 5px;\n  padding: 0 7px;\n  background: var(--dsw-alias-bg-layer-1);\n  color: var(--dsw-alias-label-tertiary);\n  font-size: 11px;\n  line-height: 16px;\n  font-variant-numeric: tabular-nums;\n  white-space: nowrap;\n}\n@media (prefers-reduced-motion: no-preference) {\n  .GroupedInventoryTab_chevron {\n    transition: transform 140ms var(--ds-ease-in-out);\n  }\n}\n@media (max-width: 680px) {\n  .GroupedInventoryTab_cards {\n    grid-template-columns: minmax(0, 1fr);\n  }\n}\n.GroupedInventoryTab_originTag {\n  border: 1px solid currentColor;\n}\n.GroupedInventoryTab_originTag[data-origin=glue] {\n  color: var(--dsw-alias-link, #60a5fa);\n}\n.GroupedInventoryTab_originTag[data-origin=patched] {\n  color: var(--dsw-alias-warning, #f59e0b);\n}\n.GroupedInventoryTab_emptyDrop {\n  grid-column: 1 / -1;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  min-height: 44px;\n  border: 1px dashed var(--dsw-alias-border-l2);\n  border-radius: 10px;\n  color: var(--dsw-alias-label-tertiary);\n  font-size: 12px;\n  line-height: 18px;\n}\n.GroupedInventoryTab_group[data-drop-target=true] {\n  border-color: var(--dsw-alias-state-business-primary);\n  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 6%, var(--dsw-alias-bg-layer-2));\n}\n.GroupedInventoryTab_card[draggable=true] {\n  cursor: grab;\n}\n.GroupedInventoryTab_card[draggable=true]:active {\n  cursor: grabbing;\n}\n.GroupedInventoryTab_card[draggable=true] > .GroupedInventoryTab_cardContent {\n  cursor: inherit;\n}\n.GroupedInventoryTab_card[data-dragging=true] {\n  opacity: 0.45;\n}\n.GroupedInventoryTab_card[data-drop-before=true] {\n  box-shadow: inset 0 2px 0 0 var(--dsw-alias-state-business-primary);\n}\n.GroupedInventoryTab_card[data-drop-after=true] {\n  box-shadow: inset 0 -2px 0 0 var(--dsw-alias-state-business-primary);\n}\n.GroupedInventoryTab_manualHint {\n  margin: 0;\n  padding: 0 2px;\n  color: var(--dsw-alias-label-tertiary);\n  font-size: 12px;\n  line-height: 18px;\n}\n.GroupedInventoryTab_originFilters {\n  display: inline-flex;\n  gap: 6px;\n}\n.GroupedInventoryTab_filterChip[aria-pressed=true] {\n  border-color: var(--dsw-alias-state-business-primary);\n  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 12%, transparent);\n  color: var(--dsw-alias-label-primary);\n}\n"}}})});
