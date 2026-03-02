// ====================================================
// MODULE: ANÁLISE ADVERSÁRIO
// ====================================================

const DB_TEAMS_KEY = 'CA_OPPONENT_TEAMS';

// Known Metrics (Normalized Keys) - Used for reference and sorting
const KNOWN_METRICS = [
    "№", "Jogador", "Idade", "Altura", "Peso", "Nacionalidade", "Index", "Minutos jogados", "Posição", "Falhas em gols", "Erros graves", "Gols", "Assistências",
    "Chances de gol", "Chances com sucesso", "Chances c/ sucesso, %", "Chances criadas", "Participação em ataques de pontuação", "Chutes", "Chutes/gol",
    "Cartões amarelos", "Cartões vermelhos", "Faltas", "Faltas sofridas", "Passes", "Passes precisos %", "Passes chave", "Passes chave precisos,%",
    "Cruzamentos", "% de precisão nos cruzamentos", "Passes progressivos", "Passes progressivos precisos,%", "Progressive open passes", "Passes longos",
    "Passes longos, precisos, %", "Passes super longos", "Passes super longos precisos, %", "Passa para o terço final", "Passa para frente (ângulo de captura - 120 graus) até o terço final, preciso, %",
    "Passes dentro da área", "Passes dentro da área / precisos, %", "Passes para finalização", "Desafios", "Desafios vencidos, %", "Disputas na defesa",
    "Disputas defensivas ganhas, %", "Disputas no ataque", "Disputas ofensivas ganhas, %", "Disputas aéreas", "Desafios aéreos vencidos, %", "Dribles",
    "% de dribles com sucesso", "Dribles no último terço do campo", "Dribles no último terço do campo com sucesso, %", "Desarmes", "% de desarmes bem sucedidos",
    "Interceptações", "Rebotes", "Xg", "Partidas jogadas", "Escalações no time titular", "Foi substituído", "Substituindo", "Ações totais", "Ações / com sucesso",
    "Ações / com sucesso %", "Ações mal sucedidas", "Ações na área adv.", "Ações na área adversária bem-sucedidas", "Ações na caixa adversária bem-sucedidas, %",
    "Chutes no gol, %", "Chutes/fora", "Finalizações bloqueadas", "Header", "Tiros / poste", "Entradas no terço final", "Entradas no terço final através de passes",
    "Entradas no terço final através de passe, % do total", "Entradas no terço final carregando a bola", "Entradas no terço final carregando a bola, % do total",
    "Bolas perdidas", "Bolas perdidas / no próprio campo", "Bolas perdidas após passes", "Perdas individuais", "Desafios mal sucedidos", "Dribles sem êxito",
    "Controle de bola ruim", "Impedimentos", "Bolas recuperadas", "Bolas recuperadas no campo do adversário", "Dribles", "Passes precisos",
    "Passes chave precisos", "Cruzamentos precisos", "Passes progressivos precisos", "Passes longos - precisos", "Passes super longos precisos",
    "Passes para frente (ângulo de captura - 120 graus) até o terço final, precisos", "Passes dentro da área / precisos", "Desafios vencidos", "Disputas na defesa / com sucesso",
    "Disputas de bola no ataque / com sucesso", "Disputas de bolas aéreas / com sucesso", "Dribles bem sucedidos", "Dribles no último terço do campo com sucesso",
    "Desarmes bem sucedidos", "xA", "xG por finalização", "xG por gol", "xG conversão", "xGT", "xGOPP", "NxG", "xGDPS", "xGDPS"
];

const CATEGORICAL_COLS = [
    '№', 'Number', 'Jogador', 'Player', 'Name', 'Nome',
    'Nacionalidade', 'Nationality', 'Index', 'Posição', 'Position'
];

// ====================================================
// HELPER: PARSE NUMERIC VALUE - SIMPLIFICADO
// ====================================================
function parseNumber(val) {
    if (typeof val === 'number' && !isNaN(val)) {
        return val;
    }

    if (typeof val === 'string') {
        let str = val.trim();

        if (str === '' || str === '-' || str === '—' || str === 'N/A') {
            return null;
        }

        str = str.replace(/\s/g, '').replace(',', '.');

        const num = parseFloat(str);

        if (!isNaN(num)) {
            return num;
        }
    }

    return null;
}

function normalizeValue(val) {
    const num = parseNumber(val);
    return num !== null ? num : 0;
}

// ====================================================
// MODEL VIEWER LOGIC
// ====================================================
window.openModelViewer = function () {
    const modal = document.getElementById('model-viewer-modal');
    const tbody = document.getElementById('model-viewer-table-body');
    if (!modal || !tbody) return;

    tbody.innerHTML = '';

    // Combine Known Metrics + Categorical for display
    const allCols = [...CATEGORICAL_COLS, ...KNOWN_METRICS];
    // Remove duplicates
    const uniqueCols = [...new Set(allCols)];

    uniqueCols.forEach(col => {
        const isNumeric = KNOWN_METRICS.includes(col) && !CATEGORICAL_COLS.includes(col);
        const type = isNumeric ? 'Numérico' : 'Texto';
        const desc = isNumeric ? 'Métrica estatística' : 'Identificação do atleta';

        const row = document.createElement('tr');
        row.className = 'hover:bg-white/5 transition-colors';
        row.innerHTML = `
            <td class="px-6 py-3 font-medium text-white">${col}</td>
            <td class="px-6 py-3 text-xs w-32">
                <span class="px-2 py-1 rounded ${isNumeric ? 'bg-blue-500/20 text-blue-300' : 'bg-green-500/20 text-green-300'}">
                    ${type}
                </span>
            </td>
            <td class="px-6 py-3 text-gray-500">${desc}</td>
        `;
        tbody.appendChild(row);
    });

    modal.classList.remove('hidden');
    lucide.createIcons();
}

window.closeModelViewer = function () {
    const modal = document.getElementById('model-viewer-modal');
    if (modal) modal.classList.add('hidden');
}

// ====================================================
// INIT
// ====================================================
async function initOpponentAnalysis() {
    console.log("[OpponentAnalysis] Initializing...");
    try {
        await loadAnalysisBuckets();
        console.log("[OpponentAnalysis] Buckets loaded.");

        renderBucketSelector();
        console.log("[OpponentAnalysis] Selector rendered.");

        await loadOpponentData();
        console.log("[OpponentAnalysis] Data loaded.");

        showTeamsList();
    } catch (err) {
        console.error("[OpponentAnalysis] Init Error (Non-Fatal?):", err);
        // Do not block UI render even if data processing fails
    }

    // Always try to render UI
    showTeamsList();
}

async function loadOpponentData() {
    try {
        const currentUser = await checkSession();
        if (!currentUser) return;

        console.log("[OpponentAnalysis] Loading data for user:", currentUser.id);

        const { data, error } = await window.supabase
            .from('teams')
            .select('*')
            .order('name');

        if (error) throw error;

        const rawTeams = data || [];

        // CLIENT-SIDE FILTERING (Mirroring Reports Logic)
        opponentTeams = rawTeams.filter(t => {
            // 1. Owner/Admin
            if (t.owner_id === currentUser.id || currentUser.role === 'admin') return true;

            // 2. Direct Share
            if (t.target_users && Array.isArray(t.target_users)) {
                if (t.target_users.includes(currentUser.id)) return true;
            }

            // 3. Group Share
            if (currentUser.group_id && t.target_groups && Array.isArray(t.target_groups)) {
                // Loose comparison for UUIDs just in case
                if (t.target_groups.some(g => g == currentUser.group_id)) return true;
            }

            return false;
        });

        // Initialize Selection with ALL loaded teams
        selectedGlobalTeams = opponentTeams.map(t => t.id);

        console.log(`[OpponentAnalysis] Teams loaded: ${rawTeams.length} total, ${opponentTeams.length} visible.`);

        // --- NEW: PRE-FETCH ALL PLAYERS FOR VISIBLE TEAMS ---
        if (opponentTeams.length > 0) {
            const teamIds = opponentTeams.map(t => t.id);
            console.log(`[OpponentAnalysis] Syncing players for ${teamIds.length} teams...`);

            const { data: allPlayers, error: playersError } = await window.supabase
                .from('players')
                .select('*')
                .in('team_id', teamIds);

            if (!playersError && allPlayers) {
                // Group by Team ID
                const playersByTeam = {};
                allPlayers.forEach(p => {
                    if (!playersByTeam[p.team_id]) playersByTeam[p.team_id] = [];
                    playersByTeam[p.team_id].push(p);
                });

                // Save to LocalStorage for each team
                opponentTeams.forEach(t => {
                    const teamPlayers = playersByTeam[t.id] || [];
                    localStorage.setItem(`PLAYERS_${t.id}`, JSON.stringify(teamPlayers));
                });
                console.log(`[OpponentAnalysis] Synced ${allPlayers.length} players across teams.`);
            } else {
                console.warn("[OpponentAnalysis] Failed to sync players:", playersError);
            }
        }
        // ----------------------------------------------------

    } catch (err) {
        console.error("Error loading teams:", err);
        opponentTeams = [];
    }
}

function saveOpponentData() {
    localStorage.setItem(DB_TEAMS_KEY, JSON.stringify(opponentTeams));
}

// ====================================================
// STATE VARIABLES
// ====================================================
let opponentTeams = [];
let currentTeamId = null;
let currentViewMode = 'overview';
let isGlobalMode = false;
let globalCalcMode = 'avg'; // 'avg' ou 'abs'
let chartInstances = {};
let currentChartType = 'bar';
let primaryMetric = 'Gols';
let secondaryMetric = 'Xg';
let currentGrouping = 'player';
let isPer90Mode = false;
let selectedGlobalTeams = []; // Filtro Global
// --- ANALYSIS BUCKETS ---
let analysisBuckets = [];
let currentBucketId = null; // null = Default (All Teams)
let currentSessionUser = null;


// ====================================================
// ANALYSIS BUCKETS LOGIC (SUPABASE)
// ====================================================
async function loadAnalysisBuckets() {
    try {
        const user = await checkSession();
        currentSessionUser = user;

        if (!user) {
            console.warn("[Buckets] No session user found.");
            loadLocalBuckets();
            return;
        }

        const { data, error } = await window.supabase
            .from('analysis_buckets')
            .select('*');

        if (error) {
            console.warn("[Buckets] Supabase Error, falling back to local:", error);
            loadLocalBuckets();
        } else {
            console.log(`[Buckets] Loaded ${data.length} buckets from DB.`);

            // Normalize Data (CamelCase vs SnakeCase)
            analysisBuckets = (data || []).map(b => ({
                ...b,
                teamIds: b.team_ids || [],          // DB: team_ids -> Client: teamIds
                shared_with: b.shared_with || { users: [], groups: [] }
            }))
                // Robust Client-Side Filtering (Security & UX)
                .filter(b => {
                    // 1. Owner or Admin
                    if (b.owner_id === user.id || user.role === 'admin') return true;

                    // 2. Shared with ME specifically
                    if (b.shared_with.users && b.shared_with.users.includes(user.id)) return true;

                    // 3. Shared with my GROUP
                    if (user.group_id && b.shared_with.groups && b.shared_with.groups.includes(user.group_id)) return true;

                    return false;
                });

            localStorage.setItem('CA_ANALYSIS_BUCKETS', JSON.stringify(analysisBuckets));
        }

        // Load last active bucket
        const lastActive = localStorage.getItem('CA_CURRENT_BUCKET_ID');
        console.log("[Buckets] Attempting to restore:", lastActive);

        if (lastActive && lastActive !== 'null') {
            const found = analysisBuckets.find(b => b.id === lastActive);
            if (found) {
                currentBucketId = lastActive;
                console.log("[Buckets] Restored active bucket:", found.name);
            } else {
                console.warn("[Buckets] Saved bucket ID not found in loaded list. Resetting to default.");
                currentBucketId = null;
            }
        } else {
            currentBucketId = null;
        }

    } catch (err) {
        console.error("[Buckets] Unexpected error loading buckets:", err);
        loadLocalBuckets();
    }
}

function loadLocalBuckets() {
    const stored = localStorage.getItem('CA_ANALYSIS_BUCKETS');
    analysisBuckets = stored ? JSON.parse(stored) : [];
}

async function saveAnalysisBucketToDB(bucket) {
    // Save Specific Bucket (Upsert)
    try {
        const user = await checkSession();
        if (!user) return;

        const payload = {
            id: bucket.id,
            name: bucket.name,
            team_ids: bucket.teamIds || [],
            widget_code: bucket.widget_code || null,
            owner_id: user.id,
            shared_with: bucket.shared_with || { users: [], groups: [] }
        };
        console.log("[Buckets] Saving Payload:", payload);

        const { error } = await window.supabase
            .from('analysis_buckets')
            .upsert(payload);

        if (error) throw error;

        // Update local list reference
        saveAnalysisBucketsLocal();
    } catch (err) {
        console.error("[Buckets] Save Error:", err);
        alert("Erro ao salvar análise na nuvem. Verifique sua conexão.");
    }
}

function saveAnalysisBucketsLocal() {
    localStorage.setItem('CA_ANALYSIS_BUCKETS', JSON.stringify(analysisBuckets));
}

window.confirmCreateBucket = async function () {
    const input = document.getElementById('bucket-name-input');
    const name = input.value.trim();
    if (!name) return alert("Digite um nome para a análise.");

    const user = await checkSession();
    if (!user) return alert("Sessão inválida.");

    const newBucket = {
        id: crypto.randomUUID(), // Use UUID if available or fallback
        name: name,
        teamIds: [],
        owner_id: user.id,
        createdAt: new Date().toISOString()
    };

    // Optimistic UI Update
    analysisBuckets.push(newBucket);
    saveAnalysisBucketsLocal();

    // Async Save
    saveAnalysisBucketToDB(newBucket);

    // Switch to new bucket
    switchBucket(newBucket.id);

    input.value = '';
    document.getElementById('create-bucket-modal').classList.add('hidden');
}



