import type { RequestHandler } from './$types';

export const POST: RequestHandler = ({ locals, params, request }) =>
  locals.contenus.commenteArticle(request, params.slug);
