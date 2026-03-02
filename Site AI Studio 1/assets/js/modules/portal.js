// ====================================================
// MODULE: PORTAL (CLIENT DASHBOARD)
// ====================================================

// Initialization
document.addEventListener('DOMContentLoaded', async () => {
    // 1. Check Session
    const currentUser = await checkSession();
    if (!currentUser) return; // auth.js will redirect

    // 2. Render Header Info
    const userNameDisplay = document.getElementById('user-name-display');
    const userCompanyDisplay = document.getElementById('user-company-display');

    if (userNameDisplay) userNameDisplay.textContent = currentUser.name;
    if (userCompanyDisplay) userCompanyDisplay.textContent = currentUser.company;

    // 3. Init Icons
    if (window.lucide) lucide.createIcons();

    // 4. Update Header Avatar
    updateHeaderAvatar();

    // 5. Admin Check
    checkAdminAccess();

    // 6. Apply Module Permissions
    applyModulePermissions(currentUser);

    // 6.5 Check Simulation Mode
    if (currentUser.isSimulated) {
        showSimulationBanner(currentUser);
    }

    // 5. Check for Invite/Recovery Flow
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('action') === 'complete_flow') {
        // Clear params to avoid reopening on refresh
        window.history.replaceState({}, document.title, window.location.pathname);

        setTimeout(() => {
            alert("👋 Bem-vindo ao Campo Analítico!\n\nPor favor, defina sua SENHA e complete seu perfil para continuar.");
            openProfileModal();
        }, 800);
    }
});

// Navigation Elements
const dashboardPortalHome = document.getElementById('dashboard-portal-home');
const dashboardContentArea = document.getElementById('dashboard-content-area');
const sectionTitle = document.getElementById('section-title');
const buildReportView = document.getElementById('build-report-view');
const reportsGrid = document.getElementById('reports-grid');
const noReportsMsg = document.getElementById('no-reports-msg');

// Function called by HTML cards
function openDashboardSection(category) {
    // Hide Home, Show Content Area
    if (dashboardPortalHome) dashboardPortalHome.classList.add('hidden');
    if (dashboardContentArea) dashboardContentArea.classList.remove('hidden');

    // Reset internal views
    if (reportsGrid) reportsGrid.classList.add('hidden');
    if (noReportsMsg) noReportsMsg.classList.add('hidden');
    if (buildReportView) buildReportView.classList.add('hidden');

    // Explicitly hide Opponent Analysis View (Reset State)
    const opponentView = document.getElementById('opponent-analysis-view');
    if (opponentView) opponentView.classList.add('hidden');

    // Ensure Admin Panel is hidden
    const adminView = document.getElementById('admin-panel-view');
    if (adminView) adminView.classList.add('hidden');

    // Set Title
    const titles = {
        my_reports: 'Meus Relatórios',
        build_report: 'Scouting',
        ai_cluster: 'Clusterização e IA',
    };
    if (sectionTitle) sectionTitle.textContent = titles[category] || 'Análise Adversário';

    // --- DYNAMIC HEADER ACTIONS ---
    const headerActions = document.getElementById('section-header-actions');
    if (headerActions) {
        headerActions.innerHTML = ''; // Clear previous

        if (category === 'opponent_analysis') {
            headerActions.innerHTML = `
                <!-- Bucket Selector Container -->
                <div id="bucket-selector-container" class="mr-2"></div>

                <button onclick="showTeamsList()" class="hidden md:flex items-center gap-2 px-4 py-2 rounded-lg border border-white/10 hover:bg-white/5 text-gray-300 transition-all text-sm font-bold">
                    <i data-lucide="users" class="w-4 h-4"></i> Equipes
                </button>
                <button onclick="showGlobalDashboard()" class="hidden md:flex items-center gap-2 px-4 py-2 rounded-lg border border-white/10 hover:bg-white/5 text-gray-300 transition-all text-sm font-bold">
                    <i data-lucide="layout-grid" class="w-4 h-4"></i> Visão Geral
                </button>
                <button onclick="showLeagueAnalysis()" class="hidden md:flex items-center gap-2 px-4 py-2 rounded-lg border border-white/10 hover:bg-white/5 text-gray-300 transition-all text-sm font-bold">
                    <i data-lucide="trophy" class="w-4 h-4"></i> Análise de Ligas
                </button>
                <button onclick="openOpponentAddModal()" class="btn-gold px-5 py-2 rounded-lg shadow-lg flex items-center gap-2 font-bold hover:brightness-110 transition-all text-sm">
                    <i data-lucide="plus" class="w-4 h-4"></i> Nova Equipe
                </button>
            `;
            // Re-initialize Lucide icons for the new content
            if (window.lucide) window.lucide.createIcons();

            // Render Bucket Selector if available
            if (typeof renderBucketSelector === 'function') renderBucketSelector();
        }
    }

    // --- NEURAL SWARM VISIBILITY ---
    // User Request: Hide animation in 'my_reports', 'build_report', 'opponent_analysis'
    if (['my_reports', 'build_report', 'opponent_analysis'].includes(category)) {
        if (window.ClusterIA) window.ClusterIA.hide();
    } else {
        // Show for 'ai_cluster' and others if applicable
        if (window.ClusterIA) window.ClusterIA.show();
    }

    // SPECIAL MODULE: Build Report
    if (category === 'build_report') {
        if (buildReportView) buildReportView.classList.remove('hidden');

        // Initialize the sub-module (scouting.js must be loaded)
        if (typeof loadSavedScoutingReports === 'function') {
            // FIX: Reset comparison state to avoid "stuck" UI if user left mid-comparison
            if (typeof resetComparisonSelection === 'function') resetComparisonSelection();

            // FIX: Always reset to List View (Close Form/Preview if open)
            if (typeof closeScoutingForm === 'function') closeScoutingForm();

            // Reload grid
            loadSavedScoutingReports();
        }
        return;
    }

    // SPECIAL MODULE: Opponent Analysis
    if (category === 'opponent_analysis') {
        if (opponentView) opponentView.classList.remove('hidden');

        if (typeof initOpponentAnalysis === 'function') {
            initOpponentAnalysis();
        }
        return;
    }

    // STANDARD MODULE: Reports Grid (BI/IA)
    if (reportsGrid) reportsGrid.classList.remove('hidden');
    renderReportsGrid(category);
}

function backToPortal() {
    dashboardContentArea.classList.add('hidden');
    dashboardContentArea.classList.add('hidden');
    dashboardPortalHome.classList.remove('hidden');

    // Ensure Admin Panel is hidden
    const adminView = document.getElementById('admin-panel-view');
    if (adminView) adminView.classList.add('hidden');

    // Show Neural Swarm on Portal Home
    if (window.ClusterIA) window.ClusterIA.show();

    // Clear Header Actions
    const headerActions = document.getElementById('section-header-actions');
    if (headerActions) headerActions.innerHTML = '';

    // Simple animation reset
    dashboardPortalHome.classList.remove('animate-fade-in-up');
    void dashboardPortalHome.offsetWidth; // trigger reflow
    dashboardPortalHome.classList.add('animate-fade-in-up');
}

// ====================================================
// BACK: REPORT -> MEUS RELATÓRIOS (OU MENU PRINCIPAL)
// ====================================================
window.handleScoutingBack = function () {
    const urlParams = new URLSearchParams(window.location.search);
    const returnTo = urlParams.get('return_to');

    // 1. Contexto: Meus Relatórios (Retornar para a Grid de Meus Relatórios)
    if (returnTo === 'my_reports') {
        window.location.href = 'portal.html?section=my_reports';
        return;
    }

    // 2. Contexto: Monte o seu Relatório (Retornar para a Grid de Scouting/Lista)
    // Se estiver no Formulário ou Preview, volta para a lista local.
    const formView = document.getElementById('scouting-form-view');
    const previewView = document.getElementById('scouting-preview-view');

    // Função auxiliar para checar visibilidade
    const isVisible = (el) => el && !el.classList.contains('hidden');

    if (typeof window.closeScoutingForm === 'function' && (isVisible(formView) || isVisible(previewView))) {
        window.closeScoutingForm();
        return;
    }

    // 3. Fallback: Voltar ao Menu Principal (Portal Home)
    if (typeof backToPortal === 'function') backToPortal();
    else window.location.href = 'portal.html';
};


