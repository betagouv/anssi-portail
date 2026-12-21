const délaiAvantLibérationEnMs = 10_000;

export const téléchargeFichierDansNavigateur = (octets: Uint8Array, nom: string, type: string) => {
  const adresse = URL.createObjectURL(new Blob([new Uint8Array(octets)], { type }));
  const lien = document.createElement('a');
  lien.href = adresse;
  lien.download = nom;
  document.body.append(lien);
  lien.click();
  lien.remove();
  setTimeout(() => URL.revokeObjectURL(adresse), délaiAvantLibérationEnMs);
};
