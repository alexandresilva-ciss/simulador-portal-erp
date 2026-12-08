# Simulador de caminhos do portal ERP (versão com login)

O simulador de arquitetura, agora com login Google, comentários salvos para o time e funções de administrador.

## O que tem

- **Login com Google.** Só quem entra vê o simulador. Dá para restringir ao domínio da empresa.
- **Administrador** (e-mails em `ADMIN_EMAILS`):
  - gera o resultado (diagrama do caminho) e salva para o time;
  - escreve anotações que aparecem para todos e no resultado;
  - responde comentários, marca como resolvido ou reabre;
  - apaga comentários e resultados;
  - exporta tudo em CSV (abre no Excel) ou JSON.
- **Todos os usuários:**
  - simulam o caminho e veem o "!" de como fazer;
  - comentam em cada decisão ou no geral, escolhendo o tipo (pergunta, sugestão, informação ou comentário);
  - apagam os próprios comentários;
  - veem os resultados salvos.
- **Como os módulos ficariam organizados:** visão de arquitetura (shell, Central de Apps, 7 domínios com submódulos, plataforma, BFF) e estrutura de repositórios no GitLab. As duas mudam conforme as escolhas e podem ser baixadas em .svg/.png.

## Tecnologia

- Next.js 16
- next-auth 4.24 (versão estável), login com Google e sessão em cookie HttpOnly
- Postgres na Neon, pela integração da Vercel
- As tabelas são criadas sozinhas no primeiro acesso.

## Deploy, passo a passo (cerca de 20 minutos)

### 1. Código num repositório

Suba esta pasta para um repositório no GitLab ou no GitHub. A Vercel importa dos dois.

### 2. Projeto na Vercel

1. Acesse vercel.com e escolha **Add New › Project**.
2. Importe o repositório.
3. Faça o deploy. O primeiro deploy vai abrir com erro de login, o que é normal neste momento.
4. Anote o domínio de produção, por exemplo `simulador-portal.vercel.app`.

### 3. Banco de dados

1. No projeto, abra **Storage › Create Database › Neon (Postgres)** e conecte ao projeto.
2. A integração cria a variável `DATABASE_URL` sozinha.

### 4. Login Google (Google Cloud Console)

1. Abra console.cloud.google.com e crie um projeto (ou use um da empresa).
2. Em **APIs e serviços › Tela de consentimento OAuth**:
   - escolha **Interno** se a empresa usa Google Workspace, para que só contas da empresa entrem;
   - caso contrário, escolha **Externo** e use `ALLOWED_DOMAINS`.
3. Em **Credenciais › Criar credenciais › ID do cliente OAuth**, escolha o tipo **Aplicativo da Web** e preencha:
   - Origens JavaScript autorizadas: `https://SEU-DOMINIO`
   - URIs de redirecionamento autorizados: `https://SEU-DOMINIO/api/auth/callback/google`
4. Copie o ID do cliente e a chave secreta.

### 5. Variáveis na Vercel

Abra **Settings › Environment Variables**. A lista também está em `.env.example`.

| Variável | Valor |
|---|---|
| `GOOGLE_CLIENT_ID` | do passo 4 |
| `GOOGLE_CLIENT_SECRET` | do passo 4 |
| `NEXTAUTH_SECRET` | um texto aleatório: `openssl rand -base64 32` |
| `NEXTAUTH_URL` | `https://SEU-DOMINIO` |
| `ADMIN_EMAILS` | seu e-mail Google; para mais de um, separe por vírgula |
| `ALLOWED_DOMAINS` | opcional, ex.: `empresa.com.br`; vazio = qualquer conta Google |
| `ALLOWED_EMAILS` | opcional, contas de fora do domínio liberadas |

Depois de salvar, use **Deployments › Redeploy**.

### 6. Pronto

Abra o domínio e entre com o e-mail de administrador. O selo "Administrador" aparece no topo. Mande o link para o time.

## Rodar no computador (opcional)

```bash
npm install
cp .env.example .env.local   # preencha; para o Google, use também http://localhost:3000 no cliente OAuth
npm run dev
```

## Exportar o que o time escreveu

Logado como administrador:

- `/api/export?format=csv`: contribuições (tipo, decisão, autor, texto, resposta, resolvido). Abre no Excel.
- `/api/export?format=json`: tudo (comentários, resultados salvos e anotações).

Os mesmos links ficam no fim da página, em "Resultados salvos".

## Segurança

- A sessão fica em cookie HttpOnly. O token do Google não chega ao navegador.
- Toda alteração exige login, vir do próprio site (Origin) e corpo JSON. As permissões de admin são conferidas no servidor.
- A página sai com CSP e `frame-ancestors 'none'`. Os textos dos usuários são sempre escapados.
- No CSV, um texto que começa com `=`, `+`, `-` ou `@` ganha um apóstrofo, para não virar fórmula no Excel.