async function renderReportsGrid(category) {
    const grid = document.getElementById('reports-grid');
    const noMsg = document.getElementById('no-reports-msg');

    // Auth Check
    const currentUser = await checkSession();
    if (!currentUser) return;

    grid.innerHTML = '';
    let hasReports = false;

    // 1. INJECT BUTTON (Admin/Gestor only) in "My Reports"
    // We need to find the container or just append to grid? 
    // Ideally, the "Novo Relatório" button should be in the header or a special card.
    // Let's add a "New Report" card as the first item if allowed.
    if (category === 'my_reports') {
        // 2. Add "Novo Link" Card for Admin/Gestor (Blue)
        if (currentUser.role === 'admin' || currentUser.role === 'gestor') {
            const createCard = `
            <div onclick="openAddUserReportModal()" class="bg-[#0f172a] rounded-xl border border-blue-500/30 p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:border-blue-500 transition-all hover:shadow-[0_0_20px_rgba(59,130,246,0.3)] group h-64 border-dashed">
                <div class="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <i data-lucide="plus" class="w-8 h-8 text-blue-500"></i>
                </div>
                <h3 class="text-xl font-bold text-white mb-2">Novo Link</h3>
                <p class="text-xs text-blue-400">Compartilhar Power BI ou Link</p>
            </div>
        `;
            grid.innerHTML += createCard;
        }

        if (window.lucide) lucide.createIcons();

        // if (window.lucide) lucide.createIcons(); // moved down or kept
        // Removing brace to continue logic

        // HYBRID STRATEGY: Fetch All & Filter Client-Side
        // This prevents RLS "Silent Blocking" and allows us to debug exactly why a report might be hidden.
        // We will assume the RLS allows reading, and we enforce privacy here.
        const query = window.supabase
            .from('reports')
            .select('*')
            .order('created_at', { ascending: false });

        const { data: rawReports, error } = await query;
        let dbReports = [];

        if (error) {
            console.error("Portal Fetch Error:", error);
        } else if (rawReports) {
            // Client-Side Security Filter
            const uid = currentUser.id;
            const gid = currentUser.group_id;

            dbReports = rawReports.filter(r => {
                // 1. Creator
                if (r.created_by === uid) return true;

                // 2. Direct Share (Target Users)
                // Handle potential different types (string vs uuid) loosely
                if (r.target_users && Array.isArray(r.target_users)) {
                    if (r.target_users.includes(uid)) return true;
                }

                // 3. Group Share (Target Groups)
                if (gid && r.target_groups && Array.isArray(r.target_groups)) {
                    // Check strict or loose equality
                    if (r.target_groups.some(g => g == gid)) return true;
                }

                return false;
            });

            console.log(`Reports: Fetched ${rawReports.length}, Visible ${dbReports.length}`);
        }

        if (error) {
            console.error("Portal Reports Fetch Error:", error);
            // Optional: alert('Erro ao buscar relatórios: ' + error.message);
        } else {
            console.log("Portal Reports Fetched:", dbReports ? dbReports.length : 0);
        }

        if (!error && dbReports) {
            if (dbReports.length > 0) hasReports = true;

            dbReports.forEach(report => {
                // FIX: Define deleteBtn FIRST because it is used in all templates below
                if (currentUser.role === 'admin' || currentUser.role === 'gestor') {
                    const isScouting = report.report_type === 'scouting';
                    // Disable Edit for Scouting (Must be edited in Scouting Module)
                    const editBtn = isScouting ? '' : `
                        <button onclick="event.stopPropagation(); editUserReport('${encodeURIComponent(JSON.stringify(report))}')" class="p-2 text-gray-500 hover:text-blue-400 hover:bg-blue-900/20 rounded-lg transition-colors" title="Editar Relatório">
                            <i data-lucide="pencil" class="w-4 h-4"></i>
                        </button>`;

                    deleteBtn = `
                    <div class="absolute top-4 right-4 z-20 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        ${editBtn}
                        <button onclick="event.stopPropagation(); deleteUserReport('${report.id}')" class="p-2 text-gray-500 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-colors" title="Excluir Relatório">
                            <i data-lucide="trash-2" class="w-4 h-4"></i>
                        </button>
                    </div>
                    `;
                }

                let icon = 'file-text';
                let iconColor = 'text-gray-400 bg-gray-800 border-gray-700';
                let btnText = "Acessar Link";
                let btnIcon = "external-link";

                if (report.report_type === 'powerbi') {
                    icon = 'bar-chart-2';
                    iconColor = 'text-yellow-400 bg-yellow-900/20 border-yellow-500/30';
                    btnText = "Visualizar Dashboard";
                    btnIcon = "eye";
                } else if (report.report_type === 'link') {
                    icon = 'link';
                    iconColor = 'text-blue-400 bg-blue-900/20 border-blue-500/30';
                } else if (report.report_type === 'scouting') {
                    const content = report.content || {};
                    const photo = content.player_img || content.photo || content.team_img || 'https://cdn-icons-png.flaticon.com/512/21/21104.png';

                    grid.innerHTML += `
                    <div class="bg-campo-dark-light rounded-xl shadow-lg relative overflow-hidden border border-white/5 hover:border-campo-gold/50 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 flex flex-col group h-full">
                        ${deleteBtn}
                        <div class="h-48 overflow-hidden relative border-b border-white/5 bg-black/50">
                            <img src="${photo}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 opacity-90 group-hover:opacity-100">
                             <div class="absolute top-2 left-2 bg-black/60 backdrop-blur-sm px-2 py-1 rounded border border-white/10">
                                <span class="text-[10px] font-bold text-campo-gold uppercase tracking-wider">${content.position || 'Atleta'}</span>
                            </div>
                        </div>
                        <div class="p-5 flex-grow">
                            <h4 class="font-bold text-white group-hover:text-campo-gold transition-colors text-lg mb-1 truncate">${report.title}</h4>
                            <div class="flex items-center gap-4 text-xs text-gray-400 mb-3">
                                
                            </div>
                        </div>
                        <div class="bg-black/20 px-6 py-3 border-t border-white/5 mt-auto">
                            <button onclick="openScoutingViewer('${encodeURIComponent(JSON.stringify(report))}')" 
                                class="w-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-campo-gold hover:text-campo-gold text-gray-200 font-semibold py-2 px-4 rounded-lg transition-all flex items-center justify-center gap-2 shadow-sm text-sm">
                                <i data-lucide="eye" class="w-4 h-4"></i>
                                Ver Avaliação
                            </button>
                        </div>
                    </div>
                    `;
                    return;
                }

                // Delete button logic handled at top of loop


                // VISUAL UPGRADE: Check for cover image
                const coverImage = report.cover_image || './assets/img/default_report_cover.png';
                // Always have a cover now (either custom or default)
                const hasCover = true;

                // Dynamic Background Style
                const bgStyle = `background-image: url('${coverImage}'); background-size: cover; background-position: center;`;

                // Overlay for readability: Use Gradient instead of flat color
                // 'from-black via-black/60 to-transparent' allows top part of image to be seen more clearly
                const overlayClass = hasCover ? 'bg-gradient-to-t from-[#080808] via-black/60 to-black/30' : '';

                grid.innerHTML += `
                    <div class="bg-campo-dark-light rounded-xl shadow-lg relative overflow-hidden border border-white/5 hover:border-campo-gold/50 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 flex flex-col group h-64" style="${bgStyle}">
                        ${deleteBtn}
                        
                        <!-- Content Wrapper with Overlay -->
                        <div class="flex-grow p-6 flex flex-col ${overlayClass} h-full relative z-10">
                            
                            <div class="flex items-start justify-between mb-4">
                                <div class="${report.report_type === 'powerbi' ? 'w-12 h-12' : 'w-10 h-10'} rounded-lg border ${hasCover ? 'border-white/20 bg-black/40 text-white' : iconColor.split(' ').slice(1).join(' ')} flex items-center justify-center shadow-lg backdrop-blur-sm">
                                    <i data-lucide="${icon}" class="${hasCover ? 'text-white' : iconColor.split(' ')[0]} w-5 h-5"></i>
                                </div>
                                <span class="text-[10px] uppercase font-bold tracking-wider text-white/80 bg-black/40 px-2 py-1 rounded border border-white/10 backdrop-blur-md">
                                    ${report.report_type === 'powerbi' ? 'Power BI' : 'Externo'}
                                </span>
                            </div>

                            <h4 class="font-bold text-white group-hover:text-campo-gold transition-colors text-lg mb-2 leading-tight drop-shadow-md">${report.title}</h4>
                            <p class="text-gray-300 text-xs leading-relaxed mb-4 line-clamp-2 drop-shadow-sm">${report.description || 'Sem descrição.'}</p>
                            
                            <div class="mt-auto">
                                <button onclick="${report.report_type === 'powerbi' ? `openReportViewer('${report.url}', '${report.title}')` : `window.open('${report.url}', '_blank')`}" 
                                    class="w-full bg-white/10 border border-white/20 hover:bg-campo-gold hover:border-campo-gold hover:text-black text-white font-bold py-2 px-4 rounded-lg transition-all flex items-center justify-center gap-2 shadow-sm text-xs backdrop-blur-md">
                                    <i data-lucide="${btnIcon}" class="w-4 h-4"></i>
                                    ${btnText}
                                </button>
                            </div>
                        </div>
                    </div>
                 `;
            });
        }
    }



    // 3. SPECIAL CONTENT: CLUSTERIZAÇÃO E IA (Immersive Visual)
    if (category === 'ai_cluster') {
        hasReports = true;

        // Define keyframes for float animation if not present
        const floatStyle = `
        <style>
            @keyframes float-slow { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-10px); } }
            .animate-float-slow { animation: float-slow 6s ease-in-out infinite; }
            .glass-card { background: rgba(20, 20, 20, 0.6); backdrop-filter: blur(8px); border: 1px solid rgba(255, 255, 255, 0.1); }
            .bg-tech-grid {
                background-image: 
                    linear-gradient(rgba(212, 175, 55, 0.05) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(212, 175, 55, 0.05) 1px, transparent 1px);
                background-size: 40px 40px;
            }
        </style>`;

        grid.innerHTML += `
            ${floatStyle}

            <div id="ai-cluster-container" class="col-span-1 md:col-span-2 lg:col-span-3 bg-black rounded-2xl border border-[#D4AF37]/30 relative overflow-hidden group min-h-[500px] flex items-center">
                 
                 <!-- Dynamic Backgrounds -->
                 <div class="absolute top-0 right-0 w-[600px] h-[600px] bg-[#D4AF37]/5 rounded-full blur-[100px] pointer-events-none"></div>
                 <div class="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-900/10 rounded-full blur-[100px] pointer-events-none"></div>
                 <div class="absolute inset-0 bg-tech-grid opacity-50 pointer-events-none"></div>

                 <div class="grid lg:grid-cols-2 w-full h-full relative z-10 p-8 md:p-12 items-center gap-12">
                     
                     <!-- Left: Text Content -->
                     <div class="text-left space-y-6">
                        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37] text-[10px] font-bold uppercase tracking-widest">
                            <i data-lucide="sparkles" class="w-3 h-3"></i>
                            Ciência de Dados
                        </div>
                        
                        <h1 class="text-5xl md:text-6xl font-black leading-[1] text-white tracking-tight">
                            FUTEBOL <br>
                            <span class="text-transparent bg-clip-text bg-gradient-to-r from-[#F8E79B] via-[#D4AF37] to-[#8C701B]">DECODIFICADO</span>
                        </h1>
                        
                        <p class="text-gray-400 text-base md:text-lg leading-relaxed border-l-2 border-[#D4AF37] pl-4 max-w-lg">
                            A convergência entre a Ciência de Dados e a intuição esportiva. 
                            Nossa IA transforma o caos do jogo em clusters organizados, revelando padrões invisíveis a olho nu.
                        </p>

                        <div class="pt-4">
                            <a id="btn-methodology-cta" href="apresentacao_cluster_similaridade.html" target="_blank" class="inline-flex items-center gap-3 bg-[#D4AF37] text-black font-bold py-3 px-8 rounded hover:bg-white transition-all shadow-[0_0_20px_rgba(212,175,55,0.2)] group-btn relative z-20">
                                <i data-lucide="presentation" class="w-5 h-5"></i>
                                Conhecer a Metodologia
                                <i data-lucide="arrow-right" class="w-4 h-4 group-btn-hover:translate-x-1 transition-transform"></i>
                            </a>
                        </div>
                     </div>

                     <!-- Right: Brain Visual (Immersive) -->
                     <div class="relative h-full min-h-[400px] flex items-center justify-center pointer-events-none md:pointer-events-auto">
                        <!-- Brain Image with Float -->
                        <div class="relative w-full max-w-md animate-float-slow z-20">
                            <img src="assets/img/ai_brain_concept.png" class="w-full h-auto object-contain mix-blend-screen drop-shadow-2xl" alt="AI Brain">
                        </div>

                        <!-- Floating Cards (Absolute to this container) -->
                        
                        <!-- PCA -->
                        <div class="absolute top-0 left-0 md:-left-4 z-30 group cursor-help animate-float-slow" style="animation-delay: 1s;">
                            <div class="glass-card p-3 rounded-lg border-l-2 border-blue-400 max-w-[200px] transition-all duration-300 hover:bg-black/80 hover:scale-105">
                                <div class="flex items-center gap-2 mb-1">
                                    <div class="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></div>
                                    <span class="text-[10px] font-bold text-blue-400 tracking-widest">PCA</span>
                                </div>
                                <div class="text-[10px] text-gray-300 leading-tight font-bold">Análise de Componentes Principais</div>
                                
                                <div class="h-0 opacity-0 group-hover:h-auto group-hover:opacity-100 overflow-hidden transition-all duration-500 ease-in-out">
                                    <p class="text-[10px] text-gray-400 leading-relaxed mt-2 border-t border-white/10 pt-2">
                                        Resumo de estatísticas em poucos eixos, criando "Força PCA" para visão compacta.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <!-- UMAP -->
                        <div class="absolute top-10 right-0 md:-right-8 z-30 group cursor-help animate-float-slow" style="animation-delay: 2s;">
                            <div class="glass-card p-3 rounded-lg border-l-2 border-purple-400 max-w-[200px] transition-all duration-300 hover:bg-black/80 hover:scale-105">
                                <div class="flex items-center gap-2 mb-1">
                                    <div class="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse"></div>
                                    <span class="text-[10px] font-bold text-purple-400 tracking-widest">UMAP</span>
                                </div>
                                <div class="text-[10px] text-gray-300 leading-tight font-bold">Mapeamento Dimensional</div>
                                
                                <div class="h-0 opacity-0 group-hover:h-auto group-hover:opacity-100 overflow-hidden transition-all duration-500 ease-in-out">
                                    <p class="text-[10px] text-gray-400 leading-relaxed mt-2 border-t border-white/10 pt-2">
                                        Posicionamento visual 2D onde proximidade física indica similaridade real.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <!-- VETOR (Bottom Left) -->
                        <div class="absolute bottom-10 left-0 md:-left-8 z-30 group cursor-help animate-float-slow" style="animation-delay: 1.5s;">
                            <div class="glass-card p-3 rounded-lg border-l-2 border-[#D4AF37] max-w-[200px] transition-all duration-300 hover:bg-black/80 hover:scale-105">
                                <div class="flex items-center gap-2 mb-1">
                                    <div class="w-1.5 h-1.5 rounded-full bg-[#D4AF37] animate-pulse"></div>
                                    <span class="text-[10px] font-bold text-[#D4AF37] tracking-widest">VETOR</span>
                                </div>
                                <div class="text-[10px] text-gray-300 leading-tight font-bold">Cálculo de Similaridade</div>
                                
                                <div class="h-0 opacity-0 group-hover:h-auto group-hover:opacity-100 overflow-hidden transition-all duration-500 ease-in-out">
                                    <p class="text-[10px] text-gray-400 leading-relaxed mt-2 border-t border-white/10 pt-2">
                                        Comparação matemática para encontrar substitutos pela distância vetorial.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <!-- HDBSCAN (Bottom Right) -->
                        <div class="absolute bottom-0 right-0 md:-right-4 z-30 group cursor-help animate-float-slow" style="animation-delay: 2.5s;">
                            <div class="glass-card p-3 rounded-lg border-l-2 border-green-400 max-w-[200px] transition-all duration-300 hover:bg-black/80 hover:scale-105">
                                <div class="flex items-center gap-2 mb-1">
                                    <div class="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></div>
                                    <span class="text-[10px] font-bold text-green-400 tracking-widest">HDBSCAN</span>
                                </div>
                                <div class="text-[10px] text-gray-300 leading-tight font-bold">Clusterização Inteligente</div>
                                
                                <div class="h-0 opacity-0 group-hover:h-auto group-hover:opacity-100 overflow-hidden transition-all duration-500 ease-in-out">
                                    <p class="text-[10px] text-gray-400 leading-relaxed mt-2 border-t border-white/10 pt-2">
                                        Algoritmo que encontra arquétipos naturais e identifica outliers.
                                    </p>
                                </div>
                            </div>
                        </div>

                     </div>
                 </div>
            </div>
        `;

        // --- ANIMATION TRIGGER ---
        setTimeout(() => {
            if (window.ClusterIA) {
                window.ClusterIA.startAnimation('ai-cluster-container', 'btn-methodology-cta');
            }
        }, 300); // Small delay to ensure DOM is ready
    }

    // 4. LEGACY / MOCK REPORTS (Other Categories)
    if (category !== 'my_reports' && category !== 'ai_cluster') {
        const dbReports = (window.db && window.db.reports) ? window.db.reports : [];
        const allowed = dbReports.filter(r =>
            (currentUser.allowedReports || []).includes(r.id) &&
            r.category === category
        );
        if (allowed.length > 0) hasReports = true;

        allowed.forEach(report => {
            let icon = 'bar-chart-big';
            let iconColor = 'text-campo-green bg-green-900/40 border border-campo-green/30';
            if (category === 'build_report') { icon = 'pen-tool'; iconColor = 'text-campo-gold bg-yellow-900/40 border border-campo-gold/30'; }
            if (category === 'ai_cluster') { icon = 'brain-circuit'; iconColor = 'text-blue-400 bg-blue-900/40 border border-blue-400/30'; }

            grid.innerHTML += `
                <div class="bg-campo-dark-light rounded-xl shadow-lg overflow-hidden border border-white/5 hover:border-campo-gold/50 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 flex flex-col group">
                    <div class="p-6 flex-grow">
                        <div class="${iconColor.split(' ').slice(1).join(' ')} w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-lg backdrop-blur-sm">
                            <i data-lucide="${icon}" class="${iconColor.split(' ')[0]} w-7 h-7"></i>
                        </div>
                        <h4 class="font-bold text-white group-hover:text-campo-gold transition-colors text-lg mb-2">${report.title}</h4>
                        <p class="text-gray-400 text-sm leading-relaxed mb-4 line-clamp-3">${report.description || 'Sem descrição disponivel.'}</p>
                    </div>
                    <div class="bg-black/20 px-6 py-4 border-t border-white/5">
                        <button onclick="openReport('${report.url}', '${report.title}')" class="w-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-campo-gold hover:text-campo-gold text-gray-200 font-semibold py-2 px-4 rounded-lg transition-all flex items-center justify-center gap-2 shadow-sm">
                            <i data-lucide="eye" class="w-4 h-4"></i>
                            Acessar Conteúdo
                        </button>
                    </div>
                </div>
                `;
        });
    }

    // 4. MIRROR: Opponent Teams & General Overview
    // Only if category is 'my_reports' AND user has permission
    const hasOpponentAccess = (currentUser.allowed_modules || []).includes('opponent_analysis') || currentUser.role === 'admin';

    if (false && category === 'my_reports' && hasOpponentAccess) {

        // 4.1 Panorama Geral (Hardcoded / Special Item)
        // Check if user has access (usually generally available if module is)
        if (currentUser.role === 'admin' || currentUser.role === 'gestor' || currentUser.role === 'user') { // Access logic can be refined
            grid.innerHTML += `
            <div class="bg-campo-dark-light rounded-xl shadow-lg border border-white/5 hover:border-campo-gold/50 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 flex flex-col group h-64 relative overflow-hidden">
                <div class="absolute inset-0 bg-gradient-to-br from-purple-900/40 to-black pointer-events-none"></div>
                <!-- No Delete or Edit Button for Mirrors -->
                
                <div class="p-6 flex-grow flex flex-col relative z-10">
                    <div class="flex items-center gap-4 mb-4">
                         <div class="w-12 h-12 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shadow-lg backdrop-blur-sm">
                            <i data-lucide="globe-2" class="w-6 h-6 text-purple-400"></i>
                         </div>
                         <div class="px-2 py-1 rounded bg-purple-500/10 border border-purple-500/20 text-purple-300 text-[10px] font-bold uppercase tracking-wider">
                            Análise Adversário
                         </div>
                    </div>
                    <h4 class="font-bold text-white group-hover:text-campo-gold transition-colors text-lg mb-2">Panorama Geral</h4>
                    <p class="text-gray-400 text-xs leading-relaxed mb-4 line-clamp-2">Visão consolidada de todas as equipes e competições.</p>
                
                    <div class="mt-auto">
                        <button onclick="openDashboardSection('opponent_analysis')" 
                            class="w-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-purple-400 hover:text-purple-300 text-gray-200 font-semibold py-2 px-4 rounded-lg transition-all flex items-center justify-center gap-2 shadow-sm text-xs">
                            <i data-lucide="layout-dashboard" class="w-4 h-4"></i>
                            Acessar Dashboard
                        </button>
                    </div>
                </div>
            </div>
            `;
        }

        // 4.2 Opponent Teams
        let oppTeams = JSON.parse(localStorage.getItem('CA_OPPONENT_TEAMS') || '[]');
        const seen = new Set();
        oppTeams = oppTeams.filter(team => {
            const duplicate = seen.has(team.id);
            seen.add(team.id);
            return !duplicate;
        });

        if (oppTeams.length > 0) hasReports = true;

        oppTeams.forEach(team => {
            const logoUrl = team.logo || 'https://cdn-icons-png.flaticon.com/512/18392/18392576.png';
            grid.innerHTML += `
            <div class="bg-campo-dark-light rounded-xl shadow-lg border border-white/5 hover:border-campo-gold/50 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 flex flex-col group h-64 relative overflow-hidden">
                <!-- No Delete or Edit for Mirrors (Consistency) -->
                
                <div class="absolute inset-0 opacity-10 pointer-events-none" style="background-image: url('${logoUrl}'); background-size: cover; background-position: center;"></div>
                <div class="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent pointer-events-none"></div>

                <div class="p-6 flex-grow flex flex-col relative z-10">
                     <div class="flex items-center gap-4 mb-4">
                         <div class="w-12 h-12 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center p-2 shadow-lg backdrop-blur-sm bg-black/40">
                            <img src="${logoUrl}" class="w-full h-full object-contain">
                         </div>
                         <div class="px-2 py-1 rounded bg-campo-gold/10 border border-campo-gold/20 text-campo-gold text-[10px] font-bold uppercase tracking-wider">
                            Adversário
                         </div>
                    </div>
                    <h4 class="font-bold text-white group-hover:text-campo-gold transition-colors text-lg mb-2 truncate">${team.name}</h4>
                    <p class="text-gray-400 text-xs leading-relaxed mb-4 line-clamp-2">Dashboard de análise e estatísticas da equipe.</p>
                    
                    <div class="mt-auto">
                        <button onclick="openOpponentMirror('${team.id}')" class="w-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-campo-gold hover:text-campo-gold text-gray-200 font-semibold py-2 px-4 rounded-lg transition-all flex items-center justify-center gap-2 shadow-sm text-xs">
                            <i data-lucide="layout-dashboard" class="w-4 h-4"></i>
                            Ver Dashboard
                        </button>
                    </div>
                </div>
            </div>
            `;
        });
    }

    // Show 'No Items' message if nothing found
    if (!hasReports) {
        noMsg.classList.remove('hidden');
    } else {
        noMsg.classList.add('hidden');
    }

    if (window.lucide) lucide.createIcons();
}

