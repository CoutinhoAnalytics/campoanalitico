# 🔐 Política de Governança, Segurança e Privacidade de Dados
**Campo Analítico – Intelligence Platform**

---

## 1. Introdução e Objetivos

Este documento estabelece as diretrizes de **Governança de Dados** e **Controle de Acesso** da plataforma Campo Analítico. O objetivo primordial é garantir a confidencialidade, integridade e disponibilidade das informações estratégicas de nossos clientes (clubes, atletas e comissões técnicas), em conformidade com as melhores práticas de segurança da informação e a Lei Geral de Proteção de Dados (LGPD).

A arquitetura de segurança foi desenhada sob o princípio do **Privilégio Mínimo** (Least Privilege), onde cada usuário possui acesso estritamente necessário para desempenhar suas funções.

---

## 2. Arquitetura de Segurança (Row Level Security)

A segurança da plataforma não depende apenas da interface visual (frontend), mas é garantida no **nível do dado** (Banco de Dados). Utilizamos a tecnologia **RLS (Row Level Security)** do PostgreSQL/Supabase.

### Como funciona (Analogia Executiva)
Imagine um prédio comercial (O Banco de Dados) com várias salas (Tabelas).
*   **Segurança Tradicional:** O crachá libera a entrada no prédio. Uma vez dentro, você pode tentar abrir qualquer porta.
*   **Segurança RLS (Nossa Abordagem):** O crachá do usuário contém digitalmente suas permissões. Ao tentar girar a maçaneta de uma sala (ler um dado), a própria porta verifica: *"Este crachá pertence ao dono desta sala?"*. Se não, a porta nem sequer sabe que a sala existe.

Isso garante que, mesmo em caso de falha na aplicação web, os dados permanecem inacessíveis a usuários não autorizados.

---

## 3. Matriz de Controle de Acesso (RBAC)

O modelo **RBAC (Role-Based Access Control)** define três perfis hierárquicos de operação:

### 👑 1. ADMIN (Administrador do Sistema)
**Perfil:** Equipe interna do Campo Analítico ou Diretor de Tecnologia do Clube.
*   **Responsabilidade:** Governança global da conta e manutenção.
*   **Permissões:** 
    *   Acesso irrestrito a todos os dados da organização.
    *   Criação, edição e exclusão de usuários (Gestores e Usuários Finais).
    *   Gestão de assinaturas e configurações do sistema.
    *   Auditoria de logs de acesso.

### 💼 2. GESTOR (Comissão Técnica / Head de Análise)
**Perfil:** Analista de Desempenho, Treinador, Coordenador.
*   **Responsabilidade:** Inteligência tática e distribuição de informação.
*   **Permissões:**
    *   **Upload e Gestão de Dados:** Pode carregar relatórios, vídeos e scouts.
    *   **Distribuição:** Decide *quem* pode ver *qual* relatório. (Ex: "O relatório do jogo X vai apenas para os Defensores").
    *   **Visualização:** Acesso total aos relatórios e dashboards analíticos.
    *   **Restrição:** Não pode excluir a conta da organização ou acessar dados financeiros/administrativos sensíveis (se houver).

### 👤 3. USUÁRIO (Consumidor Final / Atleta)
**Perfil:** Jogador, Scout de Campo, Membro auxiliar.
*   **Responsabilidade:** Consumo de informação para tomada de decisão individual.
*   **Permissões:**
    *   **Leitura Estrita:** Visualiza **apenas** os relatórios e dashboards explicitamente compartilhados com ele pelo Gestor.
    *   **Dados Pessoais:** Pode visualizar e editar apenas seus próprios dados de perfil (foto, senha).
    *   **Restrição:** Não consegue ver dados de outros atletas (salvo se compartilhado coletivamente), não consegue subir arquivos ou alterar configurações.

---

## 4. Fluxo de Dados e Privacidade

### 4.1. Isolamento (Multi-Tenancy)
O sistema foi preparado para operar em ambiente com múltiplos clientes/clubes. Um usuário do "Clube A" jamais terá acesso técnico aos dados do "Clube B". O isolamento é forçado pelo ID da Organização na raiz de cada transação no banco de dados.

### 4.2. Tratamento de Dados Sensíveis
*   **Senhas:** Armazenadas com criptografia de ponta (Hash bcrypt). Ninguém da equipe Campo Analítico tem acesso à senha original do usuário.
*   **Tráfego:** Toda comunicação entre o dispositivo d usuário e nossos servidores é criptografada via SSL/TLS (HTTPS).

---

## 5. Auditoria e Monitoramento

Para fins de governança, o sistema mantém registros (logs) das principais operações críticas:
*   Quem criou/excluiu um usuário e quando.
*   Quem fez upload de novos relatórios.
*   Tentativas falhas de login (para prevenção de ataques de força bruta).

---

**Documento aprovado para implementação técnica em:** 13/01/2026.
**Status:** Em implementação.
