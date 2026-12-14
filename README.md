# GENKI AI Engineering System v1.1

[English](README.en.md) · [Licencia MIT](LICENSE) · [Contribuir](CONTRIBUTING.md) · [Roadmap](docs/ROADMAP.md)

GENKI reúne instrucciones globales, dos perfiles de Codex, cuatro skills propias y procedimientos de trabajo reutilizables. Cada proyecto conserva su propio `AGENTS.md` para arquitectura, datos, pruebas, aprobaciones y reglas de publicación. Los protocolos y las plantillas se consultan cuando la tarea los requiere.

## Instalar o actualizar

Requiere Git, Codex y Node.js 20.1+ ya disponibles. Usa la etiqueta para instalar una versión reproducible.

```sh
git clone https://github.com/GenkiGoodsLab/genki-ai-engineering.git
cd genki-ai-engineering
git switch --detach v1.1
node tools/sync-genki.mjs apply
```

`apply` reemplaza el `AGENTS.md` global y las dos capas de perfil después de guardar los archivos anteriores. Si tu archivo global contiene reglas propias que necesitas conservar, revísalas antes de aplicar. Un `AGENTS.override.md` activo requiere resolver la precedencia primero. Para sincronizar skills, añade solo los nombres que necesites, por ejemplo `node tools/sync-genki.mjs apply evidence-quality project-architecture`. Las skills nuevas van a `~/.agents/skills`. Si ya existe una copia en `<CODEX_HOME>/skills`, conserva su ubicación para evitar duplicarla. Usa `apply --keep-profiles` si ya tienes perfiles GENKI con ajustes de tu equipo. La sincronización respeta `CODEX_HOME` y deja intactos `config.toml`, credenciales, controles y archivos de proyecto.

Para actualizar, ejecuta `git fetch --tags origin`, revisa [CHANGELOG.md](CHANGELOG.md), cambia a la etiqueta elegida con `git switch --detach <etiqueta>` y repite `apply` con las skills seleccionadas. Inicia una sesión nueva después de sincronizar.

## Uso

| Entorno | Cómo usar GENKI |
| --- | --- |
| CLI | Desde el proyecto, ejecuta `codex --profile genki-development` para trabajo habitual (`medium`) o `codex --profile genki-audit` para auditorías complejas (`high`). Para un recurso concreto puedes usar `-c 'mcp_servers.openaiDeveloperDocs.enabled=true'`, si el servidor ya está configurado y autorizado. |
| Desktop local | Abre una sesión nueva en el proyecto. Codex usa las instrucciones y skills locales compatibles. Selecciona esfuerzo y herramientas según Development o Audit en los controles disponibles. Desde la terminal integrada puedes ejecutar el CLI con `--profile`. |

`AGENTS.md`, el descubrimiento gradual de skills y las capas CLI son funciones de Codex. Los nombres, criterios de selección y traspasos son convenciones de GENKI. Los perfiles fijan esfuerzo y acotan complementos opcionales. Para un MCP ya configurado, aplica `-c mcp_servers.<servidor>.enabled=false` por sesión o agrega esa opción al perfil local. La configuración del servidor debe existir antes de aplicar la opción. Un catálogo distinto puede requerir ajustar identificadores de complementos localmente. El modo remoto o administrado puede usar otra configuración. [Instrucciones](https://learn.chatgpt.com/docs/agent-configuration/agents-md) · [Perfiles CLI](https://learn.chatgpt.com/docs/config-file/config-advanced#profiles) · [Skills](https://learn.chatgpt.com/docs/build-skills) · [Desktop](https://learn.chatgpt.com/docs/developer-settings)

Consulta el [protocolo de trabajo](protocols/eficiencia.md) para contexto, pruebas y medición. Usa la [plantilla breve](templates/encargo-y-traspaso.md) para iniciar o continuar una misión.

## Recuperar

Ejecuta `node tools/sync-genki.mjs restore <id>` con el identificador mostrado al aplicar. La copia está en `<CODEX_HOME>/genki-backups/<id>` (por defecto bajo `~/.codex`). Si hay varias actualizaciones, restaura de la más reciente a la más antigua. El comando verifica los hashes y se detiene ante ediciones posteriores. Si ocurre, compara los archivos actuales con la copia y resuelve esas diferencias antes de restaurar. Inicia una sesión nueva para cargar la versión recuperada.
