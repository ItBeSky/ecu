<h1 align="center">
  <img src="../ecu-overview.svg" width="100%" alt="ECU pour Unreal Engine — Développement en C++, inspection des Blueprints en lecture seule, création et modification d’Actor Blueprints après approbation" />
</h1>

<p align="center" lang="fr-FR"><strong>ECU privilégie le développement en C++ pour Unreal Engine 5.9. Avec votre agent de programmation IA, planifiez, compilez, testez et révisez vos plugins et votre code de jeu. Le diagnostic des Blueprints se fait par défaut en lecture seule. Sur demande explicite et après validation de l’aperçu, ECU peut créer un Actor Blueprint ou modifier une seule partie d’un Actor Blueprint existant. ECU est compatible avec 22 clients.</strong></p>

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
  <a href="../es/README.md" lang="es">Español</a> ·
  <strong lang="fr-FR">Français</strong> ·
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
  <a href="#support"><img src="https://img.shields.io/badge/Support-ECU-F0A133?logo=githubsponsors&amp;logoColor=white" alt="Soutenir ECU" /></a>
</p>

<a name="start"></a>

## Démarrage rapide

Utilisez Node.js 22 ou une version ultérieure et npm. Pour compiler le C++, installez la chaîne de compilation correspondant à votre version d’Unreal sous Windows, macOS ou Linux. Vous pouvez prévisualiser l’installation sans ouvrir l’éditeur.

```sh
npx @mrbusysky/ecu@latest setup
```

Sélectionnez vos clients et vérifiez les chemins de destination avant de confirmer. Suivez les instructions d’enregistrement affichées par l’installateur, redémarrez votre client et vérifiez la version ainsi que les éventuels problèmes signalés.

```sh
npx @mrbusysky/ecu@latest status --offline
```

[Documentation de référence en anglais](../../README.md) · [Installation](../installation.md) · [Compatibilité](../../COMPATIBILITY.md) · [Guide de dépannage](../troubleshooting.md)

<a name="support"></a>

## Partenaires et mécènes

Les dons financent les tests de compatibilité sur des projets Unreal réels. Pour proposer un projet d’exemple ou participer aux tests, indiquez sur Discord votre plateforme, la version du moteur et le client utilisé.