// Redirect Helper for Mirroring
window.openOpponentMirror = function (teamId) {
    openDashboardSection('opponent_analysis');
    setTimeout(() => {
        if (window.showTeamDashboard) window.showTeamDashboard(teamId);
    }, 100);
}

// ====================================================
// MY REPORTS LOGIC (ADD/DELETE)
// ====================================================
window.toggleReportType = function (type) {
    const hint = document.getElementById('url-hint');
    if (type === 'powerbi') {
        hint.innerText = "Cole o link de incorporação (Embed URL) do Power BI.";
    } else {
        hint.innerText = "Link direto para o arquivo ou página.";
    }
}

let currentReportVisibility = 'group'; // 'group' or 'specific'
let loadedReportUsers = [];
let loadedReportGroups = [];

window.toggleReportVisibility = function (mode) {
    currentReportVisibility = mode;
    const btnGroup = document.getElementById('btn-vis-group');
    const btnSpecific = document.getElementById('btn-vis-specific');
    const container = document.getElementById('report-target-container');

    if (mode === 'group') {
        btnGroup.classList.remove('text-gray-500', 'bg-transparent');
        btnGroup.classList.add('bg-blue-600', 'text-white');
        btnSpecific.classList.add('text-gray-500');
        btnSpecific.classList.remove('bg-blue-600', 'text-white');
        container.classList.add('hidden');
    } else {
        btnSpecific.classList.remove('text-gray-500', 'bg-transparent');
        btnSpecific.classList.add('bg-blue-600', 'text-white');
        btnGroup.classList.add('text-gray-500');
        btnGroup.classList.remove('bg-blue-600', 'text-white');
        container.classList.remove('hidden');
        loadReportTargetData(); // Load users if not loaded
    }
}

