# Synker.MudMotion.Generative — feuille de route

Le [guide développeur](docs/generative.md) décrit les contrats et la configuration. Les cases de développement suivent l’implémentation. Les vérifications fonctionnelles sont regroupées à la fin et restent à la charge du mainteneur.

## Socle livré dans le dépôt

- [x] Package Razor indépendant, rendu JSON et catalogue explicite avec JSON Schema.
- [x] Validation des paramètres, des identifiants et des limites, séries fournies par l’hôte.
- [x] Identité Blazor stable, transitions d’entrée et sortie, streaming annulable et actions autorisées.
- [x] Playground bilingue, éditeur JSON, scénarios API, ventes et DevOps, simulation sans clé.
- [x] Client Microsoft.Extensions.AI et Microsoft Agent Framework, serveur MCP sur stdio.

## P0 — Conversation

- [x] Prévoir la configuration serveur pour OpenAI, Azure OpenAI v1 et Ollama. Le vrai fournisseur reste à raccorder avec les paramètres du mainteneur.
- [x] Conserver le contexte et appliquer des opérations incrémentales lors des demandes suivantes.
- [x] Corriger automatiquement une réponse JSON invalide avec une limite de tentatives et restaurer le document si nécessaire.

## P1 — Composition et interactions

- [x] Imbriquer MudGrid, MudItem, MudStack, MudCard et MudPaper avec limites globales.
- [x] Afficher des séries dans MudDataGrid et piloter une période avec MotionRangePreview.
- [x] Lier MudTextField, MudSelect et MotionCombobox, valider le formulaire et gérer le focus.
- [x] Exposer ThinkingStates, SpinnerToCheck, MotionProgress et le Markdown progressif.

## P2 — Protocoles et exploitation

- [x] Étendre A2UI v0.9 aux surfaces imbriquées, aux données et à la suppression. Le catalogue Basic couvre Column, Row, Card, Text et Button.
- [x] Gérer le cycle AG-UI sur SSE, y compris les erreurs et l’annulation.
- [x] Enrichir les outils MCP de composition et d’interopérabilité.
- [x] Autoriser les actions côté serveur, limiter les requêtes et la consommation.
- [x] Instrumenter le streaming avec OpenTelemetry.

## P3 — Livraison

- [x] Relire les API, mettre à jour le guide, compiler et empaqueter la preview.
- [x] Commit et push GitHub sur master (a23fbd1 et 88e263d).
- [x] Tag GitHub [v-generative-0.1.0-preview](https://github.com/Fazzani/Synker.MudMotion/tree/v-generative-0.1.0-preview). Le paquet principal conserve sa version 1.3.2.
- [x] Publication NuGet de [Synker.MudMotion.Generative 0.1.0-preview](https://www.nuget.org/packages/Synker.MudMotion.Generative/0.1.0-preview). La [deuxième tentative du workflow](https://github.com/Fazzani/Synker.MudMotion/actions/runs/50476483702/attempts/2) a réussi.
- [x] [Démo publique Generative UI](https://mudblazor-transition.onrender.com/generative) déployée sur Render depuis [69b1901](https://github.com/Fazzani/Synker.MudMotion/commit/69b190178113667d34cf522f0543ef25f636927f). La page et le [schéma JSON](https://mudblazor-transition.onrender.com/generative/schema.json) sont accessibles.

## Vérifications réservées au mainteneur

- [ ] Exécuter les contrats .NET, la suite Playwright, la simulation du fournisseur et la CI GitHub.
- [ ] Tester sur mobile, au clavier, en clair et sombre, avec mouvement réduit, en français et anglais.
- [ ] Configurer un vrai modèle et vérifier génération libre, suivi conversationnel, correction, arrêt et quotas.
- [ ] Vérifier validation, focus, réordonnancement, état des champs, isolation des utilisateurs et autorisations.
- [ ] Tester les échanges A2UI, AG-UI et MCP avec des clients indépendants.
- [ ] Tester Blazor WebAssembly, y compris après trimming.
- [ ] Mesurer délai du premier composant, durée totale, débit, mémoire et coût des conversations.
- [ ] Valider l’installation NuGet, Docker, les WebSockets et le déploiement public.
