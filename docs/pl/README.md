<h1 align="center">
  <img src="../ecu-overview.svg" width="100%" alt="ECU dla Unreal Engine — programowanie w C++, analiza Blueprintów tylko do odczytu oraz edycja i tworzenie Actor Blueprintów po zatwierdzeniu" />
</h1>

<p align="center" lang="pl"><strong>ECU stawia na programowanie w C++ dla Unreal Engine 5.9. Z pomocą agenta AI planuj, kompiluj, testuj i sprawdzaj wtyczki oraz kod rozgrywki. Domyślnie ECU diagnozuje istniejące Blueprinty rozgrywki w trybie tylko do odczytu. Na osobne, wyraźne żądanie, po wyświetleniu podglądu i uzyskaniu zgody, może zmienić jeden wskazany fragment istniejącego Actor Blueprintu lub utworzyć jeden Actor Blueprint. ECU obsługuje 22 klientów.</strong></p>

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
  <a href="../it-IT/README.md" lang="it-IT">Italiano</a> ·
  <strong lang="pl">Polski</strong> ·
  <a href="../pt-BR/README.md" lang="pt-BR">Português&nbsp;(Brasil)</a> ·
  <a href="../ru/README.md" lang="ru">Русский</a> ·
  <a href="../tr/README.md" lang="tr">Türkçe</a> ·
  <a href="../uk-UA/README.md" lang="uk-UA">Українська</a>
</p>

<p align="center">
  <a href="https://discord.gg/p5sjzMGJkx"><img src="https://img.shields.io/badge/Discord-ECU-5865F2?logo=discord&amp;logoColor=white" alt="Discord" /></a>
  <a href="https://www.npmjs.com/package/@mrbusysky/ecu"><img src="https://img.shields.io/npm/v/@mrbusysky/ecu" alt="ECU · npm" /></a>
  <a href="https://www.npmjs.com/package/@mrbusysky/ecu"><img src="https://img.shields.io/npm/dw/@mrbusysky/ecu?label=ECU&amp;logo=npm" alt="npm · ECU / 7d" /></a>
  <a href="#support"><img src="https://img.shields.io/badge/Support-ECU-F0A133?logo=githubsponsors&amp;logoColor=white" alt="Wesprzyj ECU" /></a>
</p>

<a name="start"></a>

## Szybki start

Użyj Node.js w wersji 22 lub nowszej oraz npm. Do kompilacji C++ zainstaluj zestaw narzędzi odpowiedni dla Twojej wersji Unreal Engine i systemu Windows, macOS lub Linux. Plan instalacji możesz sprawdzić przy zamkniętym edytorze.

```sh
npx @mrbusysky/ecu@latest setup
```

Wybierz klientów i sprawdź ścieżki docelowe przed zatwierdzeniem. Wykonaj kroki rejestracji wyświetlone przez instalator, uruchom klienta ponownie i sprawdź wersję oraz listę zgłoszonych problemów.

```sh
npx @mrbusysky/ecu@latest status --offline
```

[Dokumentacja angielska](../../README.md) · [Instalacja](../installation.md) · [Zgodność](../../COMPATIBILITY.md) · [Rozwiązywanie problemów krok po kroku](../troubleshooting.md)

<a name="support"></a>

## Partnerzy i sponsorzy

Dzięki wsparciu sponsorów testujemy zgodność ECU na rzeczywistych projektach Unreal Engine. Jeśli chcesz udostępnić przykładowy projekt lub pomóc w testach, podaj na Discordzie swoją platformę, wersję silnika i nazwę klienta.