async function loadReportTargetData() {
    const list = document.getElementById('report-target-user-list');
    const groupSelect = document.getElementById('report-target-group-select');
    const adminGroupContainer = document.getElementById('report-target-admin-group');

    // Prevent reload if already loaded
    if (loadedReportUsers.length > 0) return;

    list.innerHTML = '<div class="text-center text-gray-500 text-xs py-2">Carregando...</div>';

    const currentUser = await checkSession();
    const isAdmin = currentUser.role === 'admin';

    // Show Group Select for Admin
    if (isAdmin && adminGroupContainer) {
        adminGroupContainer.classList.remove('hidden');
        const { data: groups } = await window.supabase.from('user_groups').select('*');
        loadedReportGroups = groups || [];

        groupSelect.innerHTML = '<option value="all">Todos os Grupos</option>';
        loadedReportGroups.forEach(g => {
            groupSelect.innerHTML += `<option value="${g.id}">${g.name}</option>`;
        });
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

    loadedReportUsers = users || [];
    renderReportTargetUsers(loadedReportUsers);
}

function renderReportTargetUsers(users) {
    const list = document.getElementById('report-target-user-list');
    list.innerHTML = '';

    if (users.length === 0) {
        list.innerHTML = '<div class="text-center text-gray-500 text-xs">Nenhum usuário encontrado.</div>';
        return;
    }

    users.forEach(u => {
        list.innerHTML += `
            <label class="flex items-center gap-2 p-1 hover:bg-white/5 rounded cursor-pointer">
                <input type="checkbox" value="${u.id}" class="report-user-check accent-blue-500 w-3 h-3">
                <span class="text-xs text-gray-300">${u.name} <span class="text-gray-600 text-[10px] ml-1">(${u.role})</span></span>
            </label>
        `;
    });
}

window.filterReportTargetUsers = function () {
    const groupId = document.getElementById('report-target-group-select').value;
    if (groupId === 'all') {
        renderReportTargetUsers(loadedReportUsers);
    } else {
        const filtered = loadedReportUsers.filter(u => u.group_id === groupId);
        renderReportTargetUsers(filtered);
    }
}

// ====================================================
// MODULE: USER REPORTS (PORTAL) - SPLIT LOGIC V2
// ====================================================

window.openAddUserReportModal = function () {
    const modal = document.getElementById('add-user-report-modal');
    // Button Toggling
    const btnPublish = document.getElementById('btn-publish-report');
    const btnUpdate = document.getElementById('btn-update-report');

    if (btnPublish) btnPublish.classList.remove('hidden');
    if (btnUpdate) btnUpdate.classList.add('hidden');

    modal.classList.remove('hidden');

    // RESET FOR NEW
    const form = document.getElementById('add-user-report-form');
    if (form) delete form.dataset.reportId;
    document.getElementById('user-report-id').value = "";

    document.getElementById('user-report-modal-title').innerHTML = '<i data-lucide="file-plus" class="text-blue-300 w-5 h-5"></i> Novo Relatório';

    // Clear Fields
    document.getElementById('user-report-title').value = "";
    document.getElementById('user-report-desc').value = "";
    document.getElementById('user-report-url').value = "";
    document.getElementById('user-report-cover').value = "";

    // Default to link & My Group
    const radioLink = document.querySelector('input[name="report_type"][value="link"]');
    if (radioLink) radioLink.checked = true;
    toggleReportType('link');

    // Reset selections
    if (typeof toggleReportVisibility === 'function') toggleReportVisibility('group');
    loadedReportUsers = [];
    const list = document.getElementById('report-target-user-list');
    if (list) list.innerHTML = '';

    if (window.lucide) lucide.createIcons();
}

window.editUserReport = function (encodedReport) {
    try {
        const report = JSON.parse(decodeURIComponent(encodedReport));
        console.log("Editing Report:", report);

        if (!report || !report.id) {
            alert("Erro: ID do relatório não encontrado.");
            return;
        }

        const modal = document.getElementById('add-user-report-modal');
        const form = document.getElementById('add-user-report-form');

        // Button Toggling for EDIT
        const btnPublish = document.getElementById('btn-publish-report');
        const btnUpdate = document.getElementById('btn-update-report');
        if (btnPublish) btnPublish.classList.add('hidden');
        if (btnUpdate) btnUpdate.classList.remove('hidden');

        modal.classList.remove('hidden');

        // SETUP FOR EDIT - Validation
        const idInput = document.getElementById('user-report-id');
        idInput.value = report.id;
        // Also set dataset on form for robustness
        if (form) form.dataset.reportId = report.id;

        console.log("Set Report ID for Edit (Dataset):", form.dataset.reportId);

        document.getElementById('user-report-modal-title').innerHTML = '<i data-lucide="pencil" class="text-blue-300 w-5 h-5"></i> Editar Relatório';

        document.getElementById('user-report-title').value = report.title;
        document.getElementById('user-report-desc').value = report.description || "";
        document.getElementById('user-report-url').value = report.url;
        document.getElementById('user-report-cover').value = report.image_url || "";

        // Type
        const type = report.report_type || 'link';
        const radio = document.querySelector(`input[name="report_type"][value="${type}"]`);
        if (radio) radio.checked = true;
        toggleReportType(type);

        // Visibility
        if (report.target_users && report.target_users.length > 0) {
            toggleReportVisibility('specific');
            loadReportTargetData().then(() => {
                const checkboxes = document.querySelectorAll('.report-user-check');
                checkboxes.forEach(cb => {
                    if (report.target_users.includes(cb.value)) cb.checked = true;
                });
            });
        } else {
            toggleReportVisibility('group');
        }

        if (window.lucide) lucide.createIcons();
    } catch (e) {
        console.error("Error editing report:", e);
        alert("Erro ao abrir editor: " + e.message);
    }
}

window.closeAddUserReportModal = function () {
    document.getElementById('add-user-report-modal').classList.add('hidden');
    // Optional: Clear ID on close to be safe
    document.getElementById('user-report-id').value = "";
}


// NOTE: We replaced handleSaveUserReport with two logic paths to prevent duplication bugs.

window.handlePublishNewReport = async function (e) {
    if (e) e.preventDefault();
    const btn = document.getElementById('btn-publish-report');
    const originalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Publicando...';

    try {
        await processSaveReport('INSERT', btn, originalText);
    } catch (err) {
        console.error(err);
        alert("Erro ao publicar: " + err.message);
        btn.disabled = false;
        btn.innerHTML = originalText;
    }
}

// Renamed from handleSaveUserReport (old) to avoid usage
window.handleSaveUserReport = window.handlePublishNewReport;

window.handleUpdateUserReport = async function () {
    const btn = document.getElementById('btn-update-report');
    const originalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Salvando...';

    try {
        await processSaveReport('UPDATE', btn, originalText);
    } catch (err) {
        console.error(err);
        alert("Erro ao atualizar: " + err.message);
        btn.disabled = false;
        btn.innerHTML = originalText;
    }
}

// Unified Processor
async function processSaveReport(mode, btn, originalText) {
    const title = document.getElementById('user-report-title').value;
    const desc = document.getElementById('user-report-desc').value;
    const url = document.getElementById('user-report-url').value;
    const cover = document.getElementById('user-report-cover').value;
    const type = document.querySelector('input[name="report_type"]:checked').value;

    const user = await checkSession();
    if (!user) throw new Error("Sessão inválida.");

    const payload = {
        title: title,
        description: desc,
        url: url,
        image_url: cover,
        report_type: type
    };

    // Visibility Logic
    if (typeof currentReportVisibility !== 'undefined' && currentReportVisibility === 'specific') {
        const checkboxes = document.querySelectorAll('.report-user-check:checked');
        payload.target_users = Array.from(checkboxes).map(cb => cb.value);
        payload.target_groups = null;
    } else {
        const groupSelect = document.getElementById('report-target-group-select');
        if (groupSelect && groupSelect.offsetParent !== null && groupSelect.value !== 'all') {
            payload.target_groups = [groupSelect.value];
        } else {
            if (user.group_id) payload.target_groups = [user.group_id];
        }
        payload.target_users = null;
    }

    if (mode === 'UPDATE') {
        // STRICT UPDATE
        const form = document.getElementById('add-user-report-form');
        let idFromDataset = form ? form.dataset.reportId : null;
        let idFromInput = document.getElementById('user-report-id').value;
        const id = (idFromDataset || idFromInput || "").trim();

        if (!id) throw new Error("CRÍTICO: Tentativa de atualização sem ID. Recarregue a página.");

        const res = await window.supabase
            .from('reports')
            .update(payload)
            .eq('id', id)
            .select();

        if (res.error) throw res.error;
        alert("Alterações salvas com sucesso!");
    } else {
        // STRICT INSERT
        payload.group_id = user.group_id;
        payload.created_by = user.id;

        const res = await window.supabase
            .from('reports')
            .insert([payload])
            .select();

        if (res.error) throw res.error;
        alert("Relatório publicado com sucesso!");
    }

    closeAddUserReportModal();
    renderReportsGrid('my_reports');

    // Reset Button
    btn.disabled = false;
    btn.innerHTML = originalText;
}

window.deleteUserReport = async function (id) {
    if (!confirm("Tem certeza que deseja excluir este relatório? Esta ação não pode ser desfeita.")) return;

    try {
        const { error } = await window.supabase
            .from('reports')
            .delete()
            .eq('id', id);

        if (error) throw error;

        renderReportsGrid('my_reports');

    } catch (err) {
        console.error("Erro ao excluir:", err);
        alert("Erro ao excluir: " + err.message);
    }
}

// Viewer for Power BI (Reuse existing modal logic but ensure it handles both)
window.openReportViewer = function (url, title) {
    const modal = document.getElementById('report-viewer-modal');
    if (!modal) return;

    document.getElementById('viewer-title').innerText = title;
    document.getElementById('viewer-iframe').src = url;
    modal.classList.remove('hidden');
}


// Viewer Modal Logic
const reportViewerModal = document.getElementById('report-viewer-modal');
const viewerTitle = document.getElementById('viewer-title');
const viewerIframe = document.getElementById('viewer-iframe');

function openReport(url, title) {
    if (viewerTitle) viewerTitle.textContent = title;
    if (viewerIframe) viewerIframe.src = url;
    if (reportViewerModal) reportViewerModal.classList.remove('hidden');
}

function closeReportViewer() {

    if (reportViewerModal) reportViewerModal.classList.add('hidden');
    if (viewerIframe) viewerIframe.src = '';
}
window.closeReportViewer = closeReportViewer;

// Ensure global access for HTML onclicks
window.openDashboardSection = openDashboardSection;
window.openReport = openReport;

// ====================================================
// MODULE: ADMIN PANEL
// ====================================================

window.checkAdminAccess = async function () {
    const user = await checkSession();
    // Check if role is 'admin' or 'gestor'
    if (user && (user.role === 'admin' || user.role === 'gestor')) {
        const adminBtn = document.getElementById('admin-menu-btn');
        if (adminBtn) {
            adminBtn.classList.remove('hidden');

            const btn = adminBtn.querySelector('button');

            // Customize for Gestor
            if (user.role === 'gestor') {
                if (btn) {
                    btn.innerHTML = '<i data-lucide="settings" class="w-4 h-4"></i> GERENCIAR';
                    // Style: Gold/Yellow for Management
                    btn.className = "flex items-center gap-2 bg-campo-gold/10 hover:bg-campo-gold/20 text-campo-gold px-3 py-1.5 rounded-lg border border-campo-gold/30 transition-all font-bold text-sm";
                }
            } else {
                // Reset for Admin
                if (btn) {
                    btn.innerHTML = '<i data-lucide="shield-alert" class="w-4 h-4"></i> Admin';
                    // Style: Red for Admin
                    btn.className = "flex items-center gap-2 bg-red-900/50 hover:bg-red-800 text-red-200 px-3 py-1.5 rounded-lg border border-red-500/30 transition-all font-bold text-sm";
                }
            }
            if (window.lucide) window.lucide.createIcons();
        }
    }
}

window.openAdminPanel = async function () {
    const user = await checkSession();
    // Hide normal dashboard
    if (dashboardPortalHome) dashboardPortalHome.classList.add('hidden');
    if (dashboardContentArea) dashboardContentArea.classList.add('hidden');

    // Show Admin Panel
    const adminView = document.getElementById('admin-panel-view');
    if (adminView) {
        adminView.classList.remove('hidden');

        // Hide Teams for Gestor
        const teamsWrapper = document.getElementById('admin-teams-wrapper');
        if (teamsWrapper) {
            if (user.role === 'admin') {
                teamsWrapper.classList.remove('hidden');
                loadAdminTeams();
            } else {
                teamsWrapper.classList.add('hidden');
            }
        }

        loadAdminUsers();
    }
}

window.loadAdminUsers = async function () {
    const tableBody = document.getElementById('admin-users-table');
    const loading = document.getElementById('admin-loading');

    if (!tableBody) return;

    tableBody.innerHTML = '';
    loading.classList.remove('hidden');

    const currentUser = await checkSession();
    const canDelete = currentUser && currentUser.role === 'admin';

    try {
        let query = window.supabase
            .from('profiles')
            .select(`
                *,
                user_groups (name)
            `)
            .order('created_at', { ascending: false });

        // GESTOR STRICT FILTER: Only own group, NO Admins
        if (currentUser.role === 'gestor') {
            if (!currentUser.group_id) {
                // Gestor without group sees nothing (security safe-default)
                tableBody.innerHTML = '<tr><td colspan="5" class="px-6 py-4 text-center text-yellow-500">Você não está vinculado a uma equipe para gerenciar.</td></tr>';
                loading.classList.add('hidden');
                return;
            }
            query = query.eq('group_id', currentUser.group_id);
            query = query.neq('role', 'admin'); // Hide Admins
        }

        const { data: users, error } = await query;

        if (error) throw error;

        loading.classList.add('hidden');

        if (users.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="5" class="px-6 py-4 text-center">Nenhum usuário encontrado.</td></tr>';
            return;
        }

        users.forEach(u => {
            const roleColor = u.role === 'admin' ? 'text-red-400' : (u.role === 'gestor' ? 'text-campo-gold' : 'text-gray-400');
            const date = new Date(u.created_at).toLocaleDateString();

            const row = `
                <tr class="hover:bg-white/5 transition-colors group">
                    <td class="px-6 py-4">
                        <div class="flex items-center gap-3">
                            <div class="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center overflow-hidden">
                                ${u.avatar_url
                    ? `<img src="${u.avatar_url}" class="w-full h-full object-cover">`
                    : `<i data-lucide="user" class="w-4 h-4 text-gray-500"></i>`
                }
                            </div>
                            <div>
                                <div class="font-bold text-white">${u.name || 'Sem Nome'}</div>
                                <div class="text-xs text-gray-500">${u.email || 'Email oculto (auth)'}</div>
                            </div>
                        </div>
                    </td>
                    <td class="px-6 py-4">
                        <div>${u.company || '-'}</div>
                        <div class="text-xs text-blue-400 font-bold">${u.user_groups?.name || ''}</div>
                    </td>
                    <td class="px-6 py-4 font-bold ${roleColor} uppercase text-xs">${u.role || 'usuario'}</td>
                    <td class="px-6 py-4 text-xs">${date}</td>
                    <td class="px-6 py-4 text-right flex justify-end gap-2">
                        <button onclick='openAdminEditModal(${JSON.stringify(u).replace(/'/g, "&#39;")})' class="text-gray-500 hover:text-blue-400 transition-colors bg-white/5 border border-white/10 p-2 rounded-lg" title="Editar Usuário">
                            <i data-lucide="edit-2" class="w-4 h-4"></i>
                        </button>
                        ${currentUser.role === 'admin' && u.role !== 'admin' ? `
                        <button onclick="startSimulation('${u.id}')" class="text-gray-500 hover:text-orange-400 transition-colors bg-white/5 border border-white/10 p-2 rounded-lg" title="Simular Visão do Usuário">
                           <i data-lucide="scan-eye" class="w-4 h-4"></i>
                        </button>
                        ` : ''}
                        ${canDelete ? `
                        <button onclick="deleteUser('${u.id}')" class="text-gray-500 hover:text-red-500 transition-colors bg-white/5 border border-white/10 p-2 rounded-lg" title="Excluir Usuário">
                            <i data-lucide="trash-2" class="w-4 h-4"></i>
                        </button>` : ''}
                    </td>
                </tr>
            `;
            tableBody.innerHTML += row;
        });
        lucide.createIcons();

    } catch (err) {
        console.error("Erro ao carregar usuários:", err);
        loading.classList.add('hidden');
        tableBody.innerHTML = `<tr><td colspan="5" class="px-6 py-4 text-center text-red-400">Erro ao carregar usuários: ${err.message}</td></tr>`;
    }
}

window.deleteUser = async function (userId) {
    if (!confirm("TEM CERTEZA? Isso excluirá permanentemente o usuário e seus dados de acesso. Essa ação não pode ser desfeita.")) return;

    try {
        const { error } = await window.supabase.rpc('delete_user_complete', { target_user_id: userId });

        if (error) throw error;

        alert("Usuário excluído com sucesso.");
        loadAdminUsers(); // Refresh

    } catch (err) {
        console.error("Erro ao excluir:", err);
        alert("Erro ao excluir usuário: " + err.message);
    }
}

// --- ADMIN USER EDITING ---

window.openAdminEditModal = async function (user) {
    const currentUser = await checkSession();
    const isGestor = currentUser && currentUser.role === 'gestor';

    const modal = document.getElementById('admin-edit-user-modal');
    if (!modal) return;

    // Populate Fields
    const idInput = document.getElementById('admin-edit-user-id');
    const nameInput = document.getElementById('admin-edit-name');
    const companyInput = document.getElementById('admin-edit-company');
    const roleInput = document.getElementById('admin-edit-role');
    const passInput = document.getElementById('admin-edit-password');
    const teamSelect = document.getElementById('admin-edit-team');

    idInput.value = user.id;
    nameInput.value = user.name || '';
    companyInput.value = user.company || '';
    roleInput.value = user.role || 'usuario';
    passInput.value = '';

    // Disable Critical Fields for Gestor
    nameInput.disabled = isGestor;
    companyInput.disabled = isGestor;
    roleInput.disabled = isGestor;
    passInput.disabled = isGestor;
    if (isGestor) {
        nameInput.classList.add('opacity-50', 'cursor-not-allowed');
        companyInput.classList.add('opacity-50', 'cursor-not-allowed');
        roleInput.classList.add('opacity-50', 'cursor-not-allowed');
        passInput.classList.add('opacity-50', 'cursor-not-allowed');
    } else {
        nameInput.classList.remove('opacity-50', 'cursor-not-allowed');
        companyInput.classList.remove('opacity-50', 'cursor-not-allowed');
        roleInput.classList.remove('opacity-50', 'cursor-not-allowed');
        passInput.classList.remove('opacity-50', 'cursor-not-allowed');
        nameInput.disabled = false;
        companyInput.disabled = false;
        roleInput.disabled = false;
        passInput.disabled = false;
    }

    // Populate Teams Dropdown (Admin only usually, or Read Only for Gestor?)
    // If Gestor, they can't change team.
    teamSelect.innerHTML = '<option value="">Sem Equipe</option>';

    // Fetch all groups
    const { data: groups } = await window.supabase.from('user_groups').select('*').order('name');
    if (groups) {
        groups.forEach(g => {
            const opt = document.createElement('option');
            opt.value = g.id;
            opt.textContent = g.name;
            if (user.group_id === g.id) opt.selected = true;
            teamSelect.appendChild(opt);
        });
    }

    // Disable Team Select for Gestor
    teamSelect.disabled = isGestor;
    if (isGestor) teamSelect.classList.add('opacity-50', 'cursor-not-allowed');
    else teamSelect.classList.remove('opacity-50', 'cursor-not-allowed');

    // Populate Module Permissions
    // If array is null (old users), assume all checked or none. Default column is ALL.
    const allowed = user.allowed_modules || ['my_reports', 'build_report', 'ai_cluster', 'opponent_analysis'];

    // Gestor Permission Check: Can only assign modules they have themselves
    const myModules = currentUser.allowed_modules || [];

    document.querySelectorAll('.admin-module-check').forEach(checkbox => {
        const val = checkbox.value;
        checkbox.checked = allowed.includes(val);

        const label = checkbox.parentElement;
        if (isGestor) {
            if (!myModules.includes(val)) {
                checkbox.disabled = true;
                checkbox.title = "Você não possui permissão para gerenciar este módulo.";
                label.classList.add('opacity-40', 'cursor-not-allowed');
                label.title = "Apenas administradores podem gerenciar este módulo.";
            } else {
                checkbox.disabled = false;
                checkbox.title = "";
                label.classList.remove('opacity-40', 'cursor-not-allowed');
                label.title = "";
            }
        } else {
            // Admin: Reset
            checkbox.disabled = false;
            label.classList.remove('opacity-40', 'cursor-not-allowed');
            label.title = "";
        }
    });

    modal.classList.remove('hidden');
}

window.closeAdminEditModal = function () {
    const modal = document.getElementById('admin-edit-user-modal');
    if (modal) modal.classList.add('hidden');
}

window.toggleAdminPasswordVisibility = function () {
    const input = document.getElementById('admin-edit-password');
    const icon = document.getElementById('admin-edit-eye-icon');
    if (input.type === 'password') {
        input.type = 'text';
        icon.setAttribute('data-lucide', 'eye-off');
    } else {
        input.type = 'password';
        icon.setAttribute('data-lucide', 'eye');
    }
    lucide.createIcons();
}

window.handleAdminSaveUser = async function (e) {
    e.preventDefault();
    const btn = document.getElementById('btn-admin-save-user');
    const originalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = 'Salvando...';

    const userId = document.getElementById('admin-edit-user-id').value;
    const name = document.getElementById('admin-edit-name').value;
    const company = document.getElementById('admin-edit-company').value;
    const role = document.getElementById('admin-edit-role').value;
    const teamId = document.getElementById('admin-edit-team').value || null;
    const newPassword = document.getElementById('admin-edit-password').value;

    // Collect Modules
    const allowedModules = [];
    document.querySelectorAll('.admin-module-check:checked').forEach(cb => {
        allowedModules.push(cb.value);
    });

    // SECURITY CHECK: Validation for Gestor
    const currentUser = await checkSession();
    if (currentUser.role === 'gestor') {
        const myModules = currentUser.allowed_modules || [];
        // Check if ANY selected module is NOT in myModules
        const unauthorized = allowedModules.filter(m => !myModules.includes(m));

        if (unauthorized.length > 0) {
            throw new Error("Ação Bloqueada: Você tentou atribuir módulos que você não possui permissão para gerenciar.");
        }
    }

    try {
        // 1. Update Profile (Name, Company, Role, Team, Allowed Modules)
        const { error: profileError } = await window.supabase
            .from('profiles')
            .update({ name, company, role, group_id: teamId, allowed_modules: allowedModules })
            .eq('id', userId);

        if (profileError) throw profileError;

        // 2. Update Password (if provided)
        if (newPassword && newPassword.trim() !== '') {
            if (newPassword.length < 6) throw new Error("A senha deve ter pelo menos 6 caracteres.");

            const { error: rpcError } = await window.supabase.rpc('admin_update_user_password', {
                target_user_id: userId,
                new_password: newPassword
            });

            if (rpcError) throw rpcError;
        }

        alert("Usuário atualizado com sucesso!");
        closeAdminEditModal();
        loadAdminUsers(); // Refresh table

    } catch (err) {
        console.error("Erro ao salvar usuário:", err);
        alert("Erro: " + err.message);
    } finally {
        btn.disabled = false;
        btn.innerHTML = originalText;
    }
}

// --- ADMIN TEAMS LOGIC ---

window.loadAdminTeams = async function () {
    const tbody = document.getElementById('admin-teams-table');
    if (!tbody) return;

    tbody.innerHTML = '<tr><td colspan="4" class="px-6 py-4 text-center">Carregando...</td></tr>';

    const { data: teams, error } = await window.supabase
        .from('user_groups')
        .select(`
            *,
            members:profiles(count)
        `)
        .order('name');

    tbody.innerHTML = '';

    if (error) {
        tbody.innerHTML = `<tr><td colspan="4" class="px-6 py-4 text-center text-red-400">Erro: ${error.message}</td></tr>`;
        return;
    }

    if (!teams || teams.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="px-6 py-4 text-center text-gray-500">Nenhuma equipe encontrada</td></tr>`;
        return;
    }

    teams.forEach(t => {
        const memberCount = t.members ? t.members[0].count : 0;
        const date = new Date(t.created_at).toLocaleDateString();

        tbody.innerHTML += `
            <tr class="hover:bg-white/5 transition-colors">
                <td class="px-6 py-4 font-bold text-white">${t.name}</td>
                <td class="px-6 py-4">${memberCount} membros</td>
                <td class="px-6 py-4 text-xs">${date}</td>
                <td class="px-6 py-4 text-right flex gap-2 justify-end">
                    <button type="button" data-action="edit-team" data-team-id="${t.id}" data-team-name="${t.name.replace(/"/g, '&quot;')}" class="text-gray-500 hover:text-blue-400 transition-colors bg-white/5 border border-white/10 p-2 rounded-lg" title="Editar Equipe">
                       <i data-lucide="edit-2" class="w-4 h-4 pointer-events-none"></i>
                    </button>
                    <button onclick="deleteTeam('${t.id}')" class="text-gray-500 hover:text-red-500 transition-colors bg-white/5 border border-white/10 p-2 rounded-lg" title="Excluir Equipe">
                       <i data-lucide="trash-2" class="w-4 h-4"></i>
                    </button>
                </td>
            </tr>
        `;
    });
    lucide.createIcons();
}

window.openCreateTeamModal = async function () {
    console.log("openCreateTeamModal called - Resetting UI");
    window.currentEditTeamId = null; // Clear edit state
    const modal = document.getElementById('admin-create-team-modal');
    if (!modal) return;

    modal.classList.remove('hidden');

    // Reset UI
    const title = document.getElementById('team-modal-title');
    if (title) title.innerHTML = '<i data-lucide="users-2" class="text-blue-400 w-5 h-5"></i> Nova Equipe';

    const btn = document.getElementById('btn-create-team');
    if (btn) btn.innerText = "Criar Equipe";

    const idInput = document.getElementById('admin-team-id');
    if (idInput) idInput.value = '';

    const nameBtn = document.getElementById('new-team-name');
    const editBtn = document.getElementById('btn-edit-team-name');

    if (nameBtn) {
        nameBtn.value = '';
        nameBtn.disabled = false;
        nameBtn.removeAttribute('disabled'); // Explicit removal
        nameBtn.classList.remove('cursor-not-allowed', 'opacity-75');
        // Force focus to ensure it wakes up
        setTimeout(() => nameBtn.focus(), 100);
    }

    if (editBtn) editBtn.classList.add('hidden'); // No pencil for new

    // Populate Users
    loadTeamModalUsers();
    if (window.lucide) window.lucide.createIcons();
}

window.openEditTeamModal = async function (id, name) {
    console.log("openEditTeamModal called", id, name);
    try {
        window.currentEditTeamId = id; // Set edit state
        const modal = document.getElementById('admin-create-team-modal');
        if (!modal) {
            alert("Erro interno: Modal não encontrado (DOM ID match fail).");
            return;
        }
        modal.classList.remove('hidden');

        // Set UI using Scoped Selectors
        const title = modal.querySelector('#team-modal-title');
        if (title) title.innerHTML = '<i data-lucide="edit-2" class="text-blue-400 w-5 h-5"></i> Editar Equipe';
        else console.warn("Debug Warning: Title element #team-modal-title not found inside modal.");

        const btn = document.getElementById('btn-create-team');
        if (btn) btn.innerText = "Salvar Alterações";

        const idInput = modal.querySelector('#admin-team-id');
        if (idInput) idInput.value = id;

        const nameBtn = modal.querySelector('#new-team-name');
        const editBtn = document.getElementById('btn-edit-team-name');

        if (nameBtn) {
            nameBtn.value = String(name || '');
            nameBtn.disabled = true;
            nameBtn.setAttribute('disabled', 'true');
            nameBtn.classList.add('cursor-not-allowed', 'opacity-75');
        } else {
            alert("Erro Crítico: Campo de nome não encontrado dentro do modal.");
        }

        if (editBtn) {
            editBtn.classList.remove('hidden');
        }

        // Populate Users (with checks)
        await loadTeamModalUsers();
        if (window.lucide) window.lucide.createIcons();

    } catch (err) {
        console.error("Error opening edit modal:", err);
        alert("Erro ao abrir modal de edição: " + err.message);
    }
}

window.toggleTeamNameEdit = function () {
    // Robust selector to avoid ID conflicts
    const input = document.querySelector('#admin-create-team-modal #new-team-name');
    if (!input) {
        console.error("toggleTeamNameEdit: Input not found!");
        return;
    }

    console.log("Toggling edit mode. Current disabled state:", input.disabled);

    if (input.disabled) {
        input.disabled = false;
        input.removeAttribute('disabled');
        input.classList.remove('cursor-not-allowed', 'opacity-75');
        input.focus();
    } else {
        input.disabled = true;
        input.setAttribute('disabled', 'true');
        input.classList.add('cursor-not-allowed', 'opacity-75');
    }
}

// Extracted internal function to reuse user loading logic
async function loadTeamModalUsers() {
    const list = document.getElementById('create-team-members-list');
    if (!list) return;

    try {
        // Fix: Fetch simple profiles first, or use correct join syntax. 
        // 'teams(name)' requires a working relationship. If it fails, we fall back.
        // Let's try fetching just profiles and handle team matching if needed, 
        // OR ensure RLS allows reading teams.
        // Using a simpler query to debug "Nenhum usuário encontrado"
        const { data: users, error } = await window.supabase
            .from('profiles')
            .select(`
                    id, 
                    name, 
                    user_groups (id, name)
                `)
            .order('name');

        if (error) {
            console.warn("Error fetching users with team:", error);
            throw error;
        }

        list.innerHTML = '';

        if (!users || users.length === 0) {
            list.innerHTML = '<p class="text-xs text-gray-500 text-center">Nenhum usuário encontrado (Lista Vazia).</p>';
            return;
        }

        document.getElementById('admin-team-id').value = window.currentEditTeamId || ''; // Set ID if editing

        users.forEach(u => {
            // Safe access to nested group name
            const groupName = (u.user_groups && u.user_groups.name) ? u.user_groups.name : null;
            const groupId = (u.user_groups && u.user_groups.id) ? u.user_groups.id : null;

            const currentTeam = groupName ? `(${groupName})` : '';
            const teamClass = groupName ? 'text-yellow-500/80' : 'text-gray-600';

            // Pre-check if user belongs to the group we are editing
            const isChecked = (window.currentEditTeamId && groupId === window.currentEditTeamId) ? 'checked' : '';

            list.innerHTML += `
                    <label class="flex items-center gap-3 p-2 hover:bg-white/5 rounded-lg cursor-pointer group transition-colors border border-transparent hover:border-white/5">
                        <input type="checkbox" value="${u.id}" ${isChecked} class="team-member-check accent-blue-500 w-4 h-4 rounded">
                        <div class="flex-grow">
                            <div class="text-sm text-white font-medium group-hover:text-blue-400 transition-colors">${u.name || 'Sem nome'}</div>
                            <div class="text-[10px] text-gray-500 flex justify-between">
                                <span>${u.email || 'Usuário'}</span>
                                <span class="${teamClass}">${currentTeam}</span>
                            </div>
                        </div>
                    </label>
                `;
        });

    } catch (err) {
        console.error("Error fetching users for team:", err);
        list.innerHTML = `<p class="text-xs text-red-400">Erro: ${err.message}</p>`;
    }
}
window.closeCreateTeamModal = function () {
    document.getElementById('admin-create-team-modal').classList.add('hidden');
}

window.handleCreateTeam = async function (e) {
    if (e) e.preventDefault();
    console.log("handleCreateTeam called");

    // UI Feedback
    const submitBtn = document.querySelector('#admin-create-team-modal button[type="submit"]');
    const originalText = submitBtn ? submitBtn.innerText : 'Criar Equipe';
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerText = "Salvando...";
    }

    try {
        let nameBtn = document.getElementById('new-team-name');

        // Fallback: Try searching inside the form if ID fails or returns wrong element
        if (!nameBtn || !nameBtn.value) {
            const form = document.querySelector('#admin-create-team-modal form');
            if (form) {
                const input = form.querySelector('input[type="text"]');
                if (input) nameBtn = input;
            }
        }

        if (!nameBtn) throw new Error("Campo de nome não encontrado (DOM Error).");

        const name = nameBtn.value ? nameBtn.value.trim() : '';
        if (!name) {
            alert("Por favor, insira o nome da equipe.");
            return;
        }

        // 1. Determine Mode (Create vs Update)
        const teamIdInput = document.getElementById('admin-team-id');
        const editingId = teamIdInput ? teamIdInput.value : null;

        let finalTeamId = editingId;

        if (editingId) {
            // UPDATE MODE
            console.log("Updating group:", editingId);
            const { error } = await window.supabase
                .from('user_groups')
                .update({ name })
                .eq('id', editingId);

            if (error) throw error;
        } else {
            // CREATE MODE
            console.log("Creating group:", name);
            const { data, error } = await window.supabase
                .from('user_groups')
                .insert({ name })
                .select()
                .single();

            if (error) throw error;
            if (!data) throw new Error("Erro: Equipe criada mas nenhum dado retornado.");
            finalTeamId = data.id;
        }

        console.log("Team ID processed:", finalTeamId);

        // 2. Assign/Unassign Selected Users
        const selectedUsers = [];
        document.querySelectorAll('.team-member-check:checked').forEach(cb => {
            selectedUsers.push(cb.value);
        });

        // A. Add/Update Members (Set to this team)
        if (selectedUsers.length > 0) {
            const { error: updateError } = await window.supabase
                .from('profiles')
                .update({ group_id: finalTeamId })
                .in('id', selectedUsers);

            if (updateError) {
                console.error("Error assigning users:", updateError);
                alert("Equipe salva, mas erro ao adicionar membros: " + updateError.message);
            }
        }

        // B. Remove Members (Unassign users who are currently in this group BUT NOT in selectedUsers)
        if (editingId) {
            let query = window.supabase
                .from('profiles')
                .update({ group_id: null })
                .eq('group_id', finalTeamId);

            // Only exclude selected users if there are any, otherwise unassign ALL (if all unchecked)
            if (selectedUsers.length > 0) {
                query = query.not('id', 'in', `(${selectedUsers.join(',')})`);
            }

            const { error: removeError } = await query;
            if (removeError) {
                console.error("Error removing users:", removeError);
            }
        }

        alert("Equipe salva com sucesso!");
        if (nameBtn) nameBtn.value = '';
        closeCreateTeamModal();
        loadAdminTeams();
        loadAdminUsers();

    } catch (err) {
        console.error("handleCreateTeam Error:", err);
        alert("Erro ao salvar equipe: " + (err.message || err.error_description || JSON.stringify(err)));
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerText = originalText;
        }
    }
}


window.deleteTeam = async function (teamId) {
    if (!confirm("Tem certeza que deseja excluir esta equipe? Os usuários serão desvinculados.")) return;

    try {
        // 1. Unlink Users First (Safety Manual Step or rely on DB Set Null)
        // Explicitly set null to avoid FK constraint errors if DB is strict NO ACTION
        const { error: unlinkError } = await window.supabase
            .from('profiles')
            .update({ group_id: null })
            .eq('group_id', teamId);

        if (unlinkError) throw new Error("Falha ao desvincular membros: " + unlinkError.message);

        // 2. Delete Team (Group)
        const { error } = await window.supabase.from('user_groups').delete().eq('id', teamId);

        if (error) throw error;

        alert("Equipe excluída com sucesso!");
        loadAdminTeams();
        loadAdminUsers();

    } catch (err) {
        console.error("Delete Team Error:", err);
        alert("Erro ao excluir equipe: " + err.message);
    }
}



// --- PERMISSION HELPER ---
window.applyModulePermissions = function (user) {
    // List of all module IDs mapped to their Permission Key
    const modules = {
        'my_reports': 'card-module-my_reports',
        'build_report': 'card-module-build_report',
        'ai_cluster': 'card-module-ai_cluster',
        'opponent_analysis': 'card-module-opponent_analysis',
    };

    // If user has no allowed_modules array (legacy), assume access to all (or none, depending on policy).
    // Given the column default, new fetches should have it. Handle nulls safely.
    // If user is ADMIN, show EVERYTHING always.
    if (user.role === 'admin') {
        Object.values(modules).forEach(id => {
            const el = document.getElementById(id);
            if (el) el.classList.remove('hidden');
        });
        return;
    }

    const allowed = user.allowed_modules || ['my_reports'];

    Object.keys(modules).forEach(key => {
        const elementId = modules[key];
        const el = document.getElementById(elementId);
        if (el) {
            if (allowed.includes(key)) {
                el.classList.remove('hidden');
            } else {
                el.classList.add('hidden');
            }
        }
    });
}

// ====================================================
// MODULE: PROFILE MANAGEMENT
// ====================================================

let currentSelectedFile = null; // Store selected file

// 1. Helper to update preview handling both URL and File
window.updateAvatarPreview = function (source) {
    const img = document.getElementById('profile-avatar-preview');
    const icon = document.getElementById('profile-avatar-icon');

    if (source) {
        img.src = source;
        img.classList.remove('hidden');
        icon.classList.add('hidden');
    } else {
        img.classList.add('hidden');
        icon.classList.remove('hidden');
    }
}

// 2. Handle File Selection
window.handleFileSelect = function (input) {
    if (input.files && input.files[0]) {
        currentSelectedFile = input.files[0];
        const reader = new FileReader();
        reader.onload = function (e) {
            updateAvatarPreview(e.target.result);
        }
        reader.readAsDataURL(input.files[0]);
    }
}

window.openProfileModal = async function () {
    const modal = document.getElementById('profile-modal');
    if (!modal) return;

    const currentUser = await checkSession();
    if (!currentUser) return;

    // Reset State
    currentSelectedFile = null;
    const fileInput = document.getElementById('profile-file-input');
    if (fileInput) fileInput.value = '';

    // Populate Fields
    document.getElementById('profile-name').value = currentUser.name || '';
    document.getElementById('profile-company').value = currentUser.company || '';
    document.getElementById('profile-email').value = currentUser.email || '';

    // Avatar population
    const avatarUrl = currentUser.avatar_url || '';
    const urlInput = document.getElementById('profile-avatar-url');
    if (urlInput) urlInput.value = avatarUrl;

    updateAvatarPreview(avatarUrl);

    document.getElementById('profile-password').value = ''; // Reset password

    modal.classList.remove('hidden');
}

window.closeProfileModal = function () {
    const modal = document.getElementById('profile-modal');
    if (modal) modal.classList.add('hidden');
}

window.handleSaveProfile = async function (e) {
    e.preventDefault();

    const btn = document.getElementById('btn-save-profile');
    const OriginalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<div class="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></div> Salvando...`;

    const newName = document.getElementById('profile-name').value;
    const newCompany = document.getElementById('profile-company').value;
    const urlInput = document.getElementById('profile-avatar-url');
    let newAvatar = urlInput ? urlInput.value : '';
    const newPassword = document.getElementById('profile-password').value;

    try {
        const currentUser = await checkSession();
        if (!currentUser) throw new Error("Sessão inválida.");

        // 1. Handle File Upload (if Selected)
        if (currentSelectedFile) {
            console.log("Uploading file...", currentSelectedFile.name);
            const fileExt = currentSelectedFile.name.split('.').pop();
            const fileName = `${currentUser.id}/${Date.now()}.${fileExt}`;

            const { data, error: uploadError } = await window.supabase.storage
                .from('avatars')
                .upload(fileName, currentSelectedFile, {
                    cacheControl: '3600',
                    upsert: false
                });

            if (uploadError) {
                console.error("Supabase Upload Error:", uploadError);
                throw uploadError;
            }

            // Get Public URL
            const { data: { publicUrl } } = window.supabase.storage
                .from('avatars')
                .getPublicUrl(fileName);

            newAvatar = publicUrl;
        }

        // 2. Update Profile Logic (Name, Company, Avatar)
        const updates = {};
        if (newName !== currentUser.name) updates.name = newName;
        if (newCompany !== currentUser.company) updates.company = newCompany;
        // Update avatar if changed (either via URL input or File Upload)
        if (newAvatar !== currentUser.avatar_url) updates.avatar_url = newAvatar;

        if (Object.keys(updates).length > 0) {
            const { error } = await window.supabase
                .from('profiles')
                .update(updates)
                .eq('id', currentUser.id);

            if (error) throw error;
        }

        // 3. Update Auth (Password)
        if (newPassword && newPassword.length >= 6) {
            const { error: authError } = await window.supabase.auth.updateUser({
                password: newPassword
            });

            if (authError) throw authError;
            alert("Senha atualizada com sucesso!");
        }

        closeProfileModal();
        alert("Perfil atualizado com sucesso!");

        // Refresh session to get latest data & Update Header
        await checkSession();
        updateHeaderAvatar(); // Explicitly call header update

    } catch (err) {
        console.error("Erro ao atualizar perfil:", err);
        alert("Erro ao salvar: " + (err.message || err.error_description || "Erro desconhecido"));
    } finally {
        btn.disabled = false;
        btn.innerHTML = OriginalText;
    }
}

