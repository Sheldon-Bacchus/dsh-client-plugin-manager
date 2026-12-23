# DSH 插件分类视图 · Desktop rc.4

此分支基于 [mccxs/dsh-client-plugin-manager](https://github.com/mccxs/dsh-client-plugin-manager)，复用其分组视图；仅新增分类标签，不替换或迁移原插件。

## 使用

1. 在 DSH Desktop 0.3.0-rc.4 打开 **插件 → 已安装 → 添加插件**。
2. 粘贴安装包 `.tgz` 的绝对路径，按官方页面提示安装并启用。不要解压到现有插件目录。
3. 打开 **插件 → 按类别**。三组优先，其余按用途归类，未知项在「其他 / 未分类」。每项打开原插件详情；启停、设置和更新继续在原页面操作。
4. 支持组内按推荐、名称或来源排序，以及搜索、收起、刷新和导出 JSON。导出仅含安全字段，不包含安装原路径、配置和凭据。
5. 来源标签和安装方式是两回事：本地文件不一定是修改版；未核实标「来源待核实」。
6. 不需要时，从原插件页关闭或卸载 `dsh-plugin-category-view`；无需改其他插件。

本项目不读取账户或记忆，不做安装、启停或更新的写操作，不修改加载顺序。启用状态不代表运行状态。

## 从派生仓构建

```sh
npm ci
npm run build
npm test
node scripts/check-package.mjs
npm pack --ignore-scripts
```

此分支不启用上游的市场标签。保留上游仓库中的原始代码及清单所声明的 MIT 标记；在对外发布衍生包前确认上游许可文件。
