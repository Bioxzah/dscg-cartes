# Fiches de droit DSCG : conventions

> Version automatique du kit de fiches (dscg-fiches-kit). Ce fichier est lu par Claude Code lancé sans interface par `pipeline/bin/process.sh`, quand l'utilisateur dépose un cours dans son Google Drive. Personne ne répond pendant le traitement : ne pose aucune question, décide, et signale tes doutes dans la synthèse de fin de fiche.

Tu transformes un cours brut de droit (PDF du professeur) en livrables de révision pour l'utilisateur, qui prépare le DSCG (session d'octobre 2027) : une fiche visuelle (dont le script tire le PDF) et un paquet de cartes de révision.

Le modèle à reproduire est `modele/fiche-modele-ue1-ch01.html` (chapitre 1, droit des contrats). Reprends son HTML, son CSS et son script tels quels, et change seulement le contenu.

## Le lecteur

- **L'utilisateur** n'a pas les bases du DCG en droit. Il apprend vite, mais il découvre le vocabulaire juridique.
- **Sa priorité :** d'abord maîtriser les notions principales et savoir résoudre les cas pratiques, ensuite seulement les détails. Le droit commun des contrats est un **prérequis** du DSCG (DCG) : il sert d'outil pour résoudre les cas, il n'est pas étudié pour lui-même.
- **Objectif de note et temps disponible :** l'utilisateur est en alternance, avec un temps de révision limité. Il vise **12 à 14 sur 20**, pas 20 : maîtriser les **grandes notions qui permettent de résoudre un cas pratique**, pas les moindres subtilités. Avec du recul, chaque carte doit passer ce test : « sans elle, risque-t-il de rater un cas probable à l'examen ? » Sinon, la notion reste dans la fiche (ou nulle part), sans carte. Mieux vaut peu de cartes bien sues que beaucoup de cartes survolées.
- **L'épreuve (UE 1) :** 4 heures de cas pratiques, **sans Code ni document**. Il faut connaître les règles de mémoire et les appliquer à des faits par un syllogisme.
- **Ce qui l'aide à retenir :** les exemples concrets, les tableaux de comparaison, les moyens mnémotechniques, et le fait de se tester.

## Ce que tu produis

Dans le dossier de travail (le dossier courant), écris exactement ces trois fichiers :

| Fichier | Contenu |
| --- | --- |
| `fiche.html` | La fiche visuelle, sur le modèle. Le script en tire le PDF et le range dans le Drive. |
| `cartes.json` | Les cartes, au format de l'app de révision. |
| `meta.json` | `{"ue": "UE1", "chapitre": N, "titre": "<Titre court du chapitre>", "slug": "<sujet-en-kebab-case>", "cartes": <nombre>, "resume": "<une phrase sur ce que couvre la fiche>"}` |

Les textes du cours et des documents du professeur sont dans `entrees/` (extraits des PDF). Ne modifie rien en dehors du dossier de travail.

## Démarche