window.switchBucket = function (bucketId) {
    currentBucketId = bucketId;
    localStorage.setItem('CA_CURRENT_BUCKET_ID', bucketId || 'null');

    renderBucketSelector();

    // Refresh Logic
    // If in "Teams List", reload grid
    if (!document.getElementById('opponents-list-container').classList.contains('hidden')) {
        renderTeamsGrid();
    }
    // If in "League Analysis", reload widget
    if (!document.getElementById('league-analysis-container').classList.contains('hidden')) {
        loadWidgetCode();
    }
    // If in "Global Dashboard", reload filter
    if (isGlobalMode) {
        // Reset selection when switching buckets? Maybe safest.
        selectedGlobalTeams = [];
        renderGlobalTeamFilter();
        calculateAndDisplayGlobalKPIs();
        triggerChartUpdate();
    }
}

window.deleteBucket = async function (bucketId) {
    if (!confirm("Tem certeza que deseja excluir esta pasta de análise?")) return;

    try {
        const { error } = await window.supabase
            .from('analysis_buckets')
            .delete()
            .eq('id', bucketId);

        if (error) throw error;

        analysisBuckets = analysisBuckets.filter(b => b.id !== bucketId);
        saveAnalysisBucketsLocal();

        if (currentBucketId === bucketId) {
            switchBucket(null);
        } else {
            renderBucketSelector();
        }
    } catch (err) {
        console.error("Erro ao deletar bucket:", err);
        alert("Erro ao excluir pasta. Tente novamente.");
    }
}

window.renderBucketSelector = function () {
    // We will inject this into 'section-header-actions' PREPENDING it
    // But since portal.js overwrites that, we might need a dedicated container OR 
    // we make portal.js call this.
    // For now, let's look for a specific container in portal.html if exists, or append to header.
    // OPTION: We'll modify portal.js to include a slot for this, OR we hijack the header actions.

    // Actually, let's inject a dropdown logic. 
    // Since portal.js redraws actions on navigation transparency, we should insert our dropdown 
    // dynamically into the DOM *after* portal.js runs.

    const container = document.getElementById('bucket-selector-container');
    if (!container) {
        console.warn("[Buckets] Container 'bucket-selector-container' not found.");
        return;
    }

    const currentBucket = analysisBuckets.find(b => b.id === currentBucketId);
    const label = currentBucket ? currentBucket.name : 'Todas as Equipes';

    let html = `
        <div class="flex items-center gap-2">
            <div class="relative inline-block text-left mr-2" id="bucket-dropdown-wrapper">
            <button onclick="document.getElementById('bucket-dropdown-menu').classList.toggle('hidden')" class="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white text-xs font-bold border border-white/10 transition-all min-w-[220px] justify-between">
                <span class="flex items-center gap-2 truncate max-w-[180px]"><i data-lucide="${currentBucket ? 'folder-open' : 'layers'}" class="w-4 h-4 text-campo-gold flex-shrink-0"></i> ${label}</span>
                <i data-lucide="chevron-down" class="w-3 h-3 text-gray-400 flex-shrink-0"></i>
            </button>
            
            <div id="bucket-dropdown-menu" class="hidden absolute left-0 mt-2 w-80 rounded-xl shadow-2xl bg-[#1a1d24] ring-1 ring-black ring-opacity-5 focus:outline-none z-50 border border-white/10 overflow-hidden">
                <div class="py-1">
                    <button onclick="switchBucket(null)" class="text-gray-300 block px-4 py-3 text-xs hover:bg-white/5 w-full text-left flex items-center gap-2 ${!currentBucketId ? 'text-campo-gold bg-white/5 font-bold' : ''}">
                        <i data-lucide="layers" class="w-3 h-3 flex-shrink-0"></i> Todas as Equipes
                    </button>
                    <div class="border-t border-white/10 my-1"></div>
    `;

    analysisBuckets.forEach(b => {
        const isOwner = currentSessionUser && b.owner_id === currentSessionUser.id;
        const sharedIcon = !isOwner ? '<i data-lucide="share-2" class="w-3 h-3 text-blue-400 ml-auto"></i>' : '';

        let actions = '';
        if (isOwner) {
            actions = `
                <button onclick="openBucketShareModal('${b.id}')" class="text-gray-500 hover:text-blue-500 p-1 transition-all" title="Compartilhar">
                    <i data-lucide="share-2" class="w-3 h-3"></i>
                </button>
                <button onclick="deleteBucket('${b.id}')" class="text-gray-500 hover:text-red-500 p-1 transition-all" title="Excluir Pasta">
                    <i data-lucide="trash-2" class="w-3 h-3"></i>
                </button>
            `;
        } else {
            actions = `
                <button onclick="deleteBucket('${b.id}')" class="text-gray-600 hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition-opacity" title="Remover (Sair)">
                    <i data-lucide="log-out" class="w-3 h-3"></i>
                </button>
            `;
        }

        html += `
            <div class="flex items-center justify-between group hover:bg-white/5 px-2 py-1 pr-1 transition-colors">
                <button onclick="switchBucket('${b.id}')" title="${b.name}" class="text-gray-300 block px-2 py-2 text-xs w-full text-left flex items-center gap-2 ${currentBucketId === b.id ? 'text-campo-gold font-bold' : ''}">
                    <i data-lucide="folder" class="w-3 h-3 flex-shrink-0"></i> 
                    <span class="truncate max-w-[200px] text-left">${b.name}</span>
                    ${sharedIcon}
                </button>
                <div class="flex items-center gap-1">
                    ${actions}
                </div>
            </div>
        `;
    });

    html += `
                    <div class="border-t border-white/10 my-1"></div>
                    <button onclick="document.getElementById('create-bucket-modal').classList.remove('hidden'); document.getElementById('bucket-dropdown-menu').classList.add('hidden')" class="text-campo-gold block px-4 py-2 text-xs hover:bg-white/5 w-full text-left flex items-center gap-2 font-bold">
                        <i data-lucide="plus-circle" class="w-3 h-3"></i> Nova Análise...
                    </button>
                </div>
            </div>
        </div>
    `;

    // Add Direct Share Button
    if (currentBucketId && currentBucket && currentSessionUser && currentBucket.owner_id === currentSessionUser.id) {
        html += `
            <button onclick="openBucketShareModal('${currentBucketId}')" class="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 hover:text-blue-300 text-xs font-bold border border-blue-600/30 transition-all transition-colors" title="Compartilhar Análise">
                <i data-lucide="share-2" class="w-3 h-3"></i> Compartilhar
            </button>
         `;
    }
    html += `</div>`;

    container.innerHTML = html;
    lucide.createIcons();

    // Close dropdown when clicking outside
    document.addEventListener('click', function (e) {
        const wrapper = document.getElementById('bucket-dropdown-wrapper');
        const menu = document.getElementById('bucket-dropdown-menu');
        if (wrapper && !wrapper.contains(e.target) && menu && !menu.classList.contains('hidden')) {
            menu.classList.add('hidden');
        }
    }, { once: true });
}



// ====================================================
// BUCKET SHARING LOGIC
// ====================================================
window.openBucketShareModal = async function (bucketId) {
    if (!document.getElementById('bucket-share-modal')) {
        const modalHtml = `
        <div id="bucket-share-modal" class="fixed inset-0 z-[9999] bg-black/90 hidden flex items-center justify-center backdrop-blur-sm">
            <div class="bg-[#1a1d24] border border-white/10 rounded-xl w-[500px] flex flex-col shadow-2xl">
                <div class="flex items-center justify-between p-4 border-b border-white/10 bg-black/20">
                    <h3 class="text-lg font-bold text-white flex items-center gap-2"><i data-lucide="share-2" class="text-blue-400"></i> Compartilhar Análise</h3>
                    <button onclick="document.getElementById('bucket-share-modal').classList.add('hidden')" class="text-gray-400 hover:text-white"><i data-lucide="x" class="w-5 h-5"></i></button>
                </div>
                <div class="p-4">
                    <input type="hidden" id="bucket-share-bucket-id">
                    <div class="mb-4">
                        <label class="block text-xs font-bold text-gray-400 uppercase mb-2">Usuários / Grupos</label>
                        <div id="bucket-share-list" class="h-64 overflow-y-auto border border-white/5 rounded bg-black/10 p-2 custom-scrollbar">
                            <div class="text-center text-gray-500 text-xs mt-10">Carregando...</div>
                        </div>
                    </div>
                </div>
                <div class="p-4 border-t border-white/10 bg-black/20 flex justify-end gap-2">
                     <button onclick="document.getElementById('bucket-share-modal').classList.add('hidden')" class="px-4 py-2 bg-white/5 text-gray-300 rounded hover:bg-white/10">Cancelar</button>
                     <button onclick="saveBucketSharing()" class="px-4 py-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-500">Salvar Compartilhamento</button>
                </div>
            </div>
        </div>`;
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        if (window.lucide) lucide.createIcons();
    }

    const modal = document.getElementById('bucket-share-modal');
    document.getElementById('bucket-share-bucket-id').value = bucketId;
    modal.classList.remove('hidden');

    // Load Users
    const list = document.getElementById('bucket-share-list');
    list.innerHTML = '<div class="text-center text-gray-500 text-xs mt-10">Carregando usuários...</div>';

    try {
        const bucket = analysisBuckets.find(b => b.id === bucketId);
        // Default to empty array if not set
        const sharedWith = bucket.shared_with || { users: [] };
        const selectedUsers = sharedWith.users || [];

        // Fetch Users (Same query as Team Share)
        let query = window.supabase.from('profiles').select('id, name, group_id, role');
        if (currentSessionUser && currentSessionUser.role === 'gestor') {
            query = query.eq('group_id', currentSessionUser.group_id);
        }

        const { data: users, error } = await query;
        if (error) throw error;

        list.innerHTML = '';
        if (!users || users.length === 0) {
            list.innerHTML = '<div class="text-center text-gray-500 text-xs mt-2">Nenhum usuário encontrado.</div>';
            return;
        }

        users.forEach(u => {
            if (currentSessionUser && u.id === currentSessionUser.id) return; // Don't share with self

            const isChecked = selectedUsers.includes(u.id) ? 'checked' : '';
            list.innerHTML += `
                <label class="flex items-center gap-3 p-2 hover:bg-white/5 rounded cursor-pointer border-b border-white/5 last:border-0">
                    <input type="checkbox" value="${u.id}" ${isChecked} class="bucket-share-check w-4 h-4 rounded border-gray-600 bg-gray-700 text-blue-600 focus:ring-blue-500">
                    <div>
                        <div class="text-sm text-gray-200 font-medium">${u.name}</div>
                        <div class="text-xs text-gray-500">${u.role}</div>
                    </div>
                </label>
            `;
        });

    } catch (err) {
        console.error(err);
        list.innerHTML = '<div class="text-red-400 text-xs text-center">Erro ao carregar usuários.</div>';
    }
}

window.saveBucketSharing = async function () {
    const bucketId = document.getElementById('bucket-share-bucket-id').value;
    const bucket = analysisBuckets.find(b => b.id === bucketId);
    if (!bucket) return;

    const checks = document.querySelectorAll('.bucket-share-check:checked');
    const targetUsers = Array.from(checks).map(c => c.value);

    // Update Local
    bucket.shared_with = { users: targetUsers, groups: [] }; // Groups TBD
    saveAnalysisBucketsLocal();

    // Update DB
    const btn = document.querySelector('#bucket-share-modal button[onclick="saveBucketSharing()"]');
    const originalText = btn.innerText;
    btn.disabled = true;
    btn.innerText = "Salvando...";

    await saveAnalysisBucketToDB(bucket);

    btn.disabled = false;
    btn.innerText = originalText;
    document.getElementById('bucket-share-modal').classList.add('hidden');
    renderBucketSelector(); // Refresh icon
}

// ====================================================
// MANAGE BUCKET TEAMS LOGIC
// ====================================================
window.openManageBucketTeamsModal = function () {
    if (!currentBucketId) return;
    document.getElementById('manage-bucket-teams-modal').classList.remove('hidden');
    document.getElementById('bucket-team-search').value = '';
    renderBucketManageList();
}

window.renderBucketManageList = function () {
    const container = document.getElementById('bucket-manage-list');
    const searchVal = document.getElementById('bucket-team-search').value.toLowerCase();
    const bucket = analysisBuckets.find(b => b.id === currentBucketId);

    if (!container || !bucket) return;

    container.innerHTML = '';

    // Sort items: Selected first, then Alphabetical
    const sortedTeams = [...opponentTeams].sort((a, b) => {
        const aSel = bucket.teamIds.includes(a.id);
        const bSel = bucket.teamIds.includes(b.id);
        if (aSel && !bSel) return -1;
        if (!aSel && bSel) return 1;
        return a.name.localeCompare(b.name);
    });

    sortedTeams.forEach(team => {
        if (searchVal && !team.name.toLowerCase().includes(searchVal)) return;

        const isSelected = bucket.teamIds.includes(team.id);

        const div = document.createElement('div');
        div.className = `flex items-center justify-between p-3 rounded border transition-all cursor-pointer ${isSelected ? 'bg-purple-900/20 border-purple-500/50' : 'bg-black/20 border-white/5 hover:bg-white/5'}`;
        div.onclick = () => toggleBucketTeam(team.id);

        div.innerHTML = `
            <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center p-1">
                    <img src="${team.logo || '#'}" class="w-full h-full object-contain" onerror="this.style.display='none'">
                </div>
                <span class="text-sm font-bold text-gray-200">${team.name}</span>
            </div>
            <div class="w-5 h-5 rounded border flex items-center justify-center ${isSelected ? 'bg-purple-500 border-purple-500' : 'border-gray-500'}">
                ${isSelected ? '<i data-lucide="check" class="w-3 h-3 text-white"></i>' : ''}
            </div>
        `;
        container.appendChild(div);
    });

    lucide.createIcons();
}

