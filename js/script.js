// 麻将规则数据
const mahjongRulesData = {
    guangdong: {
        region: '广东',
        cardCount: 136,
        startingCards: '庄家14张，闲家13张',
        canEat: true,
        canPeng: true,
        canGang: true,
        specialRules: ['番制系统', '爆胡封顶', '一炮三响', '杠上开花'],
        scoringSystem: '番制系统（1-8番）',
        complexity: 'medium',
        features: {
            strategy: 8,
            complexity: 7,
            entertainment: 8,
            learning: 6,
            popularity: 9
        }
    },
    shanghai: {
        region: '上海',
        cardCount: 144,
        startingCards: '标准配置',
        canEat: true,
        canPeng: true,
        canGang: true,
        specialRules: ['敲麻制度', '包三口', '花分计算', '辣子封顶'],
        scoringSystem: '基数+倍增率',
        complexity: 'complex',
        features: {
            strategy: 10,
            complexity: 10,
            entertainment: 6,
            learning: 4,
            popularity: 7
        }
    },
    sichuan: {
        region: '四川',
        cardCount: 108,
        startingCards: '每人13张',
        canEat: false,
        canPeng: true,
        canGang: true,
        specialRules: ['缺一门', '血战到底', '刮风下雨', '换三张'],
        scoringSystem: '番数+底分+杠牌',
        complexity: 'simple',
        features: {
            strategy: 6,
            complexity: 5,
            entertainment: 9,
            learning: 8,
            popularity: 8
        }
    }
};

// 演示牌型数据
const demoHands = {
    basic: {
        guangdong: {
            cards: [
                { group: 'sequence', cards: ['一万', '二万', '三万'] },
                { group: 'sequence', cards: ['四筒', '五筒', '六筒'] },
                { group: 'sequence', cards: ['七条', '八条', '九条'] },
                { group: 'triplet', cards: ['东风', '东风', '东风'] },
                { group: 'pair', cards: ['中', '中'] }
            ],
            explanation: '基本胡牌牌型 - 三顺子 + 一刻子 + 一对子，广东麻将中的鸡胡（1番）'
        },
        shanghai: {
            cards: [
                { group: 'triplet', cards: ['一万', '一万', '一万'] },
                { group: 'triplet', cards: ['五筒', '五筒', '五筒'] },
                { group: 'triplet', cards: ['九条', '九条', '九条'] },
                { group: 'triplet', cards: ['东风', '东风', '东风'] },
                { group: 'pair', cards: ['中', '中'] }
            ],
            explanation: '碰碰胡牌型 - 四刻子 + 一对子，上海麻将最低胡牌门槛'
        },
        sichuan: {
            cards: [
                { group: 'sequence', cards: ['一万', '二万', '三万'] },
                { group: 'sequence', cards: ['四万', '五万', '六万'] },
                { group: 'sequence', cards: ['七万', '八万', '九万'] },
                { group: 'triplet', cards: ['东风', '东风', '东风'] },
                { group: 'pair', cards: ['中', '中'] }
            ],
            explanation: '缺一门胡牌 - 只有万字和字牌，缺筒条两门，符合四川麻将缺一门规则'
        }
    },
    special: {
        guangdong: {
            cards: [
                { group: 'special', cards: ['一万', '九万', '一筒', '九筒', '一条', '九条', '东', '南', '西', '北', '中', '发', '白', '中'] }
            ],
            explanation: '十三幺 - 广东麻将8番牌型，由13张不同的幺九牌和字牌组成'
        },
        shanghai: {
            cards: [
                { group: 'flower', cards: ['春', '夏', '秋', '冬', '梅', '兰', '竹', '菊'] }
            ],
            explanation: '八朵花胡牌 - 上海麻将特色，集齐8朵花即可胡牌'
        },
        sichuan: {
            cards: [
                { group: 'sequence', cards: ['二万', '三万', '四万'] },
                { group: 'sequence', cards: ['五万', '六万', '七万'] },
                { group: 'triplet', cards: ['八万', '八万', '八万'] },
                { group: 'triplet', cards: ['九万', '九万', '九万'] },
                { group: 'pair', cards: ['一万', '一万'] }
            ],
            explanation: '清一色 - 四川麻将高番牌型，全部为万字牌，符合缺一门规则'
        }
    }
};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    initializeCharts();
    initializeScrollSpy();
    initializeAnimations();
    
    // 设置默认演示
    updateDemo('guangdong', 'basic');
});

