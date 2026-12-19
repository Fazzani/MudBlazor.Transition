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
- [ ] Publication NuGet de Synker.MudMotion.Generative 0.1.0-preview. Le [workflow de publication](https://github.com/Fazzani/Synker.MudMotion/actions/runs/50476483702) a obtenu son jeton OIDC puis reçu HTTP 403 au dépôt. Vérifier la [portée de la politique NuGet](https://learn.microsoft.com/nuget/nuget-org/trusted-publishing#select-scopes) pour la création du nouvel identifiant. Relancer le job generative-preview du même tag après autorisation.
- [ ] Déploiement permanent de la démo publique sur [Render](https://mudblazor-transition.onrender.com/generative). Le code est sur master. Le service distant renvoie encore HTTP 404 pour le schéma. Relancer le déploiement du service existant depuis master avec un compte Render autorisé. Conserver le mode Production sans clé IA.

## Vérifications réservées au mainteneur

- [ ] Exécuter les contrats .NET, la suite Playwright, la simulation du fournisseur et la CI GitHub.
- [ ] Tester sur mobile, au clavier, en clair et sombre, avec mouvement réduit, en français et anglais.
- [ ] Configurer un vrai modèle et vérifier génération libre, suivi conversationnel, correction, arrêt et quotas.
- [ ] Vérifier validation, focus, réordonnancement, état des champs, isolation des utilisateurs et autorisations.
- [ ] Tester les échanges A2UI, AG-UI et MCP avec des clients indépendants.
- [ ] Tester Blazor WebAssembly, y compris après trimming.
- [ ] Mesurer délai du premier composant, durée totale, débit, mémoire et coût des conversations.
- [ ] Valider l’installation NuGet, Docker, les WebSockets et le déploiement public.
