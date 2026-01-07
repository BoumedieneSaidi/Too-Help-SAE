# 📊 Visualisation Données SAE - Transport

Application web interactive pour visualiser et analyser les données SAE (Système d'Aide à l'Exploitation) des transports en commun.

## 🚀 Fonctionnalités

### 📈 Vue d'ensemble
- Statistiques globales (total courses, réalisées, incomplètes, non réalisées)
- Graphiques de réalisation des courses (camembert)
- Analyse de ponctualité globale (histogramme)

### 🚌 Gestion des courses
- Tableau détaillé de toutes les courses
- Filtres par ligne, sens, statut
- Visualisation détaillée par course avec timeline des arrêts
- Identification des arrêts desservis/non desservis

### ⏱️ Analyse de ponctualité
- Distribution des retards/avances
- Analyse par période horaire
- Statistiques détaillées

### 📍 Suivi des arrêts
- Timeline interactive des passages
- Heures théoriques vs réelles
- Identification visuelle des problèmes

## 📂 Fichiers supportés

L'application supporte les fichiers CSV suivants :
- **Bilan course.csv** : Données agrégées par course
- **Bilan réalisation de desserte arrêt.csv** : Données détaillées par arrêt

## 🛠️ Utilisation

### Installation

Aucune installation nécessaire ! C'est une application web statique.

### Lancement

1. Ouvrir `index.html` dans votre navigateur web
2. Charger vos fichiers CSV via l'interface
3. Explorer les données avec les différents onglets

### Navigation

```
📁 visualisation-sae/
├── index.html      # Page principale de l'application
├── app.js          # Logique JavaScript
└── README.md       # Ce fichier
```

## 🎨 Fonctionnalités détaillées

### Chargement des données
- Support de l'encodage ISO-8859-1 (caractères accentués français)
- Détection automatique des en-têtes CSV
- Validation des données chargées

### Visualisations
- **Chart.js** pour les graphiques interactifs
- Design responsive adapté mobile/desktop
- Timeline visuelle pour les arrêts
- Codes couleur intuitifs :
  - 🟢 Vert : À l'heure / Réalisé
  - 🟡 Jaune : Avance / Incomplet
  - 🔴 Rouge : Retard / Non réalisé

### Filtres intelligents
- Filtrage en temps réel sans rechargement
- Combinaison de plusieurs critères
- Affichage du nombre de résultats

## 📊 Exemples d'analyses possibles

1. **Identifier les courses problématiques**
   - Courses incomplètes
   - Départs non réalisés
   - Ponctualité faible

2. **Analyser la ponctualité par ligne**
   - Filtrer par ligne spécifique
   - Observer les tendances horaires

3. **Visualiser les arrêts non desservis**
   - Timeline détaillée par course
   - Identification des arrêts manquants

4. **Comparer les horaires théoriques vs réels**
   - Écarts de temps
   - Causes d'incomplétion

## 🔧 Technologies utilisées

- **HTML5** : Structure de la page
- **CSS3** : Design et mise en page responsive
- **JavaScript (Vanilla)** : Logique applicative
- **Chart.js 4.4.0** : Bibliothèque de graphiques

## 📝 Format des données

### Bilan Course
Colonnes principales utilisées :
- Course, Heure début course, Ligne, Sens
- Nb courses réalisées / incomplètes / non réalisées
- Distance, Temps, Arrêts
- Ponctualité (à l'heure, avance, retard)

### Bilan Arrêt
Colonnes principales utilisées :
- Course, Arrêt, Point d'arrêt
- Date heure réelle (arrivée/départ)
- Date heure théorique (arrivée/départ)
- Statut (marqué, incomplet)

## 🎯 Cas d'usage

### Exemple 1 : Analyser la course L091x1Ax1x0720
1. Charger les fichiers CSV
2. Aller dans l'onglet "Courses"
3. Filtrer par ligne L091
4. Cliquer sur la course à 07:20
5. Observer la timeline des arrêts avec heures réelles

### Exemple 2 : Identifier les problèmes de ponctualité
1. Onglet "Vue d'ensemble"
2. Observer le graphique de ponctualité
3. Filtrer les courses en retard
4. Analyser les causes

## 🚀 Améliorations futures possibles

- Export des données filtrées en CSV/Excel
- Graphiques supplémentaires (vitesse, distance)
- Comparaison inter-périodes
- Cartes géographiques des lignes
- Alertes automatiques sur anomalies
- Intégration API temps réel

## 📞 Support

Pour toute question ou suggestion, n'hésitez pas !

## 📄 Licence

Libre d'utilisation pour analyse des données SAE.

---

**Dernière mise à jour** : Janvier 2026
