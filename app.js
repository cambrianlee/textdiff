// DOM 元素
const oldText = document.getElementById('oldText');
const newText = document.getElementById('newText');
const clearBtn = document.getElementById('clearBtn');
const sampleBtn = document.getElementById('sampleBtn');
const darkModeCheckbox = document.getElementById('darkMode');
const meldOldDiff = document.getElementById('meldOldDiff');
const meldNewDiff = document.getElementById('meldNewDiff');
const meldConnections = document.getElementById('meldConnections');
const copyOld = document.getElementById('copyOld');
const copyNew = document.getElementById('copyNew');
const stats = document.getElementById('stats');

// 示例文本
const sampleOldText = `欢迎使用文本比对工具
这是一个纯前端实现的在线工具
可以帮助你快速对比文本差异
支持行内和逐行对比模式
文本不会上传到服务器，保护隐私`;

const sampleNewText = `欢迎使用文本比对工具
这是一个纯前端实现的在线工具
可以帮助你快速对比文本差异
支持实时并排对比模式
文本不会上传到服务器，保护隐私
新增了暗色模式支持`;

// 清空所有内容
function clearAll() {
    oldText.value = '';
    newText.value = '';
    performMeldDiff();
}

// 加载示例文本
function loadSample() {
    oldText.value = sampleOldText;
    newText.value = sampleNewText;
    performMeldDiff();
}

// 复制功能
function copyToClipboard(text, label) {
    if (!text) {
        alert('没有内容可复制');
        return;
    }
    navigator.clipboard.writeText(text).then(() => {
        alert(`${label}已复制到剪贴板`);
    }).catch(() => {
        // 降级方案
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        alert(`${label}已复制到剪贴板`);
    });
}

// 暗色模式切换
function toggleDarkMode(enabled) {
    if (enabled) {
        document.body.classList.add('dark-mode');
        localStorage.setItem('darkMode', 'true');
    } else {
        document.body.classList.remove('dark-mode');
        localStorage.setItem('darkMode', 'false');
    }
}

// 初始化暗色模式
function initDarkMode() {
    const saved = localStorage.getItem('darkMode');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (saved === 'true' || (saved === null && prefersDark)) {
        darkModeCheckbox.checked = true;
        toggleDarkMode(true);
    }
}

// 事件监听
clearBtn.addEventListener('click', clearAll);
sampleBtn.addEventListener('click', loadSample);

copyOld.addEventListener('click', () => copyToClipboard(oldText.value, '原文'));
copyNew.addEventListener('click', () => copyToClipboard(newText.value, '新文'));

darkModeCheckbox.addEventListener('change', (e) => {
    toggleDarkMode(e.target.checked);
});

// 键盘快捷键
document.addEventListener('keydown', (e) => {
    // Escape: 清空
    if (e.key === 'Escape') {
        clearAll();
    }
});

// 防抖函数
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

// 执行 diff 计算
const performMeldDiff = debounce(() => {
    const oldContent = oldText.value;
    const newContent = newText.value;

    // 逐行对比
    const diff = Diff.diffLines(oldContent, newContent);

    renderMeldDiff(diff);
    drawConnections(diff);
    updateStats(diff);
}, 300);

// 渲染 Meld 模式的差异
function renderMeldDiff(diff) {
    let oldHtml = '';
    let newHtml = '';
    let oldLineNum = 0;
    let newLineNum = 0;

    diff.forEach(part => {
        const lines = part.value.split('\n');
        // 移除最后一个空行（如果是空字符串）
        if (lines[lines.length - 1] === '') {
            lines.pop();
        }

        if (part.removed) {
            // 删除的行显示在左边
            lines.forEach(line => {
                const escaped = escapeHtml(line);
                oldHtml += `<div class="meld-line meld-line-removed" data-line="${oldLineNum}">${escaped}</div>`;
                oldLineNum++;
            });
        } else if (part.added) {
            // 新增的行显示在右边
            lines.forEach(line => {
                const escaped = escapeHtml(line);
                newHtml += `<div class="meld-line meld-line-added" data-line="${newLineNum}">${escaped}</div>`;
                newLineNum++;
            });
        } else {
            // 未改变的行显示在两边
            lines.forEach(line => {
                const escaped = escapeHtml(line);
                oldHtml += `<div class="meld-line" data-line="${oldLineNum}">${escaped}</div>`;
                newHtml += `<div class="meld-line" data-line="${newLineNum}">${escaped}</div>`;
                oldLineNum++;
                newLineNum++;
            });
        }
    });

    meldOldDiff.innerHTML = oldHtml;
    meldNewDiff.innerHTML = newHtml;
}

