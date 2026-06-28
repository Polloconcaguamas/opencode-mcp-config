#!/bin/bash
# Script de Instalación Automática - Termux (Android)
# Uso: ./install-termux.sh

echo "🚀 Instalando configuración MCP para OpenCode (Termux)..."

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
    pkg install nodejs -y
fi

print_status "Node.js: $(node --version)"

# Verificar npm
if ! command -v npm &> /dev/null; then
    print_warning "npm no encontrado. Instalando..."
    pkg install npm -y
fi

print_status "npm: $(npm --version)"

# Crear directorio de configuración
mkdir -p ~/.config/opencode
print_status "Directorio ~/.config/opencode creado"

# Copiar configuración para Termux
cp opencode-termux.json ~/.config/opencode/opencode.json
print_status "opencode.json (Termux) copiado"

# Hacer scripts ejecutables
chmod +x install.sh install-termux.sh get-refresh-token.js
print_status "Scripts ejecutables"

echo ""
echo "=========================================="
echo "✅ ¡Instalación completada!"
echo "=========================================="
echo ""
echo "📋 MCPs configurados:"
echo "   ✅ context7 (documentación)"
echo "   ✅ notion (notas)"
echo "   ✅ github (repositorios)"
echo "   ✅ filesystem (archivos)"
echo "   ✅ memory (memoria)"
echo "   ✅ google-calendar (calendario)"
echo "   ✅ google-tasks (tareas)"
echo ""
echo "🚀 Para usar:"
echo "   opencode"
echo ""
echo "📋 Para verificar MCPs:"
echo "   /mcp"
echo ""
echo "📚 Documentación:"
echo "   https://opencode.ai/docs"
echo ""
