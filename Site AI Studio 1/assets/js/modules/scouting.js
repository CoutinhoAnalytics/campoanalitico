// =========================================================
// MÓDULO: MONTE O SEU RELATÓRIO (SCOUTING)
// =========================================================
// Configuração (Schema)
const POSITIONS_LIST = [
    "Goleiro", "Zagueiro Central", "Zagueiro Central Direito", "Zagueiro Central Esquerdo",
    "Lateral Direito", "Lateral Esquerdo", "Ala Direito", "Ala Esquerdo",
    "Meia Central Defensivo", "Meia Direito Defensivo", "Meia Esquerdo Defensivo",
    "Meia Central", "Meia Direito", "Meia Esquerdo", "Meia Direito Central Defensivo", "Meia Esquerdo Central Defensivo",
    "Meia Atacante", "Meia Direito Ofensivo", "Meia Esquerdo Ofensivo", "Meia Direito Central Ofensivo", "Meia Esquerdo Central Ofensivo",
    "Atacante Central Direito", "Atacante Central Esquerdo", "Centro Avante"
];

const REPORT_SCHEMA = {
    "Identificacao": [
        { id: "player_name", label: "Jogador", type: "text", width: "full" },
        { id: "team_name", label: "Time", type: "text", width: "half" },
        { id: "shirt_number", label: "№ Camisa", type: "number", width: "half" },
        { id: "preferred_position", label: "Posição Preferida", type: "select", options: POSITIONS_LIST, width: "half" },
        { id: "secondary_positions", label: "Posições Secundárias", type: "multiselect", options: POSITIONS_LIST, width: "half" },
        { id: "nationality", label: "Nacionalidade", type: "text", width: "half" },
        { id: "player_img", label: "Imagem do Atleta", type: "file", width: "half" },
        { id: "team_img", label: "Imagem do Time", type: "file", width: "half" }
    ],
    "Fisico": [
        { id: "age", label: "Idade", type: "number" },
        { id: "height", label: "Altura (cm)", type: "number" },
        { id: "weight", label: "Peso (kg)", type: "number" }
    ],
    "Geral": [
        { id: "minutes_played", label: "Minutos jogados", type: "number" },
        { id: "matches_played", label: "Partidas jogadas", type: "number" },
        { id: "yellow_cards", label: "Cartões amarelos", type: "number" },
        { id: "red_cards", label: "Cartões vermelhos", type: "number" },
        { id: "fouls", label: "Faltas", type: "number" },
        { id: "fouls_suffered", label: "Faltas sofridas", type: "number" },
        { id: "offsides", label: "Impedimentos", type: "number" }
    ],
    "Finalizacao": [
        { id: "goals", label: "Gols", type: "number" },
        { id: "shots", label: "Chutes", type: "number" },
        { id: "shots_on_goal", label: "Chutes no gol", type: "number" },
        { id: "shots_on_target_pct", label: "% Chutes no gol", type: "number" },
        { id: "shots_off", label: "Chutes fora", type: "number" },
        { id: "shots_blocked", label: "Finalizações bloqueadas", type: "number" },
        { id: "shots_post", label: "Tiros na trave", type: "number" },
        { id: "header_goals", label: "Gols de cabeça", type: "number" },
        { id: "goal_chances", label: "Chances de gol", type: "number" },
        { id: "goal_chances_succ", label: "Chances com sucesso", type: "number" },
        { id: "goal_chances_succ_pct", label: "% Chances com sucesso", type: "number" },
        { id: "chances_created", label: "Chances criadas", type: "number" },
        { id: "attack_participation", label: "Participação em ataques de pontuação", type: "number" }
    ],
    "Passes": [
        { id: "assists", label: "Assistências", type: "number" },
        { id: "passes", label: "Passes", type: "number" },
        { id: "passes_succ", label: "Passes precisos", type: "number" },
        { id: "passes_succ_pct", label: "% Passes precisos", type: "number" },
        { id: "key_passes", label: "Passes chave", type: "number" },
        { id: "key_passes_succ", label: "Passes chave precisos", type: "number" },
        { id: "key_passes_succ_pct", label: "% Passes chave precisos", type: "number" },
        { id: "crosses", label: "Cruzamentos", type: "number" },
        { id: "crosses_succ", label: "Cruzamentos precisos", type: "number" },
        { id: "crosses_succ_pct", label: "% Cruzamentos precisos", type: "number" },
        { id: "prog_passes", label: "Passes progressivos", type: "number" },
        { id: "prog_passes_succ", label: "Passes progressivos precisos", type: "number" },
        { id: "prog_passes_succ_pct", label: "% Passes progressivos precisos", type: "number" },
        { id: "prog_open_passes", label: "Progressive open passes", type: "number" },
        { id: "long_passes", label: "Passes longos", type: "number" },
        { id: "long_passes_succ", label: "Passes longos precisos", type: "number" },
        { id: "long_passes_succ_pct", label: "% Passes longos precisos", type: "number" },
        { id: "super_long_passes", label: "Passes super longos", type: "number" },
        { id: "super_long_passes_succ", label: "Passes super longos precisos", type: "number" },
        { id: "super_long_passes_succ_pct", label: "% Passes super longos precisos", type: "number" },
        { id: "passes_final_third", label: "Passes para o terço final", type: "number" },
        { id: "fwd_passes_final_third_succ", label: "Passes frente terço final precisos", type: "number" },
        { id: "fwd_passes_final_third_succ_pct", label: "% Passes frente terço final precisos", type: "number" },
        { id: "passes_box", label: "Passes dentro da área", type: "number" },
        { id: "passes_box_succ", label: "Passes dentro da área precisos", type: "number" },
        { id: "passes_box_succ_pct", label: "% Passes dentro da área precisos", type: "number" },
        { id: "passes_finish", label: "Passes para finalização", type: "number" }
    ],
    "Fase Ofensiva": [
        { id: "dribbles", label: "Dribles", type: "number" },
        { id: "dribbles_succ", label: "Dribles bem sucedidos", type: "number" },
        { id: "dribbles_succ_pct", label: "% Dribles com sucesso", type: "number" },
        { id: "dribbles_fail", label: "Dribles sem êxito", type: "number" },
        { id: "dribbles_final_third", label: "Dribles no último terço", type: "number" },
        { id: "dribbles_final_third_succ", label: "Dribles no último terço com sucesso", type: "number" },
        { id: "dribbles_final_third_succ_pct", label: "% Dribles último terço sucesso", type: "number" },
        { id: "ball_lost", label: "Bolas perdidas", type: "number" },
        { id: "ball_lost_own", label: "Bolas perdidas no próprio campo", type: "number" },
        { id: "ball_lost_pass", label: "Bolas perdidas após passes", type: "number" },
        { id: "ind_losses", label: "Perdas individuais", type: "number" },
        { id: "bad_control", label: "Controle de bola ruim", type: "number" },
        { id: "goal_mistakes", label: "Falhas em gols", type: "number" },
        { id: "severe_errors", label: "Erros graves", type: "number" },
        { id: "entries_final_third", label: "Entradas no terço final", type: "number" },
        { id: "entries_final_third_pass", label: "Entradas no terço final (passe)", type: "number" },
        { id: "entries_final_third_pass_pct", label: "% Entradas terço final (passe)", type: "number" },
        { id: "entries_final_third_carry", label: "Entradas no terço final (condução)", type: "number" },
        { id: "entries_final_third_carry_pct", label: "% Entradas terço final (condução)", type: "number" },
        { id: "actions_opp_area", label: "Ações na área adv.", type: "number" },
        { id: "actions_opp_area_succ", label: "Ações na área adv. bem-sucedidas", type: "number" },
        { id: "actions_opp_box_succ_pct", label: "% Ações na caixa adv. bem-sucedidas", type: "number" }
    ],
    "Fase Defensiva": [
        { id: "total_actions", label: "Ações totais", type: "number" },
        { id: "actions_succ", label: "Ações com sucesso", type: "number" },
        { id: "actions_succ_pct", label: "% Ações com sucesso", type: "number" },
        { id: "actions_fail", label: "Ações mal sucedidas", type: "number" },
        { id: "challenges", label: "Desafios (Duelos Totais)", type: "number" },
        { id: "challenges_won", label: "Desafios vencidos", type: "number" },
        { id: "challenges_won_pct", label: "% Desafios vencidos", type: "number" },
        { id: "challenges_lost", label: "Desafios mal sucedidos", type: "number" },
        { id: "def_duels", label: "Disputas na defesa", type: "number" },
        { id: "def_duels_succ", label: "Disputas defensivas com sucesso", type: "number" },
        { id: "def_duels_succ_pct", label: "% Disputas defensivas ganhas", type: "number" },
        { id: "att_duels", label: "Disputas no ataque", type: "number" },
        { id: "att_duels_succ", label: "Disputas ofensivas com sucesso", type: "number" },
        { id: "att_duels_succ_pct", label: "% Disputas ofensivas ganhas", type: "number" },
        { id: "aerial_duels", label: "Disputas aéreas", type: "number" },
        { id: "aerial_duels_succ", label: "Disputas aéreas com sucesso", type: "number" },
        { id: "aerial_duels_succ_pct", label: "% Desafios aéreos vencidos", type: "number" },
        { id: "tackles", label: "Desarmes", type: "number" },
        { id: "tackles_succ", label: "Desarmes bem sucedidos", type: "number" },
        { id: "tackles_succ_pct", label: "% Desarmes bem sucedidos", type: "number" },
        { id: "interceptions", label: "Interceptações", type: "number" },
        { id: "rebounds", label: "Rebotes", type: "number" },
        { id: "ball_recoveries", label: "Bolas recuperadas", type: "number" },
        { id: "ball_recoveries_opp", label: "Bolas recuperadas campo adv.", type: "number" }
    ],
    "Observacoes": [
        { id: "observations", label: "Análise Técnica / Observações", type: "textarea", width: "full" }
    ]
};

// Metricas que compõem o Radar e outras visualizações chave
const IMPORTANT_METRICS = [
    "shots_on_target_pct", "goal_chances_succ_pct",
    "passes_succ_pct", "key_passes_succ_pct", "crosses_succ_pct",
    "prog_passes_succ_pct", "long_passes_succ_pct", "fwd_passes_final_third_succ_pct", "passes_box_succ_pct",
    "dribbles_succ_pct", "dribbles_final_third_succ_pct",
    "entries_final_third_pass_pct", "entries_final_third_carry_pct", "actions_opp_box_succ_pct",
    "aerial_duels_succ_pct", "tackles_succ_pct", "actions_succ_pct",
    "challenges_won_pct", "def_duels_succ_pct", "att_duels_succ_pct"
];


// =========================================================
// INTEGRATION: VISIBILITY LOGIC (Re-implemented for module)
// =========================================================

