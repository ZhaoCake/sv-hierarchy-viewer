import * as fs from 'fs';
import * as path from 'path';
import {
  ModuleDefinition,
  ModuleInstance,
  MacroDefinition,
  ParseResult,
  ParseError,
  PortDefinition,
  ParameterDefinition
} from './types';

/**
 * Parser for Verilog and SystemVerilog files
 */
export class VerilogParser {
  private macros: Map<string, MacroDefinition> = new Map();

  /**
   * Parse a Verilog/SystemVerilog file
   */
  async parseFile(filePath: string): Promise<ParseResult> {
    const result: ParseResult = {
      filePath,
      modules: [],
      instances: new Map(),
      macros: [],
      errors: []
    };

    try {
      const content = await fs.promises.readFile(filePath, 'utf-8');
      const processedContent = this.preprocessContent(content, filePath, result);
      
      this.parseModules(processedContent, filePath, result);
      this.parseInstances(processedContent, result);
      
    } catch (error) {
      result.errors.push({
        message: `Failed to parse file: ${error}`,
        filePath,
        line: 0,
        severity: 'error'
      });
    }

    return result;
  }

  /**
   * Preprocess content: remove comments and handle macros
   */
  private preprocessContent(content: string, filePath: string, result: ParseResult): string {
    // Remove single-line comments
    content = content.replace(/\/\/.*$/gm, '');
    
    // Remove multi-line comments
    content = content.replace(/\/\*[\s\S]*?\*\//g, '');

    // Extract and store macro definitions
    const macroRegex = /`define\s+(\w+)(?:\s+(.*))?$/gm;
    let match;
    const lines = content.split('\n');
    
    while ((match = macroRegex.exec(content)) !== null) {
      const macroName = match[1];
      const macroValue = match[2]?.trim() || '';
      const line = content.substring(0, match.index).split('\n').length;
      
      const macro: MacroDefinition = {
        name: macroName,
        value: macroValue,
        filePath,
        line
      };
      
      this.macros.set(macroName, macro);
      result.macros.push(macro);
    }

    // Replace macro usages with their values
    for (const [name, macro] of this.macros) {
      const macroUsageRegex = new RegExp(`\`${name}\\b`, 'g');
      content = content.replace(macroUsageRegex, macro.value);
    }

    return content;
  }

  /**
   * Parse module definitions
   */
  private parseModules(content: string, filePath: string, result: ParseResult): void {
    // Match module declarations: module <name> #(...) (...);
    const moduleRegex = /\bmodule\s+(\w+)\s*(?:#\s*\(([\s\S]*?)\))?\s*\(([\s\S]*?)\)\s*;/g;
    let match;

    while ((match = moduleRegex.exec(content)) !== null) {
      const moduleName = match[1];
      const parametersStr = match[2] || '';
      const portsStr = match[3] || '';
      
      const line = content.substring(0, match.index).split('\n').length;
      const column = match.index - content.lastIndexOf('\n', match.index);

      const module: ModuleDefinition = {
        name: moduleName,
        filePath,
        line,
        column,
        ports: this.parsePorts(portsStr),
        parameters: this.parseParameters(parametersStr)
      };

      result.modules.push(module);
    }
  }

  /**
   * Parse port definitions
   */
  private parsePorts(portsStr: string): PortDefinition[] {
    const ports: PortDefinition[] = [];
    
    // Match port declarations: input/output/inout [width] name
    const portRegex = /\b(input|output|inout)\s+(?:\[\s*(.+?)\s*\])?\s*(\w+)/g;
    let match;

    while ((match = portRegex.exec(portsStr)) !== null) {
      ports.push({
        name: match[3],
        direction: match[1] as 'input' | 'output' | 'inout',
        width: match[2]
      });
    }

    return ports;
  }

  /**
   * Parse parameter definitions
   */
  private parseParameters(parametersStr: string): ParameterDefinition[] {
    const parameters: ParameterDefinition[] = [];
    
    // Match parameter declarations: parameter NAME = VALUE
    const paramRegex = /\b(parameter|localparam)\s+(\w+)\s*=\s*([^,)]+)/g;
    let match;

    while ((match = paramRegex.exec(parametersStr)) !== null) {
      parameters.push({
        name: match[2],
        value: match[3].trim(),
        isLocal: match[1] === 'localparam'
      });
    }

    return parameters;
  }

  /**
   * Parse module instantiations
   */
  private parseInstances(content: string, result: ParseResult): void {
    // Match module instantiations: <module_name> #(...) <instance_name> (...);
    const instanceRegex = /\b(\w+)\s+(?:#\s*\([^)]*\)\s+)?(\w+)\s*\([^;]*\)\s*;/g;
    let match;

    // Get all module names for validation
    const moduleNames = new Set(result.modules.map(m => m.name));
    
    // Also check for common Verilog keywords to avoid false positives
    const keywords = new Set([
      'assign', 'always', 'initial', 'begin', 'end', 'if', 'else', 
      'case', 'endcase', 'for', 'while', 'generate', 'endgenerate'
    ]);

    while ((match = instanceRegex.exec(content)) !== null) {
      const moduleName = match[1];
      const instanceName = match[2];
      
      // Skip if it's a keyword or primitive gate
      if (keywords.has(moduleName) || this.isPrimitiveGate(moduleName)) {
        continue;
      }

      const line = content.substring(0, match.index).split('\n').length;
      const column = match.index - content.lastIndexOf('\n', match.index);

      const instance: ModuleInstance = {
        instanceName,
        moduleName,
        line,
        column
      };

      // Find which module contains this instance
      const containingModule = this.findContainingModule(content, match.index, result.modules);
      if (containingModule) {
        if (!result.instances.has(containingModule.name)) {
          result.instances.set(containingModule.name, []);
        }
        result.instances.get(containingModule.name)!.push(instance);
      }
    }
  }

  /**
   * Check if a name is a Verilog primitive gate
   */
  private isPrimitiveGate(name: string): boolean {
    const primitives = new Set([
      'and', 'nand', 'or', 'nor', 'xor', 'xnor', 'buf', 'not',
      'bufif0', 'bufif1', 'notif0', 'notif1', 'pullup', 'pulldown'
    ]);
    return primitives.has(name);
  }

  /**
   * Find which module contains an instance at a given position
   */
  private findContainingModule(
    content: string, 
    position: number, 
    modules: ModuleDefinition[]
  ): ModuleDefinition | null {
    const beforePosition = content.substring(0, position);
    
    // Find the last module declaration before this position
    let lastModule: ModuleDefinition | null = null;
    let lastModulePos = -1;

    for (const module of modules) {
      const moduleRegex = new RegExp(`\\bmodule\\s+${module.name}\\b`);
      const match = moduleRegex.exec(content);
      
      if (match && match.index < position && match.index > lastModulePos) {
        lastModule = module;
        lastModulePos = match.index;
      }
    }

    return lastModule;
  }

  /**
   * Clear cached macros
   */
  clearMacros(): void {
    this.macros.clear();
  }

  /**
   * Get all cached macros
   */
  getMacros(): Map<string, MacroDefinition> {
    return new Map(this.macros);
  }
}
