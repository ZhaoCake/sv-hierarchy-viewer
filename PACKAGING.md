# 打包和发布指南

## 📦 打包成 VSIX 文件

### 方法一：使用 npm 脚本（推荐）

```bash
# 进入 Nix 开发环境
cd /home/cake/WorkSpace/SoftWare/vscode_plugin_sv_viewer
nix develop

# 打包
npm run package
```

这将生成 `sv-hierarchy-viewer-0.1.0.vsix` 文件。

### 方法二：直接使用 vsce 命令

```bash
nix develop
npx @vscode/vsce package
```

### 打包前的准备工作

在正式打包前，建议先修改 `package.json` 中的以下字段：

1. **发布者名称**：
   ```json
   "publisher": "your-publisher-name"  // 改为你的名字或组织名
   ```

2. **版本号**（可选）：
   ```json
   "version": "0.1.0"  // 根据需要调整
   ```

3. **仓库信息**（可选，但推荐）：
   ```json
   "repository": {
     "type": "git",
     "url": "https://github.com/your-username/sv-hierarchy-viewer.git"
   }
   ```

## 🔧 安装 VSIX 文件

### 方法一：通过 VSCode 界面安装

1. 打开 VSCode
2. 按 `Ctrl+Shift+X` 打开扩展视图
3. 点击右上角的 `...` 菜单
4. 选择 "Install from VSIX..."（从 VSIX 安装）
5. 选择生成的 `.vsix` 文件

### 方法二：通过命令行安装

```bash
code --install-extension sv-hierarchy-viewer-0.1.0.vsix
```

## 🌐 发布到 VSCode 市场（可选）

如果你想将扩展发布到 VSCode 官方市场，让所有人都能搜索和安装：

### 1. 创建 Azure DevOps 账号

访问 https://dev.azure.com 创建账号（免费）。

### 2. 创建 Personal Access Token (PAT)

1. 登录 Azure DevOps
2. 点击右上角用户图标 → User settings → Personal access tokens
3. 创建新的 token：
   - Organization: All accessible organizations
   - Scopes: Marketplace → **Manage**
4. 复制生成的 token（只显示一次！）

### 3. 创建发布者账号

```bash
npx @vscode/vsce create-publisher your-publisher-name
```

### 4. 登录

```bash
npx @vscode/vsce login your-publisher-name
# 输入刚才创建的 PAT token
```

### 5. 发布

```bash
npx @vscode/vsce publish
```

发布后，扩展会在几分钟内出现在 VSCode 市场：
https://marketplace.visualstudio.com/vscode

## 📋 打包检查清单

打包前确保：

- [x] 代码已编译：`npm run compile`
- [x] 没有编译错误
- [x] `out/` 目录存在且包含 `.js` 文件
- [ ] 修改 `publisher` 字段为你的名字
- [ ] 添加 `repository` 字段（推荐）
- [ ] 添加 `icon` 字段指向图标文件（推荐）
- [ ] 测试扩展功能正常（按 F5 调试）
- [ ] 更新 README.md 中的使用说明
- [ ] 检查 LICENSE 文件

## 🎯 完整打包流程示例

```bash
# 1. 进入项目目录并进入 Nix 环境
cd /home/cake/WorkSpace/SoftWare/vscode_plugin_sv_viewer
nix develop

# 2. 确保依赖已安装
npm install

# 3. 编译代码
npm run compile

# 4. (可选) 修改 package.json 中的 publisher 字段
# 编辑器中打开 package.json，修改 "publisher": "your-name"

# 5. 打包
npm run package

# 6. 查看生成的文件
ls -lh *.vsix
# 应该看到：sv-hierarchy-viewer-0.1.0.vsix

# 7. 测试安装
code --install-extension sv-hierarchy-viewer-0.1.0.vsix

# 8. (可选) 卸载测试
code --uninstall-extension your-publisher-name.sv-hierarchy-viewer
```

## 🔍 打包后的文件结构

VSIX 文件实际上是一个 ZIP 压缩包，包含：

```
sv-hierarchy-viewer-0.1.0.vsix
├── extension/
│   ├── out/                    # 编译后的 JavaScript
│   ├── resources/              # 资源文件（图标等）
│   ├── package.json            # 扩展清单
│   └── README.md               # 说明文档
└── [Content_Types].xml         # VSIX 元数据
```

可以用解压工具查看内容：
```bash
unzip -l sv-hierarchy-viewer-0.1.0.vsix
```

## 🚨 常见问题

### 1. 打包失败：missing publisher name

**错误信息：**
```
ERROR  Missing publisher name. Learn more: https://code.visualstudio.com/api/working-with-extensions/publishing-extension#publishing-extensions
```

**解决方法：**
在 `package.json` 中添加或修改 `publisher` 字段：
```json
"publisher": "your-name"
```

### 2. 打包失败：missing README

**错误信息：**
```
ERROR  Missing README.md
```

**解决方法：**
确保项目根目录有 `README.md` 文件（已包含）。

### 3. 扩展无法加载

**解决方法：**
- 确保 `out/extension.js` 存在
- 检查 `package.json` 中的 `main` 字段指向正确
- 查看 VSCode 开发者控制台的错误信息

### 4. 图标不显示

**解决方法：**
在 `package.json` 中添加 `icon` 字段：
```json
"icon": "resources/hierarchy-icon.png"
```
（需要准备一个 PNG 格式的图标，至少 128x128 像素）

## 📚 相关资源

- [VSCode 扩展发布文档](https://code.visualstudio.com/api/working-with-extensions/publishing-extension)
- [vsce 工具文档](https://github.com/microsoft/vscode-vsce)
- [VSCode 市场](https://marketplace.visualstudio.com/vscode)

## 🎉 快速命令参考

```bash
# 打包
npm run package

# 安装本地 VSIX
code --install-extension *.vsix

# 卸载
code --uninstall-extension publisher.extension-name

# 发布到市场
npx @vscode/vsce publish

# 查看已安装的扩展
code --list-extensions
```
