// ====================================================
// PAGE: LANDING
// ====================================================

document.addEventListener('DOMContentLoaded', () => {
    if (window.lucide) lucide.createIcons();
});

// --- Navegação Header ---
const header = document.getElementById('main-header');
window.addEventListener('scroll', () => {
    if (window.scrollY > 10) {
        header.classList.add('bg-campo-dark', 'shadow-lg', 'py-2', 'border-white/10');
        header.classList.remove('bg-campo-dark/90', 'backdrop-blur-md', 'py-4', 'border-white/5');
    } else {
        header.classList.remove('bg-campo-dark', 'shadow-lg', 'py-2', 'border-white/10');
        header.classList.add('bg-campo-dark/90', 'backdrop-blur-md', 'py-4', 'border-white/5');

        // Safety cleanup for any residual white classes
        header.classList.remove('bg-white', 'bg-white/90');
    }
});

// Mobile menu
const mobileBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
const menuIcon = document.getElementById('menu-icon');
const closeIcon = document.getElementById('close-icon');

if (mobileBtn) {
    mobileBtn.addEventListener('click', () => {
        const isHidden = mobileMenu.classList.contains('hidden');
        if (isHidden) {
            mobileMenu.classList.remove('hidden');
            menuIcon.classList.add('hidden');
            closeIcon.classList.remove('hidden');
        } else {
            mobileMenu.classList.add('hidden');
            menuIcon.classList.remove('hidden');
            closeIcon.classList.add('hidden');
        }
    });
}