// --- MOVED UP AND RENAMED FOR UNIQUE SCOPE ---
window.handleScoutingUpload_v2 = async function (event, fieldId) {
    const file = event.target.files[0];
    if (!file) return;

    try {
        const parent = event.target.parentElement;

        // UI Feedback - START
        const existingMsg = parent.querySelector('span.text-green-600, span.text-blue-400, span.text-amber-500');
        if (existingMsg) existingMsg.remove();

        const msg = document.createElement('span');
        msg.className = 'text-xs text-blue-400 block mt-1 font-bold animate-pulse';
        msg.innerHTML = '<i data-lucide="loader-2" class="inline w-3 h-3 animate-spin"></i> Enviando...';
        parent.appendChild(msg);
        if (window.lucide) lucide.createIcons();

        // 1. Check Session
        const user = await checkSession();
        if (!user) throw new Error("Usuário não autenticado");

        // 2. Upload
        const fileExt = file.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}_${fieldId}.${fileExt}`;
        const bucket = 'scouting_photos';

        console.log(`Uploading to bucket: ${bucket}, path: ${fileName}`);

        const { data, error } = await window.supabase.storage
            .from(bucket)
            .upload(fileName, file, { upsert: true });

        if (error) throw error;

        // 3. Get URL
        const { data: publicUrlData } = window.supabase.storage
            .from(bucket)
            .getPublicUrl(fileName);

        if (publicUrlData && publicUrlData.publicUrl) {
            console.log(`Immediate Upload Success (${fieldId}):`, publicUrlData.publicUrl);
            currentReportData[fieldId] = publicUrlData.publicUrl; // STORE URL

            // UI Feedback - SUCCESS
            msg.className = 'text-xs text-green-500 block mt-1 font-bold';
            msg.innerHTML = '<i data-lucide="check" class="inline w-3 h-3"></i> Upload concluído';
            if (window.lucide) lucide.createIcons();

            // Generate local preview immediately if possible
            const reader = new FileReader();
            reader.onload = (e) => {
                // Optional: Update an `img` tag if we had one nearby, but the text feedback is enough.
            };
            reader.readAsDataURL(file);
        }
    } catch (err) {
        console.error(`Upload error for ${fieldId}:`, err);
        const parent = event.target.parentElement;
        const msg = parent.querySelector('span.text-blue-400');
        if (msg) {
            msg.className = 'text-xs text-amber-500 block mt-1 font-bold';
            msg.textContent = 'Erro no upload (verifique permissões).';
        }
        alert(`Erro no upload: ${err.message}. Verifique se você rodou o script SQL.`);
    }
};

let currentScoutingVisibility = 'group';
let listView, formView, previewView, comparisonView;
let activeTab = 'Identificacao'; // Global definition to prevent ReferenceError
let isComparisonMode = false;
let selectedComparisonIds = [];
let isComparisonPer90 = false; // Toggle state for Per 90
let loadedReportsCache = {}; // Cache for comparison

// =========================================================
// EXCEL UPLOAD FEATURE
// =========================================================
window.handleScoutingExcelUpload = function (event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });

        // Assume first sheet
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];

        // Convert to JSON
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

        if (!jsonData || jsonData.length === 0) {
            alert("O arquivo Excel parece estar vazio.");
            return;
        }

        // Process First Row (Single Athlete)
        const row = jsonData[0];
        console.log("Excel Row Data:", row);

        // Map Columns to Schema
        const mappedData = mapExcelRowToSchema(row);

        if (Object.keys(mappedData).length === 0) {
            alert("Não foi possível identificar colunas compatíveis. Verifique os cabeçalhos do Excel.");
            return;
        }

        // Confirm
        if (!confirm(`Foram identificados ${Object.keys(mappedData).length} campos. Deseja preencher o formulário com dados de "${mappedData.player_name || 'Atleta Desconhecido'}"?`)) {
            // clear input
            event.target.value = '';
            return;
        }

        // Initialize Form
        createNewScoutingReport().then(() => {
            // Inject Data
            currentReportData = { ...currentReportData, ...mappedData };

            // Force Re-render current tab to show data
            renderFormFields(activeTab);

            // clear input to allow re-upload
            event.target.value = '';

            alert("Dados importados com sucesso! Verifique os campos preenchidos.");
        });
    };
    reader.readAsArrayBuffer(file);
};

function mapExcelRowToSchema(row) {
    const mapped = {};
    const rowKeys = Object.keys(row).map(k => k.trim().toLowerCase()); // Normalized headers

    // Create a flat map of Schema Labels -> Field IDs
    // Also include fuzzy variations
    const schemaMap = []; // { id: 'age', variations: ['age', 'idade', 'anos'] }

    Object.values(REPORT_SCHEMA).flat().forEach(field => {
        const variations = [
            field.id.toLowerCase(),
            field.label.toLowerCase(),
            field.label.toLowerCase().replace(/[^a-z0-9]/g, ''), // remove special chars
            field.label.toLowerCase().split(' ')[0] // first word match (careful)
        ];

        // Custom Manual Mappings for common mismatches
        if (field.id === 'player_name') variations.push('nome', 'jogador', 'atleta', 'name', 'player');
        if (field.id === 'team_name') variations.push('time', 'clube', 'equipe', 'team', 'club');
        if (field.id === 'shirt_number') variations.push('camisa', 'numero', 'number', 'kit');
        if (field.id === 'preferred_position') variations.push('posicao', 'position', 'role');
        if (field.id === 'nationality') variations.push('nacionalidade', 'pais', 'country');

        // Metrics
        if (field.id === 'minutes_played') variations.push('minutos', 'minutes', 'mins');

        schemaMap.push({ id: field.id, variations });
    });

    // Match Logic
    Object.keys(row).forEach(excelHeader => {
        const normHeader = excelHeader.trim().toLowerCase();
        const cleanHeader = normHeader.replace(/[^a-z0-9]/g, '');

        // Find best match in schema
        const match = schemaMap.find(item => {
            return item.variations.some(v => v === normHeader || v === cleanHeader);
        });

        if (match) {
            let value = row[excelHeader];
            // Basic Type Conversion
            // If schema field is number but excel has string?
            // Not strictly transforming distinct types here, relying on JS loose typing for inputs,
            // but 'select' fields might need exact matches.

            mapped[match.id] = value;
        }
    });

    return mapped;
}


// NAVIGATION FIX: Smart Back Button
// handleScoutingBack agora é gerenciado centralmente no portal.js para suportar todos os contextos.

// NAVIGATION FIX: Return to Grid instead of Portal Home
window.closeScoutingForm = function () {
    // Hide Form & Preview
    const formView = document.getElementById('scouting-form-view');
    const previewView = document.getElementById('scouting-preview-view');
    const listView = document.getElementById('scouting-list-view');

    if (formView) formView.classList.add('hidden');
    if (previewView) previewView.classList.add('hidden');
    if (listView) listView.classList.remove('hidden'); // Show Grid

    // Reset Data
    currentReportData = {};
    window.currentEditingReportId = null;

    // Refresh Grid
    loadSavedScoutingReports();
}
// Initialize Module
function initScoutingModule() {
    listView = document.getElementById('scouting-list-view');
    formView = document.getElementById('scouting-form-view');
    previewView = document.getElementById('scouting-preview-view');
    comparisonView = document.getElementById('scouting-comparison-view');
    if (window.lucide) lucide.createIcons();

    // Load limit banner if not exists
    loadSavedScoutingReports();
}

window.toggleScoutingVisibility = function (mode) {
    currentScoutingVisibility = mode;
    const btnGroup = document.getElementById('btn-scout-vis-group-main');
    const btnSpecific = document.getElementById('btn-scout-vis-specific-main');
    const container = document.getElementById('scouting-target-container-main');

    if (mode === 'group') {
        if (btnGroup) {
            btnGroup.classList.remove('bg-transparent', 'text-gray-400');
            btnGroup.classList.add('bg-blue-600', 'text-white');
        }
        if (btnSpecific) {
            btnSpecific.classList.add('bg-transparent', 'text-gray-400');
            btnSpecific.classList.remove('bg-blue-600', 'text-white');
        }
        if (container) container.classList.add('hidden');
    } else {
        if (btnSpecific) {
            btnSpecific.classList.remove('bg-transparent', 'text-gray-400');
            btnSpecific.classList.add('bg-blue-600', 'text-white');
        }
        if (btnGroup) {
            btnGroup.classList.add('bg-transparent', 'text-gray-400');
            btnGroup.classList.remove('bg-blue-600', 'text-white');
        }
        if (container) {
            container.classList.remove('hidden');
            loadScoutingTargetDataMain();
        }
    }
}

async function loadScoutingTargetDataMain(selectedIds = []) {
    const list = document.getElementById('scouting-target-user-list-main');
    // Force reload if we have specific selections to apply, otherwise check count
    if (selectedIds.length === 0 && list.childElementCount > 1) return;

    list.innerHTML = '<div class="text-center text-gray-500 text-xs py-2">Carregando...</div>';

    try {
        const currentUser = await checkSession();
        let query = window.supabase.from('profiles').select('id, name, group_id, role');

        // QUERY FILTERS
        if (currentUser.role === 'admin') {
            // ADMIN: Shows only GESTORS (Delegation Model)
            // Simplifies the list, allowing Admin to share with Team Leaders who then distribute.
            query = query.eq('role', 'gestor');
        }
        else if (currentUser.role === 'gestor' || currentUser.role === 'usuario') {
            // TEAM MEMBERS: Filter by Group
            if (currentUser.group_id) {
                query = query.eq('group_id', currentUser.group_id);
            }
        }

        const { data: users } = await query;
        const safeUsers = users || [];

        list.innerHTML = '';
        if (safeUsers.length === 0) {
            list.innerHTML = '<div class="text-xs text-center text-gray-500">Nenhum usuário disponível.</div>';
            return;
        }

        safeUsers.forEach(u => {
            const isChecked = selectedIds.includes(u.id) ? 'checked' : '';
            list.innerHTML += `
                <label class="flex items-center gap-2 p-1 hover:bg-white/5 rounded cursor-pointer">
                    <input type="checkbox" value="${u.id}" ${isChecked} class="scouting-user-check-main accent-blue-500 w-3 h-3">
                    <span class="text-xs text-gray-300">${u.name} <span class="text-gray-600 text-[10px]">(${u.role})</span></span>
                </label>
            `;
        });
    } catch (err) {
        console.error("Error loading targets:", err);
        list.innerHTML = '<div class="text-red-500 text-xs text-center">Erro ao carregar.</div>';
    }
}


// FIX: Handle the Initial Modal Submit (Image + Basic Info)
window.handleSaveScoutingReport = function (e) {
    e.preventDefault();
    console.log("handleSaveScoutingReport called");

    try {
        const name = document.getElementById('scouting-name').value;
        const preferred_position = document.getElementById('scouting-position').value;
        const photoInput = document.getElementById('scouting-photo-input');

        console.log("Captured Name:", name);
        console.log("Captured Position:", preferred_position);

        // DEBUGGING: TRACE VARIABLE STATE
        // alert(`DEBUG: Name=${name}, ReportFiles Keys=${Object.keys(currentReportFiles).join(',')}`);


        if (!name) {
            alert("Erro: O nome do atleta não foi capturado. Verifique o preenchimento.");
            return;
        }

        // 1. Initialize Global Data (Preserve images captured via onchange)
        const existingPlayerImg = currentReportData.player_img;
        const existingTeamImg = currentReportData.team_img;

        currentReportData = {
            player_name: name,
            preferred_position: preferred_position,
            player_img: existingPlayerImg,
            team_img: existingTeamImg
            // Initialize other schema fields to empty to avoid undefined issues
        };
        // 2. Handle Image Transfer
        // Priority: Global Store (URL from immediate upload) -> Input Element (Fallback)

        // Manual check for inputs generated by renderFormFields
        const playerInput = document.getElementById('player_img');
        const teamInput = document.getElementById('team_img');

        // Check Player Image
        if (typeof currentReportData['player_img'] === 'string' && currentReportData['player_img'].startsWith('http')) {
            console.log("Using existing URL from immediate upload (Player):", currentReportData['player_img']);
        } else if (currentReportFiles['player_img']) {
            console.log("Using globally stored file (Player):", currentReportFiles['player_img'].name);
        } else if (playerInput && playerInput.files && playerInput.files[0]) {
            // Fallback for direct input capture
            currentReportFiles['player_img'] = playerInput.files[0];
            console.log("Captured file from player Input (Fallback)");
        }

        // Check Team Image
        if (typeof currentReportData['team_img'] === 'string' && currentReportData['team_img'].startsWith('http')) {
            console.log("Using existing URL from immediate upload (Team):", currentReportData['team_img']);
        } else if (currentReportFiles['team_img']) {
            console.log("Using globally stored file (Team):", currentReportFiles['team_img'].name);
        } else if (teamInput && teamInput.files && teamInput.files[0]) {
            // Fallback for direct input capture
            currentReportFiles['team_img'] = teamInput.files[0];
            console.log("Captured file from team Input (Fallback)");
        }

        // Get the preview source already generated in the modal
        const previewImg = document.getElementById('scouting-photo-preview');
        if (previewImg && !previewImg.classList.contains('hidden') && previewImg.src) {
            currentReportData['player_img'] = previewImg.src; // Store base64 for immediate preview
            console.log("Base64 Preview captured. Length:", previewImg.src.length);
        } else {
            console.warn("Preview Image source not found or hidden.");
        }


        console.log("Initial Report Data:", currentReportData);
        // alert(`Relatório iniciado para: ${name}. Imagem: ${currentReportData.player_img ? 'Sim' : 'Não'}`);

        // 3. Close Modal & Open Editor
        closeAddScoutingModal();

        // 4. Initialize Editor View
        if (listView) listView.classList.add('hidden');
        if (previewView) previewView.classList.add('hidden');
        if (formView) formView.classList.remove('hidden');

        activeTab = "Identificacao";
        renderFormTabs();
        renderFormFields(activeTab);

        // Verify Data Persistence logic
        setTimeout(() => {
            console.log("Checking Data Persistence after Render:", currentReportData);
        }, 500);

        // 5. Pre-fill...
        toggleScoutingVisibility('group');

    } catch (err) {
        console.error("Error in handleSaveScoutingReport:", err);
        alert("Erro ao iniciar relatório: " + err.message);
    }
}

// Funções Principais (SUPABASE)

window.createNewScoutingReport = async function () {
    console.log("createNewScoutingReport called");
    try {
        if (!listView || !formView || !previewView) {
            console.log("Views not initialized, calling initScoutingModule");
            initScoutingModule();
        }

        currentReportData = {};
        window.currentEditingReportId = null; // Reset for new report
        const idInput = document.getElementById('report-id-input');
        if (idInput) idInput.value = '';
        const form = document.getElementById('scouting-form');
        if (form) form.reset();

        // Check Limits BEFORE opening
        const currentUser = await checkSession();
        if (currentUser) {
            const { count } = await window.supabase
                .from('reports')
                .select('*', { count: 'exact', head: true })
                .eq('created_by', currentUser.id)
                .eq('report_type', 'scouting');

            const limitMap = { 'admin': Infinity, 'gestor': 20, 'usuario': 5 };
            const userLimit = limitMap[currentUser.role] || 5;

            if (userLimit !== Infinity && (count || 0) >= userLimit) {
                alert(`Você atingiu o limite de ${userLimit} relatórios para seu plano.`);
                return;
            }
        }

        if (listView) listView.classList.add('hidden');
        if (previewView) previewView.classList.add('hidden');
        if (formView) formView.classList.remove('hidden');

        activeTab = "Identificacao";
        renderFormTabs();
        renderFormFields(activeTab);

        // Reset Visibility
        toggleScoutingVisibility('group');
    } catch (err) {
        console.error("Error in createNewScoutingReport:", err);
        alert("Erro ao abrir formulário: " + err.message);
    }
}

function cancelScoutingReport() {
    formView.classList.add('hidden');
    listView.classList.remove('hidden');
}

function renderFormTabs() {
    const container = document.getElementById('form-tabs-container');
    container.innerHTML = '';
    Object.keys(REPORT_SCHEMA).forEach((tabName) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        // BLUE THEME FOR TABS
        btn.className = `form-tab px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap border transition-colors ${tabName === activeTab
            ? 'active bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-900/50'
            : 'bg-white/5 text-gray-400 border-transparent hover:text-white hover:bg-white/10'
            }`;
        btn.textContent = tabName;
        btn.onclick = () => {
            activeTab = tabName;
            renderFormTabs();
            renderFormFields(tabName);
        };
        container.appendChild(btn);
    });
}

function renderFormFields(tabName) {
    const container = document.getElementById('form-fields-container');
    container.innerHTML = '';

    const fields = REPORT_SCHEMA[tabName];
    fields.forEach(field => {
        const wrapper = document.createElement('div');
        if (field.width === 'full') wrapper.className = 'col-span-1 md:col-span-2 lg:col-span-3';
        else wrapper.className = 'col-span-1';

        const label = document.createElement('label');
        label.className = 'block text-xs font-bold text-campo-gold uppercase mb-2';
        label.textContent = field.label;

        const isImportant = IMPORTANT_METRICS.includes(field.id);

        if (isImportant) {
            // Highlight Label
            label.innerHTML += ` <i data-lucide="star" class="w-3 h-3 text-yellow-400 inline ml-1 fill-yellow-400/20"></i>`;

            // Tooltip Container (relative for positioning)
            const tooltipContainer = document.createElement('div');
            tooltipContainer.className = "group/tooltip relative inline-block ml-1 cursor-help";
            tooltipContainer.innerHTML = `
                <i data-lucide="info" class="w-3 h-3 text-blue-400 hover:text-blue-300 transition-colors"></i>
                <div class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-blue-900/90 border border-blue-500/30 text-white text-[10px] rounded shadow-xl opacity-0 group-hover/tooltip:opacity-100 pointer-events-none transition-opacity z-50 text-center backdrop-blur-sm">
                    Importante para compor o Gráfico de Radar e Scores.
                    <div class="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-blue-900/90"></div>
                </div>
            `;
            label.appendChild(tooltipContainer);
        }

        let input;
        const value = currentReportData[field.id] || '';
        // If important, modify border color and background hint
        const borderClass = isImportant ? 'border-yellow-500/50 bg-yellow-500/5 focus:border-yellow-400 focus:bg-yellow-500/10' : 'border-gray-700 bg-black/40 focus:border-campo-gold';
        const commonInputClasses = `w-full border ${borderClass} rounded-lg p-3 text-sm outline-none text-white transition-colors placeholder-gray-600`;

        if (field.type === 'select') {
            input = document.createElement('select');
            input.className = commonInputClasses + ' appearance-none';
            // Placeholder option
            const ph = document.createElement('option');
            ph.textContent = "Selecione...";
            ph.value = "";
            input.appendChild(ph);

            field.options.forEach(opt => {
                const option = document.createElement('option');
                option.value = opt;
                option.textContent = opt;
                if (value === opt) option.selected = true;
                option.className = 'bg-gray-900 text-white';
                input.appendChild(option);
            });
            input.onchange = (e) => currentReportData[field.id] = e.target.value;
        }
        else if (field.type === 'multiselect') {
            // Container for MultiSelect
            input = document.createElement('div');
            input.className = 'space-y-2';

            // Hidden input to store value (JSON string)
            const hidden = document.createElement('input');
            hidden.type = 'hidden';
            hidden.id = `input-${field.id}`;
            hidden.value = JSON.stringify(currentReportData[field.id] || []);

            // Helper to update data
            const updateValue = (newVal) => {
                currentReportData[field.id] = newVal;
                hidden.value = JSON.stringify(newVal);
                renderTags();
            };

            // Dropdown to Add
            const select = document.createElement('select');
            select.className = commonInputClasses + ' appearance-none mb-2';
            const ph = document.createElement('option');
            ph.textContent = "Adicionar posição...";
            ph.value = "";
            select.appendChild(ph);

            field.options.forEach(opt => {
                const option = document.createElement('option');
                option.value = opt;
                option.textContent = opt;
                option.className = 'bg-gray-900 text-white';
                select.appendChild(option);
            });

            select.onchange = (e) => {
                const v = e.target.value;
                if (!v) return;
                const current = currentReportData[field.id] || [];
                if (!current.includes(v)) {
                    updateValue([...current, v]);
                }
                select.value = ""; // Reset
            };

            // Tags Container
            const tagsDiv = document.createElement('div');
            tagsDiv.className = 'flex flex-wrap gap-2';

            const renderTags = () => {
                tagsDiv.innerHTML = '';
                const current = currentReportData[field.id] || [];
                current.forEach(tag => {
                    const pill = document.createElement('span');
                    pill.className = 'px-2 py-1 bg-[#D4AF37]/20 border border-[#D4AF37]/50 rounded text-[10px] text-[#D4AF37] font-bold uppercase cursor-pointer hover:bg-red-500/20 hover:border-red-500 hover:text-red-400 transition-colors flex items-center gap-1';
                    pill.innerHTML = `${tag} <i data-lucide="x" class="w-3 h-3"></i>`;
                    pill.onclick = () => {
                        updateValue(current.filter(x => x !== tag));
                    };
                    tagsDiv.appendChild(pill);
                });
                if (window.lucide) lucide.createIcons();
            };

            renderTags(); // Initial Render

            input.appendChild(hidden);
            input.appendChild(select);
            input.appendChild(tagsDiv);
        }
        else if (field.type === 'file') {
            input = document.createElement('input');
            input.type = 'file';
            input.accept = 'image/*';
            input.className = 'block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-white/10 file:text-campo-gold hover:file:bg-white/20 cursor-pointer';

            // Handle File Change (Upload immediately or wait? Waiting is safer for memory, but for preview we need DataURL)
            // Ideally: Read DataURL for preview, Store File object for Upload on Save.
            // FIXED: Use window reference to ensure scope
            input.onchange = (e) => window.handleScoutingUpload_v2(e, field.id);

            if (value && typeof value === 'string') {
                const msg = document.createElement('span');
                msg.className = 'text-xs text-campo-green block mt-2 font-medium flex items-center gap-1';
                msg.innerHTML = '<i data-lucide="check-circle" class="w-3 h-3"></i> Imagem carregada.';
                wrapper.appendChild(msg);
            }
        }
        else if (field.type === 'textarea') {
            input = document.createElement('textarea');
            input.className = commonInputClasses + ' h-32 resize-none';
            input.value = value;
            input.placeholder = field.label;
            input.onchange = (e) => currentReportData[field.id] = e.target.value;
        }
        else {
            input = document.createElement('input');
            input.type = field.type;
            input.className = commonInputClasses;
            input.value = value;
            input.placeholder = field.label;
            input.onchange = (e) => currentReportData[field.id] = e.target.value;
        }

        wrapper.appendChild(label);
        wrapper.appendChild(input);
        container.appendChild(wrapper);
    });

    if (window.lucide) lucide.createIcons();
}

// Global variable to store raw files for upload (so we don't rely only on base64)
let currentReportFiles = {};

// 1. IMMEDIATE UPLOAD PATTERN (Like Portal.js) - MOVED TO TOP
window.previewScoutingPhoto_UNUSED = function () { console.warn("Deprecated"); }

// OLD handleFileUpload REMOVED (Moved to Top)

// PREVIEW GENERATION (FIFA / DARK THEME)
// PREVIEW GENERATION (PREMIUM DARK & GOLD)
let radarChartInstance = null;

function generatePreview(e) {
    if (e) e.preventDefault();
    formView.classList.add('hidden');
    previewView.classList.remove('hidden');
    window.scrollTo(0, 0);

    const d = currentReportData;

    // Inject Save Button into Preview
    let actionArea = document.getElementById('preview-action-area');
    if (!actionArea) {
        actionArea = document.createElement('div');
        actionArea.id = 'preview-action-area';
        actionArea.className = 'fixed bottom-8 right-8 z-50 flex gap-4';
        previewView.appendChild(actionArea);
    }
    actionArea.innerHTML = `
        <button onclick="editCurrentReport()" class="px-6 py-3 bg-[#333] text-white rounded-xl font-bold shadow-lg hover:bg-[#444] border border-[#555] transition-all">
            Editar
        </button>
        <button onclick="exportScoutingToExcel()" class="px-6 py-3 bg-[#1D6F42] text-white rounded-xl font-bold shadow-lg hover:bg-[#155230] border border-[#2D8F5A] transition-all flex items-center gap-2">
            <i data-lucide="file-spreadsheet" class="w-5 h-5"></i> Excel
        </button>
        <button onclick="saveScoutingReport()" id="btn-final-save" class="px-8 py-3 bg-[#D4AF37] text-black rounded-xl font-bold shadow-xl shadow-yellow-900/20 hover:bg-[#F8E79B] flex items-center gap-2 transition-all">
            <i data-lucide="save" class="w-5 h-5"></i> Confirmar e Salvar
        </button>
    `;

    // 1. HEADER & HERO
    setText('view-player-name', d.player_name || 'NOME DO ATLETA');
    setText('view-position-badge', d.preferred_position ? getPositionBadge(d.preferred_position) : 'N/A');
    setText('view-position-full', d.preferred_position || 'Posição');
    setText('view-team-name', d.team_name || 'TIME');
    setText('view-nationality', d.nationality || 'NAC');
    setText('view-shirt-number', d.shirt_number ? `#${d.shirt_number}` : '#');

    // New Header Stats
    setText('view-header-age', d.age || '-');
    setText('view-header-height', d.height || '-');
    setText('view-header-weight', d.weight || '-');

    setText('view-header-matches', d.matches_played || '0');
    setText('view-header-minutes', d.minutes_played || '0');
    setText('view-header-goals', d.goals || '0');
    setText('view-header-assists', d.assists || '0');
    setText('view-header-yellow', d.yellow_cards || '0');
    setText('view-header-red', d.red_cards || '0');
    // New Header Stats: Fouls
    setText('view-header-fouls', d.fouls || '0');
    setText('view-header-fouls-suffered', d.fouls_suffered || '0');

    // Inject Observations to Page 3 Footer
    const obsText = d.observations && d.observations.trim() !== ''
        ? `"${d.observations}"`
        : '"Nenhuma observação registrada pelo scout."';
    setText('view-page3-observations', obsText);

    // Images
    const playerImgUrl = d.player_img && d.player_img !== '#' ? d.player_img : '';
    const teamImgUrl = d.team_img && d.team_img !== '#' ? d.team_img : '';

    const bgImg = document.getElementById('view-player-bg');
    if (bgImg) {
        bgImg.src = playerImgUrl || 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?q=80&w=2000&auto=format&fit=crop';
    }

    // Team Logo in Header
    const teamLogo = document.getElementById('view-header-team-logo');
    if (teamLogo) {
        if (teamImgUrl) {
            teamLogo.src = teamImgUrl;
            teamLogo.classList.remove('hidden');
        } else {
            teamLogo.classList.add('hidden');
        }
    }

    const cardImg = document.getElementById('view-player-card-img');
    if (cardImg) {
        if (playerImgUrl) {
            cardImg.src = playerImgUrl;
            cardImg.classList.remove('hidden');
        } else {
            // Placeholder or keep hidden
            cardImg.src = 'assets/img/placeholder_player.png'; // Fallback
        }
    }

    // 2. CALCULATE SCORE
    const score = calculateOverallScore(d);
    setText('view-player-score', score);

    // 3. RENDER POSITION MAP
    // 3. RENDER POSITION MAP (Updated for Multi)
    renderPositionMap(d.preferred_position, d.secondary_positions);

    // 4. RENDER RADAR CHART
    renderRadarChart(d);

    // 5. RENDER METRICS & TRAITS
    renderMetricsList(d);
    renderTraits(d);

    // NEW: RENDER DYNAMIC CIRCULAR METRICS (6 Categories)
    renderCircularMetrics(d);

    // 6. EXPERT ANALYSIS
    const expertText = d.observations && d.observations.trim() !== ''
        ? `"${d.observations}"`
        : '"Atleta com potencial de desenvolvimento. Requer observação contínua em partidas de alta intensidade."';
    setText('view-expert-analysis-text', expertText);

    // 7. RENDER FULL METRICS & RESET PAGE
    renderFullMetricsGrid(d);
    renderFullMetricsGrid(d);

    // Fixed: Sync Navigation and reset state
    if (window.switchScoutingTab) window.switchScoutingTab('overview');
}

