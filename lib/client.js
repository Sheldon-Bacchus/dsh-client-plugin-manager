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
  originTag: "GroupedInventoryTab_originTag"
};

// src/client/GroupedInventoryTab.tsx
var import_jsx_runtime = require("react/jsx-runtime");
var groupKeys = { grill: "groupGrill", sws: "groupSws", compression: "groupCompression", subscriptions: "groupSubscriptions", memory: "groupMemory", workflows: "groupWorkflows", tools: "groupConnectors", interface: "groupInterface", official: "groupOfficial", other: "groupUncategorized" };
var originKeys = { upstream: "originUpstream", patched: "originPatched", glue: "originGlue", local: "originLocal", unknown: "originUnknown" };
var installKeys = { file: "installFile", link: "installLink", git: "installGit", registry: "installRegistry", builtin: "installBuiltin" };
function matches(entry, q) {
  return [entry.title, entry.moduleName].some((v) => v.toLocaleLowerCase().includes(q));
}
function groupEntries(entries) {
  return CATEGORY_ORDER.flatMap((key) => {
    const members = entries.filter((e) => e.group === key);
    return members.length ? [{ key, entries: members }] : [];
  });
}
function GroupedInventoryTab({ list, t, openPackage }) {
  const [request, setRequest] = (0, import_react.useState)(0);
  const [query, setQuery] = (0, import_react.useState)("");
  const [sort, setSort] = (0, import_react.useState)("curated");
  const [collapsedGroups, setCollapsedGroups] = (0, import_react.useState)(() => /* @__PURE__ */ new Set());
  const [state, setState] = (0, import_react.useState)({ status: "loading" });
  (0, import_react.useEffect)(() => {
    let current = true;
    void Promise.resolve().then(() => list()).then(
      (snapshot) => {
        if (current) setState({ status: "ready", snapshot });
      },
      () => {
        if (current) setState({ status: "error" });
      }
    );
    return () => {
      current = false;
    };
  }, [list, request]);
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const filteredEntries = (0, import_react.useMemo)(
    () => state.status === "ready" ? state.snapshot.filter((entry) => matches(entry, normalizedQuery)) : [],
    [normalizedQuery, state]
  );
  const groups = (0, import_react.useMemo)(() => groupEntries(filteredEntries).map((group) => ({ ...group, entries: sort === "curated" ? group.entries : [...group.entries].sort((a, b) => (sort === "origin" ? a.origin.localeCompare(b.origin) : 0) || a.title.localeCompare(b.title)) })), [filteredEntries, sort]);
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
        groups.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: GroupedInventoryTab_default.groupControls, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: expandAll, children: t("expandAll") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: collapseAll, children: t("collapseAll") })
        ] }) : null
      ] }),
      state.snapshot.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: GroupedInventoryTab_default.status, children: t("empty") }) : null,
      state.snapshot.length > 0 && filteredEntries.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: GroupedInventoryTab_default.status, children: t("emptySearch") }) : null,
      groups.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: GroupedInventoryTab_default.groups, children: groups.map((group) => {
        const collapsed = collapsedGroups.has(group.key);
        const groupLabel = t(groupKeys[group.key]);
        return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "section",
          {
            className: GroupedInventoryTab_default.group,
            "data-group": group.key,
            "data-collapsed": collapsed ? "true" : void 0,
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
              collapsed ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { className: GroupedInventoryTab_default.cards, children: group.entries.map((entry) => {
                const configuration = t(entry.enabled ? "enabledTag" : "disabledTag");
                return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { className: GroupedInventoryTab_default.card, "data-plugin-entry": entry.entryId, "data-origin": entry.origin, children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { className: GroupedInventoryTab_default.cardContent, type: "button", title: entry.moduleName, onClick: () => openPackage(entry.moduleName), children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { className: GroupedInventoryTab_default.cardTitle, children: entry.title }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: GroupedInventoryTab_default.cardTrailing, children: [
                    entry.version ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: entry.version }) : null,
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `${GroupedInventoryTab_default.configTag} ${GroupedInventoryTab_default.originTag}`, "data-origin": entry.origin, children: t(originKeys[entry.origin]) }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: GroupedInventoryTab_default.configTag, "data-enabled": entry.enabled, children: configuration }),
                    entry.installKind !== "unknown" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: t(installKeys[entry.installKind]) }) : null,
                    entry.problem ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: GroupedInventoryTab_default.configTag, children: t("failed") }) : null
                  ] })
                ] }) }, entry.entryId);
              }) })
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
    return categorizedEntries(result.value, live.value);
  };
  ctx.slots.inject("plugins.tab", () => ctx.slots.register({
    name: "plugins.tab",
    id: "category-view",
    order: 11,
    label: () => t("groupedTab"),
    locale: NS,
    inject: () => ({ list })
  }, GroupedInventoryTab));
}