// 绘制连接线
function drawConnections(diff) {
    const svgWidth = 60;
    const svgHeight = Math.max(
        meldOldDiff.scrollHeight,
        meldNewDiff.scrollHeight
    );

    meldConnections.setAttribute('viewBox', `0 0 ${svgWidth} ${svgHeight}`);
    meldConnections.innerHTML = '';

    let oldLineNum = 0;
    let newLineNum = 0;
    const lineHeight = 25; // 近似行高

    diff.forEach(part => {
        const lines = part.value.split('\n');
        if (lines[lines.length - 1] === '') {
            lines.pop();
        }

        if (part.removed) {
            // 删除的行 - 绘制红色连接线
            const startY = oldLineNum * lineHeight + lineHeight / 2;
            lines.forEach(() => {
                const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                line.setAttribute('x1', '0');
                line.setAttribute('y1', startY.toString());
                line.setAttribute('x2', svgWidth.toString());
                line.setAttribute('y2', startY.toString());
                line.classList.add('removed');
                meldConnections.appendChild(line);
                oldLineNum++;
            });
        } else if (part.added) {
            // 新增的行 - 绘制绿色连接线
            const startY = newLineNum * lineHeight + lineHeight / 2;
            lines.forEach(() => {
                const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                line.setAttribute('x1', '0');
                line.setAttribute('y1', startY.toString());
                line.setAttribute('x2', svgWidth.toString());
                line.setAttribute('y2', startY.toString());
                line.classList.add('added');
                meldConnections.appendChild(line);
                newLineNum++;
            });
        } else {
            // 未改变的行
            lines.forEach(() => {
                const y = oldLineNum * lineHeight + lineHeight / 2;
                const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                line.setAttribute('x1', '0');
                line.setAttribute('y1', y.toString());
                line.setAttribute('x2', svgWidth.toString());
                line.setAttribute('y2', y.toString());
                meldConnections.appendChild(line);
                oldLineNum++;
                newLineNum++;
            });
        }
    });
}

// HTML 转义
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 同步滚动
function syncScroll(source, target) {
    const percentage = source.scrollTop / (source.scrollHeight - source.clientHeight);
    target.scrollTop = percentage * (target.scrollHeight - target.clientHeight);
}

oldText.addEventListener('scroll', () => {
    syncScroll(oldText, newText);
});

newText.addEventListener('scroll', () => {
    syncScroll(newText, oldText);
});

// 输入监听 - 实时对比
oldText.addEventListener('input', performMeldDiff);
newText.addEventListener('input', performMeldDiff);

// 更新统计信息
function updateStats(diff) {
    let addedCount = 0;
    let removedCount = 0;
    let addedLines = 0;
    let removedLines = 0;

    diff.forEach(part => {
        const lines = part.value.split('\n').filter(l => l !== '').length;

        if (part.added) {
            addedCount += part.value.length;
            addedLines += lines;
        }
        if (part.removed) {
            removedCount += part.value.length;
            removedLines += lines;
        }
    });

    stats.innerHTML = `
        <span class="added">+${addedLines} 行 / +${addedCount} 字符</span>
        <span class="removed">-${removedLines} 行 / -${removedCount} 字符</span>
    `;
}
