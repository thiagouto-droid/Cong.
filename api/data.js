// API do Painel do Congresso — guarda todos os dados no Upstash Redis (Storage da Vercel).
// GET  /api/data  → devolve os dados salvos
// PUT  /api/data  → salva { data, base }  (base = versão que o navegador carregou; evita sobrescrever edição de outra pessoa)

const REDIS_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const KEY = process.env.PAINEL_CHAVE || 'painel-congresso:dados';
const SENHA = process.env.PAINEL_SENHA || '';

async function redis(cmd) {
  const r = await fetch(REDIS_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${REDIS_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd),
  });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}

// lê o que está no banco; qualquer coisa que não seja dado do painel é ignorada
function parse(v) {
  if (!v) return null;
  try {
    const d = typeof v === 'string' ? JSON.parse(v) : v;
    return d && Array.isArray(d.editions) ? d : null;
  } catch (e) {
    return null;
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (!REDIS_URL || !REDIS_TOKEN) {
    return res.status(500).json({
      erro: 'Banco de dados não configurado: conecte o Upstash Redis ao projeto (aba Storage da Vercel) e faça um novo deploy.',
    });
  }

  if (SENHA) {
    let enviada = '';
    try { enviada = decodeURIComponent(req.headers['x-senha'] || ''); } catch (e) {}
    if (enviada !== SENHA) return res.status(401).json({ erro: 'Senha necessária' });
  }

  try {
    if (req.method === 'GET') {
      const v = await redis(['GET', KEY]);
      return res.status(200).json({ data: parse(v) });
    }

    if (req.method === 'PUT' || req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      if (!body || !body.data || !Array.isArray(body.data.editions) || !body.data.editions.length) {
        return res.status(400).json({ erro: 'Dados inválidos' });
      }
      const atual = await redis(['GET', KEY]);
      const atualData = parse(atual);
      if (atualData && atualData.saved && atualData.saved !== (body.base || 0)) {
        return res.status(409).json({ data: atualData }); // alguém salvou antes
      }
      const texto = JSON.stringify(body.data);
      await redis(['SET', KEY, texto]);
      // cópia de segurança do dia, guardada por 30 dias
      const dia = new Date().toISOString().slice(0, 10);
      await redis(['SET', `${KEY}:backup:${dia}`, texto, 'EX', String(60 * 60 * 24 * 30)]);
      return res.status(200).json({ ok: true, saved: body.data.saved });
    }

    res.setHeader('Allow', 'GET, PUT');
    return res.status(405).json({ erro: 'Método não permitido' });
  } catch (e) {
    return res.status(500).json({ erro: String((e && e.message) || e) });
  }
}