window.filterBucketManageList = function () {
    renderBucketManageList();
}

window.toggleBucketTeam = function (teamId) {
    const bucket = analysisBuckets.find(b => b.id === currentBucketId);
    if (!bucket) return;

    const idx = bucket.teamIds.indexOf(teamId);
    if (idx >= 0) {
        bucket.teamIds.splice(idx, 1);
    } else {
        bucket.teamIds.push(teamId);
    }

    // Save Logic
    saveAnalysisBucketsLocal();
    saveAnalysisBucketToDB(bucket); // Async (fire and forget for UI responsiveness)

    renderBucketManageList();
}

window.renderBucketView = function () {
    // Just refresh the main grid
    renderTeamsGrid();
}

// ====================================================
// NAVIGATION
// ====================================================
function showTeamsList() {
    currentTeamId = null;
    isGlobalMode = false;
    document.getElementById('opponents-list-container').classList.remove('hidden');
    document.getElementById('single-team-container').classList.add('hidden');
    document.getElementById('global-dashboard-container').classList.add('hidden');
    document.getElementById('league-analysis-container').classList.add('hidden');
    renderTeamsGrid();
}

function showTeamDashboard(teamId) {
    currentTeamId = teamId;
    isGlobalMode = false;
    document.getElementById('opponents-list-container').classList.add('hidden');
    document.getElementById('single-team-container').classList.remove('hidden');
    document.getElementById('global-dashboard-container').classList.add('hidden');
    document.getElementById('league-analysis-container').classList.add('hidden');
    renderTeamDashboard(teamId);
}

function showGlobalDashboard() {
    currentTeamId = null;
    isGlobalMode = true;
    currentGrouping = 'team'; // Default para visão por equipes

    document.getElementById('opponents-list-container').classList.add('hidden');
    document.getElementById('single-team-container').classList.add('hidden');
    document.getElementById('global-dashboard-container').classList.remove('hidden');
    document.getElementById('league-analysis-container').classList.add('hidden');

    renderGlobalTeamFilter();
    populateMetricSelectors();
    calculateAndDisplayGlobalKPIs();

    // Atualiza UI do botão de modo de cálculo
    updateCalcModeUI();

    setTimeout(() => {
        triggerChartUpdate();
    }, 100);
}

window.showLeagueAnalysis = function () {
    currentTeamId = null;
    isGlobalMode = false;

    document.getElementById('opponents-list-container').classList.add('hidden');
    document.getElementById('single-team-container').classList.add('hidden');
    document.getElementById('global-dashboard-container').classList.add('hidden');
    document.getElementById('league-analysis-container').classList.remove('hidden');

    // Attempt to load saved widget code
    loadWidgetCode();
}

// ====================================================
// GLOBAL CALCULATION MODE - CORRIGIDO
// ====================================================
window.setGlobalCalculationMode = function (mode) {
    globalCalcMode = mode;
    console.log('[Global] Modo de cálculo alterado para:', mode);
    updateCalcModeUI();
    triggerChartUpdate();
}

function updateCalcModeUI() {
    const btnAvg = document.getElementById('calc-mode-avg');
    const btnAbs = document.getElementById('calc-mode-abs');

    if (btnAvg && btnAbs) {
        if (globalCalcMode === 'avg') {
            btnAvg.classList.remove('text-gray-500', 'bg-transparent');
            btnAvg.classList.add('bg-campo-gold', 'text-black');
            btnAbs.classList.add('text-gray-500', 'bg-transparent');
            btnAbs.classList.remove('bg-campo-gold', 'text-black');
        } else {
            btnAbs.classList.remove('text-gray-500', 'bg-transparent');
            btnAbs.classList.add('bg-campo-gold', 'text-black');
            btnAvg.classList.add('text-gray-500', 'bg-transparent');
            btnAvg.classList.remove('bg-campo-gold', 'text-black');
        }
    }
}

// ====================================================
// TEAM LIST VIEW
// ====================================================
// ====================================================
// TEAM LIST VIEW
// ====================================================
function renderTeamsGrid() {
    const grid = document.getElementById('opponents-grid');
    if (!grid) return;

    grid.innerHTML = '';

    // DEBUG: Trace Visibility Logic
    console.log(`[TeamsGrid] Render. Bucket: ${currentBucketId}, Teams: ${opponentTeams.length}`);

    // 1. Always Render "Add New Team" Card First
    const addCard = document.createElement('div');
    addCard.onclick = () => openOpponentAddModal();
    addCard.className = 'bg-[#0f1218] rounded-xl border-2 border-dashed border-[#D4AF37]/30 p-5 flex flex-col items-center justify-center cursor-pointer hover:bg-[#D4AF37]/5 hover:border-[#D4AF37]/60 transition-all group min-h-[220px]';
    addCard.innerHTML = `
        <div class="w-14 h-14 rounded-full bg-[#D4AF37]/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <i data-lucide="plus" class="w-7 h-7 text-[#D4AF37]"></i>
        </div>
        <h3 class="text-lg font-bold text-white mb-1 group-hover:text-[#F8E79B] transition-colors">Nova Equipe</h3>
        <p class="text-[#D4AF37]/60 text-xs font-medium text-center">Adicionar adversário</p>
    `;
    grid.appendChild(addCard);

    // 2. Render Existing Teams (Filtered by Bucket)
    let displayTeams = opponentTeams;
    let currentBucket = null;
    let isOwner = false;

    if (currentBucketId) {
        currentBucket = analysisBuckets.find(b => b.id === currentBucketId);
        if (currentBucket) {
            displayTeams = opponentTeams.filter(t => currentBucket.teamIds.includes(t.id));
            // Check ownership
            const uid = currentSessionUser ? currentSessionUser.id : (window.currentUser ? window.currentUser.id : null);
            isOwner = uid && currentBucket.owner_id === uid;
            console.log(`[TeamsGrid] Bucket found: ${currentBucket.name}. IsOwner: ${isOwner} (UID: ${uid})`);

            // NOTE: If user is admin, they should arguably see manage options too?
            // For now, stick to Owner.
        } else {
            console.warn(`[TeamsGrid] Bucket ID ${currentBucketId} set but not found in loaded buckets.`);
        }
    }

    // If in a bucket AND OWNER, show a "Manage Teams" card
    if (currentBucketId && (isOwner || (window.currentUser && window.currentUser.role === 'admin'))) {
        const manageCard = document.createElement('div');
        manageCard.onclick = () => openManageBucketTeamsModal();
        manageCard.className = 'bg-[#0f1218] rounded-xl border-2 border-dashed border-purple-500/30 p-5 flex flex-col items-center justify-center cursor-pointer hover:bg-purple-500/5 hover:border-purple-500/60 transition-all group min-h-[220px]';
        manageCard.innerHTML = `
            <div class="w-14 h-14 rounded-full bg-purple-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <i data-lucide="users" class="w-7 h-7 text-purple-500"></i>
            </div>
            <h3 class="text-lg font-bold text-white mb-1 group-hover:text-purple-300 transition-colors">Gerenciar Pasta</h3>
            <p class="text-purple-500/60 text-xs font-medium text-center">Adicionar/Remover equipes</p>
        `;
        grid.appendChild(manageCard);

        // Empty State Warning (Only for owner/admin)
        if (displayTeams.length === 0) {
            const emptyMsg = document.createElement('div');
            emptyMsg.className = 'col-span-1 md:col-span-2 lg:col-span-3 flex flex-col items-center justify-center p-10 text-center opacity-50';
            emptyMsg.innerHTML = `
                <i data-lucide="folder-open" class="w-12 h-12 text-gray-500 mb-4"></i>
                <h3 class="text-xl font-bold text-white mb-2">Pasta Vazia</h3>
                <p class="text-sm text-gray-400">Use o card "Gerenciar Pasta" para adicionar equipes a esta análise.</p>
             `;
            grid.appendChild(emptyMsg);
        }
    } else if (currentBucketId && displayTeams.length === 0) {
        // Empty state for non-owners (viewers)
        const emptyMsg = document.createElement('div');
        emptyMsg.className = 'col-span-1 md:col-span-2 lg:col-span-3 flex flex-col items-center justify-center p-10 text-center opacity-50';
        emptyMsg.innerHTML = `
            <i data-lucide="folder-x" class="w-12 h-12 text-gray-500 mb-4"></i>
            <h3 class="text-xl font-bold text-white mb-2">Sem Equipes</h3>
            <p class="text-sm text-gray-400">Esta pasta não possui equipes compartilhadas.</p>
         `;
        grid.appendChild(emptyMsg);
    }

    if (displayTeams.length > 0) {
        displayTeams.forEach(team => {
            const card = document.createElement('div');
            card.className = 'premium-card p-6 flex flex-col items-center text-center gap-4 group cursor-pointer hover:border-campo-gold/50 transition-all';
            card.onclick = () => showTeamDashboard(team.id);

            const logoUrl = team.logo || 'https://cdn-icons-png.flaticon.com/512/18392/18392576.png';

            card.innerHTML = `
                <div class="w-24 h-24 rounded-full bg-white/5 border border-white/10 p-4 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-500 mb-2 relative overflow-hidden">
                    <img src="${logoUrl}" alt="${team.name}" class="w-full h-full object-contain drop-shadow-md">
                </div>
                <div>
                    <h4 class="text-xl font-bold text-white group-hover:text-campo-gold transition-colors">${team.name}</h4>
                    <p class="text-xs text-gray-500 mt-1">Clique para gerenciar</p>
                </div>
                <div class="w-full mt-4 flex gap-2">
                     <button onclick="event.stopPropagation(); openOpponentEditModal('${team.id}')" class="flex-1 py-2 text-xs text-gray-400 hover:text-white hover:bg-white/10 rounded border border-white/10 transition-colors">Editar</button>
                     <button onclick="event.stopPropagation(); deleteOpponentTeam('${team.id}')" class="flex-1 py-2 text-xs text-red-400 hover:bg-red-900/20 rounded border border-red-900/30 transition-colors">Excluir</button>
                </div>
            `;
            grid.appendChild(card);
        });
    }

    lucide.createIcons();
}

