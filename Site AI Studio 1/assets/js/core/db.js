// ====================================================
// CORE: GESTÃO DE DADOS (LOCALSTORAGE)
// ====================================================

// GLOBAL ERROR HANDLER (DEBUGGING)
window.onerror = function (msg, url, line) {
    if (url && url.includes('portal.js')) {
        alert("CRITICAL ERROR IN PORTAL.JS:\n" + msg + "\nLine: " + line);
        console.error("CRITICAL ERROR:", msg, url, line);
    }
};

const DB_USERS_KEY = 'CA_USERS';
const DB_REPORTS_KEY = 'CA_REPORTS';

// Dados Iniciais (Seed)
const INITIAL_REPORTS = [
    {
        id: 1,
        title: 'B.I. Projeto Cuiabá',
        description: 'Análise detalhada de performance e dados internos.',
        url: 'https://app.powerbi.com/view?r=eyJrIjoiNzYyOTdkYzMtYTZjOS00MmMwLTkxOGUtOGY4OTYxYWJmY2FhIiwidCI6ImFiYjI4YWUzLTcxYTYtNDBiZS05NGMxLWNkY2M3NTlhMWQzMiJ9',
        category: 'my_reports'
    },
    {
        id: 2,
        title: 'B.I. Transferências',
        description: 'Monitoramento de mercado e movimentações.',
        url: 'https://app.powerbi.com/view?r=eyJrIjoiMTNjMDMwOTQtZDUyZi00ZGVkLTkwZjktYjdkNDMwZjgwY2EzIiwidCI6ImFiYjI4YWUzLTcxYTYtNDBiZS05NGMxLWNkY2M3NTlhMWQzMiJ9',
        category: 'my_reports'
    },
    {
        id: 3,
        title: 'Projeto de IA: Clusterização de Atletas',
        description: 'Mapeamento de similaridade de atletas com Inteligência Artificial.',
        url: 'https://drive.google.com/file/d/14laJ4cvSvVhyrDlv1bpDLq_8LKN1qiOw/preview',
        category: 'ai_cluster'
    }
];

const INITIAL_USERS = [
    {
        id: 1,
        username: 'cuiaba',
        pass: '123456',
        name: 'Cuiabá Esporte Clube',
        company: 'Cuiabá EC',
        isAdmin: false,
        allowedReports: [1, 2, 3]
    },
    {
        id: 999,
        username: 'admin',
        pass: 'admin',
        name: 'Administrador',
        company: 'Coutinho Analytics',
        isAdmin: true,
        allowedReports: []
    }
];

// Função para carregar dados
function loadData() {
    let users = localStorage.getItem(DB_USERS_KEY);
    let reports = localStorage.getItem(DB_REPORTS_KEY);

    if (!users) {
        localStorage.setItem(DB_USERS_KEY, JSON.stringify(INITIAL_USERS));
        users = JSON.stringify(INITIAL_USERS);
    }
    if (!reports) {
        localStorage.setItem(DB_REPORTS_KEY, JSON.stringify(INITIAL_REPORTS));
        reports = JSON.stringify(INITIAL_REPORTS);
    }

    let parsedReports = JSON.parse(reports);
    // Migração simples para garantir que todos tenham categoria
    parsedReports = parsedReports.map(r => ({
        ...r,
        category: r.category || 'my_reports'
    })).filter(r => r.category !== 'match_intelligence');

    return {
        users: JSON.parse(users),
        reports: parsedReports
    };
}

// Função para salvar dados
function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
    // Atualiza memória se necessário
    window.db = loadData();
}

// Inicializa banco globalmente
window.db = loadData();
