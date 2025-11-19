import * as vscode from 'vscode';
import * as path from 'path';
import { HierarchyNode, HierarchyResult } from '../hierarchy/types';

/**
 * Tree item for displaying module hierarchy
 */
export class ModuleTreeItem extends vscode.TreeItem {
  constructor(
    public readonly node: HierarchyNode,
    public readonly collapsibleState: vscode.TreeItemCollapsibleState,
    public readonly command?: vscode.Command
  ) {
    super(node.instanceName, collapsibleState);
    
    this.tooltip = this.buildTooltip();
    this.description = node.moduleName !== node.instanceName ? node.moduleName : undefined;
    this.contextValue = 'moduleNode';
    
    // Set icon based on whether it has children
    if (node.children.length > 0) {
      this.iconPath = new vscode.ThemeIcon('symbol-class');
    } else {
      this.iconPath = new vscode.ThemeIcon('symbol-module');
    }
  }

  private buildTooltip(): string {
    const def = this.node.definition;
    if (!def) {
      return `${this.node.instanceName} : ${this.node.moduleName} (definition not found)`;
    }

    const parts: string[] = [
      `Module: ${this.node.moduleName}`,
      `Instance: ${this.node.instanceName}`,
      `File: ${path.basename(def.filePath)}`,
      `Line: ${def.line}`
    ];

    if (def.ports.length > 0) {
      parts.push(`Ports: ${def.ports.length}`);
    }

    if (def.parameters.length > 0) {
      parts.push(`Parameters: ${def.parameters.length}`);
    }

    return parts.join('\n');
  }
}

/**
 * Tree data provider for module hierarchy view
 */
export class HierarchyTreeProvider implements vscode.TreeDataProvider<HierarchyNode> {
  private _onDidChangeTreeData = new vscode.EventEmitter<HierarchyNode | undefined | null | void>();
  readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

  private hierarchyResult?: HierarchyResult;

  constructor() {}

  /**
   * Update the hierarchy data and refresh the view
   */
  updateHierarchy(result: HierarchyResult): void {
    this.hierarchyResult = result;
    this.refresh();
  }

  /**
   * Clear the hierarchy
   */
  clear(): void {
    this.hierarchyResult = undefined;
    this.refresh();
  }

  /**
   * Refresh the tree view
   */
  refresh(): void {
    this._onDidChangeTreeData.fire();
  }

  /**
   * Get tree item for a node
   */
  getTreeItem(element: HierarchyNode): vscode.TreeItem {
    const hasChildren = element.children.length > 0;
    const collapsibleState = hasChildren
      ? vscode.TreeItemCollapsibleState.Collapsed
      : vscode.TreeItemCollapsibleState.None;

    let command: vscode.Command | undefined;
    if (element.definition) {
      command = {
        command: 'svHierarchy.goToDefinition',
        title: 'Go to Definition',
        arguments: [element]
      };
    }

    return new ModuleTreeItem(element, collapsibleState, command);
  }

  /**
   * Get children of a node
   */
  getChildren(element?: HierarchyNode): Thenable<HierarchyNode[]> {
    if (!this.hierarchyResult) {
      return Promise.resolve([]);
    }

    if (!element) {
      // Return root nodes
      return Promise.resolve(this.hierarchyResult.roots);
    }

    // Return children of the element
    return Promise.resolve(element.children);
  }

  /**
   * Get parent of a node
   */
  getParent(element: HierarchyNode): HierarchyNode | undefined {
    return element.parent;
  }

  /**
   * Get the current hierarchy result
   */
  getHierarchyResult(): HierarchyResult | undefined {
    return this.hierarchyResult;
  }
}
