export const estFavoriDePage = async (id: string, locals: App.Locals) => {
  try {
    return (await locals.favoris.liste())?.ids.includes(id) ?? false;
  } catch (erreur) {
    locals.rapporteur.erreur(erreur, 'Chargement du favori de la page');
    return false;
  }
};