[Wesprzyj ECU](../../SPONSORING.md) · [Buy Me a Coffee](https://buymeacoffee.com/itbesky) · [Discord](https://discord.gg/p5sjzMGJkx)

[Obsługiwani klienci](#clients) · [Instalacja i aktualizacje](#installation) · [Edytor i Unreal MCP](#mcp) · [Pierwsza wtyczka](#first-plugin) · [Dostępne zadania](#workflows) · [Kompilacja projektu lub wtyczki](#build) · [Agenci i konwencje Unreal Engine](#agents) · [Hooki i bezpieczeństwo](#hooks) · [Ustawienia i narzędzia](#settings) · [Rozwiązywanie problemów](#troubleshooting) · [Najczęstsze pytania](#faq) · [Współtworzenie i pomoc](#contribute)

<a name="clients"></a>

## Obsługiwani klienci

| Rodzaj integracji | Klient i identyfikator instalacji |
| --- | --- |
| Wtyczki zarządzane przez instalator | Claude Code (`claude`), Codex (`codex`), Antigravity (`antigravity`) |
| Opcjonalne pakiety | Kimi Code (`kimi`), Gemini CLI (`gemini`), CodeBuddy (`codebuddy`), Qoder (`qoder`) |
| Opcjonalne hooki | Grok Build editor / Cursor (`cursor`), OpenCode (`opencode`), GitHub Copilot (`copilot`), Grok Build terminal (`grok`), Qwen Code (`qwen`), Mistral Vibe (`mistral-vibe`), Hermes Agent (`hermes`), OpenClaw (`openclaw`), Kiro (`kiro`), Pi Coding Agent (`pi`) |
| Tylko umiejętności | Zed (shared Agent Skills) (`zed`), JoyCode (`joycode`), AdaL (`adal`), Trae (`trae`), DeepSeek Harness (`deepseek`) |

Dla każdego klienta wybierz jedną metodę instalacji. Kreator zastępuje dotychczasową listę klientów nowym wyborem. Aby dodać klientów i zachować obecnych, uruchom poniższe polecenie w katalogu głównym projektu i sprawdź plan zmian.

```sh
npx @mrbusysky/ecu@latest install --target cursor,opencode --project . --dry-run
```

Usuń `--dry-run` dopiero po sprawdzeniu planu. Aby zainstalować ECU dla konta użytkownika, pomiń `--project .`. Opcja `--target all` wybiera trzy zarządzane wtyczki, a `--target portable` wszystkich 19 klientów obsługujących przenośne umiejętności. Używaj `--native` tylko w zaufanych projektach i dla klientów obsługujących tę opcję.

<a name="installation"></a>

## Instalacja i aktualizacje

Jeśli instalator ma zarządzać instalacją z lokalnej kopii repozytorium, zachowaj ją w stałej lokalizacji. Sprawdź podgląd zmian przed wykonaniem ostatniego polecenia.

```sh
git clone https://github.com/ItBeSky/ecu.git
cd ecu
node cli/ecu.mjs doctor --offline
node cli/ecu.mjs setup --target all --offline --dry-run
```

```sh
node cli/ecu.mjs setup
```

Przed instalacją z archiwum wydania porównaj jego sumę kontrolną z wartością w pliku `SHA256SUMS`. Przy ręcznej rejestracji użyj katalogu wtyczek `ecu-local` zamiast zarządzanego katalogu `ecu-managed`. Postępuj zgodnie z instrukcjami dla swojego klienta.

Domyślnie ECU nie sprawdza automatycznie dostępności aktualizacji. Przejrzyj plan aktualizacji, zabezpiecz lokalne zmiany i odśwież klienta zgodnie z instrukcjami. Jeśli nadal widzisz stare umiejętności, sprawdź, czy nie masz drugiej instalacji.

[GitHub Releases](../installation.md#install-from-a-github-release) · [ecu-managed](../installation.md#update-a-managed-installation) · [ecu-local](../../README.md#manual-checkout) · [Przenośne umiejętności](../installation.md#portable-skills) · [DeepSeek Harness](../installation.md#deepseek-harness) · [DeepSeek + OpenCode](../../README.md#deepseek-with-opencode)

W katalogu ECU sprawdź podgląd instalacji [umiejętności projektu Unreal](../installation.md#unreal-project-skills) w `Skills/ECU/`. Usuń `--dry-run` dopiero po sprawdzeniu ścieżek. Instalacja klienta jest niezależna.

```sh
node cli/ecu.mjs install --unreal --project "path/to/project" --offline --dry-run
```

<a name="mcp"></a>

## Edytor i Unreal MCP

W edytorze włącz Unreal MCP i potrzebne zestawy narzędzi. All Toolsets jest opcjonalny. W Unreal Assistant wybierz aktualną wersję klienta. Panel automatycznie połączy go z edytorem. Unreal MCP nie wymaga uwierzytelnienia. Pozostaw serwer pod lokalnym adresem 127.0.0.1 i nie udostępniaj portu na zewnątrz. Wywołuj narzędzia pojedynczo. Dopóki połączenie jest aktywne, korzystaj z pobranej już listy narzędzi.

Najpierw użyj narzędzi dostępnych bezpośrednio. W trybie wyszukiwania wywołuj `list_toolsets` tylko w razie potrzeby. Brak tego narzędzia nie oznacza, że edytor jest zamknięty.

- **Edit → Plugins → Unreal MCP**
- **Edit → Editor Preferences → Unreal Assistant**

Jeśli korzystasz z terminala, uruchamiaj agenta w folderze z plikiem `.uproject`. Najpierw skonfiguruj połączenie raz dla każdego projektu. Dla Claude Code lub Codex wykonaj odpowiednie polecenie w konsoli edytora.

| Klient | Unreal Engine |
| --- | --- |
| Claude Code | `ModelContextProtocol.GenerateClientConfig ClaudeCode` → `.mcp.json` |
| Codex | `ModelContextProtocol.GenerateClientConfig Codex` → `.codex/config.toml` |
| Antigravity | Manage MCP Servers → View raw config |

Codex tworzy plik `.codex/config.toml` tylko wtedy, gdy jeszcze go nie ma. Zachowaj dotychczasowe ustawienia. W Antigravity otwórz konfigurację w trybie tekstowym i dodaj poniższy wpis w sekcji `mcpServers`.

```text
"unreal-mcp": { "serverUrl": "http://127.0.0.1:8000/mcp" }
```

### Porównywanie adresów Unreal MCP w trybie offline

Uruchom to polecenie w głównym katalogu repozytorium ECU. Zamiast przykładowej ścieżki podaj ścieżkę do folderu projektu lub pliku `.uproject`.

```sh
node cli/ecu.mjs doctor --compare-mcp --project "/path/to/Game.uproject" --offline
```

ECU porównuje host, port i ścieżkę URL w ustawieniach Claude Code, Codex i Antigravity. Nie zmienia plików ani nie sprawdza połączenia. [Jak interpretować wyniki](../troubleshooting.md#unreal-mcp-addresses-differ-between-clients)

### Sprawdzenie konfiguracji

| Klient | Diagnostyka | Planowanie |
| --- | --- | --- |
| Claude Code | `/ecu:doctor` | `/ecu:plan` |
| Codex | `$ecu:doctor` | `$ecu:plan` |
| Antigravity | `/ecu-doctor` | `/ecu-plan` |
| Przenośne umiejętności | `ecu-doctor` | `ecu-plan` |

Jeśli korzystasz z przenośnych umiejętności, podaj klientowi nazwę umiejętności do uruchomienia. Diagnostyka sprawdza projekt, silnik, narzędzia do kompilacji i MCP. W Codex przejrzyj hooki w `/hooks` i zainstaluj agentów poleceniem `$ecu:install-agents`. W Claude Code możesz użyć `/ecu:install-rules`.

<a name="first-plugin"></a>

## Pierwsza wtyczka

**Przykładowe zadanie**

> `/ecu:new-editor-plugin OrbitCheck` Dodaj do menu Tools polecenie wyświetlające listę tekstur, których nie używa żaden materiał. Pokaż, jakie pliki chcesz zmienić i jakie testy proponujesz. Zanim zaczniesz edycję, poczekaj na moją zgodę.

Sprawdź układ modułów, zależności i możliwe konflikty nazw. Po zatwierdzeniu planu dodaj test automatyczny, który początkowo zakończy się niepowodzeniem. Zaimplementuj funkcję i upewnij się, że wtyczka się ładuje, menu działa, a testy przechodzą. Przejrzyj zmiany przed utworzeniem commita.

<a name="workflows"></a>

## Dostępne zadania

Tabela przedstawia 44 procedury i dwie starsze nazwy polecenia panelu Details w składni Claude Code. Zastąp prefiks `/ecu:` odpowiednio przez `$ecu:` w Codex, `/ecu-` w Antigravity lub `ecu-` w przypadku przenośnych umiejętności. O kompilację, pakowanie gry i sprawdzenie materiałów poproś wprost.

Zgodnie z [regułami wyboru](../../COMPATIBILITY.md#workflow-coverage) w każdym układzie klient może automatycznie wybrać jedną z 43 pozycji. Sprawdź w sesji, którą wybrał.

Jeśli klient pomija wskazówki ECU dotyczące kontroli wersji lub optymalizacji poziomów, możesz dodać [opcjonalną instrukcję wyboru umiejętności](../installation.md#optional-version-control-and-level-review-instruction) do pliku projektu, który klient odczytuje przy uruchomieniu, np. `AGENTS.md`. ECU nigdy nie dodaje jej automatycznie. Instrukcja nie przyznaje dodatkowych uprawnień.

| Polecenie | Działanie |
| --- | --- |
| `/ecu:doctor [folder]` | Sprawdza środowisko i podpowiada, jak rozwiązać problemy |
| `/ecu:plan <what>` | Planuje moduły i testy, a następnie czeka na zatwierdzenie. Za Twoją zgodą zapisuje postępy w tym samym planie po każdym etapie, aby na życzenie wznowić pracę. |
| `/ecu:new-editor-plugin <Name> [what]` | Pokazuje strukturę i tworzy wtyczkę z modułami Editor, Runtime lub obu typów |
| `/ecu:add-module <plugin> <Name> [Type] [LoadingPhase]` | Dodaje moduł i aktualizuje deskryptor wtyczki |
| `/ecu:add-menu-button <where> <label>` | Dodaje polecenie do menu lub paska narzędzi |
| `/ecu:add-editor-tab <Name>` | Tworzy dokowaną kartę z panelem Slate |
| `/ecu:details-panel-customization-and-review <Type>` | Dostosowuje lub sprawdza układ panelu Details |
| `/ecu:details-panel-customization <Type>` | Poprzednia nazwa `details-panel-customization-and-review`. Tylko na wyraźne żądanie. |
| `/ecu:add-details-customization <Type>` | Poprzednia nazwa `details-panel-customization-and-review`. Tylko na wyraźne żądanie. |
| `/ecu:add-settings-page <what>` | Dodaje ustawienia osobiste w Editor Preferences lub wspólne wartości domyślne w Project Settings. |
| `/ecu:add-asset-type <Name>` | Definiuje typ zasobu, fabrykę i prefiks nazwy |
| `/ecu:add-commandlet <Name>` | Pokazuje plan zadania wsadowego bez interfejsu graficznego |
| `/ecu:add-mcp-toolset <what>` | Udostępnia funkcje wtyczki przez Unreal MCP |
| `/ecu:add-replicated-feature <what>` | Wdraża replikację i weryfikację żądań po stronie serwera |
| `/ecu:add-online-service <feature> [service]` | Integruje logowanie, sesje lub osiągnięcia |
| `/ecu:add-dedicated-server [platform]` | Sprawdza możliwość kompilacji serwera dedykowanego i wydziela jego kod |
| `/ecu:add-backend-service <feature> [provider]` | Wybiera dostawcę usługi i planuje testy offline |
| `/ecu:editor-script <task> [folder]` | Pokazuje plan operacji wsadowej w Pythonie wykonywanej tylko w edytorze |
| `/ecu:blueprint [object-path] <question>` | Domyślnie diagnozuje istniejące Blueprinty w trybie tylko do odczytu. Na osobne, wyraźne żądanie, po podglądzie i zatwierdzeniu, zmienia jeden fragment istniejącego Actor Blueprintu lub tworzy jeden Actor Blueprint w sprawdzonym folderze. Używa dokładnie zatwierdzonej nazwy z prefiksem `BP_`. Niczego nie nadpisuje. Domyślnie stosuje C++ do logiki rozgrywki i nie udostępnia Blueprintom nowych elementów API C++. |
| `/ecu:review-blueprint-creation <question>` | Sprawdza nazwę, lokalizację i warunki zapisu Blueprintu aktora na podstawie podanych danych. |
| `/ecu:trace-blueprint-branches <question>` | Śledzi rozgałęzienia Blueprintu i porównuje wartości instancji na podstawie podanych danych. |
| `/ecu:review-blueprint-undo-redo <question>` | Sprawdza wyniki operacji Cofnij i Ponów w Blueprincie przed kompilacją i po niej. Korzysta tylko z dostarczonych danych i nie zmienia stanu edytora. |
| `/ecu:diagnose-missing-assets [asset path] <question>` | Śledzi brakujący lub błędnie wczytany zasób od pierwotnego odwołania po użycie podczas działania gry, bez zmieniania projektu. |
| `/ecu:diagnose-packaging-failure <question>` | Czyta tylko dostarczone logi UAT i `COOK`. Podaje kod wyjścia i pierwszy brakujący pakiet bez ponownego pakowania. Przyczyna, utworzenie archiwum i uruchomienie gry wymagają osobnych dowodów. |
| `/ecu:review-game-features <question>` | Wyłącznie na podstawie dostarczonych danych sprawdza zależności opcjonalnych wtyczek Game Feature oraz dodawanie i usuwanie komponentów aktorów, nie zmieniając projektu. |
| `/ecu:review-level-switches <question>` | Porównuje bieżące wartości z zapisanymi i wskazuje, które niezapisane zmiany mogą zniknąć przy zmianie poziomu, jego ponownym wczytaniu lub utworzeniu nowego poziomu. Nie zmienia stanu edytora. |
| `/ecu:trace-ability <question>` | Na podstawie istniejących logów sprawdza przyznawanie i aktywację umiejętności w GAS, ich koszty i czasy odnowienia oraz predykcję po stronie klienta. Nie aktywuje umiejętności ani nie zmienia stanu gry. Śledzi też zależności między wyposażeniem a efektami w GAS i we własnych systemach umiejętności. |
| `/ecu:trace-mass-smart-objects <question>` | Wyłącznie na podstawie dostarczonych danych sprawdza aktualizacje wykonywane przez procesory Mass Entity, synchronizację danych z Mass do aktorów oraz rezerwacje miejsc w obiektach Smart Object. Nie zmienia projektu. |
| `/ecu:trace-pcg <question>` | Wyłącznie na podstawie dostarczonych danych sprawdza, dlaczego graf PCG w Unreal Engine w poszczególnych komórkach nie zwraca wyników, zwraca niespójne wyniki lub działa zbyt wolno. Nie generuje zawartości ponownie. |
| `/ecu:check-generated-layout <question>` | Wyłącznie na podstawie dostarczonych danych osobno ocenia powtarzalność generowania poziomu i możliwość dotarcia do wszystkich wymaganych wyjść. Nie uruchamia generatora ponownie. |
| `/ecu:trace-animation <question>` | Korzystając wyłącznie z dostarczonych grafów i zapisów póz, sprawdza, dlaczego podczas odtwarzania montażu animacji odpowiednie kości pozostają nieruchome. Nie wysyła zapytań do edytora ani nie eksportuje grafów. |
| `/ecu:inspect-material-shaders <question>` | Na wyraźną prośbę sprawdza przypisania materiałów, nadpisane parametry i połączenia w grafie wyłącznie na podstawie dostarczonych danych. Odróżnia statystyki shaderów od zmierzonego czasu wykonania na GPU. Nie zmienia stanu edytora ani niezapisanych podglądów. |
| `/ecu:trace-gameplay-ui <question>` | Śledzi fokus, przekazywanie danych wejściowych, wielokrotne wywołania tej samej funkcji zwrotnej i błędne wartości na ekranie w UMG, Slate i CommonUI bez wprowadzania zmian w grze ani edytorze. |
| `/ecu:fab <question>` | Wyszukuje produkty i sprzedawców w Fab oraz zasoby w Twojej bibliotece. Porównuje ceny poszczególnych licencji i zgodność z projektem oraz wyjaśnia stan importu na podstawie zapisanych informacji, bez pobierania plików. Gdy poprosisz o import konkretnej zawartości, ECU pokaże szczegóły i zaczeka na Twoją zgodę przed pobraniem. |
| `/ecu:fix-crash <symptom or report>` | Dopasowuje raport awarii do kompilacji i odtwarza problem |
| `/ecu:optimize-level [scope]` | Sprawdza 40 ustawień siatek statycznych, oświetlenia i roślinności na wczytanym poziomie lub dla wybranych aktorów bez wprowadzania zmian. Domyślna analiza i podgląd (`preview`) działają w trybie tylko do odczytu. [Opcjonalna wtyczka do UE 5.9](../installation.md#optional-level-edits-in-ue-59) pozwala zastosować (`apply`) i cofnąć (`undo`) zmianę w przypadku pięciu kontroli. Każda operacja wymaga osobnego potwierdzenia. |
| `/ecu:profile <scenario and metric>` | Porównuje wyniki powtarzalnych pomiarów wydajności |
| `/ecu:upgrade-engine <current> to <target>` | Sprawdza zgodność i planuje bezpieczną aktualizację silnika |
| `/ecu:build [--project <path>] [--target <name>] [--plugin <name>] [--mode <operation>] [--package] [--no-reopen]` | Wybiera cel i uruchamia kompilację lub przygotowuje skrypt do jej uruchomienia |
| `/ecu:validate-content <scope>` | Sprawdza zasoby za pomocą istniejących walidatorów C++ |
| `/ecu:package-game Win64 Development [--smoke <map>]` | Tworzy archiwum gry i opcjonalnie sprawdza mapę startową |
| `/ecu:test [filter]` | Uruchamia testy automatyczne w edytorze lub bez interfejsu graficznego. Przy ocenie odtworzenia ekwipunku po ponownym uruchomieniu gry porównuje identyfikatory (ID) przedmiotów wyłącznie na podstawie dostarczonych zapisów. Przy ocenie ruchu lub migotania sprawdza klatki przed zdarzeniem, w jego trakcie i po nim. |
| `/ecu:review [base or files]` | Klasyfikuje problemy według wagi i osobno podaje, czy przegląd był niezależny, wykonał go sam autor czy nie udało się tego zweryfikować. Ponownie sprawdza zatwierdzone poprawki w maksymalnie trzech rundach. |
| `/ecu:fix-bug <what goes wrong>` | Odtwarza błąd w teście i potwierdza skuteczność poprawki |
| `/ecu:refactor <what>` | Zmienia strukturę kodu bez zmiany jego zachowania |
| `/ecu:refactor-clean [scope]` | Po potwierdzeniu, że kod jest zbędny, usuwa go wyłącznie za Twoją zgodą |

### Sprawdzanie mechanik rozgrywki

Aby przeprowadzić analizę tylko do odczytu, przekaż `/ecu:review` oczekiwaną regułę i zapisy z jednej próby tego samego gracza. Poproś o korzystanie wyłącznie z tych zapisów. Jeśli brakuje danych, ECU wskazuje, czego brakuje, i kończy analizę bez uruchamiania silnika Unreal ani testów i bez zmiany zapisów gry.

- [Współdziałanie reguł](../../skills/unreal-standards/references/build-and-test.md#gameplay-interactions-ecu). Użyj `/ecu:plan`, aby ustalić, który system zarządza każdą wartością, kiedy zmiana zaczyna obowiązywać i co powinno się stać, jeśli gracz zwolni przycisk i anuluje akcję w tym samym takcie gry.
- [Sterowanie, ruch i walka](../../skills/unreal-standards/references/build-and-test.md#player-controls-movement-and-combat-ecu). Poproś `/ecu:test` wyłącznie o zaprojektowanie testu. Czy po odłączeniu kontrolera w sklepie zaznaczenie pozostaje na miejscu, podpowiedzi pokazują klawisze klawiatury, a jedno potwierdzenie skutkuje zakupem dokładnie jednej sztuki? Inne przypadki obejmują wysokość skoku przy różnej liczbie klatek na sekundę, moment ataku i kolizji, przerwane przeładowanie, ładowane strzały oraz rozpoznawanie przedmiotów do zebrania bez polegania na kolorze.
- [Umiejętności i wyposażenie](../../skills/unreal-standards/references/gameplay-abilities.md#abilities-equipment-and-synergies-ecu). Za pomocą `/ecu:trace-ability` sprawdź, czy po odłożeniu broni gracz zachowuje umiejętność przyznaną także przez inne źródło. Porównaj kumulowanie się efektów, premie za zestawy, wykluczające się stany, reakcje łańcuchowe oraz koszt i czas odnowienia anulowanej umiejętności.
- [Postępy, ekwipunek i zapisy gry](../../skills/unreal-standards/references/save-games.md#progression-inventory-and-persistence-ecu). Gracz ma 10 monet i płaci 3 za przeprawę. Po dotarciu na miejsce powinien mieć 7 monet, a po wznowieniu gry nadal 7. Sprawdź miejsce docelowe i saldo. Porównaj też stan przed zmianą i po niej w przypadku nagród za zadania po migracji, wcześniejszego zebrania przedmiotów, wytwarzania, przenoszenia przedmiotów, awansu o kilka poziomów i limitów poziomu.

### Jak korzystać z danych zapisanych w Unreal Engine

Dołącz do pytania odpowiednie logi lub zrzuty i wskaż, w której scenie lub przy którym zasobie wystąpił problem oraz kiedy go zaobserwowano.

- Porównaj identyfikatory obiektów, historię transakcji i wartości przed odblokowaniem panelu Details i po synchronizacji. Jeśli brakuje historii, pozostaw edycję zablokowaną.
- Kontrola offline sprawdza symulowane raporty ze zmiany nazwy jednego zasobu. Uzyskaj osobną zgodę na podgląd w projekcie i na wprowadzenie zmian.
- Podaj nazwę zasobu, który chcesz zaimportować z [Fab](../../skills/unreal-mcp/references/fab-install.md). Wybierz tylko zasób, który już masz lub który jest bezpłatny. Potwierdź projekt i format, a przed pobraniem zatwierdź podgląd. Gdy edytor zakończy import, sprawdź wynik. Wskaż nowe, niezapisane pakiety z tego importu i osobno zatwierdź zapis tylko tych pakietów.
- Za pomocą `fix-bug` porównaj ustawienia kolizji i nakładania się obu komponentów w [Chaos](../../skills/unreal-standards/references/physics-collision.md). Przed zmianą mapy sprawdź komórki [World Partition](../../skills/unreal-standards/references/world-partition.md), warstwy Data Layers i zewnętrzne pakiety OFPA.
- Porównaj powiązania obiektów i momenty przełączenia kamer w edytorze [Sequencer](../../skills/unreal-standards/references/sequencer.md) z klatkami wygenerowanymi przez Movie Render Graph.
- Po odrodzeniu postaci użyj `trace-gameplay-ui`, aby zestawić obsługę wejścia w [CommonUI](../../skills/unreal-standards/references/gameplay-ui.md) z subskrypcjami MVVM. Polecenie `trace-animation` sprawdza [IK Retargeter](../../skills/unreal-standards/references/animation-rigging.md) i Control Rig wyłącznie na podstawie dostarczonych danych, bez odczytywania stanu rigu z uruchomionego edytora.
- W `plan` najpierw rozważ wbudowaną obsługę okluzji dźwięku. Jeśli dźwięk ma docierać do słuchacza także drogą pośrednią, weź pod uwagę opcjonalną wtyczkę [Vercidium Audio](../../skills/plan/SKILL.md).
- Do analizy [Nanite](../../skills/unreal-standards/references/rendering-lighting.md), Lumen i MegaLights w `profile` dołącz pomiary wykonane w tych samych warunkach. Osobno oceń koszt renderowania i wygląd sceny.
- Za pomocą `fix-bug` sprawdź zasięg [RVT](../../skills/unreal-standards/references/landscape-foliage.md#ground-and-grass) na terenie Landscape i niezależnie ustal, z którego zasobu korzysta sampler. Odróżnij roślinność rozmieszczoną ręcznie od wygenerowanej przez PCG. Sprawdź powiązanie zasobu [Groom](../../skills/unreal-standards/references/landscape-foliage.md#groom-binding-and-visibility) i poziom szczegółowości (LOD).
- Porównaj wagi malowanej warstwy z maską trawy. Jeśli rośliny przestają reagować na wiatr, sprawdź odległość wyłączania [WPO](../../skills/unreal-standards/references/landscape-foliage.md#surviving-instances-and-wind).
- Użyj [`editor-script`](../../skills/editor-script/SKILL.md) wyłącznie do oceny proponowanego układu węzłów materiału lub nadpisań parametrów skalarnych. Polecenie nie zapisuje zmian w materiałach. Choćby jeden niezapisany lub niezweryfikowany podgląd blokuje całą partię.
- Poproś `review` o sprawdzenie ponownego użycia siatek, nieaktualnych wyników i kolizji w [Geometry Scripting](../../skills/unreal-standards/references/geometry-script.md).
- Uwzględnij tylko jawnie włączone wtyczki. W UE 5.9 [Mutable](../../skills/unreal-standards/references/opt-in-plugins.md) ma status Production, a Mover, GameplayCameras, UnrealCanvas i InputToolset mają status Experimental. Dostępność w czasie działania gry sprawdź osobno.
- Użyj `validate-content`, aby na podstawie zapisów sprawdzić powiązania między dialogami i zadaniami oraz odwołania w [StateTree](../../skills/unreal-standards/references/build-and-test.md#cross-asset-references). Skrypt [`check-evidence.mjs`](../../skills/unreal-standards/references/blueprints.md#review-a-headless-compile) sprawdza listę od 1 do 32 zatwierdzonych ścieżek do zasobów Blueprint bez ich kompilowania.
- Polecenie `package-game` domyślnie wybiera konfigurację Development. Jeśli potrzebujesz Win64 Shipping, zaznacz to wprost. Osobno sprawdź plik z danymi kompilacji gry (`receipt`) i potwierdzenie jej uruchomienia.
- Do weryfikacji gry wieloosobowej dołącz logi z trzech osobnych procesów, po jednym dla serwera i każdego z dwóch klientów. Podaj port gry, który faktycznie zajął serwer.

Zobacz [wyniki weryfikacji w Unreal Engine](../../COMPATIBILITY.md#unreal-validation) i [co zrobić, gdy Codex w systemie Windows widzi umiejętność na liście, ale nie może jej odczytać](../troubleshooting.md#codex-lists-a-skill-but-cannot-read-it-on-windows).

<a name="build"></a>

## Kompilacja projektu lub wtyczki

Live Coding obsługuje niektóre zmiany w ciałach funkcji. Zamknij edytor przed kompilacją zmian w nagłówkach, mechanizmie refleksji, plikach `Build.cs` lub `.uplugin` oraz po dodaniu modułów lub wtyczek. Przed kompilacją zaktualizowanej wtyczki sprawdź pola `Version` i `VersionName`.

Zamknięcie edytora kończy sesję w panelu. Zapisz pracę, sprawdź cel kompilacji, samodzielnie zamknij edytor i uruchom przygotowany skrypt. Otwórz projekt ponownie, aby sprawdzić wynik. Samo przygotowanie skryptu nie uruchamia kompilacji.

| OS | `Saved/ECU/` |
| --- | --- |
| Windows | `ECUBuild.bat` |
| macOS | `ECUBuild.command` |
| Linux | `ECUBuild.sh` |

Gdy pracujesz w terminalu, potwierdź zgodę na zamknięcie edytora. Użyj `--no-reopen`, aby edytor pozostał zamknięty. W przykładach podstaw właściwy cel kompilacji i ścieżki.

| Działanie | Polecenie |
| --- | --- |
| Odświeżenie plików projektu IDE bez kompilacji | `/ecu:build --mode regenerate` |
| Odświeżenie plików i kompilacja | `/ecu:build --target PilotEditor --mode regenerate-build` |

### Sprawdzenie istniejącej kompilacji po pierwszym uruchomieniu

Uruchom polecenie w lokalnej kopii repozytorium ECU z opcjami pierwotnej kompilacji. Sprawdzenie stanu nie uruchamia kompilacji ani nie zapisuje plików w `Saved/ECU/`. Jeśli wynik to `stale`, przejrzyj zmiany przed kompilacją przyrostową.

```sh
node scripts/build-project.mjs --project "C:/Projects/Pilot" --status
```

### Pakowanie

Domyślnie pakiet wtyczki zawiera kod źródłowy. Drugie polecenie przygotowuje pakiet ze skompilowaną wtyczką dla bieżącego systemu operacyjnego. Przetestuj go w nowym projekcie z tą samą kompilacją silnika. Zachowaj cały pakiet, w tym `Source/` z publicznymi nagłówkami i regułami modułów oraz `Intermediate/` z plikami wejściowymi konsolidatora.

```text
/ecu:build --plugin OrbitCheck --package
/ecu:build --plugin OrbitCheck --package --binary-only
```

Pakowanie gry to osobny krok. Zastąp przykładową mapę swoją mapą startową.

```text
/ecu:package-game Win64 Development --smoke /Game/Maps/Entry
```

[UE 5.9](../../COMPATIBILITY.md#repeat-the-unreal-check) · [--binary-only](../../skills/unreal-standards/references/plugin-packaging.md#binary-only-distribution)

### Kontrola wersji

Domyślnie ECU działa w trybie tylko do odczytu. Potwierdź, który system zarządza każdą ścieżką. [Raport stanu](../../skills/unreal-standards/references/git-workflow.md#read-only-file-status) pokazuje niezapisane zmiany, blokady i konflikty na podstawie dostarczonych danych. Gdy dostawca jest offline, stan blokad pozostaje nieznany.

Gra może korzystać z Lore, a wtyczka używana w wielu projektach może mieć własne repozytorium Git. ECU może ustalić, do którego repozytorium należą zasoby, ostrzec przed omyłkowym wysłaniem plików razem i [zaplanować przywrócenie konkretnego commitu Git](../../skills/unreal-standards/references/git-workflow.md#plan-plugin-dependency-restoration) bez nadpisywania lokalnych zmian.

W UE 5.9 na Win64 [Apply](../../skills/unreal-standards/references/git-workflow.md#apply-one-local-svn-or-lore-operation) umożliwia pobranie do edycji, zablokowanie lub dodanie jednego pliku w lokalnym obszarze roboczym SVN lub Lore. Po zatwierdzeniu podglądu ECU ponownie sprawdza plik. SVN potwierdza blokadę kopii roboczej. Wyświetlana nazwa to podany alias. W Lore ECU zatrzymuje się, gdy ścieżka należy do Link lub Layer albo gdy nie można ustalić właściwego repozytorium.

<a name="agents"></a>

## Agenci i konwencje Unreal Engine

| ECU | Działanie |
| --- | --- |
| `ecu:ue-planner` | Planuje moduły, podział odpowiedzialności i testy |
| `ecu:ue-test-writer` | Pisze testy automatyczne przed implementacją i edytuje wyłącznie przydzielone pliki testowe |
| `ecu:ue-build-resolver` | Usuwa błędy kompilacji, ograniczając zmiany do minimum |
| `ecu:ue-cpp-reviewer` | Sprawdza kod C++ bez wprowadzania zmian. Przegląd jest niezależny tylko wtedy, gdy ktoś inny niż autor porówna bieżące zmiany z wymaganiami. |

Klienci korzystający z przenośnych umiejętności otrzymują opisy ról. Wspólne umiejętności `unreal-standards` i `unreal-mcp` opisują konwencje i integrację z edytorem. Logikę rozgrywki pisz w C++, używaj Pythona tylko w edytorze i zachowaj odwołania z Blueprintów przy zmianie nazw symboli.

<a name="hooks"></a>

## Hooki i bezpieczeństwo

Zaufane hooki sprawdzają kontekst sesji, chronią wygenerowane pliki i foldery silnika oraz mogą formatować kod C++ za pomocą `clang-format`. Domyślnie przenośne umiejętności nie mają hooków. Przejrzyj integracje natywne przed ich włączeniem.

Zachowaj kopię zapasową. Jeśli w systemie Windows x64 naprawiasz jedną wtyczkę dostępną w postaci kodu źródłowego, sprawdź, czy plan przywracania obejmuje wyłącznie tę wtyczkę. Czyszczenie całego celu kompilacji może objąć inne moduły. Nie usuwaj w tym celu folderów projektu `Binaries`, `Intermediate` ani `Saved`.

[Opcjonalne hooki](../installation.md#native-client-matrix) · [Win64 x64](../troubleshooting.md#recover-one-plugin-on-windows-x64)

<a name="settings"></a>

## Ustawienia i narzędzia

| ECU | Działanie |
| --- | --- |
| `UE_ENGINE_DIR` | Katalog główny silnika zawierający folder `Engine/` |
| `ECU_IN_EDITOR=1` / `0` | Ręczne ustawienie trybu pracy w edytorze |
| `ECU_OFFLINE=1` | Wyłączenie zdalnego sprawdzania aktualizacji |

W katalogu głównym repozytorium sprawdź plan kompilacji przed przygotowaniem skryptu do jej uruchomienia. Na liście skryptów znajdziesz narzędzia do tworzenia szkieletów, sprawdzania wersji, analizy modułów i testów bez interfejsu graficznego.

```sh
node scripts/build-project.mjs --project "C:/Projects/Pilot"
```

[Skrypty](../../README.md#helper-scripts) · [Zgodność](../../COMPATIBILITY.md)

<a name="troubleshooting"></a>

## Rozwiązywanie problemów

Jeśli brakuje umiejętności, sprawdź zakres instalacji, uruchom klienta ponownie i upewnij się, że hooki są zaufane. Jeśli serwer MCP jest niedostępny, sprawdź edytor, wtyczki i konfigurację, a po ponownym uruchomieniu nawiąż połączenie jeszcze raz. Jeśli operacja czeka na zgodę, przed kolejną próbą dokładnie sprawdź jej zakres.

[Rozwiązywanie problemów krok po kroku](../troubleshooting.md) · [Unreal MCP](../../README.md#connect-the-unreal-mcp)

<a name="faq"></a>

## Najczęstsze pytania

**Czy ECU tworzy Blueprinty?**

Tak. Aby utworzyć jeden Actor Blueprint, poproś o to osobno i wprost, a następnie sprawdź podgląd i zatwierdź folder, nazwę, klasę nadrzędną i graf. ECU sprawdza, czy folder istnieje i można w nim zapisywać pliki. Używa dokładnie zatwierdzonej nazwy z prefiksem `BP_`. W razie konfliktu nazw zatrzymuje się bez nadpisywania zasobów. Polecenie `/ecu:blueprint` domyślnie diagnozuje Blueprinty w trybie tylko do odczytu. Zmiana jednego wskazanego fragmentu istniejącego Actor Blueprintu również wymaga osobnej prośby, podglądu i zgody. ECU zachowuje istniejące odwołania, domyślnie implementuje logikę rozgrywki w C++ i nie udostępnia Blueprintom nowych elementów API C++.

**Jaki identyfikator wybrać dla Grok Build?**

Użyj `cursor` dla edytora Grok Build lub programu Cursor i `grok` dla terminala.

**Gdzie są zapisywane wyniki kompilacji?**

Zachowaj plik `Saved/ECU/BuildResult.json` do czasu weryfikacji danych wejściowych i wyników w następnej sesji. Domyślny podgląd kompilacji nie tworzy pliku wyników ani skryptu uruchamiającego.

<a name="contribute"></a>

## Współtworzenie i pomoc

Poprawki tłumaczenia kieruj do gałęzi `dev`. Zachowaj polecenia i identyfikatory bez zmian. Podaj nazwę klienta i opisz sprawdzone kroki. Usuń ze zgłoszeń prywatne ścieżki i dane projektu. Luki w zabezpieczeniach zgłaszaj prywatnie.

[Jak pomóc w rozwoju](../../CONTRIBUTING.md#your-first-pull-request) · [Zgłoś lukę w zabezpieczeniach](../../SECURITY.md) · [GitHub Issues](https://github.com/ItBeSky/ecu/issues/new/choose)

Niezależny projekt na licencji MIT. Nie jest powiązany z Epic Games ani Anthropic. [MIT](../../LICENSE)
