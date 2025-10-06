// Global data variables
let mahjongRulesData = {};
let demoHands = {};

// Function to fetch data from JSON files
async function loadData() {
    try {
        const [rulesResponse, handsResponse] = await Promise.all([
            fetch('data/rules.json'),
            fetch('data/hands.json')
        ]);
        mahjongRulesData = await rulesResponse.json();
        demoHands = await handsResponse.json();
    } catch (error) {
        console.error('Error loading data:', error);
    }
}


// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', async function() {
    await loadData();

    initializeCharts();
    initializeScrollSpy();
    initializeAnimations();
    
    // 设置默认演示
    updateDemo('guangdong', 'basic');

    // Add event listeners that depend on data
    initializeEventListeners();
});

// 初始化图表
function initializeCharts() {
    if (!mahjongRulesData.guangdong) {
        console.error("Rules data not loaded, cannot initialize charts.");
        return;
    }

    const regions = ['guangdong', 'shanghai', 'sichuan'];
    const chartColors = {
        guangdong: {
            bg: 'rgba(220, 20, 60, 0.8)',
            border: 'rgba(220, 20, 60, 1)',
            radarBg: 'rgba(220, 20, 60, 0.2)'
        },
        shanghai: {
            bg: 'rgba(255, 215, 0, 0.8)',
            border: 'rgba(255, 215, 0, 1)',
            radarBg: 'rgba(255, 215, 0, 0.2)'
        },
        sichuan: {
            bg: 'rgba(60, 179, 113, 0.8)',
            border: 'rgba(60, 179, 113, 1)',
            radarBg: 'rgba(60, 179, 113, 0.2)'
        }
    };

    const labels = regions.map(r => mahjongRulesData[r].region + '麻将');

    // 复杂度对比图表
    const complexityCtx = document.getElementById('complexityChart');
    if (complexityCtx) {
        new Chart(complexityCtx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: '复杂度评分',
                    data: regions.map(r => mahjongRulesData[r].features.complexity),
                    backgroundColor: regions.map(r => chartColors[r].bg),
                    borderColor: regions.map(r => chartColors[r].border),
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true, max: 10, ticks: { stepSize: 1 } } }
            }
        });
    }

    // 牌数分布图表
    const cardCountCtx = document.getElementById('cardCountChart');
    if (cardCountCtx) {
        const cardCountData = regions.map(r => mahjongRulesData[r].cardCount);
        new Chart(cardCountCtx, {
            type: 'doughnut',
            data: {
                labels: labels.map((l, i) => `${l} (${cardCountData[i]}张)`),
                datasets: [{
                    data: cardCountData,
                    backgroundColor: regions.map(r => chartColors[r].bg),
                    borderColor: regions.map(r => chartColors[r].border),
                    borderWidth: 2
                }]
            },
            options: { responsive: true, plugins: { legend: { position: 'bottom' } } }
        });
    }

    // 特色功能雷达图
    const featureRadarCtx = document.getElementById('featureRadarChart');
    if (featureRadarCtx) {
        new Chart(featureRadarCtx, {
            type: 'radar',
            data: {
                labels: ['策略性', '复杂度', '娱乐性', '易学性', '普及度'],
                datasets: regions.map(r => {
                    const d = mahjongRulesData[r];
                    return {
                        label: d.region + '麻将',
                        data: [d.features.strategy, d.features.complexity, d.features.entertainment, d.features.learning, d.features.popularity],
                        backgroundColor: chartColors[r].radarBg,
                        borderColor: chartColors[r].border,
                        borderWidth: 2
                    };
                })
            },
            options: {
                responsive: true,
                scales: { r: { beginAtZero: true, max: 10, ticks: { stepSize: 2 } } }
            }
        });
    }
}


// 初始化滚动监听
function initializeScrollSpy() {
    // 平滑滚动
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// 初始化动画
function initializeAnimations() {
    // 观察器用于触发动画
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in-up');
            }
        });
    }, {
        threshold: 0.1
    });

    // 观察需要动画的元素
    document.querySelectorAll('.culture-card, .region-card, .stat-card, .chart-container').forEach(el => {
        observer.observe(el);
    });
}

