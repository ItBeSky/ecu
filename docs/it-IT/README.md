<h1 align="center">
  <img src="../ecu-overview.svg" width="100%" alt="ECU per Unreal Engine — Sviluppo in C++, ispezione dei Blueprint in sola lettura, creazione e modifica di Actor Blueprint dopo l’approvazione" />
</h1>

<p align="center" lang="it-IT"><strong>ECU privilegia lo sviluppo in C++ per Unreal Engine 5.9. Con il tuo agente di programmazione IA, pianifica, compila, testa e revisiona i plugin e il codice di gioco. La diagnosi dei Blueprint avviene in sola lettura per impostazione predefinita. Su richiesta esplicita e dopo l’approvazione dell’anteprima, ECU può creare un Actor Blueprint o modificare un unico ambito di uno esistente. ECU supporta 22 client.</strong></p>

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
  <a href="../fr-FR/README.md" lang="fr-FR">Français</a> ·
  <strong lang="it-IT">Italiano</strong> ·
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
  <a href="#support"><img src="https://img.shields.io/badge/Support-ECU-F0A133?logo=githubsponsors&amp;logoColor=white" alt="Sostieni ECU" /></a>
</p>

<a name="start"></a>

## Avvio rapido

Usa Node.js 22 o una versione successiva e npm. Per compilare codice C++, installa gli strumenti di compilazione richiesti dalla tua versione di Unreal su Windows, macOS o Linux. Puoi vedere l’anteprima dell’installazione anche a editor chiuso.

```sh
npx @mrbusysky/ecu@latest setup
```

Seleziona i client e controlla i percorsi di destinazione prima di confermare. Segui le istruzioni di registrazione mostrate dal programma di installazione, riavvia il client e verifica la versione e gli eventuali problemi segnalati.

```sh
npx @mrbusysky/ecu@latest status --offline
```

[Documentazione di riferimento in inglese](../../README.md) · [Installazione](../installation.md) · [Compatibilità](../../COMPATIBILITY.md) · [Guida alla risoluzione dei problemi](../troubleshooting.md)

<a name="support"></a>

## Partner e sponsor

Le sponsorizzazioni finanziano i test di compatibilità su progetti Unreal reali. Se vuoi condividere un progetto di esempio o partecipare ai test, scrivici su Discord indicando piattaforma, versione del motore e client.

