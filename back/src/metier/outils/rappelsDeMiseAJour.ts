import { unRappelAnnuel } from './rappelAnnuel.js';

export const rappelMiseAJourAnnuaireContacts = unRappelAnnuel()
  .avecTitre("MesServicesCyber - Mettre à jour l'annuaire de contacts en cas de crise cyber")
  .avecDescription(
    `Il y a un an, vous avez constitué votre annuaire de crise cyber. En cas d'attaque, c'est ce document, imprimé et lisible sans réseau, qui vous permettra de joindre les bonnes personnes rapidement.\n
Pour qu'il reste fiable, prenez quelques minutes pour le vérifier :\n
- Les personnes ont-elles changé (départ, arrivée, changement de poste) ?\n
- Vos prestataires et leurs contacts (informatique, hébergeur, assureur, banque) sont-ils toujours les mêmes ?\n
- Les numéros et adresses e-mail sont-ils toujours valides ?\n
\n
Pensez ensuite à dater la nouvelle version, à réimprimer le document et à remplacer les anciens exemplaires, y compris ceux conservés hors du bureau.\n
- Retrouvez le modèle et la mesure sur MesServicesCyber : https://messervices.cyber.gouv.fr`
  )
  .avecDescriptionAlarme("RAPPEL : mettre à jour l'annuaire de contacts en cas de crise cyber")
  .construis();

export const rappelMiseAJourListeDActivités = unRappelAnnuel()
  .avecTitre("MesServicesCyber - Mettre à jour la liste d'activités")
  .avecDescription(
    `Il y a un an, vous avez recensé les activités et les systèmes à protéger en priorité. C’est ce document, tenu à jour, qui vous permet de savoir ce qui doit être sécurisé et remis en marche en premier en cas d’attaque.\n
\n
Pour qu’il reste fiable, prenez quelques minutes pour le vérifier :\n
- Les activités prioritaires sont-elles toujours les mêmes (nouvelle activité, activité arrêtée ou devenue critique) ?\n
- Les responsables de chaque activité ont-ils changé (départ, arrivée, changement de poste) ?\n
- Les outils, logiciels, équipements et services numériques utilisés sont-ils toujours les mêmes (nouvel outil, ancien serveur ou équipement oublié, changement de prestataire) ?\n
\n
Pensez ensuite à dater la nouvelle version et à remplacer l’ancienne, y compris les exemplaires partagés avec vos collaborateurs.\n
\n
Retrouvez le modèle et la mesure sur MesServicesCyber : [https://messervicescyber.beta.gouv.fr](https://messervicescyber.beta.gouv.fr)`
  )
  .avecDescriptionAlarme("RAPPEL : mettre à jour la liste d'activités")
  .construis();

export const rappelMiseAJourListeInterconnexions = unRappelAnnuel()
  .avecTitre("MesServicesCyber - Mettre à jour la liste des interconnexions du système d'information")
  .avecDescription(
    "Il y a un an, vous avez dressé la liste des interconnexions de votre système d'information avec les autres systèmes, avec un point de contact pour chacune. En cas d'incident, c'est cette liste qui vous permettra de savoir ce qui entre et sort de votre SI, et qui appeler.",
    "Pour qu'elle reste fiable, prenez quelques minutes pour la vérifier :",
    '- Des interconnexions ont-elles été ajoutées, modifiées ou supprimées (VPN, services en ligne, télémaintenance, flux avec des partenaires) ?',
    '- Les systèmes concernés, des deux côtés, sont-ils toujours les mêmes ?',
    '- Les points de contact opérationnels chez vos partenaires et prestataires sont-ils toujours valides ?',
    'Pensez ensuite à dater la nouvelle version et à remplacer les anciens exemplaires.',
    '- Retrouvez le modèle et la mesure sur MesServicesCyber : https://messervices.cyber.gouv.fr'
  )
  .avecDescriptionAlarme("Rappel : mettre à jour la liste des interconnexions du système d'information")
  .construis();

