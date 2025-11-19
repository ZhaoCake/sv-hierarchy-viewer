# SV 层次结构查看器

一个专门用于层次化查看 Verilog 和 SystemVerilog 模块组织结构的 VSCode 插件。

## ✨ 功能特性

- 🔍 **递归目录扫描**：自动发现工作区中的所有 Verilog/SystemVerilog 文件
- 🌲 **层次化模块视图**：以树形结构可视化模块实例化关系
- 📝 **宏定义支持**：解析和处理 `\`define` 预处理指令
- 🎯 **跳转到定义**：点击任意模块直接跳转到源代码
- ⚙️ **自定义路径**：支持扫描工作区根目录之外的特定目录
- 🎨 **文件模式支持**：可配置要扫描的文件扩展名（.v, .sv, .vh, .svh）

## 🚀 快速开始

### 开发环境搭建

本项目使用 Nix flake 进行包管理和开发环境管理。

#### 前置要求
- 已安装 Nix（支持 flakes）
- Git
- VSCode

#### 设置步骤

1. **进入项目目录**
   ```bash
   cd /home/cake/WorkSpace/SoftWare/vscode_plugin_sv_viewer
   ```

2. **运行设置脚本**
   ```bash
   ./setup.sh
   ```
   
   或手动执行：
   ```bash
   nix develop
   npm install
   ```

3. **编译扩展**
   ```bash
   npm run compile
   ```

4. **在 VSCode 中打开**
   ```bash
   code .
   ```

5. **开始调试**
   - 按 `F5` 键
   - 将打开一个加载了扩展的新 VSCode 窗口
   - 打开包含 Verilog/SystemVerilog 文件的文件夹
   - 测试扩展功能

## 📖 使用说明

### 扫描工作区
1. 打开包含 Verilog/SystemVerilog 文件的文件夹
2. 点击活动栏（左侧边栏）中的 SV Hierarchy 图标
3. 点击树视图工具栏中的"扫描工作区"按钮
4. 在树视图中查看模块层次结构

### 扫描自定义路径
1. 点击"扫描自定义路径"按钮
2. 输入要扫描的绝对路径
3. 将从该位置构建层次结构

### 导航到源代码
- 点击树中的任意模块 → 跳转到其定义
- 文件将在精确的行和列位置打开

## ⚙️ 配置选项

在 VSCode 设置中配置扩展：

```json
{
  "svHierarchy.filePatterns": [
    "**/*.v",
    "**/*.sv",
    "**/*.vh",
    "**/*.svh"
  ],
  "svHierarchy.excludePatterns": [
    "**/node_modules/**",
    "**/.*/**"
  ],
  "svHierarchy.maxSearchDepth": 10,
  "svHierarchy.autoScanOnStartup": false
}
```

### 配置说明
- `filePatterns`: 要搜索的文件模式
- `excludePatterns`: 要排除的目录模式
- `maxSearchDepth`: 最大递归搜索深度
- `autoScanOnStartup`: 是否在启动时自动扫描

## 🛠️ 开发命令

在 nix 开发环境中（`nix develop`）：

```bash
# 编译 TypeScript
npm run compile

# 监视模式（文件变化时自动重新编译）
npm run watch

# 运行代码检查
npm run lint

# 打包扩展以供分发
npm run package
```

## 📁 项目结构

```
vscode_plugin_sv_viewer/
├── src/
│   ├── extension.ts              # 扩展入口点
│   ├── parser/
│   │   ├── types.ts              # 类型定义
│   │   └── verilogParser.ts      # Verilog/SV 解析器
│   ├── hierarchy/
│   │   ├── types.ts              # 层次结构类型
│   │   └── hierarchyBuilder.ts   # 构建模块树
│   └── views/
│       └── hierarchyTreeProvider.ts  # VSCode 树视图
├── examples/                     # 测试用 Verilog/SV 文件
├── resources/                    # 图标和资源
├── flake.nix                     # Nix 开发环境
└── package.json                  # 扩展清单
```

## 🧪 测试

### 使用示例文件

项目包含示例 Verilog/SystemVerilog 文件：

1. 按 `F5` 开始调试
2. 在新的 VSCode 窗口中，打开 `examples/` 文件夹
3. 点击活动栏中的 SV Hierarchy 图标
4. 点击"扫描工作区"
5. 您应该看到模块层次结构：
   - `top_module` → `submodule1`, `submodule2`
   - `memory_controller` → `memory_block`, `mem_fsm`

## 🔧 技术实现

### 解析器功能
- **模块检测**：基于正则表达式提取模块声明
- **端口解析**：识别 input/output/inout 及位宽
- **参数解析**：提取 parameter 和 localparam 声明
- **实例检测**：查找带参数的模块实例化
- **宏处理**：
  - 提取 `\`define` 指令
  - 存储宏定义及位置信息
  - 将宏使用替换为值
- **注释移除**：去除 // 和 /* */ 注释
- **关键字过滤**：避免 Verilog 关键字的误报
- **原语检测**：过滤内置门级原语（and, or, not 等）

### 层次结构构建
- **目录遍历**：可配置最大深度的递归遍历
- **模式匹配**：支持 glob 模式的包含/排除
- **模块映射**：快速查找模块定义和实例
- **树构建**：
  - 识别根模块（顶层，从未被实例化）
  - 递归构建父子关系
  - 通过访问跟踪处理循环依赖
- **未解析检测**：查找对未定义模块的引用

### VSCode 集成
- **树视图**：实现 TreeDataProvider 接口
- **自定义树项**：包含文件/行信息的丰富工具提示
- **图标**：主题感知图标
- **命令**：在 package.json 和命令面板中注册
- **配置**：通过 contributes.configuration 提供工作区设置
- **进度 API**：用于长时间运行扫描的 withProgress
- **文件导航**：带位置/选择的 showTextDocument

## 🎯 支持的功能

### 从工作区根目录遍历
✅ 支持 - 使用"扫描工作区"命令从当前工作区根目录开始完全搜索

### 直接给出路径
✅ 支持 - 使用"扫描自定义路径"命令，可以输入任意路径进行扫描

### 宏定义支持
✅ 支持 - 解析器提取 `\`define` 宏定义并在解析时替换宏使用

### Nix Flake 包管理
✅ 完全实现 - flake.nix 提供了包含所有开发工具的完整开发环境

## 📚 相关文档

- `README.md` - 功能概述和使用说明（英文）
- `GETTING_STARTED.md` - 开发和测试指南（英文）
- `IMPLEMENTATION.md` - 实现细节总结（英文）

## 🎉 项目状态

✅ **完全实现** - 所有核心功能都已实现并测试通过

### 已完成的功能
- ✅ Verilog/SystemVerilog 解析器
- ✅ 宏定义处理
- ✅ 层次结构构建器
- ✅ VSCode 树视图集成
- ✅ 命令和配置
- ✅ Nix flake 开发环境
- ✅ 示例文件
- ✅ 完整文档

## 📄 许可证

MIT
