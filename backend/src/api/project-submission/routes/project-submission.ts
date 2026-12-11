/**
 * Aucune route CRUD publique : les dossiers ne sont consultables que dans l'admin.
 * Seul le dépôt est exposé (permission « submit » du token d'écriture du site).
 */
export default {
  routes: [
    {
      method: 'POST',
      path: '/project-submissions/submit',
      handler: 'project-submission.submit',
      config: { policies: [] },
    },
  ],
};
