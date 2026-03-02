### La Logique "Inversée" (Le Cœur du Projet)

L'objectif principal était de créer un **Agent "Inverse"** qui chasse les bulles vertes et évite les rouges, tout en coexistant avec l'agent classique.

**Le Processus Technique :**

1. **Préférence de l'Agent :** Nous avons ajouté une propriété `this.typePreference` ("chase_red" ou "chase_green") au constructeur de l'Agent.
2. **Inversion du Signal de Récompense :** Dans la boucle physique (`World.prototype.tick`), nous avons modifié la distribution des points de "digestion" (le plaisir/douleur de l'agent) :
* Si l'agent préfère le **Vert**, toucher une bulle verte donne `+1.0` (Récompense) et une rouge `-1.0` (Punition).
* Si l'agent préfère le **Rouge**, c'est l'inverse.


3. **Statistiques Relatives :** Nous avons modifié les compteurs (`apples` / `poison`) pour qu'ils ne comptent plus "rouge vs vert", mais "cible atteinte vs erreur commise".

---

### L'Interface et l'Architecture Système

Nous avons transformé `waterworld.html` pour avoir:

* **Cerveaux Séparés (Decoupled Brains) :** Chaque agent possède désormais sa propre zone de configuration (`spec`). Vous pouvez avoir un agent très curieux (haut `epsilon`) et un agent très conservateur en même temps.
* **Système de Sauvegarde :** Nous avons utilisé `brain.toJSON()` et `brain.fromJSON()` pour extraire les poids du réseau de neurones (les matrices mathématiques apprises) et les sauvegarder dans un fichier `.json`. Cela permet de "geler" l'intelligence d'un agent entraîné pour la réutiliser plus tard.

---

### Les Paramètres Critiques pour la Performance

C'est ici que se joue l'intelligence des agents. Voici les variables (hyperparamètres) que nous pouvons modifier dans les zones de texte (`spec`) et leur impact :

#### A. Le Cerveau (L'Apprentissage)

* **`alpha` (Learning Rate - Taux d'apprentissage) :**
* *Valeur typique :* 0.005
* *Effet :* Détermine la vitesse à laquelle l'agent modifie son comportement face à une nouvelle erreur.
* *Risque :* Trop haut = l'agent devient instable et oublie ce qu'il a appris. Trop bas = l'agent met des heures à comprendre que le vert est bon.


* **`epsilon` (Exploration vs Exploitation) :**
* *Valeur typique :* 0.2 (au début) -> 0.05 (à la fin).
* *Effet :* La probabilité que l'agent fasse un mouvement totalement aléatoire. C'est crucial au début pour découvrir que les bulles donnent des points.
* *Conseil :* Commencez haut pour qu'il explore, puis baissez le slider manuellement une fois qu'il a compris le but.


* **`gamma` (Discount Factor) :**
* *Valeur typique :* 0.9
* *Effet :* La "vision à long terme". Si gamma est proche de 0, l'agent ne s'intéresse qu'à la récompense immédiate. S'il est proche de 1, il planifiera une trajectoire pour manger plusieurs pommes d'affilée.


* **`experience_size` (Mémoire) :**
* *Valeur typique :* 10000
* *Effet :* L'agent stocke ses souvenirs pour les rejouer plus tard et apprendre. Une mémoire plus grande stabilise l'apprentissage.



#### B. Le Corps (Les Capteurs)

Bien que moins visibles (dans le fichier JS), ces paramètres définissent comment l'agent voit le monde :

* **`num_eyes` (Nombre d'yeux) :** Actuellement 30. Plus d'yeux = meilleure résolution spatiale, mais demande plus de calculs (le réseau de neurones devient plus gros).
* **`max_range` (Portée de vue) :** Actuellement 120. Si nous augmentons cela, l'agent verra les cibles de plus loin et pourra planifier plus tôt, mais il aura plus de "bruit" visuel.
* **Entrées (Inputs) :** Chaque œil envoie 5 informations au cerveau : *Distance, Type (Mur/Rouge/Vert), Vitesse X, Vitesse Y*. C'est grâce à cela que le réseau de neurones peut différencier une menace d'une cible.

### Résumé Final

Nous avons maintenant un environnement complet où **deux intelligences artificielles distinctes** apprennent en temps réel à poursuivre des objectifs opposés, avec la possibilité de sauvegarder leurs progrès, d'analyser leurs performances, et d'accélérer le temps pour des entraînements rapides.