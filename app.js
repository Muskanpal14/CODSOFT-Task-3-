/**
 * Simple Password Generator Logic
 */
(function () {
    'use strict';

    // Cryptographically secure random generator
    function getRandomInt(max) {
        if (max <= 0) return 0;
        const array = new Uint32Array(1);
        const maxUint32 = 0xFFFFFFFF;
        const limit = maxUint32 - (maxUint32 % max);
        let val;
        do {
            window.crypto.getRandomValues(array);
            val = array[0];
        } while (val >= limit);
        return val % max;
    }

    function getRandomChar(str) {
        if (!str) return '';
        return str[getRandomInt(str.length)];
    }

    function shuffle(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = getRandomInt(i + 1);
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }

    const CHARS = {
        uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
        lowercase: 'abcdefghijklmnopqrstuvwxyz',
        digits: '0123456789',
        symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?'
    };

    // DOM Elements
    const elDisplay = document.getElementById('password-display');
    const btnCopy = document.getElementById('btn-copy');
    const btnRegenerate = document.getElementById('btn-regenerate');
    const btnGenerateMain = document.getElementById('btn-generate-main');
    
    const sliderLength = document.getElementById('length-slider');
    const txtLengthVal = document.getElementById('length-val');
    
    const chkUpper = document.getElementById('chk-uppercase');
    const chkLower = document.getElementById('chk-lowercase');
    const chkDigits = document.getElementById('chk-digits');
    const chkSymbols = document.getElementById('chk-symbols');

    const meterBars = [
        document.getElementById('meter-bar-1'),
        document.getElementById('meter-bar-2'),
        document.getElementById('meter-bar-3'),
        document.getElementById('meter-bar-4')
    ];
    const txtStrength = document.getElementById('strength-text');

    const bulkSelect = document.getElementById('bulk-count');
    const btnGenerateBulk = document.getElementById('btn-generate-bulk');
    const btnExportTxt = document.getElementById('btn-export-txt');
    const bulkResults = document.getElementById('bulk-results');
    const toast = document.getElementById('toast');

    let bulkList = [];

    // Main Password Generator Function
    function generatePassword() {
        const length = parseInt(sliderLength.value, 10);
        let pool = '';
        const required = [];

        if (chkUpper.checked) {
            pool += CHARS.uppercase;
            required.push(getRandomChar(CHARS.uppercase));
        }
        if (chkLower.checked) {
            pool += CHARS.lowercase;
            required.push(getRandomChar(CHARS.lowercase));
        }
        if (chkDigits.checked) {
            pool += CHARS.digits;
            required.push(getRandomChar(CHARS.digits));
        }
        if (chkSymbols.checked) {
            pool += CHARS.symbols;
            required.push(getRandomChar(CHARS.symbols));
        }

        // Prevent empty selection
        if (!pool) {
            chkLower.checked = true;
            pool = CHARS.lowercase;
            required.push(getRandomChar(CHARS.lowercase));
        }

        const remaining = Math.max(0, length - required.length);
        const result = [...required];

        for (let i = 0; i < remaining; i++) {
            result.push(getRandomChar(pool));
        }

        const password = shuffle(result).join('');
        elDisplay.value = password;

        updateStrength(password, pool.length);
    }

    // Calculate & Update Strength Meter
    function updateStrength(password, poolSize) {
        if (!password) return;

        const entropy = password.length * Math.log2(poolSize || 1);
        let level = 1;
        let label = 'Weak';
        let color = '#ef4444'; // Red

        if (entropy >= 80) {
            level = 4;
            label = 'Very Strong';
            color = '#10b981'; // Green
        } else if (entropy >= 55) {
            level = 3;
            label = 'Strong';
            color = '#3b82f6'; // Blue
        } else if (entropy >= 35) {
            level = 2;
            label = 'Medium';
            color = '#f59e0b'; // Amber
        }

        txtStrength.textContent = label;
        txtStrength.style.color = color;

        meterBars.forEach((bar, index) => {
            if (index < level) {
                bar.style.backgroundColor = color;
            } else {
                bar.style.backgroundColor = '#334155';
            }
        });
    }

    // Copy to Clipboard
    function copyPassword() {
        const password = elDisplay.value;
        if (!password) return;

        navigator.clipboard.writeText(password).then(() => {
            showToast('Password copied to clipboard!');
        }).catch(() => {
            const textarea = document.createElement('textarea');
            textarea.value = password;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            showToast('Password copied to clipboard!');
        });
    }

    function showToast(msg) {
        toast.textContent = msg;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 2000);
    }

    // Event Listeners
    sliderLength.addEventListener('input', (e) => {
        txtLengthVal.textContent = e.target.value;
        generatePassword();
    });

    [chkUpper, chkLower, chkDigits, chkSymbols].forEach(chk => {
        chk.addEventListener('change', () => generatePassword());
    });

    btnRegenerate.addEventListener('click', () => generatePassword());
    btnGenerateMain.addEventListener('click', () => generatePassword());
    btnCopy.addEventListener('click', () => copyPassword());

    // Bulk Generation
    btnGenerateBulk.addEventListener('click', () => {
        const count = parseInt(bulkSelect.value, 10);
        bulkList = [];
        bulkResults.innerHTML = '';

        for (let i = 0; i < count; i++) {
            generatePassword();
            const pwd = elDisplay.value;
            bulkList.push(pwd);

            const item = document.createElement('div');
            item.className = 'bulk-item';
            item.innerHTML = `<span>${i + 1}. ${pwd}</span>`;
            bulkResults.appendChild(item);
        }
    });

    btnExportTxt.addEventListener('click', () => {
        if (bulkList.length === 0) {
            showToast('Generate a batch first!');
            return;
        }
        const blob = new Blob([bulkList.join('\n')], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `passwords_${Date.now()}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    });

    // Initial Generation
    generatePassword();
})();
