#!/bin/bash
# 🔧 Script de Configuración Rápida
# Ejecutar después de clonar el repositorio

echo "🚀 Configurando OpenCode MCPs..."

# Colores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

print_status() { echo -e "${GREEN}✓${NC} $1"; }
print_warning() { echo -e "${YELLOW}⚠${NC} $1"; }
print_info() { echo -e "${CYAN}ℹ${NC} $1"; }

# Detectar sistema
if [ -d "/data/data/com.termux" ]; then
    SYSTEM="termux"
    CONFIG_DIR="$HOME/.config/opencode"
    FILESYSTEM_PATH="/data/data/com.termux/files/home"
else
    SYSTEM="desktop"
    CONFIG_DIR="$HOME/.config/opencode"
    FILESYSTEM_PATH="$HOME"
fi

print_info "Sistema detectado: $SYSTEM"

# Crear directorio de configuración
mkdir -p "$CONFIG_DIR"
print_status "Directorio de configuración creado"

# Solicitar tokens
echo ""
echo "=========================================="
echo "  📝 INGRESA TUS TOKENS"
echo "=========================================="
echo ""

# GitHub Token
read -p "🔑 GitHub Token (ghp_...): " GITHUB_TOKEN
if [ -z "$GITHUB_TOKEN" ]; then
    GITHUB_TOKEN="YOUR_GITHUB_TOKEN_HERE"
    print_warning "Usando placeholder para GitHub Token"
fi

# Google Client ID
read -p "🔑 Google Client ID: " GOOGLE_CLIENT_ID
if [ -z "$GOOGLE_CLIENT_ID" ]; then
    GOOGLE_CLIENT_ID="YOUR_GOOGLE_CLIENT_ID"
    print_warning "Usando placeholder para Google Client ID"
fi

# Google Client Secret
read -p "🔑 Google Client Secret: " GOOGLE_CLIENT_SECRET
if [ -z "$GOOGLE_CLIENT_SECRET" ]; then
    GOOGLE_CLIENT_SECRET="YOUR_GOOGLE_CLIENT_SECRET"
    print_warning "Usando placeholder para Google Client Secret"
fi

# Google Refresh Token
read -p "🔑 Google Refresh Token: " GOOGLE_REFRESH_TOKEN
if [ -z "$GOOGLE_REFRESH_TOKEN" ]; then
    GOOGLE_REFRESH_TOKEN="YOUR_GOOGLE_REFRESH_TOKEN"
    print_warning "Usando placeholder para Google Refresh Token"
fi

echo ""
print_info "Generando configuración..."

# Seleccionar template correcto
if [ "$SYSTEM" = "termux" ]; then
    TEMPLATE="opencode-termux.json"
else
    TEMPLATE="opencode.json"
fi

# Generar configuración
cat > "$CONFIG_DIR/opencode.json" << EOF
{
  "\$schema": "https://opencode.ai/config.json",
  "mcp": {
    "context7": {
      "type": "remote",
      "url": "https://mcp.context7.com/mcp",
      "enabled": true
    },
    "notion": {
      "type": "remote",
      "url": "https://mcp.notion.com/mcp",
      "enabled": true
    },
    "github": {
      "type": "local",
      "command": ["npx", "-y", "@modelcontextprotocol/server-github"],
      "environment": {
        "GITHUB_TOKEN": "$GITHUB_TOKEN"
      },
      "enabled": true
    },
    "filesystem": {
      "type": "local",
      "command": ["npx", "-y", "@modelcontextprotocol/server-filesystem", "$FILESYSTEM_PATH"],
      "enabled": true
    },
    "memory": {
      "type": "local",
      "command": ["npx", "-y", "@modelcontextprotocol/server-memory"],
      "enabled": true
    },
    "google-calendar": {
      "type": "local",
      "command": ["npx", "-y", "@cocal/google-calendar-mcp"],
      "environment": {
        "GOOGLE_CLIENT_ID": "$GOOGLE_CLIENT_ID",
        "GOOGLE_CLIENT_SECRET": "$GOOGLE_CLIENT_SECRET",
        "GOOGLE_REFRESH_TOKEN": "$GOOGLE_REFRESH_TOKEN"
      },
      "enabled": true
    },
    "google-tasks": {
      "type": "local",
      "command": ["npx", "-y", "@zcaceres/gtasks-mcp"],
      "environment": {
        "GOOGLE_CLIENT_ID": "$GOOGLE_CLIENT_ID",
        "GOOGLE_CLIENT_SECRET": "$GOOGLE_CLIENT_SECRET",
        "GOOGLE_REFRESH_TOKEN": "$GOOGLE_REFRESH_TOKEN"
      },
      "enabled": true
    }
  }
}
EOF

print_status "Configuración generada en $CONFIG_DIR/opencode.json"

# Resumen
echo ""
echo "=========================================="
echo "  ✅ ¡CONFIGURACIÓN COMPLETA!"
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
