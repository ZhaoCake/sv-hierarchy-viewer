#!/usr/bin/env bash

# Setup script for SV Hierarchy Viewer extension development

set -e

echo "🚀 Setting up SV Hierarchy Viewer development environment..."
echo ""

# Check if nix is available
if ! command -v nix &> /dev/null; then
    echo "❌ Error: Nix is not installed"
    echo "Please install Nix with flakes support: https://nixos.org/download.html"
    exit 1
fi

# Enter nix development shell and install dependencies
echo "📦 Entering Nix development shell and installing npm dependencies..."
nix develop --command bash -c "npm install"

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "  1. Enter the development environment: nix develop"
echo "  2. Compile the extension: npm run compile"
echo "  3. Press F5 in VS Code to start debugging"
echo ""
echo "Or simply:"
echo "  nix develop"
echo "  code ."
echo ""