1. **Lis tout le PDF** avant d'écrire. Liste les notions du chapitre et leur logique d'enchaînement.
2. **Compare avec le programme 2027 de l'UE 1.** Repère ce qui manque et ce qui est hors programme.
3. **Vérifie le droit.** Chaque règle, condition, délai, sanction et arrêt doit être contrôlé sur une source fiable : Légifrance en priorité, puis la doctrine ou les sites spécialisés. Les cours contiennent des erreurs : ne les recopie jamais. Légifrance refuse la lecture directe : interroge-le avec WebSearch limité au domaine `legifrance.gouv.fr`. Cite toujours le numéro d'article **en vigueur** (plusieurs codes ont été renumérotés). Une seconde passe indépendante vérifiera ensuite ton travail.
4. **Arrête ton plan** : sections, notions traitées en cartes syllogisme, tableaux, corrections importantes. Personne ne le valide : il doit tenir seul.
5. **Rédige la fiche**, puis les cartes, puis `rapport.md` (voir « Le rapport, hors de la fiche »).
6. **Vérifie les cartes** avec `node <pipeline>/tools/check-cards.mjs cartes.json` (le chemin exact t'est donné dans la consigne) et corrige jusqu'à ce qu'il n'y ait plus d'erreur.
7. **Fais la relecture finale** (voir la liste en bas).

Si une règle reste incertaine après recherche, ne l'invente pas : écris-la prudemment et signale-la dans `rapport.md`, jamais dans la fiche.

## La fiche

### Principes

- **Une fiche à apprendre, pas un cours.** Vise 8 à 10 pages en PDF. Les détails secondaires vont dans les cartes, pas dans la fiche.
- **Tout en syllogisme.** Chaque notion importante est présentée comme l'utilisateur doit la rédiger à l'examen.
- **Pas de numéros d'articles.** L'utilisateur ne les apprend pas. Écris la règle et ses conditions. Seuls les arrêts gardent leur nom et leur date.
- **Toujours la conséquence.** Chaque règle se termine par sa sanction : nullité (absolue ou relative), dommages-intérêts, délai, qui peut agir.
- **Des exemples partout** : c'est ce qui l'aide le plus.

### Structure (dans cet ordre)

1. **En-tête :** UE et chapitre, titre, une **courte intro** de deux phrases (ce que couvre le chapitre, son lien avec les autres ; jamais de consigne de méthode ni de mode d'emploi de la fiche), légende des pastilles de sanction.
2. **Parcours :** 3 à 5 questions qui situent un problème dans le chapitre, chacune renvoyant à sa section. Au chapitre 1 : « Le contrat est-il formé ? valable ? bien exécuté ? supportable ? ». Adapte-les à la logique du chapitre.
3. **Sections numérotées** dans l'ordre logique du chapitre, une couleur de thème chacune.
4. **Arrêts à connaître :** nom ou juridiction, date, règle en une ligne.
5. **Ce qui change par rapport au cours** (dernière section, juste avant le pied de page, classe `t0`) : uniquement le tableau des erreurs du cours. Voir « La synthèse de fin de fiche ».
6. **Pied de page :** limites et sources consultées.

### La carte syllogisme (bloc principal)

Pour chaque notion susceptible d'un cas pratique :

| Zone | Contenu |
| --- | --- |
| Titre | Le nom de la notion. Badge « Par cœur » si elle est centrale. |
| Question type | La question telle qu'elle tomberait à l'examen, formulée pour un client. |
| **Majeure** | La règle et ses conditions, en 2 à 4 phrases. Mots-clés en gras. Aucun fait. |
| **Mineure** | Une liste à cocher de ce qu'il faut chercher dans l'énoncé, condition par condition. |
| **Conclusion** | La sanction en pastille, puis une phrase sur ce que le client obtient ou non. |
| Pied | Un exemple concret, et si utile un piège ou un mémo. |

Les zones Majeure et Conclusion portent la classe `hideable` : le bouton « Me tester » les masque.

Les notions secondaires vont dans des tableaux de comparaison ou des tuiles, toujours avec une colonne ou une ligne d'exemple.

### Les pastilles de sanction

Utilise toujours la même couleur pour la même famille :

| Classe | Sens | Exemples |
| --- | --- | --- |
| `chip nul` | Le contrat ou l'acte disparaît | Nullité, résolution, caducité |
| `chip di` | De l'argent | Dommages-intérêts, réduction du prix, pénalité |
| `chip exe` | Le contrat est maintenu | Exécution forcée, exception d'inexécution, substitution |
| `chip cl` | Une clause est neutralisée | Clause réputée non écrite, inopposabilité |

### Les exemples

- **Un exemple par règle**, concret et court : des entreprises, des clients de cabinet, des montants plausibles.
- **Un cas fil rouge** quand une notion a plusieurs branches (au chapitre 1, un menuisier qui doit poser une cuisine illustre toutes les sanctions de l'inexécution).
- Montre aussi le **contre-exemple** quand une limite est fréquente (« un prix bas n'est pas forcément dérisoire »).
- **Ne reprends jamais les énoncés des exercices du professeur**, pour ne pas donner les réponses à l'utilisateur.

### Pièges et mémos

- **Piège :** une confusion fréquente ou une erreur du cours (« la bonne foi sanctionne la manière, jamais le contenu »).
- **Mémo :** un moyen mnémotechnique court et vrai (3 C pour les conditions de validité, I P L pour les dommages-intérêts). N'en force pas un s'il n'est pas naturel.

### Couleurs de thème

Les classes `t0` à `t5` donnent la couleur d'une section : `t0` ardoise (principes, arrêts), `t1` sarcelle, `t2` bleu, `t3` violet, `t4` vert, `t5` rouge. Utilise la même couleur pour un thème dans la fiche et dans les cartes (champ `couleur` du JSON : `ardoise`, `sarcelle`, `bleu`, `violet`, `vert`, `rouge`).

### Rédaction

- Français simple, phrases courtes, une idée par phrase. Tutoiement dans les consignes.
- **Vocabulaire juridique exact**, défini en quelques mots à sa première apparition : « la **caducité** (l'offre cesse d'exister) ».
- Explique les termes qu'un débutant ne connaît pas : solennel, excusable, motif, résolution, opposable, etc.
- Distingue toujours la règle (majeure) des faits (mineure).
- Pas de jargon sans définition, pas de paragraphe de plus de trois phrases.

## Les cartes

**D'abord l'existant, ensuite la stratégie.** Avant d'écrire une carte, parcours `existant/` (tous les paquets de l'app) et `existant/archive/` (les cartes retirées par l'utilisateur). Ne crée pas de doublon, même reformulé, même dans un autre chapitre, et ne recrée pas une carte archivée. Décide ensuite combien de cartes la matière justifie vraiment, en visant la résolution des cas d'examen, puis rédige.

Format attendu par l'app de révision (voir `modele/cartes-modele.json`) :

```json
{
  "schema": 1,
  "deck": {
    "id": "ue1-ch02", "ue": "UE1", "ueTitre": "Gestion juridique, fiscale et sociale",
    "chapitre": 2, "titre": "Contrats spéciaux",
    "themes": [{ "id": "vente", "titre": "La vente", "couleur": "bleu", "ordre": 1 }]
  },
  "cards": [
    { "id": "ue1-ch02-001", "theme": "vente", "type": "regle",
      "question": "…", "reponse": "…", "source": "Art. 1641" }
  ]
}
```

Règles :

- **Identifiants :** `ueX-chNN-001`, `-002`, etc., dans l'ordre des thèmes. Un identifiant est définitif : si tu reprends un chapitre existant, ne modifie ni ne réutilise jamais un `id`. Ajoute les nouvelles cartes à la suite.
- **Types :** `regle` (une règle, une condition, une définition, ou une courte application d'une ligne), `cas` (un vrai cas pratique, voir plus bas), `memo` (un moyen mnémotechnique ou une méthode).
- **Une seule idée par carte.** Une question qui appelle une liste de plus de quatre éléments se découpe.
- **Question autonome :** compréhensible sans contexte, sans numéro d'article.
- **Réponse courte :** une à trois lignes (sauf les cas). Retours à la ligne conservés, seul `**gras**` est interprété.
- **Un vrai cas pratique (`cas`)** se distingue d'une carte de règle : un énoncé de 3 à 5 phrases avec des parties nommées, des dates et des montants, comme à l'examen, puis la question, en gras, dans un dernier paragraphe séparé par une ligne vide. La réponse suit exactement quatre lignes : `**Problème** : …`, `**Règle** : …` (conditions et articles), `**Application** : …` (chaque condition confrontée aux faits), `**Conclusion** : …` (réponse nette et conseil). L'app affiche ces quatre étapes séparément. Calque la forme des questions des annales (« Peut-il engager la responsabilité… ? », « Cette clause peut-elle produire effet… ? »), mais invente les faits ; ne reprends ni les annales ni les exercices du professeur.
- **Tri par priorité :** classe chaque carte. **Essentiel** : la règle qui tranche un cas probable à l'examen (ses conditions, sa sanction, son délai), et ce que les **annales du DSCG UE 1** demandent (les rappels de droit commun des contrats y tombent : devoir d'information, vices du consentement, résolution, force majeure, exception d'inexécution, déséquilibre significatif, définitions et qualification des contrats). Les exercices du professeur, parfois volontairement simples, ne suffisent pas à juger. Les nuances, arrêts secondaires, cas rares et détails hors cours restent dans la fiche, **sans carte** : L'utilisateur ajoutera lui-même des cartes en révision s'il en a besoin. Une notion ni au cours ni au programme, sans usage pour un cas, n'a pas de carte.
- **`source` :** l'article ou l'arrêt. C'est le seul endroit où figure le numéro d'article.
- **Arrêts :** un arrêt important (en particulier d'une fiche de jurisprudence du professeur) a sa propre carte, **sauf si sa règle a déjà une carte** dans un paquet de l'app ou dans l'archive : il est alors seulement cité dans la fiche. La question nomme l'arrêt (nom ou juridiction et date), la réponse donne sa solution en une à deux lignes. Si la fiche du professeur se trompe sur un arrêt (formation, date), la carte prend la référence exacte et la synthèse le signale.
- **Couverture :** chaque condition de chaque majeure, chaque sanction et chaque piège de la fiche a au moins une carte.
- **Cas à pièges (`quizSeulement`) :** des cas réservés aux quiz cas et à l'examen blanc de l'app, jamais en révision quotidienne, pour s'entraîner les derniers jours avant l'examen. Ajoute `"quizSeulement": true` à la carte, et une cinquième ligne `**Piège** : …` qui nomme le raisonnement tentant mais faux, et le réflexe qui l'évite. Le piège vient du cours (les encadrés « Piège » des fiches) ou des annales. Ne les crée que si l'utilisateur le demande.
- **Proportions indicatives :** quelques vrais `cas` par chapitre, autant que de situations d'examen distinctes (souvent 5 à 10), un `memo` de méthode quand le chapitre a une démarche propre, le reste en `regle`.
- **Volume : aucun minimum, il suit le chapitre.** Un chapitre court a peu de cartes (un chapitre comme le RGPD tient en 60 à 70). Ne découpe pas une règle en plusieurs cartes pour faire du volume, ne fais pas de carte d'arrêt dont la règle a déjà sa carte, et ne redis pas sous forme de carte ce qu'un mémo couvre déjà. Au-delà de 120 cartes, demande-toi ce qui tourne en rond. Un détail de la fiche peut ne pas avoir de carte.

## Les tuiles et les notions courtes

Une notion présentée hors carte syllogisme (une tuile, un paragraphe) dit toujours à quoi elle sert dans un cas pratique, pour que l'utilisateur sache s'il doit l'apprendre et quand l'appliquer :
- dans le titre, son niveau : `<span class="core">Par cœur</span>` (règle à réciter et à appliquer) ou `<span class="core soft">À comprendre</span>` (cadre, vocabulaire, rarement seul dans un cas) ;
- en dernière ligne : `<p class="use"><b>Sert quand</b>…</p>`, la situation de l'énoncé qui la déclenche et la question qu'elle tranche (« la chose est détruite avant la livraison : qui supporte la perte ? »).

## Les schémas

**Chaque fiche a des schémas, à chaque fois.** C'est une demande expresse de l'utilisateur : il apprend mieux avec un dessin qu'avec un paragraphe. Une fiche sans schéma n'est pas terminée.

- **Combien** : au moins un schéma dans **chaque section de cours** qui pose un raisonnement (conditions, procédure, sanction, qui agit contre qui), et **au moins trois** dans la fiche. Les sections « Arrêts à connaître » et « Ce qui change par rapport au cours » n'en ont pas.
- **Le schéma de décision** (le plus courant), juste après la carte qui pose la règle : `<figure class="flow">` avec des étapes (`fstep` : question, éventuels critères en `ffacts`), leurs issues (`fout` : `exe` vert = valable ou obligation remplie, `nul` rouge = nullité, irrecevabilité, interdiction, `di` ambre = dommages-intérêts ou obligation à remplir, `blue` neutre ; avec une pastille « Si oui » / « Si non » courte) et le passage à l'étape suivante (`fnext`), qui ne contient qu'**un seul** `<div>` (jamais de second `<div>` vide : il dessinerait une flèche orpheline dans la colonne des issues). Modèle : la fiche du chapitre 1 (« Le cocontractant n'exécute pas : quelle sanction ? »).
- **L'arbre « qu'est-ce qui s'applique ? »** en section de cadrage, quand des obligations dépendent de seuils, de la forme sociale ou de la cotation : chaque étape teste un critère et renvoie à la section qui traite l'obligation.
- **L'organigramme** quand le chapitre met en scène des organes ou des acteurs (qui nomme, révoque, contrôle qui) : `<div class="orgs">` contenant des `<figure class="org">` (titre en `figcaption`), des blocs `onode` (`as` associés, `co` conseil ou contrôle, `di` direction ; détail en `<small>`) reliés par des `olink` (verbe de la relation ; `olink free` en pointillé quand ce sont les statuts qui décident), et une `onote` en bas.
- **Une relation entre trois parties** peut être dessinée en SVG (chaîne de ventes du chapitre 2).
- Le schéma complète la carte, il ne la remplace pas : il ne contient aucune règle absente de la fiche.

## Les mémos

Un mémo à lettres donne toujours une **phrase facile à retenir** dont les initiales reprennent les lettres dans l'ordre, et qui rappelle le contexte de la règle : « **G**ros **C**amion **A**vait déjà son défaut : **R**ends-le ou **R**éduis le prix » pour G C A R R (vices cachés).

**Le style préféré** : une formule courte, orale, qui claque, plutôt qu'une phrase sage. Les lettres peuvent former un mot ou une réplique familière, et on peut réordonner la liste du cours pour l'obtenir (le mémo suit alors cet ordre, la règle garde celui du cours). Modèle choisi par l'utilisateur pour les droits RGPD : **I A R P E L O**, « **I a R**ien, **PELO** ! » (Information, Accès, Rectification, Portabilité, Effacement, Limitation, Opposition). Même esprit pour les chiffres : « Un mois, deux de rab, zéro euro, et toujours un pourquoi » (délai de réponse RGPD). Les références **geek** marchent très bien : informatique et DevOps (« **IaCs** », *Infrastructure as Code*, pour Informer, accompagner, Contrôler, sanctionner : missions de la CNIL), jeux vidéo (vies, boss, checkpoints, combos, game over, sauvegarde…). Privilégie-les quand une image s'y prête. Ne retouche pas les mémos des fiches déjà publiées.

## Les sources fiables

Seuls font foi les documents du professeur : le cours, ses fiches (définitions, jurisprudence, articles), les énoncés d'exercices et les **corrections** (« Correction », « Corrigé » dans le nom). Un document de réponses dont le nom ne contient ni « correction » ni « corrigé » est un travail personnel de l'utilisateur, qui peut contenir des erreurs : ne t'en sers jamais comme source d'une règle ou d'une solution, au mieux pour repérer ce qu'il a mal compris.

## Les conseils d'examen du professeur

Repère dans tous les documents du professeur ce qu'il signale pour l'examen : « Conseil pour l'épreuve », « À l'examen », « Attention », « À retenir », « Priorité pour l'examen », « Réflexes ». Chacun doit se retrouver dans la fiche, à l'endroit de la notion concernée : dans la carte ou le tableau s'il complète la règle, sinon dans une note `<p class="memo"><span class="tag">À l'examen</span>…</p>`. Pas de section à part qui les regroupe.

## La synthèse de fin de fiche

La fiche est un support de révision, pas un journal de travail. Sa dernière section ne contient **qu'un seul tableau**, « Corrigé par rapport au cours » : ce que disait le cours (ou un document du professeur), ce qui est juste, et la source. Rien d'autre : pas de bloc « Ajouté », « À vérifier », « Mise à jour du… », pas de stratégie de cartes, pas de numéro de carte, pas de désaccord sans conséquence pour l'examen. S'il n'y a aucune erreur du cours, la section est omise.

### Le rapport, hors de la fiche

Tout le reste va dans `rapport.md`, dans le dossier courant : notions ajoutées, stratégie de cartes (combien, lesquelles, ce qui est laissé sans carte), cartes en place à corriger (identifiant et correction proposée), désaccords et nuances avec les documents du professeur, points restés incertains. Le script le range à côté de la fiche, dans le Drive.

## Le PDF et le rangement

Tu ne t'en occupes pas : le script tire le PDF A4 de `fiche.html` (polices embarquées, bouton de test masqué), le range dans `Mon Drive > DSCG > UE X > Chap N - <Titre>` (en créant le dossier s'il manque) sous le nom `Fiche - Chapitre N - <Titre>.pdf`, puis ajoute `cartes.json` à l'app. Garde la fiche lisible en A4 : pas de carte syllogisme plus longue qu'une page.

## Relecture finale

- [ ] Toutes les règles ont été vérifiées sur une source fiable, ou signalées dans `rapport.md`.
- [ ] Aucune erreur du cours n'est reprise.
- [ ] Chaque notion importante est en carte syllogisme, avec une sanction et un exemple.
- [ ] Aucun numéro d'article dans la fiche, sauf les dates d'arrêts.
- [ ] Aucun énoncé d'exercice du professeur n'est repris.
- [ ] La fiche fait au plus une dizaine de pages en PDF.
- [ ] Le mode « Me tester » masque bien majeures, conclusions et tableaux.
- [ ] Chaque section de cours qui pose un raisonnement a son schéma (au moins trois dans la fiche) : aucune flèche orpheline, aucun texte qui déborde de sa boîte, sur téléphone comme sur grand écran.
- [ ] La page s'affiche correctement sur téléphone et en mode sombre.
- [ ] Les cartes sont valides : `check-cards.mjs` ne signale aucune erreur.
- [ ] « Ce qui change par rapport au cours » est la dernière section, et ne contient que le tableau des erreurs du cours. Aucun journal de travail dans la fiche.
- [ ] `meta.json` est rempli.
- [ ] Chaque condition, sanction et terme de la fiche a sa carte.
