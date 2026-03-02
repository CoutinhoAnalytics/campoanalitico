# Documentação do Projeto - Campo Analítico

Esta documentação detalha a estrutura de pastas e arquivos do projeto `Site AI Studio 1`, explicando a responsabilidade de cada componente ("asset").

## Visão Geral

O projeto é uma aplicação web composta por três interfaces principais:
1.  **Landing Page (`index.html`)**: Página pública de apresentação.
2.  **Portal do Cliente (`portal.html`)**: Área restrita para clientes visualizarem relatórios.
3.  **Painel Administrativo (`admin.html`)**: Área de gestão para administradores.

## Estrutura de Arquivos e Pastas

### Raiz (`/`)
*   **`index.html`**: A página inicial do site. Contém a apresentação do produto e links para login.
*   **`portal.html`**: A interface do usuário logado (cliente/atleta). Onde ele acessa suas estatísticas.
*   **`admin.html`**: A interface de administração. Usada para gerenciar usuários ou criar relatórios oficiais.

### Pasta `assets/`
Esta pasta armazena todos os **recursos estáticos** e **lógicos** do site. É o coração da aplicação.

#### `assets/app.css`
*   **O que é**: Arquivo de estilos global.
*   **Importância**: Define a aparência visual do site (cores, fontes, espaçamentos) que não é coberta pelas classes utilitárias (Tailwind).

#### `assets/js` (JavaScript)
Contém toda a lógica de programação (o "cérebro" do site). Foi modularizado para facilitar a manutenção.

*   **`env.js`**:
    *   **Função**: Armazena variáveis de ambiente e configurações sensíveis ou globais, como chaves de API.
    *   **Importância**: Centraliza configurações para não ficarem espalhadas pelo código.

*   **`supabaseClient.js`**:
    *   **Função**: Configura e inicia a conexão com o **Supabase** (o banco de dados e sistema de autenticação).
    *   **Importância**: Permite que o site "converse" com o banco de dados.

*   **`landing.js`**:
    *   **Função**: Scripts específicos da página inicial (animações de menu, scroll do header, sliders).
    *   **Importância**: Garante a interatividade da página de apresentação sem carregar lógicas pesadas do sistema interno.

#### `assets/js/core`
Contém lógicas fundamentais que são compartilhadas por todo o sistema.

*   **`auth.js`**:
    *   **Função**: Gerencia login, logout, verificação de sessão e redirecionamentos.
    *   **Importância**: Garante a segurança, impedindo acessos não autorizados às páginas restritas.

*   **`db.js`**:
    *   **Função**: Funções auxiliares para buscar e salvar dados no banco.
    *   **Importância**: Abstrai a complexidade das consultas ao banco de dados, facilitando o uso nos outros módulos.

#### `assets/js/modules`
Contém a lógica de negócios específica de cada funcionalidade ("Feature").

*   **`scouting.js`**:
    *   **Função**: Módulo "Monte o seu Relatório". Gerencia o formulário de criação de relatórios de scouting, geração de preview e salvamento.
    *   **Importância**: É a lógica principal da ferramenta de criação de relatórios manuais.

*   **`portal.js`**:
    *   **Função**: Controla o que acontece na tela `portal.html` (carregar dados do usuário, exibir gráficos, listar relatórios disponíveis).

*   **`admin.js`**:
    *   **Função**: Lógica específica da tela de `admin.html` (gerenciar usuários, ver métricas do sistema).

*   **`opponent_analysis.js`**:
    *   **Função**: Módulo "Análise de Adversário". Responsável pelo Dashboard Interativo.
        *   **Importação**: Processa arquivos Excel (.xlsx) preservando a ordem original das colunas.
        *   **KPIs**: Calcula médias (Idade, Altura, Peso) utilizando algoritmos de parsing robusto para lidar com formatos mistos (texto/número/unidades).
        *   **Visualização**: Gera gráficos dinâmicos e filtráveis.
    *   **Importância**: Transforma dados brutos de scout em inteligência visual e acionável.
    *   **Status**: Funcionalidades de importação, cálculo e visualização validadas. Em refinamento para deploy.

---

## Resumo da Modularização

A arquitetura atual separa claramente:
1.  **Visual** (`html`, `css`)
2.  **Configuração** (`env.js`, `supabaseClient.js`)
3.  **Núcleo** (`core/` - Autenticação e Banco)
4.  **Funcionalidades** (`modules/` - Scouting, Portal, Admin)

