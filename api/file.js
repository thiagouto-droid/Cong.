// Abre (GET) ou apaga (DELETE) um arquivo de contrato guardado no Vercel Blob privado.
import { get, del } from '@vercel/blob';

const SENHA = process.env.PAINEL_SENHA || '';

export default async function handler(request) {
  if (SENHA) {
    let enviada = '';
    try { enviada = decodeURIComponent(request.headers.get('x-senha') || ''); } catch (e) {}
    if (enviada !== SENHA) return Response.json({ erro: 'Senha necessária' }, { status: 401 });
  }

  const p = new URL(request.url).searchParams.get('p') || '';
  if (!p.startsWith('contratos/')) return Response.json({ erro: 'Arquivo inválido' }, { status: 400 });

  try {
    if (request.method === 'DELETE') {
      await del(p);
      return Response.json({ ok: true });
    }
    if (request.method === 'GET') {
      const r = await get(p, { access: 'private', useCache: false });
      if (!r || r.statusCode !== 200) return Response.json({ erro: 'Arquivo não encontrado' }, { status: 404 });
      return new Response(r.stream, {
        headers: {
          'Content-Type': r.blob.contentType || 'application/octet-stream',
          'X-Content-Type-Options': 'nosniff',
          'Cache-Control': 'private, no-store',
        },
      });
    }
    return Response.json({ erro: 'Método não permitido' }, { status: 405 });
  } catch (e) {
    return Response.json({ erro: (e && e.message) || 'Erro ao acessar o arquivo' }, { status: 500 });
  }
}