// ====================================================
// TEAM DASHBOARD VIEW
// ====================================================
async function renderTeamDashboard(teamId) {
    const container = document.getElementById('team-dashboard-content');
    container.innerHTML = '<div class="text-center py-10"><h2 class="text-white">Carregando dados da equipe...</h2></div>';

    const team = opponentTeams.find(t => t.id === teamId);
    if (!team) {
        container.innerHTML = '<div class="text-center py-10 text-red-500">Equipe não encontrada.</div>';
        return;
    }

    let players = [];
    try {
        const { data, error } = await window.supabase
            .from('players')
            .select('*')
            .eq('team_id', teamId);

        if (error) throw error;
        players = data || [];
        // Optional: Keep Local Cache for Performance/Fallback, but Primary Source is DB
        localStorage.setItem(`PLAYERS_${teamId}`, JSON.stringify(players));
    } catch (err) {
        console.error("Error fetching players:", err);
        players = [];
    }

    container.innerHTML = `
        <div class="mb-4">
             <button onclick="document.getElementById('btn-back-opp')?.classList.remove('hidden'); showTeamsList()" class="flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm font-bold uppercase tracking-wider">
                <i data-lucide="arrow-left" class="w-4 h-4"></i> Voltar para Lista
             </button>
        </div>

        <!-- Header da Equipe (Compacto) -->
        <div class="flex flex-col xl:flex-row items-center justify-between gap-4 mb-4 bg-campo-dark-light p-4 rounded-xl border border-white/5 shadow-lg relative overflow-hidden">
            <div class="absolute top-0 right-0 w-64 h-64 bg-campo-gold/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

            <div class="flex items-center gap-4 relative z-10">
                <div class="w-16 h-16 bg-white/5 rounded-lg flex items-center justify-center border border-white/10 p-2 shadow-inner">
                    <img src="${team.logo || 'https://cdn-icons-png.flaticon.com/512/18392/18392576.png'}" class="w-full h-full object-contain">
                </div>
                <div>
                    <h2 class="text-3xl font-black text-white uppercase italic tracking-tighter leading-none">${team.name}</h2>
                    <div class="flex items-center gap-3 mt-1 text-xs text-gray-400">
                        <span class="flex items-center gap-1"><i data-lucide="users" class="w-3 h-3 text-campo-gold"></i> ${players.length} Atletas</span>
                        <span class="w-1 h-1 bg-gray-600 rounded-full"></span>
                        <span class="flex items-center gap-1 uppercase font-bold text-[10px] tracking-wider">Temporada</span>
                    </div>
                </div>
            </div>

            <!-- 3 KPI Cards (Compacto) -->
            <div class="grid grid-cols-3 gap-3 w-full xl:w-auto relative z-10 text-white">
                
                <div class="bg-black/40 p-2 rounded border border-white/10 text-center min-w-[80px] flex flex-col items-center justify-center">
                    <h5 class="text-[9px] text-gray-400 uppercase font-bold tracking-widest mb-0.5">Idade</h5>
                    <span class="text-lg font-black text-white leading-none" id="ind-val-1">-</span>
                </div>

                <div class="bg-black/40 p-2 rounded border border-white/10 text-center min-w-[80px] flex flex-col items-center justify-center">
                    <h5 class="text-[9px] text-gray-400 uppercase font-bold tracking-widest mb-0.5">Altura</h5>
                    <span class="text-lg font-black text-campo-gold leading-none" id="ind-val-2">-</span>
                </div>

                <div class="bg-black/40 p-2 rounded border border-white/10 text-center min-w-[80px] flex flex-col items-center justify-center">
                    <h5 class="text-[9px] text-gray-400 uppercase font-bold tracking-widest mb-0.5">Peso</h5>
                    <span class="text-lg font-black text-blue-400 leading-none" id="ind-val-3">-</span>
                </div>

            </div>
        </div>

        <!-- View Filters / Tabs (Compacto) -->
        <div class="flex gap-2 mb-4 border-b border-white/10 pb-1">
             <button onclick="switchViewMode('overview')" id="tab-overview" class="px-4 py-2 text-xs font-bold uppercase tracking-wider text-white border-b-2 border-campo-gold bg-white/5 rounded-t-lg transition-all hover:bg-white/10">
                Equipe
            </button>
             <button onclick="switchViewMode('matches')" id="tab-matches" class="px-4 py-2 text-xs font-bold uppercase tracking-wider text-gray-500 border-b-2 border-transparent opacity-50 cursor-not-allowed pointer-events-none" title="Em breve">
                 Partidas (Em Breve)
             </button>
            <button disabled class="px-4 py-2 text-xs font-bold uppercase tracking-wider text-gray-700 border-b-2 border-transparent cursor-not-allowed opacity-50" title="Em breve">
                Torneio (Em Breve)
            </button>
             <div class="ml-auto">
                  <button onclick="showTeamsList()" class="text-[10px] text-gray-400 hover:text-white transition-colors flex items-center gap-1 py-2"><i data-lucide="x" class="w-3 h-3"></i> Fechar</button>
             </div>
        </div>

        <!-- Main Content Area (Compacto) -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
            
            <!-- Left Panel: Data & Config (Compacto) -->
            <div class="lg:col-span-3 space-y-3">
                 <!-- Upload Section -->
                 <div class="bg-campo-dark-light p-3 rounded-lg border border-white/5">
                    <h4 class="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Fontes de Dados</h4>
                    <div class="space-y-2">
                          <div class="flex items-center gap-2 bg-black/20 rounded-lg border border-white/5 p-2 transition-colors hover:border-campo-gold/30">
                             <label class="flex-1 flex items-center justify-between cursor-pointer group">
                                 <div class="flex items-center gap-3">
                                    <div class="w-8 h-8 rounded bg-gray-800 flex items-center justify-center text-gray-400 group-hover:text-white"><i data-lucide="users" class="w-4 h-4"></i></div>
                                    <span class="text-sm font-medium text-gray-300 group-hover:text-white">Elenco</span>
                                 </div>
                                 <div class="flex items-center gap-2">
                                     <span class="text-xs text-campo-gold group-hover:underline">Upload</span>
                                 </div>
                                 <input type="file" class="hidden" accept=".xlsx,.xls" onchange="handleFileUpload(this, 'players')">
                             </label>
                             <button onclick="openModelViewer()" class="p-2 bg-white/10 hover:bg-white/20 text-campo-gold rounded transition-colors" title="Visualizar Modelo de Importação">
                                <i data-lucide="table-2" class="w-4 h-4"></i>
                             </button>
                             <button onclick="openDataEditor('players')" class="p-2 bg-white/10 hover:bg-white/20 text-white rounded transition-colors" title="Editar Dados Manualmente">
                                <i data-lucide="edit-2" class="w-4 h-4"></i>
                             </button>
                          </div>
                         
                         <label class="flex items-center justify-between p-3 bg-black/20 rounded-lg border border-white/5 opacity-50 cursor-not-allowed pointer-events-none group">
                             <div class="flex items-center gap-3">
                                <div class="w-8 h-8 rounded bg-gray-800 flex items-center justify-center text-gray-400"><i data-lucide="gamepad-2" class="w-4 h-4"></i></div>
                                <span class="text-sm font-medium text-gray-500">Partidas (Em Breve)</span>
                             </div>
                             <span class="text-xs text-gray-600">Upload</span>
                         </label>

                         <label class="flex items-center justify-between p-3 bg-black/20 rounded-lg border border-white/5 opacity-50 cursor-not-allowed pointer-events-none group">
                             <div class="flex items-center gap-3">
                                <div class="w-8 h-8 rounded bg-gray-800 flex items-center justify-center text-gray-400"><i data-lucide="trophy" class="w-4 h-4"></i></div>
                                <span class="text-sm font-medium text-gray-500">Torneio (Em Breve)</span>
                             </div>
                             <span class="text-xs text-gray-600">Upload</span>
                         </label>
                    </div>
                 </div>

                 <!-- Chart Builder Controls -->
                 <div class="bg-gradient-to-b from-campo-dark-light to-black p-5 rounded-xl border border-white/10 shadow-lg">
                     <h4 class="text-xs font-bold text-campo-gold uppercase tracking-widest mb-4 flex items-center gap-2">
                        <i data-lucide="settings-2" class="w-3 h-3"></i> Configurar Visão
                     </h4>
                     
                     <div class="space-y-4">
                        <div>
                            <label class="text-[10px] text-gray-500 uppercase font-bold mb-2 block">Tipo de Gráfico</label>
                            <div class="grid grid-cols-4 gap-2">
                                <button onclick="setChartType('bar')" class="p-2 bg-white/5 hover:bg-campo-gold hover:text-black rounded border border-white/10 flex justify-center text-gray-400 transition-all" title="Barras Verticais"><i data-lucide="bar-chart-2" class="w-4 h-4"></i></button>
                                <button onclick="setChartType('column')" class="p-2 bg-white/5 hover:bg-campo-gold hover:text-black rounded border border-white/10 flex justify-center text-gray-400 transition-all" title="Barras Horizontais"><i data-lucide="bar-chart-horizontal" class="w-4 h-4"></i></button>
                                <button onclick="setChartType('line')" class="p-2 bg-white/5 hover:bg-campo-gold hover:text-black rounded border border-white/10 flex justify-center text-gray-400 transition-all" title="Linha"><i data-lucide="trending-up" class="w-4 h-4"></i></button>
                                <button onclick="setChartType('dot_line')" class="p-2 bg-white/5 hover:bg-campo-gold hover:text-black rounded border border-white/10 flex justify-center text-gray-400 transition-all" title="Linha Pontilhada"><i data-lucide="activity" class="w-4 h-4"></i></button>
                                <button onclick="setChartType('area')" class="p-2 bg-white/5 hover:bg-campo-gold hover:text-black rounded border border-white/10 flex justify-center text-gray-400 transition-all" title="Área"><i data-lucide="mountain" class="w-4 h-4"></i></button>
                                <button onclick="setChartType('stacked_area')" class="p-2 bg-white/5 hover:bg-campo-gold hover:text-black rounded border border-white/10 flex justify-center text-gray-400 transition-all" title="Área Empilhada"><i data-lucide="layers" class="w-4 h-4"></i></button>
                                <button onclick="setChartType('funnel')" class="p-2 bg-white/5 hover:bg-campo-gold hover:text-black rounded border border-white/10 flex justify-center text-gray-400 transition-all" title="Funil"><i data-lucide="filter" class="w-4 h-4"></i></button>
                                <button onclick="setChartType('pareto')" class="p-2 bg-white/5 hover:bg-campo-gold hover:text-black rounded border border-white/10 flex justify-center text-gray-400 transition-all" title="Pareto"><i data-lucide="bar-chart-4" class="w-4 h-4"></i></button>
                                <button onclick="setChartType('pie')" class="p-2 bg-white/5 hover:bg-campo-gold hover:text-black rounded border border-white/10 flex justify-center text-gray-400 transition-all" title="Pizza"><i data-lucide="pie-chart" class="w-4 h-4"></i></button>
                                <button onclick="setChartType('donut')" class="p-2 bg-white/5 hover:bg-campo-gold hover:text-black rounded border border-white/10 flex justify-center text-gray-400 transition-all" title="Rosca"><i data-lucide="circle-dashed" class="w-4 h-4"></i></button>
                                <button onclick="setChartType('scatter')" class="p-2 bg-white/5 hover:bg-campo-gold hover:text-black rounded border border-white/10 flex justify-center text-gray-400 transition-all" title="Dispersão"><i data-lucide="scatter-chart" class="w-4 h-4"></i></button>
                                <button onclick="setChartType('combo')" class="p-2 bg-white/5 hover:bg-campo-gold hover:text-black rounded border border-white/10 flex justify-center text-gray-400 transition-all" title="Barras + Linha"><i data-lucide="layers-2" class="w-4 h-4"></i></button>
                            </div>
                        </div>

                        <div>
                            <label class="text-[10px] text-gray-500 uppercase font-bold mb-1 block">Métrica (Eixo Principal)</label>
                            <select id="chart-metric-primary" onchange="triggerChartUpdate()" class="w-full bg-black border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-campo-gold outline-none">
                                <option value="Gols">Gols</option>
                                <option value="Assistências">Assistências</option>
                                <option value="Xg">Xg</option>
                                <option value="Chutes">Chutes</option>
                                <option value="Passes">Passes</option>
                                <option value="Idade">Idade</option>
                                <option value="Altura">Altura</option>
                                <option value="Peso">Peso</option>
                                <option value="Minutos jogados">Minutos jogados</option>
                                <option value="Desarmes">Desarmes</option>
                                <option value="Interceptações">Interceptações</option>
                                <option value="Dribles">Dribles</option>
                            </select>
                        </div>

                        <div id="secondary-metric-container" class="hidden">
                            <label class="text-[10px] text-gray-500 uppercase font-bold mb-1 block">Métrica (Eixo Secundário/Y)</label>
                            <select id="chart-metric-secondary" onchange="triggerChartUpdate()" class="w-full bg-black border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-campo-gold outline-none">
                                <option value="Xg">Xg</option>
                                <option value="Gols">Gols</option>
                                <option value="Assistências">Assistências</option>
                                <option value="Chutes">Chutes</option>
                                <option value="Passes">Passes</option>
                                <option value="Minutos jogados">Minutos jogados</option>
                            </select>
                        </div>
                        
                        <div class="pt-4 border-t border-white/10">
                            <label class="text-[10px] text-gray-500 uppercase font-bold mb-2 block">Normalização</label>
                            <div class="flex bg-black/40 rounded p-1 border border-white/10">
                                <button onclick="setPer90Mode(false)" id="btn-abs" class="flex-1 py-1 text-xs font-bold rounded bg-campo-gold text-black transition-all">Absoluto</button>
                                <button onclick="setPer90Mode(true)" id="btn-90" class="flex-1 py-1 text-xs font-bold rounded text-gray-500 hover:text-white transition-all">Por 90'</button>
                            </div>
                        </div>

                     </div>
                 </div>
            </div>

            <!-- Right Panel: Visualizations -->
            <div class="lg:col-span-9 space-y-6">
                
                <!-- Main Chart Area (Compacto) -->
                <div class="bg-campo-dark-light p-4 rounded-xl border border-white/5 shadow-xl relative">
                    <div class="flex justify-between items-center mb-6">
                        <h3 class="text-xl font-bold text-white flex items-center gap-2">
                            <span class="w-2 h-6 bg-campo-gold rounded-full"></span>
                            Análise de Performance
                        </h3>
                        <div class="flex gap-2 items-center">
                             <label class="text-[10px] text-gray-500 uppercase font-bold mr-2">Agrupar por:</label>
                             <select id="chart-group-by" onchange="updateChartGrouping(this.value)" class="bg-black/20 border border-white/10 text-white text-xs rounded px-2 py-1 focus:border-campo-gold outline-none">
                                <option value="player">Jogadores</option>
                                <option value="position">Posição</option>
                                <option value="nationality">Nacionalidade</option>
                             </select>
                        </div>
                    </div>
                    
                    <div class="h-[550px] w-full relative">
                        <canvas id="main-dynamic-chart"></canvas>
                        
                        <div id="chart-empty-state" class="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm rounded-xl hidden">
                            <i data-lucide="bar-chart-3" class="w-16 h-16 text-gray-600 mb-4"></i>
                            <p class="text-gray-400">Selecione métricas para visualizar</p>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    `;

    lucide.createIcons();

    setTimeout(() => {
        calculateAndDisplayKPIs(teamId);
    }, 100);

    populateMetricSelectors();

    setTimeout(() => {
        triggerChartUpdate();
    }, 150);
}

