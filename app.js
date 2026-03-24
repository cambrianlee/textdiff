// DOM 元素
const oldText = document.getElementById('oldText');
const newText = document.getElementById('newText');
const diffBtn = document.getElementById('diffBtn');
const clearBtn = document.getElementById('clearBtn');
const sampleBtn = document.getElementById('sampleBtn');
const lineByLineCheckbox = document.getElementById('lineByLine');
const darkModeCheckbox = document.getElementById('darkMode');
const meldModeCheckbox = document.getElementById('meldMode');
const resultContainer = document.getElementById('resultContainer');
const diffOutput = document.getElementById('diffOutput');
const stats = document.getElementById('stats');
const copyOld = document.getElementById('copyOld');
const copyNew = document.getElementById('copyNew');

// Meld 模式元素
const normalMode = document.getElementById('normalMode');
const meldModeContainer = document.getElementById('meldModeContainer');
const meldOldText = document.getElementById('meldOldText');
const meldNewText = document.getElementById('meldNewText');
const meldOldDiff = document.getElementById('meldOldDiff');
const meldNewDiff = document.getElementById('meldNewDiff');
const meldConnections = document.getElementById('meldConnections');
const copyMeldOld = document.getElementById('copyMeldOld');
const copyMeldNew = document.getElementById('copyMeldNew');

// 示例文本
const sampleOldText = `欢迎使用文本比对工具
这是一个纯前端实现的在线工具
可以帮助你快速对比文本差异
支持行内和逐行对比模式
文本不会上传到服务器，保护隐私`;

const sampleNewText = `欢迎使用文本比对工具
这是一个纯前端实现的在线工具
可以帮助你快速对比文本差异
支持行内、逐行和并排对比模式
文本不会上传到服务器，保护隐私
新增了暗色模式支持`;

// 主比对函数
function performDiff() {
    const oldContent = oldText.value;
    const newContent = newText.value;

    if (!oldContent.trim() && !newContent.trim()) {
        alert('请输入需要对比的文本');
        return;
    }

    let diff;
    const isLineByLine = lineByLineCheckbox.checked;

    if (isLineByLine) {
        // 逐行对比
        diff = Diff.diffLines(oldContent, newContent);
    } else {
        // 字符/单词级别对比
        diff = Diff.diffChars(oldContent, newContent);
    }

    displayDiff(diff);
}

// 显示比对结果
function displayDiff(diff) {
    let addedCount = 0;
    let removedCount = 0;
    let html = '';

    diff.forEach(part => {
        const className = part.added ? 'diff-added' :
                         part.removed ? 'diff-removed' :
                         'diff-unchanged';

        if (part.added) addedCount += part.value.length;
        if (part.removed) removedCount += part.value.length;

        // 处理换行符，让它们可见
        const displayValue = part.value
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/\n/g, '⏎\n');

        html += `<span class="diff-line ${className}">${displayValue}</span>`;
    });

    diffOutput.innerHTML = html;
    stats.innerHTML = `
        <span class="added">+${addedCount} 字符</span>
        <span class="removed">-${removedCount} 字符</span>
    `;
    resultContainer.style.display = 'block';

    // 滚动到结果区域
    resultContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// 清空所有内容
function clearAll() {
    oldText.value = '';
    newText.value = '';
    meldOldText.value = '';
    meldNewText.value = '';
    resultContainer.style.display = 'none';

    if (isMeldMode) {
        performMeldDiff();
    }
}

// 加载示例文本
function loadSample() {
    oldText.value = sampleOldText;
    newText.value = sampleNewText;

    if (isMeldMode) {
        meldOldText.value = sampleOldText;
        meldNewText.value = sampleNewText;
        performMeldDiff();
    }
}

// 复制功能
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        alert('已复制到剪贴板');
    }).catch(() => {
        // 降级方案
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        alert('已复制到剪贴板');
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
diffBtn.addEventListener('click', performDiff);
clearBtn.addEventListener('click', clearAll);
sampleBtn.addEventListener('click', loadSample);

copyOld.addEventListener('click', () => copyToClipboard(oldText.value));
copyNew.addEventListener('click', () => copyToClipboard(newText.value));

darkModeCheckbox.addEventListener('change', (e) => {
    toggleDarkMode(e.target.checked);
});

// 键盘快捷键
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Enter: 执行比对
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        performDiff();
    }

    // Escape: 清空
    if (e.key === 'Escape') {
        clearAll();
    }
});

// 初始化
initDarkMode();

// 自动聚焦到第一个输入框
oldText.focus();

// ==================== Meld 并排模式 ====================

// 当前模式状态
let isMeldMode = false;

// 模式切换
meldModeCheckbox.addEventListener('change', (e) => {
    isMeldMode = e.target.checked;
    toggleMode();
});

function toggleMode() {
    if (isMeldMode) {
        // 切换到 Meld 模式
        // 同步文本内容
        meldOldText.value = oldText.value;
        meldNewText.value = newText.value;

        normalMode.style.display = 'none';
        resultContainer.style.display = 'none';
        meldModeContainer.style.display = 'grid';

        // 执行 diff
        performMeldDiff();
    } else {
        // 切换到普通模式
        oldText.value = meldOldText.value;
        newText.value = meldNewText.value;

        meldModeContainer.style.display = 'none';
        normalMode.style.display = 'grid';
    }
}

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

// 执行 Meld 模式的 diff 计算
const performMeldDiff = debounce(() => {
    if (!isMeldMode) return;

    const oldContent = meldOldText.value;
    const newContent = meldNewText.value;

    // 逐行对比
    const diff = Diff.diffLines(oldContent, newContent);

    renderMeldDiff(diff);
    drawConnections(diff);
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

meldOldText.addEventListener('scroll', () => {
    if (isMeldMode) {
        syncScroll(meldOldText, meldNewText);
    }
});

meldNewText.addEventListener('scroll', () => {
    if (isMeldMode) {
        syncScroll(meldNewText, meldOldText);
    }
});

// Meld 模式输入监听
meldOldText.addEventListener('input', performMeldDiff);
meldNewText.addEventListener('input', performMeldDiff);

// Meld 模式复制功能
copyMeldOld.addEventListener('click', () => copyToClipboard(meldOldText.value));
copyMeldNew.addEventListener('click', () => copyToClipboard(meldNewText.value));

// 检测是否为移动设备
function isMobile() {
    return window.innerWidth <= 768;
}

// 移动端自动禁用 Meld 模式
if (isMobile()) {
    meldModeCheckbox.disabled = true;
    meldModeCheckbox.title = '并排模式仅在桌面端可用';
}