// 初始化图表
function initializeCharts() {
    // 复杂度对比图表
    const complexityCtx = document.getElementById('complexityChart');
    if (complexityCtx) {
        new Chart(complexityCtx, {
            type: 'bar',
            data: {
                labels: ['广东麻将', '上海麻将', '四川麻将'],
                datasets: [{
                    label: '复杂度评分',
                    data: [7, 10, 5],
                    backgroundColor: [
                        'rgba(220, 20, 60, 0.8)',
                        'rgba(255, 215, 0, 0.8)',
                        'rgba(60, 179, 113, 0.8)'
                    ],
                    borderColor: [
                        'rgba(220, 20, 60, 1)',
                        'rgba(255, 215, 0, 1)',
                        'rgba(60, 179, 113, 1)'
                    ],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 10,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    }

    // 牌数分布图表
    const cardCountCtx = document.getElementById('cardCountChart');
    if (cardCountCtx) {
        new Chart(cardCountCtx, {
            type: 'doughnut',
            data: {
                labels: ['广东麻将 (136张)', '上海麻将 (144张)', '四川麻将 (108张)'],
                datasets: [{
                    data: [136, 144, 108],
                    backgroundColor: [
                        'rgba(220, 20, 60, 0.8)',
                        'rgba(255, 215, 0, 0.8)',
                        'rgba(60, 179, 113, 0.8)'
                    ],
                    borderColor: [
                        'rgba(220, 20, 60, 1)',
                        'rgba(255, 215, 0, 1)',
                        'rgba(60, 179, 113, 1)'
                    ],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    // 特色功能雷达图
    const featureRadarCtx = document.getElementById('featureRadarChart');
    if (featureRadarCtx) {
        new Chart(featureRadarCtx, {
            type: 'radar',
            data: {
                labels: ['策略性', '复杂度', '娱乐性', '易学性', '普及度'],
                datasets: [
                    {
                        label: '广东麻将',
                        data: [8, 7, 8, 6, 9],
                        backgroundColor: 'rgba(220, 20, 60, 0.2)',
                        borderColor: 'rgba(220, 20, 60, 1)',
                        borderWidth: 2
                    },
                    {
                        label: '上海麻将',
                        data: [10, 10, 6, 4, 7],
                        backgroundColor: 'rgba(255, 215, 0, 0.2)',
                        borderColor: 'rgba(255, 215, 0, 1)',
                        borderWidth: 2
                    },
                    {
                        label: '四川麻将',
                        data: [6, 5, 9, 8, 8],
                        backgroundColor: 'rgba(60, 179, 113, 0.2)',
                        borderColor: 'rgba(60, 179, 113, 1)',
                        borderWidth: 2
                    }
                ]
            },
            options: {
                responsive: true,
                scales: {
                    r: {
                        beginAtZero: true,
                        max: 10,
                        ticks: {
                            stepSize: 2
                        }
                    }
                }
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
    
    // 根据筛选条件显示/隐藏行
    const rows = tableBody.querySelectorAll('tr');
    rows.forEach(row => {
        const cells = row.querySelectorAll('td');
        if (cells.length > 0) {
            let showRow = true;
            
            // 根据规则类型筛选
            if (ruleType !== 'all') {
                const rowText = row.textContent.toLowerCase();
                switch (ruleType) {
                    case 'basic':
                        showRow = rowText.includes('牌数') || rowText.includes('起手') || rowText.includes('吃牌');
                        break;
                    case 'special':
                        showRow = rowText.includes('特殊') || rowText.includes('特色');
                        break;
                    case 'scoring':
                        showRow = rowText.includes('计分') || rowText.includes('封顶');
                        break;
                }
            }
            
            row.style.display = showRow ? '' : 'none';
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
        
        if (complexity !== 'all') {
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
    
    if (!demoCardsContainer || !ruleExplanation) return;
    
    const demoData = demoHands[ruleType] && demoHands[ruleType][region];
    if (!demoData) return;
    
    // 更新牌型显示
    let cardsHtml = '<div class="demo-hand">';
    
    if (ruleType === 'special' && region === 'guangdong' && demoData.cards[0].group === 'special') {
        // 十三幺特殊显示
        cardsHtml += '<div class="card-group special-hand">';
        demoData.cards[0].cards.forEach(card => {
            cardsHtml += `<div class="demo-card special">${card}</div>`;
        });
        cardsHtml += '</div>';
    } else if (ruleType === 'special' && region === 'shanghai' && demoData.cards[0].group === 'flower') {
        // 八朵花特殊显示
        cardsHtml += '<div class="card-group flower-hand">';
        demoData.cards[0].cards.forEach(card => {
            cardsHtml += `<div class="demo-card flower">${card}</div>`;
        });
        cardsHtml += '</div>';
    } else {
        // 普通牌型显示
        demoData.cards.forEach(group => {
            cardsHtml += `<div class="card-group ${group.group}">`;
            group.cards.forEach(card => {
                const cardClass = group.group === 'pair' ? 'demo-card pair' : 'demo-card';
                cardsHtml += `<div class="${cardClass}">${card}</div>`;
            });
            cardsHtml += '</div>';
        });
    }
    
    cardsHtml += '</div>';
    demoCardsContainer.innerHTML = cardsHtml;
    
    // 更新说明
    const explanationHtml = `
        <div class="alert alert-info">
            <i class="bi bi-info-circle me-2"></i>
            <strong>当前演示：</strong>${demoData.explanation}
        </div>
    `;
    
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
    
    ruleExplanation.innerHTML = explanationHtml + rulesHtml;
    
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

// 添加事件监听器
document.addEventListener('DOMContentLoaded', function() {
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
});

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