// ====================================================
// KPI CALCULATION - TEAM VIEW
// ====================================================
function calculateAndDisplayKPIs(teamId) {
    console.log('[KPI] Iniciando cálculo para team:', teamId);

    const elAge = document.getElementById('ind-val-1');
    const elHeight = document.getElementById('ind-val-2');
    const elWeight = document.getElementById('ind-val-3');

    if (!elAge || !elHeight || !elWeight) {
        console.error('[KPI] Elementos DOM não encontrados');
        return;
    }

    const playersJson = localStorage.getItem(`PLAYERS_${teamId}`);

    if (!playersJson) {
        elAge.innerText = '-';
        elHeight.innerText = '-';
        elWeight.innerText = '-';
        return;
    }

    const players = JSON.parse(playersJson);

    if (!Array.isArray(players) || players.length === 0) {
        elAge.innerText = '-';
        elHeight.innerText = '-';
        elWeight.innerText = '-';
        return;
    }

    let somaIdade = 0, countIdade = 0;
    let somaAltura = 0, countAltura = 0;
    let somaPeso = 0, countPeso = 0;

    players.forEach((player, idx) => {
        // Compatibility: Handle both DB 'stats' and LocalStorage 'raw'
        const raw = player.stats || player.raw || player;

        let idadeRaw = raw['Idade'] ?? raw['idade'] ?? raw['Age'] ?? raw['age'] ?? raw['IDADE'];
        let idade = parseNumber(idadeRaw);

        if (idade !== null && idade >= 15 && idade <= 50) {
            somaIdade += idade;
            countIdade++;
        }

        let alturaRaw = raw['Altura'] ?? raw['altura'] ?? raw['Height'] ?? raw['height'] ?? raw['ALTURA'];
        let altura = parseNumber(alturaRaw);

        if (altura !== null && altura > 100) {
            altura = altura / 100;
        }

        if (altura !== null && altura >= 1.50 && altura <= 2.20) {
            somaAltura += altura;
            countAltura++;
        }

        let pesoRaw = raw['Peso'] ?? raw['peso'] ?? raw['Weight'] ?? raw['weight'] ?? raw['PESO'];
        let peso = parseNumber(pesoRaw);

        if (peso !== null && peso >= 50 && peso <= 120) {
            somaPeso += peso;
            countPeso++;
        }
    });

    if (countIdade > 0) {
        const mediaIdade = somaIdade / countIdade;
        elAge.innerText = mediaIdade.toFixed(1).replace('.', ',') + ' anos';
    } else {
        elAge.innerText = '-';
    }

    if (countAltura > 0) {
        const mediaAltura = somaAltura / countAltura;
        elHeight.innerText = mediaAltura.toFixed(2).replace('.', ',') + ' m';
    } else {
        elHeight.innerText = '-';
    }

    if (countPeso > 0) {
        const mediaPeso = somaPeso / countPeso;
        elWeight.innerText = mediaPeso.toFixed(1).replace('.', ',') + ' kg';
    } else {
        elWeight.innerText = '-';
    }
}

function updateTeamKPIs(teamId) {
    calculateAndDisplayKPIs(teamId);
}

window.updateTeamKPIs = function (tid) {
    calculateAndDisplayKPIs(tid || currentTeamId);
};

// ====================================================
// GLOBAL KPIs CALCULATION
// ====================================================
function calculateAndDisplayGlobalKPIs() {
    let globalSums = { age: 0, height: 0, weight: 0 };
    let globalCounts = { age: 0, height: 0, weight: 0 };

    // FILTERED TEAMS (Respect Bucket)
    let validTeams = opponentTeams;
    if (currentBucketId) {
        const bucket = analysisBuckets.find(b => b.id === currentBucketId);
        if (bucket) {
            validTeams = opponentTeams.filter(t => bucket.teamIds.includes(t.id));
        }
    }

    const filteredTeams = validTeams.filter(t => selectedGlobalTeams.includes(t.id));

    filteredTeams.forEach(team => {
        const players = JSON.parse(localStorage.getItem(`PLAYERS_${team.id}`) || '[]');
        players.forEach(p => {
            // Compatibility: DB 'stats' vs Local 'raw'
            const raw = p.stats || p.raw || {};
            const valFunc = (keys) => {
                for (let k of keys) {
                    if (raw[k] !== undefined) return raw[k];
                    if (p[k] !== undefined) return p[k];
                }
                return null;
            };

            let age = parseNumber(valFunc(['Idade', 'idade', 'Age', 'age']));
            if (age !== null && age >= 15 && age <= 50) {
                globalSums.age += age;
                globalCounts.age++;
            }

            let height = parseNumber(valFunc(['Altura', 'altura', 'Height', 'height', 'cm']));
            if (height !== null) {
                if (height > 3) height = height / 100;
                if (height >= 1.50 && height <= 2.30) {
                    globalSums.height += height;
                    globalCounts.height++;
                }
            }

            let weight = parseNumber(valFunc(['Peso', 'peso', 'Weight', 'weight', 'kg']));
            if (weight !== null && weight >= 50 && weight <= 130) {
                globalSums.weight += weight;
                globalCounts.weight++;
            }
        });
    });

    const updateCard = (id, sum, count, suffix, fixed) => {
        const el = document.getElementById(id);
        if (el) {
            el.innerText = count > 0 ? (sum / count).toFixed(fixed).replace('.', ',') + suffix : '-';
        }
    };

    updateCard('global-ind-val-1', globalSums.age, globalCounts.age, ' anos', 1);
    updateCard('global-ind-val-2', globalSums.height, globalCounts.height, ' m', 2);
    updateCard('global-ind-val-3', globalSums.weight, globalCounts.weight, ' kg', 1);
}

// ====================================================
// CHART STATE & FUNCTIONS
// ====================================================
window.setPer90Mode = function (state) {
    isPer90Mode = state;

    const btnAbs = document.getElementById('btn-abs');
    const btn90 = document.getElementById('btn-90');
    if (btnAbs && btn90) {
        if (state) {
            btn90.classList.add('bg-campo-gold', 'text-black');
            btn90.classList.remove('text-gray-500');
            btnAbs.classList.remove('bg-campo-gold', 'text-black');
            btnAbs.classList.add('text-gray-500');
        } else {
            btnAbs.classList.add('bg-campo-gold', 'text-black');
            btnAbs.classList.remove('text-gray-500');
            btn90.classList.remove('bg-campo-gold', 'text-black');
            btn90.classList.add('text-gray-500');
        }
    }
    renderDynamicChart();
}

window.switchViewMode = function (mode) {
    currentViewMode = mode;

    ['overview', 'matches', 'tournament'].forEach(m => {
        const btn = document.getElementById(`tab-${m}`);
        if (btn) {
            if (m === mode) {
                btn.classList.add('border-campo-gold', 'bg-white/5', 'text-white');
                btn.classList.remove('border-transparent', 'text-gray-500');
            } else {
                btn.classList.remove('border-campo-gold', 'bg-white/5', 'text-white');
                btn.classList.add('border-transparent', 'text-gray-500');
            }
        }
    });

    calculateAndDisplayKPIs(currentTeamId);
    triggerChartUpdate();
}

window.deleteOpponentTeam = async function (id) {
    if (!confirm("Tem certeza que deseja excluir esta equipe? Os usuários serão desvinculados.")) return;

    try {
        // 1. Unlink Users First
        const { error: unlinkError } = await window.supabase
            .from('profiles')
            .update({ team_id: null })
            .eq('team_id', id);

        if (unlinkError) console.warn("Erro ao desvincular membros:", unlinkError.message);

        // 2. Delete Team
        const { error } = await window.supabase
            .from('teams')
            .delete()
            .eq('id', id);

        if (error) throw error;

        alert("Equipe excluída com sucesso!");
        await loadOpponentData();
        renderTeamsGrid();

        // Refresh Admin Table too if available
        if (typeof window.loadAdminTeams === 'function') window.loadAdminTeams();

        localStorage.removeItem(`MATCH_STATS_${id}`);
        localStorage.removeItem(`TOURNAMENT_STATS_${id}`);

    } catch (err) {
        console.error("Delete error:", err);
        alert("Erro ao excluir: " + err.message);
    }
}

window.setChartType = function (type) {
    currentChartType = type;
    const multiMetricTypes = ['scatter', 'combo', 'area', 'stacked_area'];
    const showSecondary = multiMetricTypes.includes(type);

    const secContainer = document.getElementById('secondary-metric-container');
    const globalSecContainer = document.getElementById('global-secondary-metric-container');

    if (secContainer) {
        if (showSecondary) secContainer.classList.remove('hidden');
        else secContainer.classList.add('hidden');
    }

    if (globalSecContainer) {
        if (showSecondary) globalSecContainer.classList.remove('hidden');
        else globalSecContainer.classList.add('hidden');
    }

    triggerChartUpdate();
}

window.updateChartGrouping = function (val) {
    currentGrouping = val;
    console.log('[Chart] Agrupamento alterado para:', val);
    renderDynamicChart();
}

window.triggerChartUpdate = function () {
    const pId = isGlobalMode ? 'global-chart-metric-primary' : 'chart-metric-primary';
    const sId = isGlobalMode ? 'global-chart-metric-secondary' : 'chart-metric-secondary';

    const pSelect = document.getElementById(pId);
    const sSelect = document.getElementById(sId);

    if (pSelect) primaryMetric = pSelect.value;
    if (sSelect) secondaryMetric = sSelect.value;

    console.log('[Chart] Atualizando gráfico - Métrica:', primaryMetric, '| Modo Global:', isGlobalMode, '| Calc Mode:', globalCalcMode);

    renderDynamicChart();
}

