#!/bin/bash
# Script de Instalación - Desktop (CachyOS/Arch/Linux)
# Uso: ./install.sh

echo "🚀 Instalando configuración MCP para OpenCode (Desktop)..."

# Colores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

print_status() { echo -e "${GREEN}✓${NC} $1"; }
print_warning() { echo -e "${YELLOW}⚠${NC} $1"; }
print_info() { echo -e "${BLUE}ℹ${NC} $1"; }

# Verificar Node.js
if ! command -v node &> /dev/null; then
    print_warning "Node.js no encontrado. Instalando..."
    sudo pacman -S nodejs npm --noconfirm
fi

print_status "Node.js: $(node --version)"

# Crear directorio de configuración
mkdir -p ~/.config/opencode
print_status "Directorio ~/.config/opencode creado"

# Copiar configuración
cp opencode.json ~/.config/opencode/opencode.json
print_status "opencode.json copiado"

# Hacer scripts ejecutables
chmod +x install.sh install-termux.sh get-refresh-token.js
print_status "Scripts ejecutables"

echo ""
echo "=========================================="
echo "✅ ¡Instalación completada!"
echo "=========================================="
echo ""
echo "📋 Próximos pasos:"
echo ""
echo "1. Configura tus tokens editando ~/.config/opencode/opencode.json"
echo "   - GitHub token"
echo "   - Google OAuth tokens"
echo "   - Notion token (opcional)"
echo ""
echo "2. Para obtener Google tokens:"
echo "   node get-refresh-token.js"
echo ""
echo "3. Inicia OpenCode:"
echo "   opencode"
echo ""
echo "4. Verifica MCPs:"
echo "   /mcp"
echo ""
echo "📚 Documentación:"
echo "   https://opencode.ai/docs"
echo ""
