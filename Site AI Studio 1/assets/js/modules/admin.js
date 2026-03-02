// ====================================================
// MODULE: ADMIN (Supabase Integration)
// ====================================================

document.addEventListener('DOMContentLoaded', async () => {
    // 1. Check Admin Session
    const currentUser = await window.checkSession();
    if (!currentUser || !currentUser.isAdmin) {
        window.location.href = 'portal.html';
        return;
    }

    // 2. Render initial list
    renderAdminPanel();

    // Init icons
    if (window.lucide) lucide.createIcons();
});

function renderAdminPanel() {
    renderAdminUserList();
    renderAdminReportList();
}

function switchAdminTab(tabName) {
    const tabUsers = document.getElementById('admin-tab-users');
    const tabReports = document.getElementById('admin-tab-reports');
    const btnUsers = document.getElementById('tab-users-btn');
    const btnReports = document.getElementById('tab-reports-btn');

    if (tabName === 'users') {
        tabUsers.classList.remove('hidden');
        tabReports.classList.add('hidden');
        btnUsers.classList.add('admin-tab-active');
        btnReports.classList.remove('admin-tab-active');
    } else {
        tabUsers.classList.add('hidden');
        tabReports.classList.remove('hidden');
        btnUsers.classList.remove('admin-tab-active');
        btnReports.classList.add('admin-tab-active');
    }
}

// --- ADMIN: Usuários ---

async function renderAdminUserList() {
    const tbody = document.getElementById('admin-users-list');
    tbody.innerHTML = '<tr class="animate-pulse"><td colspan="5" class="p-4 text-center text-gray-500">Carregando perfis...</td></tr>';

    try {
        const { data: profiles, error } = await window.supabase
            .from('profiles')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;

        tbody.innerHTML = '';

        profiles.forEach(user => {
            // Determine Role Badge
            let roleBadge = '<span class="bg-gray-800 text-gray-400 text-[10px] px-2 py-1 rounded uppercase tracking-wide border border-white/5">User</span>';

            if (user.role === 'admin') {
                roleBadge = '<span class="bg-gradient-to-r from-campo-gold to-yellow-600 text-black text-[10px] px-2 py-1 rounded font-bold shadow-sm uppercase tracking-wide">Admin</span>';
            } else if (user.role === 'gestor') {
                roleBadge = '<span class="bg-blue-900/50 text-blue-300 text-[10px] px-2 py-1 rounded font-bold border border-blue-500/30 uppercase tracking-wide">Gestor</span>';
            }

            // Allowed Reports (Visualize count if possible, or just modules)
            const accessInfo = user.allowed_modules ? `${user.allowed_modules.length} módulos` : 'Padrão';

            tbody.innerHTML += `
            <tr class="hover:bg-white/5 border-b border-white/5 last:border-0 transition-colors">
                <td class="px-6 py-4 font-medium text-white">
                    ${user.name || 'Sem Nome'} 
                    <div class="inline-block ml-2">${roleBadge}</div>
                </td>
                <td class="px-6 py-4 text-gray-400">${user.company || '-'}</td>
                <td class="px-6 py-4 text-gray-500 font-mono text-xs">${user.email || 'N/A'}</td>
                <td class="px-6 py-4 text-gray-300 text-xs">${accessInfo}</td>
                <td class="px-6 py-4 text-right flex justify-end gap-2">
                    <button onclick="editUser('${user.id}')" class="text-blue-400 hover:text-blue-300 p-1 hover:bg-white/5 rounded transition-colors" title="Editar Função"><i data-lucide="edit" class="w-4 h-4"></i></button>
                    <!-- Simulation Button -->
                    <button onclick="window.startSimulation('${user.id}')" class="text-green-400 hover:text-green-300 p-1 hover:bg-white/5 rounded transition-colors" title="Simular Acesso"><i data-lucide="eye" class="w-4 h-4"></i></button>
                </td>
            </tr>
            `;
        });
        lucide.createIcons();

    } catch (err) {
        console.error("Error fetching profiles:", err);
        tbody.innerHTML = `<tr><td colspan="5" class="p-4 text-center text-red-400">Erro ao carregar usuários: ${err.message}</td></tr>`;
    }
}

const userModal = document.getElementById('admin-user-modal');

