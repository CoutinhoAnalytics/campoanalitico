/** Match Intelligence Module - V25: Layout & Interactive Legend */

// --- VISUAL LOGGER ---
function logToScreen(msg, type = 'info') {
    const con = document.getElementById('debug-console');
    const content = document.getElementById('debug-content');
    if (con && content) {
        con.classList.remove('hidden');
        const color = type === 'error' ? 'text-red-400' : (type === 'success' ? 'text-green-400' : 'text-gray-300');
        const line = document.createElement('div');
        line.className = `mb-1 border-b border-white/5 pb-1 ${color}`;
        line.innerHTML = `<span class="opacity-50">[${new Date().toLocaleTimeString()}]</span> ${msg}`;
        content.prepend(line);
    }
    console.log(`[${type.toUpperCase()}]`, msg);
}

const Utils = {
    throttle: (func, limit) => {
        let inThrottle;
        return function () {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        }
    }
};

class TacticalBoardRenderer {
    constructor(canvas, ctx, config = { orientation: 'horizontal' }) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.config = config;
        this.onResize = null;

        if (!this.canvas || !this.ctx) {
            logToScreen("Renderer Init Failed", 'error');
            return;
        }

        // V25: Allow parent to determine size
        this._resizeObserver = new ResizeObserver(Utils.throttle(() => this.resize(), 100));
        if (this.canvas.parentElement) {
            this._resizeObserver.observe(this.canvas.parentElement);
        }

