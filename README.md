# OpenCode MCP Configuration

Configuración completa de MCPs para OpenCode en Desktop y Termux.

## 🚀 Instalación Rápida

### En Termux (Android) - RECOMENDADO
```bash
# Clonar repositorio
git clone https://github.com/Polloconcaguamas/opencode-config.git
cd opencode-config

# Ejecutar instalador
./setup.sh

# Iniciar OpenCode
opencode
```

### En Desktop (CachyOS/Arch/Linux)
```bash
git clone https://github.com/Polloconcaguamas/opencode-config.git
cd opencode-config
./install.sh
```

## 📦 MCPs Incluidos (7 activos)

| MCP | Función | Estado |
|-----|---------|--------|
| **context7** | Documentación de código | ✅ Listo |
| **notion** | Notas y wikis | ✅ Listo |
| **github** | Repositorios | ✅ Configurado |
| **filesystem** | Gestión de archivos | ✅ Listo |
| **memory** | Memoria persistente | ✅ Listo |
| **google-calendar** | Calendario | ✅ Configurado |
| **google-tasks** | Tareas pendientes | ✅ Configurado |

## 🔑 Tokens Configurados

| Token | Estado |
|-------|--------|
| **GitHub** | ✅ Configurado |
| **Google OAuth** | ✅ Configurado |
| **Notion** | ✅ Remoto (OAuth automático) |

## 📱 Uso en Termux

Una vez instalado:
```bash
opencode
```

Dentro de OpenCode:
```
/mcp  # Ver MCPs activos
```

### Ejemplos de uso
| Comando | Acción |
|---------|--------|
| "¿Qué tengo mañana en el calendario?" | Lista eventos |
| "Crea una tarea para entregar el ensayo" | Crea tarea |
| "Busca en GitHub cómo usar React" | Busca código |
| "Guarda esto en Notion" | Guarda nota |

## 📁 Estructura

```
opencode-config/
├── opencode.json          # Configuración Desktop
├── opencode-termux.json   # Configuración Termux
├── install.sh             # Instalador Desktop
├── install-termux.sh      # Instalador Termux
├── setup.sh               # Configuración rápida
├── get-refresh-token.js   # Obtener tokens Google
├── .gitignore             # Archivos excluidos
└── README.md              # Este archivo
```

## 🔐 Seguridad

⚠️ **IMPORTANTE:**
- Los tokens están en los archivos de configuración
- **NO** subas estos archivos a repositorios públicos
- Usa variables de entorno cuando sea posible
- Regenera tokens si se comprometen

## 🛠️ Solución de Problemas

| Error | Solución |
|-------|----------|
| "command not found: npx" | `pkg install nodejs npm` |
| "MCP not found" | Reinicia OpenCode |
| "Token invalid" | Verifica el token en opencode.json |

## 📚 Recursos

- [OpenCode Docs](https://opencode.ai/docs)
- [MCP Protocol](https://modelcontextprotocol.io)
- [Context7](https://context7.com)
- [Google Calendar MCP](https://github.com/nspady/google-calendar-mcp)
- [Google Tasks MCP](https://github.com/zcaceres/gtasks-mcp)

## 📄 Licencia

MIT
