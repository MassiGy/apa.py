# Apprentissage Automatique (APA)
Travaux pratiques du cours d'**Apprentissage Automatique** couvrant les principales familles d'algorithmes de Machine Learning : régression, classification, clustering, réseaux de neurones et apprentissage par renforcement.

**Auteur :** Massiles GHERNAOUT

---

## Contenu

| # | Notebook / Dossier | Thème | Algorithme | Données |
|---|---|---|---|---|
| 1 | `LR.ipynb` | Régression linéaire | Descente de gradient | Âge / taille d'enfants |
| 2 | `PR.ipynb` | Régression polynomiale | Ridge (régularisation $\lambda$) | Données 1D synthétiques |
| 3 | `emails_classification.ipynb` | Classification | Naive Bayes | Ling-Spam (960 emails) |
| 4 | `Kmeans_clustering.ipynb` | Clustering non supervisé | K-Means | Compression d'image (bird) |
| 5 | `MLPs.ipynb` | Réseaux de neurones | MLP from scratch + scikit-learn | Fashion-MNIST |
| 6 | `MDP_Qlearning.ipynb` | Apprentissage par renforcement | Q-Learning tabulaire | Grid World 6×5 |
| 7 | `reinforcejs-fork/` | RL interactif (JS) | DQN, SARSA, Policy Gradients | WaterWorld (navigateur) |

---

## Détails par notebook

### 1. Régression linéaire (`LR.ipynb`)
Implémentation manuelle de la fonction hypothèse, de la fonction de coût $J(\theta)$ et de la descente de gradient pour prédire la taille d'un enfant à partir de son âge. Extension au cas multivarié.

### 2. Régression polynomiale (`PR.ipynb`)
Ajustement d'un polynôme de degré 5 avec régularisation Ridge pour contrôler le surapprentissage. Exploration du compromis biais-variance.

### 3. Classification d'emails (`emails_classification.ipynb`)
Classification binaire spam / non-spam avec un modèle Naive Bayes et une représentation bag-of-words sur le dataset Ling-Spam (700 entraînement / 260 test).

### 4. K-Means Clustering (`Kmeans_clustering.ipynb`)
Compression d'image par clustering K-Means : réduction des couleurs d'une image de 16 millions à 16 en regroupant les pixels par leurs valeurs RGB.

### 5. Perceptrons multi-couches (`MLPs.ipynb`)
Construction d'un MLP from scratch (sigmoid, softmax, cross-entropy, SGD + momentum, initialisation He) et comparaison avec `MLPClassifier` de scikit-learn sur Fashion-MNIST.

### 6. Q-Learning (`MDP_Qlearning.ipynb`)
Apprentissage d'une politique optimale par Q-Learning tabulaire sur un Grid World avec états terminaux et récompenses, exploration décroissante et taux d'apprentissage adaptatif.

### 7. REINFORCEjs (`reinforcejs-fork/`)
Fork de la bibliothèque JavaScript d'Andrej Karpathy proposant des démos interactives de RL dans le navigateur (Dynamic Programming, TD Learning, Deep Q-Learning, Policy Gradients).

---

## Prérequis

- Python 3 avec Jupyter Notebook
- Bibliothèques : `numpy`, `matplotlib`, `scikit-learn`
- Un navigateur web pour les démos `reinforcejs-fork`
