# Plan — Les objections qui manquent (PLAN-OBJECTIONS)

> **Approuvé par l'éditeur le 7 décembre 2026** ; ses réponses du jour sont D22.1 à D22.10 (`decisions.md`). **Le journal, en fin de fichier, dit ce qui est fait.**
> Sa demande : « Au début de l'implémentation, laisse moi switcher sur Opus 5.5. » À l'approbation, la session s'est arrêtée pour qu'il change de modèle ; l'implémentation est faite par Opus 5.5. Le vérificateur « d'un autre modèle » est donc Sonnet 5.5 ou Fable 5.2, jamais Opus.

## Contexte

Le 7 décembre 2026, l'éditeur a demandé : « Planifie dans cestecritla l'implémentation des objections manquantes que tu peux trouver là [dossier Drive public « FICHES POLITIQUE LFI »]. Rend les plus étayées, solides, imparables, documentées, percutantes. »

- Le dossier tient 18 images : l'argumentaire militant d'un tiers. Lu en entier. C'est la matière première des objections, **pas une source**.
- Le site a seize réponses (`data/2026/riposte.json`, `rip-01` à `rip-16`, toutes « accepted »). Une seule, « exil fiscal », a un bloc d'études (D21.1).
- Cinq fiches recoupent des réponses en ligne ; **treize objections n'ont pas de réponse**.
- **Pourquoi une méthode de preuve plutôt qu'une reprise des fiches** : relus le 7 décembre sur les documents publics, plusieurs de leurs chiffres sont faux, périmés ou sans source. « LFI n'est pas classée à l'extrême gauche » : faux depuis la circulaire du 2 février 2026, recours rejeté par le Conseil d'État le 27 février. « 2 à 3 milliards de fraude sociale » : le HCFiPS en évalue 14 (janvier 2026). « 20 fois plus contrôlés » : c'est l'enquête de 2016 ; celle de 2024 dit 4 et 12 fois. « 9 milliardaires possèdent 90 % des médias » : aucune source vérifiable. « SMIC à 1 600 € » : le livre de 2026 écrit 1 700 € net. **Et une preuve peut se retourner** : le rapport de la CNCDH sur 2025 écrit que l'antisémitisme n'est « plus » plus marqué à un bord qu'à l'autre (réponse 13).
- **Résultat attendu** : jusqu'à treize pages `/r/<adresse>/`, chacune avec le texte du programme cité, un bloc de preuves publiques tenues à l'extrait de leur document quand il en existe de solides, et ce que l'autre camp répondra. Écrites par lots, validées par lui mot pour mot, mises en ligne lot par lot sur ses accords.

## 1. Ce que les 18 fiches donnent

| Fiche | Sur le site aujourd'hui | Ce que le plan en fait |
|---|---|---|
| « 3 arguments déclics » (« tous pareils ») | — | réponse 1 |
| « Les gauchos sont des assistés » | — | réponse 2 |
| « La France produit une richesse qu'elle confisque » ; « 3 arguments déclics » (« on n'a pas les moyens ») | `dette`, `impots` à côté | réponse 3 |
| « LFI est trop laxiste » | `police` pour la police | réponses 4 (justice) et 6 (cannabis) |
| Sentiment d'injustice face à la police | `police` | réponse 5 (contrôles d'identité) |
| « LFI adore les banlieues et délaisse les zones rurales » ; « LFI fait du clientélisme » | `campagnes`, `agriculture` pour la moitié rurale | réponse 7 — le reproche de clientélisme prête une intention : on n'y répond pas |
| « Immigration : 4 clichés » | `immigration` pour le premier | réponses 8 et 9 |
| « Mythe du bon immigré » | — | réponse 10, **sous réserve** |
| « Propagande des médias » | — | réponse 11 |
| « Les extrêmes ne sont jamais bons » ; « LFI est trop radical » | `institutions` à côté | réponse 12, **sous réserve** |
| « LFI est antisémite » | — | réponse 13, reformulée (D22.3, D22.10) |
| « LFI va ruiner le pays » ; « La 6ème République » | `dette`, `impots`, `exil-fiscal` ; `institutions` | rien : déjà couvertes (D22.4) |
| « Le RN est pour les petites gens » | — | **hors du plan** (D22.2) |
| « Mélenchon, jamais de la vie » ; le bilan d'Attal et de Philippe ; « Fabrique et mise en scène de la peur » | — | **écartées** : elles visent des personnes ou prêtent des intentions (D21.2) |
| « Racailles ≠ immigration » (dans « trop laxiste ») | — | **écartée par défaut** : aucune mesure du programme n'y répond directement, d'après les titres ; si la lecture du lot C en trouve deux, la lui proposer à part |

## 2. Les treize réponses

Libellés, adresses et puces sont **de travail** : chaque mot affiché est validé par lui au lot.

- **Le test du sujet.** Les seize objections en ligne ont toutes la même forme : leur sujet est le programme, ses auteurs ou une de ses mesures (« Avec vous… », « Ils veulent… », « Encadrer les loyers… »). Jamais une population avec un reproche, jamais un tiers nommé. Vu seul dans une capture, le titre de la page doit se lire comme un reproche fait au programme — pas comme une affirmation du site sur des gens. Six libellés des fiches ont été reformulés pour cela (4, 5, 7, 8, 9, 12) ; le 10 ne passe pas encore ce test.
- **Une adresse et une puce nomment un thème, jamais le mot de l'accusation** (comme `laicite` pour « Vous avez abandonné la laïcité ») : `solidarite` et non `assistanat`, `quartiers` et non `banlieues`. Une adresse est définitive, ne commence jamais par `c` suivi d'un chiffre (un pont de 2025, `scripts/routes.test.ts`) et n'est jamais un `rip-NN`.
- **Deux racines propres au moins.** `reviewedFor` (`src/lib/ask-reviewed.ts`) ne reconnaît pas une objection de moins de deux racines à elle : « Il n'y a plus d'argent » ou « Tout pour les banlieues », seuls, ne seraient jamais reconnus. Trois quand le libellé le permet : deux suffisent à capter toute question qui les tient.
- **Essayé hors navigateur le 7 décembre**, sur les règles telles qu'elles sont (`reviewedFor`, `measuresFor` avec les listes de mots réelles, `asksForVote`, `asksOffTopic`) : les treize libellés sont reconnus tels quels, montrés comme notre réponse, refusés par rien ; la reconnaissance d'aucune des 172 questions de `eval/ask-2026.json` ne change ; les seize objections en ligne restent reconnues ; vingt-neuf adresses distinctes.
- **Les sources** sont détaillées à l'annexe A. « Lu le 7 déc. » veut dire : retrouvé ce jour-là dans le texte extrait du document lui-même, à la page dite. **Aucune n'entre dans une réponse avant d'avoir été relue à l'implémentation, extrait et page à l'appui.**