// Update Header Helper
async function updateHeaderAvatar() {
    const currentUser = await checkSession();
    if (!currentUser) return;

    const headerImg = document.getElementById('header-user-avatar');
    const headerIcon = document.getElementById('header-user-icon');

    if (headerImg && headerIcon) {
        if (currentUser.avatar_url) {
            headerImg.src = currentUser.avatar_url;
            headerImg.classList.remove('hidden');
            headerIcon.classList.add('hidden');
        } else {
            headerImg.classList.add('hidden');
            headerIcon.classList.remove('hidden');
        }
    }
}


// RESTORED DELETE TEAM FUNCTION
window.deleteTeam = async function (teamId) {
    if (!confirm("Tem certeza que deseja excluir esta equipe? Os usuários serão desvinculados.")) return;

    try {
        // 1. Unlink Users First
        const { error: unlinkError } = await window.supabase
            .from('profiles')
            .update({ group_id: null })
            .eq('group_id', teamId);

        // 2. Delete Team (FROM USER_GROUPS, NOT TEAMS)
        const { error } = await window.supabase.from('user_groups').delete().eq('id', teamId);

        if (error) throw error;

        alert("Equipe excluída com sucesso!");
        loadAdminTeams();
        loadAdminUsers();

    } catch (err) {
        console.error("Delete Team Error:", err);
        alert("Erro ao excluir equipe: " + err.message);
    }
}

