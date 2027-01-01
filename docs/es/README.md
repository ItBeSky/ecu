<h1 align="center">
  <img src="../ecu-overview.svg" width="100%" alt="ECU para Unreal Engine — Desarrollo en C++, inspección de Blueprints en modo de solo lectura y creación y edición de Actor Blueprints con aprobación" />
</h1>

<p align="center" lang="es"><strong>ECU da prioridad al desarrollo en C++ para Unreal Engine 5.9. Usa tu agente de programación con IA para planificar, compilar, probar y revisar plugins y código de juego. El diagnóstico de Blueprints es de solo lectura por defecto. Si lo solicitas expresamente y apruebas la vista previa, ECU puede crear un Actor Blueprint o editar un único ámbito de uno existente. ECU es compatible con 22 clientes.</strong></p>

<p align="center">
  <a href="../../README.md" lang="en">English</a> ·
  <a href="../zh-CN/README.md" lang="zh-CN">简体中文</a> ·
  <a href="../zh-TW/README.md" lang="zh-TW">繁體中文</a> ·
  <a href="../ja-JP/README.md" lang="ja-JP">日本語</a> ·
  <a href="../vi-VN/README.md" lang="vi-VN">Tiếng&nbsp;Việt</a> ·
  <a href="../ar/README.md" lang="ar">العربية</a> ·
  <a href="../bn/README.md" lang="bn">বাংলা</a> ·
  <a href="../ko-KR/README.md" lang="ko-KR">한국어</a> ·
  <a href="../th/README.md" lang="th">ไทย</a><br />
  <a href="../de-DE/README.md" lang="de-DE">Deutsch</a> ·
  <strong lang="es">Español</strong> ·
  <a href="../fr-FR/README.md" lang="fr-FR">Français</a> ·
  <a href="../it-IT/README.md" lang="it-IT">Italiano</a> ·
  <a href="../pl/README.md" lang="pl">Polski</a> ·
  <a href="../pt-BR/README.md" lang="pt-BR">Português&nbsp;(Brasil)</a> ·
  <a href="../ru/README.md" lang="ru">Русский</a> ·
  <a href="../tr/README.md" lang="tr">Türkçe</a> ·
  <a href="../uk-UA/README.md" lang="uk-UA">Українська</a>
</p>

<p align="center">
  <a href="https://discord.gg/p5sjzMGJkx"><img src="https://img.shields.io/badge/Discord-ECU-5865F2?logo=discord&amp;logoColor=white" alt="Discord" /></a>
  <a href="https://www.npmjs.com/package/@mrbusysky/ecu"><img src="https://img.shields.io/npm/v/@mrbusysky/ecu" alt="ECU · npm" /></a>
  <a href="https://www.npmjs.com/package/@mrbusysky/ecu"><img src="https://img.shields.io/npm/dw/@mrbusysky/ecu?label=ECU&amp;logo=npm" alt="npm · ECU / 7d" /></a>
  <a href="#support"><img src="https://img.shields.io/badge/Support-ECU-F0A133?logo=githubsponsors&amp;logoColor=white" alt="Apoya a ECU" /></a>
</p>

<a name="start"></a>

## Inicio rápido

Necesitas Node.js 22 o posterior y npm. Para compilar C++, instala las herramientas de desarrollo que requiere tu versión de Unreal en Windows, macOS o Linux. Puedes previsualizar la instalación con el editor cerrado.

```sh
npx @mrbusysky/ecu@latest setup
```

Selecciona los clientes y revisa las rutas de destino antes de confirmar. Sigue las instrucciones de registro que muestra el instalador, reinicia el cliente y comprueba la versión y los problemas que se hayan detectado.

```sh
npx @mrbusysky/ecu@latest status --offline
```

[Referencia en inglés](../../README.md) · [Instalación](../installation.md) · [Compatibilidad](../../COMPATIBILITY.md) · [Guía de solución de problemas](../troubleshooting.md)

<a name="support"></a>

## Colaboradores y patrocinadores

El patrocinio financia pruebas de compatibilidad con proyectos reales de Unreal. Si quieres compartir un proyecto de ejemplo o ayudar con las pruebas, cuéntanos en Discord qué plataforma, versión del motor y cliente usas.

