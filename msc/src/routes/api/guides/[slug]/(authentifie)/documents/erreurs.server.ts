export const refus = () => Response.json({ erreur: "Vous n'êtes pas autorisé à ajouter un document" }, { status: 403 });
export const guideIntrouvable = (id: string) =>
  Response.json({ erreur: `Le guide "${id}" est introuvable` }, { status: 404 });