[Sostieni ECU](../../SPONSORING.md) · [Buy Me a Coffee](https://buymeacoffee.com/itbesky) · [Discord](https://discord.gg/p5sjzMGJkx)

[Client supportati](#clients) · [Installazione e aggiornamenti](#installation) · [Editor e Unreal MCP](#mcp) · [Il tuo primo plugin](#first-plugin) · [Flussi di lavoro](#workflows) · [Compilare un progetto o un plugin](#build) · [Agenti e convenzioni di Unreal](#agents) · [Hook e sicurezza](#hooks) · [Impostazioni e strumenti](#settings) · [Risoluzione dei problemi](#troubleshooting) · [Domande frequenti](#faq) · [Contributi e assistenza](#contribute)

<a name="clients"></a>

## Client supportati

| Integrazione | Client e ID di destinazione |
| --- | --- |
| Plugin gestiti | Claude Code (`claude`), Codex (`codex`), Antigravity (`antigravity`) |
| Pacchetti facoltativi | Kimi Code (`kimi`), Gemini CLI (`gemini`), CodeBuddy (`codebuddy`), Qoder (`qoder`) |
| Hook facoltativi | Grok Build editor / Cursor (`cursor`), OpenCode (`opencode`), GitHub Copilot (`copilot`), Grok Build terminal (`grok`), Qwen Code (`qwen`), Mistral Vibe (`mistral-vibe`), Hermes Agent (`hermes`), OpenClaw (`openclaw`), Kiro (`kiro`), Pi Coding Agent (`pi`) |
| Solo skill | Zed (shared Agent Skills) (`zed`), JoyCode (`joycode`), AdaL (`adal`), Trae (`trae`), DeepSeek Harness (`deepseek`) |

Scegli un solo metodo di installazione per client. La procedura guidata sostituisce la selezione precedente. Per aggiungere client mantenendo quelli attuali, simula l’operazione dalla cartella principale del progetto con il comando seguente.

```sh
npx @mrbusysky/ecu@latest install --target cursor,opencode --project . --dry-run
```

Rimuovi `--dry-run` solo dopo aver verificato l’anteprima. Ometti `--project .` per installare le skill per il tuo account utente. Usa `--target all` per i tre plugin gestiti e `--target portable` per tutte le 19 destinazioni portabili. Attiva `--native` solo per i client supportati nei progetti di cui ti fidi.

<a name="installation"></a>

## Installazione e aggiornamenti

Per un’installazione gestita da una copia locale del repository, conserva la copia in una cartella permanente. Controlla l’anteprima prima di eseguire l’ultimo comando.

```sh
git clone https://github.com/ItBeSky/ecu.git
cd ecu
node cli/ecu.mjs doctor --offline
node cli/ecu.mjs setup --target all --offline --dry-run
```

```sh
node cli/ecu.mjs setup
```

Se usi l’archivio di una versione pubblicata, confronta il suo hash con il valore in `SHA256SUMS` prima di installarlo. Per la registrazione manuale usa il marketplace `ecu-local`. L’installazione gestita usa `ecu-managed`. Segui le istruzioni specifiche per il tuo client.

La ricerca automatica di aggiornamenti è disattivata per impostazione predefinita. Controlla l’anteprima, salva le modifiche locali e segui le istruzioni per aggiornare il client. Se vedi ancora le vecchie skill, controlla che non ci sia una seconda installazione.

[GitHub Releases](../installation.md#install-from-a-github-release) · [ecu-managed](../installation.md#update-a-managed-installation) · [ecu-local](../../README.md#manual-checkout) · [Skill portabili](../installation.md#portable-skills) · [DeepSeek Harness](../installation.md#deepseek-harness) · [DeepSeek + OpenCode](../../README.md#deepseek-with-opencode)

Dalla cartella di ECU, visualizza l’anteprima dell’installazione delle [skill del progetto Unreal](../installation.md#unreal-project-skills) in `Skills/ECU/`. Verifica i percorsi prima di rimuovere `--dry-run`. L’installazione del client è separata.

```sh
node cli/ecu.mjs install --unreal --project "path/to/project" --offline --dry-run
```

<a name="mcp"></a>

## Editor e Unreal MCP

Abilita Unreal MCP e i gruppi di strumenti necessari nell’editor. All Toolsets è facoltativo. Seleziona un client aggiornato in Unreal Assistant. Il pannello lo collega automaticamente all’editor. Il server MCP è in ascolto su 127.0.0.1 senza autenticazione. Non esporre la porta in rete. Solo la sessione principale deve effettuare le chiamate MCP, una alla volta. Riutilizza i risultati del rilevamento finché la connessione rimane attiva.

Usa prima gli strumenti disponibili direttamente. In modalità di ricerca, chiama `list_toolsets` solo se necessario. L’editor può essere aperto anche se lo strumento non compare.

- **Edit → Plugins → Unreal MCP**
- **Edit → Editor Preferences → Unreal Assistant**

Se usi il terminale, avvia l’agente nella cartella che contiene il file `.uproject`. Prima configura la connessione una volta per progetto. Per Claude Code o Codex, esegui il comando corrispondente nella console dell’editor.

| Client | Unreal Engine |
| --- | --- |
| Claude Code | `ModelContextProtocol.GenerateClientConfig ClaudeCode` → `.mcp.json` |
| Codex | `ModelContextProtocol.GenerateClientConfig Codex` → `.codex/config.toml` |
| Antigravity | Manage MCP Servers → View raw config |

Codex crea `.codex/config.toml` solo se il file non esiste. Mantieni le impostazioni esistenti. In Antigravity apri la configurazione in formato testo e aggiungi la voce seguente in `mcpServers`.

```text
"unreal-mcp": { "serverUrl": "http://127.0.0.1:8000/mcp" }
```

### Confronto offline degli indirizzi di Unreal MCP

Esegui questo comando dalla cartella principale del repository ECU. Sostituisci il percorso di esempio con quello della cartella del progetto o del file `.uproject`.

```sh
node cli/ecu.mjs doctor --compare-mcp --project "/path/to/Game.uproject" --offline
```

ECU confronta l’host, la porta e il percorso dell’URL nelle impostazioni di Claude Code, Codex e Antigravity. Non modifica i file né verifica la connessione. [Come interpretare i risultati](../troubleshooting.md#unreal-mcp-addresses-differ-between-clients)

### Verifica della configurazione

| Client | Diagnostica | Pianificazione |
| --- | --- | --- |
| Claude Code | `/ecu:doctor` | `/ecu:plan` |
| Codex | `$ecu:doctor` | `$ecu:plan` |
| Antigravity | `/ecu-doctor` | `/ecu-plan` |
| Skill portabili | `ecu-doctor` | `ecu-plan` |

Se il tuo client usa skill portabili, chiedigli di eseguire la skill specificandone il nome. La diagnostica verifica il progetto, il motore, gli strumenti di compilazione e MCP. In Codex, controlla gli hook in `/hooks` e usa `$ecu:install-agents` per installare gli agenti. In Claude Code puoi installare le regole con `/ecu:install-rules`.

<a name="first-plugin"></a>

## Il tuo primo plugin

**Esempio di richiesta**

> `/ecu:new-editor-plugin OrbitCheck` Aggiungi al menu Strumenti una voce che elenchi le texture che nessun materiale utilizza. Mostrami quali file intendi modificare e quali test proponi. Aspetta la mia approvazione prima di intervenire sui file.

Controlla la struttura dei moduli, le dipendenze e gli eventuali conflitti tra i nomi. Dopo aver approvato il piano, inizia con un test automatico che fallisce. Implementa la funzionalità e verifica che il plugin si carichi, che il menu funzioni e che i test passino. Esamina le modifiche prima del commit.

<a name="workflows"></a>

## Flussi di lavoro

La tabella presenta 44 flussi di lavoro e due nomi precedenti del comando per il pannello Dettagli nella sintassi di Claude Code. Sostituisci `/ecu:` con `$ecu:` in Codex, con `/ecu-` in Antigravity e con `ecu-` per le skill portabili. Richiedi esplicitamente la compilazione, la creazione del pacchetto di gioco e l’ispezione dei materiali.

Le [regole di selezione](../../COMPATIBILITY.md#workflow-coverage) consentono al client di scegliere automaticamente fra 43 voci per ciascun formato. Verifica nella sessione quale voce ha scelto.

Se il client ignora le indicazioni di ECU sul controllo delle versioni o sull’ottimizzazione dei livelli, puoi aggiungere l’[istruzione facoltativa per la scelta della skill](../installation.md#optional-version-control-and-level-review-instruction) a un file del progetto che il client legge all’avvio, come `AGENTS.md`. ECU non la aggiunge mai automaticamente. L’istruzione non concede autorizzazioni aggiuntive.

| Comando | Funzione |
| --- | --- |
| `/ecu:doctor [folder]` | Controlla Node.js, il progetto, il motore, gli strumenti di compilazione, Unreal MCP, clang-format e .gitignore. Suggerisce le correzioni. |
| `/ecu:plan <what>` | Esamina il progetto, pianifica moduli, passaggi e test, poi attende la tua approvazione. Con il tuo permesso, registra i progressi di ogni fase nello stesso piano per riprendere il lavoro su richiesta. |
| `/ecu:new-editor-plugin <Name> [what]` | Mostra la struttura di un plugin di tipo Editor, Runtime o misto. Dopo l’approvazione, lo crea, lo compila, lo testa e lo revisiona. |
| `/ecu:add-module <plugin> <Name> [Type] [LoadingPhase]` | Mostra le modifiche, aggiunge un modulo Editor o Runtime e aggiorna il descrittore del plugin. |
| `/ecu:add-menu-button <where> <label>` | Aggiunge un’azione al menu Strumenti, alla barra degli strumenti o al menu del Content Browser. |
| `/ecu:add-editor-tab <Name>` | Crea una scheda ancorabile con un pannello Slate e una voce di menu per aprirla. |
| `/ecu:details-panel-customization-and-review <Type>` | Personalizza o esamina il pannello Dettagli dopo aver verificato se bastano i metadati di UPROPERTY. |
| `/ecu:details-panel-customization <Type>` | Nome precedente di `details-panel-customization-and-review`. Solo su richiesta esplicita. |
| `/ecu:add-details-customization <Type>` | Nome precedente di `details-panel-customization-and-review`. Solo su richiesta esplicita. |
| `/ecu:add-settings-page <what>` | Aggiunge preferenze personali in Editor Preferences o valori predefiniti condivisi in Project Settings. |
| `/ecu:add-asset-type <Name>` | Definisce un tipo di asset con la sua classe, la definizione, la factory e il prefisso per il nome. |
| `/ecu:add-commandlet <Name>` | Crea un’attività in batch senza interfaccia grafica. Per impostazione predefinita ne simula l’esecuzione. |
| `/ecu:add-mcp-toolset <what>` | Consente agli agenti di richiamare le funzioni del plugin tramite Unreal MCP. |
| `/ecu:add-replicated-feature <what>` | Replica proprietà o un componente oppure aggiunge RPC lato server. Convalida ogni richiesta sul server ed esegue test con più giocatori. |
| `/ecu:add-online-service <feature> [service]` | Integra servizi come accesso, sessioni e salvataggi nel cloud tramite Online Subsystem. Chiede conferma prima di aggiungere un servizio. |
| `/ecu:add-dedicated-server [platform]` | Verifica il supporto per la compilazione di un server dedicato, pianifica il target Server e isola il codice per Windows e Linux. |
| `/ecu:add-backend-service <feature> [provider]` | Individua il sistema responsabile dei dati persistenti, confronta i fornitori, isola l’integrazione e pianifica test offline. |
| `/ecu:editor-script <task> [folder]` | Mostra in anteprima un’operazione in batch con Python riservata all’editor, rileva i conflitti e verifica le modifiche approvate. |
| `/ecu:blueprint [object-path] <question>` | Segue l’esecuzione e il flusso dei dati in sola lettura per impostazione predefinita. Su richiesta esplicita e separata, dopo l’approvazione dell’anteprima, modifica un unico ambito di un Actor Blueprint esistente o ne crea uno solo in una cartella verificata. Usa il nome esatto approvato con il prefisso `BP_` senza sovrascrivere risorse. |
| `/ecu:review-blueprint-creation <question>` | Verifica nome, destinazione e condizioni di salvataggio di un Actor Blueprint in base ai dati forniti. |
| `/ecu:trace-blueprint-branches <question>` | Segue le diramazioni di un Blueprint e confronta i valori delle istanze in base ai dati forniti. |
| `/ecu:review-blueprint-undo-redo <question>` | Verifica gli effetti di Annulla e Ripristina in un Blueprint prima e dopo la compilazione usando solo i dati forniti, senza modificare lo stato dell’editor. |
| `/ecu:diagnose-missing-assets [asset path] <question>` | Segue un asset mancante o caricato in modo errato dal riferimento di origine fino al suo utilizzo in fase di esecuzione, senza modificare il progetto. |
| `/ecu:diagnose-packaging-failure <question>` | Legge solo i log UAT e `COOK` forniti e indica il codice di uscita e il primo pacchetto mancante senza ripetere il packaging. Servono prove distinte per la causa, la creazione dell’archivio e l’avvio del gioco. |
| `/ecu:review-game-features <question>` | Verifica le dipendenze dei plugin Game Feature opzionali e l’aggiunta e la rimozione dei componenti degli attori usando solo i dati forniti, senza modificare il progetto. |
| `/ecu:review-level-switches <question>` | Confronta i valori correnti con quelli salvati e indica quali modifiche non salvate si rischia di perdere cambiando livello, ricaricandolo o creandone uno nuovo. Lascia invariato lo stato dell’editor. |
| `/ecu:trace-ability <question>` | Esamina i log esistenti per individuare problemi di assegnazione e attivazione delle abilità, costi, tempi di recupero e predizione lato client nel GAS, senza attivare abilità né modificare lo stato del gioco. Ricostruisce anche le interazioni tra equipaggiamento ed effetti nel GAS e nei sistemi di abilità personalizzati. |
| `/ecu:trace-mass-smart-objects <question>` | Esamina gli aggiornamenti eseguiti dai processori di Mass Entity, la sincronizzazione da Mass agli attori e la prenotazione degli slot degli Smart Object usando solo i dati forniti, senza modificare il progetto. |
| `/ecu:trace-pcg <question>` | Usa solo i dati forniti per capire perché il grafo PCG di Unreal Engine non produce risultati in alcune celle, restituisce risultati incoerenti o impiega troppo tempo. Non rigenera i contenuti. |
| `/ecu:check-generated-layout <question>` | Verifica separatamente se la generazione del livello è riproducibile e se tutte le uscite obbligatorie sono raggiungibili. Usa solo i dati forniti e non ripete la generazione. |
| `/ecu:trace-animation <question>` | Usa solo i grafi e i dati delle pose forniti per capire perché le ossa interessate restano ferme durante la riproduzione di un montaggio di animazione. Non interroga l’editor né esporta grafi. |
| `/ecu:inspect-material-shaders <question>` | Su richiesta esplicita, verifica le assegnazioni dei materiali, i parametri sovrascritti e le connessioni del grafo usando solo i dati forniti. Distingue le statistiche degli shader dal tempo di esecuzione misurato sulla GPU. Non modifica l’editor né le anteprime non salvate. |
| `/ecu:trace-gameplay-ui <question>` | Analizza il focus, l’instradamento degli input, le chiamate ripetute alla stessa callback e i valori errati visualizzati in UMG, Slate e CommonUI senza modificare il gioco o l’editor. |
| `/ecu:fab <question>` | Cerca prodotti e venditori su Fab e consulta la tua libreria. Confronta i prezzi per licenza e la compatibilità e spiega lo stato dell’importazione in base ai dati disponibili, senza scaricare nulla. Se chiedi di importare un contenuto specifico, mostra i dettagli e attende la tua approvazione prima di scaricarlo. |
| `/ecu:fix-crash <symptom or report>` | Verifica che il rapporto di arresto anomalo corrisponda alla build, riproduce il problema e testa una correzione mirata. |
| `/ecu:optimize-level [scope]` | Verifica 40 impostazioni di mesh statiche, illuminazione e vegetazione nel livello caricato o negli attori selezionati senza apportare modifiche. L’analisi predefinita e l’anteprima (`preview`) sono in sola lettura. Per cinque controlli, il [plugin facoltativo per UE 5.9](../installation.md#optional-level-edits-in-ue-59) consente di applicare (`apply`) e annullare (`undo`) una modifica. Ogni azione richiede una conferma separata. |
| `/ecu:profile <scenario and metric>` | Confronta misurazioni ripetibili e segnala i risultati non conclusivi. |
| `/ecu:upgrade-engine <current> to <target>` | Valuta la compatibilità, i target di compilazione e le opzioni di ripristino. La prima analisi avviene in sola lettura. |
| `/ecu:build [--project <path>] [--target <name>] [--plugin <name>] [--mode <operation>] [--package] [--no-reopen]` | Seleziona progetto e target, avvia la compilazione o prepara uno script di avvio. Su richiesta crea il pacchetto del plugin da una copia isolata. |
| `/ecu:validate-content <scope>` | Esegue i validatori C++ esistenti sugli asset indicati e individua i controlli mancanti. |
| `/ecu:package-game Win64 Development [--smoke <map>]` | Crea un nuovo archivio del gioco e consente di verificare la mappa iniziale. |
| `/ecu:test [filter]` | Esegue i test automatici nell’editor o senza interfaccia grafica e riporta ogni risultato. In modalità senza interfaccia può verificare l’elenco esatto dei test previsti. Per verificare il ripristino dell’inventario dopo il riavvio del gioco, confronta gli ID degli oggetti solo nei dati forniti. Per valutare il movimento o lo sfarfallio, esamina i fotogrammi prima, durante e dopo l’evento. |
| `/ecu:review [base or files]` | Classifica i problemi per gravità e indica separatamente se la revisione è indipendente, svolta dall’autore o non verificata. Ricontrolla le correzioni approvate per un massimo di tre cicli. |
| `/ecu:fix-bug <what goes wrong>` | Riproduce il bug con un test che fallisce, applica la correzione minima e verifica il risultato. |
| `/ecu:refactor <what>` | Riorganizza il codice preservandone il comportamento, con test a ogni passaggio e CoreRedirects in caso di rinomina. |
| `/ecu:refactor-clean [scope]` | Individua codice inutilizzato e file obsoleti, documenta i riscontri e rimuove solo ciò che approvi. |

### Verificare le meccaniche di gioco

Per un’analisi in sola lettura, indica a `/ecu:review` la regola prevista e fornisci i dati di un singolo tentativo dello stesso giocatore. Chiedi di usare solo quei dati. Se mancano informazioni, ECU segnala quali e si ferma senza avviare Unreal, eseguire test o modificare i salvataggi.

- [Interazioni tra regole](../../skills/unreal-standards/references/build-and-test.md#gameplay-interactions-ecu). Usa `/ecu:plan` per individuare quale sistema gestisce ogni valore, quando ha effetto una modifica e cosa deve succedere se il giocatore rilascia il pulsante e annulla l’azione nello stesso tick.
- [Comandi, movimento e combattimento](../../skills/unreal-standards/references/build-and-test.md#player-controls-movement-and-combat-ecu). Chiedi a `/ecu:test` solo di progettare il test. Se il controller si disconnette in un negozio, la selezione rimane invariata, i suggerimenti mostrano i tasti della tastiera e una singola conferma acquista un solo articolo? Altri casi riguardano l’altezza del salto a diverse frequenze dei fotogrammi, i tempi di attacco e le collisioni, le ricariche interrotte, i colpi caricati e il riconoscimento degli oggetti da raccogliere senza affidarsi al colore.
- [Abilità ed equipaggiamento](../../skills/unreal-standards/references/gameplay-abilities.md#abilities-equipment-and-synergies-ecu). Con `/ecu:trace-ability` verifica se, quando si rimuove un’arma, il giocatore conserva un’abilità conferita anche da un’altra fonte. Confronta il cumulo degli effetti, i bonus dei set, gli stati incompatibili, le attivazioni a catena e il costo e il tempo di recupero di un’abilità annullata.
- [Progressione, inventario e salvataggi](../../skills/unreal-standards/references/save-games.md#progression-inventory-and-persistence-ecu). Un giocatore ha 10 monete e ne paga 3 per una traversata. Deve averne 7 all’arrivo e ancora 7 alla ripresa della partita. Controlla sia la destinazione sia il saldo. Confronta il prima e il dopo anche per le ricompense delle missioni dopo una migrazione, gli oggetti raccolti in anticipo, la creazione di oggetti, i trasferimenti, i passaggi di più livelli e i limiti di livello.

### Usare i dati registrati in Unreal

Fornisci a ECU i log, le acquisizioni e i percorsi degli asset interessati e descrivi il risultato atteso e quello osservato.

- Confronta gli ID degli oggetti, la cronologia delle transazioni e i valori prima di sbloccare il pannello Dettagli e dopo la sincronizzazione. Se manca la cronologia, mantieni bloccate le modifiche.
- La verifica offline esamina rapporti simulati sulla rinomina di un singolo asset. Chiedi autorizzazioni separate per l’anteprima nel progetto e per le modifiche.
- Per l’importazione da [Fab](../../skills/unreal-mcp/references/fab-install.md), indica per nome solo i contenuti che possiedi o che sono gratuiti. Conferma il progetto e il formato e approva l’anteprima prima del download. Al termine dell’importazione nell’editor, verifica il risultato. Indica per nome i nuovi pacchetti importati ancora da salvare e autorizza separatamente il salvataggio solo di quelli.
- Con `fix-bug`, confronta le impostazioni di collisione e sovrapposizione di entrambi i componenti in [Chaos](../../skills/unreal-standards/references/physics-collision.md). Prima di cambiare mappa, verifica le celle di [World Partition](../../skills/unreal-standards/references/world-partition.md), i Data Layers e i pacchetti esterni di OFPA.
- Confronta i collegamenti degli oggetti e i tempi dei tagli in [Sequencer](../../skills/unreal-standards/references/sequencer.md) con il risultato di Movie Render Graph.
- Dopo il respawn del personaggio, usa `trace-gameplay-ui` per confrontare l’instradamento degli input in [CommonUI](../../skills/unreal-standards/references/gameplay-ui.md) e le sottoscrizioni MVVM.
- Con `plan`, valuta prima l’occlusione audio nativa. Per i percorsi indiretti del suono puoi prendere in considerazione anche [Vercidium Audio](../../skills/plan/SKILL.md).
- Usa `trace-animation` per esaminare [IK Retargeter](../../skills/unreal-standards/references/animation-rigging.md) e Control Rig solo in base ai dati forniti, senza interrogare il rig nell’editor.
- Per `profile`, fornisci acquisizioni di [Nanite](../../skills/unreal-standards/references/rendering-lighting.md), Lumen e MegaLights effettuate nelle stesse condizioni. Valuta separatamente il costo di elaborazione e la qualità visiva.
- Per Landscape, verifica con `fix-bug` la copertura della [RVT](../../skills/unreal-standards/references/landscape-foliage.md#ground-and-grass) e quale texture legge il campionatore. Distingui la vegetazione collocata a mano da quella generata da PCG. Per [Groom](../../skills/unreal-standards/references/landscape-foliage.md#groom-binding-and-visibility), controlla il collegamento alla mesh e il livello di dettaglio (LOD).
- Confronta i pesi del livello dipinto con la maschera dell’erba. Per il vento, controlla a quale distanza si disattiva il [WPO](../../skills/unreal-standards/references/landscape-foliage.md#surviving-instances-and-wind).
- Usa [`editor-script`](../../skills/editor-script/SKILL.md) solo per esaminare le proposte di disposizione dei nodi nel grafo del materiale o di ridefinizione dei parametri scalari. Una sola anteprima non salvata o non verificata blocca l’intero lotto. I materiali restano invariati.
- Con `review`, verifica il riutilizzo delle mesh, i risultati obsoleti e le collisioni in [Geometry Scripting](../../skills/unreal-standards/references/geometry-script.md).
- Esamina solo i plugin abilitati esplicitamente. In UE 5.9, [Mutable](../../skills/unreal-standards/references/opt-in-plugins.md) è classificato come Production, mentre Mover, GameplayCameras, UnrealCanvas e InputToolset sono classificati come Experimental. Verifica separatamente la disponibilità in fase di esecuzione.
- Usa `validate-content` per verificare i collegamenti di dialoghi, missioni e [StateTree](../../skills/unreal-standards/references/build-and-test.md#cross-asset-references) in base ai dati registrati. [`check-evidence.mjs`](../../skills/unreal-standards/references/blueprints.md#review-a-headless-compile) controlla un elenco contenente da 1 a 32 percorsi autorizzati di Blueprint senza avviare la compilazione.
- `package-game` usa `Development` per impostazione predefinita. Richiedi esplicitamente `Win64 Shipping`. Verifica separatamente la ricevuta di compilazione del gioco (`.target`) e l’avvio. Per il multigiocatore, documenta i tre processi distinti del server e dei due client e la porta di gioco a cui è associato il server.

[Convalida in Unreal](../../COMPATIBILITY.md#unreal-validation) · [Se Codex elenca una skill su Windows ma non riesce a leggerla](../troubleshooting.md#codex-lists-a-skill-but-cannot-read-it-on-windows)

<a name="build"></a>

## Compilare un progetto o un plugin

Live Coding può applicare alcune modifiche al corpo delle funzioni. Chiudi l’editor per modificare i file di intestazione, il sistema di reflection, `Build.cs` o `.uplugin`, o per aggiungere moduli o plugin. Prima di compilare un aggiornamento del plugin, controlla `Version` e `VersionName`.

La sessione del pannello termina alla chiusura dell’editor. Salva il lavoro, verifica il target di compilazione, chiudi personalmente l’editor ed esegui lo script di avvio preparato. Riapri il progetto per verificare il risultato. La preparazione dello script non avvia la compilazione.

| OS | `Saved/ECU/` |
| --- | --- |
| Windows | `ECUBuild.bat` |
| macOS | `ECUBuild.command` |
| Linux | `ECUBuild.sh` |

Se lavori dal terminale, conferma prima di chiudere l’editor. Usa `--no-reopen` per lasciarlo chiuso. Sostituisci il target e i percorsi degli esempi con quelli del tuo progetto.

| Funzione | Comando |
| --- | --- |
| Rigenerare i file dell’IDE senza compilare | `/ecu:build --mode regenerate` |
| Rigenerare i file e compilare | `/ecu:build --target PilotEditor --mode regenerate-build` |

### Verificare una build dopo il primo avvio

Esegui questo comando dalla cartella principale della copia locale di ECU con le opzioni di compilazione originali. Il controllo dello stato non avvia la compilazione e non scrive in `Saved/ECU/`. Se restituisce `stale`, esamina le differenze prima di avviare una compilazione incrementale.

```sh
node scripts/build-project.mjs --project "C:/Projects/Pilot" --status
```

### Creazione dei pacchetti

Per impostazione predefinita il pacchetto del plugin include il codice sorgente. Il secondo comando genera un plugin precompilato per la piattaforma desktop in uso. Provalo in un progetto nuovo con la stessa build del motore. Conserva tutto il pacchetto, inclusi `Source/` per le intestazioni pubbliche e le regole dei moduli e `Intermediate/` per i file di input del linker.

```text
/ecu:build --plugin OrbitCheck --package
/ecu:build --plugin OrbitCheck --package --binary-only
```

Il pacchetto di gioco va creato separatamente. Sostituisci la mappa dell’esempio con la tua mappa iniziale.

```text
/ecu:package-game Win64 Development --smoke /Game/Maps/Entry
```

[UE 5.9](../../COMPATIBILITY.md#repeat-the-unreal-check) · [--binary-only](../../skills/unreal-standards/references/plugin-packaging.md#binary-only-distribution)

### Controllo delle versioni

Per impostazione predefinita ECU opera in sola lettura. Conferma quale sistema gestisce ciascun percorso. Il [rapporto sullo stato](../../skills/unreal-standards/references/git-workflow.md#read-only-file-status) mostra le modifiche non salvate, i blocchi e i conflitti in base ai dati forniti. Se il provider è offline, lo stato dei blocchi resta sconosciuto.

Il gioco può usare Lore mentre un plugin riutilizzabile mantiene il proprio repository Git. ECU può individuare il repository di ogni asset, segnalare i file che rischiano di essere inviati insieme per errore e [pianificare il ripristino di uno specifico commit Git](../../skills/unreal-standards/references/git-workflow.md#plan-plugin-dependency-restoration) senza sovrascrivere il lavoro locale.

In UE 5.9 su Win64, [Apply](../../skills/unreal-standards/references/git-workflow.md#apply-one-local-svn-or-lore-operation) consente di eseguire il checkout, bloccare o aggiungere un solo file in un’area di lavoro locale SVN o Lore. Dopo l’approvazione dell’anteprima, ECU ricontrolla il file prima di procedere. SVN verifica il blocco della copia di lavoro. Il nome visualizzato è un alias fornito a ECU. Con Lore, ECU si ferma se il percorso rientra in un Link o Layer o se il repository di appartenenza è incerto.

<a name="agents"></a>

## Agenti e convenzioni di Unreal

| ECU | Funzione |
| --- | --- |
| `ecu:ue-planner` | Definisce i moduli, le loro responsabilità e i test |
| `ecu:ue-test-writer` | Scrive i test automatici prima dell’implementazione e modifica solo i file di test assegnati |
| `ecu:ue-build-resolver` | Risolve gli errori di compilazione con modifiche minime |
| `ecu:ue-cpp-reviewer` | Esamina il codice C++ senza modificarlo. La revisione è indipendente solo se un revisore diverso dall’autore confronta le modifiche attuali con i requisiti. |

I client con skill portabili ricevono una guida per ciascun ruolo. Le skill condivise `unreal-standards` e `unreal-mcp` trattano le convenzioni e l’integrazione con l’editor. Mantieni la logica di gioco in C++, usa Python solo nell’editor e conserva i riferimenti dei Blueprint quando rinomini i simboli.

<a name="hooks"></a>

## Hook e sicurezza

Gli hook autorizzati verificano il contesto della sessione, proteggono i file generati e le cartelle del motore e possono formattare il codice C++ con `clang-format`. Le skill portabili vengono installate senza hook per impostazione predefinita. Esamina le integrazioni native prima di attivarle.

Crea una copia di backup. Se devi ripristinare un singolo plugin con codice sorgente su Windows x64, controlla l’anteprima. L’operazione deve riguardare solo la cartella Intermediate/Build/Win64/x64 di quel plugin. La pulizia di un target può coinvolgere altri moduli. Non eliminare le cartelle `Binaries`, `Intermediate` o `Saved` del progetto per saltare dei passaggi.

[Hook facoltativi](../installation.md#native-client-matrix) · [Win64 x64](../troubleshooting.md#recover-one-plugin-on-windows-x64)

<a name="settings"></a>

## Impostazioni e strumenti

| ECU | Funzione |
| --- | --- |
| `UE_ENGINE_DIR` | Cartella principale del motore che contiene `Engine/`. Se cambi il percorso, apri un nuovo terminale e ripeti la diagnostica. |
| `ECU_IN_EDITOR=1` / `0` | Forzare o disabilitare la modalità editor |
| `ECU_OFFLINE=1` | Disabilitare la ricerca remota di aggiornamenti |

Dalla cartella principale del repository, controlla l’anteprima della compilazione prima di preparare lo script di avvio. Consulta l’elenco degli script per creare la struttura iniziale, controllare le versioni, analizzare i moduli ed eseguire test senza interfaccia grafica.

```sh
node scripts/build-project.mjs --project "C:/Projects/Pilot"
```

[Script](../../README.md#helper-scripts) · [Compatibilità](../../COMPATIBILITY.md)

<a name="troubleshooting"></a>

## Risoluzione dei problemi

Se mancano delle skill, controlla se sono installate per il tuo account o per il progetto, riavvia il client e verifica le autorizzazioni degli hook. Se il server MCP non risponde, verifica l’editor, i plugin e la configurazione. Ristabilisci la connessione dopo il riavvio. Se c’è una richiesta di approvazione in sospeso, controlla l’azione esatta prima di riprovare.

[Guida alla risoluzione dei problemi](../troubleshooting.md) · [Unreal MCP](../../README.md#connect-the-unreal-mcp)

<a name="faq"></a>

## Domande frequenti

**ECU crea Blueprint?**

Sì. `/ecu:blueprint` esamina i Blueprint in sola lettura per impostazione predefinita. Puoi chiedere espressamente, con una richiesta separata, di creare un solo Actor Blueprint o di modificare un unico ambito di uno esistente. In entrambi i casi devi esaminare e approvare l’anteprima. Prima della creazione ECU verifica che la cartella esista e sia accessibile in scrittura. Usa il nome esatto approvato con il prefisso `BP_` e, in caso di conflitto, si ferma senza sovrascrivere nulla. ECU conserva i riferimenti esistenti, usa C++ per impostazione predefinita per la logica di gioco e non espone nuove interfacce C++ ai Blueprint.

**Quale destinazione devo scegliere per Grok Build?**

Usa `cursor` per l’editor di Grok Build o per Cursor e `grok` per il terminale.

**Dove vengono salvati i risultati della compilazione?**

Conserva `Saved/ECU/BuildResult.json` finché la sessione successiva non avrà verificato i file di input e output. L’anteprima predefinita della compilazione non crea file di risultato né script di avvio.

<a name="contribute"></a>

## Contributi e assistenza

Invia le correzioni alla traduzione al branch `dev`. Mantieni invariati i comandi e gli identificatori. Indica il client usato e i passaggi che hai verificato. Rimuovi i percorsi privati e i dati del progetto dai rapporti prima di condividerli. Segnala i problemi di sicurezza in privato.

[Come contribuire](../../CONTRIBUTING.md#your-first-pull-request) · [Segnala una vulnerabilità](../../SECURITY.md) · [GitHub Issues](https://github.com/ItBeSky/ecu/issues/new/choose)

Progetto indipendente con licenza MIT, senza affiliazione a Epic Games o Anthropic. [MIT](../../LICENSE)