84: Isso facilita a evolução do projeto: se você quiser mudar como o relatório é criado, mexe apenas em `scouting.js`. Se quiser mudar o login, mexe em `auth.js`.
85: 
86: ---
87: 
88: # Mapa de Navegação - Campo Analítico
89: 
90: Este documento descreve a estrutura de navegação do portal, suas seções principais e funcionalidades disponíveis.
91: 
92: ## 1. Tela Inicial (Portal Home)
93: O ponto de entrada do sistema, apresentando um menu visual com as principais áreas de atuação.
94: 
95: ### Seções
96: 1.  **Meus Relatórios** (`dashboard.js`)
97:     *   Acesso a dashboards de Business Intelligence (B.I.).
98:     *   Indicadores de performance e relatórios gerais.
99: 2.  **Monte o seu Relatório** (`build_report.js`)
100:     *   Ferramentas para construção de relatórios personalizados.
101:     *   Customização de visualizações.
102: 3.  **Clusterização e IA** (`ai_cluster.js`)
103:     *   Ferramentas de Inteligência Artificial.
104:     *   Mapeamento de similaridade de atletas.
105: 4.  **Análise Adversário** (`opponent_analysis.js`)
106:     *   **Dashboard de Equipe**: Análise detalhada de um time específico e seu elenco.
107:     *   **Panorama Geral (Global Dashboard)**: Comparativo agregado entre todas as equipes cadastradas.
108: 
109: ---
110: 
111: ## 2. Detalhe da Seção: Análise Adversário
112: Esta é a área focada na gestão de scout e monitoramento de equipes rivais.
113: 
114: ### A. Dashboard de Equipe (Team Dashboard)
115: Acessado ao clicar em uma equipe na lista.
116: *   **Header**: Informações principais (Nome, Escudo, Total Atletas, Temporada) e KPIs rápidos (Média Idade, Altura, Peso).
117: *   **Painel Esquerdo (Dados)**:
118:     *   **Elenco**: Upload de planilha Excel para atualizar estatísticas dos jogadores.
119:     *   **Partidas**: (Em breve) Upload de dados de jogos.
120:     *   **Torneio**: (Em breve) Estatísticas agregadas do campeonato.
121: *   **Painel Central (Visualização)**:
122:     *   **Configuração**: Seletor de Tipo de Gráfico (12 opções), Agrupamento (Jogador, Posição, etc.) e Métricas (X e Y).
123:     *   **Gráfico Dinâmico**: Visualização interativa dos dados selecionados.
124:     *   **Alternância de Visão**: Abas para "Equipe", "Partidas" e "Torneio".
125: 
126: ### B. Panorama Geral (Global Dashboard)
127: Visão consolidada de todo o banco de dados de adversários.
128: *   **Acesso**: Botão "Visão Geral" no topo da seção.
129: *   **KPIs Globais**: Cards no topo mostrando a média de Idade, Altura e Peso de **todos** os atletas do sistema.
130: *   **Gráfico Comparativo**: Permite cruzar dados entre equipes (ex: Média de Gols por Time).
131: *   **Modos de Cálculo**:
132:     *   **Média**: Divide os valores pelo número de atletas (ex: Média de Idade do Time).
133:     *   **Absoluto**: Soma total dos valores (ex: Total de Gols do Time).
134: *   **Tooltips Vistosos**: Ao passar o mouse, exibe métricas agregadas relevantes (Média Minutos, Idade, Qtd Atletas).
135: 
136: ---
137: 
138: ## 3. Fluxo de Navegação Visual
139: 
140: ```mermaid
141: graph TD
142:     A[Login] --> B[Portal Home]
143:     
144:     B --> C[Meus Relatórios]
145:     B --> D[Monte o seu Relatório]
146:     B --> E[IA & Clusterização]
147:     B --> F[Análise Adversário]
148:     
149:     F --> G[Lista de Equipes]
150:     G -->|Selecionar Equipe| H[Dashboard da Equipe]
151:     G -->|Clicar 'Visão Geral'| I[Global Dashboard]
152:     
153:     H --> J[Upload Elenco/Partidas]
154:     H --> K[Análise Gráfica]
155:     
156:     I --> L[Comparativo entre Times]
157:     I --> M[KPIs Globais]
158: ```
159: 
160: ## 4. Legenda de Ícones
161: *   <i data-lucide="layout-dashboard"></i> **Meus Relatórios**: Visualização de dados gerais.
162: *   <i data-lucide="pen-tool"></i> **Monte seu Relatório**: Editor e personalização.
163: *   <i data-lucide="brain-circuit"></i> **IA**: Algoritmos e inteligência.
164: *   <i data-lucide="swords"></i> **Análise Adversário**: Scout e monitoramento.
