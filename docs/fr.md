# Unwetterzentrale

Alertes météo officielles pour votre région, lues dans le flux public du Deutscher Wetterdienst (DWD). Aucun compte ni clé d'API n'est nécessaire ; le service est joint par Internet (cloud) et couvre l'Allemagne.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le magasin des intégrations externes.
2. Cherchez **Unwetterzentrale** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

- **Région** : une partie du nom d'un arrondissement, d'une ville ou d'un Land, comme l'écrit le DWD (`Berlin`, `Kreis Konstanz`, `Bayern`). Une alerte est retenue si sa région ou son Land contient ce texte.
- **Niveau minimum** : de 1 (mineur) à 4 (extrême). Les alertes en dessous sont ignorées.
- **Intervalle de rafraîchissement** : fréquence de lecture du flux, de 60 à 3600 secondes.

Le bouton **Vérifier les alertes maintenant** lit le flux et indique le nombre d'alertes trouvées.

## Utilisation

L'appareil **Weather alerts** apparaît dans l'onglet Découverte. Il a deux caractéristiques : le niveau d'alerte le plus élevé de la région (0 = aucune alerte, 4 = extrême) et le titre de l'alerte la plus grave.

## Scènes et tableaux de bord

- **Déclencheur « Nouvelle alerte météo »** : émis une fois par alerte publiée après le démarrage de l'intégration (les alertes déjà actives au démarrage ne sont pas rejouées). Filtrez par gravité ; la scène reçoit `severity`, `level`, `event`, `region` et `headline`.
- **Action « Vérifier les alertes météo »** : lit le flux maintenant et renvoie `count`, `max_level` et `headline` aux actions suivantes.
- **Widget « Alertes météo »** : le niveau maximal, la région, le nombre d'alertes, les plus graves et un bouton d'actualisation.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-unwetterzentrale/issues).
