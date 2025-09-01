#!/bin/bash
# Install git hooks script

echo "Installing git hooks..."

# Make sure we're in the project root
if [ ! -f "package.json" ]; then
    echo "Error: Please run this script from the project root directory"
    exit 1
fi

# Copy pre-commit hook
cp scripts/git-hooks/pre-commit .git/hooks/pre-commit
chmod +x .git/hooks/pre-commit

echo "✅ Git hooks installed successfully!"
echo "Pre-commit hook is now active and will check only changed files."