// Global state for edits
let currentEditingUserId = null;

function openUserModal() {
    // RESET FORM
    currentEditingUserId = null;
    document.getElementById('admin-user-id').value = '';
    document.getElementById('user-modal-title').textContent = 'Novo Usuário (Convite)';

    document.getElementById('admin-user-name').value = '';
    document.getElementById('admin-user-company').value = '';

    // Login field acts as Email for Supabase
    const loginInput = document.getElementById('admin-user-login');
    loginInput.value = '';
    loginInput.placeholder = "email@exemplo.com";
    loginInput.previousElementSibling.textContent = "Email (Login)";

    // Hide Password field (Auth handled via Email Magic Link or separate flow)
    // For now, we reuse the field as specific "Initial Password" if needed, but best to hide it
    // Or just treat it as 'Set Password' if using Admin API. 
    // Simplified: Just Manage Profile Data. Password changes should be done by user or reset flow.
    document.getElementById('admin-user-pass').parentElement.style.display = 'none';

    document.getElementById('admin-user-role').value = 'user';

    renderReportChecklist([]);
    userModal.classList.remove('hidden');
}

async function editUser(id) {
    currentEditingUserId = id;
    document.getElementById('user-modal-title').textContent = 'Editar Perfil & Função';

    try {
        const { data: user, error } = await window.supabase
            .from('profiles')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;

        document.getElementById('admin-user-id').value = user.id;
        document.getElementById('admin-user-name').value = user.name || '';
        document.getElementById('admin-user-company').value = user.company || '';
        document.getElementById('admin-user-login').value = user.email || '';

        // Hide password
        document.getElementById('admin-user-pass').parentElement.style.display = 'none';

        // Set Role
        document.getElementById('admin-user-role').value = user.role || 'user';

        // Modules/Reports integration would go here
        renderReportChecklist(user.allowed_modules || []); // Using modules for now

        userModal.classList.remove('hidden');

    } catch (err) {
        alert("Erro ao carregar detalhes do usuário: " + err.message);
    }
}

function closeUserModal() {
    userModal.classList.add('hidden');
}

function renderReportChecklist(selectedIds) {
    // This part would ideally fetch available reports/modules from Supabase
    // For now, preserving existing visual structure but could be static modules
    const container = document.getElementById('admin-report-checklist');
    container.innerHTML = '<p class="text-xs text-gray-500 mb-2">Selecione os módulos acessíveis:</p>';

    const modules = [
        { id: 'my_reports', title: 'Meus Relatórios (BI)' },
        { id: 'build_report', title: 'Scouting (Monte o seu)' },
        { id: 'ai_cluster', title: 'Clusterização e IA' },
        { id: 'opponent_analysis', title: 'Análise Adversário' }
    ];

    modules.forEach(mod => {
        const isChecked = selectedIds.includes(mod.id) ? 'checked' : '';
        container.innerHTML += `
        <label class="flex items-center space-x-3 cursor-pointer hover:bg-white/5 p-2 rounded transition-colors group">
            <input type="checkbox" value="${mod.id}" class="report-checkbox accent-campo-green w-4 h-4 rounded border-gray-600 bg-gray-700 outline-none focus:ring-0" ${isChecked}>
            <span class="text-sm text-gray-300 group-hover:text-white transition-colors flex-grow">${mod.title}</span>
        </label>
        `;
    });
}

