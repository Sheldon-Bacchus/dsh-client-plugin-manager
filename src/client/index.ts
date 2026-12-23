import type { ClientContext } from '@deepseek-ai/dsh-client-runtime/client'
import { GroupedInventoryTab } from './GroupedInventoryTab.tsx'
import { zh, en, type PluginInventoryLocaleKey } from './locales.ts'
import { categorizedEntries, type BundleFact, type LiveFact } from './plugin-groups.ts'
export const NS = 'plugins.categoryView'
declare module '@deepseek-ai/dsh-client-ui-slots' { interface LocaleNamespaceMap { 'plugins.categoryView': PluginInventoryLocaleKey } }
export const inject = ['slots', 'locale', 'remote', 'remote.pluginManager']
export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'plugin-category-view: dictionaries')
  const t = ctx.locale.bind(NS)
  const list = async () => {
    const [result, live] = await Promise.all([ctx.remote.pluginManager.listBundles({}), ctx.remote.pluginManager.listPlugins()])
    if (!result.ok || !Array.isArray(result.value) || !live.ok || !Array.isArray(live.value)) throw new Error('Cannot read installed plugin bundles')
    return categorizedEntries(result.value as BundleFact[], live.value as LiveFact[])
  }
  ctx.slots.inject('plugins.tab', () => ctx.slots.register({
    name: 'plugins.tab', id: 'category-view', order: 11, label: () => t('groupedTab'), locale: NS, inject: () => ({ list }),
  }, GroupedInventoryTab))
}
