# Sécurisation d'une application vulnérable

## Objectif
Vous disposez d'une application volontairement vulnérable. Votre mission est de produire une version sécurisée en corrigeant les failles identifiées.

Vous devez corriger au minimum :
- une faille d'autorisation IDOR/BOLA,
- une faille d'injection,
- une faille XSS,
- un problème d'authentification ou de session,
- un Mass Assignment,
- une mauvaise configuration,
- une fuite d'information.

## Organisation Git
Vous devez utiliser deux branches : `vulnerable`, `secure`.
La branche `vulnerable` contient la version attaquable. La branche `secure` contient les corrections.

- Phase 1 — identifier les corrections
- Phase 2 — corriger l'autorisation
- Phase 3 — corriger les injections
- Phase 4 — corriger XSS

---

## Phase 1 — Identifier les corrections

### Consigne
À partir des failles trouvées dans les parties précédentes, construisez un tableau de remédiation listant pour chaque vulnérabilité : la cause, la correction prévue, et la priorité.

### Résultat à présenter
- vos failles principales,
- leur cause,
- vos corrections prévues.

---

## Phase 2 — Corriger l'autorisation

### Consigne
Corrigez les failles liées au contrôle d'accès.

### À faire
- vérifier le rôle utilisateur,
- vérifier l'ownership,
- protéger les routes admin,
- tester avec plusieurs comptes,
- vérifier que le frontend ne suffit pas.

### Exemple attendu
Avant :
```js
Order.findByPk(req.params.id)
```
Après :
```js
Order.findOne({
  where: {
    id: req.params.id,
    userId: req.user.id
  }
})
```

### Test de validation

| Test | Résultat attendu |
|---|---|
| User A lit sa commande | 200 OK |
| User A lit commande User B | 403 ou 404 |
| User appelle route admin | 403 |
| Admin appelle route admin | 200 OK |

---

## Phase 3 — Corriger les injections

### Consigne
Corrigez les failles d'injection.

### À faire
- supprimer les concaténations SQL,
- utiliser requêtes paramétrées,
- valider les types,
- éviter les commandes système,
- filtrer les opérateurs NoSQL.

### Exemple SQL
Avant :
```js
const q = `SELECT * FROM users WHERE email = '${email}'`
```
Après :
```js
db.query('SELECT * FROM users WHERE email = ?', [email])
```

### Tests de validation
Payloads à retester :
```
' OR 1=1 --
{ "$ne": null }
```

Résultat attendu : la requête est refusée ou traitée comme une donnée.

---

## Phase 4 — Corriger XSS

### Consigne
Corrigez les failles XSS.

### À faire
- éviter `innerHTML`,
- éviter `dangerouslySetInnerHTML`,
- encoder les sorties,
- utiliser DOMPurify si HTML nécessaire,
- ajouter une CSP,
- protéger les cookies avec HttpOnly.

### Exemple
Avant :
```js
commentContainer.innerHTML = comment
```
Après :
```js
commentContainer.textContent = comment
```

Si HTML autorisé :
```js
DOMPurify.sanitize(comment)
```

### Test de validation
Payload :
```
<script>alert(1)</script>
```
Résultat attendu : le script ne s'exécute pas.

---

## Phase 5 — Corriger Mass Assignment

### Consigne
Corrigez les endpoints qui acceptent trop de champs.

### À faire
- ne jamais utiliser directement `req.body`,
- créer une whitelist,
- refuser les champs inattendus,
- séparer endpoints user/admin.

### Test de validation
Envoyer :
```json
{ "role": "admin" }
```
Résultat attendu : le rôle n'est pas modifié.

---

## Phase 6 — Sécuriser auth, erreurs et headers

### Consigne
Renforcez les protections globales de l'application.

### À faire

| Zone | Correction attendue |
|---|---|
| Login | rate limiting |
| Erreurs | messages génériques |
| Cookies | HttpOnly, Secure, SameSite |
| JWT | expiration courte |
| Headers | Helmet / CSP |
| CORS | origine limitée |
| Logs | pas de secrets |

### Exemple Helmet
```js
app.use(helmet())
```

### Exemple cookie
```
Set-Cookie: session=abc; HttpOnly; Secure; SameSite=Strict
```

---

## Phase 7 — Tests de validation

### Objectif
Vérifier que les corrections bloquent réellement les attaques.

### Tableau de validation

| Faille corrigée | Correction attendue | Résultat attendu |
|---|---|---|
| IDOR | changer ID ressource | 403 ou 404 |
| SQLi | `' OR 1=1 --` | refus ou aucun bypass |
| XSS | `<script>alert(1)</script>` | pas d'exécution |
| Mass Assignment | `role: admin` | rôle inchangé |
| Auth | brute force léger | blocage/rate limit |
| Error leak | provoquer erreur | message générique |

> Une correction non testée n'est pas une correction validée.

---

## Présentation des résultats

### Structure attendue
1. Rappel des failles corrigées
2. Démonstration avant correction
3. Explication de la cause
4. Démonstration du correctif
5. Test de validation
6. Justification technique

### Objectif
Montrer que vous savez :
- comprendre une faille,
- la corriger,
- la tester,
- l'expliquer.

### Exemple de présentation
- Faille : IDOR sur `/api/orders/:id`
- Cause : absence de contrôle ownership
- Correction : requête filtrée par `userId`
- Validation : User A ne peut plus accéder à la commande User B
