# Evolua — Treino & Dieta 💪

🌐 **No ar:**
- GitHub Pages: https://jarlisson-cpu.github.io/evolua-treino/
- Netlify: https://evolua-treino.netlify.app

📦 **Código:** https://github.com/Jarlisson-cpu/evolua-treino

Sistema de treino de academia que monta o treino, acompanha a evolução e organiza a alimentação conforme o objetivo da pessoa. Funciona no navegador e **pode ser instalado no celular como app** (PWA), inclusive offline.

## Funcionalidades

**Cadastro inteligente**
- Sexo, idade, altura, peso, objetivo (emagrecer, definir, ganhar massa, força, saúde), nível, dias por semana e tipo de alimentação.
- Calcula taxa metabólica basal (Mifflin-St Jeor), gasto diário, calorias, proteína, carboidrato, gordura e água.

**Treino**
- Plano gerado automaticamente: Full Body, Push/Pull/Legs, Superiores/Inferiores, ABCDE ou PPL 2x — conforme dias e nível.
- Séries, repetições e descanso ajustados ao objetivo; cardio incluído para emagrecimento.
- Biblioteca com ~60 exercícios e dicas de execução. Plano 100% editável.
- Treino em andamento: mostra a carga da última vez, cronômetro de descanso automático (som + vibração), detecção de **recordes pessoais** 🏆.

**Evolução**
- Peso, % de gordura (calculado pelo método da Marinha), massa magra, medidas — com gráficos.
- Força: 1RM estimado por exercício ao longo do tempo e lista de recordes.
- Frequência e volume semanal de treino, sequência de semanas, histórico completo.

**Alimentação**
- Diário por refeição com tabela de ~65 alimentos brasileiros (base TACO), porções práticas e alimentos personalizados.
- Controle de água.
- Cardápio sugerido com as quantidades calculadas para bater a meta (onívoro ou vegetariano), com 1 toque para registrar.
- Metas se atualizam sozinhas quando a pessoa registra um novo peso.

**Outros**
- Backup: exportar/importar todos os dados em arquivo.
- Instalação como app no Android, iPhone e computador; funciona sem internet.

## Rodar no computador

Precisa só do Python (já instalado):

```powershell
python -m http.server 5173
```

Depois abra http://localhost:5173

## Colocar no ar (grátis)

O app é um site estático — não precisa de servidor nem banco de dados.

### Opção 1 — Netlify Drop (mais fácil, sem instalar nada)
1. Acesse https://app.netlify.com/drop e entre com sua conta (pode usar Google/GitHub).
2. Arraste **esta pasta inteira** para a página.
3. Pronto: você recebe um link `https://algum-nome.netlify.app`. Dá pra trocar o nome em *Site configuration → Change site name*.
4. Para atualizar: na página do site, aba *Deploys*, arraste a pasta de novo.

### Opção 2 — GitHub Pages
1. Crie um repositório no GitHub e envie estes arquivos.
2. Em *Settings → Pages*, escolha a branch `main` e a pasta `/ (root)`.
3. O site fica em `https://SEU-USUARIO.github.io/NOME-DO-REPO/`.

### Opção 3 — Vercel
Importe o repositório do GitHub em https://vercel.com/new (sem configuração extra).

> ⚠️ O app precisa de **HTTPS** para ser instalável no celular — todas as opções acima já oferecem.

## Instalar no celular

- **Android (Chrome):** abra o link → menu ⋮ → *Instalar app* (ou use o botão em Perfil → Instalar app).
- **iPhone (Safari):** abra o link → botão Compartilhar ↑ → *Adicionar à Tela de Início*.

## Publicar uma atualização

1. Aumente a versão em `sw.js` (ex.: `const VERSION = 'evolua-v5'`) para os celulares baixarem a versão nova.
2. **GitHub Pages:** `git add -A`, `git commit -m "..."` e `git push` — o site atualiza sozinho em ~1 minuto.
3. **Netlify:** rode `python gerar-pacote.py` e arraste o `evolua-site.zip` na aba *Deploys* do projeto.

## Estrutura

```
index.html              página principal
manifest.webmanifest    dados do app instalável (nome, ícone, cores)
sw.js                   service worker (offline)
css/styles.css          visual
js/app.js               roteador e navegação
js/store.js             dados salvos no aparelho (localStorage)
js/calc.js              cálculos (calorias, macros, IMC, % gordura, 1RM)
js/domain.js            regras (próximo treino, recordes, totais)
js/ui.js, charts.js     componentes e gráficos
js/data/                exercícios, gerador de treino, alimentos, gerador de cardápio
js/views/               telas: onboarding, início, treino, sessão, dieta, evolução, perfil
icons/                  ícones do app
```

## Próximos passos possíveis
- Login e sincronização na nuvem (ex.: Supabase/Firebase) para usar o mesmo perfil em vários aparelhos.
- Área do personal trainer / nutricionista para acompanhar alunos.
- Fotos de progresso, lembretes por notificação, vídeos dos exercícios.
- Publicar nas lojas (Play Store via TWA/Bubblewrap, App Store via Capacitor).

---
As recomendações do app são estimativas e não substituem a orientação de profissionais de educação física e nutrição.