// --- PAGINATION & HELPER FUNCTIONS ---

// Obsolete switchReportPage removed. Use switchScoutingTab.

function renderFullMetricsGrid(d) {
    const container = document.getElementById('view-full-metrics-grid');
    if (!container) return;

    let html = '';

    // Icon Mapping for Categories via Lucide
    const categoryConfig = {
        'Fisico': { icon: 'activity', label: 'Físico & Biotipo' },
        'Geral': { icon: 'clipboard-list', label: 'Dados Gerais' },
        'Finalizacao': { icon: 'target', label: 'Finalizações' },
        'Passes': { icon: 'send', label: 'Distribuição & Passes' },
        'Fase Ofensiva': { icon: 'sword', label: 'Fase Ofensiva' },
        'Fase Defensiva': { icon: 'shield', label: 'Fase Defensiva' }
    };

    Object.keys(REPORT_SCHEMA).forEach(cat => {
        // FILTER: Remove ID, Obs, and FISICO (User Request)
        if (cat === 'Identificacao' || cat === 'Observacoes' || cat === 'Fisico') return;

        const fields = REPORT_SCHEMA[cat].filter(f => d[f.id] !== undefined && d[f.id] !== "");
        if (fields.length === 0) return;

        // Determine Category Header Info
        const config = categoryConfig[cat] || { icon: 'bar-chart-2', label: cat };
        const catLabel = config.label;
        const catIcon = config.icon;

        // Calculate 90s Factor
        const mins = parseFloat(d.minutes_played) || 90;
        const factor90 = mins / 90;

        html += `
            <div class="bg-[#121212] p-6 rounded-2xl border border-[#333] shadow-lg hover:border-[#D4AF37]/50 transition-all duration-300 group relative overflow-hidden">
                 <!-- Background Glow -->
                <div class="absolute top-0 right-0 w-32 h-32 bg-[#D4AF37]/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none group-hover:bg-[#D4AF37]/10 transition-colors"></div>

                <div class="flex items-center gap-3 mb-6 relative z-10 border-b border-[#333] pb-4">
                    <div class="p-2 bg-[#D4AF37] rounded-lg text-black shadow-[0_0_15px_rgba(212,175,55,0.3)]">
                        <i data-lucide="${catIcon}" class="w-5 h-5"></i>
                    </div>
                    <h4 class="text-white font-serif-display font-bold uppercase tracking-wider text-sm flex-grow">${catLabel}</h4>
                </div>
                
                <div class="space-y-3 relative z-10">
        `;

        fields.forEach(f => {
            let totalVal = d[f.id];
            let p90Val = null; // Null means don't show P90 section

            const isPct = f.id.endsWith('_pct') || f.label.includes('%');

            // EXCEPTION: No per 90 for Matches/Minutes/Shirt
            const isExcludedFromP90 = ['minutes_played', 'matches_played', 'shirt_number'].includes(f.id);

            let isVolumeMetric = false;

            if (d[f.id] !== undefined && d[f.id] !== "") {
                const val = parseFloat(d[f.id]);
                if (!isPct && !isExcludedFromP90 && !isNaN(val) && factor90 > 0) {
                    // Volume Metric -> Calculate P90
                    p90Val = (val / factor90).toFixed(2);
                    isVolumeMetric = true;
                } else if (isPct) {
                    // Percentage -> Add % symbol
                    totalVal = `${val}%`;
                }
            }

            // RENDER INDIVIDUAL METRIC ROW (HUD STYLE)
            if (isVolumeMetric) {
                // TYPE A: ABSOLUTE + PER 90 (Volume Metrics)
                html += `
                    <div class="flex items-center justify-between bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-3 hover:bg-[#252525] hover:border-white/10 transition-colors group/row">
                        <!-- Label -->
                        <div class="flex items-center gap-3">
                             <div class="w-1 h-8 bg-[#333] group-hover/row:bg-[#D4AF37] transition-colors rounded-full"></div>
                             <span class="text-gray-400 font-bold text-[10px] uppercase tracking-wider">${f.label}</span>
                        </div>

                        <!-- Data Block -->
                        <div class="flex items-center gap-4 bg-black/40 rounded px-3 py-1.5 border border-white/5 shadow-inner">
                            <!-- Total -->
                            <div class="flex flex-col items-end pr-3 border-r border-[#333]">
                                <span class="text-xl font-black text-white leading-none font-sans tracking-wide">${totalVal}</span>
                                <span class="text-[8px] text-gray-500 font-bold uppercase tracking-widest mt-0.5">Total</span>
                            </div>
                            <!-- P90 -->
                            <div class="flex flex-col items-end">
                                <span class="text-xl font-black text-[#D4AF37] leading-none font-sans tracking-wide drop-shadow-sm">${p90Val}</span>
                                <span class="text-[8px] text-[#D4AF37]/60 font-bold uppercase tracking-widest mt-0.5">/ 90'</span>
                            </div>
                        </div>
                    </div>
                `;
            } else {
                // TYPE B: PERCENTAGE vs SINGLE VALUE
                if (isPct) {
                    // GAMIFIED PROGRESS BAR (SCROLL TRIGGERED)
                    const numVal = parseFloat(totalVal) || 0;

                    // Brighter, 3-stop Gradients
                    let barColor = 'from-red-600 via-red-500 to-red-600 shadow-[0_0_15px_rgba(220,38,38,0.5)]'; // < 33
                    if (numVal >= 80) barColor = 'from-emerald-400 via-green-400 to-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]'; // > 80
                    else if (numVal >= 33) barColor = 'from-yellow-400 via-amber-300 to-yellow-500 shadow-[0_0_15px_rgba(245,158,11,0.5)]'; // 33-80

                    html += `
                        <div class="flex flex-col bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-3 hover:bg-[#252525] hover:border-white/10 transition-colors group/row">
                            <!-- Header: Label & Value -->
                            <div class="flex items-center justify-between mb-2">
                                <div class="flex items-center gap-3">
                                     <div class="w-1 h-8 bg-[#333] group-hover/row:bg-[#D4AF37] transition-colors rounded-full"></div>
                                     <span class="text-gray-400 font-bold text-[10px] uppercase tracking-wider">${f.label.replace('%', '').trim()} %</span>
                                </div>
                                <span class="text-xl font-black text-white leading-none font-sans tracking-wide">${totalVal}</span>
                            </div>
                            
                            <!-- Progress Bar Container -->
                            <div class="w-full bg-black/50 rounded-full h-2.5 relative overflow-hidden shadow-inner border border-white/5">
                                <!-- Animated Fill (Initially Width 0) -->
                                <div data-target-width="${numVal}" 
                                     style="width: 0%"
                                     class="scouting-metric-bar h-full rounded-full bg-gradient-to-r ${barColor} relative transition-all duration-[1500ms] ease-out">
                                    <!-- Shiny Glare -->
                                    <div class="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent w-full -translate-x-full animate-[shimmer_2s_infinite]"></div>
                                </div>
                            </div>
                        </div>
                    `;
                } else {
                    // REGULAR SINGLE VALUE
                    html += `
                        <div class="flex items-center justify-between bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-3 hover:bg-[#252525] hover:border-white/10 transition-colors group/row">
                            <!-- Label -->
                             <div class="flex items-center gap-3">
                                 <div class="w-1 h-8 bg-[#333] group-hover/row:bg-blue-500 transition-colors rounded-full"></div>
                                 <span class="text-gray-400 font-bold text-[10px] uppercase tracking-wider">${f.label.replace('%', '').trim()}</span>
                            </div>
    
                            <!-- Data Block -->
                            <div class="flex items-center px-4 py-1">
                                <span class="text-xl font-black text-white leading-none font-sans tracking-wide">${totalVal}</span>
                            </div>
                        </div>
                    `;
                }
            }
        });

        html += `
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
    if (window.lucide) lucide.createIcons();

    // INTERSECTION OBSERVER FOR ANIMATION
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const bar = entry.target;
                const target = bar.getAttribute('data-target-width');
                if (target) {
                    // Small delay for visual effect
                    setTimeout(() => {
                        bar.style.width = `${target}%`;
                    }, 100);
                    observer.unobserve(bar);
                }
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.scouting-metric-bar').forEach(bar => observer.observe(bar));
}

// --- PLAY STYLES ENGINE (MOTOR DE PERFIS) ---

// 1. Helper for safe percentage
const pct = (v) => Number.isFinite(+v) ? +v : 0;

// 2. Macro Position Mapping
const getMacroPosition = (pos) => {
    if (!pos) return "DESCONHECIDO";

    // Normalize
    const p = pos.trim();

    const map = {
        // ZAGUEIROS
        "Zagueiro Central": "ZAGUEIROS",
        "Zagueiro Central Direito": "ZAGUEIROS",
        "Zagueiro Central Esquerdo": "ZAGUEIROS",

        // LATERAIS
        "Lateral Direito": "LATERAIS",
        "Lateral Esquerdo": "LATERAIS",
        "Ala Direito": "LATERAIS",
        "Ala Esquerdo": "LATERAIS",

        // VOLANTES
        "Meia Central Defensivo": "VOLANTES",
        "Meia Direito Defensivo": "VOLANTES",
        "Meia Esquerdo Defensivo": "VOLANTES",
        "Meia Direito Central Defensivo": "VOLANTES",
        "Meia Esquerdo Central Defensivo": "VOLANTES",

        // MEIAS
        "Meia Central": "MEIAS",
        "Meia Direito": "MEIAS",
        "Meia Esquerdo": "MEIAS",
        "Meia Atacante": "MEIAS",

        // ATACANTES
        "Meia Direito Central Ofensivo": "ATACANTES",
        "Meia Esquerdo Central Ofensivo": "ATACANTES",
        "Atacante Central Direito": "ATACANTES",
        "Atacante Central Esquerdo": "ATACANTES",
        "Centro Avante": "ATACANTES"
    };

    return map[p] || "DESCONHECIDO";
};

// 3. Rules Dictionary (Enriched with Descriptions)
const RULES_BY_MACRO = {
    "ZAGUEIROS": [
        { name: "Muro Defensivo", icon: "shield", type: "PROFILE", desc: "Defensor implacável que domina duelos no chão e no ar.", criteria: ">70% Duelos Def. E Aéreos", check: (d) => pct(d.def_duels_succ_pct) >= 70 && pct(d.aerial_duels_succ_pct) >= 70 },
        { name: "Dominante Aéreo", icon: "move-vertical", type: "PROFILE", desc: "Especialista em bolas paradas e cruzamentos.", criteria: ">75% Duelos Aéreos", check: (d) => pct(d.aerial_duels_succ_pct) >= 75 },
        { name: "Zagueiro de Segurança", icon: "lock", type: "PROFILE", desc: "Prioriza passes curtos e seguros, evitando riscos.", criteria: ">88% Passe E >75% Ações", check: (d) => pct(d.passes_succ_pct) >= 88 && pct(d.actions_succ_pct) >= 75 },
        { name: "Zagueiro Construtor", icon: "network", type: "PROFILE", desc: "Inicia jogadas com passes que quebram linhas.", criteria: ">65% Progresso E >85% Passe", check: (d) => pct(d.prog_passes_succ_pct) >= 65 && pct(d.passes_succ_pct) >= 85 },
        { name: "Zagueiro Lançador", icon: "send", type: "PROFILE", desc: "Busca viradas de jogo e lançamentos diretos.", criteria: ">60% Passes Longos", check: (d) => pct(d.long_passes_succ_pct) >= 60 },
        { name: "Zagueiro Impositivo", icon: "swords", type: "PROFILE", desc: "Vence a maioria das disputas físicas.", criteria: ">65% Desafios Vencidos", check: (d) => pct(d.challenges_won_pct) >= 65 },
        { name: "Zagueiro de Antecipação", icon: "target", type: "PROFILE", desc: "Lê o jogo para interceptar antes do domínio.", criteria: ">65% Desarmes E Duelos", check: (d) => pct(d.tackles_succ_pct) >= 65 && pct(d.def_duels_succ_pct) >= 65 },
        { name: "Zagueiro Moderno", icon: "trending-up", type: "PROFILE", desc: "Conduz e passa para o ataque com qualidade.", criteria: ">60% Progresso E >50% Terço Final", check: (d) => pct(d.prog_passes_succ_pct) >= 60 && pct(d.entries_final_third_pass_pct) >= 50 },
        { name: "Zagueiro Conservador", icon: "archive", type: "PROFILE", desc: "Joga simples, sem progressão arriscada.", criteria: ">90% Passe E <55% Progresso", check: (d) => pct(d.passes_succ_pct) >= 90 && pct(d.prog_passes_succ_pct) < 55 },
        { name: "Zagueiro Vulnerável", icon: "alert-triangle", type: "ALERT", desc: "Apresenta dificuldades em duelos diretos.", criteria: "<55% Duelos Def. OU Aéreos", check: (d) => pct(d.def_duels_succ_pct) < 55 || pct(d.aerial_duels_succ_pct) < 55 }
    ],
    "LATERAIS": [
        { name: "Ala de Profundidade", icon: "arrow-up-right", type: "PROFILE", desc: "Chega à linha de fundo com condução agressiva.", criteria: ">50% Entradas (Condução)", check: (d) => pct(d.entries_final_third_carry_pct) >= 50 },
        { name: "Lateral Ofensivo", icon: "corner-up-right", type: "PROFILE", desc: "Apoia constantemente e busca cruzamentos.", criteria: ">30% Cruzamento E >50% Entradas", check: (d) => pct(d.crosses_succ_pct) >= 30 && pct(d.entries_final_third_pass_pct) >= 50 },
        { name: "Lateral Equilibrado", icon: "scale", type: "PROFILE", desc: "Balanceia bem defesa e apoio ao ataque.", criteria: ">72% Ações E >60% Duelos Def.", check: (d) => pct(d.actions_succ_pct) >= 72 && pct(d.def_duels_succ_pct) >= 60 },
        { name: "Ala Criador", icon: "sparkles", type: "PROFILE", desc: "Gera chances de gol a partir da lateral.", criteria: ">45% Passe/Área E >28% Cruzamentos", check: (d) => pct(d.passes_box_succ_pct) >= 45 && pct(d.crosses_succ_pct) >= 28 },
        { name: "Lateral Progressor", icon: "route", type: "PROFILE", desc: "Faz a bola avançar via passes verticais.", criteria: ">62% Passes Progressivos", check: (d) => pct(d.prog_passes_succ_pct) >= 62 },
        { name: "Lateral de Condução", icon: "wind", type: "PROFILE", desc: "Rompe linhas através do drible e velocidade.", criteria: ">58% Dribles", check: (d) => pct(d.dribbles_succ_pct) >= 58 },
        { name: "Lateral Defensivo", icon: "shield-check", type: "PROFILE", desc: "Focado na proteção defensiva e fechamento.", criteria: ">65% Duelos Def. E Desarmes", check: (d) => pct(d.def_duels_succ_pct) >= 65 && pct(d.tackles_succ_pct) >= 65 },
        { name: "Lateral de Pressão", icon: "activity", type: "PROFILE", desc: "Intenso na recuperação de bola.", criteria: ">60% Desafios Vencidos", check: (d) => pct(d.challenges_won_pct) >= 60 },
        { name: "Ala Vertical", icon: "trending-up", type: "PROFILE", desc: "Ataca o espaço tanto com passe quanto condução.", criteria: ">55% Entr/Passe E >45% Entr/Cond", check: (d) => pct(d.entries_final_third_pass_pct) >= 55 && pct(d.entries_final_third_carry_pct) >= 45 },
        { name: "Lateral Exposto", icon: "siren", type: "ALERT", desc: "Baixa efetividade em duelos defensivos.", criteria: "<55% Duelos Defensivos", check: (d) => pct(d.def_duels_succ_pct) < 55 }
    ],
    "VOLANTES": [
        { name: "Cão de Guarda", icon: "shield", type: "PROFILE", desc: "Volante destruidor de jogadas adversárias.", criteria: ">70% Duelos Def. E >68% Desarmes", check: (d) => pct(d.def_duels_succ_pct) >= 70 && pct(d.tackles_succ_pct) >= 68 },
        { name: "Volante Posicional", icon: "anchor", type: "PROFILE", desc: "Oferece equilíbrio e segurança na posse.", criteria: ">88% Passe E >75% Ações", check: (d) => pct(d.passes_succ_pct) >= 88 && pct(d.actions_succ_pct) >= 75 },
        { name: "Volante Construtor", icon: "network", type: "PROFILE", desc: "Organizador que conecta defesa e ataque.", criteria: ">65% Passes Progressivos", check: (d) => pct(d.prog_passes_succ_pct) >= 65 },
        { name: "Box-to-Box", icon: "repeat", type: "PROFILE", desc: "Atua nas duas áreas com vigor físico.", criteria: ">45% Entr/Cond E >60% Desafios", check: (d) => pct(d.entries_final_third_carry_pct) >= 45 && pct(d.challenges_won_pct) >= 60 },
        { name: "Distribuidor", icon: "send", type: "PROFILE", desc: "Especialista em lançamentos e viradas.", criteria: ">55% Passes Longos", check: (d) => pct(d.long_passes_succ_pct) >= 55 },
        { name: "Volante de Pressão", icon: "activity", type: "PROFILE", desc: "Agressivo na marcação e recuperação.", criteria: ">65% Desafios Vencidos", check: (d) => pct(d.challenges_won_pct) >= 65 },
        { name: "Volante Seguro", icon: "lock", type: "PROFILE", desc: "Sabe reter a bola sem cometer erros.", criteria: ">90% Passes Certos", check: (d) => pct(d.passes_succ_pct) >= 90 },
        { name: "Volante de Chegada", icon: "arrow-up-right", type: "PROFILE", desc: "Elemento surpresa no terço final.", criteria: ">50% Entradas (Passe)", check: (d) => pct(d.entries_final_third_pass_pct) >= 50 },
        { name: "Volante Moderno", icon: "waypoints", type: "PROFILE", desc: "Combina marcação sólida com boa saída.", criteria: ">60% Progresso E 60% Duelos Def.", check: (d) => pct(d.prog_passes_succ_pct) >= 60 && pct(d.def_duels_succ_pct) >= 60 },
        { name: "Volante de Risco", icon: "triangle-alert", type: "ALERT", desc: "Taxa de acerto geral abaixo do ideal.", criteria: "<65% Ações Totais", check: (d) => pct(d.actions_succ_pct) < 65 }
    ],
    "MEIAS": [
        { name: "Playmaker Central", icon: "cast", type: "PROFILE", desc: "O cérebro do time, cria chances claras.", criteria: ">45% Passes Chave", check: (d) => pct(d.key_passes_succ_pct) >= 45 },
        { name: "Criador Vertical", icon: "route", type: "PROFILE", desc: "Busca sempre o passe para frente.", criteria: ">60% Entradas Terço Final", check: (d) => pct(d.entries_final_third_pass_pct) >= 60 },
        { name: "Meia de Condução", icon: "wind", type: "PROFILE", desc: "Carrega a bola para quebrar a defesa.", criteria: ">50% Entradas (Condução)", check: (d) => pct(d.entries_final_third_carry_pct) >= 50 },
        { name: "Garçom da Área", icon: "utensils", type: "PROFILE", desc: "Alimenta os atacantes dentro da área.", criteria: ">55% Passes na Área", check: (d) => pct(d.passes_box_succ_pct) >= 55 },
        { name: "Meia Driblador", icon: "zap", type: "PROFILE", desc: "Habilidade técnica para superar marcadores.", criteria: ">62% Dribles", check: (d) => pct(d.dribbles_succ_pct) >= 62 },
        { name: "Meia do Último Terço", icon: "sparkles", type: "PROFILE", desc: "Efetivo perto do gol adversário.", criteria: ">60% Dribles Terço Final", check: (d) => pct(d.dribbles_final_third_succ_pct) >= 60 },
        { name: "Meia Associativo", icon: "link", type: "PROFILE", desc: "Facilita o jogo coletivo com passes curtos.", criteria: ">88% Passes Certos", check: (d) => pct(d.passes_succ_pct) >= 88 },
        { name: "Meia Dinâmico", icon: "activity", type: "PROFILE", desc: "Participativo em todas as fases do jogo.", criteria: ">75% Ações Totais", check: (d) => pct(d.actions_succ_pct) >= 75 },
        { name: "Meia Decisivo", icon: "crosshair", type: "PROFILE", desc: "Gera ações de perigo na área rival.", criteria: ">50% Ações Área Adv.", check: (d) => pct(d.actions_opp_box_succ_pct) >= 50 },
        { name: "Meia Estéril", icon: "alert-triangle", type: "ALERT", desc: "Pouca criatividade efetiva.", criteria: "<25% Passes Chave E <45% Entradas", check: (d) => pct(d.key_passes_succ_pct) < 25 && pct(d.entries_final_third_pass_pct) < 45 }
    ],
    "ATACANTES": [
        { name: "Finalizador Letal", icon: "crosshair", type: "PROFILE", desc: "Mortal na frente do gol.", criteria: ">55% Pontaria (Chutes no Gol)", check: (d) => pct(d.shots_on_target_pct) >= 55 },
        { name: "Matador de Chances", icon: "target", type: "PROFILE", desc: "Aproveita bem as oportunidades claras.", criteria: ">45% Conversão Chances", check: (d) => pct(d.goal_chances_succ_pct) >= 45 },
        { name: "Predador da Área", icon: "box", type: "PROFILE", desc: "Sabe se posicionar e definir na área.", criteria: ">55% Ações na Área Adv", check: (d) => pct(d.actions_opp_box_succ_pct) >= 55 },
        { name: "Atacante de Apoio", icon: "handshake", type: "PROFILE", desc: "Sai da área para servir os companheiros.", criteria: ">45% Passes na Área", check: (d) => pct(d.passes_box_succ_pct) >= 45 },
        { name: "Atacante Driblador", icon: "zap", type: "PROFILE", desc: "Cria caos nas defesas com dribles.", criteria: ">60% Dribles Terço Final", check: (d) => pct(d.dribbles_final_third_succ_pct) >= 60 },
        { name: "Ponta Desequilibrante", icon: "wind", type: "PROFILE", desc: "Velocidade e habilidade pelas pontas.", criteria: ">62% Dribles E >50% Entradas", check: (d) => pct(d.dribbles_succ_pct) >= 62 && pct(d.entries_final_third_carry_pct) >= 50 },
        { name: "Atacante de Duelo", icon: "swords", type: "PROFILE", desc: "Ganha disputas físicas no ataque.", criteria: ">60% Duelos Ofensivos", check: (d) => pct(d.att_duels_succ_pct) >= 60 },
        { name: "Atacante Aéreo", icon: "move-vertical", type: "PROFILE", desc: "Forte no jogo aéreo ofensivo.", criteria: ">65% Duelos Aéreos", check: (d) => pct(d.aerial_duels_succ_pct) >= 65 },
        { name: "Atacante Completo", icon: "crown", type: "PROFILE", desc: "Destaca-se em finalização, área e duelo.", criteria: ">45% Pontaria/Área/Duelo", check: (d) => pct(d.shots_on_target_pct) >= 45 && pct(d.actions_opp_box_succ_pct) >= 45 && pct(d.att_duels_succ_pct) >= 55 },
        { name: "Pouco Impactante", icon: "siren", type: "ALERT", desc: "Participação ofensiva abaixo do esperado.", criteria: "<35% Pontaria E Ações Área", check: (d) => pct(d.shots_on_target_pct) < 35 && pct(d.actions_opp_box_succ_pct) < 35 }
    ]
};

// 4. Evaluation Function
function evaluatePlayerProfiles(d) {
    const macro = getMacroPosition(d.preferred_position);
    const rules = RULES_BY_MACRO[macro] || [];

    const results = {
        macro: macro,
        profiles: [],
        alerts: []
    };

    rules.forEach(rule => {
        if (rule.check(d)) {
            if (rule.type === 'PROFILE') results.profiles.push(rule);
            else if (rule.type === 'ALERT') results.alerts.push(rule);
        }
    });

    // Special Check: if no profiles, maybe add a generic one or leave empty
    if (results.profiles.length === 0 && macro !== 'DESCONHECIDO') {
        // Optional: results.profiles.push({ name: "Em Desenvolvimento", icon: "loader", type: "PROFILE" });
    }

    return results;
}

// 5. Render Traits (Updated UI with HOVER TOOLTIP)
function renderTraits(d) {
    const container = document.getElementById('view-traits-list');
    if (!container) return;

    const analysis = evaluatePlayerProfiles(d);

    let html = '';

    // Helper for Tooltip
    // We add 'group relative' to parent 
    // and the tooltip div inside.

    // Render Profiles (Gold/Premium Look)
    analysis.profiles.forEach(p => {
        html += `
            <div class="group relative flex items-center gap-3 bg-gradient-to-r from-[#D4AF37]/20 to-transparent p-3 rounded-r-xl border-l-4 border-[#D4AF37] cursor-help transition-all hover:bg-[#D4AF37]/30">
                <div class="w-8 h-8 rounded-full bg-[#D4AF37]/20 flex items-center justify-center text-[#D4AF37]">
                    <i data-lucide="${p.icon}" class="w-5 h-5"></i>
                </div>
                <div>
                    <h5 class="text-sm font-bold text-white leading-tight">${p.name}</h5>
                    <span class="text-[10px] text-[#D4AF37] uppercase tracking-wider font-bold">Estilo de Jogo</span>
                </div>

                <!-- NEW: HOVER TOOLTIP -->
                <div class="absolute bottom-full left-4 mb-2 w-[220px] bg-[#000] border border-[#D4AF37]/30 rounded-lg p-3 shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-[999] pointer-events-none">
                    <div class="flex items-center gap-2 mb-1">
                         <i data-lucide="${p.icon}" class="w-3 h-3 text-[#D4AF37]"></i>
                         <span class="text-[10px] font-bold uppercase text-[#D4AF37]">${p.name}</span>
                    </div>
                    <p class="text-[11px] text-gray-200 font-medium leading-snug mb-2 border-b border-white/10 pb-2">"${p.desc}"</p>
                    <div class="flex flex-col gap-1">
                        <span class="text-[9px] text-gray-500 uppercase font-bold">Critério:</span>
                        <span class="text-[10px] font-mono text-green-400 bg-green-400/10 px-1 py-0.5 rounded self-start">${p.criteria}</span>
                    </div>
                    <!-- Arrow -->
                    <div class="absolute top-full left-6 -mt-1 border-4 border-transparent border-t-[#D4AF37]/30"></div>
                </div>
            </div>
        `;
    });

    // Render Alerts (Red/Warning Look)
    analysis.alerts.forEach(a => {
        html += `
            <div class="group relative flex items-center gap-3 bg-gradient-to-r from-red-900/40 to-transparent p-3 rounded-r-xl border-l-4 border-red-500 cursor-help transition-all hover:bg-red-900/50">
                <div class="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center text-red-500">
                    <i data-lucide="${a.icon}" class="w-5 h-5"></i>
                </div>
                <div>
                    <h5 class="text-sm font-bold text-red-100 leading-tight">${a.name}</h5>
                    <span class="text-[10px] text-red-400 uppercase tracking-wider font-bold">Ponto de Atenção</span>
                </div>

                <!-- TOOLTIP ALERT -->
                <div class="absolute bottom-full left-4 mb-2 w-[220px] bg-[#000] border border-red-500/30 rounded-lg p-3 shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-[999] pointer-events-none">
                    <div class="flex items-center gap-2 mb-1">
                         <i data-lucide="${a.icon}" class="w-3 h-3 text-red-500"></i>
                         <span class="text-[10px] font-bold uppercase text-red-400">${a.name}</span>
                    </div>
                    <p class="text-[11px] text-gray-200 font-medium leading-snug mb-2 border-b border-white/10 pb-2">"${a.desc}"</p>
                    <div class="flex flex-col gap-1">
                        <span class="text-[9px] text-gray-500 uppercase font-bold">Critério:</span>
                        <span class="text-[10px] font-mono text-red-400 bg-red-400/10 px-1 py-0.5 rounded self-start">${a.criteria}</span>
                    </div>
                    <div class="absolute top-full left-6 -mt-1 border-4 border-transparent border-t-red-500/30"></div>
                </div>
            </div>
        `;
    });

    // Empty State
    if (analysis.profiles.length === 0 && analysis.alerts.length === 0) {
        html = `
            <div class="p-4 text-center text-gray-500 italic text-xs">
                Nenhum estilo de destaque identificado para as métricas atuais.
            </div>
        `;
    }

    container.innerHTML = html;

    // Create Icons
    if (window.lucide) lucide.createIcons();
}

function renderCircularMetrics(d) {
    const container = document.getElementById('view-circular-metrics-container');
    if (!container) return;

    // Logic: Calculate the 5 Radar Categories and show them all
    const getVal = (key) => {
        const v = parseFloat(d[key]);
        return isNaN(v) ? 0 : (v > 100 ? 100 : v);
    };

    const categories = [
        { id: 'FIN', label: 'FIN', full: 'FINALIZAÇÃO', fields: ['shots_on_target_pct', 'goal_chances_succ_pct'] },
        { id: 'PAS', label: 'PAS', full: 'PASSES', fields: ['passes_succ_pct', 'key_passes_succ_pct', 'crosses_succ_pct', 'prog_passes_succ_pct', 'long_passes_succ_pct', 'fwd_passes_final_third_succ_pct', 'passes_box_succ_pct'] },
        { id: 'DRI', label: 'DRI', full: 'DRIBLE', fields: ['dribbles_succ_pct', 'dribbles_final_third_succ_pct'] },
        { id: 'CON', label: 'CON', full: 'CONDUÇÃO', fields: ['entries_final_third_pass_pct', 'entries_final_third_carry_pct', 'actions_opp_box_succ_pct'] },
        { id: 'DEF', label: 'DEF', full: 'DEFESA', fields: ['aerial_duels_succ_pct', 'tackles_succ_pct', 'actions_succ_pct', 'challenges_won_pct', 'def_duels_succ_pct', 'att_duels_succ_pct'] }
    ];

    container.innerHTML = '';
    container.className = ''; // Reset

    // 1. Calculate Individual Scores
    const scoredCategories = categories.map(cat => {
        const vals = cat.fields.map(f => getVal(f));
        const nonZero = vals.filter(v => v > 0);
        let score = 0;
        if (nonZero.length > 0) {
            score = nonZero.reduce((a, b) => a + b, 0) / nonZero.length;
        }
        return { ...cat, score: Math.round(score) };
    });

    // 2. Calculate OVERALL (Weighted by Macro Position)
    // "Se é Zagueiro, a defesa tem peso dobrado..."
    const macroM = getMacroPosition(d.preferred_position);

    // Weights Dictionary
    const weights = {
        "ZAGUEIROS": { DEF: 2.0, PAS: 1.2, CON: 0.8, DRI: 0.5, FIN: 0.5 },
        "LATERAIS": { DEF: 1.5, CON: 1.5, PAS: 1.2, DRI: 1.0, FIN: 0.8 },
        "VOLANTES": { DEF: 1.5, PAS: 1.5, CON: 1.2, DRI: 0.8, FIN: 0.5 },
        "MEIAS": { PAS: 1.8, CON: 1.5, DRI: 1.2, FIN: 1.2, DEF: 0.8 },
        "ATACANTES": { FIN: 2.0, DRI: 1.5, CON: 1.2, PAS: 0.8, DEF: 0.5 }
    };

    const w = weights[macroM] || { DEF: 1, PAS: 1, CON: 1, DRI: 1, FIN: 1 };

    let totalScore = 0;
    let totalWeight = 0;

    scoredCategories.forEach(c => {
        if (c.score > 0) {
            const weight = w[c.id] || 1;
            totalScore += c.score * weight;
            totalWeight += weight;
        }
    });

    const overallScore = totalWeight > 0 ? Math.round(totalScore / totalWeight) : 0;

    // 3. Render
    // Container width needs to support 3 items of w-24 (approx 96px+gap). 
    // w-[350px] is enough for 3 x ~100px.
    container.className = 'flex flex-col items-center w-full md:w-[400px] mt-4 md:mt-0';

    // A. OVERALL BIG INDICATOR
    // Color Logic for Overall
    let ovColor = '#ef4444'; // Red
    if (overallScore >= 80) ovColor = '#10b981'; // Green
    else if (overallScore >= 60) ovColor = '#D4AF37'; // Gold
    else if (overallScore >= 40) ovColor = '#f59e0b'; // Amber

    const overallHtml = `
        <div class="relative w-32 h-32 flex items-center justify-center mb-6 group cursor-default">
            <!-- Glow -->
            <div class="absolute inset-0 rounded-full blur-xl opacity-20 group-hover:opacity-40 transition-opacity duration-500" style="background-color: ${ovColor}"></div>
            
            <!-- SVG Ring -->
            <svg class="w-full h-full transform -rotate-90 drop-shadow-2xl">
                <!-- Track -->
                <circle cx="64" cy="64" r="58" stroke="#1a1a1a" stroke-width="8" fill="none" />
                <!-- Progress -->
                <circle cx="64" cy="64" r="58" stroke="${ovColor}" stroke-width="8" fill="none"
                    stroke-dasharray="364" stroke-dashoffset="${364 - (364 * overallScore) / 100}"
                    class="transition-all duration-[2000ms] ease-out shadow-[0_0_15px_currentColor]"
                    stroke-linecap="round" />
            </svg>
            
            <!-- Inner Content -->
            <div class="absolute flex flex-col items-center justify-center text-center">
                <span class="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 mb-1">Geral</span>
                <span class="text-5xl font-black text-white font-serif-display tracking-tighter drop-shadow-lg leading-none" style="text-shadow: 0 0 20px ${ovColor}40">${overallScore}</span>
            </div>
        </div>
    `;

    // B. SMALL INDICATORS GRID (Standard: 1-3-2)
    // Row 1: FIN, PAS, DRI
    // Row 2: CON, DEF

    const row1 = scoredCategories.slice(0, 3);
    const row2 = scoredCategories.slice(3, 5);

    const renderMetricItem = (cat) => {
        const score = cat.score;
        let color = '#ef4444';
        if (score >= 80) color = '#10b981';
        else if (score >= 60) color = '#D4AF37';
        else if (score >= 40) color = '#f59e0b';

        const radius = 28;
        const circumference = 2 * Math.PI * radius;
        const offset = circumference - (score / 100) * circumference;

        return `
            <div class="relative w-20 h-20 flex items-center justify-center group/small transition-transform hover:scale-110 duration-300">
                 <!-- Icon Background -->
                 <div class="absolute inset-2 bg-[#1a1a1a] rounded-full border border-white/5 shadow-inner"></div>

                <svg class="w-full h-full transform -rotate-90 filter drop-shadow-md">
                    <circle cx="40" cy="40" r="${radius}" stroke="#333" stroke-width="4" fill="none" />
                    <circle cx="40" cy="40" r="${radius}" stroke="${color}" stroke-width="4" fill="none"
                        stroke-dasharray="${circumference}" 
                        stroke-dashoffset="${circumference}" 
                        data-target-offset="${offset}"
                        class="radial-metric-anim transition-all duration-[1500ms] ease-out"
                        stroke-linecap="round" />
                </svg>
                
                <div class="absolute flex flex-col items-center">
                    <span class="text-[8px] font-bold text-[#D4AF37] uppercase tracking-wider mb-0.5 group-hover/small:text-white transition-colors">${cat.label}</span>
                    <span class="text-xl font-bold text-white leading-none">${score}</span>
                </div>
            </div>
        `;
    };

    let gridHtml = '<div class="flex flex-col gap-4 items-center">';

    // Row 1 Container
    gridHtml += '<div class="flex gap-6 justify-center">';
    row1.forEach(cat => gridHtml += renderMetricItem(cat));
    gridHtml += '</div>';

    // Row 2 Container
    gridHtml += '<div class="flex gap-6 justify-center">';
    row2.forEach(cat => gridHtml += renderMetricItem(cat));
    gridHtml += '</div>';

    gridHtml += '</div>';

    container.innerHTML = overallHtml + gridHtml;

    // Trigger Animation
    setTimeout(() => {
        const circles = container.querySelectorAll('.radial-metric-anim');
        circles.forEach(c => {
            c.style.strokeDashoffset = c.dataset.targetOffset;
        });
    }, 100);

    // Call Glossary Render
    renderGlossary(d);
}

// 6. Render Glossary (Dynamic based on Assigned Traits)
function renderGlossary(d) {
    const container = document.getElementById('dynamic-glossary-container');
    if (!container) return;

    // Re-evaluate to get traits (cached or fresh)
    const analysis = evaluatePlayerProfiles(d);
    const allTraits = [...analysis.profiles, ...analysis.alerts];

    let html = '';

    if (allTraits.length > 0) {
        html = `
            <h3 class="text-[#D4AF37] font-bold mb-4 uppercase text-xs tracking-widest flex items-center gap-2">
                <i data-lucide="book-open" class="w-4 h-4"></i>
                Glossário do Atleta
            </h3>
            <ul class="space-y-3 text-xs text-gray-400">
        `;

        allTraits.forEach(t => {
            const isAlert = t.type === 'ALERT';
            const colorClass = isAlert ? 'text-red-400' : 'text-white';
            const iconColor = isAlert ? 'text-red-500' : 'text-[#D4AF37]';

            html += `
                <li class="flex items-start gap-3 border-b border-[#333]/50 pb-2 last:border-0">
                    <div class="mt-0.5 min-w-[16px]">
                        <i data-lucide="${t.icon}" class="w-4 h-4 ${iconColor}"></i>
                    </div>
                    <div>
                        <strong class="${colorClass} block mb-0.5">${t.name} ${isAlert ? '(Alerta)' : ''}</strong>
                        <span class="block leading-relaxed opacity-90">${t.desc}</span>
                    </div>
                </li>
            `;
        });
        html += `</ul>`;
    } else {
        // Fallback
        html = `
             <h3 class="text-[#D4AF37] font-bold mb-4 uppercase text-xs tracking-widest">
                Legenda de Ícones (Geral)</h3>
            <ul class="space-y-3 text-xs text-gray-400">
                <li class="flex items-center gap-3"><i data-lucide="shield" class="w-4 h-4 text-[#D4AF37]"></i><span><strong class="text-white">Defesa:</strong> Solidez e proteção.</span></li>
                <li class="flex items-center gap-3"><i data-lucide="wind" class="w-4 h-4 text-[#D4AF37]"></i><span><strong class="text-white">Velocidade:</strong> Drible e escape.</span></li>
                <li class="flex items-center gap-3"><i data-lucide="crosshair" class="w-4 h-4 text-[#D4AF37]"></i><span><strong class="text-white">Finalização:</strong> Gol e perigo.</span></li>
                <li class="flex items-center gap-3"><i data-lucide="network" class="w-4 h-4 text-[#D4AF37]"></i><span><strong class="text-white">Construção:</strong> Passes e visão.</span></li>
                <li class="flex items-center gap-3"><i data-lucide="siren" class="w-4 h-4 text-red-500"></i><span><strong class="text-red-400">Alerta:</strong> Abaixo da média.</span></li>
            </ul>
        `;
    }

    container.innerHTML = html;
    if (window.lucide) lucide.createIcons();
}

function getPositionBadge(fullPosition) {
    if (!fullPosition) return "N/A";
    const map = {
        "Goleiro": "GK",
        "Zagueiro Central": "CB", "Zagueiro Central Direito": "RCB", "Zagueiro Central Esquerdo": "LCB",
        "Lateral Direito": "RB", "Lateral Esquerdo": "LB",
        "Meia Central Defensivo": "CDM", "Meia Central": "CM", "Meia Atacante": "CAM",
        "Atacante Central Direito": "RW", "Atacante Central Esquerdo": "LW", "Centro Avante": "ST"
    };
    return map[fullPosition] || fullPosition.substring(0, 3).toUpperCase();
}

function calculateOverallScore(data) {
    // 1. Identification Variables
    // We only calculate based on existing percentage fields to be realistic
    let total = 0;
    let count = 0;

    // Filter strictly for percentage fields to avoid skewing score with counts (e.g. matches played)
    const numericFields = Object.keys(REPORT_SCHEMA).flatMap(k => REPORT_SCHEMA[k])
        .filter(f => f.type === 'number' && data[f.id] && f.id.endsWith('_pct'))
        .map(f => parseFloat(data[f.id]));

    numericFields.forEach(v => {
        // Double check range just in case
        if (v >= 0 && v <= 100) { total += v; count++; }
    });

    if (count > 0) return Math.round(total / count);
    return 0; // Return 0 if no data
}

function renderPositionMap(primary, secondaries = []) {
    const container = document.getElementById('view-heatmap-dots');
    container.innerHTML = '';

    // Position Coordinates (Top=0, Left=0 is Top-Left)
    // Assuming Vertical Field: Top is Attack, Bottom is Defense
    const positionsConfig = {
        'Goleiro': [{ t: 92, l: 50 }],
        'Zagueiro Central': [{ t: 80, l: 50 }],
        'Zagueiro Central Direito': [{ t: 80, l: 70 }],
        'Zagueiro Central Esquerdo': [{ t: 80, l: 30 }],
        'Lateral Esquerdo': [{ t: 60, l: 15 }],
        'Lateral Direito': [{ t: 60, l: 85 }],
        'Meia Central Defensivo': [{ t: 65, l: 50 }],
        'Meia Central': [{ t: 50, l: 50 }],
        'Meia Atacante': [{ t: 35, l: 50 }],
        'Atacante Central Esquerdo': [{ t: 25, l: 20 }],
        'Atacante Central Direito': [{ t: 25, l: 80 }],
        'Centro Avante': [{ t: 15, l: 50 }],
        // Wingbacks
        'Ala Esquerdo': [{ t: 50, l: 10 }],
        'Ala Direito': [{ t: 50, l: 90 }],
        // Defensive Mids sides
        'Meia Direito Defensivo': [{ t: 70, l: 70 }],
        'Meia Esquerdo Defensivo': [{ t: 70, l: 30 }],
        // Offensive Mids sides
        'Meia Direito Ofensivo': [{ t: 30, l: 70 }],
        'Meia Esquerdo Ofensivo': [{ t: 30, l: 30 }]
    };

    // Helper to render dots
    const renderDot = (posName, type) => {
        const dots = positionsConfig[posName] || [];
        dots.forEach(pos => {
            if (type === 'primary') {
                // Gold, Pulsing, Bright - Matched Size to Secondary but glowing
                const glow = document.createElement('div');
                glow.className = 'absolute w-8 h-8 rounded-full bg-[#D4AF37]/40 blur-md animate-pulse-gold z-10';
                glow.style.top = `${pos.t}%`;
                glow.style.left = `${pos.l}%`;
                glow.style.transform = 'translate(-50%, -50%)';
                container.appendChild(glow);

                const core = document.createElement('div');
                core.className = 'absolute w-5 h-5 rounded-full bg-[#fff] shadow-[0_0_10px_#D4AF37] z-20 border-2 border-[#D4AF37]';
                core.style.top = `${pos.t}%`;
                core.style.left = `${pos.l}%`;
                core.style.transform = 'translate(-50%, -50%)';
                container.appendChild(core);
            } else {
                // Dimmed, Smaller, Gray/Silver - Increased Size
                const dot = document.createElement('div');
                dot.className = 'absolute w-5 h-5 rounded-full bg-gray-500/30 border border-gray-400/50 z-0';
                dot.style.top = `${pos.t}%`;
                dot.style.left = `${pos.l}%`;
                dot.style.transform = 'translate(-50%, -50%)';
                container.appendChild(dot);
            }
        });
    };

    // Render Secondary First (Background)
    if (Array.isArray(secondaries)) {
        secondaries.forEach(p => renderDot(p, 'secondary'));
    }

    // Render Primary Last (Foreground)
    if (primary) {
        renderDot(primary, 'primary');
    }
}

function renderRadarChart(data) {
    const ctx = document.getElementById('view-radar-chart');
    if (!ctx) return;

    if (radarChartInstance) radarChartInstance.destroy();

    // Mapping Schema: Maps Report Fields to Radar Axes
    // If fields are empty, value defaults to 0.

    // Helper to safety check & normalize
    const getVal = (key) => {
        const v = parseFloat(data[key]);
        return isNaN(v) ? 0 : (v > 100 ? 100 : v); // Cap at 100 if %
    };

    // Detailed Composition Schema for Tooltips
    const compositionSchema = {
        'FIN': [
            { id: 'shots_on_target_pct', label: '% Chutes no Gol' },
            { id: 'goal_chances_succ_pct', label: '% Conversão Chances' }
        ],
        'PAS': [
            { id: 'passes_succ_pct', label: '% Passes Certos' },
            { id: 'key_passes_succ_pct', label: '% Passes Chave' },
            { id: 'crosses_succ_pct', label: '% Cruzamentos' },
            { id: 'prog_passes_succ_pct', label: '% Passes Prog.' },
            { id: 'long_passes_succ_pct', label: '% Passes Longos' },
            { id: 'fwd_passes_final_third_succ_pct', label: '% Passes Terço Final' },
            { id: 'passes_box_succ_pct', label: '% Passes na Área' }
        ],
        'DRI': [
            { id: 'dribbles_succ_pct', label: '% Dribles Certos' },
            { id: 'dribbles_final_third_succ_pct', label: '% Dribles T. Final' }
        ],
        'CON': [
            { id: 'entries_final_third_pass_pct', label: '% Entradas (Passe)' },
            { id: 'entries_final_third_carry_pct', label: '% Entradas (Cond)' },
            { id: 'actions_opp_box_succ_pct', label: '% Ações na Área' }
        ],
        'DEF': [
            { id: 'def_duels_succ_pct', label: '% Duelos Def.' },
            { id: 'aerial_duels_succ_pct', label: '% Duelos Aéreos' },
            { id: 'tackles_succ_pct', label: '% Desarmes' },
            { id: 'challenges_won_pct', label: '% Desafios' },
            { id: 'att_duels_succ_pct', label: '% Duelos Ofensivos' } // Included in classic DEF group
        ]
    };

    const categories = {
        'FIN': compositionSchema['FIN'].map(m => getVal(m.id)),
        'PAS': compositionSchema['PAS'].map(m => getVal(m.id)),
        'DRI': compositionSchema['DRI'].map(m => getVal(m.id)),
        'CON': compositionSchema['CON'].map(m => getVal(m.id)),
        'DEF': compositionSchema['DEF'].map(m => getVal(m.id))
    };

    const labels = ['FINALIZAÇÃO', 'PASSES', 'DRIBLE', 'CONDUÇÃO', 'DEFESA'];
    const keys = ['FIN', 'PAS', 'DRI', 'CON', 'DEF'];
    const values = [];

    keys.forEach((cat) => {
        const vals = categories[cat];
        const nonZeroOrNull = vals.filter(v => v > 0);
        let score = 0;
        if (nonZeroOrNull.length > 0) {
            score = nonZeroOrNull.reduce((a, b) => a + b, 0) / nonZeroOrNull.length;
        } else {
            score = 30; // Min Visual
        }
        values.push(Math.round(score));
    });

    radarChartInstance = new Chart(ctx, {
        type: 'radar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Performance',
                data: values,
                backgroundColor: 'rgba(212, 175, 55, 0.4)',
                borderColor: '#D4AF37',
                borderWidth: 2,
                pointBackgroundColor: '#fff',
                pointBorderColor: '#D4AF37',
                pointRadius: 4,
                pointHoverRadius: 6,
                // Custom data for tooltip access
                composition: keys.map(k => compositionSchema[k])
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                r: {
                    angleLines: { color: 'rgba(255, 255, 255, 0.1)' },
                    grid: { color: 'rgba(255, 255, 255, 0.1)' },
                    pointLabels: { color: '#ccc', font: { size: 10, weight: 'bold', family: 'Outfit' } },
                    ticks: { display: false, max: 100, min: 0 },
                    suggestedMin: 0,
                    suggestedMax: 100
                }
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.9)',
                    titleColor: '#D4AF37',
                    titleFont: { family: 'Outfit', size: 13, weight: 'bold' },
                    bodyColor: '#fff',
                    bodyFont: { family: 'Inter', size: 11 },
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 1,
                    padding: 10,
                    displayColors: false,
                    callbacks: {
                        label: function (context) {
                            return `Média da Categoria: ${context.raw}%`;
                        },
                        afterBody: function (context) {
                            const index = context[0].dataIndex;
                            const dataset = context[0].dataset;
                            const schemaList = dataset.composition[index];

                            if (!schemaList) return [];

                            let lines = ['']; // Spacer
                            lines.push('--- Composição ---');

                            schemaList.forEach(metric => {
                                let val = parseFloat(data[metric.id]);
                                if (isNaN(val)) val = 0;
                                // Only show if relevant (>0) or show all? 
                                // User asked to "demonstrar quais indicadores compõem", implying listing them.
                                // We'll show them, identifying zeros.
                                const valStr = val > 0 ? `${val}%` : '-';
                                lines.push(`${metric.label}: ${valStr}`);
                            });

                            return lines;
                        }
                    }
                }
            }
        }
    });
}

function renderMetricsList(d) {
    const list = document.getElementById('view-metrics-list');
    list.innerHTML = '';

    // Get all percentage fields that have values and are greater than 0
    const pctFields = Object.keys(REPORT_SCHEMA).flatMap(k => REPORT_SCHEMA[k])
        .filter(f => f.id.endsWith('_pct') && d[f.id] && d[f.id] !== "" && parseFloat(d[f.id]) > 0);

    if (pctFields.length === 0) {
        list.innerHTML = '<p class="text-xs text-gray-500 italic">Nenhum dado de destaque disponível.</p>';
        return;
    }

    // Sort by value (Highest first) to show strengths
    pctFields.sort((a, b) => parseFloat(d[b.id]) - parseFloat(d[a.id]));

    // SHOW ALL (No limit) - User Request
    const displayMetrics = pctFields;

    displayMetrics.forEach(f => {
        const val = parseFloat(d[f.id]);

        const item = document.createElement('div');
        item.innerHTML = `
            <div class="flex justify-between text-[10px] text-gray-400 mb-1.5 font-bold uppercase tracking-wider group-hover:text-gray-200 transition-colors">
                <span>${f.label.replace('%', '').replace('precisos', '').trim()}</span>
                <span class="text-white text-xs">${val}%</span>
            </div>
            <div class="h-2 bg-[#333] rounded-full overflow-hidden shadow-inner border border-white/5">
                <div class="h-full bg-gradient-to-r from-[#D4AF37] to-[#F8E79B] animate-fill-right shadow-[0_0_10px_rgba(212,175,55,0.4)]" style="--target-width: ${val}%"></div>
            </div>
        `;
        // Add hover effect container
        item.className = "group hover:bg-white/5 p-2 rounded-lg transition-all duration-300 border border-transparent hover:border-white/5";
        list.appendChild(item);
    });
}

// Legacy renderTraits removed. New engine uses evaluatePlayerProfiles.

function setText(id, val) { const el = document.getElementById(id); if (el) el.textContent = val; }
function showImage(imgId, placeId, src) {
    // Already handled in generatePreview specific logic
}

function editCurrentReport() {
    previewView.classList.add('hidden');
    formView.classList.remove('hidden');

    // Validate Data before blocking
    if (!currentReportData.player_name) {
        // Fallback for older reports that might use 'Identificação' keys or totally different structure
        // We try to remap or just open what we have.
    }

    // RESTORE VISIBILITY STATE
    const hasSpecificUsers = currentReportData.target_users && currentReportData.target_users.length > 0;
    if (hasSpecificUsers) {
        // Toggle UI to 'specific'
        const btnGroup = document.getElementById('btn-scout-vis-group-main');
        const btnSpecific = document.getElementById('btn-scout-vis-specific-main');

        if (btnGroup) {
            btnGroup.classList.remove('bg-blue-600', 'text-white');
            btnGroup.classList.add('bg-transparent', 'text-gray-400');
        }
        if (btnSpecific) {
            btnSpecific.classList.remove('bg-transparent', 'text-gray-400');
            btnSpecific.classList.add('bg-blue-600', 'text-white');
        }

        const container = document.getElementById('scouting-target-container-main');
        if (container) container.classList.remove('hidden');

        currentScoutingVisibility = 'specific';
        // Load checkboxes with selections
        loadScoutingTargetDataMain(currentReportData.target_users);
    } else {
        // Default to Group
        toggleScoutingVisibility('group');
    }

    // Force Render Form with current data
    // Ensure activeTab is set
    if (!activeTab) activeTab = "Identificacao";
    renderFormTabs();
    renderFormFields(activeTab);
}


// SUPABASE SAVE LOGIC
async function saveScoutingReport() {
    const btn = document.getElementById('btn-final-save');
    const originalText = btn ? btn.innerHTML : 'Salvando...';
    if (btn) { btn.disabled = true; btn.innerHTML = '<i data-lucide="loader-2" class="animate-spin"></i> Salvando...'; if (window.lucide) lucide.createIcons(); }

    console.log("Starting Save Process...");

    try {
        const user = await checkSession();
        if (!user) throw new Error("Sessão expirada. Faça login novamente.");

        // 1. Upload Images to Supabase Storage if new files exist
        // 1. Upload Images to Supabase Storage if new files exist (LEGACY CHECK - Most now handled immediately)
        // If we have files in currentReportFiles but NO URL in currentReportData, try upload now.
        const fileFields = ['player_img', 'team_img'];

        for (const field of fileFields) {
            // Check if we already have a valid URL (from immediate upload)
            const currentVal = currentReportData[field];
            if (currentVal && typeof currentVal === 'string' && currentVal.startsWith('http')) {
                console.log(`Field ${field} already has URL:`, currentVal);
                continue; // Skip, already uploaded
            }

            // ... (Only fallback to uploading file object if necessary, but skipping for simplicity as immediate upload is preferred)
        }

        // 2. Prepare Payload
        let targetGroups = [];
        let targetUsers = [];
        if (currentScoutingVisibility === 'group') {
            if (user.group_id) targetGroups.push(user.group_id);
        } else {
            const selected = document.querySelectorAll('.scouting-user-check-main:checked');
            targetUsers = Array.from(selected).map(cb => cb.value);
        }

        // Explicitly sanitize URL to prevent DB error
        let finalUrl = currentReportData.player_img || currentReportData.team_img || '#';
        if (finalUrl === null || finalUrl === undefined || finalUrl === '') finalUrl = '#';

        const payload = {
            title: currentReportData.player_name || 'Relatório sem nome',
            description: `${currentReportData.position || '-'} | ${currentReportData.team_name || '-'}`,
            report_type: 'scouting',
            content: currentReportData, // Save FULL JSON
            created_by: user.id,
            group_id: user.group_id,
            category: 'my_reports',
            // NEW EXPLICIT COLUMNS
            player_image_url: currentReportData.player_img,
            team_image_url: currentReportData.team_img,
            // Fallback for older logic
            image_url: currentReportData.player_img || currentReportData.team_img || null,
            url: finalUrl, // STRICTLY ENFORCED
            target_groups: targetGroups,
            target_users: targetUsers
        };

        // DEBUG: Verify Sharing Payload
        if (currentScoutingVisibility === 'specific') {
            console.log("DEBUG SHARE:", targetUsers);
            if (targetUsers.length === 0) {
                alert("Aviso: 'Selecionar Usuários' está ativo, mas nenhum usuário foi selecionado/capturado.");
            }
        }

        console.log("Final Payload to Save (Sanitized):", payload);

        // 3. Insert or Update Supabase
        let error;
        const editingId = window.currentEditingReportId; // usage of global tracker

        if (editingId) {
            const { error: updateError } = await window.supabase
                .from('reports')
                .update(payload)
                .eq('id', editingId);
            error = updateError;
        } else {
            const { error: insertError } = await window.supabase
                .from('reports')
                .insert([payload]);
            error = insertError;
        }

        if (error) throw error;

        alert('Relatório salvo com sucesso!');
        previewView.classList.add('hidden');
        listView.classList.remove('hidden');
        loadSavedScoutingReports(); // Reload grid
        currentReportFiles = {}; // Clear files
        currentReportData = {}; // Clear Data

    } catch (err) {
        console.error("Save Error:", err);
        alert('Erro ao salvar relatório: ' + (err.message || "Erro desconhecido"));
    } finally {
        if (btn) { btn.disabled = false; btn.innerHTML = originalText; }
    }
}

// SUPABASE LOAD LOGIC (Replaces LocalStorage)
window.loadSavedScoutingReports = async function () {
    if (!listView) initScoutingModule();
    const grid = document.getElementById('saved-scouting-grid');
    if (!grid) return;

    grid.innerHTML = '<div class="col-span-full text-center py-12"><i data-lucide="loader-2" class="w-8 h-8 animate-spin mx-auto text-blue-500"></i><p class="text-gray-500 mt-2">Carregando seus relatórios...</p></div>';
    if (window.lucide) lucide.createIcons();

    try {
        const currentUser = await checkSession();
        if (!currentUser) return;

        // LIMIT INDICATOR LOGIC
        const { count, error: countError } = await window.supabase
            .from('reports')
            .select('*', { count: 'exact', head: true })
            .eq('created_by', currentUser.id)
            .eq('report_type', 'scouting');

        const limitMap = { 'admin': '∞', 'gestor': 20, 'usuario': 5 };
        const userLimit = limitMap[currentUser.role] || 5;
        const currentCount = count || 0;

        // -----------------------------------------------------
        // INJECT LIMIT BANNER (BLUE THEME)
        // -----------------------------------------------------
        const listContainer = document.getElementById('scouting-list-view');
        let limitBanner = document.getElementById('scouting-limit-banner');

        if (!limitBanner && listContainer) {
            limitBanner = document.createElement('div');
            limitBanner.id = 'scouting-limit-banner';
            limitBanner.className = 'bg-blue-900/20 border border-blue-500/20 rounded-xl p-4 mb-6 flex items-center justify-between shadow-lg backdrop-blur-sm mx-1';

            // Insert after title
            if (listContainer.children.length > 0) {
                listContainer.insertBefore(limitBanner, listContainer.children[1]); // Index 1 is usually usage area
            } else {
                listContainer.prepend(limitBanner);
            }
        }

        if (limitBanner) {
            const isLimitReached = (userLimit !== '∞' && currentCount >= userLimit);

            limitBanner.innerHTML = `
                <div class="flex items-center gap-4">
                    <div class="bg-blue-500/10 p-2 rounded-full border border-blue-500/20">
                        <i data-lucide="users" class="w-5 h-5 text-blue-400"></i>
                    </div>
                    <div>
                        <h5 class="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Uso do Plano</h5>
                        <div class="flex items-baseline gap-2">
                            <span class="text-xl font-bold text-white">${currentCount}</span>
                            <span class="text-xs text-gray-500 font-medium">/ ${userLimit} atletas</span>
                        </div>
                    </div>
                </div>
                ${isLimitReached
                    ? '<div class="px-3 py-1.5 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5"><i data-lucide="lock" class="w-3 h-3"></i> Limite</div>'
                    : '<div class="px-3 py-1.5 bg-blue-500/10 border border-blue-500/20 rounded-lg text-blue-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5"><i data-lucide="check-circle-2" class="w-3 h-3"></i> Ativo</div>'
                }
            `;
        }

        // FETCH REPORTS
        // BUILD QUERY: Created by ME OR Shared with ME OR Shared with MY GROUP
        let query = window.supabase
            .from('reports')
            .select('*')
            .eq('report_type', 'scouting');

        const uid = currentUser.id;
        const gid = currentUser.group_id;

        // Note: Supabase .or() syntax requires comma-separated conditions
        // target_users.cs.{uid} means "target_users array contains uid"
        let orFilter = `created_by.eq.${uid},target_users.cs.{${uid}}`;

        if (gid) {
            orFilter += `,target_groups.cs.{${gid}}`;
        }

        query = query.or(orFilter).order('created_at', { ascending: false });

        const { data: reports, error } = await query;

        // CACHE REPORTS FOR COMPARISON
        loadedReportsCache = {};
        if (reports) {
            reports.forEach(r => loadedReportsCache[r.id] = r);
        }

        grid.innerHTML = '';

        if (error) throw error;

        // EMPTY STATE (BIG CARD - REQUESTED DESIGN)
        if (!reports || reports.length === 0) {
            grid.innerHTML = `
                <div class="col-span-full flex justify-center py-8">
                    <div onclick="createNewScoutingReport()" class="w-full max-w-2xl h-64 border-2 border-dashed border-blue-500/30 bg-[#0f1218] rounded-[20px] flex flex-col items-center justify-center cursor-pointer hover:bg-blue-500/5 hover:border-blue-400/60 transition-all group">
                        <div class="w-16 h-16 rounded-full bg-blue-600/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                            <i data-lucide="plus" class="w-8 h-8 text-blue-500"></i>
                        </div>
                        <h3 class="text-xl font-bold text-white mb-1 group-hover:text-blue-200 transition-colors">Inserir Novo Atleta</h3>
                        <p class="text-blue-400/60 text-sm font-medium">Gerencie a biblioteca de atletas monitorados.</p>
                    </div>
                </div>
            `;
            if (window.lucide) lucide.createIcons();
            return;
        }

        // ALWAYS RENDER 'NEW PLAYER' CARD FIRST (Requested Fix)
        const createCardHTML = `
            <div onclick="createNewScoutingReport()" class="bg-[#0f1218] rounded-xl border-2 border-dashed border-blue-500/30 p-5 flex flex-col items-center justify-center cursor-pointer hover:bg-blue-500/5 hover:border-blue-400/60 transition-all group h-full min-h-[220px]">
                <div class="w-14 h-14 rounded-full bg-blue-600/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <i data-lucide="plus" class="w-7 h-7 text-blue-500"></i>
                </div>
                <h3 class="text-lg font-bold text-white mb-1 group-hover:text-blue-200 transition-colors">Inserir Novo Atleta</h3>
                <p class="text-blue-400/60 text-xs font-medium text-center">Adicionar novo relatório</p>
            </div>
        `;
        grid.innerHTML = createCardHTML;

        // RENDER CARDS (BLUE THEME)
        reports.forEach(r => {
            const d = r.content || {};

            // PRIORITY ADJUSTMENT: Trust JSON content first, as it contains the latest edit. 
            // Only fall back to columns if JSON is missing data, or keep columns as sync mirrors only.
            // if (r.player_image_url) d.player_img = r.player_image_url;
            // if (r.team_image_url) d.team_img = r.team_image_url;

            // PRESERVE VISIBILITY SETTINGS
            d.target_users = r.target_users || [];
            d.target_groups = r.target_groups || [];

            // Prefer public URL if available
            const imgUrl = d.player_img || d.photo || null;

            const card = document.createElement('div');
            card.className = 'bg-[#18181b] rounded-xl shadow-lg border border-white/5 p-5 flex flex-col hover:border-blue-500/40 transition-all group relative overflow-hidden group';

            card.innerHTML = `
                <div class="absolute inset-0 bg-blue-500/0 group-hover:bg-blue-500/5 transition-colors duration-500"></div>
                
                <!-- COMPARISON CHECKBOX OVERLAY -->
                ${isComparisonMode ? `
                <div class="absolute top-3 right-3 z-30">
                    <input type="checkbox" onchange="handleComparisonCheck('${r.id}', this)" 
                        ${selectedComparisonIds.includes(r.id) ? 'checked' : ''}
                        class="w-6 h-6 accent-[#D4AF37] cursor-pointer shadow-lg">
                </div>
                ` : ''}

                <div class="relative z-10 flex items-center gap-4 mb-4 ${isComparisonMode ? 'opacity-50' : ''}" id="card-content-${r.id}">
                    <div class="w-12 h-12 rounded-full bg-black/50 overflow-hidden flex-shrink-0 border border-white/10 group-hover:border-blue-500/50 transition-colors flex items-center justify-center">
                        ${imgUrl
                    ? `<img src="${imgUrl}" class="w-full h-full object-cover" onerror="this.onerror=null; this.parentElement.innerHTML='<i data-lucide=\'image-off\' class=\'w-6 h-6 text-red-500/50\'></i>';">`
                    : `<i data-lucide="user" class="w-6 h-6 text-gray-500 group-hover:text-blue-400/70"></i>`
                }
                    </div>
                    <div>
                        <h4 class="font-bold text-white group-hover:text-blue-400 transition-colors line-clamp-1">${d.player_name || 'Sem Nome'}</h4>
                        <p class="text-xs text-gray-500">${d.team_name || '-'} | ${d.position || '-'}</p>
                    </div>
                </div>
                <!-- Hide actions in comparison mode -->
                <div class="relative z-10 mt-auto flex gap-2 border-t border-white/5 pt-3 ${isComparisonMode ? 'hidden' : ''}">
                    <button onclick='loadReportForPreview(${JSON.stringify(d).replace(/'/g, "&#39;")}, "${r.id}")' class="flex-1 bg-white/5 hover:bg-blue-600 hover:text-white text-gray-300 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all shadow-lg">
                        Visualizar
                    </button>
                    <button onclick="deleteSupabaseScoutingReport('${r.id}')" class="text-gray-600 hover:text-red-400 hover:bg-red-500/10 p-2 rounded transition-colors" title="Excluir"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
                </div>
                <!-- Selection Overlay Background -->
                ${isComparisonMode && selectedComparisonIds.includes(r.id) ? '<div class="absolute inset-0 bg-[#D4AF37]/10 border-2 border-[#D4AF37] rounded-xl pointer-events-none z-20"></div>' : ''}
             `;
            grid.appendChild(card);
        });
        if (window.lucide) lucide.createIcons();

    } catch (err) {
        console.error(err);
        grid.innerHTML = `<div class="text-red-500 col-span-full p-4 border border-red-500/20 bg-red-500/5 rounded-lg text-center">Erro ao carregar: ${err.message}</div>`;
    }
}

// Load for Preview (from Grid)
window.loadReportForPreview = function (data, reportId) {
    currentReportData = data;
    window.currentEditingReportId = reportId; // Track ID for updates

    // We don't have the original file objects, only URLs, so specific edits on files might need re-upload
    // but for text fields it's fine.

    // Switch to Preview View directly
    listView.classList.add('hidden');
    formView.classList.add('hidden');
    previewView.classList.remove('hidden');

    // Render Preview
    generatePreview();
}


window.deleteSupabaseScoutingReport = async function (id) {
    if (!confirm("Tem certeza?")) return;
    const { error } = await window.supabase.from('reports').delete().eq('id', id);
    if (error) alert("Erro: " + error.message);
    else loadSavedScoutingReports();
}

window.switchScoutingTab = function (tab) {
    const btnOverview = document.getElementById('tab-btn-overview');
    const btnStats = document.getElementById('tab-btn-stats');
    const btnGlossary = document.getElementById('tab-btn-glossary');

    // reset styles
    const inactiveClass = "text-gray-400 hover:text-white bg-transparent hover:bg-white/10";
    const activeClass = "text-[#D4AF37] bg-white/10 shadow-inner hover:bg-white/20";

    // Page Containers
    const page1 = document.getElementById('scouting-page-1'); // Overview
    const page2 = document.getElementById('scouting-page-2'); // Full Metrics
    const page3 = document.getElementById('scouting-page-3'); // Glossary

    // Footer Buttons
    const footerOverview = document.getElementById('footer-btn-overview');
    const footerStats = document.getElementById('footer-btn-stats');
    const footerGlossary = document.getElementById('footer-btn-glossary');

    const activeFooterClass = "w-3 h-3 rounded-full bg-[#D4AF37] hover:scale-125 transition-all cursor-pointer shadow-[0_0_10px_#D4AF37]";
    const inactiveFooterClass = "w-3 h-3 rounded-full bg-gray-800 hover:bg-gray-600 hover:scale-125 transition-all cursor-pointer";

    // Reset Buttons
    if (btnOverview) btnOverview.className = `px-6 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-300 ${tab === 'overview' ? activeClass : inactiveClass}`;
    if (btnStats) btnStats.className = `px-6 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-300 ${tab === 'stats' ? activeClass : inactiveClass}`;
    if (btnGlossary) btnGlossary.className = `px-6 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-300 ${tab === 'glossary' ? activeClass : inactiveClass}`;

    // Reset Footer Buttons
    if (footerOverview) footerOverview.className = tab === 'overview' ? activeFooterClass : inactiveFooterClass;
    if (footerStats) footerStats.className = tab === 'stats' ? activeFooterClass : inactiveFooterClass;
    if (footerGlossary) footerGlossary.className = tab === 'glossary' ? activeFooterClass : inactiveFooterClass;

    // Logic: Toggle Pages & Replay Animations
    if (tab === 'overview') {
        if (page1) page1.classList.remove('hidden');
        if (page2) page2.classList.add('hidden');
        if (page3) page3.classList.add('hidden');

        // Re-render to trigger "Loading" animations
        if (typeof currentReportData !== 'undefined' && currentReportData) {
            renderRadarChart(currentReportData);
            renderCircularMetrics(currentReportData);
            renderMetricsList(currentReportData);
        }

    } else if (tab === 'stats') {
        if (page1) page1.classList.add('hidden');
        if (page2) page2.classList.remove('hidden'); // This contains #view-full-metrics-grid
        if (page3) page3.classList.add('hidden');

        // Re-render to trigger "Loading" animations
        if (typeof currentReportData !== 'undefined' && currentReportData) {
            renderFullMetricsGrid(currentReportData);
        }

    } else if (tab === 'glossary') {
        if (page1) page1.classList.add('hidden');
        if (page2) page2.classList.add('hidden');
        if (page3) page3.classList.remove('hidden');
    }
}

// =========================================================
// FEATURE: ATHLETE COMPARISON
// =========================================================

window.initComparisonMode = function () {
    if (isComparisonMode) {
        resetComparisonSelection();
        return;
    }
    isComparisonMode = true;
    selectedComparisonIds = [];

    // Toggle UI
    const normalView = document.getElementById('scouting-list-view');
    if (normalView) {
        // We reload the grid to inject checkboxes
        loadSavedScoutingReports();
    }

    // Notify User
    const toast = document.createElement('div');
    toast.className = 'fixed bottom-8 left-1/2 -translate-x-1/2 bg-[#D4AF37] text-black px-6 py-3 rounded-xl font-bold shadow-2xl z-50 animate-bounce flex items-center gap-3';
    toast.innerHTML = '<i data-lucide="scale" class="w-5 h-5"></i> Modo Comparação Ativo: Selecione até 5 atletas.';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);

    if (window.lucide) lucide.createIcons();
}

window.handleComparisonCheck = function (id, el) {
    if (el.checked) {
        if (selectedComparisonIds.length >= 5) {
            el.checked = false;
            alert("Limite de 5 atletas para comparação atingido.");
            return;
        }
        selectedComparisonIds.push(id);
    } else {
        selectedComparisonIds = selectedComparisonIds.filter(x => x !== id);
    }

    // Visual Feedback on Card
    const cardContent = document.getElementById(`card-content-${id}`);
    if (cardContent) {
        // Find parent card (2 levels up roughly: overlay -> card)
        // Actually the checkbox is absolute on card, so parent is the card div relative container
        // We reload the whole grid to apply the "Selection Overlay" div safely or just use simple class toggles
        loadSavedScoutingReports(); // Reloading is safest to apply all overlays correctly
    } else {
        loadSavedScoutingReports();
    }

    // If we have selections, we could show a floating action button to "Compare Now"
    // But we are using the modal approach.
    checkTriggerComparison();
}

// Logic to auto-open comparison view if needed, or update a persistent floating bar
function checkTriggerComparison() {
    // If at least 1, we show a floating action bar? 
    // Or we just wait for user to click "Comparar" again?
    // Let's add a Floating Action Button if > 1

    let fab = document.getElementById('comparison-fab');
    if (selectedComparisonIds.length >= 1) { // Changed to 1 to allow cancelling even with 1 selection
        if (!fab) {
            fab = document.createElement('div');
            fab.id = 'comparison-fab';
            fab.className = 'fixed bottom-8 right-8 flex flex-col items-end gap-3 z-50 animate-fade-in-up';
            document.body.appendChild(fab);
        }

        fab.innerHTML = `
            <button onclick="resetComparisonSelection()" class="bg-red-500 hover:bg-red-600 text-white p-3 rounded-full shadow-xl transition-transform hover:scale-110" title="Cancelar Comparação">
                <i data-lucide="x" class="w-5 h-5"></i>
            </button>
            <button onclick="renderComparisonView()" class="bg-[#D4AF37] hover:bg-white text-black font-bold px-6 py-4 rounded-full shadow-2xl flex items-center gap-2 transition-all hover:scale-105">
                <i data-lucide="scale" class="w-5 h-5"></i> Comparar (${selectedComparisonIds.length})
            </button>
        `;
        if (window.lucide) lucide.createIcons();
    } else {
        if (fab) fab.remove();
    }
}

window.renderComparisonView = function () {
    if (selectedComparisonIds.length < 2) {
        alert("Selecione pelo menos 2 atletas para comparar.");
        return;
    }

    // Switch Views
    listView.classList.add('hidden');
    comparisonView.classList.remove('hidden');

    // Update Badge
    const badge = document.getElementById('comparison-count-badge');
    if (badge) badge.textContent = `${selectedComparisonIds.length} selecionados`;

    // Hide FAB
    const fab = document.getElementById('comparison-fab');
    if (fab) fab.remove();

    // Render Grid
    const grid = document.getElementById('comparison-content-grid');
    const empty = document.getElementById('comparison-empty-state');

    empty.classList.add('hidden');
    grid.classList.remove('hidden');

    grid.innerHTML = '<div class="text-center py-12"><i data-lucide="loader-2" class="animate-spin w-8 h-8 text-[#D4AF37] mx-auto"></i><p class="mt-2 text-gray-500">Gerando comparativo...</p></div>';
    if (window.lucide) lucide.createIcons();

    // Get Data
    const players = selectedComparisonIds.map(id => loadedReportsCache[id]).filter(Boolean);

    // Build Table HTML
    setTimeout(() => {
        let html = `
        <table class="w-full text-left border-collapse min-w-[800px]">
            <thead>
                <tr>
                    <th class="p-4 border-b border-white/10 bg-black/20 sticky left-0 z-20 min-w-[200px] text-[#D4AF37] font-bold uppercase text-xs tracking-wider">
                        Indicador
                    </th>
                    ${players.map(p => {
            const d = p.content || {};
            const img = d.player_img || d.photo || null;
            return `
                        <th class="p-4 border-b border-white/10 text-center min-w-[180px]">
                            <div class="flex flex-col items-center gap-3">
                                <div class="w-16 h-16 rounded-full border-2 border-white/10 overflow-hidden bg-black/50">
                                    ${img ? `<img src="${img}" class="w-full h-full object-cover">` : `<i data-lucide="user" class="w-8 h-8 text-gray-600 mt-4"></i>`}
                                </div>
                                <div>
                                    <div class="text-sm font-bold text-white leading-tight">${d.player_name || 'Desconhecido'}</div>
                                    <div class="text-[10px] text-gray-500 uppercase font-bold mt-1">${d.team_name || '-'}</div>
                                    <div class="inline-block px-2 py-0.5 bg-[#D4AF37]/20 text-[#D4AF37] text-[10px] font-bold rounded mt-1 border border-[#D4AF37]/30">${d.priority_position || d.preferred_position || 'N/A'}</div>
                                </div>
                            </div>
                        </th>
                        `;
        }).join('')}
                </tr>
            </thead>
            <tbody class="divide-y divide-white/5">
        `;

        // SECTIONS DEFINITION
        const sections = [
            {
                title: "Perfil Físico",
                rows: [
                    { label: "Idade", key: "age", suffix: " anos" },
                    { label: "Altura", key: "height", suffix: " cm" },
                    { label: "Peso", key: "weight", suffix: " kg" },
                    { label: "Pé Preferido", key: "preferred_foot", suffix: "" }
                ]
            },
            {
                title: "Desempenho Geral",
                rows: [
                    { label: "Partidas", key: "matches_played" },
                    { label: "Minutos", key: "minutes_played" },
                    { label: "Score Geral (0-100)", key: "calculated_score", isScore: true } // Need to calc on fly?
                ]
            },
            {
                title: "Ataque & Gols",
                rows: [
                    { label: "Gols", key: "goals" },
                    { label: "xG (Gols Esperados)", key: "xg" }, // If available
                    { label: "Chutes no Gol", key: "shots_on_goal" },
                    { label: "% Conversão", key: "shots_on_target_pct", suffix: "%" }
                ]
            },
            {
                title: "Criação",
                rows: [
                    { label: "Assistências", key: "assists" },
                    { label: "Passes Chave", key: "key_passes" },
                    { label: "Dribles Certos", key: "dribbles_succ" },
                    { label: "% Dribles", key: "dribbles_succ_pct", suffix: "%" }
                ]
            },
            {
                title: "Defensivo",
                rows: [
                    { label: "Desarmes", key: "tackles_succ" },
                    { label: "Interceptações", key: "interceptions" },
                    { label: "Duelos Aéreos Ganhos", key: "aerial_duels_succ" },
                    { label: "Bolas Recuperadas", key: "ball_recoveries" }
                ]
            }
        ];

        sections.forEach(section => {
            // Section Header
            html += `
                <tr class="bg-white/5">
                    <td colspan="${players.length + 1}" class="p-3 text-xs font-bold text-gray-400 uppercase tracking-widest pl-4">
                        ${section.title}
                    </td>
                </tr>
            `;

            section.rows.forEach(row => {
                // Find Max value for heatmapping (simple green highlight for winner)
                let maxVal = -Infinity;
                players.forEach(p => {
                    let v = parseFloat((p.content || {})[row.key]);
                    // Calculate score if needed
                    if (row.isScore) {
                        try { v = calculateOverallScore(p.content || {}); } catch (e) { v = 0; }
                    }
                    if (!isNaN(v) && v > maxVal) maxVal = v;
                });

                html += `<tr class="hover:bg-white/5 transition-colors">
                    <td class="p-4 text-sm text-gray-300 font-medium sticky left-0 bg-[#121212] z-10 border-r border-white/5">
                        ${row.label}
                    </td>`;

                players.forEach(p => {
                    const d = p.content || {};
                    let rawVal = d[row.key] || 0;

                    if (row.isScore) {
                        try { rawVal = calculateOverallScore(d); } catch (e) { rawVal = '-'; }
                    }

                    const numVal = parseFloat(rawVal);
                    const isWinner = (!isNaN(numVal) && numVal === maxVal && maxVal > 0);

                    const cellClass = isWinner ? 'text-green-400 font-bold bg-green-500/10' : 'text-gray-400';
                    const icon = isWinner ? '<i data-lucide="trophy" class="w-3 h-3 inline ml-1 text-green-500"></i>' : '';

                    html += `
                        <td class="p-4 text-center text-sm ${cellClass} border-r border-white/5 last:border-0">
                            ${rawVal}${row.suffix || ''} ${icon}
                        </td>
                    `;
                });
                html += `</tr>`;
            });
        });

        html += `</tbody></table>`;

        // Add "View Report" button at bottom
        html += `
            <div class="flex sticky bottom-0 bg-black/80 backdrop-blur-md p-4 border-t border-white/10 z-30">
               <div class="min-w-[200px]"></div>
               ${players.map((p, idx) => `
                   <div class="flex-1 text-center min-w-[180px]">
                       <button onclick='loadReportForPreview(${JSON.stringify(p.content || {}).replace(/'/g, "&#39;")}, "${p.id}")' 
                           class="text-[10px] font-bold uppercase tracking-widest text-[#D4AF37] hover:text-white border border-[#D4AF37]/30 hover:border-[#D4AF37] px-4 py-2 rounded transition-all">
                           Ver Relatório
                       </button>
                   </div>
               `).join('')}
            </div>
        `;

        grid.innerHTML = html;
        if (window.lucide) lucide.createIcons();
    }, 500);
}

window.closeComparisonView = function () {
    comparisonView.classList.add('hidden');
    listView.classList.remove('hidden');
    // Ensure FAB is visible to allow "Canceling" the add action (returning to comparison)
    checkTriggerComparison();
}

window.resetComparisonSelection = function () {
    selectedComparisonIds = [];
    isComparisonMode = false;

    // reset UI
    loadSavedScoutingReports();

    // remove buttons
    const fab = document.getElementById('comparison-fab');
    if (fab) fab.remove();

    // close view if open
    closeComparisonView();
}

// =========================================================
// REFINED COMPARISON VIEW (Dynamic Schema + Add Feature)
// =========================================================

window.renderComparisonView = function () {
    if (selectedComparisonIds.length < 1) {
        // Allow 1
    }

    // Switch Views
    listView.classList.add('hidden');
    comparisonView.classList.remove('hidden');

    // Update Badge
    const badge = document.getElementById('comparison-count-badge');
    if (badge) badge.textContent = `${selectedComparisonIds.length} selecionados`;

    // Hide FAB
    const fab = document.getElementById('comparison-fab');
    if (fab) fab.remove();

    // Render Grid
    const grid = document.getElementById('comparison-content-grid');
    const empty = document.getElementById('comparison-empty-state');

    empty.classList.add('hidden');
    grid.classList.remove('hidden');

    grid.innerHTML = '<div class="text-center py-12"><i data-lucide="loader-2" class="animate-spin w-8 h-8 text-[#D4AF37] mx-auto"></i><p class="mt-2 text-gray-500">Gerando comparativo completo...</p></div>';
    if (window.lucide) lucide.createIcons();

    // Get Data
    const players = selectedComparisonIds.map(id => loadedReportsCache[id]).filter(Boolean);
    const hasSpace = players.length < 5;

    // Build Table HTML
    setTimeout(() => {
        // --- SPLIT LAYOUT CONTAINER ---
        let html = `
        <div class="flex flex-col lg:flex-row gap-6">
            <!-- LEFT: SCROLLABLE TABLE -->
            <div class="flex-1 overflow-x-auto rounded-xl border border-white/10 bg-[#121212]">
                <table class="w-full text-left border-collapse min-w-[600px]">
                    <thead>
                        <tr>
                            <th class="p-4 border-b border-white/10 bg-black/20 sticky left-0 z-20 min-w-[200px] text-[#D4AF37] font-bold uppercase text-xs tracking-wider">
                                <div class="flex flex-col gap-2">
                                    <span>Indicador</span>
                                    <button onclick="toggleComparisonPer90()" class="flex items-center gap-2 px-2 py-1 rounded border ${isComparisonPer90 ? 'bg-[#D4AF37] text-black border-[#D4AF37]' : 'bg-transparent text-gray-400 border-gray-600'} text-[10px] font-bold uppercase transition-all hover:border-white w-max">
                                        <i data-lucide="${isComparisonPer90 ? 'clock' : 'hash'}" class="w-3 h-3"></i>
                                        ${isComparisonPer90 ? 'Por 90 min' : 'Absoluto'}
                                    </button>
                                </div>
                            </th>
                            ${players.map((p, idx) => {
            const d = p.content || {};
            const img = d.player_img || d.photo || null;
            const colors = ['#D4AF37', '#06b6d4', '#ef4444', '#a855f7', '#10b981']; // Gold, Cyan, Red, Purple, Green
            const pColor = colors[idx % colors.length];

            return `
                                <th class="p-4 border-b border-white/10 text-center min-w-[160px]">
                                    <div class="flex flex-col items-center gap-3">
                                        <div class="w-14 h-14 rounded-full border-2 border-[${pColor}] overflow-hidden bg-black/50 hover:border-[#D4AF37] transition-colors relative group shadow-[0_0_10px_${pColor}40]">
                                            ${img ? `<img src="${img}" class="w-full h-full object-cover">` : `<i data-lucide="user" class="w-8 h-8 text-gray-600 mt-4"></i>`}
                                            <div class="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer" onclick="handleComparisonCheck('${p.id}', {checked: false}); renderComparisonView();">
                                                <i data-lucide="x" class="text-red-500 w-6 h-6"></i>
                                            </div>
                                        </div>
                                        <div>
                                            <div class="text-sm font-bold text-white leading-tight line-clamp-1" style="color: ${pColor}">${d.player_name || 'Desconhecido'}</div>
                                            <div class="text-[10px] text-gray-500 uppercase font-bold mt-1 line-clamp-1">${d.team_name || '-'}</div>
                                        </div>
                                    </div>
                                </th>
                                `;
        }).join('')}
                            
                            ${hasSpace ? `
                            <th class="p-4 border-b border-white/10 text-center min-w-[120px] align-middle">
                                <button onclick="closeComparisonView(); showToast('Selecione mais atletas para comparar', 'info');" 
                                    class="w-12 h-12 rounded-full border-2 border-dashed border-white/20 hover:border-[#D4AF37] hover:bg-[#D4AF37]/10 flex items-center justify-center transition-all mx-auto group">
                                    <i data-lucide="plus" class="w-6 h-6 text-gray-500 group-hover:text-[#D4AF37]"></i>
                                </button>
                            </th>
                            ` : ''}
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-white/5">
        `;

        // DYNAMIC SECTIONS FROM REPORT_SCHEMA
        // Ensure REPORT_SCHEMA is available. It is defined at top of file.
        const groups = Object.keys(REPORT_SCHEMA);

        groups.forEach(groupName => {
            if (groupName === 'Observacoes') return;

            const fields = REPORT_SCHEMA[groupName].filter(f => f.type !== 'file' && f.type !== 'textarea');
            if (fields.length === 0) return;

            // Section Header
            html += `
                <tr class="bg-white/5">
                    <td colspan="${players.length + 1 + (hasSpace ? 1 : 0)}" class="p-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-4">
                        ${groupName}
                    </td>
                </tr>
            `;

            fields.forEach(field => {
                const isNumeric = field.type === 'number';
                let maxVal = -Infinity;

                if (isNumeric) {
                    players.forEach(p => {
                        const val = parseFloat((p.content || {})[field.id]);
                        if (!isNaN(val) && val > maxVal) maxVal = val;
                    });
                }

                html += `<tr class="hover:bg-white/5 transition-colors group/row">
                    <td class="p-3 text-xs text-gray-300 font-medium sticky left-0 bg-[#121212] z-10 border-r border-white/5 group-hover/row:bg-[#1a1a1a] transition-colors">
                        ${field.label}
                    </td>`;

                players.forEach(p => {
                    // ... (Metric rendering logic remains same, just adjusted padding)
                    const d = p.content || {};
                    let rawVal = d[field.id];
                    if (rawVal === undefined || rawVal === null) rawVal = '-';
                    let displayVal = rawVal;
                    let isWinner = false;
                    let cellClass = 'text-gray-400';
                    let icon = '';

                    if (isNumeric && rawVal !== '-') {
                        let numVal = parseFloat(rawVal);

                        // Per 90 Logic Reuse
                        if (isComparisonPer90) {
                            const excluded = ['age', 'height', 'weight', 'shirt_number', 'matches_played', 'minutes_played'];
                            const isPercentage = field.id.includes('_pct') || field.label.includes('%');
                            if (!excluded.includes(field.id) && !isPercentage) {
                                const mins = parseFloat((p.content || {})['minutes_played'] || 0);
                                if (mins > 0) {
                                    numVal = (numVal / mins) * 90;
                                    displayVal = numVal.toFixed(2);
                                } else {
                                    displayVal = '-';
                                    numVal = -Infinity;
                                }
                            }
                        }

                        // Re-calc Max for Highlight ( Simplified for brevity, assumes maxVal logic similar to previously implemented)
                        if (isComparisonPer90) {
                            let localMax = -Infinity;
                            players.forEach(tempP => {
                                const tempD = tempP.content || {};
                                const tempMins = parseFloat(tempD.minutes_played || 0);
                                let tempVal = parseFloat(tempD[field.id]);
                                const tempExcluded = ['age', 'height', 'weight', 'shirt_number', 'matches_played', 'minutes_played'];
                                const tempIsPct = field.id.includes('_pct') || field.label.includes('%');
                                if (!isNaN(tempVal) && !tempExcluded.includes(field.id) && !tempIsPct && tempMins > 0) {
                                    const normalized = (tempVal / tempMins) * 90;
                                    if (normalized > localMax) localMax = normalized;
                                } else if (!isNaN(tempVal) && (tempExcluded.includes(field.id) || tempIsPct)) {
                                    if (tempVal > localMax) localMax = tempVal;
                                }
                            });
                            maxVal = localMax;
                        }

                        if (isComparisonPer90 && typeof displayVal === 'string' && displayVal !== '-') {
                            isWinner = parseFloat(displayVal) === parseFloat(maxVal.toFixed(2));
                        } else if (!isComparisonPer90) {
                            isWinner = (numVal === maxVal && maxVal > 0);
                        }

                        if (field.id.includes('_pct') || field.label.includes('%')) {
                            if (!String(displayVal).includes('%')) displayVal += '%';
                        }

                        if (isWinner) {
                            cellClass = 'text-green-400 font-bold bg-green-500/10';
                            icon = '<i data-lucide="trophy" class="w-3 h-3 inline ml-1 text-green-500"></i>';
                        }
                    } else {
                        if (Array.isArray(rawVal)) displayVal = rawVal.join(', ');
                    }

                    html += `
                        <td class="p-3 text-center text-xs ${cellClass} border-r border-white/5 last:border-0 group-hover/row:bg-[#1a1a1a]">
                            ${displayVal} ${icon}
                        </td>
                     `;
                });

                if (hasSpace) {
                    html += `<td class="p-3 bg-transparent border-r border-white/5"></td>`;
                }

                html += `</tr>`;
            });
        });

        html += `   </tbody>
                </table>
            </div>

            <!-- RIGHT: RADAR CHART (STICKY) -->
            <div class="w-full lg:w-[400px] flex-shrink-0">
                <div class="sticky top-24 bg-[#18181b] border border-white/10 rounded-xl p-6 shadow-2xl">
                    <h3 class="text-[#D4AF37] font-bold text-sm uppercase tracking-widest mb-6 flex items-center gap-2">
                        <i data-lucide="radar" class="w-4 h-4"></i> Comparativo Técnico
                    </h3>
                    <div class="relative h-[350px] w-full">
                        <canvas id="comparison-radar-chart"></canvas>
                    </div>
                     <div class="mt-4 flex flex-wrap justify-center gap-3">
                        ${players.map((p, idx) => {
            const colors = ['#D4AF37', '#06b6d4', '#ef4444', '#a855f7', '#10b981'];
            const c = colors[idx % colors.length];
            return `
                                <div class="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-gray-400 bg-white/5 px-2 py-1 rounded-full border border-white/10">
                                    <div class="w-2 h-2 rounded-full" style="background-color: ${c}; box-shadow: 0 0 5px ${c}"></div>
                                    ${(p.content || {}).player_name || 'Atleta ' + (idx + 1)}
                                </div>
                             `
        }).join('')}
                    </div>
                </div>
            </div>
        </div>
        `;

        grid.innerHTML = html;
        if (window.lucide) lucide.createIcons();

        // Render Chart
        renderComparisonRadarChart(players);

    }, 500);
}

// Helper to toggle mode
window.toggleComparisonPer90 = function () {
    isComparisonPer90 = !isComparisonPer90;
    renderComparisonView();
}

let comparisonChartInstance = null;

window.renderComparisonRadarChart = function (players) {
    const ctx = document.getElementById('comparison-radar-chart');
    if (!ctx) return;

    if (comparisonChartInstance) comparisonChartInstance.destroy();

    // Helper to safety check & normalize
    const getVal = (data, key) => {
        const v = parseFloat(data[key]);
        return isNaN(v) ? 0 : (v > 100 ? 100 : v); // Cap at 100 if %
    };

    // Same composition schema as individual report
    const compositionSchema = {
        'FIN': [
            { id: 'shots_on_target_pct', label: '% Chutes no Gol' },
            { id: 'goal_chances_succ_pct', label: '% Conversão Chances' }
        ],
        'PAS': [
            { id: 'passes_succ_pct', label: '% Passes Certos' },
            { id: 'key_passes_succ_pct', label: '% Passes Chave' },
            { id: 'crosses_succ_pct', label: '% Cruzamentos' },
            { id: 'prog_passes_succ_pct', label: '% Passes Prog.' },
            { id: 'long_passes_succ_pct', label: '% Passes Longos' },
            { id: 'fwd_passes_final_third_succ_pct', label: '% Passes Terço Final' },
            { id: 'passes_box_succ_pct', label: '% Passes na Área' }
        ],
        'DRI': [
            { id: 'dribbles_succ_pct', label: '% Dribles Certos' },
            { id: 'dribbles_final_third_succ_pct', label: '% Dribles T. Final' }
        ],
        'CON': [
            { id: 'entries_final_third_pass_pct', label: '% Entradas (Passe)' },
            { id: 'entries_final_third_carry_pct', label: '% Entradas (Cond)' },
            { id: 'actions_opp_box_succ_pct', label: '% Ações na Área' }
        ],
        'DEF': [
            { id: 'def_duels_succ_pct', label: '% Duelos Def.' },
            { id: 'aerial_duels_succ_pct', label: '% Duelos Aéreos' },
            { id: 'tackles_succ_pct', label: '% Desarmes' },
            { id: 'challenges_won_pct', label: '% Desafios' },
            { id: 'att_duels_succ_pct', label: '% Duelos Ofensivos' }
        ]
    };

    const keys = ['FIN', 'PAS', 'DRI', 'CON', 'DEF'];
    const labels = ['FINALIZAÇÃO', 'PASSES', 'DRIBLE', 'CONDUÇÃO', 'DEFESA'];
    const colors = ['#D4AF37', '#06b6d4', '#ef4444', '#a855f7', '#10b981'];

    const datasets = players.map((p, idx) => {
        const d = p.content || {};
        const values = [];
        const color = colors[idx % colors.length];

        keys.forEach(cat => {
            const metrics = compositionSchema[cat];
            const vals = metrics.map(m => getVal(d, m.id));
            const nonZero = vals.filter(v => v > 0);

            let score = 0;
            if (nonZero.length > 0) {
                // Average of non-zero metrics
                score = nonZero.reduce((a, b) => a + b, 0) / nonZero.length;
            } else {
                // Check if ANY value exists in that category, if all are 0/empty, maybe score is 0. 
                // But for visual consistency we might use a minimum floor logic if preferred, 
                // here we will stick to 0 if really no data.
                // NOTE: Original Radar uses '30' as visual min if no data? 
                // Let's stick to pure data here. 
                score = 10; // Visual floor
            }
            values.push(Math.round(score));
        });

        return {
            label: d.player_name || `Atleta ${idx + 1}`,
            data: values,
            backgroundColor: `${color}20`, // 20% opacity
            borderColor: color,
            borderWidth: 2,
            pointBackgroundColor: color,
            pointBorderColor: '#fff',
            pointRadius: 3,
            fill: true
        };
    });

    comparisonChartInstance = new Chart(ctx, {
        type: 'radar',
        data: {
            labels: labels,
            datasets: datasets
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                r: {
                    angleLines: { color: 'rgba(255, 255, 255, 0.1)' },
                    grid: { color: 'rgba(255, 255, 255, 0.1)' },
                    pointLabels: {
                        color: '#ccc',
                        font: { size: 9, weight: 'bold', family: 'Outfit' }
                    },
                    ticks: { display: false, max: 100, min: 0 },
                    suggestedMin: 0,
                    suggestedMax: 100
                }
            },
            plugins: {
                legend: {
                    display: false // We use custom legend
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.9)',
                    titleColor: '#D4AF37'
                }
            }
        }
    });

}

// =========================================================
// VIEW MODE LOGIC (Deep Link Support)
// =========================================================
document.addEventListener('DOMContentLoaded', async () => {
    // 1. Check for URL Params
    const urlParams = new URLSearchParams(window.location.search);
    const reportId = urlParams.get('report_id');
    const isViewMode = urlParams.get('view_mode') === 'true';

    if (reportId && isViewMode) {
        console.log("View Mode Active for Report:", reportId);

        // Force Open Scouting Section (Monte seu Relatório)
        if (typeof openDashboardSection === 'function') {
            openDashboardSection('build_report');
        } else {
            console.warn("openDashboardSection function not found. UI might not stick.");
        }

        // --- ISOLATION MODE ---
        // Hide Module Navigation & Lists to create a "Mirror" effect
        const setupContainer = document.getElementById('scouting-list-view');
        const formContainer = document.getElementById('scouting-form-view');
        // Hide the "Monte o seu Relatório" header and back button (we will provide our own)
        const moduleHeader = document.querySelector('#custom-report-module > .flex.items-center.gap-4.mb-6');

        if (setupContainer) setupContainer.classList.add('hidden');
        if (formContainer) formContainer.classList.add('hidden');
        if (moduleHeader) moduleHeader.classList.add('hidden');

        // Hide sensitive controls
        const saveBtns = document.getElementById('fab-actions');
        if (saveBtns) saveBtns.classList.add('hidden');

        // Hide inputs section if desired, or just overwrite them?
        // Ideally, we populate the inputs AND trigger generation.
        // But for a cleaner view, we might want to hide the input form container.
        // For now, let's just populate and scroll to preview.

        try {
            // Fetch Report
            const { data: report, error } = await window.supabase
                .from('reports')
                .select('*')
                .eq('id', reportId)
                .single();

            if (error) throw error;
            if (!report) throw new Error("Relatório não encontrado.");

            // Populate Form from Content
            // We need to reverse-map the content JSON back to inputs? 
            // OR finding a way to just call generatePreview with the JSON directly?
            // generatePreview reads from inputs via `getFormData()`.

            // BETTER APPROACH: Modify generatePreview to accept data object optionally?
            // Or just manually populate inputs.
            const content = report.content || {};

            // Manually populate inputs
            Object.keys(content).forEach(key => {
                // Handling stats (nested) vs top level
                if (key === 'stats') {
                    Object.keys(content.stats).forEach(statKey => {
                        const el = document.getElementById(statKey);
                        if (el) el.value = content.stats[statKey];
                    });
                } else {
                    const el = document.getElementById(key);
                    // Handle file inputs (images)? 
                    // File inputs can't be set programmatically for security.
                    // But we can set the "Preview" image src directly if generatePreview respects it?
                    // generatePreview reads file inputs.

                    // Workaround: We might need to "mock" the values for generatePreview.
                    if (el) el.value = content[key];
                }
            });

            // Special handling for Images in Preview
            // Since we can't set file inputs, we need to ensure the preview logic uses the URLs from JSON.
            // We already fixed priority logic to prefer JSON content over database columns/inputs in previous task (Step 626).

            // Trigger Generation
            // We might need to wait for DOM elements?
            setTimeout(() => {
                // UPDATE GLOBAL DATA START
                // This is CRITICAL because generatePreview() reads from the global variable, not from the DOM inputs only.
                if (typeof currentReportData !== 'undefined') {
                    currentReportData = content;
                } else {
                    window.currentReportData = content;
                }
                // UPDATE GLOBAL DATA END

                // Force "Preview" generation
                // Pass null event to avoid errors in e.preventDefault()
                generatePreview(null);

                // Scroll to preview
                document.getElementById('preview-container').scrollIntoView({ behavior: 'smooth' });

                // Show a "Colose" button (custom FAB)
                const fab = document.getElementById('fab-actions');
                if (fab) {
                    fab.classList.remove('hidden');
                    fab.innerHTML = `
                        <button onclick="window.location.href='portal.html'" class="bg-gray-800 border border-white/20 text-white px-6 py-3 rounded-full shadow-2xl font-bold hover:bg-gray-700 transition-all flex items-center gap-2">
                             <i data-lucide="x" class="w-5 h-5"></i> Fechar Visualização
                        </button>
                    `;
                }

                // Hide "Edit" and "Save" buttons in the preview header
                const previewActionHeader = document.querySelector('#scouting-preview-view .flex.flex-wrap.justify-between');
                if (previewActionHeader) {
                    const editBtn = previewActionHeader.querySelector('button[onclick="editCurrentReport()"]');
                    const saveBtn = previewActionHeader.querySelector('button[onclick="saveScoutingReport()"]');
                    if (editBtn) editBtn.classList.add('hidden');
                    if (saveBtn) saveBtn.classList.add('hidden');
                }
            }, 500);

        } catch (err) {
            console.error("Error loading report:", err);
            alert("Erro ao carregar relatório: " + err.message);
        }
    }
});



// -------------------------------------------------------------
// EXCEL EXPORT FEATURE
// -------------------------------------------------------------
window.exportScoutingToExcel = function () {
    if (!currentReportData) {
        alert("Nenhum dado disponível para exportar.");
        return;
    }

    try {
        // 1. Flatten Data based on Schema to ensure ALL fields are present
        const flatData = {};

        // Metadata
        flatData["ID Relatório"] = currentReportData.id || "Novo";
        flatData["Nome do Atleta"] = currentReportData.player_name || "-";
        flatData["Time"] = currentReportData.team_name || "-";
        flatData["Posição"] = currentReportData.preferred_position || "-";
        flatData["Data Criação"] = currentReportData.created_at ? new Date(currentReportData.created_at).toLocaleDateString() : new Date().toLocaleDateString();

        // Iterate Schema Categories
        Object.keys(REPORT_SCHEMA).forEach(category => {
            REPORT_SCHEMA[category].forEach(field => {
                let val = currentReportData[field.id];

                // Handle Multiselect Arrays
                if (Array.isArray(val)) {
                    val = val.join(", ");
                }

                // Handle Missing/Null
                if (val === undefined || val === null) {
                    val = "";
                }

                flatData[field.label] = val;
            });
        });

        // Add Observations manually if not in schema (it's separate in UI)
        if (currentReportData.observations) {
            flatData["Observações / Avaliação"] = currentReportData.observations;
        }

        // 2. Generate Worksheet
        const ws = XLSX.utils.json_to_sheet([flatData]);

        // Auto-width columns
        const colWidths = Object.keys(flatData).map(key => ({ wch: Math.max(key.length, String(flatData[key]).length) + 2 }));
        ws['!cols'] = colWidths;

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Scouting Report");

        // 3. Save File
        const cleanName = (currentReportData.player_name || "scouting_report").replace(/[^a-z0-9]/gi, '_').toLowerCase();
        XLSX.writeFile(wb, `${cleanName}_completo.xlsx`);

    } catch (err) {
        console.error("Export Error:", err);
        alert("Erro ao exportar Excel: " + err.message);
    }
}
