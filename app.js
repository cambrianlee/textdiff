// DOM 元素
const oldText = document.getElementById('oldText');
const newText = document.getElementById('newText');
const diffBtn = document.getElementById('diffBtn');
const clearBtn = document.getElementById('clearBtn');
const sampleBtn = document.getElementById('sampleBtn');
const lineByLineCheckbox = document.getElementById('lineByLine');
const darkModeCheckbox = document.getElementById('darkMode');
const resultContainer = document.getElementById('resultContainer');
const diffOutput = document.getElementById('diffOutput');
const stats = document.getElementById('stats');
const copyOld = document.getElementById('copyOld');
const copyNew = document.getElementById('copyNew');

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
    resultContainer.style.display = 'none';
}

// 加载示例文本
function loadSample() {
    oldText.value = sampleOldText;
    newText.value = sampleNewText;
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