// Initial Call
document.addEventListener('DOMContentLoaded', () => {
    // Other init code runs first...
    setTimeout(updateHeaderAvatar, 500); // Small delay to ensure session loaded
});

// GLOBAL EVENT LISTENER FOR EDIT TEAM (Fix for dynamic content)
document.addEventListener('click', function (e) {
    const btn = e.target.closest('button');
    if (!btn) return;

    if (btn.dataset.action === 'edit-team') {
        e.preventDefault();
        e.stopPropagation();

        const id = btn.dataset.teamId;
        const name = btn.dataset.teamName;
        console.log("Global Edit Team Click:", id, name);

        if (id && name) {
            // Ensure function exists
            if (typeof window.openEditTeamModal === 'function') {
                window.openEditTeamModal(id, name);
            } else {
                console.error("openEditTeamModal is not a function");
                alert("Erro interno: Função de edição não carregada.");
            }
        }
    }
});

// --- SIMULATION UI ---
function showSimulationBanner(user) {
    const banner = document.createElement('div');
    // z-index 100 to be above header
    banner.className = "bg-orange-600/95 text-white text-center py-2 px-4 shadow-lg flex items-center justify-center gap-4 fixed top-0 left-0 w-full z-[100] backdrop-blur-sm border-b border-orange-400/30";
    banner.innerHTML = `
        <div class="flex items-center gap-2 font-bold animate-pulse">
            <i data-lucide="scan-eye" class="w-5 h-5"></i>
            <span>MODO SIMULAÇÃO ATIVO: Visualizando como "${user.name}"</span>
        </div>
        <button onclick="stopSimulation()" class="bg-white/20 hover:bg-white/30 text-white text-xs font-bold py-1 px-3 rounded border border-white/20 transition-all shadow-sm">
            Sair da Simulação
        </button>
    `;

    // Adjust body margin so banner doesn't cover header
    document.body.style.marginTop = "40px";
    document.body.prepend(banner);

    if (window.lucide) lucide.createIcons();
}