[Soutenir ECU](../../SPONSORING.md) · [Buy Me a Coffee](https://buymeacoffee.com/itbesky) · [Discord](https://discord.gg/p5sjzMGJkx)

[Clients compatibles](#clients) · [Installation et mises à jour](#installation) · [Éditeur et Unreal MCP](#mcp) · [Votre premier plugin](#first-plugin) · [Flux de travail](#workflows) · [Compiler un projet ou un plugin](#build) · [Agents et conventions d’Unreal](#agents) · [Hooks et sécurité](#hooks) · [Paramètres et outils](#settings) · [Dépannage](#troubleshooting) · [Questions fréquentes](#faq) · [Contributions et assistance](#contribute)

<a name="clients"></a>

## Clients compatibles

| Intégration | Clients et identifiants de cible |
| --- | --- |
| Plugins gérés | Claude Code (`claude`), Codex (`codex`), Antigravity (`antigravity`) |
| Paquets facultatifs | Kimi Code (`kimi`), Gemini CLI (`gemini`), CodeBuddy (`codebuddy`), Qoder (`qoder`) |
| Hooks facultatifs | Grok Build editor / Cursor (`cursor`), OpenCode (`opencode`), GitHub Copilot (`copilot`), Grok Build terminal (`grok`), Qwen Code (`qwen`), Mistral Vibe (`mistral-vibe`), Hermes Agent (`hermes`), OpenClaw (`openclaw`), Kiro (`kiro`), Pi Coding Agent (`pi`) |
| Skills uniquement | Zed (shared Agent Skills) (`zed`), JoyCode (`joycode`), AdaL (`adal`), Trae (`trae`), DeepSeek Harness (`deepseek`) |

Choisissez une seule méthode d’installation par client. L’assistant d’installation remplace votre sélection. Pour ajouter des clients en conservant ceux déjà installés, simulez l’opération depuis la racine du projet avec la commande suivante.

```sh
npx @mrbusysky/ecu@latest install --target cursor,opencode --project . --dry-run
```

Ne retirez `--dry-run` qu’après avoir vérifié l’aperçu. Omettez `--project .` pour installer les skills pour votre compte utilisateur. Utilisez `--target all` pour sélectionner les trois plugins gérés et `--target portable` pour les 19 cibles portables. Réservez `--native` aux clients compatibles dans un projet de confiance.

<a name="installation"></a>

## Installation et mises à jour

Pour une installation gérée à partir d’une copie locale du dépôt, conservez cette copie dans un dossier permanent. Vérifiez l’aperçu avant d’exécuter la dernière commande.

```sh
git clone https://github.com/ItBeSky/ecu.git
cd ecu
node cli/ecu.mjs doctor --offline
node cli/ecu.mjs setup --target all --offline --dry-run
```

```sh
node cli/ecu.mjs setup
```

Si vous utilisez l’archive d’une version publiée, comparez sa somme de contrôle à celle du fichier `SHA256SUMS` avant l’installation. Pour un enregistrement manuel, utilisez le catalogue `ecu-local`. L’installateur géré utilise `ecu-managed`. Suivez les instructions propres à votre client.

La recherche automatique de mises à jour est désactivée par défaut. Consultez l’aperçu, sauvegardez vos modifications locales et suivez les étapes d’actualisation du client. Si d’anciennes skills s’affichent encore, vérifiez la présence d’une deuxième installation.

[GitHub Releases](../installation.md#install-from-a-github-release) · [ecu-managed](../installation.md#update-a-managed-installation) · [ecu-local](../../README.md#manual-checkout) · [Skills portables](../installation.md#portable-skills) · [DeepSeek Harness](../installation.md#deepseek-harness) · [DeepSeek + OpenCode](../../README.md#deepseek-with-opencode)

Depuis le dossier ECU, prévisualisez l’installation des [skills du projet Unreal](../installation.md#unreal-project-skills) dans `Skills/ECU/`. Vérifiez les chemins avant de retirer `--dry-run`. L’installation du client reste indépendante.

```sh
node cli/ecu.mjs install --unreal --project "path/to/project" --offline --dry-run
```

<a name="mcp"></a>

## Éditeur et Unreal MCP

Activez Unreal MCP et les outils nécessaires dans l’éditeur. All Toolsets est facultatif. Dans Unreal Assistant, sélectionnez un client à jour. Le panneau le connecte automatiquement à l’éditeur. Le serveur MCP écoute sur 127.0.0.1 sans authentification. N’exposez pas son port au réseau. Seule la session principale doit effectuer les appels MCP, un à la fois. Réutilisez les résultats de détection tant que la connexion reste active.

Utilisez en priorité les outils directement disponibles. En mode recherche, appelez `list_toolsets` uniquement si nécessaire. L’éditeur peut être ouvert même si cet outil est absent.

- **Edit → Plugins → Unreal MCP**
- **Edit → Editor Preferences → Unreal Assistant**

Si vous utilisez un terminal, lancez l’agent dans le dossier qui contient le fichier `.uproject`. Au préalable, configurez la connexion une fois par projet. Pour Claude Code ou Codex, exécutez la commande correspondante dans la console de l’éditeur.

| Client | Unreal Engine |
| --- | --- |
| Claude Code | `ModelContextProtocol.GenerateClientConfig ClaudeCode` → `.mcp.json` |
| Codex | `ModelContextProtocol.GenerateClientConfig Codex` → `.codex/config.toml` |
| Antigravity | Manage MCP Servers → View raw config |

Codex ne crée `.codex/config.toml` que si le fichier n’existe pas. Conservez vos paramètres actuels. Dans Antigravity, ouvrez la configuration brute et ajoutez l’entrée suivante sous `mcpServers`.

```text
"unreal-mcp": { "serverUrl": "http://127.0.0.1:8000/mcp" }
```

### Comparer les adresses Unreal MCP hors ligne

Exécutez cette commande à la racine du dépôt ECU. Remplacez le chemin de l’exemple par celui du dossier de votre projet ou de son fichier `.uproject`.

```sh
node cli/ecu.mjs doctor --compare-mcp --project "/path/to/Game.uproject" --offline
```

ECU compare l’hôte, le port et le chemin de l’URL dans les paramètres de Claude Code, de Codex et d’Antigravity. Aucun fichier n’est modifié et la connexion n’est pas testée. [Interpréter les résultats](../troubleshooting.md#unreal-mcp-addresses-differ-between-clients)

### Vérifier la configuration

| Client | Diagnostic | Planification |
| --- | --- | --- |
| Claude Code | `/ecu:doctor` | `/ecu:plan` |
| Codex | `$ecu:doctor` | `$ecu:plan` |
| Antigravity | `/ecu-doctor` | `/ecu-plan` |
| Skills portables | `ecu-doctor` | `ecu-plan` |

Si votre client utilise des skills portables, demandez-lui d’exécuter la skill en indiquant son nom. Le diagnostic vérifie le projet, le moteur, la chaîne de compilation et MCP. Dans Codex, examinez les hooks dans `/hooks` et installez les agents avec `$ecu:install-agents`. Claude Code propose `/ecu:install-rules` pour installer les règles.

<a name="first-plugin"></a>

## Votre premier plugin

**Exemple de demande**

> `/ecu:new-editor-plugin OrbitCheck` Ajoute au menu Outils une commande qui liste les textures qu’aucun matériau n’utilise. Indique les fichiers à modifier et les tests à prévoir. Attends mon accord avant toute modification.

Vérifiez l’organisation des modules, les dépendances et les éventuels conflits de noms. Une fois le plan validé, commencez par un test automatisé qui échoue. Implémentez la fonctionnalité et vérifiez que le plugin se charge, que le menu fonctionne et que les tests réussissent. Relisez les modifications avant de créer un commit.

<a name="workflows"></a>

## Flux de travail

Le tableau présente 44 flux de travail et deux anciens noms de la commande du panneau Détails dans la syntaxe de Claude Code. Remplacez `/ecu:` par `$ecu:` dans Codex, par `/ecu-` dans Antigravity et par `ecu-` pour les skills portables. Demandez explicitement la compilation, la création du paquet du jeu et l’inspection des matériaux.

Les [règles de sélection](../../COMPATIBILITY.md#workflow-coverage) autorisent la sélection automatique de 43 entrées par format. Vérifiez dans la session laquelle le client a retenue.

Si votre client ignore les consignes d’ECU sur la gestion de versions ou l’optimisation des niveaux, vous pouvez ajouter l’[instruction facultative de sélection des compétences](../installation.md#optional-version-control-and-level-review-instruction) à un fichier du projet que le client lit au démarrage, comme `AGENTS.md`. ECU ne l’ajoute jamais automatiquement. Cette instruction n’accorde aucune autorisation supplémentaire.

| Commande | Fonction |
| --- | --- |
| `/ecu:doctor [folder]` | Vérifie Node.js, le projet, le moteur, les outils de compilation, Unreal MCP, clang-format et .gitignore. Propose des corrections. |
| `/ecu:plan <what>` | Examine le projet, propose les modules, les étapes et les tests, puis attend votre accord. Avec votre autorisation, ECU consigne les jalons dans le même plan pour reprendre le travail à votre demande. |
| `/ecu:new-editor-plugin <Name> [what]` | Présente la structure d’un plugin de type Editor, Runtime ou mixte. Après validation, le crée, le compile, le teste et le passe en revue. |
| `/ecu:add-module <plugin> <Name> [Type] [LoadingPhase]` | Présente les changements, ajoute un module Editor ou Runtime et met à jour le descripteur du plugin. |
| `/ecu:add-menu-button <where> <label>` | Ajoute une action au menu Outils, à la barre d’outils ou au menu du navigateur de contenu. |
| `/ecu:add-editor-tab <Name>` | Crée un onglet ancrable avec un panneau Slate et une entrée de menu pour l’ouvrir. |
| `/ecu:details-panel-customization-and-review <Type>` | Personnalise ou examine le panneau Détails après avoir vérifié si les métadonnées de UPROPERTY suffisent. |
| `/ecu:details-panel-customization <Type>` | Ancien nom de `details-panel-customization-and-review`. Uniquement sur demande explicite. |
| `/ecu:add-details-customization <Type>` | Ancien nom de `details-panel-customization-and-review`. Uniquement sur demande explicite. |
| `/ecu:add-settings-page <what>` | Ajoute des préférences personnelles dans Editor Preferences ou des valeurs par défaut communes dans Project Settings. |
| `/ecu:add-asset-type <Name>` | Définit un type de ressource avec sa classe, sa définition, sa fabrique et son préfixe de nommage. |
| `/ecu:add-commandlet <Name>` | Crée un traitement par lots sans interface graphique. L’exécution est simulée par défaut. |
| `/ecu:add-mcp-toolset <what>` | Permet aux agents d’appeler des fonctions du plugin via Unreal MCP. |
| `/ecu:add-replicated-feature <what>` | Réplique des propriétés ou un composant, ou ajoute des RPC côté serveur. Vérifie chaque requête sur le serveur et teste à plusieurs joueurs. |
| `/ecu:add-online-service <feature> [service]` | Intègre des services tels que la connexion, les sessions ou les sauvegardes en ligne via Online Subsystem. Demande votre accord avant tout ajout. |
| `/ecu:add-dedicated-server [platform]` | Vérifie la prise en charge de la compilation d’un serveur dédié, prépare la cible Server et isole le code pour Windows et Linux. |
| `/ecu:add-backend-service <feature> [provider]` | Détermine quel système gère les données persistantes, compare les fournisseurs, isole l’intégration et prévoit des tests hors ligne. |
| `/ecu:editor-script <task> [folder]` | Affiche un aperçu du traitement Python réservé à l’éditeur, repère les conflits et vérifie les modifications approuvées. |
| `/ecu:blueprint [object-path] <question>` | Suit l’exécution et le flux de données en lecture seule par défaut. Sur demande explicite et distincte, après approbation de l’aperçu, modifie une seule partie d’un Actor Blueprint existant ou en crée un seul dans un dossier vérifié. Reprend le nom exact approuvé avec le préfixe `BP_`, sans écraser de ressource. |
| `/ecu:review-blueprint-creation <question>` | Vérifie le nom, la destination et les conditions d’enregistrement d’un Blueprint d’acteur à partir des données fournies. |
| `/ecu:trace-blueprint-branches <question>` | Suit les branches d’un Blueprint et compare les valeurs des instances à partir des données fournies. |
| `/ecu:review-blueprint-undo-redo <question>` | Vérifie les effets des commandes Annuler et Rétablir dans un Blueprint avant et après compilation, à partir des seuls relevés fournis et sans modifier l’éditeur. |
| `/ecu:diagnose-missing-assets [asset path] <question>` | Suit un asset manquant ou mal chargé depuis sa référence d’origine jusqu’à son utilisation à l’exécution, sans modifier le projet. |
| `/ecu:diagnose-packaging-failure <question>` | Lit uniquement les journaux UAT et `COOK` fournis. Indique le code de sortie et le premier paquet manquant sans relancer la création du paquet du jeu. La cause, la création de l’archive et le lancement du jeu exigent chacun une preuve distincte. |
| `/ecu:review-game-features <question>` | Vérifie les dépendances des plugins Game Feature facultatifs ainsi que l’ajout et le retrait des composants sur les acteurs, à partir des seuls relevés fournis et sans modifier le projet. |
| `/ecu:review-level-switches <question>` | Compare les valeurs actuelles aux valeurs enregistrées et signale les modifications non enregistrées qui risquent d’être perdues lors d’un changement, d’un rechargement ou de la création d’un niveau. Ne modifie pas l’état de l’éditeur. |
| `/ecu:trace-ability <question>` | Vérifie dans les journaux existants l’attribution et l’activation des capacités dans le GAS, leurs coûts et délais de récupération ainsi que la prédiction côté client, sans activer de capacité ni modifier l’état du jeu. Suit aussi les interactions entre équipement et effets dans le GAS et les systèmes de capacités personnalisés. |
| `/ecu:trace-mass-smart-objects <question>` | Examine les mises à jour effectuées par les processeurs Mass Entity, la synchronisation de Mass vers les acteurs et la réservation des emplacements des Smart Objects à partir des seuls relevés fournis, sans modifier le projet. |
| `/ecu:trace-pcg <question>` | Analyse uniquement les relevés fournis pour déterminer pourquoi le graphe PCG d’Unreal Engine produit des résultats absents, incohérents ou tardifs selon les cellules. Ne régénère aucun contenu. |
| `/ecu:check-generated-layout <question>` | Évalue séparément la reproductibilité de la génération du niveau et l’accessibilité des sorties obligatoires à partir des seuls relevés fournis. Ne relance pas la génération. |
| `/ecu:trace-animation <question>` | Cherche pourquoi les os concernés restent immobiles pendant la lecture d’un montage d’animation en se fondant uniquement sur les graphes et les relevés de poses fournis. N’interroge pas l’éditeur et n’exporte aucun graphe. |
| `/ecu:inspect-material-shaders <question>` | Sur demande explicite, vérifie les affectations de matériaux, les paramètres redéfinis et les connexions du graphe à partir des seules données fournies. Distingue les statistiques des shaders du temps d’exécution mesuré sur le GPU. Ne modifie ni l’éditeur ni les aperçus non enregistrés. |
| `/ecu:trace-gameplay-ui <question>` | Analyse le focus, le routage des entrées, les appels répétés à une même fonction de rappel et les valeurs affichées à tort dans UMG, Slate et CommonUI sans modifier le jeu ni l’éditeur. |
| `/ecu:fab <question>` | Recherche des produits et des vendeurs sur Fab et consulte votre bibliothèque. Compare les prix par licence et la compatibilité, puis explique l’état de l’importation d’après les données disponibles, sans rien télécharger. Sur demande explicite, ECU présente les options d’importation du contenu choisi et attend votre accord avant le téléchargement. |
| `/ecu:fix-crash <symptom or report>` | Vérifie que le rapport d’incident correspond à la version compilée, reproduit le plantage et teste une correction ciblée. |
| `/ecu:optimize-level [scope]` | Vérifie 40 réglages de maillages statiques, d’éclairage et de végétation dans le niveau chargé ou sur les acteurs sélectionnés, sans rien modifier. L’analyse par défaut et l’aperçu (`preview`) sont en lecture seule. Pour cinq vérifications, le [plugin facultatif pour UE 5.9](../installation.md#optional-level-edits-in-ue-59) permet d’appliquer (`apply`) ou d’annuler (`undo`) une modification. Chaque action demande une confirmation distincte. |
| `/ecu:profile <scenario and metric>` | Compare des mesures reproductibles et signale les résultats non concluants. |
| `/ecu:upgrade-engine <current> to <target>` | Évalue la compatibilité, les cibles de compilation et les possibilités de restauration. La première analyse se fait en lecture seule. |
| `/ecu:build [--project <path>] [--target <name>] [--plugin <name>] [--mode <operation>] [--package] [--no-reopen]` | Sélectionne le projet et la cible, lance la compilation ou prépare un script à exécuter plus tard. Peut aussi créer le paquet du plugin à partir d’une copie isolée. |
| `/ecu:validate-content <scope>` | Applique les validateurs C++ existants aux ressources indiquées et repère les contrôles manquants. |
| `/ecu:package-game Win64 Development [--smoke <map>]` | Crée une nouvelle archive du jeu et permet de vérifier la carte de démarrage. |
| `/ecu:test [filter]` | Lance les tests automatisés dans l’éditeur ou sans interface graphique et présente chaque résultat. Le mode sans interface permet de vérifier la liste exacte des tests attendus. Pour vérifier l’inventaire après le redémarrage du jeu, compare les identifiants (ID) des objets à partir des seuls relevés fournis. Pour évaluer un mouvement ou un scintillement, ECU examine les images avant, pendant et après l’événement. |
| `/ecu:review [base or files]` | Classe les problèmes par gravité et précise séparément si la revue est indépendante, réalisée par l’auteur ou non vérifiée. Vérifie à nouveau les corrections approuvées sur trois cycles au maximum. |
| `/ecu:fix-bug <what goes wrong>` | Reproduit le bogue avec un test qui échoue, applique la correction minimale et en vérifie le résultat. |
| `/ecu:refactor <what>` | Réorganise le code sans modifier son comportement, avec des tests à chaque étape et des CoreRedirects en cas de renommage. |
| `/ecu:refactor-clean [scope]` | Repère le code inutilisé et les fichiers obsolètes, justifie ses conclusions et ne supprime que les éléments approuvés. |

### Examiner les mécaniques de jeu

Pour une analyse en lecture seule, indiquez à `/ecu:review` la règle attendue et fournissez les relevés d’une même tentative pour un même joueur. Demandez de s’en tenir à ces relevés. Si des éléments manquent, ECU les signale et s’arrête sans lancer Unreal, exécuter de tests ni modifier les sauvegardes.

- [Interaction des règles](../../skills/unreal-standards/references/build-and-test.md#gameplay-interactions-ecu). Avec `/ecu:plan`, déterminez quel système gère chaque valeur, à quel moment une modification prend effet et ce qui doit se passer si le joueur relâche le bouton et annule l’action au même tick.
- [Commandes, déplacements et combat](../../skills/unreal-standards/references/build-and-test.md#player-controls-movement-and-combat-ecu). Demandez à `/ecu:test` de concevoir le test uniquement. Si la manette se déconnecte dans une boutique, la sélection reste-t-elle en place, les indications passent-elles au clavier et une seule confirmation permet-elle d’acheter exactement un article ? Les autres cas portent sur la hauteur des sauts à différentes fréquences d’images, le moment de l’attaque et la collision, les rechargements interrompus, les tirs chargés et l’identification des objets à ramasser sans se fier à la couleur.
- [Capacités et équipement](../../skills/unreal-standards/references/gameplay-abilities.md#abilities-equipment-and-synergies-ecu). Avec `/ecu:trace-ability`, vérifiez si le retrait d’une arme laisse au joueur une capacité également accordée par une autre source. Comparez le cumul des effets, les bonus d’ensemble, les états incompatibles, les déclenchements en chaîne ainsi que le coût et le délai de récupération d’une capacité annulée.
- [Progression, inventaire et sauvegardes](../../skills/unreal-standards/references/save-games.md#progression-inventory-and-persistence-ecu). Un joueur possède 10 pièces et en dépense 3 pour une traversée. Il doit lui en rester 7 à l’arrivée et toujours 7 à la reprise de la partie. Vérifiez la destination et le solde. Comparez aussi la situation avant et après pour les récompenses de quête lors d’une migration, les objets ramassés en avance, la fabrication, les transferts, les gains de plusieurs niveaux et les plafonds de niveau.

### Exploiter les relevés d’Unreal

Fournissez à ECU les journaux, les captures et les chemins des assets concernés en précisant le résultat attendu et le résultat observé.

- Comparez les identifiants des objets, l’historique des transactions et les valeurs avant le déverrouillage du panneau Détails et après la synchronisation. Si l’historique manque, bloquez la modification.
- La vérification hors ligne porte sur des rapports simulant le renommage d’une seule ressource. Demandez deux autorisations distinctes pour l’aperçu dans le projet et les modifications.
- Pour un import depuis [Fab](../../skills/unreal-mcp/references/fab-install.md), nommez uniquement les contenus que vous possédez ou qui sont gratuits. Confirmez le projet et le format, puis approuvez l’aperçu avant le téléchargement. Une fois l’import terminé dans l’éditeur, vérifiez le résultat. Autorisez séparément l’enregistrement des seuls paquets de la liste qui viennent d’être créés par cet import et restent à enregistrer.
- Avec `fix-bug`, comparez les réglages de collision et de chevauchement des deux composants dans [Chaos](../../skills/unreal-standards/references/physics-collision.md). Avant de changer de carte, vérifiez les cellules de [World Partition](../../skills/unreal-standards/references/world-partition.md), les Data Layers et les paquets externes OFPA.
- Comparez les liaisons d’objets et les instants de changement de plan dans [Sequencer](../../skills/unreal-standards/references/sequencer.md) au rendu de Movie Render Graph.
- Après la réapparition du personnage, utilisez `trace-gameplay-ui` pour comparer le routage des entrées dans [CommonUI](../../skills/unreal-standards/references/gameplay-ui.md) et les abonnements MVVM.
- Avec `plan`, examinez d’abord l’occlusion sonore native. Pour les trajets indirects du son, vous pouvez aussi envisager [Vercidium Audio](../../skills/plan/SKILL.md).
- Utilisez `trace-animation` pour examiner [IK Retargeter](../../skills/unreal-standards/references/animation-rigging.md) et Control Rig à partir des seuls relevés fournis, sans interroger le rig dans l’éditeur.
- Pour `profile`, fournissez des captures de [Nanite](../../skills/unreal-standards/references/rendering-lighting.md), Lumen et MegaLights prises dans les mêmes conditions. Évaluez séparément le coût de calcul et la qualité visuelle.
- Pour Landscape, vérifiez avec `fix-bug` la couverture de la [RVT](../../skills/unreal-standards/references/landscape-foliage.md#ground-and-grass) et la texture réellement lue par l’échantillonneur. Distinguez la végétation placée à la main de celle générée par PCG. Pour [Groom](../../skills/unreal-standards/references/landscape-foliage.md#groom-binding-and-visibility), contrôlez la liaison et le niveau de détail (LOD).
- Comparez les poids de la couche peinte au masque d’herbe. Pour le vent, vérifiez la distance de désactivation du [WPO](../../skills/unreal-standards/references/landscape-foliage.md#surviving-instances-and-wind).
- Limitez [`editor-script`](../../skills/editor-script/SKILL.md) à l’examen des propositions d’agencement du graphe de matériau ou de redéfinition de paramètres scalaires. Un seul aperçu non enregistré ou non vérifié bloque tout le lot. Aucun matériau n’est modifié.
- Avec `review`, contrôlez la réutilisation des maillages, les résultats obsolètes et les collisions dans [Geometry Scripting](../../skills/unreal-standards/references/geometry-script.md).
- Examinez uniquement les plugins activés explicitement. UE 5.9 classe [Mutable](../../skills/unreal-standards/references/opt-in-plugins.md) en Production et Mover, GameplayCameras, UnrealCanvas et InputToolset en Experimental. Vérifiez séparément leur disponibilité à l’exécution.
- Avec `validate-content`, vérifiez les liens des dialogues, des quêtes et de [StateTree](../../skills/unreal-standards/references/build-and-test.md#cross-asset-references) à partir des relevés. [`check-evidence.mjs`](../../skills/unreal-standards/references/blueprints.md#review-a-headless-compile) vérifie une liste de 1 à 32 chemins de Blueprints approuvés sans lancer de compilation.
- `package-game` utilise `Development` par défaut. Demandez explicitement `Win64 Shipping`. Vérifiez séparément le reçu de compilation du jeu (`.target`) et son démarrage. En multijoueur, documentez les trois processus distincts du serveur et des deux clients ainsi que le port de jeu auquel le serveur est lié.

[Validation dans Unreal](../../COMPATIBILITY.md#unreal-validation) · [Si Codex affiche une skill sans pouvoir la lire sous Windows](../troubleshooting.md#codex-lists-a-skill-but-cannot-read-it-on-windows)

<a name="build"></a>

## Compiler un projet ou un plugin

Live Coding permet d’appliquer certaines modifications du corps des fonctions. Fermez l’éditeur pour modifier les en-têtes, le système de réflexion, `Build.cs` ou `.uplugin`, ou pour ajouter des modules ou des plugins. Avant de compiler une mise à jour de plugin, vérifiez `Version` et `VersionName`.

La session du panneau prend fin à la fermeture de l’éditeur. Enregistrez votre travail, vérifiez la cible de compilation, fermez vous-même l’éditeur et exécutez le script de lancement préparé. Rouvrez le projet pour vérifier le résultat. La préparation du script ne déclenche aucune compilation.

| OS | `Saved/ECU/` |
| --- | --- |
| Windows | `ECUBuild.bat` |
| macOS | `ECUBuild.command` |
| Linux | `ECUBuild.sh` |

Depuis un terminal, confirmez la fermeture de l’éditeur. Utilisez `--no-reopen` pour le laisser fermé. Remplacez la cible et les chemins des exemples par ceux de votre projet.

| Fonction | Commande |
| --- | --- |
| Régénérer les fichiers de l’IDE sans compiler | `/ecu:build --mode regenerate` |
| Régénérer les fichiers et compiler | `/ecu:build --target PilotEditor --mode regenerate-build` |

### Vérifier une compilation après le premier lancement

Exécutez cette commande depuis la racine du dépôt ECU avec les options de compilation initiales. La vérification de l’état ne lance aucune compilation et n’écrit rien dans `Saved/ECU/`. Si elle renvoie `stale`, examinez les différences avant de lancer une compilation incrémentale.

```sh
node scripts/build-project.mjs --project "C:/Projects/Pilot" --status
```

### Création des paquets

Par défaut, le paquet du plugin contient le code source. La deuxième commande produit un plugin précompilé pour votre plateforme de bureau. Testez-le dans un nouveau projet avec la même version compilée du moteur. Conservez tout le paquet, y compris `Source/` pour les en-têtes publics et les règles des modules, et `Intermediate/` pour les fichiers nécessaires à l’édition de liens.

```text
/ecu:build --plugin OrbitCheck --package
/ecu:build --plugin OrbitCheck --package --binary-only
```

Le paquet du jeu se crée séparément. Remplacez la carte de l’exemple par votre carte de démarrage.

```text
/ecu:package-game Win64 Development --smoke /Game/Maps/Entry
```

[UE 5.9](../../COMPATIBILITY.md#repeat-the-unreal-check) · [--binary-only](../../skills/unreal-standards/references/plugin-packaging.md#binary-only-distribution)

### Gestion de versions

Par défaut, ECU fonctionne en lecture seule. Confirmez quel système gère chaque chemin. Le [rapport d’état](../../skills/unreal-standards/references/git-workflow.md#read-only-file-status) indique les modifications non enregistrées, les verrous et les conflits à partir des données fournies. Si le fournisseur est hors ligne, l’état des verrous reste inconnu.

Le jeu peut utiliser Lore et un plugin réutilisable garder son propre dépôt Git. ECU peut déterminer à quel dépôt appartient chaque ressource, signaler les fichiers qui risquent d’être envoyés ensemble par erreur et [préparer une restauration à partir d’un commit Git précis](../../skills/unreal-standards/references/git-workflow.md#plan-plugin-dependency-restoration) sans écraser le travail local.

Avec UE 5.9 sous Win64, [Apply](../../skills/unreal-standards/references/git-workflow.md#apply-one-local-svn-or-lore-operation) permet d’extraire, de verrouiller ou d’ajouter un seul fichier dans un espace de travail local SVN ou Lore. Une fois l’aperçu approuvé, ECU vérifie à nouveau le fichier avant d’agir. SVN vérifie le verrou de la copie de travail. Le nom affiché est un alias fourni à ECU. Avec Lore, ECU s’arrête si le chemin relève d’un Link ou d’un Layer ou si le dépôt responsable reste incertain.

<a name="agents"></a>

## Agents et conventions d’Unreal

| ECU | Fonction |
| --- | --- |
| `ecu:ue-planner` | Définit les modules, leurs responsabilités et les tests |
| `ecu:ue-test-writer` | Écrit les tests automatisés avant l’implémentation et ne modifie que les fichiers de test qui lui sont attribués |
| `ecu:ue-build-resolver` | Corrige les erreurs de compilation avec un minimum de modifications |
| `ecu:ue-cpp-reviewer` | Examine le code C++ sans le modifier. La revue est indépendante uniquement si une autre personne que l’auteur compare les modifications actuelles aux exigences. |

Les clients qui utilisent les skills portables reçoivent un guide pour chaque rôle. Les skills communes `unreal-standards` et `unreal-mcp` couvrent les conventions et l’intégration à l’éditeur. Gardez la logique du jeu en C++, réservez Python à l’éditeur et préservez les références des Blueprints quand vous renommez des symboles.

<a name="hooks"></a>

## Hooks et sécurité

Les hooks autorisés vérifient le contexte de la session, protègent les fichiers générés et les dossiers du moteur et peuvent formater le code C++ avec `clang-format`. Les skills portables s’installent sans hooks par défaut. Examinez les intégrations natives avant de les activer.

Faites une sauvegarde. Pour restaurer un plugin dont vous avez les sources sous Windows x64, vérifiez l’aperçu de l’opération. Elle doit se limiter au dossier Intermediate/Build/Win64/x64 de ce plugin. Le nettoyage d’une cible peut toucher d’autres modules. Ne supprimez jamais les dossiers `Binaries`, `Intermediate` ou `Saved` du projet pour gagner du temps.

[Hooks facultatifs](../installation.md#native-client-matrix) · [Win64 x64](../troubleshooting.md#recover-one-plugin-on-windows-x64)

<a name="settings"></a>

## Paramètres et outils

| ECU | Fonction |
| --- | --- |
| `UE_ENGINE_DIR` | Dossier racine du moteur contenant `Engine/`. Si vous changez le chemin, ouvrez un nouveau terminal et relancez le diagnostic. |
| `ECU_IN_EDITOR=1` / `0` | Forcer ou désactiver le mode éditeur |
| `ECU_OFFLINE=1` | Désactiver la recherche de mises à jour à distance |

Depuis la racine du dépôt, prévisualisez la compilation avant de préparer un script de lancement. Consultez la liste des scripts pour créer la structure initiale, vérifier les versions, analyser les modules ou lancer des tests sans interface graphique.

```sh
node scripts/build-project.mjs --project "C:/Projects/Pilot"
```

[Scripts](../../README.md#helper-scripts) · [Compatibilité](../../COMPATIBILITY.md)

<a name="troubleshooting"></a>

## Dépannage

S’il manque des skills, vérifiez si elles ont été installées pour votre compte ou pour le projet, redémarrez le client et contrôlez les autorisations des hooks. Si le serveur MCP est inaccessible, vérifiez l’éditeur, les plugins et la configuration. Rétablissez la connexion après le redémarrage. Si une approbation est en attente, examinez l’action exacte avant de réessayer.

[Guide de dépannage](../troubleshooting.md) · [Unreal MCP](../../README.md#connect-the-unreal-mcp)

<a name="faq"></a>

## Questions fréquentes

**ECU crée-t-il des Blueprints ?**

Oui. `/ecu:blueprint` examine les Blueprints existants en lecture seule par défaut. Vous pouvez demander explicitement, dans une requête distincte, la création d’un seul Actor Blueprint ou la modification d’une seule partie d’un Actor Blueprint existant. Dans les deux cas, vous devez examiner et approuver l’aperçu. Avant la création, ECU vérifie que le dossier existe et autorise l’écriture. Il utilise le nom exact approuvé avec le préfixe `BP_` et s’arrête en cas de conflit sans rien écraser. ECU préserve les références existantes, utilise par défaut le C++ pour la logique de jeu et n’expose aucune nouvelle interface C++ aux Blueprints.

**Quelle cible choisir pour Grok Build ?**

Utilisez `cursor` pour l’éditeur Grok Build ou Cursor et `grok` pour le terminal.

**Où sont stockés les résultats de compilation ?**

Conservez `Saved/ECU/BuildResult.json` jusqu’à ce que la prochaine session vérifie les fichiers d’entrée et de sortie. L’aperçu par défaut de la compilation ne crée ni fichier de résultat ni script de lancement.

<a name="contribute"></a>

## Contributions et assistance

Proposez les corrections de traduction sur la branche `dev`. Conservez les commandes et les identifiants tels quels. Précisez le client utilisé et les étapes testées. Masquez les chemins privés et les données du projet avant de partager vos rapports. Signalez les problèmes de sécurité en privé.

[Contribuer](../../CONTRIBUTING.md#your-first-pull-request) · [Signaler une vulnérabilité](../../SECURITY.md) · [GitHub Issues](https://github.com/ItBeSky/ecu/issues/new/choose)

Projet indépendant sous licence MIT, sans affiliation à Epic Games ni à Anthropic. [MIT](../../LICENSE)
