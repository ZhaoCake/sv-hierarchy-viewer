import * as fs from 'fs';
import * as path from 'path';
import * as vscode from 'vscode';
import { VerilogParser } from '../parser/verilogParser';
import { ModuleDefinition, ModuleInstance, ParseResult } from '../parser/types';
import { HierarchyNode, HierarchyResult, ModuleInfo } from './types';

/**
 * Builds and manages the module hierarchy
 */
export class HierarchyBuilder {
  private parser: VerilogParser;
  private allModules: Map<string, ModuleInfo> = new Map();
  private parseResults: ParseResult[] = [];

  constructor() {
    this.parser = new VerilogParser();
  }

  /**
   * Scan a directory and build the module hierarchy
   */
  async scanDirectory(
    rootPath: string,
    filePatterns: string[] = ['**/*.v', '**/*.sv', '**/*.vh', '**/*.svh'],
    excludePatterns: string[] = ['**/node_modules/**', '**/.*/**'],
    maxDepth: number = 10
  ): Promise<HierarchyResult> {
    // Reset state
    this.allModules.clear();
    this.parseResults = [];
    this.parser.clearMacros();

    // Find all Verilog/SystemVerilog files
    const files = await this.findFiles(rootPath, filePatterns, excludePatterns, maxDepth);
    
    // Parse all files
    await this.parseFiles(files);

    // Build module information map
    this.buildModuleMap();

    // Build hierarchy tree
    const roots = this.buildHierarchyTree();

    // Find unresolved modules
    const unresolvedModules = this.findUnresolvedModules();

    return {
      roots,
      allModules: this.allModules,
      unresolvedModules
    };
  }

  /**
   * Find all matching files in a directory
   */
  private async findFiles(
    rootPath: string,
    patterns: string[],
    excludePatterns: string[],
    maxDepth: number
  ): Promise<string[]> {
    const files: string[] = [];
    
    const traverse = async (currentPath: string, depth: number) => {
      if (depth > maxDepth) {
        return;
      }

      try {
        const entries = await fs.promises.readdir(currentPath, { withFileTypes: true });

        for (const entry of entries) {
          const fullPath = path.join(currentPath, entry.name);
          const relativePath = path.relative(rootPath, fullPath);

          // Check exclude patterns
          if (this.matchesPatterns(relativePath, excludePatterns)) {
            continue;
          }

          if (entry.isDirectory()) {
            await traverse(fullPath, depth + 1);
          } else if (entry.isFile()) {
            // Check include patterns
            if (this.matchesPatterns(relativePath, patterns)) {
              files.push(fullPath);
            }
          }
        }
      } catch (error) {
        console.error(`Error reading directory ${currentPath}:`, error);
      }
    };

    await traverse(rootPath, 0);
    return files;
  }

  /**
   * Check if a path matches any of the given patterns
   */
  private matchesPatterns(filePath: string, patterns: string[]): boolean {
    for (const pattern of patterns) {
      // Convert glob pattern to regex
      const regexPattern = pattern
        .replace(/\./g, '\\.')
        .replace(/\*\*/g, '.*')
        .replace(/\*/g, '[^/]*')
        .replace(/\?/g, '.');
      
      const regex = new RegExp(`^${regexPattern}$`);
      if (regex.test(filePath)) {
        return true;
      }
    }
    return false;
  }

  /**
   * Parse all files
   */
  private async parseFiles(files: string[]): Promise<void> {
    const parsePromises = files.map(file => this.parser.parseFile(file));
    this.parseResults = await Promise.all(parsePromises);
  }

  /**
   * Build the module information map
   */
  private buildModuleMap(): void {
    for (const result of this.parseResults) {
      for (const module of result.modules) {
        const instances = result.instances.get(module.name) || [];
        
        this.allModules.set(module.name, {
          definition: module,
          instances
        });
      }
    }
  }

  /**
   * Build the hierarchy tree
   */
  private buildHierarchyTree(): HierarchyNode[] {
    const allInstantiatedModules = new Set<string>();
    
    // Collect all module names that are instantiated
    for (const moduleInfo of this.allModules.values()) {
      for (const instance of moduleInfo.instances) {
        allInstantiatedModules.add(instance.moduleName);
      }
    }

    // Root modules are those that are never instantiated
    const rootModules: string[] = [];
    for (const moduleName of this.allModules.keys()) {
      if (!allInstantiatedModules.has(moduleName)) {
        rootModules.push(moduleName);
      }
    }

    // Build tree for each root
    const roots: HierarchyNode[] = [];
    const visited = new Set<string>();

    for (const rootModuleName of rootModules) {
      const rootNode = this.buildNodeTree(rootModuleName, rootModuleName, visited);
      if (rootNode) {
        roots.push(rootNode);
      }
    }

    return roots;
  }

  /**
   * Recursively build a node tree
   */
  private buildNodeTree(
    moduleName: string,
    instanceName: string,
    visited: Set<string>,
    parent?: HierarchyNode
  ): HierarchyNode | null {
    const moduleInfo = this.allModules.get(moduleName);
    
    const node: HierarchyNode = {
      moduleName,
      instanceName,
      definition: moduleInfo?.definition,
      children: [],
      parent
    };

    // Prevent infinite recursion (circular dependencies)
    const nodeKey = `${moduleName}:${instanceName}`;
    if (visited.has(nodeKey)) {
      return node; // Return node without children to avoid infinite loop
    }

    visited.add(nodeKey);

    // Add children for each instance
    if (moduleInfo) {
      for (const instance of moduleInfo.instances) {
        const childNode = this.buildNodeTree(
          instance.moduleName,
          instance.instanceName,
          new Set(visited), // Create new set for each branch
          node
        );
        
        if (childNode) {
          node.children.push(childNode);
        }
      }
    }

    return node;
  }

  /**
   * Find modules that are instantiated but not defined
   */
  private findUnresolvedModules(): Set<string> {
    const unresolved = new Set<string>();

    for (const moduleInfo of this.allModules.values()) {
      for (const instance of moduleInfo.instances) {
        if (!this.allModules.has(instance.moduleName)) {
          unresolved.add(instance.moduleName);
        }
      }
    }

    return unresolved;
  }

  /**
   * Get parse results for debugging/reporting
   */
  getParseResults(): ParseResult[] {
    return this.parseResults;
  }

  /**
   * Get all macros collected during parsing
   */
  getMacros() {
    return this.parser.getMacros();
  }
}
