# Audit GLPI 11 et sécurité — Camera Input 3.0.0

Date: 2026-07-17

## Portée

Audit statique du code PHP, JavaScript, CSS, métadonnées Composer et bibliothèques JavaScript embarquées. Le plugin ne contient aucun endpoint HTTP propre, aucune requête SQL métier, aucun upload, aucun appel réseau sortant et aucun stockage de secret.

## Corrections appliquées

1. Compatibilité déclarée avec GLPI 10.x et 11.x (`max` exclusif à `12.0.0`).
2. PHP minimal porté à 8.2, cohérent avec GLPI 11.
3. Initialisation JavaScript migrée vers les API DOM modernes et Bootstrap 5.
4. Remplacement des seuls écouteurs AJAX jQuery par un `MutationObserver` idempotent pour les formulaires et critères chargés dynamiquement.
5. Correction du callback utilisant une variable `data` inexistante.
6. Valeur scannée affectée avec la propriété DOM `value`, jamais injectée comme HTML.
7. Déclenchement explicite des événements `input` et `change` afin de rester compatible avec les composants GLPI.
8. Soumission via `requestSubmit()` pour conserver validation HTML et listeners applicatifs.
9. Flux caméra arrêté à la fermeture, après lecture et en cas d'erreur.
10. Détection limitée dans le temps et protégée contre les appels WASM concurrents.
11. Gestion explicite des refus de permission caméra et des contextes non HTTPS.
12. Migration PHP durcie avec types stricts et contrôle des valeurs de configuration.

## Résultat de l'audit statique

- Syntaxe PHP: OK pour tous les fichiers PHP.
- Syntaxe JavaScript: OK avec `node --check`.
- Motifs dangereux recherchés: aucun `eval`, exécution shell, désérialisation PHP, entrée HTTP directe, écriture de document, stockage navigateur ou appel réseau applicatif détecté.
- Surface serveur ajoutée: aucune.
- Données persistées par le plugin: uniquement la version du plugin dans la configuration GLPI.

## Dépendances tierces

Le paquet embarque `@undecaf/barcode-detector-polyfill` 0.9.14 et `@undecaf/zbar-wasm` 0.9.11. Elles sont chargées localement, sans CDN. Un audit npm connecté a été exécuté après régénération du fichier de verrouillage. Il ne signale aucune vulnérabilité connue dans l'arbre verrouillé au moment de la génération. La CI réexécute aussi `npm audit --omit=dev --audit-level=high` à chaque changement.

Commandes recommandées dans une CI disposant d'Internet:

```bash
npm ci
npm audit --omit=dev
composer validate --strict
```

## Tests GLPI à effectuer

1. Installer puis activer le plugin sur GLPI 11.0.8 avec PHP 8.2, 8.3 ou 8.4.
2. Vérifier l'absence d'erreur dans `files/_log/php-errors.log` et la console navigateur.
3. Tester la recherche globale avec un code-barres valide.
4. Tester les champs `serial`, `otherserial` et `uuid` sur plusieurs types d'actifs.
5. Tester l'ajout et la modification d'un actif après changement d'onglet.
6. Tester les critères de recherche ajoutés dynamiquement.
7. Refuser puis autoriser la permission caméra.
8. Fermer la fenêtre pendant un scan et vérifier que l'indicateur caméra du navigateur s'éteint.
9. Tester sur ordinateur et mobile, Chrome/Edge et Firefox récent.
10. Tester les plugins Physical Inventory, Manual Inventory et Asset Audit s'ils sont installés.

## Risques résiduels

- Les sélecteurs DOM restent, par nature, dépendants de l'interface GLPI et des plugins tiers. Le `MutationObserver` et les sélecteurs alternatifs réduisent ce risque sans pouvoir l'annuler complètement.
- La qualité de lecture dépend de la caméra, de l'éclairage et du navigateur.
- Une garantie « sans aucune faille » n'est pas possible sans tests dynamiques, analyse des dépendances connectée et validation dans l'environnement GLPI réel.
