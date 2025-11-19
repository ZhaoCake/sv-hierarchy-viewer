import * as vscode from 'vscode';
import * as path from 'path';
import { HierarchyBuilder } from './hierarchy/hierarchyBuilder';
import { HierarchyTreeProvider } from './views/hierarchyTreeProvider';
import { HierarchyNode } from './hierarchy/types';

/**
 * Extension activation
 */
export function activate(context: vscode.ExtensionContext) {
  console.log('SV Hierarchy Viewer is now active');

  const hierarchyBuilder = new HierarchyBuilder();
  const treeProvider = new HierarchyTreeProvider();

  // Register tree view
  const treeView = vscode.window.createTreeView('svHierarchyView', {
    treeDataProvider: treeProvider,
    showCollapseAll: true
  });

  context.subscriptions.push(treeView);

  // Register commands
  
  // Scan workspace
  const scanWorkspaceCmd = vscode.commands.registerCommand('svHierarchy.scanWorkspace', async () => {
    const workspaceFolders = vscode.workspace.workspaceFolders;
    
    if (!workspaceFolders || workspaceFolders.length === 0) {
      vscode.window.showErrorMessage('No workspace folder is open');
      return;
    }

    await scanPath(workspaceFolders[0].uri.fsPath, hierarchyBuilder, treeProvider);
  });

  // Scan custom path
  const scanCustomPathCmd = vscode.commands.registerCommand('svHierarchy.scanCustomPath', async () => {
    const inputPath = await vscode.window.showInputBox({
      prompt: 'Enter the path to scan for Verilog/SystemVerilog files',
      placeHolder: '/path/to/your/verilog/project',
      validateInput: (value) => {
        if (!value) {
          return 'Path cannot be empty';
        }
        return null;
      }
    });

    if (inputPath) {
      await scanPath(inputPath, hierarchyBuilder, treeProvider);
    }
  });

  // Refresh view
  const refreshViewCmd = vscode.commands.registerCommand('svHierarchy.refreshView', async () => {
    const workspaceFolders = vscode.workspace.workspaceFolders;
    
    if (!workspaceFolders || workspaceFolders.length === 0) {
      vscode.window.showErrorMessage('No workspace folder is open');
      return;
    }

    await scanPath(workspaceFolders[0].uri.fsPath, hierarchyBuilder, treeProvider);
  });

  // Go to definition
  const goToDefinitionCmd = vscode.commands.registerCommand(
    'svHierarchy.goToDefinition',
    async (node: HierarchyNode) => {
      if (!node.definition) {
        vscode.window.showWarningMessage(`Definition not found for module: ${node.moduleName}`);
        return;
      }

      const uri = vscode.Uri.file(node.definition.filePath);
      const position = new vscode.Position(node.definition.line - 1, node.definition.column);
      const range = new vscode.Range(position, position);

      await vscode.window.showTextDocument(uri, {
        selection: range,
        preview: false
      });
    }
  );

  context.subscriptions.push(
    scanWorkspaceCmd,
    scanCustomPathCmd,
    refreshViewCmd,
    goToDefinitionCmd
  );

  // Auto-scan on startup if configured
  const config = vscode.workspace.getConfiguration('svHierarchy');
  if (config.get<boolean>('autoScanOnStartup', false)) {
    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (workspaceFolders && workspaceFolders.length > 0) {
      scanPath(workspaceFolders[0].uri.fsPath, hierarchyBuilder, treeProvider);
    }
  }
}

/**
 * Scan a path and update the tree view
 */
async function scanPath(
  scanPath: string,
  hierarchyBuilder: HierarchyBuilder,
  treeProvider: HierarchyTreeProvider
): Promise<void> {
  const config = vscode.workspace.getConfiguration('svHierarchy');
  const filePatterns = config.get<string[]>('filePatterns', ['**/*.v', '**/*.sv', '**/*.vh', '**/*.svh']);
  const excludePatterns = config.get<string[]>('excludePatterns', ['**/node_modules/**', '**/.*/**']);
  const maxDepth = config.get<number>('maxSearchDepth', 10);

  await vscode.window.withProgress(
    {
      location: vscode.ProgressLocation.Notification,
      title: 'Scanning Verilog/SystemVerilog files...',
      cancellable: false
    },
    async (progress) => {
      try {
        progress.report({ message: 'Finding files...' });
        
        const result = await hierarchyBuilder.scanDirectory(
          scanPath,
          filePatterns,
          excludePatterns,
          maxDepth
        );

        progress.report({ message: 'Building hierarchy...' });
        
        treeProvider.updateHierarchy(result);

        // Show summary
        const totalModules = result.allModules.size;
        const rootModules = result.roots.length;
        const unresolvedCount = result.unresolvedModules.size;

        let message = `Found ${totalModules} modules (${rootModules} root modules)`;
        
        if (unresolvedCount > 0) {
          message += `. Warning: ${unresolvedCount} unresolved module references`;
        }

        vscode.window.showInformationMessage(message);

        // Log parse errors if any
        const parseResults = hierarchyBuilder.getParseResults();
        const errors = parseResults.flatMap(r => r.errors);
        
        if (errors.length > 0) {
          console.warn('Parse errors:', errors);
        }

      } catch (error) {
        vscode.window.showErrorMessage(`Failed to scan path: ${error}`);
        console.error('Scan error:', error);
      }
    }
  );
}

/**
 * Extension deactivation
 */
export function deactivate() {
  console.log('SV Hierarchy Viewer is now deactivated');
}
