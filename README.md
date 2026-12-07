<div align="center">

<img src="assets/images/image/82269e9ba960ed22/0c88b5633fac9e0d7afbcac01cc8f5db.jpg" alt="Banner da Kokoro Scans" width="100%" />

# 心 · Kokoro Scans

**Histórias que atravessam idiomas. Traduções feitas com dedicação.**

Comunidade independente de tradução de mangás para o português brasileiro.

[![Site oficial](https://img.shields.io/badge/Site_oficial-Kokoro_Scans-6366F1?style=for-the-badge&logo=vercel&logoColor=white)](https://kokoroscans.vercel.app/)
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

## 📁 Estrutura do projeto

```text
kokoro-scans/
├── assets/            # Imagens e Alpine.js
├── mangas/            # Páginas individuais dos projetos
├── index.html         # Página principal
├── mangas.json        # Catálogo de projetos
├── equipe.json        # Informações da equipe
├── faq.html           # Perguntas frequentes
├── dmca.html          # Informações de DMCA
├── politica.html      # Política de uso
├── parcerias.html     # Parcerias
├── vercel.json        # Configuração de hospedagem
└── README.md          # Documentação
```

## 🚀 Executando localmente

Extraia o projeto ou clone seu repositório. Abra um terminal na pasta que contém `index.html` e execute:

```bash
python -m http.server 8000
```

No Windows, também é possível usar `py -m http.server 8000`.

Acesse **[localhost:8000](http://localhost:8000)** no navegador.

> [!TIP]
> Use um servidor HTTP local em vez de abrir o HTML diretamente: o catálogo e a equipe são carregados de arquivos JSON. Algumas imagens e bibliotecas externas dependem de internet.

### Publicação na Vercel

1. Envie os arquivos para um repositório GitHub.
2. Importe o repositório na Vercel.
3. Escolha o preset **Other** e mantenha a raiz do projeto como diretório de publicação.
4. Não configure comando de build: o projeto é estático.
5. Faça o deploy e verifique o catálogo, imagens e links.

### Manutenção

| Arquivo | O que editar |
| --- | --- |
| `mangas.json` | Projetos, capítulos e status das traduções. |
| `equipe.json` | Nomes, avatares e funções dos membros. |
| `index.html` | Layout e informações da página inicial. |
| `mangas/` | Páginas individuais do catálogo. |

Ao adicionar um projeto, mantenha seu identificador `slug` consistente com a página correspondente.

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

## ⚖️ Aviso legal

Os direitos das obras pertencem aos respectivos autores e titulares. Este repositório contém o site institucional, não os arquivos dos capítulos. Consulte as páginas de [DMCA](dmca.html) e [política de uso](politica.html) para mais informações.

---

<div align="center">

<img src="assets/images/image/64f36817a74d8291/155-sem-t-tulo-20260730170652.png" width="80" alt="Logo Kokoro Scans" />

**心 · Kokoro Scans**

Feito por fãs, para fãs.

[Site oficial](https://kokoroscans.vercel.app/) · [Discord](https://discord.gg/xTHuFMCSbt)

</div>
