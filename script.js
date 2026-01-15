// PassForge 密码生成器 - JavaScript 功能实现

class PasswordGenerator {
    constructor() {
        this.history = this.loadHistory();
        this.init();
    }

    init() {
        this.bindEvents();
        this.updateLengthDisplay();
        this.renderHistory();
    }

    bindEvents() {
        // 生成密码按钮
        document.getElementById('generate-btn').addEventListener('click', () => {
            this.generatePassword();
        });

        // 复制密码按钮
        document.getElementById('copy-btn').addEventListener('click', () => {
            this.copyPassword();
        });

        // 长度滑块
        document.getElementById('length-slider').addEventListener('input', () => {
            this.updateLengthDisplay();
            if (document.getElementById('password-output').value) {
                this.generatePassword();
            }
        });

        // 字符类型复选框
        const checkboxes = ['uppercase', 'lowercase', 'numbers', 'symbols'];
        checkboxes.forEach(id => {
            document.getElementById(id).addEventListener('change', () => {
                if (document.getElementById('password-output').value) {
                    this.generatePassword();
                }
            });
        });

        // 清空历史按钮
        document.getElementById('clear-history').addEventListener('click', () => {
            this.clearHistory();
        });

        // 密码输出框点击选中
        document.getElementById('password-output').addEventListener('click', (e) => {
            e.target.select();
        });
    }

    generatePassword() {
        const length = parseInt(document.getElementById('length-slider').value);
        const useUppercase = document.getElementById('uppercase').checked;
        const useLowercase = document.getElementById('lowercase').checked;
        const useNumbers = document.getElementById('numbers').checked;
        const useSymbols = document.getElementById('symbols').checked;

        // 检查至少选择了一种字符类型
        if (!useUppercase && !useLowercase && !useNumbers && !useSymbols) {
            this.showNotification('请至少选择一种字符类型', 'error');
            return;
        }

        const password = this.generatePasswordString(length, {
            uppercase: useUppercase,
            lowercase: useLowercase,
            numbers: useNumbers,
            symbols: useSymbols
        });

        document.getElementById('password-output').value = password;
        this.addToHistory(password);
        this.updateStrengthIndicator(password);
    }

    generatePasswordString(length, options) {
        let charset = '';
        let password = '';

        // 构建字符集
        if (options.uppercase) charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        if (options.lowercase) charset += 'abcdefghijklmnopqrstuvwxyz';
        if (options.numbers) charset += '0123456789';
        if (options.symbols) charset += '!@#$%^&*()_+-=[]{}|;:,.<>?';

        // 确保每种选中的字符类型至少出现一次
        const requiredChars = [];
        if (options.uppercase) requiredChars.push(this.getRandomChar('ABCDEFGHIJKLMNOPQRSTUVWXYZ'));
        if (options.lowercase) requiredChars.push(this.getRandomChar('abcdefghijklmnopqrstuvwxyz'));
        if (options.numbers) requiredChars.push(this.getRandomChar('0123456789'));
        if (options.symbols) requiredChars.push(this.getRandomChar('!@#$%^&*()_+-=[]{}|;:,.<>?'));

        // 填充剩余字符
        for (let i = requiredChars.length; i < length; i++) {
            password += this.getRandomChar(charset);
        }

        // 随机打乱密码
        password = requiredChars.join('') + password;
        return this.shuffleString(password);
    }

    getRandomChar(charset) {
        return charset[Math.floor(Math.random() * charset.length)];
    }

    shuffleString(str) {
        const array = str.split('');
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array.join('');
    }

    updateLengthDisplay() {
        const length = document.getElementById('length-slider').value;
        document.getElementById('length-display').textContent = length;
    }

    updateStrengthIndicator(password) {
        const strength = this.calculatePasswordStrength(password);
        const strengthBar = document.getElementById('strength-bar');
        const strengthText = document.getElementById('strength-text');
        const crackTime = document.getElementById('crack-time');

        // 移除之前的强度类
        strengthBar.className = 'strength-bar';

        // 添加新的强度类和样式
        let strengthClass, strengthLabel, crackTimeText, percentage;

        switch (strength.level) {
            case 'weak':
                strengthClass = 'strength-weak';
                strengthLabel = '弱';
                crackTimeText = '破解时间：几秒钟';
                percentage = 25;
                break;
            case 'fair':
                strengthClass = 'strength-fair';
                strengthLabel = '一般';
                crackTimeText = '破解时间：几分钟';
                percentage = 50;
                break;
            case 'good':
                strengthClass = 'strength-good';
                strengthLabel = '强';
                crackTimeText = '破解时间：数月';
                percentage = 75;
                break;
            case 'strong':
                strengthClass = 'strength-strong';
                strengthLabel = '极强';
                crackTimeText = '破解时间：数年';
                percentage = 100;
                break;
        }

        strengthBar.classList.add(strengthClass);
        document.getElementById('strength-fill').style.width = `${percentage}%`;
        strengthText.textContent = strengthLabel;
        crackTime.textContent = crackTimeText;
    }

