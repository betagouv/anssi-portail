import JSZip from 'jszip';

type Fichier = { nom: string; buffer: Buffer };

export interface AdaptateurCompression {
  génèreArchive: (tableauDeFichiers: Fichier[]) => Promise<Buffer>;
}

export const adaptateurCompression: AdaptateurCompression = {
  génèreArchive: async (tableauDeFichiers) => {
    const archive = new JSZip();

    tableauDeFichiers.forEach(({ nom, buffer }) => {
      archive.file(nom, buffer, { binary: true });
    });

    return await archive.generateAsync({
      type: 'nodebuffer',
      compression: 'DEFLATE',
      compressionOptions: {
        level: 9,
      },
    });
  },
};