// 筛选功能
function applyFilters() {
    const selectedRegions = Array.from(document.querySelectorAll('.region-filters input:checked')).map(cb => cb.value);
    const ruleType = document.getElementById('ruleTypeFilter').value;
    const complexity = document.getElementById('complexityFilter').value;
    
    // 更新表格显示
    updateComparisonTable(selectedRegions, ruleType, complexity);
    
    // 更新地区卡片显示
    updateRegionCards(selectedRegions, complexity);
}

function resetFilters() {
    // 重置所有筛选器
    document.querySelectorAll('.region-filters input').forEach(cb => cb.checked = true);
    document.getElementById('ruleTypeFilter').value = 'all';
    document.getElementById('complexityFilter').value = 'all';
    
    // 重新应用筛选
    applyFilters();
}

// 更新对比表格
function updateComparisonTable(regions, ruleType, complexity) {
    const tableBody = document.getElementById('comparisonTableBody');
    if (!tableBody) return;
    
    const rows = tableBody.querySelectorAll('tr');
    rows.forEach(row => {
        const rowRuleType = row.getAttribute('data-rule-type');

        // 检查规则类型是否匹配
        const ruleTypeMatch = (ruleType === 'all') || (rowRuleType === ruleType);

        // 检查地区是否至少有一个被选中
        const regionCells = Array.from(row.querySelectorAll('td')).slice(1);
        let regionMatch = false;

        // 根据选中的地区显示/隐藏列
        regionCells.forEach((cell, index) => {
            const regionId = ['guangdong', 'shanghai', 'sichuan'][index];
            if (regions.includes(regionId)) {
                cell.style.display = '';
                regionMatch = true; // 如果该行至少有一个地区列是显示的，则标记为匹配
            } else {
                cell.style.display = 'none';
            }
        });

        // 同时，处理表头
        const headerCells = document.querySelectorAll('.comparison-table th');
        headerCells.forEach((th, index) => {
            if (index > 0) { // 跳过第一个“对比项目”表头
                const regionId = ['guangdong', 'shanghai', 'sichuan'][index - 1];
                th.style.display = regions.includes(regionId) ? '' : 'none';
            }
        });

        // 只有当规则类型匹配且至少有一个地区列显示时，才显示该行
        if (ruleTypeMatch) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

// 更新地区卡片
function updateRegionCards(regions, complexity) {
    const cards = document.querySelectorAll('.region-card');
    cards.forEach(card => {
        const cardRegion = card.classList.contains('guangdong-card') ? 'guangdong' :
                          card.classList.contains('shanghai-card') ? 'shanghai' : 'sichuan';
        
        let showCard = regions.includes(cardRegion);
        
        if (complexity !== 'all' && mahjongRulesData[cardRegion]) {
            const cardComplexity = mahjongRulesData[cardRegion].complexity;
            showCard = showCard && cardComplexity === complexity;
        }
        
        card.parentElement.style.display = showCard ? '' : 'none';
    });
}

// 演示功能
function startDemo() {
    const region = document.getElementById('demoRegion').value;
    const rule = document.getElementById('demoRule').value;
    
    updateDemo(region, rule);
}

function resetDemo() {
    document.getElementById('demoRegion').value = 'guangdong';
    document.getElementById('demoRule').value = 'basic';
    updateDemo('guangdong', 'basic');
}

function updateDemo(region, ruleType) {
    const demoCardsContainer = document.getElementById('demoCards');
    const ruleExplanation = document.getElementById('ruleExplanation');
    const demoExplanationContainer = document.querySelector('.demo-explanation');

    if (!demoCardsContainer || !ruleExplanation || !demoHands[ruleType] || !demoExplanationContainer) return;

    const demoData = demoHands[ruleType] && demoHands[ruleType][region];
    if (!demoData) {
        demoCardsContainer.innerHTML = `<div class="alert alert-warning">暂无“${document.querySelector(`#demoRule option[value='${ruleType}']`).textContent}”的演示数据。</div>`;
        demoExplanationContainer.innerHTML = '';
        ruleExplanation.innerHTML = '';
        return;
    }

    // 更新牌型显示
    let cardsHtml = '<div class="demo-hand">';
    if (demoData.cards && demoData.cards.length > 0) {
        // ... (card rendering logic remains the same)
        if (demoData.cards[0].group === 'special') {
            cardsHtml += '<div class="card-group special-hand">';
            demoData.cards[0].cards.forEach(card => {
                cardsHtml += `<div class="demo-card special">${card}</div>`;
            });
            cardsHtml += '</div>';
        } else if (demoData.cards[0].group === 'flower') {
            cardsHtml += '<div class="card-group flower-hand">';
            demoData.cards[0].cards.forEach(card => {
                cardsHtml += `<div class="demo-card flower">${card}</div>`;
            });
            cardsHtml += '</div>';
        } else {
            demoData.cards.forEach(group => {
                cardsHtml += `<div class="card-group ${group.group}">`;
                group.cards.forEach(card => {
                    const cardClass = group.group === 'pair' ? 'demo-card pair' : 'demo-card';
                    cardsHtml += `<div class="${cardClass}">${card}</div>`;
                });
                cardsHtml += '</div>';
            });
        }
    }
    cardsHtml += '</div>';
    demoCardsContainer.innerHTML = cardsHtml;

    // 更新演示说明
    const explanationHtml = `
        <div class="alert alert-info">
            <i class="bi bi-info-circle me-2"></i>
            <strong>当前演示：</strong>${demoData.explanation}
        </div>
    `;
    demoExplanationContainer.innerHTML = explanationHtml;

    // 更新规则说明
    const regionData = mahjongRulesData[region];
    let rulesHtml = `
        <div class="rule-item mb-3">
            <h6 class="text-chinese-red">${regionData.region}麻将特色</h6>
            <ul class="list-unstyled">
    `;
    regionData.specialRules.forEach(rule => {
        rulesHtml += `<li><i class="bi bi-check-circle text-success me-2"></i>${rule}</li>`;
    });
    rulesHtml += `
            </ul>
        </div>
        <div class="rule-item mb-3">
            <h6 class="text-chinese-red">计分方式</h6>
            <p class="small">${regionData.scoringSystem}</p>
        </div>
    `;
    ruleExplanation.innerHTML = rulesHtml;

    // 添加动画效果
    demoCardsContainer.querySelectorAll('.demo-card').forEach((card, index) => {
        card.style.animationDelay = `${index * 0.1}s`;
        card.classList.add('fade-in-up');
    });
}

// 导出功能
function exportComparison() {
    const table = document.querySelector('.comparison-table');
    if (!table) return;
    
    // 创建新窗口用于打印
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
        <head>
            <title>麻将规则对比表</title>
            <style>
                body { font-family: 'Microsoft YaHei', sans-serif; }
                table { width: 100%; border-collapse: collapse; }
                th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }
                th { background-color: #DC143C; color: white; }
                .fw-bold { font-weight: bold; }
                .bg-light { background-color: #f8f9fa; }
            </style>
        </head>
        <body>
            <h1>中国地区麻将规则对比分析</h1>
            ${table.outerHTML}
        </body>
        </html>
    `);
    printWindow.document.close();
    printWindow.print();
}

// 工具函数
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function initializeEventListeners() {
    // 筛选器变化监听
    const filterInputs = document.querySelectorAll('.region-filters input, #ruleTypeFilter, #complexityFilter');
    filterInputs.forEach(input => {
        input.addEventListener('change', debounce(applyFilters, 300));
    });
    
    // 演示控制监听
    const demoRegion = document.getElementById('demoRegion');
    const demoRule = document.getElementById('demoRule');
    
    if (demoRegion) {
        demoRegion.addEventListener('change', () => {
            const region = demoRegion.value;
            const rule = demoRule.value;
            updateDemo(region, rule);
        });
    }
    
    if (demoRule) {
        demoRule.addEventListener('change', () => {
            const region = demoRegion.value;
            const rule = demoRule.value;
            updateDemo(region, rule);
        });
    }
}


// 页面性能优化
window.addEventListener('load', function() {
    // 预加载关键资源
    const criticalImages = [
        // 这里可以添加需要预加载的图片URL
    ];
    
    criticalImages.forEach(src => {
        const img = new Image();
        img.src = src;
    });
});

// 错误处理
window.addEventListener('error', function(e) {
    console.error('页面错误:', e.error);
    // 可以在这里添加错误上报逻辑
});

// 导出全局函数供HTML调用
window.applyFilters = applyFilters;
window.resetFilters = resetFilters;
window.startDemo = startDemo;
window.resetDemo = resetDemo;
window.exportComparison = exportComparison;