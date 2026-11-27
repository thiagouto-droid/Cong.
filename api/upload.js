// Gera a autorização para o navegador enviar um arquivo direto ao Vercel Blob (armazenamento privado).
import { handleUpload } from '@vercel/blob/client';

const SENHA = process.env.PAINEL_SENHA || '';

export default async function handler(request) {
  if (request.method !== 'POST') {
    return Response.json({ error: 'Método não permitido' }, { status: 405 });
  }
  const body = await request.json();

  // a senha só é conferida no pedido do navegador; o aviso de "envio concluído" vem da própria Vercel
  if (SENHA && body && body.type === 'blob.generate-client-token') {
    let enviada = '';
    try { enviada = decodeURIComponent(request.headers.get('x-senha') || ''); } catch (e) {}
    if (enviada !== SENHA) return Response.json({ error: 'Senha necessária' }, { status: 401 });
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return Response.json({
      error: 'Armazenamento de arquivos não configurado: crie um Blob (privado) na aba Storage, marque a opção do token de leitura e escrita e faça um novo deploy.',
    }, { status: 500 });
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
