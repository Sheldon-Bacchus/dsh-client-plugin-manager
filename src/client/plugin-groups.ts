/**
 * Functional grouping for Loader plugin entries and marketplace packages.
 *
 * A group is derived from the module specifier: every Harness package is
 * `@deepseek-ai/dsh-<role>-<name>` (or a vendored `@deepseek-ai/cordis*`
 * package), so the role segment maps to a stable function category. Unmapped
 * packages (third-party plugins, fixtures) fall into `other`. The mapping is
 * prefix-ordered: the first matching rule wins, so `dsh-tool-*` outranks the
 * domains its tools wrap (`dsh-tool-web` is a tool, not web capability).
 */

import type { PluginInventoryLocaleKey } from './locales.ts'

/** Stable functional group keys, in display order. */
export type PluginGroupKey =
  | 'framework'
  | 'llm'
  | 'session'
  | 'tools'
  | 'execution'
  | 'filesystem'
  | 'web'
  | 'skills'
  | 'subagents'
  | 'workflow'
  | 'goals'
  | 'settings'
  | 'host'
  | 'client'
  | 'other'

/** Display order of every group; `other` is always last. */
export const PLUGIN_GROUP_ORDER: readonly PluginGroupKey[] = [
  'framework',
  'llm',
  'session',
  'tools',
  'execution',
  'filesystem',
  'web',
  'skills',
  'subagents',
  'workflow',
  'goals',
  'settings',
  'host',
  'client',
  'other',
]

/** Locale key carrying each group's display label. */
export const PLUGIN_GROUP_LABEL_KEY: Record<PluginGroupKey, PluginInventoryLocaleKey> = {
  framework: 'groupFramework',
  llm: 'groupLlm',
  session: 'groupSession',
  tools: 'groupTools',
  execution: 'groupExecution',
  filesystem: 'groupFilesystem',
  web: 'groupWeb',
  skills: 'groupSkills',
  subagents: 'groupSubagents',
  workflow: 'groupWorkflow',
  goals: 'groupGoals',
  settings: 'groupSettings',
  host: 'groupHost',
  client: 'groupClient',
  other: 'groupOther',
}

/**
 * Exact module specifiers whose group is not implied by a prefix. Kept apart
 * from the prefix rules so a future package can extend either side without
 * re-reading the whole table.
 */
const EXACT_GROUPS: Readonly<Record<string, PluginGroupKey>> = {
  '@deepseek-ai/dsh-commands': 'framework',
  '@deepseek-ai/dsh-system-prompt': 'framework',
  '@deepseek-ai/dsh-tools': 'framework',
  '@deepseek-ai/dsh-message-feedback': 'session',
  '@deepseek-ai/dsh-command-feedback': 'session',
  '@deepseek-ai/dsh-user-questions': 'session',
  '@deepseek-ai/dsh-token-meter': 'llm',
  '@deepseek-ai/dsh-repeat-tool-reminder': 'tools',
  '@deepseek-ai/dsh-command-compact': 'tools',
  '@deepseek-ai/dsh-plan-mode': 'goals',
  '@deepseek-ai/dsh-command-goal': 'goals',
  '@deepseek-ai/dsh-workspace': 'host',
}

/**
 * Prefix rules, first match wins. A prefix without a trailing dash also
 * catches the bare package (`@deepseek-ai/dsh-llm` and `dsh-llm-*`).
 */