return module.exports},meta:()=>({stylesheets:{"dsh-plugin-category-view/inventory.css":{text:()=>"/* src/client/GroupedInventoryTab.module.css */\n.GroupedInventoryTab_section {\n  display: flex;\n  flex-direction: column;\n  gap: 14px;\n  width: 100%;\n  max-width: 760px;\n  color: var(--dsw-alias-label-primary);\n}\n.GroupedInventoryTab_catalogHeading h3,\n.GroupedInventoryTab_status,\n.GroupedInventoryTab_failure p {\n  margin: 0;\n}\n.GroupedInventoryTab_status,\n.GroupedInventoryTab_failure {\n  font-size: 13px;\n  line-height: 20px;\n  color: var(--dsw-alias-label-tertiary);\n}\n.GroupedInventoryTab_failure {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  color: var(--dsw-alias-state-error-primary);\n}\n.GroupedInventoryTab_failure button {\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 6px;\n  padding: 4px 10px;\n  background: transparent;\n  color: var(--dsw-alias-label-primary);\n  font: inherit;\n  cursor: pointer;\n}\n.GroupedInventoryTab_catalog {\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n}\n.GroupedInventoryTab_search {\n  position: relative;\n  display: flex;\n  align-items: center;\n  width: 100%;\n  color: var(--dsw-alias-label-tertiary);\n}\n.GroupedInventoryTab_search > svg {\n  position: absolute;\n  left: 12px;\n  pointer-events: none;\n}\n.GroupedInventoryTab_search input {\n  width: 100%;\n  height: 36px;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 8px;\n  padding: 0 34px 0 36px;\n  outline: none;\n  background: var(--dsw-alias-bg-layer-1);\n  color: var(--dsw-alias-label-primary);\n  font: inherit;\n  font-size: 13px;\n}\n.GroupedInventoryTab_search input::placeholder {\n  color: var(--dsw-alias-label-tertiary);\n}\n.GroupedInventoryTab_search input:focus-visible {\n  border-color: var(--dsw-alias-state-business-primary);\n  box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-state-business-primary) 18%, transparent);\n}\n.GroupedInventoryTab_catalogHeading {\n  display: flex;\n  align-items: baseline;\n  gap: 7px;\n  padding: 0 2px;\n}\n.GroupedInventoryTab_catalogHeading h3 {\n  font-size: 13px;\n  line-height: 20px;\n  font-weight: 600;\n}\n.GroupedInventoryTab_catalogHeading span {\n  font-size: 12px;\n  line-height: 18px;\n  color: var(--dsw-alias-label-tertiary);\n  font-variant-numeric: tabular-nums;\n}\n.GroupedInventoryTab_cards {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  align-items: start;\n  gap: 10px;\n  margin: 0;\n  padding: 0;\n  list-style: none;\n}\n.GroupedInventoryTab_card {\n  min-width: 0;\n  overflow: hidden;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 10px;\n  background: var(--dsw-alias-bg-layer-3);\n}\n.GroupedInventoryTab_card[data-open=true] {\n  border-color: var(--dsw-alias-border-l1);\n  box-shadow: var(--dsw-shadow-lv1);\n}\n.GroupedInventoryTab_cardContent {\n  box-sizing: border-box;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  width: 100%;\n  min-height: 52px;\n  border: 0;\n  padding: 12px 14px;\n  background: transparent;\n  color: inherit;\n  font: inherit;\n  text-align: left;\n  cursor: pointer;\n}\n.GroupedInventoryTab_cardContent:hover,\n.GroupedInventoryTab_card[data-open=true] > .GroupedInventoryTab_cardContent {\n  background: var(--dsw-alias-interactive-bg-hover);\n}\n.GroupedInventoryTab_cardContent:focus-visible {\n  outline: 2px solid var(--dsw-alias-state-business-primary);\n  outline-offset: -2px;\n}\n.GroupedInventoryTab_cardTitle {\n  min-width: 0;\n  overflow: hidden;\n  font-size: 14px;\n  line-height: 20px;\n  font-weight: 600;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.GroupedInventoryTab_cardTrailing {\n  display: inline-flex;\n  flex: none;\n  align-items: center;\n  gap: 7px;\n  color: var(--dsw-alias-label-tertiary);\n}\n.GroupedInventoryTab_statusDot {\n  display: inline-block;\n  width: 7px;\n  height: 7px;\n  flex: none;\n  border-radius: 999px;\n  background: var(--dsw-alias-label-tertiary);\n}\n.GroupedInventoryTab_statusDot[data-phase=active] {\n  background: var(--dsw-alias-state-success-primary);\n}\n.GroupedInventoryTab_statusDot[data-phase=failed] {\n  background: var(--dsw-alias-state-error-primary);\n}\n.GroupedInventoryTab_statusDot[data-phase=loading] {\n  background: var(--dsw-alias-state-business-primary);\n}\n.GroupedInventoryTab_configTag {\n  display: inline-flex;\n  align-items: center;\n  min-height: 20px;\n  border-radius: 5px;\n  padding: 1px 6px;\n  background: var(--dsw-alias-bg-layer-1);\n  color: var(--dsw-alias-label-secondary);\n  font-size: 11px;\n  line-height: 16px;\n  white-space: nowrap;\n}\n.GroupedInventoryTab_configTag[data-enabled=true] {\n  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 10%, transparent);\n  color: var(--dsw-alias-state-success-primary);\n}\n.GroupedInventoryTab_chevron {\n  flex: none;\n  color: var(--dsw-alias-label-tertiary);\n}\n.GroupedInventoryTab_card[data-open=true] .GroupedInventoryTab_chevron {\n  transform: rotate(180deg);\n}\n.GroupedInventoryTab_cardDetails {\n  border-top: 1px solid var(--dsw-alias-border-l2);\n  padding: 10px 14px 12px;\n  background: var(--dsw-alias-bg-module-platform);\n}\n.GroupedInventoryTab_entryValue {\n  display: block;\n  overflow-wrap: anywhere;\n  color: var(--dsw-alias-label-primary);\n  font-family: var(--ds-font-family-code);\n  font-size: 12px;\n  line-height: 18px;\n}\n.GroupedInventoryTab_details {\n  display: grid;\n  grid-template-columns: 76px minmax(0, 1fr);\n  gap: 6px 10px;\n  margin: 8px 0 0;\n}\n.GroupedInventoryTab_details div {\n  display: contents;\n}\n.GroupedInventoryTab_details dt {\n  color: var(--dsw-alias-label-tertiary);\n  font-size: 11px;\n  line-height: 17px;\n}\n.GroupedInventoryTab_details dd {\n  min-width: 0;\n  margin: 0;\n  overflow-wrap: anywhere;\n  color: var(--dsw-alias-label-secondary);\n  font-size: 12px;\n  line-height: 17px;\n}\n.GroupedInventoryTab_visuallyHidden {\n  position: absolute;\n  width: 1px;\n  height: 1px;\n  overflow: hidden;\n  clip: rect(0 0 0 0);\n  clip-path: inset(50%);\n  white-space: nowrap;\n}\n.GroupedInventoryTab_groupControls {\n  display: inline-flex;\n  gap: 6px;\n  margin-left: auto;\n}\n.GroupedInventoryTab_groupControls button {\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 6px;\n  padding: 3px 9px;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary);\n  font: inherit;\n  font-size: 12px;\n  line-height: 18px;\n  cursor: pointer;\n}\n.GroupedInventoryTab_groupControls button:hover {\n  background: var(--dsw-alias-interactive-bg-hover);\n  color: var(--dsw-alias-label-primary);\n}\n.GroupedInventoryTab_groupControls button:focus-visible {\n  outline: 2px solid var(--dsw-alias-state-business-primary);\n  outline-offset: 1px;\n}\n.GroupedInventoryTab_groups {\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n}\n.GroupedInventoryTab_group {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 10px;\n  padding: 6px;\n  background: var(--dsw-alias-bg-layer-2);\n}\n.GroupedInventoryTab_groupToggle {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  width: 100%;\n  border: 0;\n  border-radius: 8px;\n  padding: 8px 10px;\n  background: transparent;\n  color: inherit;\n  font: inherit;\n  text-align: left;\n  cursor: pointer;\n}\n.GroupedInventoryTab_groupToggle:hover {\n  background: var(--dsw-alias-interactive-bg-hover);\n}\n.GroupedInventoryTab_groupToggle:focus-visible {\n  outline: 2px solid var(--dsw-alias-state-business-primary);\n  outline-offset: -2px;\n}\n.GroupedInventoryTab_groupChevron {\n  flex: none;\n  color: var(--dsw-alias-label-tertiary);\n  transition: transform 140ms var(--ds-ease-in-out);\n}\n.GroupedInventoryTab_group[data-collapsed=true] .GroupedInventoryTab_groupChevron {\n  transform: rotate(-90deg);\n}\n.GroupedInventoryTab_groupName {\n  min-width: 0;\n  overflow: hidden;\n  font-size: 13px;\n  line-height: 20px;\n  font-weight: 600;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.GroupedInventoryTab_groupCount {\n  display: inline-flex;\n  align-items: center;\n  min-height: 18px;\n  margin-left: auto;\n  border-radius: 5px;\n  padding: 0 7px;\n  background: var(--dsw-alias-bg-layer-1);\n  color: var(--dsw-alias-label-tertiary);\n  font-size: 11px;\n  line-height: 16px;\n  font-variant-numeric: tabular-nums;\n  white-space: nowrap;\n}\n@media (prefers-reduced-motion: no-preference) {\n  .GroupedInventoryTab_chevron {\n    transition: transform 140ms var(--ds-ease-in-out);\n  }\n}\n@media (max-width: 680px) {\n  .GroupedInventoryTab_cards {\n    grid-template-columns: minmax(0, 1fr);\n  }\n}\n.GroupedInventoryTab_originTag {\n  border: 1px solid currentColor;\n}\n.GroupedInventoryTab_originTag[data-origin=glue] {\n  color: var(--dsw-alias-link, #60a5fa);\n}\n.GroupedInventoryTab_originTag[data-origin=patched] {\n  color: var(--dsw-alias-warning, #f59e0b);\n}\n"}}})});