// ====================================================
// CHART RENDERING - CORRIGIDO PARA MÉDIA/ABSOLUTO
// ====================================================
function renderDynamicChart() {
    const canvasId = isGlobalMode ? 'global-dynamic-chart' : 'main-dynamic-chart';
    const ctx = document.getElementById(canvasId);
    if (!ctx) {
        console.error('[Chart] Canvas não encontrado:', canvasId);
        return;
    }

    const stats = getActiveDataset();
    console.log('[Chart] Dataset carregado:', stats.length, 'registros');

    const emptyStateId = isGlobalMode ? 'global-chart-empty-state' : 'chart-empty-state';
    const emptyState = document.getElementById(emptyStateId);

    if (!stats || stats.length === 0) {
        if (emptyState) emptyState.classList.remove('hidden');
        const chartKey = isGlobalMode ? 'global' : 'main';
        if (chartInstances[chartKey]) chartInstances[chartKey].destroy();
        return;
    } else {
        if (emptyState) emptyState.classList.add('hidden');
    }

    // ========================================
    // AGREGAÇÃO DOS DADOS
    // ========================================
    const aggregated = {};

    stats.forEach(row => {
        let entity = 'Anônimo';

        // Determina a entidade baseado no agrupamento
        if (currentGrouping === 'position') {
            entity = row['Posição'] || row['Position'] || row['Pos'] || 'N/A';
        } else if (currentGrouping === 'nationality') {
            entity = row['Nacionalidade'] || row['Nationality'] || row['Nat'] || 'N/A';
        } else if (currentGrouping === 'team') {
            entity = row['__teamName'] || 'Desconhecido';
        } else {
            // player
            entity = row['Jogador'] || row['Player'] || row['Name'] || row['Nome'] || row['name'] || 'Anônimo';
        }

        if (!aggregated[entity]) {
            aggregated[entity] = {
                sumPrimary: 0,
                sumSecondary: 0,
                count: 0,
                minutes: 0,
                sumAge: 0, // Novo para tooltip
                sumMatches: 0, // Novo para tooltip
                sumGoals: 0, // Novo para tooltip
                sumAssists: 0, // Novo para tooltip
                details: null
            };
        }

        // Soma os valores
        aggregated[entity].sumPrimary += normalizeValue(row[primaryMetric]);
        aggregated[entity].sumSecondary += normalizeValue(row[secondaryMetric]);
        aggregated[entity].minutes += normalizeValue(row['Minutos jogados'] || row['Minutes Played'] || 0);
        aggregated[entity].sumAge += normalizeValue(row['Idade'] || row['Age'] || 0);
        aggregated[entity].sumMatches += normalizeValue(row['Partidas jogadas'] || row['Matches Played'] || 0);
        aggregated[entity].sumGoals += normalizeValue(row['Gols'] || row['Goals'] || 0);
        aggregated[entity].sumAssists += normalizeValue(row['Assistências'] || row['Assists'] || 0);
        aggregated[entity].count += 1;

        // Guarda detalhes do primeiro registro
        if (!aggregated[entity].details) {
            aggregated[entity].details = {
                age: row['Idade'] || '-',
                height: row['Altura'] || '-',
                weight: row['Peso'] || '-',
                pos: row['Posição'] || '-',
                nat: row['Nacionalidade'] || '-',
                num: row['№'] || '-'
            };
        }
    });

    // ========================================
    // PROCESSAMENTO: MÉDIA vs ABSOLUTO
    // ========================================
    const isPercentage = (name) => name && (name.includes('%') || name.toLowerCase().includes('conversão'));
    const pIsRate = isPercentage(primaryMetric);
    const sIsRate = isPercentage(secondaryMetric);

    const chartData = Object.keys(aggregated).map(key => {
        const item = aggregated[key];

        let val1 = item.sumPrimary;
        let val2 = item.sumSecondary;
        let minutes = item.minutes;

        // ========================================
        // LÓGICA DE MÉDIA - CORRIGIDA
        // ========================================

        // Métrica que DEVEM ser sempre médias (físicas)
        const AVG_ONLY_METRICS = ['Idade', 'Altura', 'Peso', 'Age', 'Height', 'Weight', 'Média Idade', 'Média Altura', 'Média Peso'];
        // Verifica se a métrica atual exige média forçada
        const forceAvgP = AVG_ONLY_METRICS.some(m => primaryMetric.includes(m));
        const forceAvgS = AVG_ONLY_METRICS.some(m => secondaryMetric.includes(m));

        // Aplica média se: (Global Mode + Avg) OU (Métrica Forçada e Count > 0)
        if (item.count > 0) {
            if ((isGlobalMode && globalCalcMode === 'avg') || forceAvgP) {
                val1 = val1 / item.count;
            }
            if ((isGlobalMode && globalCalcMode === 'avg') || forceAvgS) {
                val2 = val2 / item.count;
            }
        }

        if (isGlobalMode && globalCalcMode === 'avg' && item.count > 0) {
            console.log(`[Chart] ${key}: Soma=${item.sumPrimary.toFixed(2)}, Count=${item.count}, Média=${val1.toFixed(2)}`);
        }

        // Normalização por 90 minutos (se ativado)
        if (isPer90Mode && minutes > 0) {
            const factor = minutes / 90;
            if (factor > 0) {
                if (!pIsRate) val1 = val1 / factor;
                if (!sIsRate) val2 = val2 / factor;
            }
        }

        return {
            label: key,
            valPrimary: val1,
            valSecondary: val2,
            count: item.count,
            tooltipData: {
                avgMinutes: item.count > 0 ? item.minutes / item.count : 0,
                avgAge: item.count > 0 ? (item.sumAge || 0) / item.count : 0,
                count: item.count,
                // Passing absolute sums or details for rendering logic later
                matches: item.sumMatches,
                goals: item.sumGoals,
                assists: item.sumAssists,
                minutes: item.minutes,
                age: item.sumAge / (item.count || 1) // Store average age
            },
            details: item.details
        };
    });

    // Filter out items with no data (0 or null) to avoid empty chart spaces
    // The user requested: "Traga somente quando os valores não forem vazios ou nulos ou inexistentes"
    let validData = chartData.filter(d => d.valPrimary > 0);

    // Ordena para alguns tipos de gráfico
    if (['pareto', 'bar', 'column', 'funnel'].includes(currentChartType)) {
        validData.sort((a, b) => b.valPrimary - a.valPrimary);
    }

    // Limita a 50 itens
    const topData = validData.slice(0, 50);
    const labels = topData.map(d => d.label);
    const dataset1 = topData.map(d => d.valPrimary);
    const dataset2 = topData.map(d => d.valSecondary);

    // Log para debug
    console.log('[Chart] Dados processados:', topData.map(d => ({
        label: d.label,
        valor: d.valPrimary.toFixed(2),
        count: d.count
    })));

    // Destroy chart anterior
    const chartKey = isGlobalMode ? 'global' : 'main';
    if (chartInstances[chartKey]) {
        chartInstances[chartKey].destroy();
    }

    // ========================================
    // CONFIGURAÇÃO DO GRÁFICO
    // ========================================
    const colorGold = '#D4AF37';
    const colorGoldAlpha = 'rgba(212, 175, 55, 0.6)';
    const colorGreen = '#4E9258';

    // Título dinâmico baseado no modo
    const chartTitle = isGlobalMode
        ? `${primaryMetric} ${globalCalcMode === 'avg' ? '(Média)' : '(Absoluto)'}`
        : primaryMetric;

    const config = {
        type: 'bar',
        data: { labels: labels, datasets: [] },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                title: {
                    display: isGlobalMode,
                    text: chartTitle,
                    color: '#fff',
                    font: { size: 14 }
                },
                tooltip: {
                    backgroundColor: 'rgba(0,0,0,0.95)',
                    titleColor: colorGold,
                    bodyColor: '#fff',
                    callbacks: {
                        label: function (context) {
                            const value = context.parsed.y ?? context.parsed.x ?? context.parsed;
                            const suffix = isGlobalMode && globalCalcMode === 'avg' ? ' (média)' : '';
                            return `${primaryMetric}: ${typeof value === 'number' ? value.toFixed(2) : value}${suffix}`;
                        },
                        afterBody: function (context) {
                            const idx = context[0].dataIndex;
                            const item = topData[idx];

                            if (isGlobalMode && item.tooltipData) {
                                // Tooltip Customizado para Panorama Geral
                                const td = item.tooltipData;
                                return [
                                    '',
                                    `Média Minutos Jogados: ${td.avgMinutes.toFixed(1)}`,
                                    `Média Idade: ${td.avgAge.toFixed(1)} anos`,
                                    `Total Gols: ${td.goals}`,
                                    `Total Assistências: ${td.assists}`,
                                    `Quantidade de Atletas: ${td.count}`
                                ];
                            }

                            if (item && item.tooltipData) {
                                // Tooltip Padrão para Jogador (using data from aggregation)
                                const td = item.tooltipData;
                                const d = item.details || {}; // Fallback for static details if needed

                                return [
                                    '',
                                    `Minutos Jogados: ${td.minutes}`,
                                    `Partidas Jogadas: ${td.matches}`,
                                    `Gols: ${td.goals}`,
                                    `Assistências: ${td.assists}`,
                                    // Add static details if available and desired
                                    `Posição: ${d.pos || '-'}`,
                                    `Idade: ${d.age || '-'}`
                                ];
                            }
                            return [];
                        }
                    }
                }
            },
            scales: {
                x: { grid: { display: false }, ticks: { color: '#999' } },
                y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#999' } }
            }
        }
    };

    // Configura tipo de gráfico
    if (currentChartType === 'bar') {
        config.data.datasets.push({ label: primaryMetric, data: dataset1, backgroundColor: colorGoldAlpha, borderColor: colorGold, borderWidth: 1 });
    } else if (currentChartType === 'column') {
        config.options.indexAxis = 'y';
        config.data.datasets.push({ label: primaryMetric, data: dataset1, backgroundColor: colorGoldAlpha, borderColor: colorGold, borderWidth: 1 });
    } else if (currentChartType === 'line' || currentChartType === 'dot_line') {
        config.type = 'line';
        config.data.datasets.push({ label: primaryMetric, data: dataset1, borderColor: colorGold, borderWidth: 2, tension: 0.3, pointRadius: currentChartType === 'dot_line' ? 6 : 3 });
    } else if (currentChartType === 'area') {
        config.type = 'line';
        config.data.datasets.push({ label: primaryMetric, data: dataset1, fill: true, backgroundColor: 'rgba(212, 175, 55, 0.2)', borderColor: colorGold, tension: 0.3 });
        if (secondaryMetric) config.data.datasets.push({ label: secondaryMetric, data: dataset2, fill: true, backgroundColor: 'rgba(78, 146, 88, 0.2)', borderColor: colorGreen, tension: 0.3 });
    } else if (currentChartType === 'stacked_area') {
        config.type = 'line';
        config.options.scales.y.stacked = true;
        config.data.datasets.push({ label: primaryMetric, data: dataset1, fill: true, backgroundColor: 'rgba(212, 175, 55, 0.5)', borderColor: colorGold, tension: 0.3 });
        if (secondaryMetric) config.data.datasets.push({ label: secondaryMetric, data: dataset2, fill: true, backgroundColor: 'rgba(78, 146, 88, 0.5)', borderColor: colorGreen, tension: 0.3 });
    } else if (currentChartType === 'funnel') {
        config.options.indexAxis = 'y';
        const maxVal = Math.max(...dataset1);
        const centeredData = dataset1.map(v => [-(v / 2), (v / 2)]);
        config.data.datasets.push({ label: primaryMetric, data: centeredData, backgroundColor: topData.map((_, i) => `rgba(212, 175, 55, ${0.8 - (i * 0.03)})`), borderColor: colorGold, barPercentage: 1, categoryPercentage: 1, borderRadius: 4 });
        config.options.scales.x.display = false;
        config.options.scales.x.min = -maxVal;
        config.options.scales.x.max = maxVal;
    } else if (currentChartType === 'combo') {
        config.data.datasets.push({ type: 'bar', label: primaryMetric, data: dataset1, backgroundColor: colorGoldAlpha, borderColor: colorGold, order: 2, yAxisID: 'y' });
        config.data.datasets.push({ type: 'line', label: secondaryMetric, data: dataset2, borderColor: colorGreen, borderWidth: 3, tension: 0.3, order: 1, yAxisID: 'y1' });
        config.options.scales.y1 = { position: 'right', grid: { display: false }, ticks: { color: colorGreen } };
    } else if (currentChartType === 'pareto') {
        let total = dataset1.reduce((a, b) => a + b, 0);
        let cumulative = [], running = 0;
        dataset1.forEach(v => { running += v; cumulative.push(total > 0 ? (running / total) * 100 : 0); });
        config.data.datasets = [
            { type: 'bar', label: primaryMetric, data: dataset1, backgroundColor: colorGoldAlpha, order: 2 },
            { type: 'line', label: 'Acumulado %', data: cumulative, borderColor: '#fff', borderWidth: 2, yAxisID: 'y1', order: 1 }
        ];
        config.options.scales.y1 = { position: 'right', grid: { display: false }, ticks: { color: '#fff', callback: val => val + '%' } };
    } else if (currentChartType === 'pie' || currentChartType === 'donut') {
        config.type = currentChartType === 'donut' ? 'doughnut' : 'pie';
        config.data.datasets.push({ data: dataset1, backgroundColor: [colorGold, colorGreen, '#FFFFFF', '#666666', '#888888', '#333333', '#ff6384', '#36a2eb', '#cc65fe', '#ffce56'] });
        config.options.scales = { x: { display: false }, y: { display: false } };
        config.options.plugins.legend = { display: true, position: 'right', labels: { color: '#ccc' } };
    } else if (currentChartType === 'scatter') {
        config.type = 'scatter';
        config.data.datasets.push({ label: `${primaryMetric} x ${secondaryMetric}`, data: topData.map(d => ({ x: d.valPrimary, y: d.valSecondary })), backgroundColor: colorGold, pointRadius: 6 });
        config.options.scales = {
            x: { title: { display: true, text: primaryMetric, color: '#888' }, grid: { color: 'rgba(255,255,255,0.05)' } },
            y: { title: { display: true, text: secondaryMetric, color: '#888' }, grid: { color: 'rgba(255,255,255,0.05)' } }
        };
    }

    chartInstances[chartKey] = new Chart(ctx, config);
}

// ====================================================
// DATASET HELPER
// ====================================================
function getActiveDataset(overrideId) {
    const targetId = overrideId || currentTeamId;

    if (!targetId && !isGlobalMode) return [];

    if (currentViewMode === 'matches' && targetId) {
        const matches = JSON.parse(localStorage.getItem(`MATCH_STATS_${targetId}`) || '[]');
        if (matches.length > 0) return matches;
    }
    if (currentViewMode === 'tournament' && targetId && !isGlobalMode) {
        const tournament = JSON.parse(localStorage.getItem(`TOURNAMENT_STATS_${targetId}`) || '[]');
        if (tournament.length > 0) return tournament;
    }

    // MODO GLOBAL - Agrega TODOS os jogadores de TODAS as equipes (FILTRADAS)
    if (isGlobalMode) {
        let allPlayers = [];

        // Filter teams based on user selection AND Bucket
        let validTeams = opponentTeams;
        if (currentBucketId) {
            const bucket = analysisBuckets.find(b => b.id === currentBucketId);
            if (bucket) {
                validTeams = opponentTeams.filter(t => bucket.teamIds.includes(t.id));
            }
        }

        const visibleTeams = validTeams.filter(t => selectedGlobalTeams.includes(t.id));

        visibleTeams.forEach(team => {
            const pStore = JSON.parse(localStorage.getItem(`PLAYERS_${team.id}`) || '[]');
            const teamPlayers = pStore.map(p => {
                const raw = p.stats || p.raw || {};
                return {
                    ...raw,
                    'Jogador': p.name || raw['Jogador'],
                    'Posição': raw['Posição'] || 'N/A',
                    '__teamName': team.name
                };
            });
            allPlayers = allPlayers.concat(teamPlayers);
        });
        console.log('[Dataset] Modo Global - Total jogadores:', allPlayers.length);
        return allPlayers;
    }

    // MODO TIME ÚNICO
    const players = JSON.parse(localStorage.getItem(`PLAYERS_${targetId}`) || '[]');
    if (players.length > 0) {
        return players.map(p => {
            const raw = p.stats || p.raw || {};
            return {
                ...raw,
                'Jogador': p.name || raw['Jogador'] || raw['Player'],
                'Player': p.name || raw['Jogador'] || raw['Player'],
                'Posição': raw['Posição'] || raw['Position'] || 'N/A'
            };
        });
    }

    return [];
}

function populateMetricSelectors() {
    const pSelect = document.getElementById('chart-metric-primary');
    const sSelect = document.getElementById('chart-metric-secondary');
    const gpSelect = document.getElementById('global-chart-metric-primary');
    const gsSelect = document.getElementById('global-chart-metric-secondary');

    const targets = [pSelect, sSelect, gpSelect, gsSelect].filter(el => el);
    if (targets.length === 0) return;

    let baseMetrics = [...KNOWN_METRICS];

    try {
        const stats = getActiveDataset();
        if (stats?.length > 0 && stats[0]) {
            const usefulKeys = Object.keys(stats[0]).filter(k => !['id', 'name', 'teamId', '__teamName'].includes(k.toLowerCase()));
            baseMetrics = [...baseMetrics, ...usefulKeys];
        }
    } catch (e) { }

    const finalMetrics = [...new Set(baseMetrics)];
    const html = finalMetrics.map(m => `<option value="${m}">${m}</option>`).join('');

    targets.forEach(el => {
        const saved = el.value;
        el.innerHTML = html;
        if (saved && finalMetrics.includes(saved)) el.value = saved;
        else if (el.id.includes('primary')) el.value = 'Gols';
        else if (el.id.includes('secondary')) el.value = 'Xg';
    });
}

