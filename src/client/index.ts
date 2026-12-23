import type { ClientContext } from '@deepseek-ai/dsh-client-runtime/client'
import { GroupedInventoryTab } from './GroupedInventoryTab.tsx'
import { zh, en, type PluginInventoryLocaleKey } from './locales.ts'
import { categorizedEntries, type BundleFact, type LiveFact, type CategoryEntry } from './plugin-groups.ts'
export const NS = 'plugins.categoryView'
declare module '@deepseek-ai/dsh-client-ui-slots' { interface LocaleNamespaceMap { 'plugins.categoryView': PluginInventoryLocaleKey } }
export const inject = ['slots', 'locale', 'remote', 'remote.pluginManager']
export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'plugin-category-view: dictionaries')
  const t = ctx.locale.bind(NS)
  const list = async () => {
    const [result, live] = await Promise.all([ctx.remote.pluginManager.listBundles({}), ctx.remote.pluginManager.listPlugins()])
    if (!result.ok || !Array.isArray(result.value) || !live.ok || !Array.isArray(live.value)) throw new Error('Cannot read installed plugin bundles')
    const entries = categorizedEntries(result.value as BundleFact[], live.value as LiveFact[])
    const cards = ctx.slots.entries('plugins.item').flatMap(({options}): CategoryEntry[] => {
      if (!options.id) return []
      let title: string | undefined
      try { title = typeof options.label === 'function' ? options.label() : options.label } catch { /* Preserve the card by id. */ }
      const key = `official-item:${options.id}`
      return [{officialItemId:options.id,entryId:key,moduleName:key,title:title || options.id,group:'official', enabled:false,origin:'unknown',installKind:'builtin',problem:false}]
    })
    return [...entries, ...cards]
  }
  const subscribe = (listener: () => void): (() => void) => {
    const offChange = ctx.remote.$on('plugin-manager/changed', listener)
    const offReset = ctx.on('connection/reset', listener)
    const offItems = ctx.slots.subscribe('plugins.item', listener)
    const offLocale = ctx.locale.subscribe(listener)
    return () => { offLocale(); offItems(); offReset(); offChange() }
  }
  ctx.slots.inject('plugins.tab', () => ctx.slots.register({
    name: 'plugins.tab', id: 'category-view', order: 11, label: () => t('groupedTab'), locale: NS, inject: () => ({ list, subscribe, openOfficial: (id: string) => ctx.get('pluginNavigation')?.openItem(id) }),
  }, GroupedInventoryTab))
}
