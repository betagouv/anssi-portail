export const récompense = async (locals: App.Locals, format: 'visuels' | 'attestation', nom: string) => {
  const archive = await locals.parcours.récompenses(format);
  if (archive === 'indisponible') return new Response('Internal Server Error', { status: 500 });
  if (archive === 'badge-verrouillé') return new Response('Forbidden', { status: 403 });
  return new Response(archive, {
    headers: { 'Content-Type': 'application/zip', 'Content-Disposition': 'attachment; filename=' + nom },
  });
};