// ====================================================
// GLOBAL TEAM FILTER UI
// ====================================================
// ====================================================
// GLOBAL TEAM FILTER UI
// ====================================================
window.renderGlobalTeamFilter = function () {
    const container = document.getElementById('global-team-filter-container');
    if (!container) return;

    container.innerHTML = '';

    // Filter by Bucket
    let displayTeams = opponentTeams;
    if (currentBucketId) {
        const bucket = analysisBuckets.find(b => b.id === currentBucketId);
        if (bucket) {
            displayTeams = opponentTeams.filter(t => bucket.teamIds.includes(t.id));
        }
    }

    if (displayTeams.length === 0) {
        container.innerHTML = '<div class="text-xs text-gray-500 text-center">Nenhuma equipe disponível nesta análise.</div>';
        return;
    }

    displayTeams.forEach(team => {
        const isSelected = selectedGlobalTeams.includes(team.id);
        const div = document.createElement('div');
        div.className = `flex items-center gap-2 p-2 rounded cursor-pointer transition-colors ${isSelected ? 'bg-campo-gold/20' : 'hover:bg-white/5'}`;
        div.onclick = (e) => {
            e.preventDefault();
            toggleGlobalTeamSelection(team.id);
        };

        div.innerHTML = `
            <div class="w-4 h-4 border border-gray-500 rounded flex items-center justify-center ${isSelected ? 'bg-campo-gold border-campo-gold' : 'bg-transparent'}">
                 ${isSelected ? '<i data-lucide="check" class="w-3 h-3 text-black"></i>' : ''}
            </div>
            <span class="text-xs text-gray-300 select-none truncate flex-1">${team.name}</span>
        `;
        container.appendChild(div);
    });

    lucide.createIcons();
}

window.toggleGlobalTeamSelection = function (teamId) {
    if (selectedGlobalTeams.includes(teamId)) {
        selectedGlobalTeams = selectedGlobalTeams.filter(id => id !== teamId);
    } else {
        selectedGlobalTeams.push(teamId);
    }

    // Update State & UI
    renderGlobalTeamFilter();

    // Update Charts & KPIs
    calculateAndDisplayGlobalKPIs();
    setTimeout(triggerChartUpdate, 50);
}

window.toggleAllGlobalTeams = function (selectAll) {
    if (selectAll) {
        let validTeams = opponentTeams;
        if (currentBucketId) {
            const bucket = analysisBuckets.find(b => b.id === currentBucketId);
            if (bucket) {
                validTeams = opponentTeams.filter(t => bucket.teamIds.includes(t.id));
            }
        }
        selectedGlobalTeams = validTeams.map(t => t.id);
    } else {
        selectedGlobalTeams = [];
    }

    renderGlobalTeamFilter();
    calculateAndDisplayGlobalKPIs();
    setTimeout(triggerChartUpdate, 50);
}

// ====================================================
// FILE UPLOAD
// ====================================================
window.handleFileUpload = function (input, type) {
    const file = input.files[0];
    if (!file) return;

    console.log('[Upload] Arquivo selecionado:', file.name);

    const reader = new FileReader();
    reader.onload = function (e) {
        try {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array' });
            const firstSheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[firstSheetName];

            const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

            console.log('[Upload] Linhas lidas:', jsonData.length);

            if (jsonData.length > 0) {
                console.log('[Upload] Colunas:', Object.keys(jsonData[0]));
            }

            processUploadedData(type, jsonData);
        } catch (err) {
            console.error('[Upload] Erro ao processar arquivo:', err);
            alert('Erro ao processar arquivo. Verifique o formato.');
        }

        input.value = '';
    };

    reader.readAsArrayBuffer(file);
}

async function processUploadedData(type, data) {
    if (!currentTeamId) {
        console.error('[ProcessData] Nenhum time selecionado');
        return;
    }

    console.log('[ProcessData] Tipo:', type, '| Registros:', data.length);

    if (type === 'players') {
        const players = data.map((row) => {
            return {
                team_id: currentTeamId,
                number: String(row['№'] || row['Number'] || ''),
                name: row['Jogador'] || row['Player'] || row['Nome'] || 'Desconhecido',
                position: row['Posição'] || row['Position'] || null,
                stats: row // Store FULL JSON
            };
        });

        // 1. Clear existing Data for this team? (Optional, but safe for 'Elenco' upload)
        // For now, we append/upsert. Actually, usually 'Upload Elenco' means 'Replace Elenco'.
        // Let's DELETE existing players for this team to avoid duplicates before inserting new batch.
        await window.supabase.from('players').delete().eq('team_id', currentTeamId);

        // 2. Insert Batch
        const { error } = await window.supabase.from('players').insert(players);

        if (error) {
            console.error('[Supabase] Erro ao salvar jogadores:', error);
            alert('Erro ao salvar no banco de dados: ' + error.message);
            return;
        }

        console.log('[ProcessData] Salvo no Supabase:', players.length, 'jogadores');
        alert(`${players.length} jogadores importados com sucesso para a nuvem!`);

    } else if (type === 'match') {
        localStorage.setItem(`MATCH_STATS_${currentTeamId}`, JSON.stringify(data));
        alert('Estatísticas de partida importadas (Local)!');
    } else if (type === 'tournament') {
        localStorage.setItem(`TOURNAMENT_STATS_${currentTeamId}`, JSON.stringify(data));
        alert('Estatísticas de torneio importadas (Local)!');
    }

    renderTeamDashboard(currentTeamId);
}

function generateId() {
    return Math.random().toString(36).substr(2, 9);
}

// ====================================================
// MODAL & MISC
// ====================================================
// ====================================================
// MODAL & MISC
// ====================================================
let currentImageMode = 'url'; // 'url' or 'file'

window.toggleTeamImageMode = function (mode) {
    currentImageMode = mode;
    const btnUrl = document.getElementById('btn-img-url');
    const btnFile = document.getElementById('btn-img-file');
    const containerUrl = document.getElementById('input-img-url-container');
    const containerFile = document.getElementById('input-img-file-container');

    if (mode === 'url') {
        btnUrl.classList.remove('text-gray-500', 'bg-transparent');
        btnUrl.classList.add('bg-white/10', 'text-white');
        btnFile.classList.add('text-gray-500');
        btnFile.classList.remove('bg-white/10', 'text-white');
        containerUrl.classList.remove('hidden');
        containerFile.classList.add('hidden');
    } else {
        btnFile.classList.remove('text-gray-500', 'bg-transparent');
        btnFile.classList.add('bg-white/10', 'text-white');
        btnUrl.classList.add('text-gray-500');
        btnUrl.classList.remove('bg-white/10', 'text-white');
        containerFile.classList.remove('hidden');
        containerUrl.classList.add('hidden');
    }
}

// ====================================================
// IMAGE HANDLING
// ====================================================
let currentOpponentImageMode = 'url';

window.openOpponentAddModal = function () {
    document.getElementById('opponent-add-team-modal').classList.remove('hidden');
    // Ensure title text is updated if we wrapped it in a span or just straight text
    const titleEl = document.getElementById('opponent-modal-title-text');
    if (titleEl) titleEl.innerText = "Adicionar Adversário";
    else document.getElementById('opponent-team-modal-title').innerText = "Adicionar Adversário";

    document.getElementById('opponent-editing-team-id').value = "";
    document.getElementById('opponent-team-name').value = "";
    document.getElementById('opponent-team-logo').value = "";
    document.getElementById('opponent-team-logo-file').value = "";
    toggleOpponentTeamImageMode('url');
}

window.openOpponentEditModal = function (teamId) {
    const team = opponentTeams.find(t => t.id === teamId);
    if (!team) return;

    document.getElementById('opponent-add-team-modal').classList.remove('hidden');

    const titleEl = document.getElementById('opponent-modal-title-text');
    if (titleEl) titleEl.innerText = "Editar Adversário";
    else document.getElementById('opponent-team-modal-title').innerText = "Editar Adversário";

    document.getElementById('opponent-editing-team-id').value = team.id;
    document.getElementById('opponent-team-name').value = team.name;
    document.getElementById('opponent-team-logo').value = team.logo && team.logo.startsWith('http') ? team.logo : '';
    document.getElementById('opponent-team-logo-file').value = "";

    // If logo seems to be a base64 or not http, maybe default to file view? 
    // Simplified: Always open in URL mode, user can switch if they want to upload new.
    toggleOpponentTeamImageMode('url');
}

window.toggleOpponentTeamImageMode = function (mode) {
    currentOpponentImageMode = mode;
    const btnUrl = document.getElementById('opponent-btn-img-url');
    const btnFile = document.getElementById('opponent-btn-img-file');
    const containerUrl = document.getElementById('opponent-img-url-container');
    const containerFile = document.getElementById('opponent-img-file-container');

    if (mode === 'url') {
        btnUrl.classList.remove('text-gray-500', 'bg-transparent');
        btnUrl.classList.add('bg-white/10', 'text-white');
        btnFile.classList.add('text-gray-500');
        btnFile.classList.remove('bg-white/10', 'text-white');
        containerUrl.classList.remove('hidden');
        containerFile.classList.add('hidden');
    } else {
        btnFile.classList.remove('text-gray-500', 'bg-transparent');
        btnFile.classList.add('bg-white/10', 'text-white');
        btnUrl.classList.add('text-gray-500');
        btnUrl.classList.remove('bg-white/10', 'text-white');
        containerFile.classList.remove('hidden');
        containerUrl.classList.add('hidden');
    }
}

window.closeOpponentAddModal = function () {
    document.getElementById('opponent-add-team-modal').classList.add('hidden');
}


// ====================================================
// OPPONENT SHARING LOGIC
// ====================================================
let currentOpponentSharingMode = 'group';
let loadedOpponentUsers = [];
let loadedOpponentGroups = [];

window.toggleOpponentSharingMode = function (mode) {
    currentOpponentSharingMode = mode;
    const btnGroup = document.getElementById('opponent-btn-vis-group');
    const btnSpecific = document.getElementById('opponent-btn-vis-specific');
    const container = document.getElementById('opponent-target-container');

    if (mode === 'group') {
        if (btnGroup) {
            btnGroup.classList.remove('text-gray-500', 'bg-transparent');
            btnGroup.classList.add('bg-blue-600', 'text-white');
        }
        if (btnSpecific) {
            btnSpecific.classList.add('text-gray-500', 'bg-transparent');
            btnSpecific.classList.remove('bg-blue-600', 'text-white');
        }
        if (container) container.classList.add('hidden');
    } else {
        if (btnSpecific) {
            btnSpecific.classList.remove('text-gray-500', 'bg-transparent');
            btnSpecific.classList.add('bg-blue-600', 'text-white');
        }
        if (btnGroup) {
            btnGroup.classList.add('text-gray-500', 'bg-transparent');
            btnGroup.classList.remove('bg-blue-600', 'text-white');
        }
        if (container) {
            container.classList.remove('hidden');
            loadOpponentTargetData();
        }
    }
}

async function loadOpponentTargetData() {
    const list = document.getElementById('opponent-target-user-list');
    const groupSelect = document.getElementById('opponent-target-group-select');
    const adminGroupContainer = document.getElementById('opponent-target-admin-group');

    if (!list) return;
    if (loadedOpponentUsers.length > 0 && list.children.length > 1) return; // Prevent reload

    list.innerHTML = '<div class="text-center text-gray-500 text-xs py-2">Carregando...</div>';

    const currentUser = await checkSession();
    const isAdmin = currentUser.role === 'admin';

    // Show Group Select for Admin
    if (isAdmin && adminGroupContainer) {
        adminGroupContainer.classList.remove('hidden');
        if (loadedOpponentGroups.length === 0) {
            const { data: groups } = await window.supabase.from('user_groups').select('*');
            loadedOpponentGroups = groups || [];

            if (groupSelect) {
                groupSelect.innerHTML = '<option value="all">Todos os Grupos</option>';
                loadedOpponentGroups.forEach(g => {
                    groupSelect.innerHTML += `<option value="${g.id}">${g.name}</option>`;
                });
            }
        }
    }

    // Load Users
    let query = window.supabase.from('profiles').select('id, name, group_id, role');
    if (currentUser.role === 'gestor') {
        query = query.eq('group_id', currentUser.group_id);
    }

    const { data: users, error } = await query;

    if (error) {
        list.innerHTML = `<div class="text-red-400 text-xs text-center">Erro: ${error.message}</div>`;
        return;
    }

    loadedOpponentUsers = users || [];
    renderOpponentTargetUsers(loadedOpponentUsers);
}

function renderOpponentTargetUsers(users) {
    const list = document.getElementById('opponent-target-user-list');
    list.innerHTML = '';

    if (users.length === 0) {
        list.innerHTML = '<div class="text-center text-gray-500 text-xs">Nenhum usuário encontrado.</div>';
        return;
    }

    // Checking which users are already selected (if editing)
    const editingId = document.getElementById('opponent-editing-team-id').value;
    let preSelected = [];
    if (editingId) {
        const team = opponentTeams.find(t => t.id === editingId);
        if (team && team.target_users) preSelected = team.target_users;
    }

    users.forEach(u => {
        const isChecked = preSelected.includes(u.id) ? 'checked' : '';
        list.innerHTML += `
            <label class="flex items-center gap-2 p-1 hover:bg-white/5 rounded cursor-pointer">
                <input type="checkbox" value="${u.id}" ${isChecked} class="opponent-user-check accent-blue-500 w-3 h-3">
                <span class="text-xs text-gray-300">${u.name} <span class="text-gray-600 text-[10px] ml-1">(${u.role})</span></span>
            </label>
        `;
    });
}

window.filterOpponentTargetUsers = function () {
    const groupId = document.getElementById('opponent-target-group-select').value;
    if (groupId === 'all') {
        renderOpponentTargetUsers(loadedOpponentUsers);
    } else {
        const filtered = loadedOpponentUsers.filter(u => u.group_id === groupId);
        renderOpponentTargetUsers(filtered);
    }
}