        setTimeout(() => this.resize(), 50);
    }

    setOrientation(o) {
        if (this.config.orientation !== o) {
            this.config.orientation = o;
            this.resize();
        }
    }

    resize() {
        if (!this.canvas || !this.canvas.parentElement) return;
        const r = this.canvas.parentElement.getBoundingClientRect();
        if (r.width === 0) return;

        const dpr = window.devicePixelRatio || 1;
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        this.canvas.width = r.width * dpr;
        this.canvas.height = r.height * dpr;
        this.canvas.style.width = `${r.width}px`;
        this.canvas.style.height = `${r.height}px`;

        const isVert = this.config.orientation === 'vertical';
        const pitchW = isVert ? 68 : 105;
        const pitchH = isVert ? 105 : 68;

        // V25: Scale to fit, but maintain aspect ratio of pitch relative to drawing
        const scale = Math.min(r.width / pitchW, r.height / pitchH) * 0.99;

        this.scale = scale;
        this.offsetX = (r.width - pitchW * this.scale) / 2;
        this.offsetY = (r.height - pitchH * this.scale) / 2;

        this.drawPitch();
        if (this.onResize) this.onResize();
    }

    getCanvasCoords(e) {
        if (!e || e.invalid_position) return { cx: -999, cy: -999 };

        let px = typeof e.pos_x === 'number' ? e.pos_x : 52.5;
        let py = typeof e.pos_y === 'number' ? e.pos_y : 34;

        const s = this.scale;
        const ox = this.offsetX;
        const oy = this.offsetY;

        if (this.config.orientation === 'vertical') {
            const pitchW = 68;
            const pitchH = 105;
            const cx = (py / 68) * (pitchW * s) + ox;
            const cy = (1 - (px / 105)) * (pitchH * s) + oy;
            return { cx, cy };
        } else {
            const cx = (px / 105) * (105 * s) + ox;
            const cy = (py / 68) * (68 * s) + oy;
            return { cx, cy };
        }
    }

    clear() {
        if (!this.ctx) return;
        const dpr = window.devicePixelRatio || 1;
        this.ctx.clearRect(0, 0, this.canvas.width / dpr, this.canvas.height / dpr);
    }

    drawPitch() {
        if (!this.ctx) return;
        const ctx = this.ctx;
        const isVert = this.config.orientation === 'vertical';

        const L = 105; const W_Pitch = 68;
        const BoxL = 16.5; const BoxW = 40.32;
        const GoalAreaL = 5.5; const GoalAreaW = 18.32;
        const GoalW = 7.32;
        const PenDist = 11;
        const CircleR = 9.15;

        const drawW = (isVert ? W_Pitch : L) * this.scale;
        const drawH = (isVert ? L : W_Pitch) * this.scale;
        const X = this.offsetX;
        const Y = this.offsetY;
        const s = this.scale;

        this.clear();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(X, Y, drawW, drawH);

        ctx.beginPath();
        if (isVert) {
            ctx.moveTo(X, Y + drawH / 2); ctx.lineTo(X + drawW, Y + drawH / 2);
            ctx.stroke();
            ctx.beginPath(); ctx.arc(X + drawW / 2, Y + drawH / 2, CircleR * s, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.arc(X + drawW / 2, Y + drawH / 2, 2, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
        } else {
            ctx.moveTo(X + drawW / 2, Y); ctx.lineTo(X + drawW / 2, Y + drawH);
            ctx.stroke();
            ctx.beginPath(); ctx.arc(X + drawW / 2, Y + drawH / 2, CircleR * s, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.arc(X + drawW / 2, Y + drawH / 2, 2, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
        }

        const drawArea = (side) => {
            const isTopLeft = side === 0;

            if (isVert) {
                const baseY = isTopLeft ? Y : Y + drawH;
                const sign = isTopLeft ? 1 : -1;
                const cx = X + drawW / 2;

                ctx.strokeRect(cx - (BoxW * s) / 2, baseY, BoxW * s, BoxL * s * sign);
                ctx.strokeRect(cx - (GoalAreaW * s) / 2, baseY, GoalAreaW * s, GoalAreaL * s * sign);
                ctx.lineWidth = 3;
                ctx.beginPath(); ctx.moveTo(cx - (GoalW * s) / 2, baseY); ctx.lineTo(cx + (GoalW * s) / 2, baseY); ctx.stroke();
                ctx.lineWidth = 1.5;

                const penY = baseY + (PenDist * s * sign);
                ctx.beginPath(); ctx.arc(cx, penY, 2, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();

                ctx.beginPath();
                ctx.arc(cx, penY, CircleR * s, isTopLeft ? 0.64 : 3.78, isTopLeft ? 2.5 : 5.64);
                ctx.stroke();

            } else {
                const baseX = isTopLeft ? X : X + drawW;
                const sign = isTopLeft ? 1 : -1;
                const cy = Y + drawH / 2;

                ctx.strokeRect(baseX, cy - (BoxW * s) / 2, BoxL * s * sign, BoxW * s);
                ctx.strokeRect(baseX, cy - (GoalAreaW * s) / 2, GoalAreaL * s * sign, GoalAreaW * s);

                ctx.lineWidth = 3;
                ctx.beginPath(); ctx.moveTo(baseX, cy - (GoalW * s) / 2); ctx.lineTo(baseX, cy + (GoalW * s) / 2); ctx.stroke();
                ctx.lineWidth = 1.5;

                const penX = baseX + (PenDist * s * sign);
                ctx.beginPath(); ctx.arc(penX, cy, 2, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();

                ctx.beginPath();
                const limit = 0.92;
                if (isTopLeft) {
                    ctx.arc(penX, cy, CircleR * s, -limit, limit);
                } else {
                    ctx.arc(penX, cy, CircleR * s, Math.PI - limit, Math.PI + limit);
                }
                ctx.stroke();
            }
        };

        drawArea(0);
        drawArea(1);
    }

    drawNodeShape(cx, cy, color, size, shape = 'circle', label = null) {
        if (cx < 0 || cy < 0) return;
        const ctx = this.ctx;
        ctx.fillStyle = color;
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, size, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    }
}

// V28: Strict Action Taxonomy (User Defined)
const ACTION_TAXONOMY = {
    'Passes': ['Passes precisos', 'Passes incompletos', 'Passes recibidos', 'Assistencias', 'Passes para finalização', 'Passes para o terço final', 'Passes progressivos'],
    'Goleiro': ['Defesas', 'Tiros de meta', 'Saídas do gol', 'Reposições', 'Passes (GK)', 'Lançamentos (GK)'],
    'Defesa': ['Desarmes', 'Interceptações', 'Bloqueios', 'Cortes', 'Duelos defensivos', 'Recuperações', 'Disputas Aéreas'],
    'Ataque': ['Finalizações', 'Dribles', 'Conduções', 'Cruzamentos', 'Duelos ofensivos', 'Toques na área', 'Corridas em profundidade'],
    'Contexto': ['Posse de bola', 'Jogando em ataques'],
    'Disciplina': ['Faltas', 'Cartões', 'Impedimentos'],
    'Outros': []
};

/**
 * Normalizes raw XML action strings into a structured category/type.
 * @param {string} raw - The raw text from the XML "code" or "text" tag.
 * @param {string} playerPos - Optional player position (e.g. 'GK') to disambiguate.
 */
const _normalizeAction = (raw, playerPos = '') => {
    if (!raw) return { category: 'Outros', type: 'Desconhecido' };
    const lower = raw.toLowerCase();

    // 1. Goleiro Specifics
    if (lower.includes('tiro de meta') || lower.includes('goal kick')) return { category: 'Goleiro', type: 'Tiro de Meta' };
    if (lower.includes('defesa') || lower.includes('save') && !lower.includes('defesa do chute')) return { category: 'Goleiro', type: 'Defesa' }; // "Defesa do chute" might be a defender block? Need to be careful.
    if (lower.includes('catada') || lower.includes('collect')) return { category: 'Goleiro', type: 'Catada' };
    if (lower.includes('soco') || lower.includes('punch')) return { category: 'Goleiro', type: 'Soco' };

    // 2. Passes (General)
    if (lower.includes('pass') || lower.includes('pass')) { // "Pass" covers many
        let type = 'Passe Preciso';
        if (lower.includes('impreciso') || lower.includes('incompleto') || lower.includes('errado')) type = 'Passe Incompleto';
        else if (lower.includes('longo')) type = 'Lançamento';
        else if (lower.includes('assist')) type = 'Assistência';
        else if (lower.includes('cruzamento') || lower.includes('cross')) type = 'Cruzamento';

        return { category: 'Passes', type: type };
    }

    // 3. Defesa
    if (lower.includes('desarme') || lower.includes('tackle')) return { category: 'Defesa', type: 'Desarme' };
    if (lower.includes('intercept') || lower.includes('intercep')) return { category: 'Defesa', type: 'Interceptação' };
    if (lower.includes('recupera') || lower.includes('recovery')) return { category: 'Defesa', type: 'Recuperação' };
    if (lower.includes('bloqueio') || lower.includes('block')) return { category: 'Defesa', type: 'Bloqueio' };
    if (lower.includes('duelo') || lower.includes('duel') || lower.includes('disputa')) return { category: 'Defesa', type: 'Duelo' };
    if (lower.includes('corte') || lower.includes('clearance') || lower.includes('chutão')) return { category: 'Defesa', type: 'Corte' };

    // 4. Ataque
    if ((lower.includes('finaliza') || lower.includes('chute') || lower.includes('shot') || lower.includes('gol')) && !lower.includes('goleiro')) return { category: 'Ataque', type: 'Finalização' };
    if (lower.includes('dribl') || lower.includes('dribble')) return { category: 'Ataque', type: 'Drible' };
    if (lower.includes('condução') || lower.includes('carry')) return { category: 'Ataque', type: 'Condução' };
    if (lower.includes('toque na área') || lower.includes('touch inside box')) return { category: 'Ataque', type: 'Toque na Área' };

    // 5. Contexto / Outros
    if (lower.includes('ataque') && lower.includes('posicion')) return { category: 'Contexto', type: 'Posse' };
    if (lower.includes('start') || lower.includes('end')) return { category: 'Contexto', type: 'Tempo' };
    if (lower.includes('falta') || lower.includes('foul')) return { category: 'Disciplina', type: 'Falta' };
    if (lower.includes('cartão') || lower.includes('card')) return { category: 'Disciplina', type: 'Cartão' };

    // Generic Fallback
    const cleanType = raw.split('-').pop().trim();
    return { category: 'Outros', type: cleanType };
};

const MatchApp = {
    state: {
        mode: 'tactical',
        filters: { team: null, player: null, action: null, period: 'all', timeMin: 0, timeMax: 120, selectedActions: [], formationMode: 'offensive', posMode: 'median' }, // Added posMode
        networkHoverMouse: null,
        report: { selectedTeam: null, selectedPlayer: null }
    },
    data: { rawInstances: [], uniqueActions: [] },
    colors: ['#06b6d4', '#f59e0b', '#8b5cf6', '#10b981', '#ef4444', '#ec4899', '#6366f1', '#84cc16'],
    actionColorMap: {},

    init: function () {
        logToScreen("App Init V25 Started...");
        try {
            const elScout = document.getElementById('tactical-board');
            if (elScout) {
                this.renderer = new TacticalBoardRenderer(elScout, elScout.getContext('2d'), { orientation: 'horizontal' });
                this.renderer.onResize = () => { if (this.state.mode === 'tactical') this._renderTactical(); };
                elScout.addEventListener('mousemove', Utils.throttle((e) => this._handleTacticalHover(e), 30));

                // V26: Fix Tooltip leaving issue
                elScout.addEventListener('mouseleave', () => {
                    const tt = document.getElementById('tactical-tooltip');
                    if (tt) tt.style.display = 'none';
                });

                let tt = document.getElementById('tactical-tooltip');
                if (!tt) {
                    tt = document.createElement('div');
                    tt.id = 'tactical-tooltip';
                    tt.className = 'fixed pointer-events-none bg-black/90 border border-white/10 p-2 rounded text-xs text-white hidden z-50';
                    document.body.appendChild(tt);
                }
            }

            this._initReportRenderers();
            this._bindUploadListeners();
            // this._injectDemoButton(); // Disabled per user request
            // V25: Slider is now via _injectTimeSlider but targeted at container
            this._injectTimeSlider();

            setTimeout(() => this.resizeAll(), 200);

            // V27: Draw empty pitch markings on mini-maps before data loads
            this._drawEmptyPitch('mini-pitch-a');
            this._drawEmptyPitch('mini-pitch-b');

            logToScreen("App Init Complete. Ready.");

        } catch (e) { logToScreen("Init Error: " + e.message, 'error'); }
    },

    // ... (rest of methods until _renderLegend) ...

    // V25: Updated to use new Unified Container
    _injectTimeSlider: function () {
        const container = document.getElementById('unified-time-slider-container');
        if (container && !document.getElementById('time-slider-root')) {
            container.innerHTML = `
                <div id="time-slider-root" class="w-full flex flex-col gap-1">
                     <div class="flex justify-between items-end px-1">
                        <span class="text-[10px] uppercase text-gray-400 font-bold tracking-wider">Intervalo de Análise</span>
                        <span class="text-sm text-[var(--neon-blue)] font-mono font-bold" id="time-val-display">0' - 120'</span>
                     </div>
                     <div class="relative w-full h-6 flex items-center group">
                        <!-- Tracks -->
                        <div class="absolute inset-x-0 h-1.5 bg-gray-700/50 rounded-full"></div>
                        <div id="slider-track-fill" class="absolute h-1.5 bg-[var(--neon-blue)] rounded-full opacity-50 group-hover:opacity-80 transition"></div>
                        
                        <!-- Inputs -->
                        <input type="range" id="time-min" min="0" max="120" value="0" class="absolute w-full z-20 opacity-0 cursor-ew-resize h-full pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:h-6">
                        <input type="range" id="time-max" min="0" max="120" value="120" class="absolute w-full z-20 opacity-0 cursor-ew-resize h-full pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:h-6">
                        
                        <!-- Visual Thumbs (Optional Customization - reusing native for now but with opacity 0 logic? No, let's stick to native styling via CSS class if possible, or simple HTML structure) -->
                        <!-- Simplified Native Approach for robustness -->
                     </div>
                </div>
            `;

            // Re-inject inputs with visible class for styling
            container.innerHTML = `
                <div id="time-slider-root" class="w-full flex flex-col gap-2">
                     <div class="flex justify-between items-center px-1">
                        <div class="flex items-center gap-2">
                            <i data-lucide="clock" class="w-3 h-3 text-[var(--neon-blue)]"></i>
                            <span class="text-[10px] uppercase text-gray-400 font-bold tracking-wider">Intervalo</span>
                        </div>
                        <span class="text-xs text-white font-mono font-bold bg-white/10 px-2 py-0.5 rounded border border-white/5" id="time-val-display">0' - 120'</span>
                     </div>
                     <div class="relative w-full h-6 flex items-center">
                        <input type="range" id="time-min" min="0" max="120" value="0" class="absolute w-full z-30 opacity-1 pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto appearance-none bg-transparent [&::-webkit-slider-thumb]:bg-[var(--neon-blue)] [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-lg">
                        <input type="range" id="time-max" min="0" max="120" value="120" class="absolute w-full z-30 opacity-1 pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto appearance-none bg-transparent [&::-webkit-slider-thumb]:bg-purple-500 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-lg">
                        
                        <div class="absolute inset-x-0 h-1.5 bg-gray-700 rounded-full z-10"></div>
                        <div id="slider-range-bar" class="absolute h-1.5 bg-gradient-to-r from-[var(--neon-blue)] to-purple-500 rounded-full z-20"></div>
                     </div>
                </div>
            `;

            const min = document.getElementById('time-min');
            const max = document.getElementById('time-max');
            const val = document.getElementById('time-val-display');
            const bar = document.getElementById('slider-range-bar');

            // Debounce Function
            const debounce = (func, wait) => {
                let timeout;
                return function executedFunction(...args) {
                    const later = () => {
                        clearTimeout(timeout);
                        func(...args);
                    };
                    clearTimeout(timeout);
                    timeout = setTimeout(later, wait);
                };
            };

            const update = () => {
                let v1 = parseInt(min.value);
                let v2 = parseInt(max.value);
                if (v1 > v2) { let t = v1; v1 = v2; v2 = t; }

                this.state.filters.timeMin = v1;
                this.state.filters.timeMax = v2;
                val.textContent = `${v1}' - ${v2}'`;

                // Visual Bar Update
                const p1 = (v1 / 120) * 100;
                const p2 = (v2 / 120) * 100;
                bar.style.left = `${p1}%`;
                bar.style.width = `${p2 - p1}%`;
            };

            // Real-time Visual Update (Fast)
            min.oninput = update;
            max.oninput = update;

            // Heavy Logic Update (Debounced)
            const triggerRender = debounce(() => {
                this._renderTactical();
                // V27: Update Formations Dynamically
                this._renderFormationMiniMap(this.state.filters.teamA || "Time A", 'mini-pitch-a', 'formation-label-a', 'container-mini-pitch-a', '#34d399');
                this._renderFormationMiniMap(this.state.filters.teamB || "Time B", 'mini-pitch-b', 'formation-label-b', 'container-mini-pitch-b', '#a78bfa');
            }, 50); // 50ms delay

            min.addEventListener('input', triggerRender);
            max.addEventListener('input', triggerRender);

            if (window.lucide) window.lucide.createIcons();
        }
    },

    // Demo functions removed per user request

    resizeAll: function () {
        if (this.renderer) this.renderer.resize();
        if (this.reportRenderers) Object.values(this.reportRenderers).forEach(r => r.resize());

        // Resize Network Canvases
        ['canvas-network-a', 'canvas-network-b'].forEach(id => {
            const canvas = document.getElementById(id);
            if (canvas && canvas.parentElement) {
                const rect = canvas.parentElement.getBoundingClientRect();
                canvas.width = rect.width;
                canvas.height = rect.height;
            }
        });
    },

    _initReportRenderers: function () {
        this.reportRenderers = {};
        const configs = {
            'canvas-network-a': 'vertical', 'canvas-network-b': 'vertical',
            'canvas-report-passes': 'horizontal', 'canvas-report-heatmap': 'horizontal',
            'canvas-report-carries': 'horizontal', 'canvas-report-defense': 'horizontal'
        };

        Object.entries(configs).forEach(([id, ori]) => {
            const el = document.getElementById(id);
            if (el) {
                const r = new TacticalBoardRenderer(el, el.getContext('2d'), { orientation: ori });
                this.reportRenderers[id] = r;
            }
        });
    },

    _bindUploadListeners: function () {
        [1, 2].forEach(id => {
            const input = document.getElementById(`file-input-${id}`);
            if (input) {
                input.onchange = (e) => {
                    const f = e.target.files[0];
                    if (!f) return;
                    document.getElementById(`status-${id}`).textContent = "Lendo...";

                    const reader = new FileReader();
                    reader.onload = (ev) => {
                        const parsed = this.parseEvents(ev.target.result);
                        if (parsed.length) {
                            this.data.rawInstances = this.data.rawInstances.concat(parsed);
                            this.data.rawInstances.sort((a, b) => a.start - b.start);

                            // V29: Invalidate GK Cache so new data (e.g. GK XML) is re-scanned
                            this._teamGKs = {};

                            document.getElementById(`status-${id}`).textContent = "OK! (" + parsed.length + ")";
                            document.getElementById(`drop-zone-${id}`).style.borderColor = "#10b981";
                            this._generateColors();
                            this._refreshApp();
                            logToScreen(`Success! Loaded ${parsed.length} events.`, 'success');
                        } else {
                            document.getElementById(`status-${id}`).textContent = "Erro: 0 eventos.";
                        }
                    };
                    reader.readAsText(f);
                }
            }
        });
    },

    _generateColors: function () {
        // V28: Static Category Colors
        this.actionColorMap = {
            'Passes': '#06b6d4', // Cyan
            'Goleiro': '#f59e0b', // Amber
            'Defesa': '#ef4444', // Red
            'Ataque': '#10b981', // Emerald
            'Contexto': '#6366f1', // Indigo
            'Disciplina': '#ec4899', // Pink
            'Outros': '#9ca3af'   // Gray
        };
    },

    // V26: Interactive Sidebar Legend (Focus Mode)
    _renderLegend: function () {
        const container = document.getElementById('legend-sidebar-content');
        if (!container) return;

        // Clean overlay if exists (migration)
        const oldLeg = document.getElementById('action-legend-overlay');
        if (oldLeg) oldLeg.remove();

        // 1. Setup Structure (Run Once)
        if (!document.getElementById('legend-search-wrapper')) {
            container.innerHTML = `
                <div id="legend-search-wrapper" class="mb-2 sticky top-0 bg-[#080a12] z-10 pb-2 border-b border-white/5">
                   <div class="text-[10px] uppercase font-bold tracking-widest text-gray-500 mb-2">Categorias</div>
                   <div class="flex gap-2">
                         <button onclick="window.app.resetActionFilter()" class="flex-1 text-[9px] uppercase font-bold tracking-wider py-1.5 rounded bg-white/5 hover:bg-white/10 text-gray-400 border border-white/5 transition">Mostrar Todos</button>
                    </div>
                </div>
                <div id="legend-list-wrapper" class="flex-1 space-y-1 overflow-y-auto custom-scrollbar"></div>
            `;
        }

        // 2. Render List
        this._renderLegendList();
    },

    // V29: Accordion Legend
    _renderLegendList: function (query = '') {
        const listContainer = document.getElementById('legend-list-wrapper');
        if (!listContainer) return;

        // 1. Group by Category AND Types
        const matrix = {};
        // Init Order
        Object.keys(ACTION_TAXONOMY).forEach(k => matrix[k] = { count: 0, types: {} });

        let baseEvs = this.data.rawInstances.filter(e => !e.invalid_position);
        if (this.state.filters.period !== 'all') baseEvs = baseEvs.filter(e => e.half === this.state.filters.period);
        if (this.state.filters.team) baseEvs = baseEvs.filter(e => e.team === this.state.filters.team);
        if (this.state.filters.player) baseEvs = baseEvs.filter(e => e.player === this.state.filters.player);

        baseEvs.forEach(e => {
            const cat = e.normalizedAction.category;
            const type = e.actionType;
            if (matrix[cat]) {
                matrix[cat].count++;
                if (!matrix[cat].types[type]) matrix[cat].types[type] = 0;
                matrix[cat].types[type]++;
            }
        });

        const selected = this.state.filters.selectedActions;
        const hasSelection = selected.length > 0;
        if (!this.state.expandedCategories) this.state.expandedCategories = new Set();

        const html = Object.keys(matrix).map(cat => {
            if (matrix[cat].count === 0 && !hasSelection) return '';

            const count = matrix[cat].count;
            const color = this.actionColorMap[cat] || '#fff';

            // Interaction States
            const isCatSelected = selected.includes(cat);
            const isAnyTypeSelected = Object.keys(matrix[cat].types).some(t => selected.includes(t));
            const isDimmed = hasSelection && !isCatSelected && !isAnyTypeSelected;
            const isExpanded = this.state.expandedCategories.has(cat);

            // Styles
            let headerClass = "flex items-center justify-between p-2 rounded cursor-pointer transition select-none ";
            if (isCatSelected) headerClass += "bg-[var(--neon-blue)]/10 ring-1 ring-[var(--neon-blue)]";
            else if (isAnyTypeSelected) headerClass += "bg-white/5 border-l-2 border-[var(--neon-blue)]"; // Partial selection visual
            else if (isDimmed) headerClass += "opacity-40 hover:opacity-100 hover:bg-white/5";
            else headerClass += "hover:bg-white/10 bg-white/5 border border-white/5";

            // Sub-Types HTML
            let subHtml = '';
            if (isExpanded) {
                const sortedTypes = Object.entries(matrix[cat].types).sort((a, b) => b[1] - a[1]);
                subHtml = `<div class="mt-1 ml-4 pl-2 space-y-0.5 border-l border-white/10">`;
                subHtml += sortedTypes.map(([typeName, typeCount]) => {
                    const isTypeSel = selected.includes(typeName);
                    let typeClass = "flex justify-between text-xs py-1 px-2 rounded cursor-pointer transition ";
                    typeClass += isTypeSel ? "text-white bg-white/10" : "text-gray-400 hover:text-gray-300 hover:bg-white/5";

                    return `
                        <div onclick="window.app.toggleActionFilter('${typeName}', event)" class="${typeClass}">
                            <span>${typeName}</span>
                            <span class="font-mono text-gray-600 text-[10px]">${typeCount}</span>
                        </div>
                    `;
                }).join('');
                subHtml += `</div>`;
            }

            return `
                <div class="mb-1">
                    <!-- Header -->
                    <div class="${headerClass}">
                        <div class="flex items-center gap-2 flex-1" onclick="window.app.toggleCategoryExpansion('${cat}')">
                            <div class="w-3 h-3 rounded shadow-sm border border-white/10" style="background:${color}"></div>
                            <span class="text-xs font-bold text-gray-200">${cat}</span>
                        </div>
                        <div class="flex items-center gap-2">
                             <div onclick="window.app.toggleActionFilter('${cat}', event)" class="cursor-pointer p-1 hover:bg-white/10 rounded" title="Filtrar Categoria">
                                <span class="text-[10px] font-mono text-gray-500 bg-black/40 px-2 py-0.5 rounded border border-white/5">${count}</span>
                             </div>
                             <i data-lucide="${isExpanded ? 'chevron-up' : 'chevron-down'}" class="w-3 h-3 text-gray-600 cursor-pointer" onclick="window.app.toggleCategoryExpansion('${cat}')"></i>
                        </div>
                    </div>
                    <!-- Body -->
                    ${subHtml}
                </div>
            `;
        }).join('');

        listContainer.innerHTML = html;
        if (typeof lucide !== 'undefined') lucide.createIcons();
    },

    toggleCategoryExpansion: function (cat) {
        if (!this.state.expandedCategories) this.state.expandedCategories = new Set();
        if (this.state.expandedCategories.has(cat)) this.state.expandedCategories.delete(cat);
        else this.state.expandedCategories.add(cat);
        this._renderLegendList();
    },

    toggleActionFilter: function (act, evt) {
        const selected = this.state.filters.selectedActions;
        const idx = selected.indexOf(act);
        const isCat = ACTION_TAXONOMY[act] !== undefined; // Check if string is a Category Key

        // Logic:
        // 1. If Selecting a Category, we should probably Clear specific types specific to that category?
        //    Actually, simpler: if Multi-select (Ctrl), just toggle.
        //    If Single select: Focus only this.

        if (evt && (evt.ctrlKey || evt.metaKey)) {
            // Multi-select Mode
            if (idx >= 0) selected.splice(idx, 1);
            else selected.push(act);
        } else {
            // Single Select / Toggle Focus
            if (selected.length === 1 && selected[0] === act) {
                this.state.filters.selectedActions = []; // Toggle Off
            } else {
                this.state.filters.selectedActions = [act]; // Focus
            }
        }
        this._refreshApp();
    },

    resetActionFilter: function () {
        this.state.filters.selectedActions = [];
        this._refreshApp();
    },

    resetFilters: function () {
        this.state.filters = { team: null, player: null, action: null, period: 'all', timeMin: 0, timeMax: 120, selectedActions: [] };
        this._refreshApp();
    },

    // DEBUG: Call this to see what actions are in the file
    _logUniqueActions: function () {
        if (!this.data.rawInstances) return;
        const acts = [...new Set(this.data.rawInstances.map(e => e.actionType))].sort();
        console.table(acts);
        alert("Ações encontradas (ver console F12 para lista completa):\n" + acts.slice(0, 10).join("\n") + "\n...");
    },

    // HEURISTIC: Guess Formation (First 11 Unique Players)
    _inferFormation: function (teamName) {
        const teamEvs = this.data.rawInstances.filter(e => e.team === teamName && e.half === '1').sort((a, b) => a.start - b.start);
        const starters = new Set();
        for (let e of teamEvs) {
            starters.add(e.player);
            if (starters.size >= 11) break;
        }
        return [...starters];
    },

    _renderSidebarFilters: function () {
        const validData = this.data.rawInstances.filter(e => !e.invalid_position);
        const teams = [...new Set(validData.map(e => e.team))].sort();
        const displayTeams = (teams.length > 1) ? teams.filter(t => t !== "Time Desconhecido") : teams;

        const tContainer = document.getElementById('filter-team-container');
        if (tContainer) {
            tContainer.innerHTML = displayTeams.map(t => `
                <label class="flex items-center gap-2 cursor-pointer group">
                    <input type="radio" name="filter-team" value="${t}" 
                        ${this.state.filters.team === t ? 'checked' : ''}
                        onclick="window.app.setFilter('team', '${t}')"
                        class="form-radio text-[var(--neon-blue)] bg-white/10 border-white/20 focus:ring-[var(--neon-blue)] focus:ring-offset-0 w-3 h-3">
                    <span class="text-xs text-gray-300 group-hover:text-white transition">${t}</span>
                </label>
            `).join('');
        }

        const pContainer = document.getElementById('filter-player-container');
        if (pContainer) {
            let pData = validData;
            if (this.state.filters.team) pData = pData.filter(e => e.team === this.state.filters.team);

            // Get unique players with number
            const uniquePlayers = new Map();
            pData.forEach(e => {
                if (!uniquePlayers.has(e.player)) {
                    uniquePlayers.set(e.player, { name: e.player, number: e.playerNumber });
                }
            });

            // Sort: Number ASC, then Name ASC
            const sortedPlayers = Array.from(uniquePlayers.values()).sort((a, b) => {
                if (a.number !== null && b.number !== null) return a.number - b.number;
                if (a.number !== null) return -1; // Number comes first
                if (b.number !== null) return 1;
                return a.name.localeCompare(b.name);
            });

            pContainer.innerHTML = sortedPlayers.map(p => {
                const label = p.number !== null ? `<span class="font-mono text-[var(--neon-blue)] font-bold w-5 text-right inline-block mr-2">${p.number}</span>${p.name}` : p.name;
                return `
                <label class="flex items-center gap-2 cursor-pointer group">
                    <input type="radio" name="filter-player" value="${p.name}" 
                        ${this.state.filters.player === p.name ? 'checked' : ''}
                        onclick="window.app.setFilter('player', '${p.name}')"
                        class="form-radio text-[var(--neon-blue)] bg-white/10 border-white/20 focus:ring-[var(--neon-blue)] focus:ring-offset-0 w-3 h-3">
                    <span class="text-xs text-gray-300 group-hover:text-white transition truncate">${label}</span>
                </label>
            `}).join('');
        }
    },

    toggleFormationMode: function () {
        const current = this.state.filters.formationMode;
        const next = current === 'offensive' ? 'defensive' : 'offensive'; // Logic: Offensive = "Com Bola", Defensive = "Sem Bola"
        this.state.filters.formationMode = next;

        // Update UI
        const btn = document.getElementById('btn-formation-mode');
        const indic = document.getElementById('mode-indicator');
        const label = document.getElementById('mode-label');
        const tooltip = document.getElementById('mode-tooltip-text');

        if (next === 'offensive') {
            indic.className = "w-2 h-2 rounded-full bg-[var(--neon-blue)] transition-colors";
            label.textContent = "COM BOLA";
            label.className = "text-[10px] font-bold text-gray-300 group-hover:text-white transition";
            if (tooltip) tooltip.textContent = "Considera todas as ações (Ofensivas e Defensivas)";
        } else {
            indic.className = "w-2 h-2 rounded-full bg-red-500 transition-colors shadow-[0_0_8px_rgba(239,68,68,0.8)]";
            label.textContent = "SEM BOLA"; // Defensive
            label.className = "text-[10px] font-bold text-red-400 group-hover:text-white transition";
            if (tooltip) tooltip.textContent = "Apenas ações defensivas (Desarmes, Faltas, Cortes...)";
        }

        // Re-render Formations
        if (this.state.filters.teamA) this._renderFormationMiniMap(this.state.filters.teamA, 'mini-pitch-a', 'formation-label-a', 'container-mini-pitch-a', '#34d399');
        if (this.state.filters.teamB) this._renderFormationMiniMap(this.state.filters.teamB, 'mini-pitch-b', 'formation-label-b', 'container-mini-pitch-b', '#a78bfa');
    },

    setPosMode: function (mode) {
        if (this.state.filters.posMode === mode) return;
        this.state.filters.posMode = mode;

        // Update Buttons
        const btnMed = document.getElementById('btn-calc-median');
        const btnMean = document.getElementById('btn-calc-mean');

        if (mode === 'median') {
            btnMed.className = "px-3 py-1 text-[9px] font-bold text-black bg-[var(--neon-blue)] rounded shadow-sm transition";
            btnMean.className = "px-3 py-1 text-[9px] font-medium text-gray-400 hover:text-white transition";
        } else {
            btnMed.className = "px-3 py-1 text-[9px] font-medium text-gray-400 hover:text-white transition";
            btnMean.className = "px-3 py-1 text-[9px] font-bold text-black bg-[var(--neon-blue)] rounded shadow-sm transition";
        }

        // Re-render Formations
        if (this.state.filters.teamA) this._renderFormationMiniMap(this.state.filters.teamA, 'mini-pitch-a', 'formation-label-a', 'container-mini-pitch-a', '#34d399');
        if (this.state.filters.teamB) this._renderFormationMiniMap(this.state.filters.teamB, 'mini-pitch-b', 'formation-label-b', 'container-mini-pitch-b', '#a78bfa');
    },

    setFilter: function (key, val) {
        if (this.state.filters[key] === val) this.state.filters[key] = null;
        else this.state.filters[key] = val;
        if (key === 'team') this.state.filters.player = null;
        this._refreshApp();
    },

    setPeriod: function (p) {
        this.state.filters.period = p;

        // Sync Slider
        const minInput = document.getElementById('time-min');
        const maxInput = document.getElementById('time-max');
        const valDisplay = document.getElementById('time-val-display');
        const bar = document.getElementById('slider-range-bar');

        if (minInput && maxInput) {
            if (p === '1') {
                this.state.filters.timeMin = 0;
                this.state.filters.timeMax = 45;
            } else if (p === '2') {
                this.state.filters.timeMin = 45;
                this.state.filters.timeMax = 120;
            } else {
                this.state.filters.timeMin = 0;
                this.state.filters.timeMax = 120;
            }

            minInput.value = this.state.filters.timeMin;
            maxInput.value = this.state.filters.timeMax;

            if (valDisplay) valDisplay.textContent = `${this.state.filters.timeMin}' - ${this.state.filters.timeMax}'`;
            if (bar) {
                const p1 = (this.state.filters.timeMin / 120) * 100;
                const p2 = (this.state.filters.timeMax / 120) * 100;
                bar.style.left = `${p1}%`;
                bar.style.width = `${p2 - p1}%`;
            }
        }

        ['all', '1', '2'].forEach(id => {
            const btn = document.getElementById(`btn-period-${id}`);
            if (btn) {
                btn.className = (id === p)
                    ? "px-3 py-1.5 text-xs font-bold bg-white text-black rounded shadow" // Active
                    : "px-3 py-1.5 text-xs font-medium bg-black/40 text-gray-400 border border-white/10 rounded hover:text-white"; // Inactive
            }
        });
        this._refreshApp();
    },

    _renderInterface: function () {
        const validData = this.data.rawInstances.filter(e => !e.invalid_position);
        const reportTeamSel = document.getElementById('report-select-team');
        const teams = [...new Set(validData.map(e => e.team))].sort();
        if (reportTeamSel && reportTeamSel.options.length !== teams.length) {
            reportTeamSel.innerHTML = teams.map(t => `<option value="${t}">${t}</option>`).join('');
            reportTeamSel.value = this.state.report.selectedTeam || teams[0];
            this.updateReportPlayerList();
        }
    },
    updateReportPlayerList: function () {
        const team = document.getElementById('report-select-team').value;
        this.state.report.selectedTeam = team;
        const playerSel = document.getElementById('report-select-player');

        const validData = this.data.rawInstances.filter(e => !e.invalid_position);
        const players = [...new Set(validData.filter(e => e.team === team && !e.player.includes("Genérico")).map(e => e.player))].sort();

        playerSel.innerHTML = players.map(p => `<option value="${p}">${p}</option>`).join('');
        if (!players.includes(this.state.report.selectedPlayer)) {
            this.state.report.selectedPlayer = players[0];
        }
        this.renderPlayerReport();
    },

    _updateTelemetry: function () {
        // ... (Telemetry Log)
    },

    _refreshApp: function () {
        if (this.data.rawInstances.length === 0) return;

        // Auto-select team logic
        const validData = this.data.rawInstances.filter(e => !e.invalid_position);
        const teams = [...new Set(validData.map(e => e.team))];
        if (!this.state.filters.team && teams.length) this.state.filters.team = teams[0];
        if (!this.state.report.selectedTeam) this.state.report.selectedTeam = teams[0];

        this._renderInterface();
        this._renderSidebarFilters();
        this._renderLegend();
        this._renderMatchStats(); // V26: Update Stats Panel

        this.setMode(this.state.mode);
    },

    setMode: function (m) {
        logToScreen(`Switching Mode to: ${m}`);
        this.state.mode = m;
        document.querySelectorAll('main > div').forEach(d => d.classList.add('hidden'));
        document.getElementById(`view-${m}`).classList.remove('hidden');

        document.querySelectorAll('header nav button').forEach(b => {
            // Reset styling
            b.className = "px-5 py-2 text-xs font-medium rounded-full bg-white/5 text-gray-300 border border-white/5 hover:bg-white/10";
        });
        const btn = document.getElementById(`btn-mode-${m}`);
        if (btn) btn.className = "px-5 py-2 text-xs font-bold rounded-full bg-[var(--neon-blue)] text-black shadow-[0_0_15px_rgba(6,182,212,0.4)] border-none";

        requestAnimationFrame(() => {
            this.resizeAll();
            if (m === 'tactical') {
                this._renderTactical();
                this._renderMatchStats(); // V26: Render Stats Panel
            }
            if (m === 'network_dual') this.renderDualNetwork();
            if (m === 'player_report') this.renderPlayerReport();
            if (m === 'analyst') this._renderAnalystPanel(); // V26: Render Analyst Panel
        });
    },

    // V26: Match Stats Panel Logic
    _renderMatchStats: function () {
        const container = document.getElementById('match-stats-content');
        if (!container) return;

        // Get Teams
        const validData = this.data.rawInstances.filter(e => !e.invalid_position);
        if (validData.length === 0) {
            container.innerHTML = '<div class="text-center text-gray-500 text-xs py-10 flex flex-col items-center gap-2"><i data-lucide="activity" class="w-6 h-6 opacity-20"></i><span>Sem dados...</span></div>';
            return;
        }

        const teams = [...new Set(validData.map(e => e.team))].sort();
        const teamA = teams[0] || "Time A";
        const teamB = teams[1] || "Time B";

        // Fix: Save to state for slider interaction
        this.state.filters.teamA = teamA;
        this.state.filters.teamB = teamB;

        // Helper to count metrics
        const countMetric = (team, filterFn) => {
            return validData.filter(e => e.team === team && filterFn(e)).length;
        };

        // Metrics Definitions (Portuguese Mappings)
        const has = (e, terms) => terms.some(t => e.actionType.toLowerCase().includes(t.toLowerCase()));

        const metrics = [
            { label: 'Gols', fn: e => has(e, ['Gol', 'Goal']) },
            { label: 'Chances', fn: e => has(e, ['Finaliza', 'Chute', 'Remate', 'Shot']) },
            { label: 'Faltas', fn: e => has(e, ['Falta', 'Foul']) },
            { label: 'Amarelos', fn: e => has(e, ['Amarelo', 'Yellow']) },
            { label: 'Escanteios', fn: e => has(e, ['Escanteio', 'Canto', 'Corner']) },
            { label: 'Chutes no Gol', fn: e => has(e, ['No Gol', 'On Target']) || (has(e, ['Finaliza', 'Chute']) && has(e, ['Gol'])) },
            { label: 'Final 3rd', fn: e => e.pos_x >= 70 },
            { label: 'Na Área', fn: e => e.pos_x >= 88.5 && e.pos_y >= 13.84 && e.pos_y <= 54.16 },
            { label: 'Perdas', fn: e => has(e, ['Perd', 'Loss', 'Dispossessed', 'Errado', 'Incompleto']) }
        ];

        // Header with Team Names
        let html = `
            <div class="flex justify-between items-center mb-4 px-2">
                <div class="flex flex-col items-center gap-1 w-1/3">
                    <div class="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-[8px] border border-white/20 shadow-lg font-bold text-white">
                        ${teamA.substring(0, 3).toUpperCase()}
                    </div>
                    <span class="text-[9px] font-bold text-center leading-tight text-gray-400 mt-1">${teamA}</span>
                </div>
                <div class="flex flex-col items-center gap-0 w-1/3">
                    <span class="text-[8px] uppercase text-gray-600 font-bold tracking-widest mb-1">Estatísticas</span>
                    <div class="text-xl font-mono font-bold text-white tracking-widest bg-white/5 px-2 py-0.5 rounded border border-white/5">
                        ${countMetric(teamA, e => has(e, ['Gol', 'Goal']))} - ${countMetric(teamB, e => has(e, ['Gol', 'Goal']))}
                    </div>
                </div>
                <div class="flex flex-col items-center gap-1 w-1/3">
                    <div class="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-[8px] border border-white/20 shadow-lg font-bold text-white">
                         ${teamB.substring(0, 3).toUpperCase()}
                    </div>
                    <span class="text-[9px] font-bold text-center leading-tight text-gray-400 mt-1">${teamB}</span>
                </div>
            </div>
            <div class="space-y-3">
        `;

        // Render Bars
        metrics.forEach(m => {
            let valA = countMetric(teamA, m.fn);
            let valB = countMetric(teamB, m.fn);
            let total = valA + valB;
            let perA = total === 0 ? 50 : (valA / total) * 100;
            let perB = total === 0 ? 50 : (valB / total) * 100;

            html += `
                <div class="group">
                    <div class="flex justify-between text-[10px] text-gray-500 mb-1 px-1">
                        <span class="font-mono text-[var(--neon-blue)] font-bold">${valA}</span>
                        <span class="uppercase tracking-wider font-bold text-[8px] group-hover:text-white transition">${m.label}</span>
                        <span class="font-mono text-purple-400 font-bold">${valB}</span>
                    </div>
                    <div class="flex h-1 w-full bg-white/5 rounded-full overflow-hidden relative">
                         <div style="width: ${perA}%" class="h-full bg-[var(--neon-blue)] opacity-60 group-hover:opacity-100 transition-all duration-300"></div>
                         <div class="w-px h-full bg-black/50 z-10"></div>
                         <div style="width: ${perB}%" class="h-full bg-purple-500 opacity-60 group-hover:opacity-100 transition-all duration-300"></div>
                    </div>
                </div>
            `;
        });

        html += '</div>';
        container.innerHTML = html;
        if (window.lucide) window.lucide.createIcons();

        // V27: Render Formation Mini-Maps
        setTimeout(() => {
            this._renderFormationMiniMap(teamA, 'mini-pitch-a', 'formation-label-a', 'container-mini-pitch-a', '#34d399'); // Emerald
            this._renderFormationMiniMap(teamB, 'mini-pitch-b', 'formation-label-b', 'container-mini-pitch-b', '#a78bfa'); // Purple
        }, 100);
    },

    // V26: Analyst Panel - Comprehensive Metrics
    _renderAnalystPanel: function () {
        const container = document.getElementById('analyst-view-content');
        if (!container) return;

        const validData = this.data.rawInstances.filter(e => !e.invalid_position);
        if (validData.length === 0) {
            container.innerHTML = '<div class="col-span-full text-center py-20 text-gray-500">Sem dados para exibir. Carregue os arquivos XML.</div>';
            return;
        }

        const teams = [...new Set(validData.map(e => e.team))].sort();
        const teamA = teams[0] || "Time A";
        const teamB = teams[1] || "Time B";

        // Helper: Count with filter
        const C = (t, fn) => validData.filter(e => e.team === t && fn(e)).length;
        // Helper: Format percentage
        const P = (val, total) => total === 0 ? '0%' : Math.round((val / total) * 100) + '%';
        const has = (e, terms) => terms.some(t => e.actionType.toLowerCase().includes(t.toLowerCase()));

        // --- METRICS ENGINE (UPDATED PORTUGUESE) ---
        const cards = [
            {
                title: "Resumo Geral",
                icon: "activity",
                metrics: [
                    { label: "Gols", fn: e => has(e, ['Gol', 'Goal']) },
                    { label: "Finalizações", fn: e => has(e, ['Finaliza', 'Chute', 'Shot']) },
                    { label: "No Alvo", fn: e => has(e, ['No Gol', 'Goal', 'Certo']) && has(e, ['Finaliza', 'Chute']) },
                    {
                        label: "Posse de Bola (Passes)", type: 'custom', calc: (t) => {
                            const passes = C(t, e => has(e, ['Pass']));
                            const totalPasses = C(teamA, e => has(e, ['Pass'])) + C(teamB, e => has(e, ['Pass']));
                            return P(passes, totalPasses);
                        }
                    },
                    { label: "Ações Totais", fn: e => true },
                    { label: "Ações Certas", fn: e => !has(e, ['Errado', 'Incompleto', 'Perd', 'Loss', 'Falha']) },
                    { label: "Faltas", fn: e => has(e, ['Falta', 'Foul']) },
                    { label: "Cartões Amarelos", fn: e => has(e, ['Amarelo', 'Yellow']) },
                    { label: "Escanteios", fn: e => has(e, ['Escanteio', 'Canto', 'Corner']) },
                ]
            },
            {
                title: "Passes & Construção",
                icon: "arrow-right",
                metrics: [
                    { label: "Passes Totais", fn: e => has(e, ['Pass']) },
                    { label: "Passes Precisos", fn: e => has(e, ['Pass']) && has(e, ['Certo', 'Preciso', 'Complete']) && !has(e, ['Impreciso', 'Errado']) },
                    { label: "Passes Incompletos", fn: e => has(e, ['Pass']) && has(e, ['Errado', 'Incompleto', 'Impreciso']) },
                    { label: "Cruzamentos", fn: e => has(e, ['Cruzamento', 'Cross']) },
                    { label: "Passes Progressivos", fn: e => has(e, ['Progressi']) },
                    { label: "Passes Longos", fn: e => has(e, ['Longo', 'Long']) },
                    { label: "Passes na Área", fn: e => has(e, ['Pass']) && e.pos_x >= 88.5 && e.pos_y >= 13.84 && e.pos_y <= 54.16 }
                ]
            },
            {
                title: "Defesa & Pressão",
                icon: "shield",
                metrics: [
                    { label: "Duelos Defensivos", fn: e => has(e, ['Duelo', 'Duel', 'Desafio']) && !has(e, ['Aéreo']) },
                    { label: "Duelos Aéreos", fn: e => has(e, ['Aéreo', 'Aerial']) },
                    { label: "Desarmes", fn: e => has(e, ['Desarme', 'Tackle']) },
                    { label: "Interceptações", fn: e => has(e, ['Intercept']) },
                    { label: "Bolas Recuperadas", fn: e => has(e, ['Recupera', 'Recovery']) },
                    { label: "Cortes / Bloqueios", fn: e => has(e, ['Corte', 'Block', 'Afast']) }
                ]
            },
            {
                title: "Ataque & Dribles",
                icon: "zap",
                metrics: [
                    { label: "Dribles", fn: e => has(e, ['Drible', 'Dribble', '1x1']) },
                    { label: "Dribles Certos", fn: e => has(e, ['Drible', 'Dribble']) && !has(e, ['Perdid', 'Errado']) },
                    { label: "Entradas Terço Final", fn: e => e.pos_x >= 70 },
                    { label: "Perdas de Bola", fn: e => has(e, ['Perd', 'Loss', 'Dispossessed']) },
                    { label: "Impedimentos", fn: e => has(e, ['Impedimento', 'Offside']) }
                ]
            },
            {
                title: "Goleiros & Saída",
                icon: "target",
                metrics: [
                    { label: "Tiros de Meta", fn: e => has(e, ['Tiro de Meta', 'Goal Kick']) },
                    { label: "Defesas", fn: e => has(e, ['Defesa', 'Save']) },
                    { label: "Saídas do Gol", fn: e => has(e, ['Sai', 'Punch', 'Claim']) }
                ]
            }
        ];

        // Render HTML
        let html = '';
        cards.forEach(card => {
            let rows = '';
            card.metrics.forEach(m => {
                let vA, vB;

                if (m.type === 'custom') {
                    vA = m.calc(teamA);
                    vB = m.calc(teamB);
                } else {
                    vA = C(teamA, m.fn);
                    vB = C(teamB, m.fn);
                }

                // Parse for progress bar (remove % if needed)
                let numA = parseInt(vA) || 0;
                let numB = parseInt(vB) || 0;
                let total = numA + numB;
                let perA = total === 0 ? 50 : (numA / total) * 100;
                let perB = total === 0 ? 50 : (numB / total) * 100;

                rows += `
                    <div class="group">
                        <div class="flex justify-between text-[11px] text-gray-400 mb-1 px-1">
                            <span class="font-mono font-bold text-[var(--neon-blue)]">${vA}</span>
                            <span class="uppercase tracking-wider font-semibold text-[9px] group-hover:text-white transition">${m.label}</span>
                            <span class="font-mono font-bold text-purple-400">${vB}</span>
                        </div>
                        <div class="flex h-1.5 w-full bg-black/40 rounded-full overflow-hidden relative">
                                <div style="width: ${perA}%" class="h-full bg-[var(--neon-blue)] opacity-60 group-hover:opacity-100 transition-all"></div>
                                <div class="w-px h-full bg-black/50"></div>
                                <div style="width: ${perB}%" class="h-full bg-purple-500 opacity-60 group-hover:opacity-100 transition-all"></div>
                        </div>
                    </div>
                `;
            });

            html += `
                <div class="glass-card rounded-xl p-0 overflow-hidden border border-white/10 flex flex-col">
                    <div class="p-3 border-b border-white/10 bg-white/5 flex items-center gap-2">
                        <i data-lucide="${card.icon}" class="w-4 h-4 text-[#D4AF37]"></i>
                        <h3 class="text-xs font-bold uppercase tracking-wider text-white">${card.title}</h3>
                    </div>
                    <div class="p-4 space-y-4 flex-1 bg-black/20">
                        <!-- Header Comparison Small -->
                        <div class="flex justify-between items-center mb-2 opacity-50 text-[9px]">
                             <span>${teamA.substring(0, 3).toUpperCase()}</span>
                             <span>${teamB.substring(0, 3).toUpperCase()}</span>
                        </div>
                        ${rows}
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
        if (window.lucide) window.lucide.createIcons();
    },




    // V23 Robust Parser (Reused)
    parseEvents: function (text) {
        // Simple XML Parser for raw 'instance' tags
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(text, "text/xml");
        const instances = xmlDoc.getElementsByTagName("instance");

        const events = [];

        const getTag = (node, tag) => {
            for (let c of node.children) {
                if (c.tagName.toLowerCase() === tag.toLowerCase()) return c.textContent.trim();
            }
            return null;
        };

        const getLabel = (node, groupTarget) => {
            const labels = node.getElementsByTagName("label");
            for (let l of labels) {
                const g = getTag(l, "group");
                const t = getTag(l, "text");
                if (g && t && g.toLowerCase() === groupTarget.toLowerCase()) return t.trim();
            }
            return null;
        };

        const normalizeTeam = (t) => t ? t.replace(/\s*\(\d+\)$/, '').trim() : "Time Desconhecido";

        for (let i = 0; i < instances.length; i++) {
            const node = instances[i];
            const code = getTag(node, "code") || "Evt";
            const start = parseFloat(getTag(node, "start")) || 0;
            const end = parseFloat(getTag(node, "end")) || 0;

            const rawTeam = getLabel(node, "Team") || getLabel(node, "Equipe");
            const team = normalizeTeam(rawTeam);
            let rawHalf = getLabel(node, "Half") || getLabel(node, "Period") || "1";
            let half = rawHalf.toString().includes('2') ? '2' : '1';

            let rawX = getLabel(node, "pos_x") || getLabel(node, "x") || node.getAttribute("pos_x");
            let rawY = getLabel(node, "pos_y") || getLabel(node, "y") || node.getAttribute("pos_y");

            let px = parseFloat(rawX);
            let py = parseFloat(rawY);
            let invalid = false;

            if (isNaN(px) || isNaN(py)) { invalid = true; px = 52.5; py = 34; }
            // REMOVED: Ingestion-level flip px = 105 - px; py = 68 - py; which was causing regressions

            let player = "Genérico";
            let type = code;
            let playerNumber = null;

            if (code.includes(' - ')) {
                const parts = code.split(' - ');
                type = parts[parts.length - 1].trim();
                const plyPart = parts[0];

                // Extract number
                const numMatch = plyPart.match(/^(\d+)\.\s*/);
                if (numMatch) playerNumber = parseInt(numMatch[1]);

                let pClean = plyPart.replace(/^\d+\.\s*/, '');
                pClean = pClean.replace(/\s*\(\d+\)$/, '');
                if (pClean) player = pClean.trim();
            }

            // V28: Normalize Action
            const norm = _normalizeAction(type);

            events.push({
                start, end,
                pos_x: px, pos_y: py,
                player, team,
                playerNumber,
                actionType: type, // Keep raw type for display
                normalizedAction: norm, // { category, type }
                half,
                invalid_position: invalid
            });
        }
        // V29: Fix GK Coordinates (Saves often recorded at opponent goal X=100)
        this._fixGKCoordinates(events);

        return events;
    },

    getVisibleEvents: function () {
        let evs = this.data.rawInstances.filter(e => !e.invalid_position);

        if (this.state.filters.period !== 'all') evs = evs.filter(e => e.half === this.state.filters.period);
        if (this.state.filters.team) evs = evs.filter(e => e.team === this.state.filters.team);
        if (this.state.filters.player) evs = evs.filter(e => e.player === this.state.filters.player);

        // V29: Selected Actions Filter (Category OR Specific Type)
        // Checks if the event's Category is selected OR if its specific Type is selected.
        if (this.state.filters.selectedActions.length > 0) {
            evs = evs.filter(e =>
                this.state.filters.selectedActions.includes(e.normalizedAction.category) ||
                this.state.filters.selectedActions.includes(e.actionType)
            );
        }

        // Time Slider
        evs = evs.filter(e => {
            const m = e.start / 60;
            return m >= this.state.filters.timeMin && m <= this.state.filters.timeMax;
        });

        return evs;
    },

    _renderTactical: function () {
        if (!this.renderer) return;
        const r = this.renderer;
        r.drawPitch();

        // V29: Attack Direction Indicator (User Request)
        // Draw Arrow -> Bottom of pitch
        const ctx = r.ctx;
        const width = r.width;
        const height = r.height;

        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 2;

        // Arrow Line (Centered horizontally, near bottom)
        const arrowY = height - 20;
        const arrowStart = width * 0.3;
        const arrowEnd = width * 0.7;

        ctx.beginPath();
        ctx.moveTo(arrowStart, arrowY);
        ctx.lineTo(arrowEnd, arrowY);
        ctx.stroke();

        // Arrow Head
        ctx.beginPath();
        ctx.moveTo(arrowEnd, arrowY);
        ctx.lineTo(arrowEnd - 10, arrowY - 5);
        ctx.lineTo(arrowEnd - 10, arrowY + 5);
        ctx.fill();

        // Text "ATAQUE"
        ctx.font = "10px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("SENTIDO DO ATAQUE", width / 2, arrowY - 8);
        ctx.restore();

        const displayEvs = this.getVisibleEvents().slice(0, 3000);
        displayEvs.forEach(e => {
            const pos = r.getCanvasCoords(e);

            // V28: Color by Category
            const cat = e.normalizedAction.category;
            const col = this.actionColorMap[cat] || '#9ca3af'; // Gray fallback

            r.drawNodeShape(pos.cx, pos.cy, col, 6, 'circle');
        });

        // Always re-render Legend to update counts
        this._renderLegend();
    },

    _handleTacticalHover: function (e) {
        if (!this.renderer) return;
        const r = this.renderer;
        const rect = r.canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;

        let found = null;
        let minDist = 10 * r.scale;
        const searchSet = this.getVisibleEvents().slice(0, 3000);

        for (const evt of searchSet) {
            const pos = r.getCanvasCoords(evt);
            const dx = pos.cx - mx;
            const dy = pos.cy - my;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < minDist) { found = evt; minDist = dist; }
        }

        const tt = document.getElementById('tactical-tooltip');
        if (found && tt) {
            tt.style.display = 'block';
            tt.style.left = (e.clientX + 10) + 'px';
            tt.style.top = (e.clientY + 10) + 'px';

            // V28: Richer Tooltip
            const cat = found.normalizedAction.category;
            const type = found.normalizedAction.type;
            const col = this.actionColorMap[cat] || '#fff';

            tt.innerHTML = `
                <div class="flex items-center gap-2 mb-1">
                    <span class="font-bold text-[#D4AF37]">${found.player}</span>
                    <span class="text-[9px] bg-white/10 px-1 rounded text-gray-400">${(found.start / 60).toFixed(1)}'</span>
                </div>
                <div class="flex items-center gap-2">
                    <div class="w-2 h-2 rounded-full" style="background:${col}"></div>
                    <div class="text-xs text-white">${type}</div>
                </div>
                <div class="text-[9px] text-gray-500 mt-0.5">${found.actionType}</div>
            `;
        } else if (tt) { tt.style.display = 'none'; }
    },

    // Fix for "Teleporting Goalkeeper"
    _fixGKCoordinates: function (events) {
        // 1. Identify Goalkeepers by typical GK actions or Position (Passes < 20m)
        const playerX = {};
        events.forEach(e => {
            if (!playerX[e.player]) playerX[e.player] = { sum: 0, count: 0, isGK: false, name: e.player };
            if (e.normalizedAction.category === 'Passes') {
                playerX[e.player].sum += e.pos_x;
                playerX[e.player].count++;
            }
            if (e.normalizedAction.category === 'Goleiro') {
                playerX[e.player].isGK = true;
            }
        });

        const gks = Object.values(playerX).filter(p => p.isGK || (p.count > 5 && (p.sum / p.count < 15 || p.sum / p.count > 90)));

        gks.forEach(gk => {
            const avgX = gk.count > 0 ? gk.sum / gk.count : 0;
            const mainSide = avgX < 50 ? 'left' : 'right'; // Usually 'left' (0-20) if normalized

            // Actions that are often inverted in data (Saves, Goals Conceded)
            const invertActions = ['Defesas', 'Gols sofridos', 'Chutes/gol', 'Chutes de curta distância no gol', 'Goleiro', 'Save', 'Goal Conceded'];

            events.forEach(e => {
                if (e.player !== gk.name) return;

                // If event position is "Far" from main side (> 60m difference)
                // And it's a defensive action or generic GK action
                // FLIP IT.
                const isFar = (mainSide === 'left' && e.pos_x > 70) || (mainSide === 'right' && e.pos_x < 35);
                const isSuspect = invertActions.some(k => e.actionType.includes(k) || e.normalizedAction.category === 'Goleiro');

                if (isFar && isSuspect) {
                    e.pos_x = 105 - e.pos_x;
                    e.pos_y = 68 - e.pos_y;
                }
            });
        });
    },

    // V29: Identify GK for a team (Lazy Cache)
    _identifyTeamGK: function (teamName) {
        if (!this._teamGKs) this._teamGKs = {};
        if (this._teamGKs[teamName]) return this._teamGKs[teamName];

        // Scan raw instances for this team
        const candidates = {};
        this.data.rawInstances.forEach(e => {
            if (e.team !== teamName) return;
            if (e.normalizedAction.category === 'Goleiro' || ['Defesas', 'Tiros de meta', 'Saídas do gol', 'Save', 'Goal Kick'].some(k => e.actionType.includes(k))) {
                candidates[e.player] = (candidates[e.player] || 0) + 1;
            }
        });

        // Return player with most GK actions
        let best = null, max = 0;
        Object.entries(candidates).forEach(([name, count]) => {
            if (count > max) { max = count; best = name; }
        });

        this._teamGKs[teamName] = best;
        return best;
    },

    // V27: Dynamic Formation Inference with Start-Persistence
    // V27: Dynamic Formation Inference with Look-Ahead Window (Playback Style)
    _calculateAveragePositions: function (teamName, options = {}) {
        if (!this.data.rawInstances) return [];

        const mode = options.mode || 'collective';
        const gkName = this._identifyTeamGK(teamName); // Identify GK for this team

        // 1. Get Time Window
        let t0 = 0;
        let t1 = 150 * 60;

        if (!options.fullMatch) {
            t0 = Math.max(0, parseInt(this.state.filters.timeMin || 0) * 60);
            t1 = Math.min(150 * 60, parseInt(this.state.filters.timeMax || 150) * 60);

            // Tactical Mode logic (re-implement window look-ahead if range is narrow)
            if (mode === 'tactical') {
                const rangeMin = (t1 - t0) / 60;
                if (rangeMin < 2) {
                    // If it's a "playback" style narrow window, look ahead 2.5 minutes
                    t1 = t0 + 150;
                }
            }
        }

        // 2. Simple Passthrough (Data is already normalized per team: 0=Def, 100=Att)
        // V29: Removed aggressive flipping detailed in previous iterations as tracking data is pre-normalized.
        const windowEvents = [];
        this.data.rawInstances.forEach(e => {
            if (e.team !== teamName || e.invalid_position) return;
            if (e.start < t0 || e.start > t1) return;

            // Defensive Mode Filter
            if (this.state.filters.formationMode === 'defensive') {
                // V29: Include 'Goleiro' category OR if it's the identified GK
                const isDef = ['Defesa', 'Disciplina', 'Goleiro'].includes(e.normalizedAction.category)
                    || ['Perdas', 'Bloqueio', 'Desarme'].some(k => e.actionType.includes(k));

                // FORCE SHOW GK even if action is "Pass" (Offensive)
                if (!isDef && e.player !== gkName) return;
            } else {
                // Offensive Mode (Default): Show all or just offensive? Currently formation toggle says "Com Bola" (All) vs "Sem Bola" (Defensive).
                // "Com Bola" usually implies possession actions, but typically formations are calculated on key events. 
                // Let's keep all events for "Com Bola" mode to get average position.
            }

            // V29: No Flipping. Trust the XML (Sanchez/Henderson both at X~15 in 2nd half implies relative coords).
            windowEvents.push(e);
        });

        // 3. Group by player
        const playerCounts = {};
        windowEvents.forEach(e => {
            let key = e.playerNumber !== null ? `Num_${e.playerNumber}` : e.player.trim();
            if (!playerCounts[key]) {
                playerCounts[key] = { xList: [], yList: [], count: 0, name: e.player, number: e.playerNumber };
            }
            playerCounts[key].count++;
            playerCounts[key].xList.push(e.pos_x);
            playerCounts[key].yList.push(e.pos_y);
        });

        let candidates = Object.values(playerCounts);

        // Tactical Mode: Sort by count and limit to 11 most active (heuristic for starters)
        if (mode === 'tactical') {
            candidates.sort((a, b) => b.count - a.count);
            candidates = candidates.slice(0, 11);
        }

        const posMode = this.state.filters.posMode || 'median';

        // 4. Calculate Positions
        let results = candidates.map(p => {
            let x, y;
            if (posMode === 'median') {
                p.xList.sort((a, b) => a - b);
                p.yList.sort((a, b) => a - b);
                const mid = Math.floor(p.xList.length / 2);
                x = p.xList[mid];
                y = p.yList[mid];
            } else {
                const sumX = p.xList.reduce((a, b) => a + b, 0);
                const sumY = p.yList.reduce((a, b) => a + b, 0);
                x = sumX / p.xList.length;
                y = sumY / p.yList.length;
            }

            return {
                name: p.name,
                x: x,
                y: y,
                count: p.count,
                number: p.number !== null ? p.number : (p.name.match(/^\d+/) ? p.name.match(/^\d+/)[0] : '?')
            };
        });

        // 5. Auto-Orientation: Ensure Left-to-Right Attack
        // Logic: Strict GK Anchor -> If GK is present, use his X. Else fall back to Deepest Unit.
        if (results.length > 0) {
            let shouldFlip = false;

            // Try to find the GK in the results
            const gkPlayer = results.find(p => p.name === gkName);

            if (gkPlayer) {
                // STRONG SIGNAL: If GK is > 50, strictly Flip.
                // Assuming pitch is 0-105. Mid is 52.5.
                if (gkPlayer.x > 50) {
                    shouldFlip = true;
                }
            } else {
                // Fallback: Use Deepest Player Heuristic (MinX)
                // If deepest player is > 45 (past defensive third), assume attacking Right (Defending Left? No).
                // If Defending Left (Goal at 0): Deepest ~ 10-20. MinX < 45. (No Flip).
                // If Defending Right (Goal at 105): Deepest ~ 80-90. MinX > 45. (Flip).
                const minX = Math.min(...results.map(p => p.x));
                const teamAvgX = results.reduce((a, b) => a + b.x, 0) / results.length;

                if (minX > 45) {
                    shouldFlip = true;
                } else if (teamAvgX > 52.5) {
                    shouldFlip = true;
                }
            }

            if (shouldFlip) {
                results.forEach(p => {
                    p.x = 105 - p.x;
                    p.y = 68 - p.y;
                });
            }
        }

        return results;
    },

    // V27: Helper to draw empty pitch with field markings (before data loads)
    _drawEmptyPitch: function (canvasId) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const w = canvas.width;
        const h = canvas.height;

        // Clear
        ctx.clearRect(0, 0, w, h);

        // Draw Mini Pitch (Simple Guidelines)
        ctx.strokeStyle = 'rgba(255,255,255,0.15)'; // Slightly brighter for empty state
        ctx.lineWidth = 1;
        ctx.strokeRect(0, 0, w, h); // Border
        ctx.beginPath();
        ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h); // Midfield
        ctx.stroke();

        ctx.strokeRect(0, h / 2 - h / 5, w / 6, h / 2.5); // Box Left
        ctx.strokeRect(w - w / 6, h / 2 - h / 5, w / 6, h / 2.5); // Box Right

        // Draw Center Circle
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, h / 6, 0, Math.PI * 2);
        ctx.stroke();

        // Draw "Aguardando Dados" message
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Aguardando Dados...', w / 2, h / 2);
    },


    // V29: Compactness Analysis (K-Means for 3 Lines: Def, Mid, Att)
    _calculateCompactnessKPIs: function (players) {
        // Filter out Goalkeeper (assuming lowest X or specific role if available, but here we rely on X)
        // Actually, _calculateAveragePositions already returns 'x' sorted? No.
        // Heuristic: Remove player with absolute lowest X if he is far behind? 
        // Or better: Remove players identified as GK in _fixGKCoordinates? 
        // Let's just use raw X. Usually GK is at ~10-15m. Defenders at 30+.
        // We can sort by X.

        let outfield = players.filter(p => true); // Copy
        outfield.sort((a, b) => a.x - b.x);

        // Remove GK: The player with lowest X, IF he is significantly behind the next player (e.g. > 15m gap)
        // OR if X < 15m (since normalized pitch is 0-105).
        if (outfield.length > 0 && outfield[0].x < 20) {
            outfield.shift(); // Remove likely GK
        }

        if (outfield.length < 3) return null; // Not enough data

        // 1D K-Means to find 3 Centroids (Def, Mid, Att)
        let centroids = [outfield[0].x, (outfield[0].x + outfield[outfield.length - 1].x) / 2, outfield[outfield.length - 1].x];

        for (let i = 0; i < 5; i++) { // 5 Iterations
            const clusters = [[], [], []];

            // Assign
            outfield.forEach(p => {
                const dists = centroids.map(c => Math.abs(p.x - c));
                const minIdx = dists.indexOf(Math.min(...dists));
                clusters[minIdx].push(p);
            });

            // Update
            centroids = clusters.map((cluster, idx) => {
                if (cluster.length === 0) return centroids[idx];
                const sum = cluster.reduce((a, b) => a + b.x, 0);
                return sum / cluster.length;
            });
        }

        const teamLength = outfield[outfield.length - 1].x - outfield[0].x;
        const width = Math.max(...outfield.map(p => p.y)) - Math.min(...outfield.map(p => p.y));

        return {
            lines: centroids.sort((a, b) => a - b), // [DefX, MidX, AttX]
            teamLength: teamLength,
            width: width,
            defMid: centroids[1] - centroids[0],
            midAtt: centroids[2] - centroids[1]
        };
    },

    _renderFormationMiniMap: function (teamName, canvasId, labelId, containerId, color) {
        // ... (Label & Clear Logic Existing) ...
        const label = document.getElementById(labelId);
        if (label) label.textContent = teamName || "Desconhecido";

        const cont = document.getElementById(containerId);
        if (cont) cont.style.opacity = '1';

        const canvas = document.getElementById(canvasId);
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const w = canvas.width;
        const h = canvas.height;

        // Clear
        ctx.clearRect(0, 0, w, h);

        // Draw Mini Pitch (Simple Guidelines)
        ctx.strokeStyle = 'rgba(255,255,255,0.1)';
        ctx.lineWidth = 1;
        ctx.strokeRect(0, 0, w, h); // Border
        ctx.beginPath();
        ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h); // Midfield
        ctx.stroke();

        ctx.strokeRect(0, h / 2 - h / 5, w / 6, h / 2.5); // Box Left
        ctx.strokeRect(w - w / 6, h / 2 - h / 5, w / 6, h / 2.5); // Box Right

        // Draw Attack Direction Arrow (→) - Horizontal line with arrowhead
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 2;

        // Arrow line (from 20% to 80% of width)
        ctx.beginPath();
        ctx.moveTo(w * 0.2, h - 10);
        ctx.lineTo(w * 0.8, h - 10);
        ctx.stroke();

        // Arrowhead
        ctx.beginPath();
        ctx.moveTo(w * 0.8, h - 10);
        ctx.lineTo(w * 0.8 - 8, h - 14);
        ctx.lineTo(w * 0.8 - 8, h - 6);
        ctx.closePath();
        ctx.fill();

        ctx.restore();

        // Get Data (Tactical Mode: 2m window + 11 players)
        let players = this._calculateAveragePositions(teamName, { mode: 'tactical' });

        // V29: Draw Compactness Lines
        const kpis = this._calculateCompactnessKPIs(players);

        if (kpis) {
            ctx.save();
            ctx.font = '8px monospace';
            ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';

            // Draw Centroid Lines (Vertical)
            kpis.lines.forEach((lx, i) => {
                const screenX = (lx / 105) * w;
                ctx.beginPath();
                ctx.moveTo(screenX, 5);
                ctx.lineTo(screenX, h - 15);
                ctx.strokeStyle = i === 0 ? '#ef4444' : (i === 1 ? '#eab308' : '#3b82f6'); // Red(Def), Yellow(Mid), Blue(Att)
                ctx.setLineDash([2, 2]);
                ctx.lineWidth = 1;
                ctx.stroke();
            });

            // Draw Distances (Top of screen)
            // Def-Mid
            const defX = (kpis.lines[0] / 105) * w;
            const midX = (kpis.lines[1] / 105) * w;
            const attX = (kpis.lines[2] / 105) * w;

            // Draw connecting lines for measurements
            ctx.strokeStyle = 'rgba(255,255,255,0.3)';
            ctx.setLineDash([]);

            // D-M Label
            const dmMid = (defX + midX) / 2;
            ctx.textAlign = 'center';
            ctx.fillText(`${kpis.defMid.toFixed(0)}m`, dmMid, 10);

            // M-A Label
            const maMid = (midX + attX) / 2;
            ctx.fillText(`${kpis.midAtt.toFixed(0)}m`, maMid, 10);

            // Team Length (Bottom)
            // ctx.fillText(`Comp: ${kpis.teamLength.toFixed(0)}m`, w/2, h-2);

            ctx.restore();
        }


        // ... Remaining Drawing Logic (Boxes, Players) ...

        // 1. Calculate Statistics...
        // ... code ...
        // Re-use existing `_renderFormationMiniMap` structure for players

        ctx.save();
        // ... (The rest of the player drawing code from previous view)
        // I need to be careful to NOT delete the rest of the function if I am using Replace.
        // I will match up to "ctx.restore();" of the Arrow drawing, and then adding my KPI logic,
        // then keeping the rest.
        // Ah, `replace_file_content` needs exact Target.

        // Let's target the top of function to the point where players are fetched.


        // NOTE: Coordinate flipping is now handled ONLY in _calculateAveragePositions
        // to avoid double-flipping TeamB. Both teams display with L->R attack direction.

        // Draw Time Label
        const tMin = parseInt(this.state.filters ? this.state.filters.timeMin : 0);
        const tMax = parseInt(this.state.filters ? this.state.filters.timeMax : 120);

        // Visual indicator of the actual analysis window
        const effectiveEnd = Math.max(tMax, tMin + 5);
        const isPlayback = (tMax - tMin) < 5;

        ctx.font = '9px monospace';
        ctx.textAlign = 'right';

        if (isPlayback) {
            // ctx.fillStyle = '#fbbf24'; // Amber for "Active Playback" mode
            // ctx.fillText(`Análise: ${tMin}' - ${effectiveEnd}'`, w - 5, 10);
        } else {
            // ctx.fillStyle = 'rgba(255,255,255,0.4)';
            // ctx.fillText(`Média: ${tMin}' - ${tMax}'`, w - 5, 10);
        }

        if (players.length === 0) {
            ctx.fillStyle = 'rgba(255,255,255,0.3)';
            ctx.textAlign = 'center';
            ctx.fillText('Sem dados', w / 2, h / 2);
            return;
        }

        // --- V27: TACTICAL INSIGHTS ---
        // 1. Calculate Statistics (Centroid & Bounding Box)
        let sumX = 0, sumY = 0;
        let minX = 105, maxX = 0, minY = 68, maxY = 0;

        players.forEach(p => {
            sumX += p.x;
            sumY += p.y;
            minX = Math.min(minX, p.x);
            maxX = Math.max(maxX, p.x);
            minY = Math.min(minY, p.y);
            maxY = Math.max(maxY, p.y);
        });

        const cX = (sumX / players.length / 105) * w;
        const cY = (sumY / players.length / 68) * h;

        const boxX = (minX / 105) * w;
        const boxY = (minY / 68) * h;
        const boxW = ((maxX - minX) / 105) * w;
        const boxH = ((maxY - minY) / 68) * h;

        // 2. Draw Compactness Box (Dashed)
        ctx.save();
        ctx.strokeStyle = color === '#34d399' ? 'rgba(52, 211, 153, 0.3)' : 'rgba(167, 139, 250, 0.3)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.strokeRect(boxX, boxY, boxW, boxH);

        // 3. Draw Centroid (Center of Mass) - REMOVED per user request
        // ctx.fillStyle = '#FBbf24'; 
        // ctx.shadowColor = '#FBbf24';
        // ctx.shadowBlur = 5;
        // ctx.beginPath();
        // ctx.arc(cX, cY, 5, 0, Math.PI * 2);
        // ctx.fill();
        // ctx.shadowBlur = 0;
        ctx.restore();

        // 4. Draw Players - SINGLE LOOP FOR PRECISE STACKING
        ctx.save();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1.0;
        ctx.setLineDash([]);

        players.forEach(p => {
            const x = (p.x / 105) * w;
            const y = (p.y / 68) * h;

            // DRAW BASE CIRCLE
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(x, y, 7, 0, Math.PI * 2); // Reduced to 7px for better clarity
            ctx.fill();

            // DRAW NUMBER (Clean & Smooth)
            ctx.font = '10px Outfit, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const numStr = p.number ? p.number.toString() : '?';

            // Black outline for contrast
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 2; // Thinner outline
            ctx.strokeText(numStr, x, y);

            // White fill
            ctx.fillStyle = '#ffffff';
            ctx.fillText(numStr, x, y);
        });

        ctx.restore();

        // 5. Interaction (Hover Tooltip)
        // Store player data on canvas element for event handler to access
        // We need a global handler or attach one here (idempotent)
        if (!canvas.onmousemove) {
            canvas.onmousemove = (e) => {
                const rect = canvas.getBoundingClientRect();
                const mx = e.clientX - rect.left;
                const my = e.clientY - rect.top;

                // Find hovering player
                const currentPlayers = canvas._currentPlayers || [];

                // Map Mouse to Canvas Space (Internal w x h)
                const canvasX = (mx / rect.width) * w;
                const canvasY = (my / rect.height) * h;

                const hovered = currentPlayers.find(p => {
                    const px = (p.x / 105) * w;
                    const py = (p.y / 68) * h;

                    // Distance check in canvas pixels
                    const dist = Math.sqrt((px - canvasX) ** 2 + (py - canvasY) ** 2);
                    return dist < 12; // Adjusted hit radius
                });

                // Centroid Hover Check
                const cScreenX = (cX / 105) * rect.width;
                const cScreenY = (cY / 68) * rect.height;
                const distCentroid = Math.sqrt((cScreenX - mx) ** 2 + (cScreenY - my) ** 2);

                const tooltip = document.getElementById('mini-pitch-tooltip') || createTooltip();

                if (hovered) {
                    tooltip.style.opacity = '1';
                    tooltip.style.left = (e.clientX + 10) + 'px';
                    tooltip.style.top = (e.clientY + 10) + 'px';
                    tooltip.innerHTML = `<div class="font-bold text-xs">${hovered.number}. ${hovered.name}</div><div class="text-[10px] opacity-70">Ações: ${hovered.count}</div>`;
                } else {
                    tooltip.style.opacity = '0';
                    tooltip.style.pointerEvents = 'none'; // Ensure it doesn't block mouse
                }
            };

            canvas.onmouseleave = () => {
                const tooltip = document.getElementById('mini-pitch-tooltip');
                if (tooltip) tooltip.style.opacity = '0';
            };
        }
        // Update stored players for the handler
        canvas._currentPlayers = players;

        // Helper to create tooltip if missing
        function createTooltip() {
            const d = document.createElement('div');
            d.id = 'mini-pitch-tooltip';
            d.className = 'fixed z-50 bg-black/90 text-white p-2 rounded border border-white/20 pointer-events-none transition-opacity duration-200';
            document.body.appendChild(d);
            return d;
        }
    },

    // ... (Network & Report Renderers - No Changes) ...
    // V27: Dual Passing Network (Collective Analysis)
    renderDualNetwork: function () {
        const validData = this.data.rawInstances.filter(e => !e.invalid_position);
        if (validData.length === 0) return;

        const teams = [...new Set(validData.map(e => e.team))].sort();
        const teamA = teams[0] || "Time A";
        const teamB = teams[1] || "Time B";

        // Initialize Listeners (Once)
        const cvA = document.getElementById('canvas-network-a');
        const cvB = document.getElementById('canvas-network-b');
        if (cvA && !cvA.dataset.hooked) {
            cvA.onmousemove = (e) => this._onMouseMoveNetwork(e, teamA, 'canvas-network-a', 'table-combinations-a', '#34d399', 'a');
            cvA.onmouseleave = () => this.renderDualNetwork();
            cvA.dataset.hooked = "true";
        }
        if (cvB && !cvB.dataset.hooked) {
            cvB.onmousemove = (e) => this._onMouseMoveNetwork(e, teamB, 'canvas-network-b', 'table-combinations-b', '#a78bfa', 'b');
            cvB.onmouseleave = () => this.renderDualNetwork();
            cvB.dataset.hooked = "true";
        }

        this._drawNetForTeam(teamA, 'canvas-network-a', 'table-combinations-a', '#34d399', 'a');
        this._drawNetForTeam(teamB, 'canvas-network-b', 'table-combinations-b', '#a78bfa', 'b');
    },

    _onMouseMoveNetwork: function (e, teamName, canvasId, tableId, color, prefix) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;

        this._drawNetForTeam(teamName, canvasId, tableId, color, prefix, { mx, my });
    },

    _drawNetForTeam: function (teamName, canvasId, tableId, color, prefix, hoverPoint = null) {
        const canvas = document.getElementById(canvasId);
        const table = document.getElementById(tableId);
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const w = canvas.width;
        const h = canvas.height;

        // 1. Get ALL events for THIS specific team (Ignore Time/Period Filters for Collective Analysis)
        let teamEvents = this.data.rawInstances.filter(e => !e.invalid_position && e.team === teamName);

        // 1.5 Identify Starters (Titulares)
        const starters = new Set();
        const startEvents = this.data.rawInstances.filter(e => e.team === teamName && e.start <= 600); // Expanded to 10 mins to catch GKs
        startEvents.forEach(e => starters.add(e.player));

        // 2. Identify Pass Connections (V28: STRICT TAXONOMY)
        const connections = [];
        for (let i = 0; i < teamEvents.length - 1; i++) {
            const current = teamEvents[i];
            const next = teamEvents[i + 1];

            const norm = current.normalizedAction;
            let isPassAction = false;

            // Connection Logic:
            if (norm.category === 'Passes') isPassAction = true;
            if (norm.category === 'Goleiro' && ['Tiro de Meta', 'Reposições', 'Lançamentos (GK)', 'Passes (GK)', 'Saídas do gol'].includes(norm.type)) isPassAction = true;

            // Allow some defensive clearances to count if they result in possession? 
            // For now, keep it strictly to distribution/passes.

            const isDifferentPlayer = current.player !== next.player;
            const timeGap = (next.start - current.start);
            const isValidTime = timeGap > 0 && timeGap <= 8; // Slightly relaxed for long kicks

            if (isPassAction && isDifferentPlayer && isValidTime) {
                const key = `${current.player} -> ${next.player}`;
                connections.push({ from: current.player, to: next.player, key, type: current.actionType });
            }
        }

        const matrix = {};
        connections.forEach(c => {
            if (!matrix[c.key]) matrix[c.key] = { from: c.from, to: c.to, count: 0, types: {} };
            matrix[c.key].count++;
            matrix[c.key].types[c.type] = (matrix[c.key].types[c.type] || 0) + 1;
        });

        // 3. Get Player Positions (Mapping to Proportional Box - Collective Mode)
        // Use fullMatch: true to bypass time filters
        const playerPos = this._calculateAveragePositions(teamName, { mode: 'collective', fullMatch: true });
        const pitch = this._getPitchBox(canvas);
        const posMap = {};
        playerPos.forEach(p => {
            // X-axis: raw Y maps to canvas horizontal (centered)
            // Y-axis: raw X maps to canvas vertical (inverted for Bottom-to-Top)
            posMap[p.name] = {
                x: pitch.x + (p.y / 68) * pitch.w,
                y: pitch.y + pitch.h - (p.x / 105) * pitch.h,
                number: p.number,
                isStarter: starters.has(p.name)
            };
        });

        // 4. Update KPI
        const kpi = document.getElementById(`kpi-${prefix}-passes`);
        if (kpi) kpi.textContent = connections.length;
        const nameLabel = document.getElementById(`team-${prefix}-name`);
        if (nameLabel) nameLabel.textContent = teamName;

        // 5. Draw Pitch
        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(255,255,255,0.15)';
        ctx.lineWidth = 1;
        ctx.strokeRect(pitch.x, pitch.y, pitch.w, pitch.h);
        ctx.beginPath(); // Midfield
        ctx.moveTo(pitch.x, pitch.y + pitch.h / 2); ctx.lineTo(pitch.x + pitch.w, pitch.y + pitch.h / 2); ctx.stroke();
        const circleR = (9.15 / 68) * pitch.w; // Center Circle
        ctx.beginPath(); ctx.arc(pitch.x + pitch.w / 2, pitch.y + pitch.h / 2, circleR, 0, Math.PI * 2); ctx.stroke();
        const boxD = (16.5 / 105) * pitch.h; // Boxes
        const boxW = (40.3 / 68) * pitch.w;
        const boxX = pitch.x + (pitch.w - boxW) / 2;
        ctx.strokeRect(boxX, pitch.y, boxW, boxD);
        ctx.strokeRect(boxX, pitch.y + pitch.h - boxD, boxW, boxD);

        // 5.5. Draw Attack Flow Indicator (Arrow on the right, pointing UP)
        ctx.save();
        ctx.strokeStyle = '#fff'; ctx.globalAlpha = 0.3; ctx.lineWidth = 2;
        const arrowX = pitch.x + pitch.w + 15;
        const arrowY1 = pitch.y + pitch.h - 20; // Start at bottom
        const arrowY2 = pitch.y + 20;            // End at top
        ctx.beginPath();
        ctx.moveTo(arrowX, arrowY1); ctx.lineTo(arrowX, arrowY2);
        // Head (pointing UP)
        ctx.lineTo(arrowX - 5, arrowY2 + 10);
        ctx.moveTo(arrowX, arrowY2); ctx.lineTo(arrowX + 5, arrowY2 + 10);
        ctx.stroke();
        // Label
        ctx.translate(arrowX + 10, (arrowY1 + arrowY2) / 2); ctx.rotate(-Math.PI / 2); // Rotate to point UP
        ctx.font = '8px Outfit, sans-serif'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
        ctx.fillText("", 0, 0);
        ctx.restore();

        // 6. Draw Edges
        ctx.save();
        let hoveredLink = null;
        let minLineDist = 15;
        const links = Object.values(matrix);
        // V28: Sort links to draw thicker ones on top? No, draw thinner first usually.
        links.sort((a, b) => a.count - b.count);

        links.forEach(link => {
            const p1 = posMap[link.from];
            const p2 = posMap[link.to];
            if (!p1 || !p2) return;
            if (hoverPoint) {
                const d = this._distToSegment({ x: hoverPoint.mx, y: hoverPoint.my }, p1, p2);
                if (d < minLineDist) { minLineDist = d; hoveredLink = link; }
            }

            // Visual Config for Edges
            const thickness = Math.max(1, Math.min(link.count * 0.8, 8)); // Scaled thickness
            ctx.lineWidth = thickness;
            ctx.strokeStyle = color;
            ctx.globalAlpha = Math.min(0.1 + (link.count * 0.05), 0.6); // Opacity based on volume

            ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
        });

        if (hoveredLink) {
            const p1 = posMap[hoveredLink.from];
            const p2 = posMap[hoveredLink.to];
            ctx.lineWidth = Math.max(2, Math.min(hoveredLink.count, 8)) + 2;
            ctx.strokeStyle = '#fff'; ctx.globalAlpha = 0.9; ctx.shadowBlur = 15; ctx.shadowColor = color;
            ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
            ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
            const midX = (p1.x + p2.x) / 2; const midY = (p1.y + p2.y) / 2;
            ctx.fillText(`${hoveredLink.from} ➔ ${hoveredLink.to}: ${hoveredLink.count} ações`, midX, midY - 18);

            // Show top 3 interaction types in tooltip
            const typesStr = Object.entries(hoveredLink.types).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([t, c]) => `${c}x ${t}`).join(', ');
            ctx.font = '9px sans-serif'; ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillText(`(${typesStr})`, midX, midY - 6);
        }
        ctx.restore();

        // 7. Draw Nodes
        ctx.font = 'bold 10px Outfit, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        playerPos.forEach(p => {
            const pos = posMap[p.name];
            if (!pos) return;
            ctx.shadowBlur = 10; ctx.shadowColor = color; ctx.fillStyle = color;

            // V28: Visual differentiation for GK? 
            // We can check if name matches known GK or if they have GK actions, but keep simple for now.

            if (pos.isStarter) {
                ctx.beginPath(); ctx.arc(pos.x, pos.y, 9, 0, Math.PI * 2); ctx.fill();
            } else {
                const sz = 7; ctx.fillRect(pos.x - sz / 2, pos.y - sz / 2, sz, sz);
            }
            ctx.shadowBlur = 0; ctx.fillStyle = '#000'; ctx.fillText(pos.number || '?', pos.x, pos.y);
        });

        // 8. Table (Benchmark Style)
        if (table) {
            const sorted = Object.values(matrix).sort((a, b) => b.count - a.count).slice(0, 15);
            const totalPasses = sorted.reduce((sum, l) => sum + l.count, 0);

            table.innerHTML = `
                <tr class="text-xs text-gray-500 border-b border-white/10">
                    <th class="text-left font-normal pb-2">Conexão</th>
                    <th class="text-right font-normal pb-2">Qtd</th>
                </tr>
            ` + sorted.map((link, idx) => {
                const p1 = playerPos.find(p => p.name === link.from);
                const p2 = playerPos.find(p => p.name === link.to);
                const n1 = p1 ? p1.number : '?'; const n2 = p2 ? p2.number : '?';
                const name1 = p1 ? p1.name.split(' ').pop() : link.from;
                const name2 = p2 ? p2.name.split(' ').pop() : link.to; // Use last name for compactness

                // Opacity gradient for table
                const opacity = Math.max(0.4, 1 - (idx * 0.05));

                return `
                    <tr class="border-b border-white/5 hover:bg-white/10 transition group cursor-default" style="opacity: ${opacity}">
                        <td class="py-1.5 align-middle">
                            <div class="flex items-center gap-2">
                                <span class="text-xs font-bold text-[${color}] opacity-80">${idx + 1}</span>
                                <div class="flex flex-col leading-tight">
                                    <span class="text-xs font-medium text-gray-200">
                                        <span class="text-[10px] text-gray-500 w-4 inline-block text-center mr-1 bg-white/5 rounded">${n1}</span>${name1}
                                    </span>
                                    <span class="text-xs font-medium text-gray-200">
                                        <span class="text-[10px] text-gray-500 w-4 inline-block text-center mr-1 bg-white/5 rounded">${n2}</span>${name2}
                                    </span>
                                </div>
                            </div>
                        </td>
                        <td class="py-1.5 text-right font-bold text-white text-sm align-middle">
                            ${link.count}
                        </td>
                    </tr> `;
            }).join('');

            if (sorted.length === 0) table.innerHTML = '<tr><td colspan="2" class="text-center py-4 text-gray-600 italic">Sem dados de passes</td></tr>';
        }
    },

    _getPitchBox: function (canvas) {
        const w = canvas.width;
        const h = canvas.height;
        const aspect = 68 / 105;
        let targetW = w;
        let targetH = w / aspect;
        if (targetH > h) { targetH = h; targetW = h * aspect; }
        targetW *= 0.92; targetH *= 0.92;
        return { x: (w - targetW) / 2, y: (h - targetH) / 2, w: targetW, h: targetH };
    },

    _distToSegment: function (p, v, w) {
        const l2 = (v.x - w.x) ** 2 + (v.y - w.y) ** 2;
        if (l2 === 0) return Math.sqrt((p.x - v.x) ** 2 + (p.y - v.y) ** 2);
        let t = ((p.x - v.x) * (w.x - v.x) + (p.y - v.y) * (w.y - v.y)) / l2;
        t = Math.max(0, Math.min(1, t));
        return Math.sqrt((p.x - (v.x + t * (w.x - v.x))) ** 2 + (p.y - (v.y + t * (w.y - v.y))) ** 2);
    },

    renderPlayerReport: function () { /* ... */ },
    _drawPassMap: function (id, passes, team, player, allEvents) { /* ... */ },
    _drawHeatmap: function (id, evs) { /* ... */ },
    _drawActions: function (id, evs, col, t) { /* ... */ }
};

window.MatchApp = MatchApp;
window.app = MatchApp;
if (document.readyState === 'complete') MatchApp.init();
else window.addEventListener('load', () => MatchApp.init());