async function saveUser(e) {
    e.preventDefault();
    const id = currentEditingUserId;
    const name = document.getElementById('admin-user-name').value;
    const company = document.getElementById('admin-user-company').value;
    const email = document.getElementById('admin-user-login').value;
    const role = document.getElementById('admin-user-role').value;

    // Coletar checkboxes (Modules)
    const checkboxes = document.querySelectorAll('.report-checkbox:checked');
    const allowed_modules = Array.from(checkboxes).map(cb => cb.value);

    try {
        const updates = {
            name,
            company,
            role,
            allowed_modules,
            updated_at: new Date(),
            // Only update email if it's changing logic supported (usually tied to Auth)
            // For profile, we just store it for reference/display
            email
        };

        if (id) {
            // UPDATING EXISTING PROFILE
            const { error } = await window.supabase
                .from('profiles')
                .update(updates)
                .eq('id', id);

            if (error) throw error;
            alert("Perfil atualizado com sucesso!");

        } else {
            // CREATING NEW PROFILE (Note: This doesn't create Auth User)
            // Ideally should check if user exists or warn admin
            alert("Atenção: Para acesso real, o usuário precisa se cadastrar com este email ou você deve convidá-lo via painel Auth do Supabase. Este registro cria apenas o Perfil de permissão.");

            const { error } = await window.supabase
                .from('profiles')
                .insert([{ ...updates }]); // ID is auto-gen or uuid? Profiles usually linked to auth.id. 
            // If creating completely disconnected profile, might fail FK constraint if 'id' references auth.users
            // Usually strategies: 
            // 1. Admin creates Auth User -> Trigger creates Profile
            // 2. User signs up -> Trigger creates Profile -> Admin edits Role

            // For now, let's assume we are just updating existing ones mostly.
            if (error) {
                if (error.code === '23505') alert("Já existe um perfil com esse Email/ID."); // unique violation
                else throw error;
            }
        }

        renderAdminUserList();
        closeUserModal();

    } catch (err) {
        console.error(err);
        alert("Erro ao salvar: " + err.message);
    }
}

function deleteUser(id) {
    if (confirm('Atenção: Isso excluirá apenas o perfil de dados visual, não a conta de login (Auth). Continuar?')) {
        // Implementation for delete
        window.supabase.from('profiles').delete().eq('id', id).then(({ error }) => {
            if (error) alert("Erro ao excluir: " + error.message);
            else renderAdminUserList();
        });
    }
}


// --- ADMIN: Relatórios (Keep functionality but wire to Supabase later if needed) ---
// For now, keeping the mock implementation OR converting to Supabase 'reports' table if exists.
// Assuming 'reports' table exists based on previous context, usually named 'user_reports' or similar?
// Let's Stub it to MOCK for safety unless we have specific table schema for 'Library Reports'.
// Actually, earlier files showed 'user_reports' linking users to reports.
// We probably need a 'reports' metadata table.
// For this specific 'Admin Role' task, I'll allow the Reports tab to stay consistent with previous behavior 
// but using window.db (mock) for *Reports* since we haven't migrated the Reports Table schema yet.
// Only Users are migrated to Supabase Profiles.

function renderAdminReportList() {
    // Keep existing Mock Logic for REPORTS TAB to avoid breaking it during this specific task
    // OR: migrate if confident. Let's keep it safe. "Admin Role Management" is the task.

    // ... Existing Mock Logic ...
    // Using window.db.reports for now as placeholder for the Library
    const container = document.getElementById('admin-reports-list');
    container.innerHTML = '';

    const reports = window.db ? window.db.reports : [];

    reports.forEach(rep => {
        let catLabel = 'Meus Relatórios';
        let catColor = 'text-green-400 bg-green-900/30 border border-green-500/30';

        if (rep.category === 'build_report') { catLabel = 'Monte o seu Relatório'; catColor = 'text-yellow-400 bg-yellow-900/30 border border-yellow-500/30'; }
        if (rep.category === 'ai_cluster') { catLabel = 'Clusterização e IA'; catColor = 'text-blue-400 bg-blue-900/30 border border-blue-500/30'; }

        container.innerHTML += `
        <div class="bg-campo-dark-light p-6 rounded-xl shadow-lg border border-white/5 flex flex-col justify-between hover:border-campo-gold/30 transition-all group">
            <div>
                <div class="mb-3 flex justify-between items-start">
                    <span class="text-[10px] uppercase font-bold px-2 py-0.5 rounded ${catColor}">${catLabel}</span>
                    <button class="text-gray-500 hover:text-white opacity-0 group-hover:opacity-100 transition-all"><i data-lucide="edit" class="w-4 h-4"></i></button>
                </div>
                <h4 class="font-bold text-white text-lg mb-1">${rep.title}</h4>
                <p class="text-sm text-gray-400 mb-4 line-clamp-2">${rep.description || 'Sem descrição.'}</p>
            </div>
        </div>
        `;
    });
    lucide.createIcons();
}

// Window clicks for modals
window.onclick = function (event) {
    if (event.target == userModal) closeUserModal();
}