export const rappelMiseAJourListePrestatairesEtFournisseurs = unRappelAnnuel()
  .avecTitre('MesServicesCyber - Mettre à jour la liste des prestataires et fournisseurs')
  .avecDescription(
    "Il y a un an, vous avez constitué la liste de vos prestataires et fournisseurs informatiques avec leurs coordonnées. En cas d'incident, c'est cette liste qui vous permettra de joindre rapidement les bonnes personnes.",
    "Pour qu'elle reste fiable, prenez quelques minutes pour la vérifier :",
    '- Vos prestataires et fournisseurs ont-ils changé (nouveau prestataire, fin de contrat) ?',
    '- Les contacts opérationnels et les contacts de secours sont-ils toujours les mêmes (départ, arrivée, changement de poste) ?',
    "- Les numéros de téléphone, adresses e-mail et modalités d'astreinte sont-ils toujours valides ?",
    'Pensez ensuite à dater la nouvelle version et à remplacer les anciens exemplaires, y compris ceux conservés hors du bureau.',
    '- Retrouvez le modèle et la mesure sur MesServicesCyber : https://messervices.cyber.gouv.fr'
  )
  .avecDescriptionAlarme('RAPPEL : mettre à jour la liste de vos prestataires et fournisseurs')
  .construis();

export const rappelMiseAJourInventaireComposantsObsolètes = unRappelAnnuel()
  .avecTitre("MesServicesCyber - Revoir l'inventaire des composants obsolètes")
  .avecDescription(
    "Vérifier que l'inventaire des composants obsolètes est à jour : nouveaux composants, statuts, mesures de compensation et échéances de remplacement.",
    '- Retrouvez le modèle et la mesure sur MesServicesCyber : https://messervices.cyber.gouv.fr'
  )
  .avecDescriptionAlarme("Rappel : revoir l'inventaire des composants obsolètes")
  .construis();

export const rappelRevueComptesUtilisateurs = unRappelAnnuel()
  .avecTitre('MesServicesCyber - Faire la revue annuelle des comptes utilisateurs')
  .avecDescription(
    "Il y a un an, vous avez fait la revue de vos comptes utilisateurs. Même avec une bonne procédure de désactivation, des comptes obsolètes finissent par s'accumuler : une revue annuelle permet de remettre les choses au propre.",
    `Pour qu'elle reste efficace, prenez quelques minutes pour la renouveler :
- Chaque utilisateur et chaque processus accédant à vos ressources dispose-t-il bien d'un compte individuel ?
- Chaque compte est-il réservé à la personne ou au processus auquel il est attribué (pas de compte partagé à plusieurs) ?
- Les comptes qui ne sont plus nécessaires (départ, changement de poste, compte inactif depuis longtemps) sont-ils désactivés ?
- Les comptes à privilèges sont-ils toujours justifiés, et savez-vous qui détient des droits étendus ?`,
    'Pensez ensuite à tracer la revue (date, périmètre, participants, anomalies relevées, actions correctives) et à la faire valider par les responsables métiers.',
    '- Retrouvez le modèle et la mesure sur MesServicesCyber : https://messervices.cyber.gouv.fr'
  )
  .avecDescriptionAlarme('RAPPEL : faire la revue annuelle des comptes utilisateurs')
  .construis();

export const rappelRevueDroitsDAccès = unRappelAnnuel()
  .avecTitre("MesServicesCyber - Faire la revue annuelle des droits d'accès")
  .avecDescription(
    "Il y a un an, vous avez fait la revue des droits d'accès de vos utilisateurs. Au fil des projets et des mobilités, les droits s'accumulent : une revue annuelle permet de vérifier que chacun n'a que les droits justifiés par sa mission.",
    `Pour qu'elle reste efficace, prenez quelques minutes pour la renouveler :
- Les personnes qui ont changé de poste ont-elles perdu les droits liés à leur ancienne fonction ?
- Chaque utilisateur a-t-il toujours besoin des droits qui lui sont attribués, et à ce niveau ?
- Les droits d'administration sont-ils limités aux personnes qui en ont réellement besoin ?
- Les responsables de chaque application ou équipement ont-ils validé la liste ?`,
    'Pensez ensuite à tracer la revue : date, applications et équipements vérifiés, personnes ayant validé, modifications effectuées.',
    'Retrouvez le modèle et la mesure sur MesServicesCyber : https://messervices.cyber.gouv.fr'
  )
  .avecDescriptionAlarme("RAPPEL : faire la revue annuelle des droits d'accès")
  .construis();