const PREFIX_GROUPS: ReadonlyArray<readonly [prefix: string, group: PluginGroupKey]> = [
  // Framework and kernel: vendored Cordis, the type/RPC system, the agent
  // spine, and the shared registries. `cordis:` is the Loader spec prefix for
  // in-tree vendored packages, not a scoped npm name.
  ['@deepseek-ai/cordis', 'framework'],
  ['cordis', 'framework'],
  ['@deepseek-ai/dsh-cordis-', 'framework'],
  ['@deepseek-ai/dsh-typert-', 'framework'],
  ['@deepseek-ai/dsh-api-', 'framework'],
  ['@deepseek-ai/dsh-agent', 'framework'],
  // LLM providers and context metering.
  ['@deepseek-ai/dsh-llm', 'llm'],
  // Session log, projection, persistence, query, titles, telemetry.
  ['@deepseek-ai/dsh-session', 'session'],
  ['@deepseek-ai/dsh-attachment-', 'session'],
  // Agent tools and result compaction.
  ['@deepseek-ai/dsh-tool-', 'tools'],
  ['@deepseek-ai/dsh-compaction-', 'tools'],
  // Shell, sandbox, subprocess, spill, code runtime, background jobs.
  ['@deepseek-ai/dsh-bash-', 'execution'],
  ['@deepseek-ai/dsh-pwsh-', 'execution'],
  ['@deepseek-ai/dsh-shell-', 'execution'],
  ['@deepseek-ai/dsh-subprocess-', 'execution'],
  ['@deepseek-ai/dsh-sandbox-', 'execution'],
  ['@deepseek-ai/dsh-spill-', 'execution'],
  ['@deepseek-ai/dsh-code-runtime-', 'execution'],
  ['@deepseek-ai/dsh-jobs-', 'execution'],
  // Filesystem capability and policy.
  ['@deepseek-ai/dsh-fs-', 'filesystem'],
  // Web search/fetch capability and the web surface.
  ['@deepseek-ai/dsh-web', 'web'],
  // Skill registry, providers, and loader.
  ['@deepseek-ai/dsh-skill', 'skills'],
  // Subagent registry and providers.
  ['@deepseek-ai/dsh-subagent', 'subagents'],
  // Workflow worker and tool.
  ['@deepseek-ai/dsh-workflow-', 'workflow'],
  // Goal service, driver, and tool.
  ['@deepseek-ai/dsh-goal', 'goals'],
  // User settings, credentials, permissions, and approval.
  ['@deepseek-ai/dsh-settings-', 'settings'],
  ['@deepseek-ai/dsh-credentials-', 'settings'],
  ['@deepseek-ai/dsh-permission-', 'settings'],
  ['@deepseek-ai/dsh-user-', 'settings'],
  // Host-side services exposed to the browser.
  ['@deepseek-ai/dsh-host-', 'host'],
  ['@deepseek-ai/dsh-storage', 'host'],
  // Browser plugins and the client runtime.
  ['@deepseek-ai/dsh-client-', 'client'],
]

/**
 * Classify one module specifier into its functional group.
 * @param moduleName - exact Loader module specifier or npm package name.
 * @returns the matching group, or `other` when no rule applies.
 */
export function classifyModule(moduleName: string): PluginGroupKey {
  const exact = EXACT_GROUPS[moduleName]
  if (exact !== undefined) return exact
  for (const [prefix, group] of PREFIX_GROUPS) {
    if (moduleName.startsWith(prefix)) return group
  }
  return 'other'
}

