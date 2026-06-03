# GarageHub — Rapport de sécurisation

## Phase 2 — Autorisation (IDOR / BOLA)

### Failles identifiées

| Endpoint | Méthode | Problème |
|---|---|---|
| `/api/orders/:id` | GET | Tout utilisateur authentifié peut lire n'importe quelle commande en changeant l'ID |
| `/api/vehicles/:id` | GET | Tout utilisateur authentifié peut lire n'importe quel véhicule |
| `/api/users/` | GET | Tout utilisateur authentifié peut lister tous les comptes |
| `/api/users/:id` | GET | Tout utilisateur peut lire le profil complet d'un autre utilisateur |
| `/api/users/:id` | PUT | Tout utilisateur peut modifier le compte d'un autre utilisateur |

### Corrections appliquées

**`routes/orders.ts` — `GET /:id`**
- `findUnique` remplacé par `findFirst`
- Ajout de `userId: req.user.id` dans le `where` pour les non-admins
- Retourne 404 si la commande n'existe pas ou n'appartient pas à l'utilisateur

**`routes/vehicles.ts` — `GET /:id`**
- Même pattern : `findFirst` avec `ownerId: req.user.id` pour les non-admins

**`routes/users.ts` — `GET /`**
- Ajout d'une vérification `isAdmin` : retourne 403 pour tout utilisateur non-admin

**`routes/users.ts` — `GET /:id` et `PUT /:id`**
- Vérification avant la requête DB : si `!isAdmin && req.user.id !== requestedId` → 403
- Note : la faille Mass Assignment sur `PUT /:id` (champ `role`, `isAdmin`) sera corrigée en Phase 5

### Tests de validation

| Test | Résultat attendu |
|---|---|
| User A lit sa propre commande | 200 OK |
| User A lit la commande de User B | 404 |
| User A lit son propre profil | 200 OK |
| User A lit le profil de User B | 403 |
| User A liste tous les utilisateurs | 403 |
| Admin lit n'importe quelle commande | 200 OK |
| Admin liste tous les utilisateurs | 200 OK |

---

## Phase 3 — Injections

*À compléter*

---

## Phase 4 — XSS

*À compléter*

---

## Phase 5 — Mass Assignment

*À compléter*

---

## Phase 6 — Auth, erreurs et headers

*À compléter*
