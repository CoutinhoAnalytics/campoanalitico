// ====================================================
// CORE: AUTENTICAÇÃO E SESSÃO (Supabase Version)
// ====================================================

// --- Public Helper: Check Admin ---
// Note: This relies on the result of checkSession
function checkAdminSession(user) {
    if (user && !user.isAdmin) {
        window.location.href = 'portal.html';
        return null;
    }
    return user;
}

// --- Main Helper: Get Current User (Async) ---
// Returns: { id, name, email, role, company, isAdmin } or null
window.checkSession = async function () {
    // 1. Wait for Supabase to be attached (if using module injection delay)
    // We can retry a few times if window.supabase is missing
    let attempts = 0;
    while (!window.supabase && attempts < 10) {
        await new Promise(r => setTimeout(r, 100));
        attempts++;
    }

    if (!window.supabase) {
        console.error("Supabase client not initialized.");
        return null;
    }

    // 2. Get Session
    const { data, error } = await window.supabase.auth.getSession();

    if (error || !data.session) {
        console.warn("No active session", error);
        window.location.href = 'login.html';
        return null;
    }

    const { user } = data.session;

    // 2.5 Check for Impersonation (Simulator Mode)
    const impersonateId = localStorage.getItem('admin_impersonate_id');
    let targetUserId = user.id;
    let isSimulated = false;

    if (impersonateId) {
        // Verify current user is actually admin before allowing switch
        const { data: realProfile } = await window.supabase
            .from('profiles')
            .select('role')
            .eq('id', user.id)
            .single();

        if (realProfile && realProfile.role === 'admin') {
            console.log("Admin Simulation Mode Active: Target", impersonateId);
            targetUserId = impersonateId;
            isSimulated = true;
        } else {
            console.warn("Unauthorized simulation attempt. Clearing.");
            localStorage.removeItem('admin_impersonate_id');
        }
    }

    // 3. Get Profile Data (Name, Company, Role)
    // Using simple single-query
    const { data: profile, error: profileError } = await window.supabase
        .from('profiles')
        .select('name, company, role, allowed_modules, avatar_url, team_id, group_id')
        .eq('id', targetUserId) // Fetch TARGET profile
        .single();

    // NOTE: RLS might block this if Admin doesn't have open read access. 
    // Assuming Admin has full read access to 'profiles' table.

    if (profileError) {
        console.error("Error fetching profile:", profileError);
        // If simulation fails, fallback to real user to avoid lockout
        if (isSimulated) {
            alert("Erro ao simular usuário. Voltando ao Admin.");
            localStorage.removeItem('admin_impersonate_id');
            window.location.reload();
            return null;
        }
        // Fallback for metadata if profile fails (or just let them in as user)
    }

    // 4. Transform to app user object format
    const appUser = {
        id: targetUserId, // Use target ID
        realAdminId: isSimulated ? user.id : null, // Store real ID
        isSimulated: isSimulated,
        email: profile?.email || user.email, // Email might differ if we fetched a different profile
        name: profile?.name || user.user_metadata?.name || 'Usuário',
        company: profile?.company || 'Parceiro CA',
        role: profile?.role || 'usuario',
        team_id: profile?.team_id || null, // VITAL: Pass team_id for Gestors
        group_id: profile?.group_id || null, // NEW: Admin Group
        avatar_url: profile?.avatar_url || '',
        isAdmin: (profile?.role === 'admin'),
        allowed_modules: profile?.allowed_modules || [],

        // Mocking allowed reports for now until we query user_reports later
        allowedReports: [] // Will need to fetch this in portal.js or here? 
        // portal.js logic looked at window.db.reports. existing logic filter by currentUser.allowedReports.
        // We need to fetch allowed reports IDs.
    };

    // Fetch allowed reports
    const { data: reportsLink } = await window.supabase
        .from('user_reports')
        .select('report_id')
        .eq('user_id', targetUserId); // Use target ID

    if (reportsLink) {
        appUser.allowedReports = reportsLink.map(link => link.report_id);
    }

    return appUser;
};

// --- SIMULATION HELPERS ---
window.startSimulation = function (targetUserId) {
    if (!targetUserId) return;
    if (confirm("Iniciar modo de simulação? Você verá o portal como este usuário.")) {
        localStorage.setItem('admin_impersonate_id', targetUserId);
        window.location.reload();
    }
}

window.stopSimulation = function () {
    localStorage.removeItem('admin_impersonate_id');
    window.location.reload();
}


// --- Logout Logic ---
window.handleLogout = async function () {
    if (window.supabase) {
        await window.supabase.auth.signOut();
    }
    window.location.href = 'login.html'; // Redirect to login
};

// --- Listen for Password Recovery / Invite Events ---
if (window.supabase) {
    window.supabase.auth.onAuthStateChange((event, session) => {
        // Check for specific events or URL fragments indicating an invite/reset
        if (event === 'PASSWORD_RECOVERY' || window.location.hash.includes('type=invite') || window.location.hash.includes('type=recovery')) {
            console.log("Recovery/Invite Event Detected:", event);
            // Redirect to portal with flag to open profile modal
            // Use replace to avoid back-button loops
            window.location.replace('portal.html?action=complete_flow');
        }
    });
}
