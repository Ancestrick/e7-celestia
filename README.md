# E7 Celestia

Plataforma comunitária de inteligência para Guild War de Epic Seven.

## Stack
- Next.js + React + TypeScript
- Supabase / PostgreSQL
- Coleta híbrida: fontes automáticas permitidas + contribuições verificáveis da comunidade

## Rodar localmente
1. Copie `.env.local.example` para `.env.local`.
2. Preencha `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` com a publishable key do projeto.
3. Execute:
```bash
npm install
npm run dev
```
Abra http://localhost:3000.

## Configurar o banco
No painel Supabase, abra **SQL Editor**, cole e execute o conteúdo de `supabase/schema.sql`.

## Estado atual
- [x] Dashboard responsivo e navegação Defesas / Ataques / Meu elenco
- [x] Cliente Supabase e variáveis de ambiente
- [x] Indicador de conexão do banco
- [x] Modelo inicial de dados PostgreSQL
- [ ] Executar o schema no projeto Supabase
- [ ] Autenticação e sincronização de elenco
- [ ] Catálogo completo de heróis de fonte autorizada
- [ ] Ingestão automática diária e revisão comunitária
- [ ] Rankings com amostra mínima e Attack Finder

## Integridade dos dados
Não publicar métricas inventadas. Toda taxa de vitória deverá ser acompanhada do número de batalhas, janela temporal e critério de verificação. Fontes automáticas devem respeitar os termos de uso e limites de acesso dos provedores.
