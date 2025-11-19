import { ModuleDefinition, ModuleInstance } from '../parser/types';

/**
 * Represents a node in the module hierarchy tree
 */
export interface HierarchyNode {
  moduleName: string;
  instanceName: string;
  definition?: ModuleDefinition;
  children: HierarchyNode[];
  parent?: HierarchyNode;
}

/**
 * Module information for quick lookup
 */
export interface ModuleInfo {
  definition: ModuleDefinition;
  instances: ModuleInstance[];
}

/**
 * Result of building the hierarchy
 */
export interface HierarchyResult {
  roots: HierarchyNode[];
  allModules: Map<string, ModuleInfo>;
  unresolvedModules: Set<string>;
}