[Apoya a ECU](../../SPONSORING.md) · [Buy Me a Coffee](https://buymeacoffee.com/itbesky) · [Discord](https://discord.gg/p5sjzMGJkx)

[Clientes compatibles](#clients) · [Instalación y actualizaciones](#installation) · [El editor y Unreal MCP](#mcp) · [Tu primer plugin](#first-plugin) · [Flujos de trabajo](#workflows) · [Compilar un proyecto o un plugin](#build) · [Agentes y convenciones de Unreal](#agents) · [Hooks y seguridad](#hooks) · [Configuración y herramientas](#settings) · [Solución de problemas](#troubleshooting) · [Preguntas frecuentes](#faq) · [Contribuciones y asistencia](#contribute)

<a name="clients"></a>

## Clientes compatibles

| Integración | Clientes e identificadores de destino |
| --- | --- |
| Plugins administrados | Claude Code (`claude`), Codex (`codex`), Antigravity (`antigravity`) |
| Paquetes opcionales | Kimi Code (`kimi`), Gemini CLI (`gemini`), CodeBuddy (`codebuddy`), Qoder (`qoder`) |
| Hooks opcionales | Grok Build editor / Cursor (`cursor`), OpenCode (`opencode`), GitHub Copilot (`copilot`), Grok Build terminal (`grok`), Qwen Code (`qwen`), Mistral Vibe (`mistral-vibe`), Hermes Agent (`hermes`), OpenClaw (`openclaw`), Kiro (`kiro`), Pi Coding Agent (`pi`) |
| Solo skills | Zed (shared Agent Skills) (`zed`), JoyCode (`joycode`), AdaL (`adal`), Trae (`trae`), DeepSeek Harness (`deepseek`) |

Elige un único método de instalación por cliente. La instalación guiada sustituye la selección anterior. Para añadir clientes sin perder los actuales, ejecuta esta simulación desde la raíz del proyecto.

```sh
npx @mrbusysky/ecu@latest install --target cursor,opencode --project . --dry-run
```

Quita `--dry-run` solo después de revisar los cambios. Omite `--project .` para instalar en tu cuenta de usuario. Usa `--target all` para los tres plugins administrados y `--target portable` para los 19 destinos portátiles. Activa `--native` solo en proyectos de confianza y con clientes compatibles.

<a name="installation"></a>

## Instalación y actualizaciones

Para una instalación administrada desde una copia local del repositorio, guárdala en una ubicación permanente. Revisa la vista previa antes de ejecutar el último comando.

```sh
git clone https://github.com/ItBeSky/ecu.git
cd ecu
node cli/ecu.mjs doctor --offline
node cli/ecu.mjs setup --target all --offline --dry-run
```

```sh
node cli/ecu.mjs setup
```

Si usas el paquete de una versión publicada, compara su suma de verificación con la de `SHA256SUMS` antes de instalarlo. El registro manual usa el catálogo `ecu-local` y el administrado, `ecu-managed`. Sigue las instrucciones de tu cliente.

La búsqueda automática de actualizaciones está desactivada por defecto. Revisa los cambios previstos, guarda una copia de tus modificaciones locales y sigue los pasos para actualizar el cliente. Si todavía ves versiones anteriores de las skills, comprueba si hay otra instalación.

[GitHub Releases](../installation.md#install-from-a-github-release) · [ecu-managed](../installation.md#update-a-managed-installation) · [ecu-local](../../README.md#manual-checkout) · [Skills portátiles](../installation.md#portable-skills) · [DeepSeek Harness](../installation.md#deepseek-harness) · [DeepSeek + OpenCode](../../README.md#deepseek-with-opencode)

Desde la carpeta de ECU, revisa la instalación de las [skills del proyecto de Unreal](../installation.md#unreal-project-skills) en `Skills/ECU/`. Quita `--dry-run` solo después de comprobar las rutas. La instalación del cliente es independiente.

```sh
node cli/ecu.mjs install --unreal --project "path/to/project" --offline --dry-run
```

<a name="mcp"></a>

## El editor y Unreal MCP

Activa Unreal MCP y los conjuntos de herramientas que necesites en el editor. All Toolsets es opcional. Selecciona un cliente actualizado en Unreal Assistant. El panel lo conecta al editor automáticamente. El servidor MCP escucha en 127.0.0.1 sin autenticación. No expongas el puerto a la red. Solo la sesión principal debe realizar llamadas MCP, una por una. Reutiliza los resultados de detección mientras la conexión siga activa.

Usa primero las herramientas disponibles directamente. En el modo de búsqueda, llama a `list_toolsets` solo si lo necesitas. Si la herramienta no aparece, el editor puede seguir abierto.

- **Edit → Plugins → Unreal MCP**
- **Edit → Editor Preferences → Unreal Assistant**

Si trabajas desde un terminal, inicia el agente en la carpeta que contiene el archivo `.uproject`. Primero configura la conexión una vez por proyecto. Para Claude Code o Codex, ejecuta el comando correspondiente en la consola del editor.

| Cliente | Unreal Engine |
| --- | --- |
| Claude Code | `ModelContextProtocol.GenerateClientConfig ClaudeCode` → `.mcp.json` |
| Codex | `ModelContextProtocol.GenerateClientConfig Codex` → `.codex/config.toml` |
| Antigravity | Manage MCP Servers → View raw config |

Codex crea `.codex/config.toml` solo si el archivo no existe. Conserva la configuración que ya tengas. Para Antigravity, añade la siguiente entrada a `mcpServers` en el archivo de configuración.

```text
"unreal-mcp": { "serverUrl": "http://127.0.0.1:8000/mcp" }
```

### Compara las direcciones de Unreal MCP sin conexión

Ejecuta este comando desde la raíz del repositorio de ECU. Sustituye la ruta del ejemplo por la de la carpeta de tu proyecto o la de su archivo `.uproject`.

```sh
node cli/ecu.mjs doctor --compare-mcp --project "/path/to/Game.uproject" --offline
```

ECU compara el host, el puerto y la ruta de la URL configurados en Claude Code, Codex y Antigravity. No modifica archivos ni comprueba la conexión. [Cómo interpretar los resultados](../troubleshooting.md#unreal-mcp-addresses-differ-between-clients)

### Comprueba la configuración

| Cliente | Diagnóstico | Planificación |
| --- | --- | --- |
| Claude Code | `/ecu:doctor` | `/ecu:plan` |
| Codex | `$ecu:doctor` | `$ecu:plan` |
| Antigravity | `/ecu-doctor` | `/ecu-plan` |
| Skills portátiles | `ecu-doctor` | `ecu-plan` |

Si usas un cliente con skills portátiles, pídele que ejecute la skill por su nombre. El diagnóstico comprueba el proyecto, el motor, las herramientas de compilación y MCP. En Codex, revisa los hooks en `/hooks` y usa `$ecu:install-agents` para instalar los agentes. En Claude Code puedes usar `/ecu:install-rules`.

<a name="first-plugin"></a>

## Tu primer plugin

**Ejemplo de solicitud**

> `/ecu:new-editor-plugin OrbitCheck` Añade al menú Herramientas una opción que muestre las texturas que ningún material utiliza. Indica qué archivos cambiarías y qué pruebas harías. Espera mi aprobación antes de editar.

Revisa la estructura de los módulos, las dependencias y los posibles conflictos de nombres. Tras aprobar el plan, añade una prueba automatizada que falle, implementa la función y comprueba que el plugin se carga, el menú funciona y las pruebas pasan. Revisa los cambios antes de hacer un commit.

<a name="workflows"></a>

## Flujos de trabajo

La tabla muestra 44 flujos de trabajo y dos nombres anteriores del comando del panel Detalles en la sintaxis de Claude Code. Sustituye `/ecu:` por `$ecu:` en Codex, por `/ecu-` en Antigravity y por `ecu-` para las skills portátiles. Solicita explícitamente la compilación, el empaquetado del juego y la inspección de materiales.

Las [reglas de selección](../../COMPATIBILITY.md#workflow-coverage) permiten elegir automáticamente 43 entradas en cada formato. Comprueba en la sesión cuál eligió el cliente.

Si tu cliente omite las indicaciones de ECU sobre control de versiones u optimización de niveles, puedes añadir la [instrucción opcional para seleccionar la habilidad adecuada](../installation.md#optional-version-control-and-level-review-instruction) a un archivo del proyecto que el cliente lea al iniciarse, como `AGENTS.md`. ECU nunca la añade automáticamente. La instrucción no otorga permisos adicionales.

| Comando | Función |
| --- | --- |
| `/ecu:doctor [folder]` | Comprueba Node.js, el proyecto, el motor, las herramientas de compilación, Unreal MCP, clang-format y .gitignore. Sugiere soluciones. |
| `/ecu:plan <what>` | Examina el proyecto, propone módulos, pasos y pruebas y espera tu aprobación. Con tu permiso, registra los hitos en el mismo plan para retomar el trabajo cuando lo pidas. |
| `/ecu:new-editor-plugin <Name> [what]` | Muestra la estructura de un plugin de tipo Editor, Runtime o mixto. Tras tu aprobación, lo crea, compila, prueba y revisa. |
| `/ecu:add-module <plugin> <Name> [Type] [LoadingPhase]` | Muestra los cambios, añade un módulo de tipo Editor o Runtime y actualiza el descriptor del plugin. |
| `/ecu:add-menu-button <where> <label>` | Añade una opción al menú Herramientas, a la barra de herramientas o al menú del explorador de contenido. |
| `/ecu:add-editor-tab <Name>` | Crea una pestaña acoplable con un panel de Slate y una opción de menú para abrirla. |
| `/ecu:details-panel-customization-and-review <Type>` | Personaliza o revisa el panel Detalles tras comprobar si bastan los metadatos de UPROPERTY. |
| `/ecu:details-panel-customization <Type>` | Nombre anterior de `details-panel-customization-and-review`. Solo se usa si lo pides expresamente. |
| `/ecu:add-details-customization <Type>` | Nombre anterior de `details-panel-customization-and-review`. Solo se usa si lo pides expresamente. |
| `/ecu:add-settings-page <what>` | Añade preferencias personales en Editor Preferences o valores predeterminados compartidos en Project Settings. |
| `/ecu:add-asset-type <Name>` | Define un tipo de recurso con su clase, definición, fábrica y prefijo de nombre. |
| `/ecu:add-commandlet <Name>` | Crea un proceso por lotes sin interfaz gráfica. Por defecto, simula la ejecución. |
| `/ecu:add-mcp-toolset <what>` | Permite a los agentes utilizar funciones del plugin mediante Unreal MCP. |
| `/ecu:add-replicated-feature <what>` | Replica propiedades o componentes, o añade RPC de servidor. Valida cada solicitud en el servidor y prueba con varios jugadores. |
| `/ecu:add-online-service <feature> [service]` | Integra servicios como el inicio de sesión, las sesiones o las partidas guardadas en la nube mediante Online Subsystem. Pide permiso antes de añadir un servicio. |
| `/ecu:add-dedicated-server [platform]` | Comprueba si se puede compilar un servidor dedicado, planifica el destino Server y aísla el código para Windows y Linux. |
| `/ecu:add-backend-service <feature> [provider]` | Determina qué sistema controla los datos persistentes, compara proveedores, aísla la integración y prepara pruebas sin conexión. |
| `/ecu:editor-script <task> [folder]` | Previsualiza un lote de Python exclusivo del editor, detecta conflictos y comprueba los cambios aprobados. |
| `/ecu:blueprint [object-path] <question>` | Sigue la ejecución y el flujo de datos en modo de solo lectura por defecto. Con una solicitud expresa por separado y tras aprobar la vista previa, permite editar un único ámbito de un Actor Blueprint existente o crear uno solo en una carpeta verificada. Usa el nombre exacto aprobado con el prefijo `BP_` y no sobrescribe recursos. |
| `/ecu:review-blueprint-creation <question>` | Revisa el nombre, el destino y las condiciones de guardado de un Actor Blueprint con los datos aportados. |
| `/ecu:trace-blueprint-branches <question>` | Sigue las ramas de un Blueprint y compara los valores de las instancias con los datos aportados. |
| `/ecu:review-blueprint-undo-redo <question>` | Revisa los resultados de deshacer y rehacer en un Blueprint antes y después de compilar. Solo usa los registros aportados y no modifica el editor. |
| `/ecu:diagnose-missing-assets [asset path] <question>` | Rastrea un recurso ausente o mal cargado desde la referencia de origen hasta su uso en tiempo de ejecución sin modificar el proyecto. |
| `/ecu:diagnose-packaging-failure <question>` | Usa solo los registros de UAT y `COOK` que aportes. Indica el código de salida y el primer paquete ausente sin repetir el empaquetado. La causa, la creación del archivo y el inicio del juego requieren pruebas independientes. |
| `/ecu:review-game-features <question>` | Revisa las dependencias de los plugins opcionales de Game Feature y cómo se añaden y retiran los componentes de los actores usando solo los registros aportados, sin modificar el proyecto. |
| `/ecu:review-level-switches <question>` | Compara los valores actuales con los guardados e indica qué cambios sin guardar podrían perderse al cambiar de nivel, volver a cargarlo o crear uno nuevo. No modifica el editor. |
| `/ecu:trace-ability <question>` | Analiza los registros existentes para detectar problemas de asignación y activación de habilidades, costes, tiempos de reutilización y predicción del cliente en GAS, sin activar habilidades ni alterar el estado del juego. También rastrea cómo interactúan el equipo y los efectos en GAS y en sistemas de habilidades propios. |
| `/ecu:trace-mass-smart-objects <question>` | Revisa las actualizaciones que realizan los procesadores de Mass Entity, la sincronización de datos de Mass a los actores y la reserva de plazas de los Smart Objects. Solo usa los registros proporcionados y no modifica el proyecto. |
| `/ecu:trace-pcg <question>` | Usa solo los registros proporcionados para investigar por qué el grafo PCG de Unreal Engine no produce resultados en algunas celdas, genera resultados incoherentes o tarda demasiado. No regenera contenido. |
| `/ecu:check-generated-layout <question>` | Evalúa por separado si la generación del nivel es reproducible y si se puede llegar a todas las salidas obligatorias. Usa solo los registros proporcionados y no repite la generación. |
| `/ecu:trace-animation <question>` | Analiza únicamente los grafos y registros de poses proporcionados para determinar por qué no se mueven los huesos esperados al reproducir un montaje de animación. No consulta el editor ni exporta grafos. |
| `/ecu:inspect-material-shaders <question>` | A petición expresa, revisa las asignaciones de materiales, los parámetros sobrescritos y las conexiones del grafo usando solo los registros que proporcionas. Distingue las estadísticas de los shaders del tiempo medido en la GPU. No modifica el editor ni las vistas previas sin guardar. |
| `/ecu:trace-gameplay-ui <question>` | Rastrea el foco, el enrutamiento de las entradas, las llamadas repetidas a una misma función de respuesta y los valores incorrectos en pantalla en UMG, Slate y CommonUI sin modificar el juego ni el editor. |
| `/ecu:fab <question>` | Busca productos y vendedores en Fab y consulta tu biblioteca. Compara precios por licencia y compatibilidad, y explica el estado de importación registrado sin descargar nada. Si solicitas importar un contenido concreto, muestra los detalles y pide tu aprobación antes de descargarlo. |
| `/ecu:fix-crash <symptom or report>` | Coteja el informe del fallo con la compilación, reproduce el problema y comprueba una corrección puntual. |
| `/ecu:optimize-level [scope]` | Revisa 40 ajustes de mallas estáticas, iluminación y vegetación en el nivel cargado o en los actores seleccionados sin hacer cambios. El análisis predeterminado y la vista previa (`preview`) son de solo lectura. Con el [plugin opcional para UE 5.9](../installation.md#optional-level-edits-in-ue-59), cinco comprobaciones permiten aplicar (`apply`) y deshacer (`undo`) cambios. Cada acción requiere una confirmación independiente. |
| `/ecu:profile <scenario and metric>` | Compara mediciones reproducibles y señala cuándo no permiten sacar conclusiones. |
| `/ecu:upgrade-engine <current> to <target>` | Evalúa la compatibilidad, los destinos de compilación y las opciones de recuperación sin modificar el proyecto en la primera revisión. |
| `/ecu:build [--project <path>] [--target <name>] [--plugin <name>] [--mode <operation>] [--package] [--no-reopen]` | Selecciona el proyecto y el destino, compila o prepara un lanzador y, si lo pides, empaqueta el plugin desde una copia aislada. |
| `/ecu:validate-content <scope>` | Ejecuta los validadores de C++ existentes sobre los recursos indicados y detecta qué falta por comprobar. |
| `/ecu:package-game Win64 Development [--smoke <map>]` | Empaqueta el juego en una carpeta nueva y permite comprobar el mapa de inicio. |
| `/ecu:test [filter]` | Ejecuta pruebas automatizadas con o sin interfaz gráfica e informa de cada resultado. Sin interfaz puede comprobar la lista exacta de pruebas previstas. Al revisar el inventario tras reiniciar el juego, compara los identificadores (ID) de los objetos solo con los registros aportados. Para evaluar el movimiento o el parpadeo, compara fotogramas de antes, durante y después del evento. |
| `/ecu:review [base or files]` | Clasifica los hallazgos por gravedad e indica por separado si la revisión fue independiente, la hizo el propio autor o no pudo verificarse. Vuelve a comprobar las correcciones aprobadas en un máximo de tres rondas. |
| `/ecu:fix-bug <what goes wrong>` | Reproduce el error con una prueba que falla, aplica la corrección mínima y verifica el resultado. |
| `/ecu:refactor <what>` | Reorganiza el código sin cambiar su comportamiento, con pruebas en cada paso y CoreRedirects al cambiar nombres. |
| `/ecu:refactor-clean [scope]` | Localiza código en desuso y archivos sobrantes, explica por qué y elimina solo lo que apruebes. |

### Revisar la jugabilidad

Para una revisión de solo lectura, indica a `/ecu:review` la regla esperada y proporciona registros de un mismo jugador y un mismo intento. Pide que use solo esos registros. Si faltan datos, ECU indica cuáles y se detiene sin abrir Unreal, ejecutar pruebas ni modificar partidas guardadas.

- [Interacción entre reglas](../../skills/unreal-standards/references/build-and-test.md#gameplay-interactions-ecu). Usa `/ecu:plan` para determinar qué sistema controla cada valor, cuándo surte efecto un cambio y qué debe ocurrir si se suelta el botón y se cancela la acción en el mismo tick.
- [Controles, movimiento y combate](../../skills/unreal-standards/references/build-and-test.md#player-controls-movement-and-combat-ecu). Pide a `/ecu:test` solo el diseño de la prueba. Si se desconecta el mando en una tienda, ¿se conserva la selección, se muestran las teclas correspondientes y se compra un solo artículo al confirmar una vez? Otros casos cubren la altura del salto a distintas tasas de fotogramas, el momento del ataque y la colisión, las recargas interrumpidas, los disparos cargados y la identificación de objetos recogibles sin depender del color.
- [Habilidades y equipo](../../skills/unreal-standards/references/gameplay-abilities.md#abilities-equipment-and-synergies-ecu). Usa `/ecu:trace-ability` para comprobar si al desequipar un arma se conserva una habilidad que también otorga otra fuente. Compara la acumulación de efectos, las bonificaciones de conjunto, los estados incompatibles, los efectos en cadena y el coste y el tiempo de reutilización de una habilidad cancelada.
- [Progresión, inventario y partidas guardadas](../../skills/unreal-standards/references/save-games.md#progression-inventory-and-persistence-ecu). Un jugador tiene 10 monedas y paga 3 por un viaje en barco. Debe tener 7 al llegar y seguir teniendo 7 al reanudar la partida. Comprueba tanto el destino como el saldo. Compara también el antes y el después al revisar recompensas de misiones tras una migración, objetos recogidos antes de tiempo, fabricación, transferencias, subidas de varios niveles y límites de nivel.

### Usar los registros de Unreal

Proporciona a ECU los registros, las capturas y las rutas de los recursos afectados e indica qué esperabas y qué ocurrió.

- Compara los identificadores de los objetos, el historial de transacciones y los valores antes de desbloquear el panel Detalles y después de la sincronización. Si falta el historial, mantén bloqueada la edición.
- La comprobación sin conexión usa informes simulados del cambio de nombre de un único recurso. Solicita permisos separados para la vista previa en el proyecto y para los cambios.
- Para importar desde [Fab](../../skills/unreal-mcp/references/fab-install.md), indica por su nombre solo contenidos que ya tengas o que sean gratuitos. Confirma el proyecto y el formato y aprueba la vista previa antes de la descarga. Cuando el editor termine la importación, comprueba el resultado. Si quedan paquetes nuevos sin guardar, revisa la lista y autoriza por separado el guardado de esos paquetes únicamente.
- Con `fix-bug`, compara los ajustes de colisión y solapamiento de ambos componentes en [Chaos](../../skills/unreal-standards/references/physics-collision.md). Antes de cambiar de mapa, revisa las celdas de [World Partition](../../skills/unreal-standards/references/world-partition.md), las Data Layers y los paquetes externos de OFPA.
- Contrasta los vínculos de los objetos y los tiempos de corte de [Sequencer](../../skills/unreal-standards/references/sequencer.md) con el resultado de Movie Render Graph.
- Cuando reaparezca el personaje, usa `trace-gameplay-ui` para comparar el enrutamiento de las entradas en [CommonUI](../../skills/unreal-standards/references/gameplay-ui.md) y las suscripciones de MVVM.
- Con `plan`, evalúa primero la oclusión de audio nativa. Para las trayectorias indirectas del sonido, también puedes considerar [Vercidium Audio](../../skills/plan/SKILL.md).
- Usa `trace-animation` para revisar [IK Retargeter](../../skills/unreal-standards/references/animation-rigging.md) y Control Rig solo a partir de los registros que aportes, sin consultar el rig en el editor.
- Para `profile`, aporta capturas de [Nanite](../../skills/unreal-standards/references/rendering-lighting.md), Lumen y MegaLights tomadas en las mismas condiciones. Evalúa por separado el coste de procesamiento y la calidad visual.
- En Landscape, comprueba con `fix-bug` la cobertura de la [RVT](../../skills/unreal-standards/references/landscape-foliage.md#ground-and-grass) y qué textura lee el muestreador. Distingue la vegetación colocada a mano de la generada por PCG. En [Groom](../../skills/unreal-standards/references/landscape-foliage.md#groom-binding-and-visibility), revisa la vinculación y el nivel de detalle (LOD).
- Compara los pesos de la capa pintada con la máscara de hierba. Para el viento, revisa a qué distancia se desactiva [WPO](../../skills/unreal-standards/references/landscape-foliage.md#surviving-instances-and-wind).
- Usa [`editor-script`](../../skills/editor-script/SKILL.md) solo para revisar propuestas de distribución de los nodos del grafo de materiales o de sobrescritura de parámetros escalares. Una sola vista previa sin guardar o sin verificar bloquea todo el lote. No se modifican los materiales.
- Con `review`, revisa la reutilización de mallas, los resultados obsoletos y las colisiones en [Geometry Scripting](../../skills/unreal-standards/references/geometry-script.md).
- Revisa solo los plugins habilitados expresamente. En UE 5.9, [Mutable](../../skills/unreal-standards/references/opt-in-plugins.md) figura como Production y Mover, GameplayCameras, UnrealCanvas e InputToolset como Experimental. Comprueba por separado su disponibilidad en tiempo de ejecución.
- Usa `validate-content` para revisar los vínculos de diálogos, misiones y [StateTree](../../skills/unreal-standards/references/build-and-test.md#cross-asset-references) a partir de los registros. [`check-evidence.mjs`](../../skills/unreal-standards/references/blueprints.md#review-a-headless-compile) comprueba una lista de entre 1 y 32 rutas aprobadas de Blueprints sin compilar.
- `package-game` usa `Development` de forma predeterminada. Solicita `Win64 Shipping` expresamente. Verifica por separado el comprobante de compilación del juego (`.target`) y el arranque. En multijugador, documenta los tres procesos independientes del servidor y los dos clientes, además del puerto de juego al que se ha vinculado el servidor.

[Validación en Unreal](../../COMPATIBILITY.md#unreal-validation) · [Si Codex muestra una skill en Windows, pero no puede leerla](../troubleshooting.md#codex-lists-a-skill-but-cannot-read-it-on-windows)

<a name="build"></a>

## Compilar un proyecto o un plugin

Live Coding permite aplicar algunos cambios en el cuerpo de las funciones. Cierra el editor si modificas cabeceras, el sistema de reflexión, `Build.cs` o `.uplugin`, o si añades módulos o plugins. Antes de compilar una actualización del plugin, comprueba `Version` y `VersionName`.

Al cerrar el editor termina la sesión del panel. Guarda tu trabajo, revisa el destino de compilación, cierra el editor tú mismo y ejecuta el lanzador preparado. Vuelve a abrir el proyecto para comprobar el resultado. Preparar el lanzador no inicia la compilación.

| OS | `Saved/ECU/` |
| --- | --- |
| Windows | `ECUBuild.bat` |
| macOS | `ECUBuild.command` |
| Linux | `ECUBuild.sh` |

Si trabajas desde un terminal, confirma el cierre del editor. Usa `--no-reopen` para dejarlo cerrado. Sustituye el destino y las rutas de los ejemplos por los de tu proyecto.

| Función | Comando |
| --- | --- |
| Regenerar los archivos del IDE sin compilar | `/ecu:build --mode regenerate` |
| Regenerar los archivos y compilar | `/ecu:build --target PilotEditor --mode regenerate-build` |

### Comprobar una compilación después de abrir el editor por primera vez

Ejecuta este comando desde la copia local del repositorio de ECU con las opciones de compilación originales. La consulta de estado no compila ni escribe en `Saved/ECU/`. Si devuelve `stale`, revisa las diferencias antes de iniciar una compilación incremental.

```sh
node scripts/build-project.mjs --project "C:/Projects/Pilot" --status
```

### Empaquetado

El paquete del plugin incluye el código fuente por defecto. El segundo comando genera un plugin precompilado para la plataforma de escritorio actual. Pruébalo en un proyecto nuevo con la misma compilación del motor. Conserva todo el paquete, incluidas las cabeceras públicas y las reglas de los módulos de `Source/` y los archivos que necesita el enlazador en `Intermediate/`.

```text
/ecu:build --plugin OrbitCheck --package
/ecu:build --plugin OrbitCheck --package --binary-only
```

El juego se empaqueta por separado. Sustituye el mapa del ejemplo por el mapa de inicio de tu juego.

```text
/ecu:package-game Win64 Development --smoke /Game/Maps/Entry
```

[UE 5.9](../../COMPATIBILITY.md#repeat-the-unreal-check) · [--binary-only](../../skills/unreal-standards/references/plugin-packaging.md#binary-only-distribution)

### Control de versiones

ECU funciona en modo de solo lectura de forma predeterminada. Confirma qué sistema gestiona cada ruta. El [informe de estado](../../skills/unreal-standards/references/git-workflow.md#read-only-file-status) muestra los cambios sin guardar, los bloqueos y los conflictos según los datos proporcionados. Si el proveedor está sin conexión, se desconoce el estado de los bloqueos.

El juego puede usar Lore y un plugin reutilizable puede mantener su propio repositorio Git. ECU puede identificar a qué repositorio pertenece cada recurso, advertir si se van a enviar archivos juntos por error y [planificar la restauración de un commit concreto de Git](../../skills/unreal-standards/references/git-workflow.md#plan-plugin-dependency-restoration) sin sobrescribir el trabajo local.

En UE 5.9 para Win64, [Apply](../../skills/unreal-standards/references/git-workflow.md#apply-one-local-svn-or-lore-operation) permite hacer checkout, bloquear o añadir un solo archivo en un espacio de trabajo local de SVN o Lore. Debes aprobar la vista previa y ECU vuelve a comprobar el archivo antes de actuar. SVN verifica el bloqueo de la copia de trabajo. El nombre mostrado es un alias proporcionado por el usuario. Con Lore, ECU se detiene si la ruta está dentro de un Link o Layer o si no está claro a qué repositorio pertenece.

<a name="agents"></a>

## Agentes y convenciones de Unreal

| ECU | Función |
| --- | --- |
| `ecu:ue-planner` | Define los módulos, sus responsabilidades y las pruebas |
| `ecu:ue-test-writer` | Escribe pruebas automatizadas antes de implementar la función y solo modifica los archivos de prueba asignados |
| `ecu:ue-build-resolver` | Resuelve errores de compilación con cambios mínimos |
| `ecu:ue-cpp-reviewer` | Revisa el código C++ sin modificarlo. La revisión es independiente solo si alguien distinto del autor contrasta los cambios actuales con los requisitos. |

Los clientes con skills portátiles reciben guías para cada rol. Las skills compartidas `unreal-standards` y `unreal-mcp` cubren las convenciones y la integración con el editor. Escribe la lógica del juego en C++, usa Python solo en el editor y conserva las referencias de los Blueprints al cambiar el nombre de un símbolo.

<a name="hooks"></a>

## Hooks y seguridad

Los hooks autorizados comprueban el contexto de la sesión, protegen los archivos generados y las carpetas del motor y pueden dar formato a C++ con `clang-format`. Por defecto, las skills portátiles se instalan sin hooks. Revisa las integraciones nativas antes de activarlas.

Guarda una copia de seguridad. Para recuperar un plugin con código fuente en Windows x64, revisa la lista de archivos que se moverán al recuperarlo. La recuperación debe limitarse a la carpeta Intermediate/Build/Win64/x64 de ese plugin. Limpiar un destino de compilación puede afectar a otros módulos. No borres las carpetas `Binaries`, `Intermediate` ni `Saved` del proyecto para ahorrar pasos.

[Hooks opcionales](../installation.md#native-client-matrix) · [Win64 x64](../troubleshooting.md#recover-one-plugin-on-windows-x64)

<a name="settings"></a>

## Configuración y herramientas

| ECU | Función |
| --- | --- |
| `UE_ENGINE_DIR` | Ruta raíz del motor que contiene `Engine/`. Si la cambias, abre otro terminal y repite el diagnóstico. |
| `ECU_IN_EDITOR=1` / `0` | Forzar o desactivar el modo de editor |
| `ECU_OFFLINE=1` | Desactivar la búsqueda remota de actualizaciones |

Desde la raíz del repositorio, previsualiza la compilación antes de preparar un lanzador. Consulta la lista de scripts para crear la estructura inicial, comprobar versiones, analizar módulos y ejecutar pruebas sin interfaz gráfica.

```sh
node scripts/build-project.mjs --project "C:/Projects/Pilot"
```

[Scripts](../../README.md#helper-scripts) · [Compatibilidad](../../COMPATIBILITY.md)

<a name="troubleshooting"></a>

## Solución de problemas

Si faltan skills, comprueba si se instalaron para tu usuario o para el proyecto, reinicia el cliente y revisa los permisos de los hooks. Si el servidor MCP no responde, comprueba el editor, los plugins y la configuración. Vuelve a conectarte tras reiniciar el editor. Si hay una aprobación pendiente, revisa la acción exacta antes de volver a intentarlo.

[Guía de solución de problemas](../troubleshooting.md) · [Unreal MCP](../../README.md#connect-the-unreal-mcp)

<a name="faq"></a>

## Preguntas frecuentes

**¿ECU crea Blueprints?**

Sí. `/ecu:blueprint` inspecciona los Blueprints en modo de solo lectura por defecto. Puedes solicitar expresamente y por separado la creación de un solo Actor Blueprint o la edición de un único ámbito de uno existente. Ambas operaciones requieren que revises y apruebes la vista previa. Antes de crear el recurso, ECU comprueba que la carpeta exista y admita escritura. Usa el nombre exacto aprobado con el prefijo `BP_` y, si ya está en uso, se detiene sin sobrescribir nada. ECU conserva las referencias existentes, usa C++ por defecto para la lógica de juego y no expone nuevas interfaces de C++ a los Blueprints.

**¿Qué destino debo elegir para Grok Build?**

Usa `cursor` para el editor de Grok Build o para Cursor y `grok` para el terminal.

**¿Dónde se guardan los resultados de compilación?**

Conserva `Saved/ECU/BuildResult.json` hasta que la próxima sesión verifique los archivos de entrada y salida. La vista previa predeterminada no genera resultados ni lanzadores.

<a name="contribute"></a>

## Contribuciones y asistencia

Envía las correcciones de traducción a la rama `dev`. Mantén intactos los comandos e identificadores. Indica el cliente y los pasos que probaste. Elimina las rutas privadas y los datos del proyecto de los informes antes de compartirlos. Comunica los problemas de seguridad en privado.

[Cómo contribuir](../../CONTRIBUTING.md#your-first-pull-request) · [Informar de una vulnerabilidad](../../SECURITY.md) · [GitHub Issues](https://github.com/ItBeSky/ecu/issues/new/choose)

Proyecto independiente con licencia MIT, sin afiliación a Epic Games ni Anthropic. [MIT](../../LICENSE)
