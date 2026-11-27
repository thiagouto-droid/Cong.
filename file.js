// Abre (GET) ou apaga (DELETE) um arquivo de contrato guardado no Vercel Blob privado.
import { get, del } from '@vercel/blob';

const SENHA = process.env.PAINEL_SENHA || '';

function check(request) {
  if (SENHA) {
    let enviada = '';
    try { enviada = decodeURIComponent(request.headers.get('x-senha') || ''); } catch (e) {}
    if (enviada !== SENHA) return [null, Response.json({ erro: 'Senha necessária' }, { status: 401 })];
  }
  const p = new URL(request.url).searchParams.get('p') || '';
  if (!p.startsWith('contratos/')) return [null, Response.json({ erro: 'Arquivo inválido' }, { status: 400 })];
  return [p, null];
}

export async function GET(request) {
  const [p, erro] = check(request);
  if (erro) return erro;
  try {
    const r = await get(p, { access: 'private', useCache: false });
    if (!r || r.statusCode !== 200) return Response.json({ erro: 'Arquivo não encontrado' }, { status: 404 });
    return new Response(r.stream, {
      headers: {
        'Content-Type': r.blob.contentType || 'application/octet-stream',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'private, no-store',
      },
    });
  } catch (e) {
    return Response.json({ erro: (e && e.message) || 'Erro ao abrir o arquivo' }, { status: 500 });
  }
}

export async function DELETE(request) {
  const [p, erro] = check(request);
  if (erro) return erro;
  try {
    await del(p);
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ erro: (e && e.message) || 'Erro ao apagar o arquivo' }, { status: 500 });
  }
}
