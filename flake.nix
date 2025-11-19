{
  description = "VSCode Extension for Verilog/SystemVerilog Module Hierarchy Viewer";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
    flake-utils.url = "github:numtide/flake-utils";
  };

  outputs = { self, nixpkgs, flake-utils }:
    flake-utils.lib.eachDefaultSystem (system:
      let
        pkgs = nixpkgs.legacyPackages.${system};
      in
      {
        devShells.default = pkgs.mkShell {
          buildInputs = with pkgs; [
            # Node.js and package manager
            nodejs_20
            nodePackages.npm
            
            # TypeScript and development tools
            nodePackages.typescript
            nodePackages.typescript-language-server
            
            # VSCode extension tools (vsce will be installed via npm)
            
            # Build tools
            esbuild
            
            # Git for version control
            git
          ];

          shellHook = ''
            echo "🚀 VSCode Extension Development Environment"
            echo "Node.js version: $(node --version)"
            echo "npm version: $(npm --version)"
            echo "TypeScript version: $(tsc --version)"
            echo ""
            echo "Available commands:"
            echo "  npm install          - Install dependencies"
            echo "  npm run compile      - Compile TypeScript"
            echo "  npm run watch        - Watch and compile"
            echo "  npm test             - Run tests"
            echo "  vsce package         - Package extension"
            echo ""
          '';
        };
      }
    );
}
