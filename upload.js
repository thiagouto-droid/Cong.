// Gera a autorização para o navegador enviar um arquivo direto ao Vercel Blob (armazenamento privado).
import { handleUpload } from '@vercel/blob/client';

const SENHA = process.env.PAINEL_SENHA || '';
const senhaOk = (request) => {
  if (!SENHA) return true;
  let enviada = '';
  try { enviada = decodeURIComponent(request.headers.get('x-senha') || ''); } catch (e) {}
  return enviada === SENHA;
};

// GET /api/upload → diagnóstico (não mostra nenhum segredo)
export async function GET(request) {
  return Response.json({
    api: 'ok',
    armazenamento: process.env.BLOB_READ_WRITE_TOKEN ? 'configurado' : 'FALTA BLOB_READ_WRITE_TOKEN',
    senha: senhaOk(request) ? 'ok' : 'senha incorreta ou ausente',
  });
}

export async function POST(request) {
  let body;
  try { body = await request.json(); } catch (e) { return Response.json({ error: 'Pedido inválido' }, { status: 400 }); }

  // a senha só é conferida no pedido do navegador; o aviso de "envio concluído" vem da própria Vercel
  if (body && body.type === 'blob.generate-client-token' && !senhaOk(request)) {
    return Response.json({ error: 'Senha necessária' }, { status: 401 });
  }
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return Response.json({ error: 'Falta BLOB_READ_WRITE_TOKEN' }, { status: 500 });
  }

  try {
    const json = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (!pathname.startsWith('contratos/')) throw new Error('Caminho inválido');
        return { addRandomSuffix: true, maximumSizeInBytes: 50 * 1024 * 1024 };
      },
    });
    return Response.json(json);
  } catch (e) {
    return Response.json({ error: (e && e.message) || 'Erro no envio' }, { status: 400 });
  }
}