// FIX: Override handleSaveUserReport with Visibility & Bug Fix
window.handleSaveUserReport = async function (e) {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = "Publicando...";

    const title = document.getElementById('user-report-title').value;
    const desc = document.getElementById('user-report-desc').value;
    const url = document.getElementById('user-report-url').value;
    const typeRadio = document.querySelector('input[name="report_type"]:checked');
    const type = typeRadio ? typeRadio.value : 'link';

    try {
        const user = await checkSession();
        if (!user) throw new Error("Sessão inválida.");

        let targetGroups = [];
        let targetUsers = [];
        let ownerGroupId = user.group_id;

        // VISIBILITY LOGIC
        if (typeof currentReportVisibility !== 'undefined' && currentReportVisibility === 'group') {
            if (user.group_id) targetGroups.push(user.group_id);
        } else {
            // Specific Selection
            const selectedUserIds = Array.from(document.querySelectorAll('.report-user-check:checked')).map(cb => cb.value);
            targetUsers = selectedUserIds;
        }

        const payload = {
            title: title,
            description: desc,
            url: url,
            report_type: type,
            created_by: user.id,
            group_id: ownerGroupId,
            category: 'my_reports', // FIX: Added missing category
            target_groups: targetGroups,
            target_users: targetUsers
        };

        const { error } = await window.supabase
            .from('reports')
            .insert([payload]);

        if (error) throw error;

        alert("Relatório publicado com sucesso!");
        closeAddUserReportModal();
        renderReportsGrid('my_reports');

    } catch (err) {
        console.error("Erro ao publicar:", err);
        alert("Erro: " + err.message);
    } finally {
        btn.disabled = false;
        btn.innerHTML = originalText;
    }
}