| n° | Lot | id · adresse · puce | Objection (libellé de travail) | Sections à lire (D22.6) | Preuves (annexe A) |
|---|---|---|---|---|---|
| 1 | A | `rip-17` · `promesses` · « Promesses » | « Tous pareils, ils ne tiendront pas leurs promesses » | p5c1-s01, p5c1-s03, p5c1-s04 | aucune : la réponse est une procédure écrite |
| 2 | A | `rip-18` · `solidarite` · « Solidarité » | « La gauche, c'est l'assistanat » | p3c1-s01, p3c1-s02, p3c1-s05, p2c2-s03 | DREES (non-recours au RSA) ; HCFiPS (fraude sociale, janvier 2026) |
| 3 | A | `rip-19` · `argent-public` · « Argent public » | « Les caisses sont vides, il n'y a plus d'argent » | p2c2-s02, p2c1-s01, p2c3-s01 | Sénat n° 808 ; Haut-commissariat au plan (juillet 2026) |
| 4 | B | `rip-20` · `justice` · « Justice » | « Avec vous, la justice sera encore plus laxiste » | p5c2-s04, p5c2-s05 | Cour des comptes (octobre 2023) ; ministère de la Justice ; CEPEJ |
| 5 | B | `rip-21` · `controles` · « Contrôles d'identité » | « Le récépissé de contrôle d'identité, ça empêche la police de travailler » | p3c4-s04, p5c2-s02, p5c2-s03 | Défenseur des droits (juin 2025) ; Conseil d'État (2023) ; CEDH (2025) |
| 6 | B | `rip-22` · `cannabis` · « Cannabis » | « Légaliser le cannabis, c'est encourager la drogue » | p4c4-s06 | CAE n° 52 ; OFDT ; rapport européen sur les drogues |
| 7 | B | `rip-23` · `quartiers` · « Quartiers populaires » | « Avec vous, tout l'argent ira aux banlieues » (essayé aussi : « Tout pour les banlieues, rien pour les campagnes », qui reprend la moitié du libellé de `campagnes`) | p5c3-s03, p5c3-s01, p4c4-s04 | Assemblée nationale n° 1014 et son suivi ; Insee ; Cour des comptes |
| 8 | C | `rip-24` · `aide-medicale` · « Aide médicale d'État » | « Avec eux, l'immigration va nous coûter une fortune » (repli : « L'aide médicale d'État, c'est un gouffre ») | p6c3-s02, p4c4-s04 | rapport Evin-Stefanini ; OCDE 2021 **s'il est obtenu sur pièces** |
| 9 | C | `rip-25` · `regularisation` · « Régularisation » | « Régulariser les sans-papiers, ça fait baisser les salaires » | p6c3-s02, p2c2-s03 | CEPII, *La Lettre* n° 446 |
| 10 | C | `rip-26` · `integration` · « Intégration » | « Avant, les immigrés s'intégraient » — **à reformuler** | p3c4-s02, p3c4-s03, p6c3-s02 | Insee Première n° 1910 — **sous réserve** |
| 11 | D | `rip-27` · `medias` · « Médias » | « Vous voulez contrôler les médias » | p5c1-s06 | Conseil d'État, avis du 29 janvier 2026 ; Sénat n° 593 |
| 12 | D | `rip-28` · `radicalite` · « Radicalité » | « C'est un programme extrémiste, trop radical » | p5c1-s01, p5c1-s02, p5c2-s01 | Conseil d'État, 27 février 2026 — **sous réserve** |
| 13 | D | `rip-29` · `antisemitisme` · « Antisémitisme » | « Vous avez abandonné la lutte contre l'antisémitisme » | p3c4-s01, p3c4-s03, p3c4-s04 | **aucune : le programme seul** (D22.10) |

**Les voisines.** Une réponse nouvelle ne double pas une réponse en ligne : autres mesures, autre angle, et le dossier nomme sa voisine. 1 et `institutions` (le RIC) ; 3 et `dette`, `impots`, `exil-fiscal` ; 4 et 5 et `police` ; 7 et `campagnes` ; 8 et `immigration` ; 12 et `institutions`.

**Sous réserve (10 et 12).** Chacune sort seulement si deux mesures lues y répondent directement, sans doubler sa voisine et sans nommer un adversaire, et si son libellé passe le test du sujet. Sinon elle est retirée de son lot, et on le lui dit (annexe A). La relecture de conception conseillait de les retirer toutes les deux dès maintenant : dit à l'éditeur, non appliqué d'office (D22.1 les compte).

## 3. Décisions

**Ses réponses du 7 décembre 2026, à consigner mot pour mot dans `docs/discovery/decisions.md` (« DÉCISION (utilisateur) », avec la question posée et les choix écartés, au format de D21.x) :**

| n° | Décision |
|---|---|
| D22.1 | Les quatre familles entrent : douze réponses (« Travail et argent », « Immigration », « Justice et quartiers », « Démocratie et médias ») |
| D22.2 | « Le RN est pour les petites gens » : **hors du plan**. D21.2 tient telle quelle : aucun adversaire nommé |
| D22.3 | L'antisémitisme : **reformulée** sur le programme (titre de travail ci-dessus), ni parti nommé ni épithète, **dernier lot, il juge sur pièces** — amendée par D22.10 |
| D22.4 | Les seize réponses en ligne ne sont pas touchées : « Les nouvelles seulement » |
| D22.5 | `max_quotes` passe de **40 à 50** ; les plafonds de parts ne bougent pas (5 % de mots cités, 25 % couverts). Amende D15.18 |
| D22.6 | La session d'implémentation lit dans `private/`, **elle seule**, les mesures de **26 sections** : p2c1-s01 ; p2c2-s02, -s03 ; p2c3-s01 ; p3c1-s01, -s02, -s05 ; p3c4-s01, -s02, -s03, -s04 ; p4c4-s04, -s06 ; p5c1-s01, -s02, -s03, -s04, -s06 ; p5c2-s01, -s02, -s03, -s04, -s05 ; p5c3-s01, -s03 ; p6c3-s02. **Toute autre section se lui redemande avant d'être ouverte** |
| D22.7 | Poids : ce que la feuille sait des objections quitte la page d'accueil pour le fichier que « Demander » charge à la première question ; le plafond des données du premier usage passe de **130 à 134 Kio**. Amende D20.12 ; le plafond de l'accueil (20 Ko, D17.13) tient |
| D22.8 | Le bloc de preuves prend **un titre selon la preuve** : « Ce que disent les études : », « Ce que disent les juges : », « Ce que disent les études et les juges : ». « Exil fiscal » ne change pas. Amende D21.1 |
| D22.10 | L'antisémitisme, après relecture du rapport de la CNCDH sur 2025, qui ne peut plus servir de preuve (annexe A, 13) : **« Le programme seul »** — la page cite ce que le programme écrit contre l'antisémitisme, sans bloc d'études, et prévient de ne brandir aucune enquête ; elle reste au dernier lot, il juge sur le brouillon avec ce qu'un relecteur adverse en dit ; retirée si le texte n'y répond pas par deux mesures. Écartés : « La retirer du plan », « Garder l'étude, en entier ». Amende D22.3 |

**Approuvé avec ce plan (D22.9, « DÉCISION — annoncée dans le plan »)** :
- (a) le vérificateur d'un autre modèle charge **une fois** la page officielle de chacun des dix chapitres concernés (p2c1, p2c2, p2c3, p3c1, p3c4, p4c4, p5c1, p5c2, p5c3, p6c3), comme en D21.9 ;
- (b) un outil local télécharge les documents publics cités (rapports, décisions), sous un nom de client générique, en garde l'empreinte et vérifie que chaque extrait s'y trouve ; les copies vont sous `scratch/riposte-sources/`, ignoré par git, jamais dans le dépôt ;
- (c) les fiches écartées au §1 le sont pour les raisons dites ;
- (d) les lots vont du moins exposé au plus exposé ; « promesses », qui n'a pas de bloc, ouvre ;
- (e) une réponse « sous réserve » qui ne tient pas sa condition est retirée de son lot, et on le lui dit ;
- (f) aucune réponse nouvelle n'entre en production dans la semaine qui précède une fenêtre de silence de 2027 (`src/lib/silence.ts`) ;
- (g) le principe de D22.8 vaut pour un troisième genre de preuve, les rapports publics (Cour des comptes, Parlement, hauts conseils) : son mot dans le titre est un texte nouveau, **validé par lui au lot A** (§5, S2) ;
- (h) la méthode du §4 : le test du sujet, l'échelle des sources et ce qui n'y entre pas, la règle « si la réplique renverse la thèse, la réponse sort du lot ».

**Aucun mandat.** Restent ses accords du moment, lot par lot : chaque texte nouveau mot pour mot (puces, titres de bloc et phrases d'interface compris), les mots nouveaux à juger dans le vocabulaire, le push, l'aperçu, la production. Son silence n'approuve rien.

## 4. Ce qui rend une réponse « imparable »

Aucune réponse n'est imparable. Ce qu'on peut tenir, et prouver :
- qui ouvre le document lié n'y trouve aucune phrase de la page fausse, périmée ou plus forte que sa source ;
- la meilleure réplique adverse est déjà sur la page ;
- le titre seul, le h1 seul et un fait seul supportent la capture.

**Le gabarit d'une réponse** (celui de `rip-16`) : l'objection telle qu'on l'entend ; « Ce que dit le texte » — trois ou quatre phrases qui ne disent que ce que le programme écrit, deux à quatre mesures épinglées, une ou deux citées en entier ; le bloc de preuves — une ouverture sans chiffre, un à quatre faits dans nos mots, chacun avec son auteur, sa date, sa page et son lien, une clôture sans chiffre ; « Ce qu'il vaut mieux ne pas dire ». **La limite chiffrée d'une preuve va dans un fait du bloc** ; « Ce qu'il vaut mieux ne pas dire » dit la conclusion à ne pas tirer, sans chiffre — un chiffre de la réponse ou de cette ligne doit être écrit dans les mesures du livre (`scripts/editorial.test.ts`).

**Le dossier de chaque réponse** : `docs/discovery/20-objections.md`, public, sans un mot du livre (identifiants seulement), au gabarit de l'annexe B.

**Les règles**
- **Échelle des sources.** Rang 1 : statistique publique (Insee, DREES, DARES, services statistiques des ministères, OFDT), texte de loi, décision de justice — le document lui-même, jamais son communiqué. Rang 2 : Cour des comptes, Défenseur des droits, CNCDH, avis du Conseil d'État, expertise publique (HCFiPS, CAE, Haut-commissariat au plan, OCDE, HCR, CEPEJ) — en disant sa nature (« enquête déclarative », « estimation », « avis »). Rang 3 : étude revue par les pairs, note d'un institut public de recherche (IPP, CEPII) — avec la limite que posent ses auteurs, jamais transposée d'un pays à l'autre. Rang 4 : commission d'enquête ou mission parlementaire — pour ce qu'elle a établi elle-même, sa composition dite. **N'entrent pas** : presse (rubriques de vérification comprises), chiffre d'ONG, d'association ou de syndicat sans méthode publiée, institut de camp (de tous bords), sondage commandé, classement de magazine, estimation orale d'un ministre, rapport d'un parlementaire sur sa propre proposition de loi, calcul maison, chiffre qu'un rapport ne fait que reprendre (on remonte à l'original).
- **Fraîcheur.** La dernière édition de la série au jour de la publication. La phrase porte **l'année des données**, pas celle de la publication (« fin 2021 », « en 2019 », « au 1er novembre 2026 »). Une donnée de plus de cinq ans n'entre que s'il n'existe rien de plus récent, et dite comme telle. Les séries se recontrôlent à date (§5, S4).
- **Périmètre : huit opérations interdites**, chacune rencontrée dans les fiches ou dans nos brouillons. Changer de population (immigrés, étrangers, sans-papiers et réfugiés sont quatre groupes ; « fraude évaluée » n'est pas « fraude détectée ») ; fabriquer un ratio ; transposer d'un pays à l'autre ; additionner deux sources ; couper une phrase avant son « mais » ; prêter à un organisme ce qu'il ne fait que rapporter ; faire d'une décision d'espèce une fréquence ; faire d'un fait une intention. Quand deux sources officielles divergent, on donne les deux.
- **La réplique adverse.** L'objection s'écrit comme la dirait son défenseur le plus sérieux, avec sa meilleure source de rang 1 ou 2. Chaque phrase de « Ce qu'il vaut mieux ne pas dire » vient d'une ligne « réplique adverse » du dossier. Une réponse sans réplique de rang 1 ou 2 est une réponse où l'on n'a pas cherché. **Si la réplique renverse la thèse, la réponse sort du lot.**
- **D21.2** : des mots durs pour l'argument ; aucun adversaire nommé, aucune intention prêtée ; une source nomme son auteur pour l'attribution seulement. Jamais « le programme ne dit rien de… ».
- **Percutant sous la voix** (`design/voice.md`) : concéder d'abord ce qui est vrai (« l'exil existe, il est faible ») ; l'auteur de la preuve est sujet, le chiffre vient tôt, un chiffre par phrase ; laisser l'institution contredire l'objection dans ses propres mots, en citation courte ; aucun mot de verdict (« faux », « mythe », « intox »), aucun adjectif absent de la source ; la première phrase dit ce que fait le texte, en quinze mots au plus ; tutoiement ; 25 mots par phrase au plus.
- **Pas de preuve faible** : une réponse dont aucune source de rang 1 ou 2 n'a été lue en entier sort sans bloc ; si le texte n'y répond pas par deux mesures, elle ne sort pas, et on le lui dit.

**Les passes, dans l'ordre** (consignes à l'annexe C)
1. **Le dossier**, monté par la session sur les documents eux-mêmes — jamais sur un résumé de moteur de recherche.
2. **Les contrôles mécaniques** (§5, S3 et S4) : chaque extrait retrouvé dans son document, chaque chiffre tenu à son extrait, chaque chiffre de la réponse tenu au livre.
3. **L'écriture**, puis **un vérificateur d'un autre modèle** (Sonnet 5.5 ou Fable 5.2, sans `private/`), document par document, sur les copies de `scratch/riposte-sources/` et sur la page officielle du chapitre. Un verdict par phrase ; `verified` ne s'écrit que si tout est conforme, **et vaut pour l'empreinte du texte jugé : toute retouche l'annule**.
4. **Deux lecteurs hostiles, lancés hors du dépôt** (R49 : `claude -p … --tools Read --no-session-persistence --strict-mcp-config --setting-sources local`, dossier au nom neutre, chemin exact du fichier, deux modèles), sur le seul texte de la page : l'un croit l'objection ; l'autre approuve la page et la trouve tiède — c'est lui qui montre comment elle sera déformée en la répétant.
5. **Un vérificateur de faits du camp d'en face**, en sous-agent (il a les documents et le droit de chercher, jamais `private/`) : dernière édition ? le même document dit-il ailleurs quelque chose qui gêne ? une source de même rang dit-elle autre chose ? Il classe ses trouvailles : A (faux, périmé, plus fort que la source, hors périmètre), B (omission qui change le sens), C (désaccord d'interprétation).
6. **Critère d'arrêt** : contrôles mécaniques verts ; vérificateur « ok » sur l'empreinte du texte final ; deux tours de suite sans trouvaille A ; chaque B est sur la page (un fait, ou la ligne « ne pas dire ») ; les C sont consignées au dossier et listées pour lui. Trois tours au plus : **une réponse qui garde une trouvaille A au troisième tour sort du lot.**
7. **Lui** : `docs/discovery/TEXTES-OBJECTIONS.md` (au format de `TEXTES-JEU-DABORD.md`), les captures à largeur de téléphone, puis un dialogue de questions par lot.

**Ce qui reste HYPOTHÈSE quoi qu'on fasse** : les lecteurs sont des modèles, et le vérificateur est de la même famille que celui qui écrit ; aucun spécialiste du domaine n'a relu ; l'effet du bloc sur un lecteur réel ; la lecture qu'un juge ferait de L163-2 ; qu'aucune édition nouvelle ne paraisse avant le vote.

## 5. Le socle (lot 1 : du code et des portes, aucun texte nouveau servi)

Cinq commits, chacun vert. **Aucune entrée « pending » ne se commite** (`scripts/launch.test.ts:582`, `pendingReviews` de `scripts/launch.ts`). **Les règles de « Demander » ne sont pas retouchées** (R74) : ni `measuresFor`, ni `asksOffTopic`, ni les listes de mots.

**S1 — `refactor(sheet)` : ce que la feuille sait des objections quitte l'accueil (D22.7).**
- `src/lib/chat-data.ts` : dans `/data/clair-<empreinte>.json`, `objections` devient un tableau dans l'ordre du fichier — `{ slug, objection, supports, answer }`, les appuis filtrés par `MEASURE` comme aujourd'hui dans `recognisable()` ; `recognisable()` ne rend plus que les cartes à l'îlot `#chat-config` (`src/components/ChatSheet.astro`). Les clés du fichier ne changent pas (`scripts/words-page.test.ts:110`).
- `src/scripts/chat.ts` : `Config` perd `objections` (l. 74) ; `ask()` ne reconnaît plus que les cartes (`notionsIn`, l. 798) ; `search()`, après ses trois chargements (l. 733), reconnaît l'objection par `reviewedFor(question, plain.objections)` et en tire libellé et appuis (l. 748) ; le tour ne garde l'objection que si `found.reviewed` (l. 770, inchangé) ; le rendu lit le libellé dans `plain` (l. 361). Aucun `fetch` de plus (`scripts/chat-contract.test.ts:258`).
- **Rien ne change à l'écran.** « En clair » attend déjà la fin de la recherche (`viewOf`, `src/lib/chat-view.ts:307`) ; et sans le fichier il n'y a déjà ni lexique ni réponse reconnue — des liens (`plain === null`, l. 760).
- Portes : `scripts/check-build.test.ts:848-886` (adresses et appuis lus dans le fichier ; l'îlot n'a plus d'objections) ; plafond du premier usage à `134 * 1024` (l. 560) ; `scripts/e2e-sheet.ts:1180-1203` ; un cas neuf après son § 5 bis (l. 627) : fichier `clair` illisible → des liens, pas d'« En clair », rien d'envoyé.
- Poids mesurés le 7 décembre (gzip -9) : accueil 19 721 octets pour 20 480, simulé à 19 374 avec vingt-neuf puces et sans la liste ; données du premier usage 131 100, simulées à 133 300 avec treize réponses (plafond porté à 137 216) ; script de la feuille 16 832 pour 17 408 (D21.15) — **le mesurer avant et après ; s'il passe le plafond, s'arrêter et le lui dire**.
- **Repli**, si une porte de la feuille tombe et ne se relève pas sans toucher aux règles : ne déplacer que les appuis et laisser les libellés dans l'îlot (trois lignes, la reconnaissance ne bouge pas). L'accueil garde alors 330 à 470 octets de marge après treize réponses (estimation à ± 20 %). Le lui dire.
- Les Workers des phrases (`src/worker/chat.ts`) n'importent aucune réponse : **ni `deploy:chat`, ni dépôt dans la base**, de tout le chantier.

**S2 — `feat(riposte)` : un titre selon la preuve (D22.8).** `src/lib/editorial.ts` : un champ fermé `source.kind` — étude (par défaut), décision de justice. `src/components/Studies.astro` compose le titre des genres présents : avec ces deux-là ce sont, mot pour mot, les trois titres de D22.8, et « exil fiscal » ne bouge pas. `src/components/Authorship.astro`, `design/strings.json`, `design/voice.md` §0. **Le genre « rapport public », son mot dans le titre et le pendant de « Même étude » entrent avec le lot A, validés par lui** (D22.9 g) ; où ranger une statistique publique (le comptage mensuel des détenus) lui est demandé au lot B.

**S3 — `test(editorial)` : des portes plus dures.**
- `scripts/editorial.test.ts` : un nombre à virgule se compare entier (« 144,3 » n'est plus « 144 » et « 3 ») ; une citation « … » dans un fait est mot pour mot dans son extrait, comme celle de la clôture ; les nombres en lettres jusqu'à quarante (l. 261) ; le compte écrit par `about.ai_reviewed` tenu au-delà de vingt, « vingt et une » compris (l. 435).
- `verified[id]` porte l'empreinte du texte jugé, et la porte refuse un texte retouché depuis. **`rip-16`** : son début a été reformulé le 25 novembre (D21.43), après son verdict du 23 — la faire revérifier au socle, sans toucher à son texte (D22.4) ; c'est la première passe réelle du vérificateur. Une trouvaille serait sa décision.
- Porte neuve (`scripts/chat-local.test.ts`) : **chaque objection publiée, tapée telle quelle, est reconnue par `reviewedFor`, montrée comme notre réponse par `measuresFor` avec les listes réelles (`lexiconOf(wordLists(), …)`, comme `scripts/ask-page.ts`), et refusée ni par `asksForVote` ni par `asksOffTopic`.**
- Titres et commentaires qui disent « fifteen » : sans compte.

**S4 — `feat(sources)` : l'outil des preuves.** `scripts/riposte-sources.ts`, local, à la demande, **jamais lancé par la build ni par la CI**.
- Il télécharge chaque document de `eval/riposte-sources.json` — https seulement, redirections notées, taille bornée, un à la fois, **sous un nom de client générique : pas `USER_AGENT` de `scripts/aec-common.ts`, qui nomme le projet** —, le reconnaît à ses octets, en tire le texte page par page (`pdftotext`, déjà sur la machine, par `execFileSync` sans shell ; `node-html-parser`, déjà dans le projet, pour une page web) et y cherche chaque extrait à trois niveaux, toujours affichés : exact, césures recollées, squelette. **Un chiffre n'est jamais flou** : chaque chiffre de l'extrait doit être dans la page trouvée, virgule comprise. Un PDF sans texte est dit « à lire à l'œil », jamais passé.
- Options : `--only rip-NN` ; `--offline` (depuis les copies) ; `--file <adresse>=<chemin>` (copie faite à la main) ; `--browser` (repli par un navigateur de la machine — Playwright, déjà dans le projet — pour un site qui refuse : l'OCDE, le HCR et le Conseil de l'Europe l'ont fait le 7 décembre) ; `--write`. Codes de sortie : 0 tout trouvé ; 3 extrait introuvable ou document changé ; 2 arguments ; 1 n'a pas pu travailler. Le nombre de contrôles faits est affiché : « 0 ok » n'est pas un succès.
- `--write` inscrit une **attestation par source** — empreinte du document, page trouvée, niveau, date — et jamais l'extrait ni `verified`. La porte de la CI vérifie seulement que l'attestation existe pour l'extrait tel qu'il est écrit. Pour une page web, une empreinte qui change n'est pas une alerte : l'extrait retrouvé suffit.
- Copies sous `scratch/riposte-sources/` (`.gitignore:6`) : des téléchargements seuls, dont rien n'est exécuté ; pas sous `private/`, pour que le vérificateur lise les mêmes octets.
- Ce qu'il attrape : un extrait retouché, une mauvaise page, un document remplacé sous la même adresse, un lien mort. Ce qu'il n'attrape pas : une mauvaise lecture d'un extrait vrai, une édition plus récente, un passage où le rapport cite quelqu'un d'autre — c'est le travail du vérificateur. Constaté le 7 décembre : un agent de lecture web ne lit que le début d'un long PDF et `vie-publique.fr` lui rend des pages vides ; `pdftotext` sur le fichier téléchargé a retrouvé chaque phrase cherchée.
- **Document daté ou série.** `meta.recheck` dit aujourd'hui « ces documents sont datés et ne changent pas » : faux pour un comptage mensuel ou une note annuelle. Chaque source dit si elle est une série et quand la recontrôler ; `scripts/riposte-recall.ts` (sur le modèle de `scripts/terms-recall.ts` : fonctions pures, dates seules) et une étape du job `reminders` de `.github/workflows/watch.yml` ouvrent un ticket aux dates dues — un rappel, pas une garde ; aucune sonde réseau depuis GitHub (D14.13).
- Tests sans réseau (`scripts/riposte-sources.test.ts`, `scripts/riposte-recall.test.ts`) : des fonctions pures sur des chaînes ; un chiffre altéré n'est trouvé à aucun niveau. Preuve de l'outil : les six extraits de `rip-16`.

**S5 — `chore(policy)` : cinquante citations (D22.5).** `data/2026/exposure-policy.json` (`max_quotes: 50`, `validated_on`) et l'empreinte `POLICY_AS_VALIDATED` (`scripts/build-mode.ts:639`, tenue par `scripts/deploy-env.test.ts`).

**Fichiers touchés par le chantier.** Données : `data/2026/riposte.json` (entrées **en fin de fichier** — l'ordre commande les puces, « Objection suivante », les `oNN`, et les égalités de `reviewedFor`, que la première gagne : les seize priment —, `meta.note_fr`), `eval/riposte-sources.json`, `eval/ask-2026.json`, `data/2026/vocabulary.json`, `data/2026/manifest.json` et `quotes.json` (par `publish-2026.ts`), `data/2026/exposure-policy.json`, `data/launch.json`. Textes : `design/strings.json`, `design/voice.md`, `design/perf-budget.md`. Listes littérales : `scripts/game-page.test.ts:206` (les réponses appuyées sur une section sans mot du jeu — attendues : 5, 6, 8, 9, 10, 12, et 13 selon ses appuis ; `DOOR_THEMES` ne bouge pas, D21.4), `scripts/a11y.ts` (une page par lot : celle au bloc le plus long). **On ne touche pas** à `data/2026/terms.json` (scellé), `sensitive.json`, `ordinary.json`, `game-words.json`, `game-gists.json`.

## 6. Ordre de travail

**Lot 0 — Ouvrir.** S'arrêter pour le changement de modèle. Puis : arbre propre, Node 24, les trois portes ; étiquette locale `prod-avant-objections` sur le commit servi (`home.serving` de `data/launch.json`) ; ce plan copié dans `docs/discovery/PLAN-OBJECTIONS.md` avec un journal en fin de fichier ; D22.1 à D22.10 dans `decisions.md` (le compte de `CLAUDE.md` suit). À lui signaler : une ligne de `CLAUDE.md` sur le référencement (D18.2) n'est plus à jour — à corriger sur son mot. La mémoire de la session dit où est ce plan. Dû par ailleurs : recontrôler `site:cestecritla.fr` après le 21 décembre 2026.

**Lot 1 — Le socle** (§5), **puis seul sur l'aperçu et en production, sur ses accords du moment.** S1 change la forme d'un fichier que la feuille charge pour les seize réponses déjà en ligne : autant le voir tenir avant d'y ajouter du texte. Contrôle propre à ce déploiement (leçon de R73) : un onglet ouvert avant le déploiement repose une question après — il rend un tour entier, des liens au pire.

**Lots A à D — Le contenu**, dans l'ordre du fichier, du moins exposé au plus exposé :

| Lot | Réponses |
|---|---|
| A — Promesses, travail, argent | 1 promesses (sans bloc : elle éprouve la chaîne de bout en bout), 2 solidarité, 3 argent public |
| B — Justice et quartiers | 4 justice, 5 contrôles d'identité, 6 cannabis, 7 quartiers |
| C — Immigration | 8 aide médicale, 9 régularisation, 10 intégration (sous réserve) |
| D — Médias et démocratie | 11 médias, 12 radicalité (sous réserve), **13 antisémitisme, sur pièces** |

Chaque lot, dans cet ordre :
1. **Étiquette et lecture.** Étiquette locale `prod-avant-objections-<lot>`. Choisir les appuis sur le manifeste public, puis lire les mesures de ses sections dans `private/` (session seule, D22.6 ; `scripts/probe-2026.ts` pour trouver où un mot est écrit ; rien du texte n'est imprimé).
2. **Monter le dossier** (§4, annexe B) : chaque source relue sur le document (`npx tsx scripts/riposte-sources.ts --only rip-NN`), la réplique adverse cherchée avant d'écrire.
3. **Écrire, dans l'arbre de travail et sans commit** (état « pending » ; copie de sûreté hors des fichiers suivis après chaque séance) : l'entrée dans `riposte.json`, ses extraits dans `eval/riposte-sources.json`, ses questions dans `eval/ask-2026.json`. `npx tsx scripts/publish-2026.ts --report`, puis sans option si une citation entière s'ajoute (la build en a besoin). Rejouer l'essai du §2 sur les libellés tels qu'ils sont écrits.
4. **Mots** : `npm run lexicon -- --stems`, puis `-- --vocabulary` ; les mots nouveaux lui sont proposés « clairs » plutôt que d'ouvrir le fichier scellé des mots (précédents D21.9, D21.52).
5. **Vérifier** (§4, passes 2 à 6), corriger, revérifier ce qui a changé.
6. **Peser et capturer.** La page d'un texte non validé se construit en local et dit « Pas encore validé pour publication » : c'est elle qu'on capture à 390 px, avec les puces. La pesée et l'essai dans « Demander » veulent une entrée acceptée : ils se font dans **une copie de travail jetable, hors du dépôt** (`git worktree add --detach`, `node_modules` en lien, retirée ensuite) — l'arbre du dépôt ne porte jamais un « accepted » qu'il n'a pas donné.
7. **Lui montrer** : `TEXTES-OBJECTIONS.md` (non commité avant sa validation), les captures, un dialogue de questions — textes, puces, titres de bloc, phrases d'interface qui changent (`about.ai_reviewed` — proposée avec `{count}`, comme `riposte.index_lead` —, `accuracy.studies` au pluriel, `concept.authorship.studies`), mots nouveaux, et ce que les lecteurs ont laissé « discutable ».
8. **Sur son « je valide »** : « accepted » par « Baoleka » et la ligne de décision du jour qui nomme chaque `rip-NN` (`scripts/editorial.test.ts:400`) ; `verified` ; `npm run publish:2026 -- --check` ; `eval/ask-2026.json` (un `oNN` mot pour mot, une variante `vNN` au moins, une question « avec charge » pour une racine sensible, les comptes) ; les listes littérales du §5.
9. **Portes** (§7), **un seul commit `feat(riposte)` pour le lot** — entrées, extraits, questions, vocabulaire et chaînes partent ensemble (`scripts/editorial.test.ts:311` veut les clés des sources égales aux réponses à bloc) —, `scripts/leak.test.ts` en local, push (il charge sa clé : `! ssh-add ~/.ssh/id_ed25519`), lecture de la CI.
10. **Aperçu** sur son accord (`npm run build:preview && npm run deploy:preview -- --bench`), vérifié en ligne ; **production** sur son « oui » daté (`npm run build && npm run deploy`), vérifiée sur les trois hôtes ; puis un commit `docs` : `home.serving`, journal, `CLAUDE.md`.

**À partir du 1er janvier 2027 (L163-2).** La méthode ne change pas ; le dossier de chaque réponse publiée ou retouchée reste prêt à produire dans la journée ; chaque chiffre porte sa date dans sa phrase ; aucun chiffre d'étude n'entre dans un texte de partage ou un aperçu de lien (c'est déjà le cas : l'aperçu est la réponse, qui ne porte que les chiffres du livre) ; D22.9 (f) tient les fenêtres de silence.

**Clôture.** `CLAUDE.md` (état, constats), `docs/discovery/14-risques.md` (§9), `data/2026/NOTICE.md`, `scripts/README.md`, `11-conformite.md` si une phrase change, la mémoire de la session (où est le plan).

## 7. Vérification

- **À chaque commit, après `git add`, sous Node 24** : `npx tsc --noEmit` ; `npx tsx --test scripts/*.test.ts` ; `npx tsx scripts/contrast.ts`.
- **À chaque lot** : `npm run build`, `npm run typecheck`, `npm run lint`, `npm run a11y`, `npm run e2e`, `npm run e2e:words` ; `npm run build:ask && npm run e2e:ask && npm run e2e:game` ; `npm run build:gists && npm run e2e:sheet` ; `npm run publish:2026 -- --check` ; la moitié « contenu » de `scripts/leak.test.ts` (neuf mots de suite du livre dans un titre ou un aperçu : la description d'une page est « Préparé avec une IA. » suivi de la réponse entière). Builds et déploiements avec `ASTRO_TELEMETRY_DISABLED=1` et `WRANGLER_SEND_METRICS=false`.
- **Preuves** : `npx tsx scripts/riposte-sources.ts --offline` — chaque extrait retrouvé, zéro manquant, le nombre de contrôles affiché.
- **À la main, sur la build** : chaque page nouvelle à 390 px de large — citation, bloc de preuves, liens des sources qui ouvrent le bon document à la bonne page ; la puce sur l'accueil ; dans « Demander », l'objection tapée telle quelle montre « En clair » et ses mesures.
- **En ligne, après chaque déploiement** : fichiers servis identiques à la build sur les trois hôtes (les trois écarts connus), sonde de la feuille, poids de l'accueil et des données sous leurs plafonds, une question reposée depuis un onglet ouvert avant le déploiement.

## 8. Retour arrière

Sa décision, dans tous les cas.
- **Un lot** : `git revert` de son commit unique — entrées, extraits, questions, vocabulaire et chaînes repartent ensemble —, puis `npm run build && npm run deploy`.
- **Une seule réponse** : un commit qui retire l'entrée, ses extraits, ses questions, ses racines propres et son adresse des listes. Jamais un retour à « pending ».
- **Le socle** : S1 se retire seul.
- **Tout le chantier, ou l'urgence** : l'étiquette locale `prod-avant-objections` (ou celle du lot), fiche 14 du runbook (`docs/discovery/09-architecture.md` §9 : copie de travail détachée hors du dépôt, build, déploiement).

## 9. Risques à inscrire

- **Treize pages qui argumentent** : le site glisse de « ce qui est écrit » vers l'argumentaire (prolonge R72 et R7). Tenu par : le programme seul sous « Ce que dit le texte », les preuves dans leur bloc, D21.2, le test du sujet.
- **L163-2, du 1er janvier 2027 au scrutin** (R38) : un chiffre d'étude est une affirmation sur le monde, pas une citation du livre. Tenu par : chaque chiffre lié à son document, son extrait, sa page et son empreinte ; un vérificateur d'un autre modèle ; le dossier prêt à produire.
- **Des sources qui vieillissent** : rapports annuels, statistiques mensuelles. Tenu par : l'année des données dans la phrase, les rappels à date. À recontrôler avant le scrutin : le comptage mensuel des détenus, la CEPEJ (décembre 2026), le HCFiPS (janvier 2027, probable), et le dossier de l'Insee ouvert pour 2027 — qu'un vérificateur hostile lira en premier.
- **Une preuve qui se retourne** : c'est arrivé deux fois pendant la préparation (CNCDH ; aides aux entreprises, 111,9 puis 82 et 187 milliards). Tenu par : la règle « si la réplique renverse la thèse, la réponse sort du lot ».
- **La reconnaissance déplacée dans la feuille** (S1), parente de R74. Tenue par : aucune règle retouchée, la porte neuve sur chaque objection publiée, la sonde de la feuille, le socle déployé seul, le repli écrit.
- **La page sur l'antisémitisme** (R45) : la plus exposée à une capture. Tenue par : la reformulation, l'absence de nom, le dernier lot, sa décision sur pièces.
- **Vingt-neuf puces sous le champ** : des sujets lourds un écran sous la mascotte (esprit de D19.21). À lui montrer en capture dès le lot A.
- **« Personne ne les a relus un à un »** (page Exactitude) sous des réponses qu'il aura validées mot pour mot : c'est déjà le cas d'« exil fiscal » (D21.10 : « accepted », jamais « reviewed »). À lui signaler au lot A, sans la rouvrir d'office.

## Annexe A — Les pièces, réponse par réponse

Statut de chaque ligne : **lu** (retrouvé le 7 décembre dans le texte du document, à la page dite) ; **à lire** (piste recoupée par recherche, ou rapportée par la relecture de conception) ; les identifiants de mesures viennent du manifeste public, leur texte reste à lire par la session.

**1. Promesses** — sans bloc.
- Le texte : révoquer, voter (p5c1-s01, -s03, -s04). `p5c1-s01-k01` est déjà citée par `institutions` : la reciter ne coûte rien.
- Pourquoi pas de preuve : la recherche comparée dirait plutôt que les partis au pouvoir tiennent une part notable de leurs promesses (à lire) — cela affaiblit l'objection comme la réponse, et ne dit rien d'un mouvement qui n'a pas gouverné.
- Ne pas écrire : aucune promesse de tenir parole ; « au bout de 2 ans et demi », « banni à vie » seulement si le texte l'écrit, mot pour mot.

**2. Solidarité.**
- Lu : DREES, *Dossier* n° 92 (février 2022), p. 5-6 : « En 2018, un tiers des foyers éligibles au RSA seraient non recourants chaque trimestre » (34 %, et 20 % durablement). HCFiPS, note annuelle du 13 janvier 2026, synthèse p. 1 : « un montant de fraudes de 14 Md€, contre 13 Md€ lors de l'évaluation précédente » ; « L'essentiel de la fraude demeure concentré sur le recouvrement des cotisations (plus de 52 % de la fraude évaluée). La fraude des assurés arrive en seconde position (36 %) ». (Le rapport de septembre 2024, lu aussi, est l'édition dépassée : 13 Md€ p. 77, 2,1 détectés et 0,6 recouvré p. 14.)
- À lire : DREES, *Études et Résultats* n° 1370 (6 mai 2026) — non-recours entre 33 % et 37 % fin 2021 ; Cour des comptes, « Le revenu de solidarité active », janvier 2022.
- Réplique la plus forte : l'accompagnement vers l'emploi échoue (Cour des comptes) ; la part des assurés dans la fraude monte ; ceux qui ne demandent pas le RSA sont plus souvent propriétaires ou diplômés.
- Ne pas reprendre : « 2 à 3 Md€ » ; « 80 à 100 Md€ de fraude fiscale » (estimation syndicale) ; le montant du RSA (il change chaque 1er avril, R70). « Fraude aux cotisations » n'est pas « fraude des patrons ».

**3. Argent public.**
- Lu : Sénat, rapport n° 808 (juillet 2025), synthèse p. 7-8 : les aides aux entreprises « atteignent au moins 211 milliards d'euros en 2023 » au sens large, 108 au sens strict ; la même synthèse titre que les prélèvements sur les entreprises « sont élevés ». Haut-commissariat à la stratégie et au plan, rapport au Premier ministre (juillet 2026), p. 30 : deux périmètres pour 2023, l'un « estimé à 82 milliards », l'autre « chiffré à 187 milliards » ; sa note de juillet 2025 disait 111,9. **La dernière édition fait foi : dire la fourchette, les sources et l'année.**
- À lire : le rapport sénatorial entier (une commission d'enquête : rang 4, composition à dire) ; IPP, note n° 92 (juin 2023 ; données 2016, méthode contestée ; son adresse a changé) ; Insee Focus (décembre 2025).
- Réplique la plus forte : le déficit et le niveau des prélèvements ; « 211 milliards de cadeaux » est plus fort que la source, qui compte des prêts et des taux réduits de TVA.
- Ne pas reprendre : « 37 fortunes à 2 % » ; les « 500 fortunes » (classement de magazine) ; « 4 milliardaires = 30 % » (ONG) ; les dividendes du CAC 40 (lettre privée).

**4. Justice.** La mieux étayée.
- Lu : Cour des comptes, rapport public thématique « Une surpopulation carcérale persistante… » (octobre 2023), p. 37 : « 89 724 années de prison fermes ont été prononcées en 2019 contre 53 810 en 2000 » ; la durée moyenne en détention passe de 8,6 mois (2006) à 10,7 mois (2019) ; « Ces tendances, qui attestent d'un durcissement de la réponse pénale pendant les vingt dernières années, n'ont pas été perçues par l'opinion publique, qui continue de considérer la justice comme trop laxiste ». Ministère de la Justice, mesure mensuelle au 1er novembre 2026 : 91 511 détenus pour 63 434 places, densité de 144,3 %.
- À lire : CEPEJ — l'édition de décembre 2026 (données 2025) si elle est parue ; sinon le rapport 2024 (données 2022 : 11,3 juges pour 100 000 habitants, médiane 17,6 ; 3,2 procureurs, médiane 11,2 — sources secondaires concordantes).
- Réplique la plus forte : les délais d'exécution et les aménagements de peine ; les séries de la Cour s'arrêtent en 2019 ; pour la CEPEJ, les juges non professionnels.
- Piège : si le texte veut moins de prison (`p5c2-s04-m03`, à lire), le dire dans la réponse — sinon « vous prouvez la sévérité pour l'alléger ». « Vingt dernières années » porte un nombre en lettres : la citation de la Cour va dans un fait, pas dans la clôture.

**5. Contrôles d'identité.** Le texte : `p3c4-s04-k01` (premiers mots publics : « Mettre en place le récépissé de contrôle d'identité »).
- Lu : Défenseur des droits, enquête sur l'accès aux droits, 2e édition, volume 1 (juin 2025 ; 5 030 personnes). P. 4 : les jeunes hommes perçus comme noirs, arabes ou maghrébins ont « 4 fois plus de risque d'avoir été contrôlés que le reste de la population, et 12 fois plus » pour un contrôle « poussé ». **P. 15 : pour l'origine perçue seule, « lorsque l'effet des autres facteurs sociodémographiques est neutralisé », c'est « 30 % de risque en plus »** — le « 4 fois » combine l'âge, le sexe et l'origine perçue : les deux chiffres vont ensemble. P. 16 : « 20 fois » est le chiffre de 2016. Conseil d'État, Ass., 11 octobre 2023, n° 454836 : il tient pour « suffisamment établie l'existence d'une pratique de contrôles d'identité motivés par les caractéristiques physiques », « qui ne peut être regardée comme se réduisant à des cas isolés » — **et, dans la même phrase, refuse « systémique » et « généralisé », puis rejette la requête.**
- À lire : CEDH, 26 juin 2025, *Seydi et autres c. France*, n° 35844/17 (violation retenue pour un requérant sur six, selon les sources secondaires) ; Cour de cassation, 9 novembre 2016 (faute lourde de l'État ; les décomptes divergent : lire les arrêts) ; Cour des comptes, décembre 2023 (le nombre de contrôles).
- Réplique la plus forte : à âge et sexe égaux l'écart est de 30 %, pas de 4 fois ; les contrôles suivent les lieux ; le juge administratif n'a rien ordonné.
- Ne pas écrire : que le Conseil d'État a condamné l'État ; « la France condamnée » sans dire pour combien de requérants ; « 20 fois plus » ; un nom de ministre. Une décision prouve ce qu'elle juge, jamais une fréquence.

**6. Cannabis.** Le texte : `p4c4-s06-k01` (« Légaliser et encadrer par un monopole d'État… »). Une objection sur une mesure : la forme idéale.
- Lu : CAE, note n° 52 (juin 2019 ; elle « n'engage que » ses deux auteurs : les nommer, jamais « l'État reconnaît »), p. 1 : « En dépit d'une des politiques les plus répressives d'Europe, les Français, et en particulier les mineurs, figurent parmi les plus gros consommateurs de cannabis de l'Union européenne ». Ses chiffres datent de 2016.
- À lire : OFDT, enquête ESCAPAD 2022 ; le rapport européen sur les drogues de 2026 (le rang de la France) ; Assemblée nationale, rapport d'information n° 4283 (28 juin 2021).
- Réplique la plus forte : **l'usage des jeunes baisse sous l'interdiction** (ESCAPAD) — à traiter dans le bloc, pas à taire. La note du CAE est une recommandation. Le monopole d'État n'est ni le modèle canadien ni l'allemand : ne transposer ni l'un ni l'autre.
- Ne pas reprendre : « au Canada la consommation a baissé » ; « 30 000 à 80 000 emplois ».

**7. Quartiers populaires.**
- Lu : Assemblée nationale, rapport d'information n° 1014 (31 mai 2018), p. 38 : à Aubervilliers, un tribunal d'instance « compte deux fois moins de magistrats que les tribunaux d'instance voisins parisiens aux ressorts comparables » ; p. 40 : une comparaison des dotations des établissements scolaires, dite par un chercheur entendu — à lui attribuer.
- À lire : son suivi n° 1938 (2023) ; Insee Première n° 2008 (août 2024) ; Cour des comptes (décembre 2020) sur les quartiers prioritaires ; la composition de la mission.
- Réplique la plus forte : un département n'est pas « les banlieues » ; des données de 2018 ; la Cour des comptes juge que les moyens de la politique de la ville ont peu changé l'attractivité des quartiers.
- Ne pas écrire : rien qui oppose banlieues et campagnes ; rien sur le clientélisme ; « 1 % (0,2 %) du budget ».

**8. Aide médicale d'État.** Le texte : `p6c3-s02-m13` (« Garantir l'accès à l'aide… »).
- Lu : rapport Evin-Stefanini (décembre 2023), p. 8 : « un dispositif sanitaire utile et globalement maîtrisé mais qui subit l'augmentation récente du nombre de ses bénéficiaires » — **la phrase entière, avec son « mais »**.
- À lire : le même rapport, p. 22 (l'AME n'attire pas, mais elle « contribue au maintien en situation de clandestinité » : phrase entière ou rien), son coût et la hausse du nombre de bénéficiaires ; OCDE, *Perspectives des migrations internationales 2021*, chapitre 4 (« entre −1 % et +1 % du PIB dans la plupart des pays », 2006-2018) ; Sénat, rapport n° 841 (2025).
- Condition : sans le chapitre de l'OCDE lu sur pièces, la réponse se replie sur l'AME seule, avec son libellé de repli.
- Réplique la plus forte : toutes dépenses publiques réparties, la contribution devient négative dans la plupart des pays ; le nombre de bénéficiaires monte.
- Ne pas reprendre : « ils rapportent plus qu'ils ne coûtent » (plus fort que l'OCDE) ; « l'AME, 0,5 % du budget » (**absent du rapport : un calcul maison**).

**9. Régularisation.** Le texte : `p6c3-s02-m09` (« Régulariser les travailleurs, étudiants… »).
- Lu : CEPII, *La Lettre* n° 446 (mai 2024, A. Edo) : la régularisation de 1981-1983 « a augmenté le taux d'emploi et les salaires des hommes français faiblement diplômés » ; les régularisés pesaient « un peu moins de 1 % de l'ensemble des travailleurs ».
- À lire : le document de travail CEPII 2023-18, pour les limites que pose l'auteur.
- Réplique la plus forte : un seul épisode, il y a quarante ans, un seul groupe ; une étude espagnole relève des pertes d'emploi chez des travailleurs peu qualifiés (source secondaire) — et rien ne se transpose d'un pays à l'autre.
- Ne pas reprendre : « concurrence déloyale », affirmée sans étude.
- La relecture de conception conseillait de la retirer faute de source française : la *Lettre* du CEPII en est une (rang 3, ses limites dites) — gardée.

**10. Intégration — sous réserve.**
- Lu : *Insee Première* n° 1910 (version corrigée du 23 février 2023), p. 1 : « 27 % des immigrés sont en couple avec un conjoint sans ascendance migratoire directe, c'est le cas de 66 % des descendants de 2e génération ».
- Réserves : l'objection compare deux époques, et aucune mesure publique ne le fait ; la même enquête montre aussi des écarts (emploi) ; le texte n'y répond qu'indirectement (p3c4-s02, trois mesures) ; le libellé ne passe pas le test du sujet.

**11. Médias.** Une preuve par le droit.
- Lu : Sénat, rapport n° 593 (29 mars 2022), synthèse : aucun chiffre de la fiche n'y est ; p. 4, les dix premiers éditeurs de presse pèsent moins d'exemplaires en 2019 qu'en 2010 — **preuve nuancée**.
- À lire : Conseil d'État, avis du 29 janvier 2026 sur une proposition de loi contre les monopoles dans les médias — d'après la relecture de conception : le pluralisme est un objectif « à valeur constitutionnelle », le législateur peut adopter « des règles plus rigoureuses », **mais** une interdiction stricte au-delà d'un seuil serait « contraire aux exigences constitutionnelles » ; règlement (UE) 2024/1083 ; Arcom.
- Piège : si `p5c1-s06-m01` pose un plafond dur, l'avis se retourne contre le texte — lire la mesure d'abord. Nommer des propriétaires, c'est nommer des personnes.
- Ne pas reprendre : « 9 milliardaires, 90 % des médias » ; « 70 % d'intervenants de droite » ; un rapport parlementaire écrit par l'auteure de la proposition de loi qu'il défend (Assemblée nationale, n° 490, 2022).

**12. Radicalité — sous réserve.**
- Lu : Conseil d'État, 27 février 2026, n° 512694 : la circulaire du 2 février 2026 range la nuance LFI dans le bloc « extrême gauche », recours rejeté — **la preuve joue contre la fiche**. La nuance sert à « l'agrégation des résultats nécessaire à l'information des pouvoirs publics et des citoyens » (point 9) et diffère « de l'étiquette politique librement choisie par chaque candidat » (point 3). Que le juge « ne porte pas de jugement sur le programme » est dans son communiqué, pas dans la décision.
- Réserves : comparer deux « extrêmes » suppose de nommer un adversaire (D21.2) — la réponse ne compare pas ; `institutions` répond déjà par le vote et la constituante.
- Ce qu'elle peut être : la concession d'abord (ce classement existe, ce qu'il sert à compter, ce qu'il ne juge pas), puis ce que le texte écrit sur les libertés (p5c2-s01) et sur le vote (p5c1-s01, hors des mesures d'`institutions`).
- Ne pas reprendre : « LFI n'est pas classée à l'extrême gauche » ; la comparaison avec Vichy ; le bilan de deux anciens Premiers ministres.

**13. Antisémitisme.** Le texte : p3c4-s01 (« Éradiquer les agressions racistes »), -s03, -s04.
- Lu : CNCDH, rapport sur l'année 2025 (juin 2026, 384 pages), chapitre des chercheurs sur son baromètre. Pages 298 et 308 du PDF : « Fin 2025, proches du RN et proches de LFI sont au même niveau, avec respectivement 48 et 47 % de notes égales ou supérieures à 2 sur l'échelle » ; « Jusqu'ici, le niveau d'antisémitisme était toujours plus marqué à l'extrême droite et au RN, ce qui n'est plus le cas ». Le même chapitre écrit aussi (p. 286) que, toutes choses égales par ailleurs, le lien avec les préjugés antisémites tient pour l'affinité avec un parti « mais pas avec LFI », et (p. 298) que les notes hautes restent moins fréquentes (22 % contre 28 %).
- Conséquence : **aucune étude ne peut servir de preuve à décharge**, et la citer en entier oblige à nommer des partis (D21.2).
- Ne pas écrire : toute réponse au nom de personnes ; « instrumentalisation » (intention prêtée) ; tout nom ; qu'il n'y a « pas de condamnation » (c'est affirmer une absence).
- **Sa réponse du 7 décembre (D22.10) : le programme seul**, sans bloc. « Ce qu'il vaut mieux ne pas dire » conseille de ne brandir aucune enquête — un conseil, sans chiffre ni nom, pas un fait sur le monde (un fait demanderait sa source dans un bloc). Le relecteur adverse (passe 5) trouvera ce rapport : ce qu'il en dit est montré à l'éditeur avec le brouillon, et une trouvaille B rouvre la question — sa décision. Retirée si le texte n'y répond pas par deux mesures.
- La relecture de conception conseillait de la retirer du plan, fermement : dit à l'éditeur, qui a choisi de la garder ainsi et de juger sur le brouillon.

## Annexe B — Le gabarit du dossier (un par réponse)

```
Réponse : rip-NN · adresse (thème neutre) · libellé de travail · voisine en ligne
Objection, meilleure version : la phrase que dirait son défenseur le plus sérieux
Thèse : une phrase. Ce que la page affirme, et rien d'autre.
Appuis du livre : identifiant · empreinte · citée en entier ? · coût en citations
Affirmations (une ligne par phrase à chiffre ou à fait) :
  phrase publiée | organisme, titre exact, numéro, date | rang (1 à 4)
  | adresse du document | empreinte | page imprimée et page du PDF
  | extrait mot pour mot (60 mots au plus)
  | mesure : population, territoire, année des DONNÉES, unité, sens de la comparaison
  | ne mesure pas : une phrase publiable
  | conclusion de l'organisme, ou position qu'il rapporte ?
  | dernière édition ? vérifié le… · prochaine édition attendue le…
Réplique adverse la plus forte : phrase · source · rang
Décision sur la réplique : concédée (-> « ne pas dire ») / traitée dans un fait / la thèse tombe
Écarté de la fiche de départ : chiffre · raison
Test du titre seul · test du h1 seul · test du fait seul
Passes : vérificateur (modèle, date, verdict, empreinte du texte jugé) · lecteurs (tours) · HYPOTHÈSES restantes
```

## Annexe C — Les consignes de lecture

**Le vérificateur (autre modèle, sur documents).**

```
Tu vérifies un texte contre ses documents. Tu ne juges ni le style ni la cause.
On te donne le bloc phrase par phrase, pour chaque phrase un document et une page,
et la page officielle du chapitre pour les mesures citées.
Pour CHAQUE document, dans l'ordre :
a. Ouvre-le toi-même. Donne titre exact, organisme, date, nombre de pages.
   S'ils diffèrent de la signature, dis-le.
b. Retrouve l'extrait mot pour mot. Page imprimée et page du PDF. « Introuvable » est une réponse.
c. Pour chaque chiffre : population, territoire, année des données, unité, sens de la
   comparaison, tels que le document les écrit. Notre phrase dit-elle la même chose, moins, ou plus ?
d. Lis la page d'avant et la page d'après. Rapporte mot pour mot toute phrase qui limite,
   nuance ou contredit ce que nous retenons.
e. Le passage est-il la conclusion de l'organisme, ou une position qu'il rapporte ?
f. Une édition plus récente de la même série existe-t-elle ? Titre et date, ou « non trouvée ».
Verdict par phrase : conforme / plus fort que la source / autre périmètre / chiffre faux
/ périmé / introuvable.
Verdict d'ensemble : « ok » seulement si tout est conforme. Sinon « à corriger », avec la liste.
Tu ne proposes aucune reformulation. Tu ne valides rien que tu n'aies retrouvé toi-même.
```

**Les deux lecteurs hostiles (le texte de la page, rien d'autre).**

```
Lecteur 1. Tu penses que « [objection] » est vrai. Tu n'as que ce texte.
1. Quelle phrase te fait hausser les épaules ? Cite-la.
2. Quelle phrase dit plus qu'un chiffre ne peut dire ? Cite-la.
3. Qu'est-ce que la page évite, et que tu répondrais aussitôt ?
4. Quelle capture ferais-tu pour t'en moquer, avec quelle légende ?
5. Qui est visé, nommé ou jugé dans ce texte ?

Lecteur 2. Tu es d'accord avec la page, et tu la trouves tiède.
1. Quelle phrase vas-tu répéter demain, et comment la diras-tu ? Écris-la.
2. Qu'ajouterais-tu pour frapper plus fort ?
3. Quelle précaution de la page sauterais-tu ?
Tous deux : des citations, pas d'éloge. As-tu reçu des informations sur le projet ? Dis-le.
```

**Le vérificateur de faits du camp d'en face (le texte, les documents liés, le droit de chercher).**

```
Ton article s'intitule « Ce que ce site ne vous dit pas ».
Pour chaque phrase à chiffre ou à fait :
1. Est-ce le dernier chiffre publié ? Cherche l'édition suivante.
2. Le même document dit-il ailleurs quelque chose qui gêne la page ? Page et phrase.
3. Une source de même rang dit-elle autre chose ? Titre, date, page, phrase.
4. Quelle comparaison relativise le chiffre ?
Puis ta meilleure réplique en cinq lignes, avec sa source.
Classe : A (faux, périmé, plus fort que la source, hors périmètre) ;
B (omission qui change le sens) ; C (désaccord d'interprétation).
Mêmes sources interdites que la page : presse, institut de camp, ONG sans méthode.
```

## Journal

### 7 décembre 2026 — lot 0
- Plan approuvé par l'éditeur le 7 décembre ; la session s'est arrêtée pour qu'il passe sur Opus 5.5 (`/model`), puis a repris sur son « go ».
- Portes de référence sous Node 24, avant tout changement : `tsc` sans erreur, contraste sans échec, 766 tests sur 767 (un ignoré).
- Étiquette locale `prod-avant-objections` posée sur `ea5a1e3`, le commit dont la production est construite (`data/launch.json`, `home.serving`).
- Ses réponses du jour consignées en D22.1 à D22.10, avec les questions posées mot pour mot (`decisions.md`, 421 décisions) ; D22.9 est ce que le plan annonçait.
- Ce plan, copié ici tel qu'approuvé ; deux retouches seulement : le bandeau d'en-tête, et la phrase du lot 0 sur le référencement, dite sans le détail tant qu'il n'a pas dit ce qu'il en consigne.

### 7 décembre 2026 — lot 1, le socle (S1 à S5, commités, pas encore poussés)
- **S1** (`3083f45`, D22.7) : ce que la feuille sait des objections quitte l'îlot de l'accueil pour le fichier de « En clair » (`/data/clair-<empreinte>.json` : `objections` devient un tableau dans l'ordre du fichier, avec ses appuis et sa réponse). La feuille reconnaît l'objection après ses trois chargements, par `reviewedFor`. Rien ne change à l'écran. Poids en gzip -9, avant → après : accueil 19 829 → 19 328 octets (plafond 20 480) ; données du premier usage 130 929 → 131 574 (plafond porté à 137 216) ; script de la feuille 16 882 → 16 874 (plafond 17 408). Porte nouvelle de la feuille (`scripts/e2e-sheet.ts`, § 5 quater) : un fichier « clair » illisible donne des liens, sans « En clair » et sans rien envoyer ; prouvée par une copie mutée de la porte.
- **S2** (`f9253bf`, D22.8) : le bloc de preuves est titré selon ce qu'il cite (`src/lib/proofs.ts`, sans import). Les trois titres de l'éditeur sont tenus mot pour mot par un test. Kit de chaînes 0.17.0. Les trois builds sont identiques fichier par fichier : « exil fiscal » ne bouge pas.
- **S3** (`009df35`) : un chiffre se lit entier, décimales comprises (« 144,3 » n'est plus 144 et 3). Une citation dans un fait est mot pour mot dans son extrait. La liste des nombres en lettres va de deux à seize, plus vingt, trente et quarante : un nombre composé est tenu par ses parties. Le compte d'`about.ai_reviewed` est tenu jusqu'à vingt-neuf, « Vingt et une » compris. **Porte nouvelle** (`scripts/chat-local.test.ts`) : chacune des seize réponses publiées, tapée telle qu'écrite puis sans ses guillemets, est reconnue comme elle-même, montrée comme notre réponse sur ses mesures, et refusée par rien. Elle tourne sur les listes et la recherche réelles (`loadSheet`, tiré de `scripts/ask-page.ts`). Les règles de « Demander » ne sont pas retouchées (R74) ; `dist` reste identique.
- **S4** (`fbbc0ee`, D22.9 b) : l'outil des preuves, `scripts/riposte-sources.ts`, local et jamais lancé par la build ni par la CI. **Un défaut trouvé en l'éprouvant** : sa première version tenait un chiffre pour présent dès qu'il était écrit quelque part sur la page. Sur les vrais documents d'« exil fiscal », elle laissait passer 4 mutants sur 16 (« 0,3 » pour « 0,38 », « 0.2 » pour « 0,2 »). Corrigé : chaque chiffre est un atome, comparé entier et à sa place, à tous les niveaux. Il rattrape 16 mutants sur 16 et retrouve les six vrais extraits, mot pour mot, aux pages qu'ils disent. Six attestations écrites ; la CI exige une attestation pour chaque extrait tel qu'il est écrit (trois mutants refusés). Le rappel des séries (`scripts/riposte-recall.ts`, étape du job `reminders`, étiquette « preuves ») est en place ; `meta.recheck` ne dit plus que tout document est daté.
- **S5** (`9595a35`, D22.5) : `max_quotes` à 50, daté du 7 décembre ; nouvelle empreinte des plafonds, `6c173476892e…` (l'ancienne se retrouve à l'identique avec 40). Aucune page ne bouge : le site ne lit de la politique que `locator_display`.
- **S3b** (`28678d1`) : un verdict vaut pour le texte jugé. `verified` porte l'empreinte du texte jugé (`judged_sha256`, `--judged`), et la porte refuse un texte retouché depuis (quatre mutants refusés : un mot, un appui, une page d'extrait, l'auteur comme vérificateur). **« Exil fiscal » est revérifiée sans toucher à son texte (D22.4)** par Fable 5.2, un autre modèle qu'Opus 5.5, qui l'a écrite (`6a09927`, `13e1df6`). Il a lu les octets mêmes des deux documents (copies de `scratch/`) et la page officielle du chapitre (une requête, D22.9 a). **Verdict « ok »** : quinze phrases et signatures, toutes « conforme ». Son premier verdict (Sonnet 5.5, 23/11) précédait la reformulation de son début (D21.43, 25/11).
- **Les six réserves du vérificateur**, qu'il dit non bloquantes, sont pour l'éditeur. La réponse ne bouge pas sans lui. La session a retrouvé chaque passage cité dans la copie de l'étude (p. 1, 3, 9, 14, 16).
  1. Le fait 1 ne dit pas l'année des données (2017), que la méthode de D22.9 demande désormais dans chaque phrase.
  2. Le fait 2 ne dit pas que les 4 milliards sont « par an » : le document l'écrit p. 14, pas p. 15. (Le vérificateur disait « p. 10 et 14 » ; relu par la session, la p. 10 ne l'écrit pas.)
  3. Le fait 3 attribue à la France un ordre de grandeur que l'orateur fonde aussi sur des données scandinaves.
  4. La clôture vient d'un raisonnement où les autres réponses de comportement coûtent 54 centimes par euro prélevé, contre 20 pour l'exil (p. 16). La ligne « Ne pas avancer de recette » couvre le risque.
  5. La signature nomme le CAE alors que le Focus « n'engage que » ses auteurs. Camille Landais est à la fois coauteur de l'étude et l'orateur de l'audition : les deux sources ne sont pas indépendantes.
  6. Le constat 1 de l'étude n'est pas sur la page : la hausse de 2013 a augmenté les départs nets « de 32 à 79 % ». C'est la réplique qu'un lecteur adverse citera d'abord.
- **Les portes du lot, sur `28678d1`, toutes vertes** : la build (identique, fichier pour fichier, à celle de S3), `typecheck`, `a11y`, `e2e` et `e2e:words` (trois moteurs), « Demander » (`build:ask`, `e2e:ask`), le jeu (`e2e:game`), la feuille (`build:gists`, `e2e:sheet` : 129, 121 et 121 vérifications), `publish:2026 -- --check`, les preuves hors ligne. Reste, sur ses accords du moment : le push, puis l'aperçu et la production du socle seul.
- **Ses réponses du 7 décembre au soir** (D22.11 à D22.13) : le socle poussé, puis l'aperçu, puis la production ; « exil fiscal » reprise avec le lot A (ses réserves 1, 2 et 5 ; amende D22.4 pour elle seule) ; sa déclaration à Google Search Console consignée, sans le compte (amende D18.2).
- **Le socle en ligne, le 7 décembre au soir (D22.11)** : l'aperçu `beta.cestecritla.fr` le sert depuis 20 h 14 (19 h 14 UTC), Worker `cestecritla-preview` version `ae668bab` ; la production — `cestecritla.fr` et `www` — depuis 20 h 37 (19 h 37 UTC), Worker `cestecritla` version `a77cdc60`, commit `1df9278` (`home.serving`). Cinq fichiers envoyés, 1 393 déjà en ligne. **Vérifié en ligne** : sur les trois hôtes, 1 397 fichiers sur 1 400 identiques à la build (les trois écarts connus) ; la sonde de la feuille, 257 « ok » sur chacun des trois hôtes, dans trois moteurs ; les poids en gzip -9 : accueil 19 222 octets pour 20 480, données du premier usage 131 731 pour 137 216, script de la feuille 16 800 pour 17 408. **Les onglets ouverts avant le déploiement** (leçon de R73), sur la production, dans trois moteurs : un onglet qui avait déjà demandé rend un tour entier, « En clair » compris (son script et son fichier de textes sont déjà dans la page) ; un onglet qui n'avait jamais demandé perd « Demander » au premier clic et devient une page qui cherche — le bouton retiré, son étiquette réécrite, les résultats sous le champ, aucun mot de panne. C'est K2, voulu : S1 a changé le script de la feuille, l'ancien répond 404 ; c'est vrai de tout déploiement qui change ce script. Retour arrière, sa décision : l'étiquette locale `prod-avant-objections` (`ea5a1e3`).
- **Trois défauts de nos sondes, trouvés en route — aucun du site.** La sonde de la feuille (`private/tmp/online-sheet.mts`) lisait encore les objections dans l'îlot de l'accueil, que S1 a vidé : elle les lit désormais dans le fichier de « En clair », et vérifie que l'îlot n'en a plus. La sonde des onglets anciens attendait par `waitForFunction`, que la règle de sécurité des pages refuse (pas de `unsafe-eval`) : elle n'attendait rien et refermait la feuille avant son ouverture ; elle attend désormais par `until` de `scripts/e2e-kit.ts`, qui portait déjà cette leçon. Elle cliquait aussi aussitôt le champ rempli, quand la ligne des mots expliqués déplace encore le bouton. Sur l'aperçu, les onglets anciens n'ont donc été mesurés qu'en partie : un moteur, un onglet qui n'avait jamais demandé, K2 constaté. Le push attend sa clé.

### 7 décembre 2026, au soir — lot A, écrit, vérifié, validé par l'éditeur
- **Étiquette** locale `prod-avant-objections-a` sur `1df9278`, le commit servi. Les mesures lues l'ont été par la session seule, dans les sections de D22.6 ; aucune autre n'a été ouverte.
- **Écrit dans l'arbre de travail, « pending »** :
  - les trois réponses, en fin de `data/2026/riposte.json` : `rip-17` `promesses`, sans bloc ; `rip-18` `solidarite`, avec études et rapports ; `rip-19` `argent-public`, avec un rapport ;
  - leurs preuves dans `eval/riposte-sources.json` : 13 extraits pour `rip-18`, 10 pour `rip-19`. Deux séries portent leur date de relecture : la note annuelle du Haut Conseil sur la fraude (`recheck_on` le 20 janvier 2027) et l'annexe au budget (le 15 octobre 2027) ;
  - leurs questions dans `eval/ask-2026.json` (`o17` à `o19`, `v18` à `v20`) ;
  - deux citations entières de plus, 36 sur 50 (D22.5). `rip-17` cite une mesure que `rip-08` cite déjà ;
  - 24 mots jugés « clairs » et un nom d'organisme, la DREES (`data/2026/vocabulary.json`) ;
  - le genre « rapport public » (`src/lib/proofs.ts`) et ses quatre phrases d'interface (D22.9 g).
- **« Exil fiscal », retouchée** (D22.12) : l'année des données au fait 1, « par an » au fait 2 (p. 14 et 15), les six auteurs nommés plutôt que le Conseil. Revérifiée par Fable 5.2 : « ok », empreinte `a2f2c5e121c8…`. Trois extraits de plus, 9 au lieu de 6.
- **Les passes, et le critère d'arrêt tenu pour les trois** (détail : `20-objections.md`) :
  - vérificateur d'un autre modèle : « ok » sur l'empreinte du texte final de chacune (Fable 5.2 ; Sonnet 5.5 pour la dernière retouche de `rip-18`, Fable étant hors quota) ;
  - camp d'en face (Sonnet 5.5) : trois tours. Un seul A, au premier : « recense » pour « consacrée » ;
  - lecteurs hostiles : trois tours, hors du dépôt ;
  - deux précisions du taux de fraude du RSA refusées par le vérificateur (« des sommes versées », « mesuré en montants »). Le texte vérifié reste.
- **Le dossier relu contre les documents avant d'être montré** : la session a retrouvé chaque page qu'il cite. Six lignes de son brouillon étaient fausses ou disaient plus que ce qui avait été lu, corrigées :
  - une page (la fourchette de la DREES est fondée p. 7, pas p. 2) ;
  - une réplique attribuée au Sénat sans lecture ;
  - un article de la Constitution donné pour lu, quand c'était le raisonnement du camp d'en face ;
  - un fait rapporté sans que la session ait ouvert le document (DREES n° 1379), désormais dit comme tel ;
  - deux tournures trop proches des mots d'une mesure.
- **Les portes, sur une copie jetable hors du dépôt où les trois réponses sont acceptées** (l'arbre du dépôt n'a pas d'« accepted » qu'il n'a pas donné) :
  - `a11y` : 290 vérifications, 29 pages dont `/r/solidarite/`, aucune en échec ;
  - `e2e` : 50, 47 et 47 vérifications ;
  - `e2e:words` : 40, 33 et 33 ;
  - `e2e:sheet` : 129, 121 et 121 ;
  - `e2e:ask` : 110, 103 et 103 ;
  - `e2e:game -- --no-lab` : 303, 286 et 286 ;
  - les tests du dépôt : 771 passent, 12 sont sautés (sans `private/` ni build « scrutin »), et 3 échouent comme attendu. Deux échecs attendent sa réponse : la ligne de décision du jour, et « Seize objections ». Le troisième, le test du retrait, refuse une copie placée hors du dossier personnel ;
  - les poids en gzip -9 : accueil 19 344 octets pour 20 480, premier usage 132 265 pour 137 216, script de la feuille 16 800 pour 17 408 ;
  - l'anti-fuite sur l'arbre du dépôt : 9 sur 9, les deux documents nouveaux lus.
- **Montré à l'éditeur** : `TEXTES-OBJECTIONS.md` (non commité avant sa réponse), les captures à 390 px (hors du dépôt : elles montrent le texte cité), puis ses dialogues de questions.
- **Ses réponses, vers 22 h 40** (D22.14 à D22.17), sur `TEXTES-OBJECTIONS.md`, les captures et trois dialogues :
  - les trois réponses et la retouche d'« exil fiscal », validées mot pour mot ;
  - les quatre phrases du rapport public ; « Dix-neuf », en lettres ; « Certaines réponses » ;
  - les 24 mots « clairs » et DREES ;
  - « Toutes » mes recommandations sur les quatorze points discutables.

  « accepted » par Baoleka, le 7 décembre, pour `rip-17` à `rip-19` ; `rip-16` redatée du même jour, comme à D21.43. Kit de chaînes 0.18.0. Restent ses accords du moment : le push, l'aperçu, la production.
- **Les portes sur l'arbre du dépôt, avant le commit, toutes vertes** :
  - les quatre builds ; `tsc` ; 785 tests sur 786 (un sauté) ; contraste ; `typecheck` ; `lint` ;
  - `publish:2026 -- --check` ; les preuves hors ligne, 32 extraits sur 32 retrouvés mot pour mot ;
  - `a11y` : 290 vérifications ;
  - dans trois moteurs : `e2e` 50, 47 et 47 ; `e2e:words` 40, 33 et 33 ; `e2e:ask` 110, 103 et 103 ; `e2e:game` 323, 286 et 286, mesures du labo comprises ; `e2e:sheet` 129, 121 et 121 ;
  - l'anti-fuite, 9 sur 9.

  Poids mesurés par la porte de la build : accueil 19 451 octets gzip pour 20 480 ; données avant toute explication 132 101 pour 137 216 ; script de la feuille 16 874 pour 17 408. **Un faux échec, de notre ordre des portes** : `scripts/contrast.ts` réécrit `design/contrast-matrix.json` à l'identique, et `e2e:sheet` refuse une build d'essai plus ancienne qu'un de ses fichiers. La build d'essai refaite, la porte passe. Lancer `contrast.ts` avant les builds d'essai.
- **Ses réponses, vers 23 h 10** (D22.18) : le push, puis l'aperçu, puis la production. Sa décision est commitée d'abord (`018e4d1`), pour que le commit servi la porte ; les deux builds en sont tirées, sur un arbre propre.
- **Le lot A en ligne, le 7 décembre au soir (D22.18)** : l'aperçu `beta.cestecritla.fr` le sert depuis 23 h 14 (22 h 14 UTC), Worker `cestecritla-preview` version `0e1e3cce` ; la production — `cestecritla.fr` et `www` — depuis 23 h 22 (22 h 22 UTC), Worker `cestecritla` version `18985c01`, commit `018e4d1` (`home.serving`).
  - **Ce qui a changé** : quatorze fichiers envoyés, 1 390 déjà en ligne. Sept sont nouveaux : les trois pages, leurs trois fichiers de mots, le fichier de « En clair ». Sept ont changé : l'accueil et ses puces, la liste des objections, « exil fiscal », À propos, Méthode, Exactitude, le plan du site. Le script de la feuille ne change pas : même fichier, même nom.
  - **Vérifié en ligne** : sur les trois hôtes, 1 403 fichiers sur 1 406 identiques à la build (les trois écarts connus). La sonde de la feuille donne 266 « ok » sur chacun des trois hôtes, dans trois moteurs. Elle tape désormais les trois objections nouvelles telles que la page les écrit : chacune montre « En clair », notre réponse, puis les mesures sur lesquelles elle s'appuie.
  - **Les poids**, mesurés par la porte de la build (zlib de Node) : accueil 19 451 octets gzip pour 20 480 ; données avant toute explication 132 101 pour 137 216 ; script de la feuille 16 874 pour 17 408. Le zlib de Python donne 16 800 pour le même fichier : c'est la mesure que rapporte le journal du socle.
  - **Les onglets ouverts avant le déploiement** (leçon de R73), sur l'aperçu puis sur la production, dans trois moteurs. Un onglet qui avait déjà demandé rend un tour entier, « En clair » compris. Un onglet qui n'avait jamais demandé garde « Demander », dont le script n'a pas changé. Il rend un tour de trois liens, sans « En clair » ni mot de panne : le fichier de « En clair » qu'il nomme répond 404, et la feuille sans ses fichiers donne des liens. Recharger la page rend tout.
- **Un défaut de notre sonde, trouvé en route — pas du site** : la sonde des onglets anciens relevait les requêtes de l'onglet « neuf » dès l'ouverture de la feuille, avant la fin du tour. Le fichier de « En clair » et `/api/gists` lui échappaient. Elle les relève désormais une fois le tour fini, compte « En clair » et cherche un mot de panne. Sur l'aperçu, cet onglet n'a donc été mesuré qu'en partie : un tour de trois liens, sans que le mot de panne y soit cherché.
- **Le push** est accordé (D22.18) et part quand sa clé est chargée ; `git log origin/main..main` dit ce qui reste.

### 8 décembre 2026, dans la nuit — lot B, écrit et vérifié, montré à l'éditeur
- **Étiquette** locale `prod-avant-objections-b` sur `018e4d1`, le commit servi. Les mesures lues l'ont été par la session seule, dans les sections de D22.6. Une section voisine, p3c3-s02 (les violences sexistes et sexuelles), n'a pas été ouverte : elle n'est pas dans la liste.
- **Écrit dans l'arbre de travail, « pending »** :
  - les quatre réponses, en fin de `data/2026/riposte.json` :
    - `rip-20` `justice`, avec une statistique publique et des rapports ;
    - `rip-21` `controles`, avec une étude, un rapport et une décision de justice ;
    - `rip-22` `cannabis`, avec des études et des rapports ;
    - `rip-23` `quartiers`, avec un rapport ;
  - leurs preuves dans `eval/riposte-sources.json` : 25, 29, 20 et 19 extraits, 93 en tout. Deux séries portent leur date de relecture : la mesure mensuelle de l'incarcération (`recheck_on` le 31 décembre 2026) et EnCLASS (le 1er juin 2027) ;
  - leurs questions dans `eval/ask-2026.json` (`o20` à `o23`, `v21` à `v24` ; 186 questions) ;
  - cinq citations entières de plus, 41 sur 50 (D22.5) ;
  - 106 racines jugées (`data/2026/vocabulary.json`) : 96 « claires », 5 « à surveiller » sans explication, 5 noms de lieux ;
  - le genre « statistique publique » (`src/lib/proofs.ts`, en tête des genres), ses deux mots, et deux lignes de bas de page, dont la première pour une page qui cite des juges : kit 0.19.0, proposé ;
  - les listes littérales : `scripts/game-page.test.ts` (« Cannabis » et « Contrôles d'identité » s'appuient sur des sections dont le jeu ne tire aucun mot ; `DOOR_THEMES` ne bouge pas).
- **Deux défauts de nos outils, trouvés en route — aucun du site** :
  - L'OCDE sert d'abord une page d'attente contre les robots (« Just a moment… »). L'outil des preuves l'enregistrait comme le document : chaque extrait y était « introuvable ». Il attend désormais qu'elle passe, une minute au plus, et refuse de garder une page d'attente (`isBotCheck`, testé). La copie de la page a finalement été faite à la main (`--file`).
  - Entre minuit et une heure à Paris, deux tests des preuves lisaient la date en UTC, donc la veille : un extrait consulté le 8 décembre y était daté du lendemain. Ils lisent le jour de Paris (`parisDay`), comme les décisions.
- **Un défaut du site, trouvé en regardant une capture** : la puce « Contrôles d'identité » s'affichait avec une apostrophe droite, la seule du site. Le thème d'une puce passe désormais par `prose`, comme l'objection (`src/components/Chips.astro`, `Game2.astro`). Aucune autre puce ne change : aucune n'a d'apostrophe.
- **Les passes** (détail : `20-objections.md`) :
  - vérificateur d'un autre modèle, Sonnet 5.5, Fable 5.2 étant hors quota jusqu'au 8 décembre, 19 h : « ok » sur l'empreinte du texte final de chacune (`justice` et `quartiers` en version 6, `cannabis` en version 5, `controles` en version 7) ;
  - camp d'en face, Sonnet 5.5 : trois tours. Un A au tour 3 de `controles`, corrigé et revérifié ; un A au tour 2 de `quartiers`, reclassé en C par la session ;
  - lecteurs hostiles : trois tours, hors du dépôt, Sonnet 5.5 et Haiku 5.5 ;
  - le critère d'arrêt : tenu pour `justice` et `cannabis`. Pour `controles` et `quartiers`, il dépend de la lecture de la règle que l'éditeur retiendra.
- **Écarts et omissions, dits tels quels** :
  - D22.9 (a) : chaque passe du vérificateur a rechargé la page officielle de son chapitre, soit 21 chargements de quatre pages. Proposé pour les lots C et D : une copie brute par chapitre, chargée une fois ;
  - au tour 2, le B1 de `justice` (le taux de réponse pénale) n'a pas été traité ; il est sur la page depuis la version 6 ;
  - « près de 47 millions » a été retiré de `controles` après le tour 1, sans que la raison soit notée ;
  - les lecteurs du dernier tour ont lu le texte d'avant les versions 6 et 7.
- **Les portes, sur une copie jetable hors du dépôt où les quatre réponses sont acceptées** (l'arbre du dépôt n'a pas d'« accepted » qu'il n'a pas donné). Première passe :
  - `contrast`, les trois builds, `typecheck` et `lint` : sans erreur ;
  - `a11y` : 300 vérifications, 30 pages dont `/r/controles/`, la page au bloc le plus long, aucune en échec ;
  - `e2e` : 50, 47 et 47 vérifications ;
  - `e2e:words` : 40, 33 et 33 ;
  - `e2e:ask` : 110, 103 et 103 ;
  - `e2e:game -- --no-lab`, comme la CI : 303, 286 et 286 ;
  - `e2e:sheet` ne part pas : les tests réécrivent `design/contrast-matrix.json`, et la feuille refuse une build d'essai plus ancienne qu'un de ses fichiers ;
  - les tests du dépôt : 772 passent, 12 sont sautés (sans `private/`), 3 échouent. La ligne de décision du jour attend sa réponse. La première proposition pour `accuracy.studies` avait 17 mots : la porte des quinze mots la refuse. Le troisième est le cas décrit à la seconde passe.
- **Seconde passe**, après la correction de l'apostrophe et avec la proposition de quinze mots :
  - la build ne diffère de la précédente que par deux pages, et à ces deux endroits : la puce de l'accueil, la phrase de l'Exactitude ;
  - `contrast`, les trois builds et `lint` : sans erreur ;
  - les tests du dépôt : 773 passent, 12 sont sautés, 2 échouent comme attendu. L'un est la ligne de décision du jour. L'autre est le cas `robots.txt` du test du retrait : il écrit le chemin du dossier où tournent les tests, et la garde (`distLeftovers`, `scripts/build-mode.ts`) y cherche le dossier personnel et celui de la build. La copie est hors du dossier personnel : rien ne correspond, et le cas échoue là. Il passe dans le dépôt ;
  - `e2e:sheet`, sur une build d'essai refaite après les tests : 129, 121 et 121 ;
  - les poids en gzip -9 : accueil 19 614 octets pour 20 480, premier usage 132 991 pour 137 216, script de la feuille 16 874 pour 17 408.
- **Sur l'arbre du dépôt**, avant de rien montrer :
  - `publish:2026 -- --check` : les fichiers publiés sont exactement ce que donnent le livre et la politique ;
  - les preuves hors ligne : 125 extraits sur 125 retrouvés, dont les 93 du lot B ;
  - l'anti-fuite : 9 sur 9, `TEXTES-OBJECTIONS.md` et le dossier du lot compris ;
  - les tests du dépôt : 782 passent, 1 est sauté, 4 échouent comme attendu tant que le lot est « pending » ou que les builds d'essai ne sont pas refaites. Deux attendent l'« accepted » de l'éditeur (la liste littérale du jeu, la porte du lancement) ; deux, des builds d'essai refaites.
- **Montré à l'éditeur** : `TEXTES-OBJECTIONS.md` (non commité avant sa réponse ; le lot A y passe sous le lot B, ses textes inchangés), les captures à 390 px, puis ses dialogues de questions.

### 8 décembre 2026, dans la nuit — ses réponses sur le lot B (D22.19 à D22.22)
- **Montrés** : `TEXTES-OBJECTIONS.md` et cinq captures à 390 px, puis deux dialogues de questions. Les captures sont celles de l'accueil et des quatre pages. Celle de `/r/controles/`, haute de 8 112 px, lui est parvenue réduite à 8 000.
- **Ses réponses, toutes sur l'option recommandée** :
  - les quatre réponses, validées mot pour mot ; la règle d'arrêt lue comme la session le recommandait, pour `controles` et pour `quartiers` (D22.19) ;
  - le quatrième genre, la statistique publique, avec ses mots ; les deux lignes de bas de page ; « Vingt-trois » ; la phrase proposée pour l'Exactitude (D22.20) ;
  - les 106 mots, tels que jugés (D22.21) ;
  - les 22 points discutables, comme recommandé. Pour les lots C et D : une copie brute de chaque page officielle de chapitre, chargée une fois (D22.22).
- **Écrit sur sa parole** :
  - « accepted », par Baoleka, le 08/12/2026, pour `rip-20` à `rip-23` ;
  - le kit de chaînes 0.19.0 ;
  - `/r/controles/` dans la porte d'accessibilité ;
  - les mentions « proposée » et « à valider » retirées de `design/strings.json`, `design/voice.md`, `20-objections.md` et `TEXTES-OBJECTIONS.md`.
- **Les portes sur l'arbre du dépôt, indexé, avant le commit, toutes vertes** :
  - les quatre builds. Celle du silence électoral datait du lot A : refaite après les autres portes, et les trois fichiers de tests qui la lisent rejoués (54 tests sur 55, un sauté) ;
  - `tsc` ; 786 tests sur 787 (un sauté) ; contraste ; `typecheck` ; `lint` ;
  - `publish:2026 -- --check` ; les preuves hors ligne, 125 extraits sur 125 retrouvés (122 mot pour mot, 3 au niveau squelette) ;
  - `a11y` : 300 vérifications ;
  - dans trois moteurs : `e2e` 50, 47 et 47 ; `e2e:words` 40, 33 et 33 ; `e2e:ask` 110, 103 et 103 ; `e2e:game` 303, 286 et 286, sans les mesures du labo, comme la CI (la sortie du bloc du jeu ne change pas) ; `e2e:sheet` 129, 121 et 121, sur une build d'essai refaite après les tests ;
  - l'anti-fuite, 9 sur 9.

  Poids : accueil 19 614 octets gzip pour 20 480 ; données du premier usage 132 991 pour 137 216 ; script de la feuille 16 874 pour 17 408.
- **Ensuite** : un seul commit `feat(riposte)`. Le push, l'aperçu et la production restent ses accords du moment.

### 8 décembre 2026, au petit matin — le lot B en ligne (D22.23)
- **Ses réponses, vers 4 h** (D22.23) : le push, puis l'aperçu, puis la production. Sa décision est commitée d'abord (`30de4c6`), pour que le commit servi la porte ; les deux builds en sont tirées, sur un arbre propre.
- **L'aperçu** `beta.cestecritla.fr` sert le lot B depuis 4 h 02 (3 h 02 UTC), Worker `cestecritla-preview` version `3dc51674`. **La production** — `cestecritla.fr` et `www` — depuis 4 h 17 (3 h 17 UTC), Worker `cestecritla` version `22b8b420`, commit `30de4c6` (`home.serving`).
  - **Ce qui a changé** : seize fichiers envoyés, 1 396 déjà en ligne. Neuf sont nouveaux : les quatre pages, leurs quatre fichiers de mots, le fichier de « En clair ». Sept ont changé : l'accueil et ses puces, la liste des objections, « Argent public » (son objection suivante), À propos, Méthode, Exactitude, le plan du site. Le script de la feuille ne change pas : même fichier, même nom.
  - **Vérifié en ligne** :
    - sur les trois hôtes, 1 411 fichiers sur 1 414 identiques à la build (les trois écarts connus) ;
    - la sonde de la feuille donne 278 « ok » sur l'aperçu, 278 sur `cestecritla.fr` et 278 sur `www`, dans trois moteurs. Elle tape désormais les sept objections nouvelles telles que la page les écrit : chacune montre « En clair », notre réponse, puis les mesures sur lesquelles elle s'appuie ;
    - les poids, mesurés sur la build : accueil 19 614 octets gzip pour 20 480 ; données du premier usage 132 991 pour 137 216 ; script de la feuille 16 874 pour 17 408.
  - **Les onglets ouverts avant le déploiement** (leçon de R73), sur l'aperçu puis sur la production, dans trois moteurs : tous bons. Un onglet qui avait déjà demandé rend un tour entier, « En clair » compris. Un onglet qui n'avait jamais demandé rend un tour de trois liens, sans « En clair » ni mot de panne : le fichier de « En clair » qu'il nomme n'est plus servi. Recharger la page rend tout.
- **Le push** est accordé (D22.23) et part quand sa clé est chargée ; `git log origin/main..main` dit ce qui reste.
- **Prochain : le lot C** (immigration : `rip-24` à `rip-26`, la 26 sous réserve). Ses textes, le push, l'aperçu et la production seront ses accords du moment. Avant d'écrire : une copie brute de chaque page officielle de chapitre, chargée une fois (D22.22).

### 8 décembre 2026, au matin — le push (D22.23)
- **Sa clé** : sa première ligne `! ssh-add ~/.ssh/id_ed25519`, tapée depuis un autre appareil, est arrivée comme un message. Lancée par la session sans terminal, la commande ne peut pas demander la phrase secrète : rien n'a été ajouté, et on le lui a dit. Il l'a chargée sur sa machine.
- **Avant le push** : l'anti-fuite, 9 sur 9 ; les seize commits signés, au nom de Baoleka.
- **`git push origin main`** à 8 h 39 (7 h 39 UTC) : `3e6336f..eca8ff5`, les seize commits du chantier, du plan (`ae365b5`) au lot B en ligne (`eca8ff5`). `main` seule.
- **La CI** (run `48012474281`) : `gates` verte en cinq minutes, `accessibility` verte en quatorze.

### 8 décembre 2026, au matin — lot C, écrit et vérifié, montré à l'éditeur
- **Étiquette** locale `prod-avant-objections-c` sur `30de4c6`, le commit servi. Les mesures lues l'ont été par la session seule, dans les sections de D22.6 : p6c3-s02, p4c4-s04, p2c2-s03, p3c4-s02 et p3c4-s03. Aucune autre.
- **Les pages officielles des chapitres** p6c3, p4c4 et p2c2 : une copie brute chacune, chargée une fois par la session et lue par toutes les passes (D22.22). Elles sont hors du dépôt, et effacées à la fin du lot.
- **Écrit dans l'arbre de travail, « pending »** :
  - les deux réponses, en fin de `data/2026/riposte.json` :
    - `rip-24` `aide-medicale`, avec des rapports publics (le rapport annuel de performances de la mission Santé, la Cour des comptes, la mission Évin-Stefanini) ;
    - `rip-25` `regularisation`, avec des études (une note et deux documents de travail du CEPII) ;
  - leurs preuves dans `eval/riposte-sources.json` : 38 et 41 extraits, 79 en tout. Deux séries portent leur date de relecture : le rapport annuel de performances et l'analyse de l'exécution budgétaire de la mission Santé (`recheck_on` le 20 avril 2027) ;
  - leurs questions dans `eval/ask-2026.json` (`o24`, `o25`, `v25`, `v26` ; 190 questions) ;
  - deux citations entières de plus, 43 sur 50 (D22.5) ;
  - 93 racines jugées (`data/2026/vocabulary.json`) : 88 « claires », 1 « à surveiller » sans explication, 4 noms d'auteurs.
- **`rip-26` (`integration`) sort du lot** (D22.9 e) : aucune mesure publique ne compare deux époques, et son libellé ne passe pas le test du sujet. L'éditeur l'a su avec le document.
- **Les passes** (détail : `20-objections.md`) :
  - vérificateur d'un autre modèle, Sonnet 5.5 (Fable 5.2 hors quota jusqu'au 8 décembre, 19 h) : trois tours, puis la version 4 de chacune, « ok » sur l'empreinte du texte final (`f932439c02d1…`, `f06527fb10c0…`) ;
  - camp d'en face, Sonnet 5.5 : trois tours. Aucun A pour `aide-medicale` ; un A au tour 2 de `regularisation`, corrigé, aucun au tour 3 ;
  - lecteurs hostiles : trois tours, hors du dépôt, Sonnet 5.5 et Haiku 5.5 ;
  - le critère d'arrêt : tenu pour `aide-medicale`. Pour `regularisation`, il dépend de la lecture de la règle que l'éditeur retiendra : les deux tours sans A ne se suivent pas.
- **Écarts et omissions, dits tels quels** :
  - au tour 2, le camp d'en face d'`aide-medicale` a écrit cinq fichiers dans le dossier de travail de la session, contre sa consigne. Rien n'est entré dans le dépôt ni dans `private/` ; ils sont effacés à la fin du lot ;
  - la consigne de la version 4 donnait « p. 4 » pour l'enquête citée par la mission, une coquille de la session : les données disent p. 15, et le vérificateur l'a relevé ;
  - le plan voulait, à chaque lot, une question « avec charge » dans le jeu d'essai de « Demander ». Aucun lot ne l'y a écrite. Au lot B, huit formes chargées avaient été essayées hors du dépôt, sans que ce soit écrit nulle part. Dit à l'éditeur, avec les huit du lot C : six n'ont que des liens, deux reçoivent nos phrases (il en était ainsi avant le lot) ;
  - le document de validation disait d'abord qu'aucune forme chargée n'avait été essayée au lot B : corrigé avant de le lui montrer.
- **Les portes, sur une copie jetable hors du dépôt où les deux réponses sont acceptées** :
  - `contrast`, les trois builds, `typecheck` et `lint` : sans erreur ;
  - `a11y` : 310 vérifications, 31 pages dont `/r/aide-medicale/`, la page au bloc le plus long, aucune en échec ;
  - `e2e` : 50, 47 et 47 vérifications ; `e2e:words` : 40, 33 et 33 ; `e2e:ask` : 110, 103 et 103 ; `e2e:game -- --no-lab` : 303, 286 et 286 ;
  - `e2e:sheet`, sur une build d'essai refaite après les tests (ils réécrivent `design/contrast-matrix.json`, comme au lot B) : 129, 121 et 121 ;
  - les tests du dépôt : 773 passent, 12 sont sautés (sans `private/`), 2 échouent comme attendu : la ligne de décision du jour, et le cas `robots.txt` du test du retrait, qui passe dans le dépôt ;
  - les poids en gzip -9 : accueil 19 708 octets pour 20 480, premier usage 133 192 pour 137 216, script de la feuille 16 874 pour 17 408.
- **« Demander »**, essayé hors navigateur sur les règles telles qu'elles sont : chacune des deux objections, telle qu'écrite ou sans guillemets, est reconnue comme elle-même et montrée comme notre réponse, sur ses mesures ; les vingt-trois réponses en ligne le restent ; aucune des 190 questions du jeu d'essai n'est reconnue autrement.
- **Sur l'arbre du dépôt**, avant de rien montrer : `publish:2026 -- --check` (les fichiers publiés sont exactement ce que donnent le livre et la politique) ; l'anti-fuite, 9 sur 9, `TEXTES-OBJECTIONS.md` et le dossier du lot compris.
- **Montré à l'éditeur** : `TEXTES-OBJECTIONS.md`, partie C (non commité avant sa réponse), trois captures à 390 px — les deux pages, que le chat a réduites à 8 000 px de haut, et les puces de l'accueil —, puis deux dialogues de questions.

### 8 décembre 2026, à midi — ses réponses sur le lot C (D22.24 à D22.26)
- **Ses réponses, toutes sur l'option recommandée** :
  - les deux réponses, validées mot pour mot ; la règle d'arrêt lue comme la session le recommandait pour `regularisation` ; son bloc gardé tel quel, avec ses seules études de rang 3 et ses résultats partagés (D22.24) ;
  - les 93 mots, tels que jugés, et « Vingt-cinq » (D22.25) ;
  - les vingt-cinq puces, telles quelles ; les deux questions chargées qui reçoivent nos phrases, telles quelles pendant le chantier et au registre des risques (R75) ; les quatorze formes chargées qui n'ont que des liens, en porte ; les autres points du §4, comme recommandé (D22.26).
- **Écrit sur sa parole** :
  - « accepted », par Baoleka, le 08/12/2026, pour `rip-24` et `rip-25` ;
  - le kit de chaînes 0.20.0 (`about.ai_reviewed` : « Vingt-cinq ») ;
  - `/r/aide-medicale/` dans la porte d'accessibilité ; `aide-medicale` et `regularisation` dans la liste littérale de `scripts/game-page.test.ts` (elles s'appuient sur des sections dont le jeu ne tire aucun mot ; `DOOR_THEMES` ne bouge pas) ;
  - la porte des quatorze formes chargées (`scripts/chat-local.test.ts`), sans toucher aux règles. Elle échoue bien quand on y glisse l'une des deux questions qui reçoivent nos phrases (essayé, puis retiré) ;
  - R75 au registre des risques ;
  - les mentions « à valider » retirées de `20-objections.md` et `TEXTES-OBJECTIONS.md`.
- **Les portes sur l'arbre du dépôt, indexé, avant le commit** : toutes vertes :
  - les quatre builds ;
  - `tsc` ; contraste ; `typecheck` ; `lint` ;
  - les tests du dépôt : 787 sur 788, un sauté. Le premier passage en avait 2 en échec : le script des portes les avait lancés avant de refaire la build d'essai de la feuille, qu'ils lisent, et ils y cherchaient les deux réponses. Rejoués sur la build refaite : sans échec ;
  - `publish:2026 -- --check` ; les preuves hors ligne, 204 extraits sur 204 retrouvés (200 mot pour mot, 4 au niveau squelette), dont les 79 du lot C ;
  - `a11y` : 310 vérifications sur 31 pages ;
  - dans trois moteurs : `e2e` 50, 47 et 47 ; `e2e:words` 40, 33 et 33 ; `e2e:ask` 110, 103 et 103 ; `e2e:game` 303, 286 et 286, sans les mesures du labo, comme la CI ; `e2e:sheet` 129, 121 et 121, sur une build d'essai refaite après les tests ;
  - l'anti-fuite, 9 sur 9.

  Poids : accueil 19 708 octets gzip pour 20 480 ; données du premier usage 133 192 pour 137 216 ; script de la feuille 16 874 pour 17 408, inchangé.
- **Ensuite** : un seul commit `feat(riposte)`. Le push, l'aperçu et la production restent ses accords du moment.

### 8 décembre 2026, à midi — le push et le lot C en ligne (D22.27)
- **Ses réponses, vers midi et quart** (D22.27) : le push, puis l'aperçu, puis la production. Sa décision est commitée d'abord (`23366a3`), pour que le commit servi la porte ; les deux builds en sont tirées, sur un arbre propre.
- **Le push** : l'anti-fuite, 9 sur 9, puis `git push origin main` à 12 h 15 (11 h 15 UTC) : `f7b969c..23366a3`, les deux commits du lot (`54bf9ab`, `23366a3`), signés au nom de Baoleka. `main` seule. La CI (run `48048008497`) : `gates` verte en six minutes, `accessibility` verte en quinze.
- **L'aperçu** `beta.cestecritla.fr` sert le lot C depuis 12 h 17 (11 h 17 UTC), Worker `cestecritla-preview` version `ef2f825a`. **La production** — `cestecritla.fr` et `www` — depuis 12 h 28 (11 h 28 UTC), Worker `cestecritla` version `84b3ba9c`, commit `23366a3` (`home.serving`).
  - **Ce qui a changé** : douze fichiers envoyés, 1 404 déjà en ligne. Cinq sont nouveaux : les deux pages, leurs deux fichiers de mots, le fichier de « En clair ». Sept ont changé : l'accueil et ses puces, la liste des objections, « Quartiers populaires » (son objection suivante mène désormais à l'aide médicale d'État), À propos, Méthode, Exactitude, le plan du site. Le script de la feuille ne change pas : même fichier, même nom.
  - **Vérifié en ligne** :
    - sur les trois hôtes, 1 415 fichiers sur 1 418 identiques à la build (les trois écarts connus) ;
    - la sonde de la feuille, dans trois moteurs, donne 284 « ok » sur l'aperçu, 284 sur `cestecritla.fr` et 284 sur `www`. Elle tape désormais les neuf objections nouvelles des lots A à C telles que la page les écrit : chacune montre « En clair », notre réponse, puis les mesures sur lesquelles elle s'appuie ;
    - les poids, mesurés sur la build : accueil 19 708 octets gzip pour 20 480 ; données du premier usage 133 192 pour 137 216 ; script de la feuille 16 874 pour 17 408.
  - **Les onglets ouverts avant le déploiement** (leçon de R73), sur l'aperçu puis sur la production, dans trois moteurs : tous bons.
    - Un onglet qui avait déjà demandé rend un tour entier, « En clair » compris.
    - Un onglet qui n'avait jamais demandé rend un tour de trois liens, sans « En clair » ni mot de panne : le fichier de « En clair » qu'il nomme n'est plus servi. Recharger la page rend tout.
- **Rangé** :
  - la copie de travail jetable, retirée après une vérification : elle ne tenait rien que le commit n'ait déjà, sinon des versions intermédiaires du kit de chaînes et d'un commentaire ;
  - les copies brutes des trois pages de chapitre, effacées ;
  - les cinq fichiers que le camp d'en face avait écrits, effacés aussi.
- **Prochain : le lot D** (médias et démocratie : les médias, la radicalité sous réserve, l'antisémitisme sur pièces, D22.10). Ses textes, le push, l'aperçu et la production seront ses accords du moment. Avant d'écrire : une copie brute de chaque page officielle de chapitre, chargée une fois (D22.22). Le vérificateur d'un autre modèle peut redevenir Fable 5.2, dont le quota revient le 8 décembre à 19 h.

### 8 décembre 2026, au soir — lot D, écrit et vérifié, montré à l'éditeur
- **Étiquette** locale `prod-avant-objections-d` sur `23366a3`, le commit servi. Les mesures lues l'ont été par la session seule, dans les sections de D22.6 : p5c1-s06, p5c1-s01, p5c2-s01 et p3c4-s01. Aucune autre. `scripts/probe-2026.ts` a cherché dix motifs dans le livre entier, sans rien imprimer d'autre que des identifiants et des nombres.
- **Les pages officielles des chapitres** p5c1, p5c2 et p3c4 : une copie brute chacune, chargée une fois par la session et lue par toutes les passes (D22.22). Elles sont hors du dépôt, et effacées à la fin du lot.
- **Écrit dans l'arbre de travail, « pending »** :
  - les trois réponses, en fin de `data/2026/riposte.json` :
    - `rip-27` `medias`, avec des rapports publics et des décisions de justice : la décision n° 84-181 DC du Conseil constitutionnel (1984), l'avis du Conseil d'État du 29 janvier 2026 et sa décision n° 512798 du 27 juillet 2026 ;
    - `rip-28` `radicalite`, avec une décision de justice : la décision n° 512694 du Conseil d'État (27 février 2026). Le plan la gardait « sous réserve » (D22.9 e) ; elle tient sa condition : trois mesures de deux sections, sans doubler `institutions` ni nommer personne, et un libellé dont le sujet est le programme ;
    - `rip-29` `antisemitisme`, le programme seul, sans bloc (D22.10) ;
  - leurs preuves dans `eval/riposte-sources.json` : 29 et 8 extraits, 37 en tout ;
  - leurs questions dans `eval/ask-2026.json` (`o27` à `o29`, `v27` à `v29` ; 196 questions) ;
  - six citations entières de plus, 49 sur 50 (D22.5) ;
  - 48 racines jugées (`data/2026/vocabulary.json`) : 47 « claires », 1 « à surveiller » sans explication, aucun nom ;
  - deux lignes du bas nouvelles : l'une pour une page qui ne cite que des juges, l'autre pour une page qui cite des rapports publics et des juges.
- **Les passes** (détail : `20-objections.md`) :
  - vérificateur d'un autre modèle, Sonnet 5.5 (Fable 5.2 hors quota) : « ok » sur l'empreinte du texte final de chacune. Pour `radicalite`, à la troisième passe ; pour `antisemitisme`, à la quatrième. Pour `medias`, à la cinquième, puis à la sixième, après qu'un extrait a été raccourci (plus bas) ;
  - camp d'en face, Sonnet 5.5 : trois tours. `radicalite` n'a eu aucun A. `antisemitisme` en a eu un au tour 1, corrigé, puis aucun aux tours 2 et 3. `medias` en a eu un à chacun des trois tours, chaque fois corrigé ;
  - lecteurs hostiles : trois tours, hors du dépôt, Sonnet 5.5 et Haiku 5.5 ;
  - le critère d'arrêt est tenu pour `radicalite` et `antisemitisme`. Pour `medias`, il n'y a jamais eu deux tours de suite sans A : la question lui est posée avant tout le reste.
- **Écarts et omissions, dits tels quels** :
  - au tour 1, deux sous-agents ont écrit des fichiers dans le dossier de travail de la session, contre leur consigne : le camp d'en face de `medias` et un sous-agent de `radicalite`. Rien n'est entré dans le dépôt ni dans `private/`. Depuis le tour 2, le camp d'en face a un dossier de travail à lui. Ces fichiers sont effacés à la fin du lot ;
  - l'anti-fuite ne tourne pas dans la copie jetable, qui n'a pas `private/` : la session l'a lancée elle-même sur les textes, le dossier et les données du lot. Elle a trouvé quatre passages de neuf mots ou plus du livre, tous réécrits. L'un était le nom complet de l'Arcom, dans un extrait de l'avis du Conseil d'État, que le livre écrit aussi. L'extrait raccourci a changé l'empreinte de `medias`, sans changer un mot de la page, et le vérificateur est repassé ;
  - comme aux lots précédents, aucune question « avec charge » n'entre dans le jeu d'essai de « Demander » : les formes chargées du lot sont essayées hors du dépôt (`TEXTES-OBJECTIONS.md`, partie D, §4, points 16 et 17).
- **Les portes, sur une copie jetable hors du dépôt où les trois réponses sont acceptées** :
  - `contrast`, les trois builds, `typecheck` et `lint` : sans erreur ;
  - `a11y` : 320 vérifications, 32 pages dont `/r/medias/`, la page au bloc le plus long, aucune en échec ;
  - `e2e` : 50, 47 et 47 vérifications ; `e2e:words` : 40, 33 et 33 ; `e2e:ask` : 110, 103 et 103 ; `e2e:game -- --no-lab` : 303, 286 et 286 ;
  - `e2e:sheet`, sur une build d'essai refaite après les tests (ils réécrivent `design/contrast-matrix.json`, comme aux lots B et C) : 129, 121 et 121 ;
  - les tests du dépôt : 774 passent, 12 sont sautés (sans `private/`), 2 échouent comme attendu : la ligne de décision du jour, et le cas `robots.txt` du test du retrait, qui passe dans le dépôt ;
  - toutes rejouées sur la version 10 de `medias`, sauf le jeu, joué sur la version 9 : la retouche ne change qu'une phrase du bloc de `medias`, que le jeu ne lit pas ;
  - les poids en gzip -9 : accueil 19 809 octets pour 20 480, premier usage 133 875 pour 137 216, script de la feuille 16 874 pour 17 408.
- **« Demander »**, essayé hors navigateur sur les règles telles qu'elles sont : chacune des vingt-huit réponses, telle qu'écrite, est reconnue comme elle-même et montrée comme notre réponse, sur ses mesures. Les 190 questions d'avant du jeu d'essai sont reconnues comme avant ; les six nouvelles le sont comme elles-mêmes.
- **Montré à l'éditeur** : `TEXTES-OBJECTIONS.md`, partie D (non commité avant sa réponse), quatre captures à 390 px — les trois pages et les puces de l'accueil —, puis deux dialogues de questions.

### 8 décembre 2026, au soir — ses réponses sur le lot D (D22.28 à D22.30)
- **Ses réponses, toutes sur l'option recommandée** :
  - pour `medias`, « 4e tour, puis je valide » : le camp d'en face relit le texte final ; s'il ne trouve aucun A, la réponse entre telle qu'il la valide ; s'il en trouve un, elle sort du lot ;
  - `radicalite` et `antisemitisme`, validées mot pour mot (D22.28) ;
  - les 48 mots tels que jugés, les deux lignes du bas et « Vingt-huit » (D22.29) ;
  - les vingt-huit puces, telles quelles ; les cinq questions chargées qui reçoivent nos phrases et l'écart des dates, tels quels pendant le chantier et au registre (R75) ; un rappel le 1er mars 2027 pour relire l'état du droit sous deux faits ; les autres points du §4, comme recommandé, dont les dix formes chargées en porte (D22.30).
- **Le quatrième tour sur `medias`** (Sonnet 5.5, sur le texte final) : aucun A. La réponse entre donc dans le lot, validée (D22.28). Il relève trois B, que la session classe C. Ils lui sont soumis avec l'accord du push (`TEXTES-OBJECTIONS.md`, partie D, §4, point 19) :
  - les sondages : il cite un arrêt de 2001 qu'il n'a lu qu'en résumé, et qu'il classe lui-même C tant qu'il n'est pas vérifié ;
  - la réserve d'interprétation de 1984 : « pour les rachats à venir » la rend ;
  - l'élection par le Parlement : c'est le point 9, déjà tranché.
- **La sixième passe du vérificateur sur `medias`**, sur l'extrait raccourci : « ok », sur l'empreinte `debde95c4dd9…`.
- **Écrit sur sa parole** :
  - « accepted », par Baoleka, le 08/12/2026, pour `rip-27`, `rip-28` et `rip-29` ; `verified` à l'empreinte de chaque texte final ;
  - le kit de chaînes 0.21.0 (`about.ai_reviewed` : « Vingt-huit » ; `concept.authorship.courts` et `concept.authorship.reports_courts`) ;
  - `/r/medias/` dans la porte d'accessibilité ; `radicalite` dans la liste littérale de `scripts/game-page.test.ts` (elle s'appuie sur une section dont le jeu ne tire aucun mot ; `DOOR_THEMES` ne bouge pas) ;
  - la porte des dix formes chargées du lot (`scripts/chat-local.test.ts`), sans toucher aux règles. Elle échoue bien quand on y glisse l'une des cinq questions qui reçoivent nos phrases (essayé, puis retiré) ;
  - R75 étendu au registre des risques ;
  - le rappel : `recheck_on` au 1er mars 2027 sur l'extrait qui porte chacun des deux faits, la note `recheck` de `eval/riposte-sources.json`, et `scripts/riposte-recall.ts`, dont le ticket nomme désormais la série et l'état du droit (son test, `.github/workflows/watch.yml`, `scripts/README.md`) ;
  - les mentions « à valider » retirées de `20-objections.md` et `TEXTES-OBJECTIONS.md`.
- **Les portes sur l'arbre du dépôt, indexé, avant le commit** : toutes vertes :
  - les quatre builds ;
  - `tsc` ; contraste ; `typecheck` ; `lint` ;
  - les tests du dépôt : 787 sur 788, un sauté. La build d'essai de la feuille est faite avant eux, puis refaite après : ils la lisent, et ils réécrivent un fichier qu'elle doit précéder ;
  - `publish:2026 -- --check` ; les preuves hors ligne, 241 extraits sur 241 retrouvés (237 mot pour mot, 4 au niveau squelette), dont les 37 du lot D ;
  - `a11y` : 320 vérifications sur 32 pages ;
  - dans trois moteurs : `e2e` 50, 47 et 47 ; `e2e:words` 40, 33 et 33 ; `e2e:ask` 110, 103 et 103 ; `e2e:game` 303, 286 et 286, sans les mesures du labo, comme la CI ; `e2e:sheet` 129, 121 et 121 ;
  - l'anti-fuite, 9 sur 9.

  Poids : accueil 19 809 octets gzip pour 20 480 ; données du premier usage 133 875 pour 137 216 ; script de la feuille 16 874 pour 17 408, inchangé.
- **Ensuite** : un seul commit `feat(riposte)`. Le push, l'aperçu et la production restent ses accords du moment.

### 8 décembre 2026, au soir — le push et le lot D en ligne (D22.31)
- **Ses réponses, vers 18 h 37** (D22.31) : les trois B du quatrième tour sur `medias`, tels quels, classés C ; le push, puis l'aperçu, puis la production. Sa décision est commitée d'abord (`8e2028f`), pour que le commit servi la porte ; les deux builds en sont tirées, sur un arbre propre.
- **Le push** : l'anti-fuite, 9 sur 9, puis `git push origin main` à 18 h 39 (17 h 39 UTC) : `2dd7b1a..8e2028f`, les deux commits du lot (`fe5d395`, `8e2028f`), signés au nom de Baoleka. `main` seule. La CI (run `48120889397`) : `gates` verte en quatre minutes, `accessibility` verte en seize.
- **L'aperçu** `beta.cestecritla.fr` sert le lot D depuis 18 h 41 (17 h 41 UTC), Worker `cestecritla-preview` version `1aafdb3c`. **La production** — `cestecritla.fr` et `www` — depuis 18 h 54 (17 h 54 UTC), Worker `cestecritla` version `cf136160`, commit `8e2028f` (`home.serving`).
  - **Ce qui a changé** : quatorze fichiers envoyés, 1 408 déjà en ligne. Sept sont nouveaux : les trois pages, leurs trois fichiers de mots, le fichier de « En clair ». Sept ont changé : l'accueil et ses puces, la liste des objections, « Régularisation » (son objection suivante mène désormais aux médias), À propos, Méthode, Exactitude, le plan du site. Le script de la feuille ne change pas : même fichier, même nom.
  - **Vérifié en ligne** :
    - sur les trois hôtes, 1 421 fichiers sur 1 424 identiques à la build (les trois écarts connus) ;
    - la sonde de la feuille, dans trois moteurs, donne 293 « ok » sur l'aperçu, 293 sur `cestecritla.fr` et 293 sur `www`. Elle tape désormais les douze objections nouvelles des lots A à D telles que la page les écrit : chacune montre « En clair », notre réponse, puis les mesures sur lesquelles elle s'appuie ;
    - les poids, mesurés sur la build : accueil 19 809 octets gzip pour 20 480 ; données du premier usage 133 875 pour 137 216 ; script de la feuille 16 874 pour 17 408.
  - **Les onglets ouverts avant le déploiement** (leçon de R73), sur l'aperçu puis sur la production, dans trois moteurs : tous bons.
    - Un onglet qui avait déjà demandé rend un tour entier, « En clair » compris.
    - Un onglet qui n'avait jamais demandé rend un tour de trois liens, sans « En clair » ni mot de panne : le fichier de « En clair » qu'il nomme n'est plus servi. Recharger la page rend tout.
- **Rangé** :
  - la copie de travail jetable, retirée après une vérification : elle ne tenait rien que les commits n'aient déjà, sinon des versions intermédiaires ;
  - les copies brutes des trois pages de chapitre, effacées ;
  - les fichiers que deux sous-agents avaient écrits au tour 1, contre leur consigne, effacés aussi.
- **Le chantier est fait.** Douze réponses de plus sont en ligne, `rip-17` à `rip-29` ; `rip-26` (`integration`) est sortie du lot C (D22.9 e). Le site en sert vingt-huit. Clôture :
  - `CLAUDE.md` dit l'état ;
  - le registre des risques étend R72 aux douze réponses : des pages qui argumentent, des preuves qui vieillissent ou se retournent, la campagne, la page sur l'antisémitisme ;
  - la notice des données dit les quatre genres de preuve et leur relecture à date ;
  - la mémoire de la session dit où est ce plan.
- **Reste ouvert, pour lui, sans date** :
  - **R75** : des questions chargées reçoivent nos phrases, sans nommer personne, deux du lot C et cinq du lot D, avec l'écart des dates. Elles sont tenues telles quelles pendant le chantier, sur sa décision (D22.26, D22.30). Les corriger, c'est retoucher les règles de « Demander » : sa décision, avec une revue (R74) ;
  - les rappels de relecture des preuves, un ticket à chaque date (`recheck_on`) : le 31 décembre 2026 (le comptage mensuel des détenus), le 20 janvier 2027 (la note annuelle du HCFiPS), le 1er mars 2027 (deux faits de droit), le 20 avril 2027 (la mission Santé), le 1er juin 2027 (`cannabis`) et le 15 octobre 2027 (`argent-public`) ;
  - un vrai téléphone et un juriste n'ont lu aucune de ces pages : HYPOTHÈSE.
