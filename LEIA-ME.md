# Painel do Congresso — como publicar na Vercel

O projeto tem 3 arquivos:

- `index.html` — o painel
- `api/data.js` — a API que salva os dados no banco (Upstash Redis)
- `package.json` — configuração mínima (não precisa instalar nada)

Os dados ficam guardados no banco, então qualquer pessoa que abrir o link, de qualquer computador ou celular, vê a mesma versão atualizada.

---

## 1. Subir o projeto

**Opção A — pelo GitHub (sem usar terminal)**

1. Crie um repositório novo no GitHub (pode ser privado).
2. Clique em **Add file → Upload files** e arraste a pasta inteira (os 3 arquivos, mantendo `api/data.js` dentro da pasta `api`). Clique em **Commit changes**.
3. Na Vercel, clique em **Add New… → Project**, escolha o repositório e clique em **Import**.
4. Em *Framework Preset* deixe **Other**. Não precisa mudar mais nada. Clique em **Deploy**.

**Opção B — pelo terminal**

```
cd painel-congresso
npx vercel
```

Responda às perguntas (pode aceitar os padrões).

> Neste momento o painel já abre, mas ainda aparece "Servidor sem banco". Falta o passo 2.

## 2. Criar o banco de dados (gratuito)

1. Na Vercel, abra o projeto e vá na aba **Storage**.
2. Clique em **Create Database** (ou *Browse Marketplace*) e escolha **Upstash → Redis**. Escolha o plano gratuito e a região mais próxima (ex.: São Paulo, se houver).
3. Conecte o banco ao projeto. A Vercel cria sozinha as variáveis `KV_REST_API_URL` e `KV_REST_API_TOKEN`.
4. Vá em **Deployments**, clique nos três pontinhos do último deploy e em **Redeploy**.

Pronto: o indicador no topo do painel passa a mostrar **"Tudo salvo"**.

## 3. (Recomendado) Colocar senha

Sem senha, qualquer pessoa com o link consegue ver e editar.

1. No projeto, vá em **Settings → Environment Variables**.
2. Adicione `PAINEL_SENHA` com a senha que quiser.
3. Faça **Redeploy** de novo.

O painel vai pedir a senha uma vez em cada navegador e lembrar depois.

---

## Bom saber

- **Primeiro acesso:** o painel abre com duas edições de exemplo. Edite ou exclua; a partir da primeira alteração, tudo passa a ficar salvo no banco.
- **Já editou na versão do Claude?** Lá, em *Relatórios → Baixar backup*. Aqui, em *Relatórios → Restaurar backup*.
- **Duas pessoas editando ao mesmo tempo:** se alguém salvar antes, o painel avisa, carrega a versão mais nova e pede para refazer só a última alteração. Nada é sobrescrito sem aviso.
- **Cópias de segurança automáticas:** a cada dia com alterações, uma cópia fica guardada no banco por 30 dias (chave `painel-congresso:dados:backup:AAAA-MM-DD`, visível no console do Upstash).
- **PDF:** abra a seção desejada e clique em **Imprimir / PDF** no topo → *Salvar como PDF*.
- **Planilhas:** em *Relatórios*, os arquivos .csv abrem direto no Excel.
- **Vários painéis no mesmo banco:** crie a variável `PAINEL_CHAVE` com um nome diferente em cada projeto.
