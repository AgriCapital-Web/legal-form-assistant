# Mise à jour template logo avec base64

Ce README explique comment vérifier et mettre à jour le logo
dans le template en base64.

## Contexte

Le projet contient un générateur PDF / Documentation qui embarque
des logos via base64.

Il est important d'utiliser un format compatible et un calcul de données
en base64 pour les templates.

## Conversion d'une image en base64

```bash
# commande locale (Linux/Mac) :
base64 -w 0 path/to/logo.png > logo-base64.txt

# Windows PowerShell :
[Convert]::ToBase64String([IO.File]::ReadAllBytes("path\to\logo.png")) |
  Out-File -FilePath logo-base64.txt -Encoding ascii
```

## Exemple d'injection template

1. Copier le contenu de `logo-base64.txt`.
1. Mettre à jour le champs source dans le template (extrait):

```ts
const legalFormLogo = 'data:image/png;base64,<<COLLER_ICI>>';
```

1. (Alternatif) si script Node :

```ts
import { readFileSync } from 'fs';
const logoBase64 = readFileSync('path/to/logo.png', { encoding: 'base64' });
const dataUrl = `data:image/png;base64,${logoBase64}`;
```

## Fichiers concernés

- `src/pages/admin/Documentation.tsx`
- `src/utils/pdfGenerator.ts`
- ou tout template front/back nécessitant un logo inline.

## Validation

- Lancer `npm run build` et vérifier que le rendu du PDF ou
du template utilise la chaîne `data:image/png;base64,...`.
- Vérifier affichage correct dans application.

## Option (commande batch pour automatiser)

```bash
node - <<'NODE'
const fs = require('fs');
const path = 'public/logo.png';
const b64 = fs.readFileSync(path).toString('base64');
console.log(`data:image/png;base64,${b64}`);
// coller dans le fichier cible (manuellement scriptable si besoin)
NODE
```

> Ajoute une étape dans ton pipeline de déploiement si nécessaire,
> pour mettre à jour automatiquement via CI.
