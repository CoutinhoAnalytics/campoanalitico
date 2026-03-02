// ====================================================
// BUCKET SHARING LOGIC
// ====================================================
window.openBucketShareModal = async function(bucketId) {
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
        if(!users || users.length === 0) {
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

window.saveBucketSharing = async function() {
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
