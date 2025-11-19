# Getting Started with SV Hierarchy Viewer

A quick guide to start using and developing the SV Hierarchy Viewer VSCode extension.

## 🚀 Quick Start for Users

### Installation (Future - after publishing)
1. Open VSCode
2. Go to Extensions (Ctrl+Shift+X)
3. Search for "SV Hierarchy Viewer"
4. Click Install

### Usage
1. Open a workspace/folder containing Verilog/SystemVerilog files
2. Click the SV Hierarchy icon in the activity bar (left sidebar)
3. Click "Scan Workspace" button in the tree view toolbar
4. Explore your module hierarchy in the tree view
5. Click any module to jump to its definition

## 🛠️ Development Setup

### Prerequisites
- Nix with flakes support enabled
- Git
- VSCode

### Setup Steps

1. **Clone/Navigate to the project**
   ```bash
   cd /home/cake/WorkSpace/SoftWare/vscode_plugin_sv_viewer
   ```

2. **Run the setup script**
   ```bash
   ./setup.sh
   ```
   
   Or manually:
   ```bash
   nix develop
   npm install
   ```

3. **Compile the extension**
   ```bash
   npm run compile
   ```

4. **Open in VSCode**
   ```bash
   code .
   ```

5. **Start debugging**
   - Press `F5` in VSCode
   - A new VSCode window will open with the extension loaded
   - Open a folder with Verilog/SystemVerilog files
   - Test the extension features

## 📝 Development Commands

Inside the nix development shell (`nix develop`):

```bash
# Compile TypeScript
npm run compile

# Watch mode (auto-recompile on changes)
npm run watch

# Run linter
npm run lint

# Package extension for distribution
npm run package
```

## 🧪 Testing the Extension

### Using Example Files

The project includes example Verilog/SystemVerilog files:

1. Press `F5` to start debugging
2. In the new VSCode window, open the `examples/` folder
3. Click the SV Hierarchy icon in the activity bar
4. Click "Scan Workspace"
5. You should see the module hierarchy:
   - `top_module` → `submodule1`, `submodule2`
   - `memory_controller` → `memory_block`, `mem_fsm`

### Testing Custom Paths

1. Click "Scan Custom Path" in the tree view
2. Enter a path to your Verilog/SystemVerilog project
3. The hierarchy will be built from that location

## 🎨 Features Demonstration

### Module Hierarchy View
- **Top-level modules** (never instantiated) appear as roots
- **Instances** are shown as children with their instance names
- **Module type** is shown in the description
- **File location** is shown in the tooltip

### Navigation
- Click any module to jump to its definition
- Line number and file path are stored for each module

### Macro Support
The parser handles `\`define` directives:
```verilog
`define DATA_WIDTH 16
input logic [`DATA_WIDTH-1:0] data;  // Resolved to [15:0]
```

### Configuration
Access settings via VSCode preferences:
- File patterns to scan
- Exclude patterns
- Maximum search depth
- Auto-scan on startup

## 🐛 Debugging Tips

### Enable Watch Mode
Run `npm run watch` in a terminal to auto-compile on file changes.

### View Console Output
In the debug VSCode window:
- Press `Ctrl+Shift+I` to open DevTools
- Check the Console tab for log messages
- Look for parse errors or warnings

### Check Parse Results
After scanning, the extension logs:
- Number of modules found
- Number of root modules
- Unresolved module references (if any)

## 📚 Project Structure

```
vscode_plugin_sv_viewer/
├── src/
│   ├── extension.ts              # Extension entry point
│   ├── parser/
│   │   ├── types.ts              # Type definitions
│   │   └── verilogParser.ts      # Verilog/SV parser
│   ├── hierarchy/
│   │   ├── types.ts              # Hierarchy types
│   │   └── hierarchyBuilder.ts   # Builds module tree
│   └── views/
│       └── hierarchyTreeProvider.ts  # VSCode tree view
├── examples/                     # Test Verilog/SV files
├── resources/                    # Icons and assets
├── flake.nix                     # Nix development environment
└── package.json                  # Extension manifest

```

## 🔧 Common Issues

### "Cannot find module 'vscode'"
Run `npm install` to install dependencies.

### Compilation Errors
Ensure you're in the nix development shell: `nix develop`

### Extension Not Loading
Check that `out/extension.js` exists after compilation.

## 📦 Packaging for Distribution

```bash
# Install vsce if not already
npm install -g @vscode/vsce

# Package the extension
npm run package

# This creates sv-hierarchy-viewer-0.1.0.vsix
```

Install the .vsix file:
1. Open VSCode
2. Extensions view → "..." menu → "Install from VSIX..."
3. Select the .vsix file

## 🤝 Contributing

1. Make changes to TypeScript files in `src/`
2. Run `npm run compile` or `npm run watch`
3. Test with `F5` debugging
4. Commit changes with descriptive messages

## 📄 License

MIT