export const rappelMiseAJourCartographie = unRappelAnnuel()
  .avecTitre("MesServicesCyber - Mettre à jour la cartographie du système d'information")
  .avecDescription(
    "Il y a un an, vous avez formalisé la cartographie de votre système d'information. En cas d'incident, c'est elle qui vous permet de savoir rapidement ce qui est touché et ce qui en dépend.",
    `Pour qu'elle reste fiable, prenez quelques minutes pour la vérifier :
- De nouvelles activités ou applications sont-elles apparues, d'autres ont-elles été arrêtées ?
- Les équipements, les serveurs, le réseau ou l'hébergement ont-ils changé ?
- Les flux entre applications et les interconnexions avec l'extérieur sont-ils toujours les mêmes ?
- Le responsable de la cartographie est-il toujours le même ?`,
    "Pensez ensuite à dater la nouvelle version, et à remplacer la version papier conservée à l'abri du système d'information.",
    'Retrouvez le modèle et la mesure sur MesServicesCyber : https://messervices.cyber.gouv.fr'
  )
  .avecDescriptionAlarme("RAPPEL : mettre à jour la cartographie du système d'information")
  .construis();

export const rappelRevuePolitiquesDeSécurité = unRappelAnnuel()
  .avecTitre('MesServicesCyber - Faire la revue annuelle des politiques de sécurité')
  .avecDescription(
    "Il y a un an, vous avez fait le point sur vos politiques et procédures de sécurité. Pour rester applicables, elles doivent suivre les évolutions de votre organisation, de votre système d'information et de la réglementation.",
    `Pour chaque document (PSSI, charte informatique, politiques et procédures associées), vérifiez :
- Les noms, les rôles et les prestataires cités sont-ils toujours à jour ?
- Les évolutions réglementaires de l'année sont-elles prises en compte ?
- Les nouveaux outils, sites ou services sont-ils bien couverts ?
- Faut-il reconduire le document en l'état, le mettre à jour à la marge ou le refondre ?`,
    'Pensez ensuite à faire revalider les documents modifiés par le dirigeant, à les rediffuser et à tracer la revue (date, participants, décisions).',
    'Retrouvez la mesure sur MesServicesCyber : https://messervices.cyber.gouv.fr'
  )
  .avecDescriptionAlarme('RAPPEL : faire la revue annuelle des politiques de sécurité')
  .construis();

export const rappelTestRestaurationSauvegardes = unRappelAnnuel()
  .avecTitre('MesServicesCyber - Tester la restauration des sauvegardes')
  .avecDescription(
    "Il y a un an, vous avez testé vos procédures de sauvegarde et de restauration. Une sauvegarde qui n'a jamais été restaurée n'est pas une garantie : seul un test permet de savoir si vous pourrez repartir après un incident.",
    `Prenez le temps de renouveler ce test :
- Pour chaque système à protéger, pouvez-vous restaurer les données dans un délai acceptable ?
- Les données restaurées sont-elles complètes ?
- Le système restauré fonctionne-t-il correctement ?
- De nouveaux systèmes ont-ils été ajoutés et doivent-ils être testés ?`,
    'Pensez ensuite à tracer les résultats (date, périmètre, succès ou échec, actions correctives), et à corriger puis tester à nouveau toute sauvegarde défaillante.',
    'Retrouvez la mesure sur MesServicesCyber : https://messervices.cyber.gouv.fr'
  )
  .avecDescriptionAlarme('RAPPEL : tester la restauration des sauvegardes')
  .construis();
