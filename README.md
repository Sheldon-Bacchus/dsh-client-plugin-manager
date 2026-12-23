# DSH 插件分类视图 · Desktop rc.4

此分支基于 [mccxs/dsh-client-plugin-manager](https://github.com/mccxs/dsh-client-plugin-manager)，复用其分组视图；仅新增分类标签，不替换或迁移原插件。

## 使用

1. 在 DSH Desktop 0.3.0-rc.4 打开 **插件 → 已安装 → 添加插件**。
2. 粘贴安装包 `.tgz` 的绝对路径，按官方页面提示安装并启用。不要解压到现有插件目录。
3. 打开 **插件 → 按类别**。每项打开原插件详情。原来的启停、设置和更新继续在原页面操作。
4. 不需要时，从原插件页关闭或卸载 `dsh-plugin-category-view`；无需改其他插件。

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
