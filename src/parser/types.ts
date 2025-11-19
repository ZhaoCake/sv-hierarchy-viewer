/**
 * Represents a parsed Verilog/SystemVerilog module
 */
export interface ModuleDefinition {
  name: string;
  filePath: string;
  line: number;
  column: number;
  ports: PortDefinition[];
  parameters: ParameterDefinition[];
}

/**
 * Represents a module instantiation within another module
 */
export interface ModuleInstance {
  instanceName: string;
  moduleName: string;
  line: number;
  column: number;
}

/**
 * Represents a port declaration
 */
export interface PortDefinition {
  name: string;
  direction: 'input' | 'output' | 'inout';
  width?: string;
}

/**
 * Represents a parameter/localparam declaration
 */
export interface ParameterDefinition {
  name: string;
  value?: string;
  isLocal: boolean;
}

/**
 * Represents a macro definition (`define)
 */
export interface MacroDefinition {
  name: string;
  value: string;
  filePath: string;
  line: number;
}

/**
 * Result of parsing a single file
 */
export interface ParseResult {
  filePath: string;
  modules: ModuleDefinition[];
  instances: Map<string, ModuleInstance[]>; // key: module name containing instances
  macros: MacroDefinition[];
  errors: ParseError[];
}

/**
 * Parse error information
 */
export interface ParseError {
  message: string;
  filePath: string;
  line: number;
  severity: 'error' | 'warning';
}