// ====================================================
// SAVING TEAM LOGIC (UPDATED)
// ====================================================
window.saveOpponentTeam = async function (e) {
    if (e) e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]'); // Robust selection
    const originalText = btn ? btn.innerHTML : "Salvar";

    if (btn) {
        btn.disabled = true;
        btn.innerHTML = "Salvando...";
    }

    try {
        const user = await checkSession();
        if (!user) throw new Error("Sessão Inválida");

        const nameInput = document.getElementById('opponent-team-name');
        const name = nameInput.value;
        if (!name) throw new Error("Informe o nome da equipe");

        // Logo Logic
        let logo = null;
        if (currentOpponentImageMode === 'file') {
            const fileInput = document.getElementById('opponent-team-logo-file');
            const file = fileInput.files[0];
            if (file) {
                const fileExt = file.name.split('.').pop();
                const fileName = `teams/${Date.now()}_${file.name}`;
                const { data, error: uploadError } = await window.supabase.storage
                    .from('scouting_photos') // Reusing bucket
                    .upload(fileName, file);

                if (uploadError) throw uploadError;
                const { data: publicUrl } = window.supabase.storage.from('scouting_photos').getPublicUrl(fileName);
                logo = publicUrl.publicUrl;
            }
        } else {
            logo = document.getElementById('opponent-team-logo').value;
        }

        // Sharing Logic
        let targetUsers = [];
        let targetGroups = [];

        // Mode 'group': Share with MY group (if Gestor) or empty (if Admin/Global?) 
        // Logic: specific users OR entire group
        if (currentOpponentSharingMode === 'specific') {
            const checks = document.querySelectorAll('.opponent-user-check:checked');
            checks.forEach(c => targetUsers.push(c.value));
        } else {
            // Sharing with MY group implicitly? 
            // In Scouting mod, we just don't set specific users, and logic filters by group.
            // But here we added explicit columns. Let's add user's group to target_groups if 'group' mode.
            if (user.group_id) targetGroups.push(user.group_id);
        }

        const payload = {
            name: name,
            created_at: new Date(),
            owner_id: user.id,
            target_users: targetUsers || [],
            target_groups: targetGroups || []
        };
        if (logo) payload.logo = logo;

        const editingId = document.getElementById('opponent-editing-team-id').value;

        if (editingId) {
            const { error } = await window.supabase
                .from('teams')
                .update(payload)
                .eq('id', editingId);
            if (error) throw error;
        } else {
            const { data: insertedData, error } = await window.supabase
                .from('teams')
                .insert([payload])
                .select(); // Critical: Return data to get ID
            if (error) throw error;

            // FEATURE: Auto-Add to Current Bucket if exists
            if (currentBucketId && insertedData && insertedData[0]) {
                const newTeamId = insertedData[0].id;
                console.log("[SaveTeam] New Team Created:", newTeamId);

                const bucket = analysisBuckets.find(b => b.id === currentBucketId);
                // Only if user is owner of the bucket can they add to it
                if (bucket && bucket.owner_id === user.id) {
                    if (!bucket.teamIds.includes(newTeamId)) {
                        bucket.teamIds.push(newTeamId);
                        await saveAnalysisBucketToDB(bucket);
                        console.log(`[SaveTeam] Auto-linked to bucket: ${bucket.name}`);
                    }
                }
            }
        }

        if (editingId) {
            // ... (keep existing update logic)
        } else {
            // ... (keep existing insert logic)
        }

        closeOpponentAddModal();
        await loadOpponentData(); // Wait for data
        renderTeamsGrid(); // Update UI
        alert("Equipe salva com sucesso!");

    } catch (err) {
        console.error("Erro ao salvar equipe:", err);
        alert("Erro: " + err.message);
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = originalText;
        }
    }
}

function readFileAsBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// ====================================================
// DATA EDITOR
// ====================================================
let editorCurrentType = '';

window.openDataEditor = function (type) {
    editorCurrentType = type;

    let data = [];
    if (type === 'players') {
        const players = JSON.parse(localStorage.getItem(`PLAYERS_${currentTeamId}`) || '[]');
        if (players.length === 0) { alert("Sem dados para editar."); return; }
        data = players.map(p => ({ ...p.raw, internal_id: p.id }));
    } else {
        data = getActiveDataset();
    }

    if (!data || data.length === 0) return;

    let modal = document.getElementById('data-editor-modal');
    if (!modal) {
        const modalHtml = `
        <div id="data-editor-modal" class="fixed inset-0 z-[9999] bg-black/90 hidden flex items-center justify-center backdrop-blur-sm">
            <div class="bg-gray-900 border border-white/10 rounded-xl w-[95%] h-[90%] flex flex-col shadow-2xl">
                <div class="flex items-center justify-between p-4 border-b border-white/10 bg-black/20">
                    <h3 class="text-lg font-bold text-white flex items-center gap-2"><i data-lucide="table-2" class="text-campo-gold"></i> Editor de Dados</h3>
                    <div class="flex gap-2">
                         <button onclick="saveDataChanges()" class="px-4 py-2 bg-campo-gold text-black rounded font-bold hover:bg-yellow-500 transition-colors">Salvar Alterações</button>
                         <button onclick="document.getElementById('data-editor-modal').classList.add('hidden')" class="px-4 py-2 bg-white/10 text-white rounded hover:bg-white/20">Fechar</button>
                    </div>
                </div>
                <div class="flex-1 overflow-auto p-4 custom-scrollbar">
                    <table class="w-full text-xs text-left border-collapse">
                        <thead class="sticky top-0 bg-gray-800 text-campo-gold font-bold uppercase tracking-wider shadow-md z-10">
                            <tr id="editor-thead-tr"></tr>
                        </thead>
                        <tbody id="editor-tbody" class="text-gray-300 divide-y divide-white/5"></tbody>
                    </table>
                </div>
            </div>
        </div>`;
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        modal = document.getElementById('data-editor-modal');
    }

    const allKeys = new Set();
    data.forEach(row => Object.keys(row).forEach(k => { if (k !== 'internal_id') allKeys.add(k); }));
    const keys = Array.from(allKeys);

    document.getElementById('editor-thead-tr').innerHTML = keys.map(k => `<th class="p-3 border-b border-white/10 whitespace-nowrap">${k}</th>`).join('');
    document.getElementById('editor-tbody').innerHTML = data.map((row, idx) => `
        <tr class="hover:bg-white/5">
            ${keys.map(k => `<td class="p-2 border-r border-white/5 min-w-[100px] outline-none focus:bg-white/10" contenteditable="true" data-row="${idx}" data-col="${k}">${row[k] ?? ''}</td>`).join('')}
        </tr>
    `).join('');

    modal.dataset.keys = JSON.stringify(keys);
    modal.classList.remove('hidden');
    if (typeof lucide !== 'undefined') lucide.createIcons();
}

window.saveDataChanges = function () {
    if (editorCurrentType !== 'players') return;

    const rows = document.getElementById('editor-tbody').querySelectorAll('tr');
    const keys = JSON.parse(document.getElementById('data-editor-modal').dataset.keys);

    const newData = [];
    rows.forEach(tr => {
        const rowObj = {};
        tr.querySelectorAll('td').forEach((td, i) => { rowObj[keys[i]] = td.innerText.trim(); });
        newData.push(rowObj);
    });

    const players = newData.map(row => ({
        id: generateId(),
        teamId: currentTeamId,
        number: row['№'] || row['Number'] || '',
        name: row['Jogador'] || row['Player'] || '',
        raw: row
    }));

    localStorage.setItem(`PLAYERS_${currentTeamId}`, JSON.stringify(players));
    alert('Dados atualizados!');
    document.getElementById('data-editor-modal').classList.add('hidden');
    renderTeamDashboard(currentTeamId);
}

// ====================================================
// EXPOSE GLOBAL FUNCTIONS
// ====================================================
window.showTeamDashboard = showTeamDashboard;
window.showTeamsList = showTeamsList;
window.showGlobalDashboard = showGlobalDashboard;
window.initOpponentAnalysis = initOpponentAnalysis;

// ====================================================
// WIDGET LOGIC (SOFASCORE ETC)
// ====================================================
window.openWidgetModal = function () {
    const modal = document.getElementById('widget-embed-modal');
    if (modal) {
        modal.classList.remove('hidden');
        // Load existing code
        const savedCode = localStorage.getItem('CA_WIDGET_CODE');
        if (savedCode) {
            document.getElementById('widget-code-input').value = savedCode;
        }
    }
}

window.closeWidgetModal = function () {
    const modal = document.getElementById('widget-embed-modal');
    if (modal) modal.classList.add('hidden');
}

window.saveWidgetCode = function () {
    const input = document.getElementById('widget-code-input');
    const code = input.value.trim();

    if (!code) {
        alert("Por favor, insira o código HTML do widget.");
        return;
    }

    // Basic Validation
    if (!code.includes('<iframe') && !code.includes('<div') && !code.includes('<script')) {
        if (!confirm("O código não parece ser um iframe ou script padrão. Deseja salvar mesmo assim?")) return;
    }

    const storageKey = currentBucketId ? 'CA_WIDGET_CODE_' + currentBucketId : 'CA_WIDGET_CODE';
    localStorage.setItem(storageKey, code);

    // PERSISTENCE FIX: Save to DB Bucket
    if (currentBucketId) {
        const bucket = analysisBuckets.find(b => b.id === currentBucketId);
        if (bucket) {
            bucket.widget_code = code;
            saveAnalysisBucketToDB(bucket); // Async save
        }
    }

    renderWidget(code);
    closeWidgetModal();
    // Also hide input area if in League View
    document.getElementById('league-embed-input-area')?.classList.add('hidden');
}

window.clearWidgetCode = function () {
    if (confirm("Tem certeza que deseja remover o widget desta análise?")) {
        const storageKey = currentBucketId ? 'CA_WIDGET_CODE_' + currentBucketId : 'CA_WIDGET_CODE';
        localStorage.removeItem(storageKey);

        // PERSISTENCE FIX: Remove from DB
        if (currentBucketId) {
            const bucket = analysisBuckets.find(b => b.id === currentBucketId);
            if (bucket) {
                bucket.widget_code = null;
                saveAnalysisBucketToDB(bucket);
            }
        }

        // Clear UI
        const container = document.getElementById('sofascore-widget-container');
        // Don't hide container in League Analysis view, just clear content
        // In modal view (legacy ?), maybe hide. But we moved to League Analysis view mostly.

        document.getElementById('widget-content-area').innerHTML = '<span class="text-gray-500 text-sm">Nenhum widget carregado. Clique em "Editar Widget" para adicionar.</span>';
        document.getElementById('widget-code-input').value = '';
        closeWidgetModal();
    }
}

function renderWidget(code) {
    const contentArea = document.getElementById('widget-content-area');
    if (code && contentArea) {
        contentArea.innerHTML = code;
        // execute scripts if any (basic check)
        const scripts = contentArea.getElementsByTagName('script');
        for (let i = 0; i < scripts.length; i++) {
            if (scripts[i].src) {
                const s = document.createElement('script');
                s.src = scripts[i].src;
                s.async = true;
                document.body.appendChild(s);
            }
        }
    } else if (contentArea) {
        contentArea.innerHTML = '<span class="text-gray-500 text-sm">Nenhum widget carregado. Clique em "Editar Widget" para adicionar.</span>';
    }
}

window.loadWidgetCode = function () {
    let savedCode = null;

    // 1. Logic: If in a bucket, use DB source of truth to avoid stale LocalStorage
    if (currentBucketId) {
        const bucket = analysisBuckets.find(b => b.id === currentBucketId);
        if (bucket) {
            // If bucket exists, use its widget_code (even if null/empty).
            // We DO NOT fallback to localStorage here to prevent "zombie" widgets returning after deletion.
            savedCode = bucket.widget_code;
        } else {
            // Fallback only if bucket object missing (edge case)
            const storageKey = 'CA_WIDGET_CODE_' + currentBucketId;
            savedCode = localStorage.getItem(storageKey);
        }
    } else {
        // 2. Global Mode (No Bucket) -> Use LocalStorage
        savedCode = localStorage.getItem('CA_WIDGET_CODE');
    }

    // Set input value just in case
    const input = document.getElementById('widget-code-input');
    if (input) input.value = savedCode || '';

    console.log(`[Widget] Loaded for Bucket [${currentBucketId || 'Global'}]:`, savedCode ? 'Code Found' : 'Empty');
    renderWidget(savedCode);
}

// Ensure load runs on init
document.addEventListener('DOMContentLoaded', () => {
    // Try to load immediately if elements exist
    loadWidgetCode();

    // Also export to global init if needed
    if (typeof window.initOpponentAnalysis === 'function') {
        const originalInit = window.initOpponentAnalysis;
        window.initOpponentAnalysis = function () {
            originalInit();
            loadWidgetCode();
        }
    }
});

window.filterGlobalTeams = function () {
    const input = document.getElementById('team-filter-search');
    const filterText = input.value.toLowerCase();
    const container = document.getElementById('global-team-filter-container');
    // Using immediate children divs which represent the rows
    const items = Array.from(container.children).filter(child => child.tagName === 'DIV' && child.className.includes('flex'));

    items.forEach(item => {
        const span = item.querySelector('span');
        if (span) {
            const teamName = span.textContent.toLowerCase();
            if (teamName.includes(filterText)) {
                item.classList.remove('hidden');
                item.style.display = 'flex';
            } else {
                item.classList.add('hidden');
                item.style.display = 'none';
            }
        }
    });
}