<p align="center">
  <img src="./apps/landing/public/img/fotoheader/logo.png" alt="Logo Florável" height="68" />
  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
  <img src="./docs/logo-proa.png" alt="Logo Instituto PROA" height="68" />
</p>

<h1 align="center">🌸 Florável — Front-end &amp; Design System</h1>

<p align="center">
  <em>“Quando nasce um bebê, todos os olhares se voltam para ele. Mas quem olha para a mãe?”</em><br />
  Plataforma web e PWA de acolhimento perinatal e impacto corporativo ESG, desenvolvida no <strong>Instituto PROA</strong>.
</p>

<p align="center">
  <a href="https://www.floravel.com.br"><strong> Plataforma</strong></a> &nbsp;·&nbsp;
  <a href="https://mae.floravel.com.br"><strong> Espaço da Mãe</strong></a> &nbsp;·&nbsp;
  <a href="https://psicologo.floravel.com.br"><strong> Portal do Terapeuta</strong></a> &nbsp;·&nbsp;
  <a href="https://rh.floravel.com.br"><strong> Dashboard RH</strong></a> &nbsp;·&nbsp;
  <a href="https://linktr.ee/floraveloficial"><strong>🔗 Linktree</strong></a>
</p>

---

##  Índice

1. [ Portais & Canais](#-portais--canais)
2. [ Missão, Visão e Valores](#-missão-visão-e-valores)
3. [ O Problema & Os 3 Pilares](#-o-problema--os-3-pilares)
4. [ Design System](#-design-system)
5. [ Arquitetura do Front-end](#-arquitetura-do-front-end)
6. [ Estrutura de Pastas](#-estrutura-de-pastas)
7. [ Stack Tecnológica](#-stack-tecnológica)
8. [ Execução Local & Testes](#-execução-local--testes)
9. [ Equipe Florável](#-equipe-florável)
10. [ Agradecimentos](#-agradecimentos)

---

##  Portais & Canais

| Canal / Portal | Endereço | Descrição |
| :--- | :--- | :--- |
|  **Landing & Auth** | [www.floravel.com.br](https://www.floravel.com.br) | Apresentação, login unificado, cadastro e recuperação de senha |
|  **Espaço da Mãe (PWA)** | [mae.floravel.com.br](https://mae.floravel.com.br) | Diário emocional, triagem EPDS, rodas, Clube de Flores e cartas ao RH |
|  **Portal do Terapeuta** | [psicologo.floravel.com.br](https://psicologo.floravel.com.br) | Agenda, sala ao vivo, mães atendidas e selo CRP |
|  **Dashboard RH (B2B)** | [rh.floravel.com.br](https://rh.floravel.com.br) | Licenças corporativas, cartas das mães e relatórios K-Anonimato ($K \ge 5$) |
|  **API Back-end** | [floravel-backend-api](https://github.com/floravelprojeto/floravel-backend-api) | Núcleo RESTful em Java 21 + Spring Boot |
|  **Redes Oficiais** | [Linktree](https://linktr.ee/floraveloficial) · [Instagram](https://www.instagram.com/floravel_oficial/) · [LinkedIn](https://www.linkedin.com/company/flor%C3%A1vel/) | Comunidade Florável |

---

##  Missão, Visão e Valores

* ** Missão:** Acolher gestantes e puérperas com escuta qualificada, ferramentas acessíveis e conexão segura com psicólogas verificadas pelo CRP.
* ** Visão:** Tornar o cuidado emocional materno um padrão acessível no Brasil, unindo famílias, especialistas e empresas (ESG).
* ** Valores:** Acolhimento sem julgamentos · Ética clínica e sigilo (CFP & LGPD) · Acessibilidade real · Zero robô terapeuta · Transparência.

---

##  O Problema & Os 3 Pilares

Na gestação e no puerpério, **todos olham para o bebê, mas quase ninguém olha para a mãe**. Em entrevista com nossa persona, ela relatou ter ido ao hospital várias vezes passando mal e ouvindo que *"era só da gravidez"* — até descobrir, na terceira ida, que estava com COVID-19.

No **Instituto PROA**, validamos essa dor em campo:
* ** 150 mães ouvidas:** relataram solidão, medo de julgamento e barreiras financeiras.
* ** Psicólogo entrevistado:** Validou a ideia do produto e ajudou na construção de novas features**.

### Os 3 Pilares
* ** Acolher:** Espaço seguro com conteúdos confiáveis, denúncias e cartas corporativas ao RH.
* ** Perceber:** Diário emocional, mapa de humor e triagem EPDS com rota imediata para **CVV 188 / SAMU 192**.
* ** Conectar:** Rodas de conversa, comunidade, Clube de Flores e conexão direta com psicólogas (CRP ativo).

---

##  Design System

Camada visual centralizada em [`packages/shared/src/styles/floravel-ui.css`](./packages/shared/src/styles/floravel-ui.css) e compartilhada pelos 4 portais com contraste WCAG AA.

### Paleta de Cores

| Token | Hex | Uso |
| :--- | :--- | :--- |
| `--fl-canvas` | `#FCF7F9` | Fundo principal rosado suave |
| `--fl-paper` | `#FFFDFC` | Cards e modais |
| `--fl-linen` | `#F5ECE3` | Superfície quente secundária |
| `--fl-blush` / `--fl-blush-deep` | `#F4DDE5` · `#E8A9BB` | Destaques afetivos da marca |
| `--fl-forest` / `--fl-forest-deep` | `#294D33` · `#1F3A27` | Ações primárias e títulos |
| `--fl-ink` / `--fl-ink-soft` | `#2B2829` · `#5A5254` | Tipografia em alto contraste |
| `--color-warning` / `--color-error` | `#B07D48` · `#9A3D4C` | Alertas em areia e erros em rosa vinho |

### Tipografia, Componentes & Acessibilidade
* **Fontes:** `Fraunces` (títulos editoriais acolhedores) + `DM Sans` / `Plus Jakarta Sans` (formulários e leitura).
* **Geometria:** controles com raio `10px`, cards `14px`, painéis `18px` e sombras suaves em verde botânico.
* **Acessibilidade & PWA:** ajuste de fonte (`A-`/`A+`), filtros de daltonismo, guia de leitura, **Ouvir Tela**, respeito a `prefers-reduced-motion` e **PWA instalável** (`apps/mae` e `apps/psicologo`).

---

##  Arquitetura do Front-end

```mermaid
flowchart LR
    U["Usuárias"] --> L["Landing & Auth\n(www.floravel.com.br)"]
    L -->|"Login único + #auth=JWT"| M["Espaço da Mãe (PWA)"]
    L -->|"Login único + #auth=JWT"| P["Portal Terapeuta"]
    L -->|"Login único + #auth=JWT"| R["Dashboard RH (B2B)"]
    M & P & R & L -->|"/api-backend/* (HTTPS Proxy)"| API["API Back-end\n(AWS EC2)"]
```

* **Monorepo (`npm workspaces`):** 4 apps independentes na Vercel Edge compartilhando `@floravel/shared`.
* **SSO Cross-Domain:** login centralizado na Landing; o redirecionamento transfere a sessão via `#auth=...` e limpa o hash imediatamente da URL.
* **Proxy Reverso HTTPS:** os `vercel.json` encaminham `/api-backend/*` para a API na nuvem, evitando *Mixed Content* no navegador.

---

##  Estrutura de Pastas

```text
Froravel-Front/
├── apps/
│   ├── landing/       # Landing institucional, Login, Cadastro e Recuperação de senha
│   ├── mae/           # Espaço da Mãe (PWA): Diário, EPDS, Lojinha de Flores, Carta ao RH
│   ├── psicologo/     # Portal do Terapeuta (PWA): Agenda, Sala ao Vivo, Mães Atendidas
│   └── rh/            # Dashboard Corporativo B2B: Licenças, Cartas das Mães, K-Anonimato
├── packages/
│   └── shared/        # appLinks.js (rotas/API) + floravel-ui.css (Design System)
├── docs/equipe/       # Fotos da equipe
├── scripts/           # Automação de build/deploy
└── package.json       # Scripts globais do monorepo
```

---

##  Stack Tecnológica

**Front-end & UI**  
<img src="https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19" /> <img src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" /> <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" /> <img src="https://img.shields.io/badge/JavaScript_ES2023-F7DF1E?style=flat-square&logo=javascript&logoColor=black" alt="JavaScript" /> <img src="https://img.shields.io/badge/PWA_(Workbox)-5A0FC8?style=flat-square&logo=pwa&logoColor=white" alt="PWA" />

**Testes & Qualidade**  
<img src="https://img.shields.io/badge/Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white" alt="Vitest" /> <img src="https://img.shields.io/badge/Testing_Library-E33332?style=flat-square&logo=testinglibrary&logoColor=white" alt="Testing Library" /> <img src="https://img.shields.io/badge/ESLint-4B32C3?style=flat-square&logo=eslint&logoColor=white" alt="ESLint" />

**Cloud & DNS**  
<img src="https://img.shields.io/badge/Vercel_Edge-000000?style=flat-square&logo=vercel&logoColor=white" alt="Vercel" /> <img src="https://img.shields.io/badge/Registro.br_(DNS_%2B_SSL)-1F3A27?style=flat-square&logo=cloudflare&logoColor=white" alt="DNS" />

**Versionamento & Segurança**  
<img src="https://img.shields.io/badge/Git-F05032?style=flat-square&logo=git&logoColor=white" alt="Git" /> <img src="https://img.shields.io/badge/GitHub_Actions-2088FF?style=flat-square&logo=githubactions&logoColor=white" alt="GitHub Actions" /> <img src="https://img.shields.io/badge/Pre--Commit_Anti--Segredos-B91C1C?style=flat-square&logo=git&logoColor=white" alt="Pre-Commit" />

---

##  Execução Local & Testes

**Pré-requisitos:** Node.js `>= 20` e npm `>= 10`

```bash
npm install             # Instala dependências do monorepo
npm run dev:landing     # Landing  -> http://localhost:5173
npm run dev:mae         # Mãe      -> http://localhost:5174
npm run dev:psicologo   # Terapeuta-> http://localhost:5175
npm run dev:rh          # RH B2B   -> http://localhost:5176
npm run build:all       # Build de produção dos 4 portais
npm run test:all        # Suíte de testes (Vitest)
```

---

##  Equipe Florável

<table align="center">
  <tr>
    <td align="center" width="200">
      <img src="./docs/equipe/daniel.jpg" width="115" height="115" alt="Daniel Expedito" /><br />
      <strong>Daniel Expedito</strong><br />
      <sub>Desenvolvedor / IA</sub><br />
      <a href="https://www.linkedin.com/in/daniel-expedito/">LinkedIn</a>
    </td>
    <td align="center" width="200">
      <img src="./docs/equipe/luiz.jpg" width="115" height="115" alt="Luiz Gonzaga" /><br />
      <strong>Luiz Gonzaga</strong><br />
      <sub>Desenvolvedor / UX &amp; UI</sub><br />
      <a href="https://www.linkedin.com/in/luiz-filho-dev/">LinkedIn</a>
    </td>
    <td align="center" width="200">
      <img src="./docs/equipe/maria.jpg" width="115" height="115" alt="Maria Rene" /><br />
      <strong>Maria Rene</strong><br />
      <sub>Desenvolvedora</sub><br />
      <a href="https://www.linkedin.com/in/mariaborda">LinkedIn</a>
    </td>
    <td align="center" width="200">
      <img src="./docs/equipe/gabriela.jpg" width="115" height="115" alt="Gabriela Glicelio" /><br />
      <strong>Gabriela Glicelio</strong><br />
      <sub>Documentarista &amp; Financeiro</sub><br />
      <a href="https://www.linkedin.com/in/gabriela-glicerio">LinkedIn</a>
    </td>
  </tr>
  <tr>
    <td align="center" width="200">
      <img src="./docs/equipe/adrielly.jpg" width="115" height="115" alt="Adrielly Soares" /><br />
      <strong>Adrielly Soares</strong><br />
      <sub>Product Owner (P.O.)</sub><br />
      <a href="https://www.linkedin.com/in/adrielly-soares/">LinkedIn</a>
    </td>
    <td align="center" width="200">
      <img src="./docs/equipe/gustavo.jpg" width="115" height="115" alt="Gustavo Kazuhiro" /><br />
      <strong>Gustavo Kazuhiro</strong><br />
      <sub>Desenvolvedor</sub><br />
      <a href="https://www.linkedin.com/in/gustavoaragaki">LinkedIn</a>
    </td>
    <td align="center" width="200">
      <img src="./docs/equipe/victor.png" width="115" height="115" alt="Victor" /><br />
      <strong>Victor</strong><br />
      <sub>Scrum Master</sub><br />
      <a href="https://www.linkedin.com/in/vitelasmarques/">LinkedIn</a>
    </td>
    <td align="center" width="200">
      <img src="./docs/equipe/gabriel.jpg" width="115" height="115" alt="Gabriel" /><br />
      <strong>Gabriel</strong><br />
      <sub>Desenvolvedor</sub><br />
      <a href="https://www.linkedin.com/in/gabrielazevedo02/">LinkedIn</a>
    </td>
  </tr>
</table>

---

##  Agradecimentos

Mais do que um projeto de tecnologia, o **Florável** marcou um dos momentos mais especiais da nossa trajetória no **Instituto PROA**.

### À Nossa Equipe & À Turma 5 (Equipe 5)
* **Aos 8 integrantes da Florável:** **Daniel Expedito**, **Luiz Gonzaga**, **Maria Rene**, **Gabriela Glicelio**, **Adrielly Soares**, **Gustavo Kazuhiro**, **Victor** e **Gabriel** — obrigado por nunca soltarem a mão um do outro nos momentos de pressão e por acreditarem desde o primeiro dia que podíamos criar algo com propósito real.
* **À Equipe 5 e à Turma 5 de Java:** gratidão a todos os colegas por cada troca entre equipes, pelas dicas quando o código travava e por tornarem nossa jornada mais leve e acolhedora.

### Ao Corpo Docente
* **Gabriel Augusto** *(Professor da Turma 5 de Java)* — obrigado por cada ensinamento, paciência e dica que nos destravou e nos fez crescer como profissionais e pessoas.
* **Débora** — obrigado por acreditar no projeto, ajudar no **pitch** e viabilizar as **aulas de AWS** que levaram a Florável para a nuvem.
* **Aurora** *(Professora de Comunicação)* — obrigado pelo cuidado com nossos currículos e por nos ensinar a comunicar nossa história com verdade.
* **Cláudia** *(Professora de Projeto)* — obrigado pela condução humana e organizada até a entrega final no **Demo Day**.
* **Bigode** (Mentor) — obrigado pelas diversas calls e dicas que foram extremamente importante para a construção do projeto e forma como moldamos ele.
> *Levaremos o aprendizado e o orgulho de ter vivido essa jornada no **Instituto PROA** para toda a vida.* 🌸💚
