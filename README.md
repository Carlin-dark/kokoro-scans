<div align="center">

<img src="assets/images/image/82269e9ba960ed22/0c88b5633fac9e0d7afbcac01cc8f5db.jpg" alt="Banner da Kokoro Scans" width="100%" />

# 心 · Kokoro Scans

**Histórias que atravessam idiomas. Traduções feitas com dedicação.**

Comunidade independente de tradução de mangás para o português brasileiro.

[![Site oficial](https://img.shields.io/badge/Site_oficial-Kokoro_Scans-6366F1?style=for-the-badge&logo=vercel&logoColor=white)](https://kokoro-scans-jade.vercel.app/)
[![Discord](https://img.shields.io/badge/Discord-Comunidade-5865F2?style=for-the-badge&logo=discord&logoColor=white)](https://discord.gg/xTHuFMCSbt)
![Idioma](https://img.shields.io/badge/Idioma-PT--BR-2563EB?style=for-the-badge)

[Sobre](#-sobre-a-kokoro) · [Recursos](#-recursos-do-site) · [Tecnologias](#-tecnologias) · [Instalação](#-executando-localmente) · [Equipe](#-faça-parte-da-equipe)

</div>

---

## 🌸 Sobre a Kokoro

A **Kokoro Scans** é uma comunidade de fãs dedicada à tradução e revisão de mangás em português brasileiro. Nosso objetivo é aproximar leitores de novas histórias por meio de projetos realizados em colaboração.

Este repositório contém o código do site institucional da comunidade, com catálogo de projetos, informações sobre a equipe e canais de contato.

> [!NOTE]
> Esta versão foi reconstruída a partir dos arquivos públicos do site. Ela não contém capítulos de mangás nem um backend privado recuperado.

## ✨ Recursos do site

| Recurso | Descrição |
| :--- | :--- |
| 📚 **Catálogo** | Projetos, capas, sinopses, gêneros e status das traduções. |
| 🔎 **Busca e filtros** | Navegação pelo catálogo de mangás. |
| 👥 **Equipe** | Apresentação dos membros e suas funções. |
| 💬 **Comunidade** | Acesso ao Discord e informações de recrutamento. |
| 📱 **Interface responsiva** | Layout adaptável a celulares e computadores. |
| 📄 **Informações** | FAQ, parcerias, política de uso e DMCA. |

## 🛠 Tecnologias

<div align="center">

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Alpine.js](https://img.shields.io/badge/Alpine.js-77C1D2?style=for-the-badge&logo=alpinedotjs&logoColor=black)
![JSON](https://img.shields.io/badge/JSON-353540?style=for-the-badge&logo=json&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-111111?style=for-the-badge&logo=vercel&logoColor=white)

</div>

## 🤝 Faça parte da equipe

A comunidade reúne pessoas interessadas em tradução, revisão, limpeza, diagramação (typesetting) e controle de qualidade.

Para consultar vagas e informações de recrutamento, visite o site oficial ou entre no servidor do Discord.

<div align="center">

[![Participar da comunidade](https://img.shields.io/badge/Participar_da_comunidade-5865F2?style=for-the-badge&logo=discord&logoColor=white)](https://discord.gg/xTHuFMCSbt)

</div>

## 📌 Desenvolvimento futuro

- [ ] Revisar integralmente a versão reconstruída.
- [ ] Criar API pública para projetos e anúncios.
- [ ] Integrar o aplicativo Kokoro Mangá à comunidade.
- [ ] Configurar relatórios de problemas com backend e Discord.

## Integração com o MangaDex

### Leitor integrado

Os capítulos disponíveis da Kokoro Scans agora têm links “Ler no site” e “MangaDex”. A rota `/ler/{slug}/{chapterId}` usa a função `/api/leitura`, que valida o slug, UUID, obra e associação ao grupo a partir do feed filtrado antes de solicitar os dados temporários do MangaDex@Home. As páginas passam pela função `/api/pagina`, como exigido pelas regras de proteção contra hotlink do MangaDex. A função aceita somente slug, capítulo, índice e qualidade, valida novamente a associação ao grupo e obtém a URL temporária diretamente da API oficial. Não aceita URLs externas e não armazena imagens. O leitor usa o tema cinza escuro e dourado da página da obra, salva o progresso e as preferências no navegador e aceita `?pagina=N` para compartilhar uma posição.

Em Configurações, “Tocar nos lados da página para avançar ou voltar” pode ser ligado ou desligado. Com leitura da direita para a esquerda, o lado esquerdo avança e o direito volta; com leitura da esquerda para a direita, ocorre o inverso. No modo vertical, os toques laterais ficam inativos para preservar a rolagem.

Os testes locais cobrem os filtros da API e o proxy restrito. A integração real com MangaDex@Home, o comportamento em dispositivos móveis e a disponibilidade das imagens precisam ser conferidos em uma implantação com acesso à API. A Vercel limita a resposta das funções a 4,5 MB; o proxy rejeita imagens acima de 4,2 MB e o leitor mostra o link para o capítulo original no MangaDex. Cada página lida consome transferência de dados e uma invocação da função. Prefira a qualidade “Economia de dados” para reduzir esse custo.

O catálogo usa exclusivamente capítulos públicos, seguros, em `pt-br`, cujo relacionamento `scanlation_group` inclui a KokoroScans (`29c3077c-7a2c-4feb-bcf4-e02d65dfefd4`). A API consulta todas as páginas do feed, deduplica capítulos por obra, volume e número e consulta metadados das obras em lotes. Os cards dos projetos configurados abrem suas páginas HTML internas; os botões de leitura dos capítulos apontam para o MangaDex. Colaborações com o grupo são aceitas. Capítulos agendados ou indisponíveis não são mostrados. A página inicial não exibe uma seção de últimos lançamentos.

As Vercel Functions estão em `api/`: `/api/projetos`, `/api/lancamentos`, `/api/manga?id=UUID`, `/api/capitulos?manga=UUID` e `/api/capa?manga=UUID&arquivo=NOME`. A rota de capas entrega as imagens pelo próprio domínio, usando apenas arquivos obtidos do relacionamento `cover_art` do MangaDex. O módulo `api/_mangadex.js` centraliza configuração, consultas, filtros e cache. As respostas públicas usam o cache compartilhado da CDN da Vercel por cinco minutos, com atualização em segundo plano; capas ficam em cache por 24 horas. Metadados ficam em cache de processo por até 24 horas, e o navegador conserva a última resposta válida para falhas temporárias. O cache em memória é apenas uma otimização; o funcionamento não depende dele.

### Adicionar um projeto

1. Publique ao menos um capítulo seguro em português brasileiro no MangaDex com a KokoroScans entre os grupos responsáveis. A obra só entra no catálogo depois que uma página HTML individual for criada e cadastrada no JSON.
2. Copie o UUID da URL da obra no MangaDex, por exemplo `https://mangadex.org/title/UUID`.
3. Crie manualmente `mangas/nome-do-manga.html` a partir do modelo visual de uma página existente. Mantenha `<script src="manga-page.js" defer></script>` e use `<body data-manga-slug="nome-do-manga">`. Não cadastre capítulos no HTML; deixe `<div class="chapter-list" data-chapter-list></div>`.
4. Adicione um objeto ao `mangas.json` com `id` interno exclusivo, `mangadex_id`, `slug`, `pagina` (por exemplo `/mangas/nome-do-manga.html`), `status`, `titulo`, `sinopse` e `capa`. Campos opcionais podem conter `""`. O `slug` deve coincidir com `data-manga-slug` e o caminho de `pagina` deve existir. Assim que o arquivo e o JSON forem publicados, imagem, título e botão do card apontarão para a página interna, com URL limpa `/mangas/nome-do-manga`.
5. Defina `status` manualmente como `Ativo`, `Pausado`, `Concluído`, `Abandonado` ou `Em breve`. O status da obra original é independente e vem do MangaDex.
6. Para sinopse, escreva em `sinopse` o texto em português brasileiro. Se ficar vazio, será usada apenas `description["pt-br"]` do MangaDex. Se também não houver, o site exibirá uma mensagem de indisponibilidade. Não há tradução automática.

Exemplo de configuração:

```json
{
  "id": 8,
  "mangadex_id": "00000000-0000-0000-0000-000000000000",
  "slug": "nome-do-manga",
  "pagina": "/mangas/nome-do-manga.html",
  "status": "Ativo",
  "titulo": "",
  "sinopse": "",
  "capa": ""
}
```

`titulo` e `capa` são substituições opcionais. O campo `capa`, quando preenchido, deve ser uma URL HTTPS. Capítulos, volumes, datas, contagens e links de leitura não precisam ser mantidos no JSON. Depois da configuração inicial, capítulos novos aparecem sem editar arquivos nem fazer outro deploy, normalmente após cinco minutos de cache.

### Executar e conferir

Use `vercel dev` para testar as Functions localmente. Um servidor de arquivos estáticos não executa `/api/*`. Confira `/api/projetos`, `/api/lancamentos` e `/api/capitulos?manga=UUID`; depois abra a página inicial e uma página individual em um navegador. O projeto não requer banco de dados ou serviço pago.

Créditos dos metadados e capas: [MangaDex](https://mangadex.org/). A leitura ocorre no site do MangaDex; este projeto não baixa nem hospeda páginas dos capítulos.

## ⚖️ Aviso legal

Os direitos das obras pertencem aos respectivos autores e titulares. Este repositório contém o site institucional, não os arquivos dos capítulos. Consulte as páginas de [DMCA](dmca.html) e [política de uso](politica.html) para mais informações.

---

<div align="center">

<img src="assets/images/image/64f36817a74d8291/155-sem-t-tulo-20260730170652.png" width="80" alt="Logo Kokoro Scans" />

**心 · Kokoro Scans**

Feito por fãs, para fãs.

[Site oficial](https://kokoro-scans-jade.vercel.app/) · [Discord](https://discord.gg/xTHuFMCSbt)

</div>