    calculatePasswordStrength(password) {
        let score = 0;
        const length = password.length;

        // 长度评分
        if (length >= 8) score += 1;
        if (length >= 12) score += 1;
        if (length >= 16) score += 1;
        if (length >= 20) score += 1;

        // 字符类型评分
        const hasLower = /[a-z]/.test(password);
        const hasUpper = /[A-Z]/.test(password);
        const hasNumbers = /\d/.test(password);
        const hasSymbols = /[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password);

        const types = [hasLower, hasUpper, hasNumbers, hasSymbols].filter(Boolean).length;
        score += types;

        // 额外奖励
        if (types >= 3) score += 1;
        if (types >= 4) score += 1;

        // 确定强度等级
        let level;
        if (score < 4) level = 'weak';
        else if (score < 6) level = 'fair';
        else if (score < 8) level = 'good';
        else level = 'strong';

        return { level, score };
    }

    copyPassword() {
        const passwordInput = document.getElementById('password-output');
        const password = passwordInput.value;

        if (!password) {
            this.showNotification('请先生成密码', 'warning');
            return;
        }

        // 复制到剪贴板
        navigator.clipboard.writeText(password).then(() => {
            this.showNotification('密码已复制到剪贴板！', 'success');
            // 短暂高亮显示
            passwordInput.style.backgroundColor = '#d1fae5';
            setTimeout(() => {
                passwordInput.style.backgroundColor = '';
            }, 200);
        }).catch(err => {
            // 降级方案：选中文本
            passwordInput.select();
            document.execCommand('copy');
            this.showNotification('密码已复制到剪贴板！', 'success');
        });
    }

    addToHistory(password) {
        // 避免重复添加相同的密码
        if (this.history.length > 0 && this.history[0] === password) {
            return;
        }

        // 添加到历史记录开头
        this.history.unshift(password);

        // 限制历史记录数量
        if (this.history.length > 10) {
            this.history = this.history.slice(0, 10);
        }

        this.saveHistory();
        this.renderHistory();
    }

    renderHistory() {
        const historyList = document.getElementById('history-list');
        const emptyHistory = document.querySelector('.empty-history');

        if (this.history.length === 0) {
            historyList.innerHTML = '<div class="empty-history">暂无生成历史</div>';
            return;
        }

        const historyHTML = this.history.map((password, index) => `
            <div class="history-item">
                <div class="history-password">${password}</div>
                <button class="history-copy" data-password="${password}">复制</button>
            </div>
        `).join('');

        historyList.innerHTML = historyHTML;

        // 绑定历史记录复制按钮事件
        document.querySelectorAll('.history-copy').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const password = e.target.dataset.password;
                navigator.clipboard.writeText(password).then(() => {
                    this.showNotification('密码已复制到剪贴板！', 'success');
                });
            });
        });
    }

    clearHistory() {
        if (this.history.length === 0) {
            this.showNotification('历史记录已经是空的', 'info');
            return;
        }

        if (confirm('确定要清空所有历史记录吗？')) {
            this.history = [];
            this.saveHistory();
            this.renderHistory();
            this.showNotification('历史记录已清空', 'success');
        }
    }

    loadHistory() {
        try {
            const history = localStorage.getItem('passforge-history');
            return history ? JSON.parse(history) : [];
        } catch (error) {
            console.warn('加载历史记录失败:', error);
            return [];
        }
    }

    saveHistory() {
        try {
            localStorage.setItem('passforge-history', JSON.stringify(this.history));
        } catch (error) {
            console.warn('保存历史记录失败:', error);
        }
    }

    showNotification(message, type = 'info') {
        // 移除现有的通知
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        // 创建新通知
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;

        document.body.appendChild(notification);

        // 自动移除通知
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 3000);
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    new PasswordGenerator();
});

// 添加键盘快捷键支持
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Enter 生成密码
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        document.getElementById('generate-btn').click();
    }

    // Ctrl/Cmd + C 复制密码（当密码输入框聚焦时）
    if ((e.ctrlKey || e.metaKey) && e.key === 'c') {
        const passwordInput = document.getElementById('password-output');
        if (document.activeElement === passwordInput && passwordInput.value) {
            e.preventDefault();
            document.getElementById('copy-btn').click();
        }
    }
});

// 添加通知样式
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 20px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 1000;
        animation: slideIn 0.3s ease-out;
        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
    }

    .notification-success {
        background: #10b981;
    }

    .notification-error {
        background: #ef4444;
    }

    .notification-warning {
        background: #f59e0b;
    }

    .notification-info {
        background: #3b82f6;
    }

    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(notificationStyles);
