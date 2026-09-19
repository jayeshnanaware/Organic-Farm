// =====================================================
// schemes.js - Government Schemes Page Logic
// =====================================================

let allSchemes = [];
let currentFilter = 'all';

async function loadSchemes() {
    try {
        const res = await fetch('/data/schemes.json');
        allSchemes = await res.json();
        document.getElementById('schemeCount').textContent = `${allSchemes.length} Schemes Available`;
        filterSchemes();
    } catch (e) {
        document.getElementById('schemesGrid').innerHTML =
            `<div class="col-12 text-center py-5 text-danger"><i class="bi bi-exclamation-circle fs-1"></i><p class="mt-2">Failed to load schemes. Please try again.</p></div>`;
    }
}

function setFilter(filter, btn) {
    currentFilter = filter;
    document.querySelectorAll('.scheme-filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const stateSelect = document.getElementById('stateFilter');
    stateSelect.style.display = filter === 'state' ? 'block' : 'none';
    if (filter !== 'state') stateSelect.value = '';
    filterSchemes();
}

function filterSchemes() {
    const q = document.getElementById('schemeSearch').value.toLowerCase();
    const stateVal = document.getElementById('stateFilter').value;
    let filtered = allSchemes;

    if (currentFilter === 'central') filtered = filtered.filter(s => s.type === 'central');
    else if (currentFilter === 'state') filtered = filtered.filter(s => s.type === 'state');

    if (stateVal) filtered = filtered.filter(s => s.state === stateVal);
    if (q) filtered = filtered.filter(s =>
        s.name.toLowerCase().includes(q) ||
        s.shortDesc.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        (s.state && s.state.toLowerCase().includes(q))
    );

    renderSchemes(filtered);
}

const categoryIcons = {
    'Income Support': '💰', 'Soil Management': '🌱', 'Organic Farming': '🍃',
    'Crop Insurance': '🛡️', 'Credit & Finance': '💳', 'Market Access': '🏪',
    'Agriculture Development': '🚜', 'Water & Irrigation': '💧',
    'Farm Mechanization': '⚙️', 'Farmer Health': '🏥'
};

function renderSchemes(schemes) {
    const grid = document.getElementById('schemesGrid');
    if (!schemes.length) {
        grid.innerHTML = `
            <div class="col-12 text-center py-5">
                <div style="font-size:3rem;">🔍</div>
                <h5 class="mt-3 text-muted">No schemes found for your search.</h5>
                <p class="text-muted">Try different keywords or change the filter.</p>
            </div>`;
        return;
    }

    grid.innerHTML = schemes.map(s => `
        <div class="col-md-6 col-lg-4 animate-fadeIn">
            <div class="scheme-card" onclick="openSchemeModal(${s.id})" role="button" tabindex="0">
                <div class="scheme-card-header">
                    <div class="d-flex justify-content-between align-items-start gap-2">
                        <span class="scheme-icon">${categoryIcons[s.category] || '📋'}</span>
                        <div class="d-flex gap-1 flex-wrap">
                            <span class="scheme-badge ${s.type === 'central' ? 'badge-central' : 'badge-state'}">
                                ${s.type === 'central' ? '🏛️ Central' : `📍 ${s.state}`}
                            </span>
                        </div>
                    </div>
                    <h5 class="scheme-name mt-2">${s.name}</h5>
                    <span class="scheme-category-tag">${s.category}</span>
                </div>
                <div class="scheme-card-body">
                    <p class="scheme-desc">${s.shortDesc}</p>
                    <button class="btn btn-sm btn-primary-custom w-100 mt-2">
                        <i class="bi bi-eye"></i> View Details
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function openSchemeModal(id) {
    const s = allSchemes.find(x => x.id === id);
    if (!s) return;

    document.getElementById('modalTitle').textContent = s.name;
    document.getElementById('modalApplyLink').href = s.link;

    document.getElementById('modalBody').innerHTML = `
        <div class="mb-3 d-flex gap-2 flex-wrap">
            <span class="scheme-badge ${s.type === 'central' ? 'badge-central' : 'badge-state'}">
                ${s.type === 'central' ? '🏛️ Central Government' : `📍 ${s.state} State`}
            </span>
            <span class="scheme-category-tag">${s.category}</span>
        </div>

        <div class="scheme-detail-section">
            <h6 class="scheme-detail-heading"><i class="bi bi-info-circle-fill text-success"></i> About This Scheme</h6>
            <p>${s.fullDesc}</p>
        </div>

        <div class="scheme-detail-section">
            <h6 class="scheme-detail-heading"><i class="bi bi-person-check-fill text-primary"></i> Eligibility</h6>
            <p>${s.eligibility}</p>
        </div>

        <div class="scheme-detail-section">
            <h6 class="scheme-detail-heading"><i class="bi bi-gift-fill text-warning"></i> Benefits</h6>
            <p>${s.benefits}</p>
        </div>

        <div class="scheme-detail-section">
            <h6 class="scheme-detail-heading"><i class="bi bi-file-earmark-text-fill text-danger"></i> Required Documents</h6>
            <ul class="scheme-doc-list">
                ${s.documents.split(',').map(d => `<li>${d.trim()}</li>`).join('')}
            </ul>
        </div>

        <div class="scheme-detail-section">
            <h6 class="scheme-detail-heading"><i class="bi bi-list-ol text-info"></i> How to Apply</h6>
            <ol class="scheme-steps">
                ${s.process.split('\n').map(step => `<li>${step.replace(/^\d+\.\s*/, '')}</li>`).join('')}
            </ol>
        </div>

        <div class="scheme-apply-banner">
            <i class="bi bi-link-45deg"></i>
            Official Website: <a href="${s.link}" target="_blank">${s.link}</a>
        </div>
    `;

    new bootstrap.Modal(document.getElementById('schemeModal')).show();
}

document.addEventListener('DOMContentLoaded', loadSchemes);