// ====================================================
// SCOUTING REPORT LOGIC ("MONTE SEU RELATORIO")
// ====================================================
let scoutingPhotoFile = null;

window.previewScoutingPhoto = function (event) {
    const file = event.target.files[0];
    if (file) {
        scoutingPhotoFile = file;
        const reader = new FileReader();
        reader.onload = function (e) {
            const img = document.getElementById('scouting-photo-preview');
            img.src = e.target.result;
            img.classList.remove('hidden');
            document.getElementById('scouting-photo-placeholder').classList.add('hidden');
        }
        reader.readAsDataURL(file);
    }
}

window.openAddScoutingModal = async function () {
    const user = await checkSession();
    if (!user) return;

    // Count user's scouting reports
    const { count, error } = await window.supabase
        .from('reports')
        .select('*', { count: 'exact', head: true })
        .eq('created_by', user.id)
        .eq('report_type', 'scouting');

    let limit = 5;
    if (user.role === 'gestor') limit = 20;
    if (user.role === 'admin') limit = 'Ilimitado';

    const display = document.getElementById('scouting-limit-display');
    if (display) {
        if (limit === 'Ilimitado') {
            display.innerText = `${count} / ∞`;
            display.className = "text-green-400 font-bold";
        } else {
            display.innerText = `${count} / ${limit}`;
            display.className = count >= limit ? "text-red-400 font-bold" : "text-blue-300";
        }
    }

    document.getElementById('add-scouting-report-modal').classList.remove('hidden');
    document.getElementById('form-add-scouting').reset();
    scoutingPhotoFile = null;
    document.getElementById('scouting-photo-preview').classList.add('hidden');
    document.getElementById('scouting-photo-placeholder').classList.remove('hidden');

    if (typeof toggleScoutingVisibility === 'function') toggleScoutingVisibility('group');
}

window.closeAddScoutingModal = function () {
    document.getElementById('add-scouting-report-modal').classList.add('hidden');
}



window.openScoutingViewer = function (reportJson) {
    const report = typeof reportJson === 'string' ? JSON.parse(decodeURIComponent(reportJson)) : reportJson;
    // Redirect to the full Scouting section in "View Mode"
    // Since we are in portal.html, we just reload with params or navigate
    window.location.href = `portal.html?report_id=${report.id}&view_mode=true`;
}

// window.closeScoutingViewer is no longer needed but we can keep an empty one or remove usage if any
window.closeScoutingViewer = function () {
    // No-op
}

// =========================================================