export const CATEGORY_ORDER = ['grill', 'sws', 'compression', 'subscriptions', 'memory', 'workflows', 'tools', 'interface', 'official', 'other'] as const
export type Category = typeof CATEGORY_ORDER[number]
export type Origin = 'upstream' | 'patched' | 'glue' | 'local' | 'unknown'
export interface BundleFact { name: string; version?: string; source?: string; installed: boolean; enabled: boolean; official?: boolean; listedByDefault?: boolean; meta?: {title?: string | Record<string,string>}; rows?: {entryId?: string}[]; error?: unknown }
export interface LiveFact { entryId: string; enabled: boolean; fiberPhase?: string }
const items = [
  ['grill', '@slyr/dsh-grill-me', 'Grill me', 'registry', '0.2.1', 'upstream'],
  ['grill', 'dsh-doublecheck', '交付质检', 'registry', '0.9.48', 'upstream'],
  ['grill', 'dsh-grill-gluon', 'Grill Gluon', 'file', 'dsh-grill-gluon-0.1.1.tgz', 'glue'],
  ['sws', 'dsh-swarm-hub', 'SWS 总控', 'link', '/dsh-swarm-hub', 'local'],
  ['sws', 'dsh-submodel', '派活模型设置', 'file', 'dsh-submodel-1.3.1.tgz', 'patched'],
  ['sws', 'dsh-plugin-subscriptions', '订阅账户与额度', 'file', 'dsh-plugin-subscriptions-0.11.1.tgz', 'patched'],
  ['compression', 'billion-context', 'billion-context', 'file', 'billion-context-0.1.219-coexist.1.tgz', 'patched'],
  ['compression', '@magic6/dsh-compaction-policy-engine', '压缩策略引擎', 'file', 'magic6-dsh-compaction-policy-engine-0.5.24-coexist.1.tgz', 'patched'],
  ['compression', 'dsh-plugin-save-token', 'Save Token', '', '', 'unknown'],
  ['compression', 'dsh-longsession', 'Longsession', 'git', 'e422132996f805f138ba384bc7fd04f9dea17289', 'upstream'],
  ['compression', '@chsw/dsh-lazy-tools', 'Lazy Tools（辅助）', 'registry', '2.4.0', 'upstream'],
] as const
// Lists mirrored from the rc.4 native Desktop installed page.
const hidden = new Set(["base","web-app","desktop-host","headless","sdk-app","sdk-preset","acp-app","sdk-minimal","cua-mcp","experimental-tool-worktree","client-ui-exec-host"].map(n=>`@deepseek-ai/dsh-${n}`))
const more = new Set(["experimental-inspector-profile","timeline","experimental-terminal-bundle","experimental-cot-translation-bundle","experimental-session-search","experimental-session-titles-bundle","experimental-badge-skill-bundle","experimental-ralph-bundle","office-frame-forwarding-bundle","session-auto-resume","subagent-codex","subagent-claude-code"].map(n=>`@deepseek-ai/dsh-${n}`))
const customTitles: Readonly<Record<string, string>> = {
  "dsh-codex-subscription": "Codex 订阅",
  "dsh-agy-link": "Antigravity 订阅桥接",
  "dsh-purge-community": "破甲（Purge）",
}
const auxiliaryGroup: Readonly<Record<string,Category>> = {
  "dsh-codex-subscription":"subscriptions", "dsh-agy-link":"subscriptions",
  "dsh-mnemon":"memory", "@michengai/dsh-skills-manager":"memory", "dsh-skill-picker":"memory",
  "@xiaoso/dsh-workflow-lite":"workflows", "dsh-orchestrator-mode":"workflows", "dsh-video-gen-plugin":"workflows",
  "dsh-free-search":"tools", "dsh-mcp-connector":"tools", "dsh-remote":"tools", "dshmarket":"tools",
  "dsh-better-sidebar":"interface",
}
export interface CategoryEntry { officialItemId?: string; entryId: string; moduleName: string; title: string; group: Category; version?: string; enabled: boolean; origin: Origin; installKind: "file"|"link"|"git"|"registry"|"builtin"|"unknown"; problem: boolean }
export function categorizedEntries(bundles: readonly BundleFact[], plugins: readonly LiveFact[] = [], language = "zh"): CategoryEntry[] {
  const live = new Map(plugins.map(p=>[p.entryId,p]))
  const rules = new Map<string,typeof items[number]>(items.map(rule=>[rule[1],rule]))
  const byName = new Map(bundles.filter(b=> b && typeof b.name === "string").map(b=>[b.name,b]))
  return [...byName.values()].flatMap((b): CategoryEntry[] => {
    if (hidden.has(b.name) || !(b.installed || b.official || b.error !== undefined)) return []
    const rows = (b.rows ?? []).flatMap(row=>row.entryId && live.has(row.entryId) ? [live.get(row.entryId)!] : [])
    if (b.listedByDefault === false && !b.enabled && !b.installed && !rows.some(row=>row.enabled)) return []
    if (b.official && more.has(b.name) && !b.enabled) return []
    const rule = rules.get(b.name)
    const [group, , fallback, kind, marker, origin] = rule ?? [auxiliaryGroup[b.name] ?? (b.official ? "official" : "other"), b.name, b.name, "", "", "unknown"]
    const source = (b.source ?? "").replaceAll("\\", "/")
    const matched = kind === "registry" ? source === `${b.name}@${marker}` && b.version === marker
      : kind === "file" ? source.startsWith("file:") && source.endsWith(`/${marker}`)
      : kind === "link" ? source.startsWith("link:") && source.endsWith(marker)
      : kind === "git" ? /^(?:github:|https:\/\/github\.com\/)asots\/dsh-longsession(?:\.git)?#/i.test(source) && source.endsWith(`#${marker}`) : false
    const installKind = source.startsWith("file:") ? "file" : source.startsWith("link:") ? "link" : /^(github:|git|https?:)/.test(source) ? "git" : source.startsWith(`${b.name}@`) ? "registry" : b.official && !b.installed ? "builtin" : "unknown"
    const title = b.meta?.title
    const nativeTitle = typeof title === "string" ? title : title?.[language] ?? title?.[language.split("-")[0]!] ?? title?.en
    return [{ entryId:b.name, moduleName:b.name, title:customTitles[b.name] ?? (nativeTitle || fallback), group, version:b.version, enabled:b.enabled === true, origin:matched ? origin : "unknown", installKind, problem: b.error !== undefined || rows.some(row=>row.fiberPhase === "failed") }]
  }).sort((a,b)=>CATEGORY_ORDER.indexOf(a.group)-CATEGORY_ORDER.indexOf(b.group) || (ruleRank(a.moduleName)-ruleRank(b.moduleName)) || a.title.localeCompare(b.title,language))
}
function ruleRank(name: string): number { const rank=items.findIndex(item=>item[1]===name); return rank<0 ? Infinity : rank }
