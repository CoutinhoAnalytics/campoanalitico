# Documentação Técnica: Ecossistema Scouting Prime
*Campo Analítico - Inteligência Competitiva de Elite*

## 1. Visão Geral do Produto
O Módulo **Scouting Prime** é a solução definitiva do Campo Analítico para gestão de dados de atletas. Ele foi desenhado para transcender o conceito de "banco de dados" e atuar como um **motor de decisão**, combinando a granularidade da coleta de dados com a clareza da visualização determinística.

### Diferenciais Competitivos
*   **Centralização Absoluta**: Imagens, dados físicos, técnicos, táticos e observações subjetivas em um único "Dossiê".
*   **Inteligência Híbrida**: Aceita input manual (scout no estádio) e importação em lote (Excel/API), normalizando tudo para uma escala comum.
*   **Narrativa Visual**: Transforma planilhas frias em *storytelling* visual (Radares, Mapas de Calor, Traits).

---

## 2. Arquitetura de Dados ("Deep Data")

O sistema rastreia e processa mais de **90 métricas individuais** para cada atleta. Todos os dados quantitativos são automaticamente normalizados para **per 90 minutes** (P90) para permitir comparações justas entre atletas com minutagens diferentes.

### 2.1. Catálogo Completo de Métricas

#### I. Identificação & Físico
*Dados imutáveis ou de longo prazo.*
1.  **Bio**: Idade, Altura (cm), Peso (kg), Nacionalidade.
2.  **Contexto**: Posição Primária, Posições Secundárias, Pé Preferido.
3.  **Mídia**: Foto do Atleta e Escudo do Time.

#### II. Finalização (The End Product)
*Métricas de impacto no placar.*
*   **Gols** (`goals`) / Gols de Cabeça (`header_goals`)
*   **xG** (Expected Goals - via import)
*   **Assistências** (`assists`)
*   **Chutes** (`shots`) / no Gol (`shots_on_target`) / Fora (`shots_off`)
*   **% Pontaria** (`shots_on_target_pct`)
*   **Chances Criadas** (`chances_created`)
*   **Grandes Chances Perdidas** / Convertidas (`goal_chances`)

#### III. Passe & Construção
*Métricas de progressão e volume de jogo.*
*   **Passes Totais** (`passes`) / % Acerto (`passes_succ_pct`)
*   **Passes Progressivos** (`prog_passes`): Passes que avançam o time significativamente em direção ao gol.
*   **Passes Chave** (`key_passes`): O último passe antes da finalização.
*   **Passes para o Terço Final** (`passes_final_third`)
*   **Passes para a Área** (`passes_box`) / Cruzamentos (`crosses`)
*   **Passes Longos** (`long_passes`) / Super Longos (`super_long_passes`)

#### IV. Drible & 1v1 Ofensivo
*Métricas de quebra de linhas e retenção.*
*   **Dribles Totais** (`dribbles`) / % Sucesso (`dribbles_succ_pct`)
*   **Dribles no Terço Final** (`dribbles_final_third`)
*   **Conduções Progressivas** (`entries_final_third_carry`)
*   **Faltas Sofridas** (`fouls_suffered`)
*   **Perdas de Posse** (`ball_lost` / `ind_losses`): Perdas não forçadas ou desarmes sofridos.

#### V. Defesa & Pressão
*Métricas de recuperação e solidez.*
*   **Duelos Defensivos** (`def_duels`) / % Vencidos (`def_duels_succ_pct`)
*   **Duelos Aéreos** (`aerial_duels`) / % Vencidos (`aerial_duels_succ_pct`)
*   **Desarmes** (`tackles`) / Interceptações (`interceptions`)
*   **Recuperações de Bola** (`ball_recoveries`): No campo de defesa vs ataque.
*   **Ações Defensivas Totais** (`total_actions`)

---

## 3. Funcionalidades de Análise

### 3.1. Inteligência Comparativa (5-Way Comparison)
Ferramenta para "Gap Analysis" e tomada de decisão em contratações.
*   **Capacidade**: Compare o Relatório Atual vs 4 Outros Atletas (Base ou Mercado).
*   **Visualização**:
    *   *Radar Sobreposto*: Identifica rapidamente a dominância em cada pilar (Técnico, Físico, Tático).
    *   *Tabela Delta*: Mostra a diferença percentual métrica a métrica (ex: "+15% em Duelos Aéreos").

### 3.2. Mapa de Calor Inferido (Tactical Heatmap)
Como o sistema opera muitas vezes sem dados de GPS/XY, utilizamos um algoritmo de **Inferência Posicional**.
*   **Lógica**: Baseado na *Função Tática* selecionada (ex: "Ala Ofensivo" vs "Lateral Defensivo"), o sistema projeta as zonas de calor esperadas.
*   **Output**: Visualização de "Pontos Quentes" no campo que contextualizam onde o atleta deve atuar.

### 3.3. Score Geral Ponderado (Weighted Algorithm)
O "Overall" (0-100) não é uma média simples. Ele respeita a **especificidade da posição**.

| Posição Macro | Peso Crítico (2.0x) | Peso Alto (1.5x) | Peso Baixo (0.5x) |
| :--- | :--- | :--- | :--- |
| **Zagueiro** | Defesa | Passes Curtos | Finalização |
| **Volante** | Passes / Defesa | Condução | Dribles |
| **Meia** | Passes / Criação | Dribles | Defesa |
| **Ponta** | Dribles / 1v1 | Finalização | Defesa Aérea |
| **Atacante** | Finalização | Jogo Aéreo | Desarmes |

---

## 4. Sistema de "Traits" (Perfis de Jogo)

O sistema analisa os dados e atribui automaticamente "medalhas" ou "alertas" baseados em regras determinísticas (Thresholds).

### Perfis de Defesa
*   🛡️ **Muro Defensivo**: Duelos Defensivos > 70% E Aéreos > 65%.
*   ✈️ **Dominante Aéreo**: Duelos Aéreos > 75%.
*   🔒 **Lockdown**: Desarmes P90 > 4.5 E % Sucesso > 60%.

### Perfis de Construção
*   🧠 **Playmaker Central**: Passes Chave > 0.8 P90 E Ações de Criação > 3.0.
*   🎯 **Distribuidor de Elite**: Passes Longos > 60% Acerto E Volume > 4.0 P90.
*   ⚡ **Progressor em Condução**: Entradas no Terço Final (Condução) > 3.0 P90.

### Perfis de Ataque
*   🔫 **Finalizador Letal**: Conversão de Chances > 20% E Gols P90 > 0.4.
*   🌪️ **Driblador do Caos**: Dribles Certos > 4.0 P90 E % Sucesso > 55%.
*   🦊 **Fox in the Box**: Toques na Área > 5.0 P90.

### Alertas de Risco (Red Flags)
*   🚩 **Passivo**: Participação em Ações < 40 P90 (para Meias/Volantes).
*   🚩 **Desperdiçador**: Perdas de Posse > 12 P90.
*   🚩 **Vulnerável**: % Duelos Defensivos < 45% (para Defensores).

---

## 5. Exportação e Compartilhamento

### Dossiê PDF (Print-Ready)
O módulo gera um documento A4 profissional de 3 páginas:
1.  **Capa**: Foto, Resumo de Traits, Radar Principal e Score.
2.  **Dados**: Grades completas de métricas (Absolutas e P90).
3.  **Contexto**: Glossário, Observações do Scout e Mapa de Calor.

### Excel Interoperability
*   **Import**: Aceita planilhas `.xlsx` formatadas para migração de bancos de dados legados.
*   **Export**: Permite baixar os dados crus para auditoria ou uso em BI externo (PowerBI/Tableau).

---

*Documentação atualizada em: 17/01/2026 - Versão Scouting Prime 2.0*
