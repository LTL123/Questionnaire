// Initialize LeanCloud
AV.init({
    appId: "XW9UiXhHhAbZp6RzkAWf2AGu-gzGzoHsz",
    appKey: "pGR9WhV5dzjym78QLYpttfpP",
    serverURL: "https://xw9uixhh.lc-cn-n1-shared.com"
});

document.addEventListener('DOMContentLoaded', () => {
    const btnEn = document.getElementById('btn-en');
    const btnZh = document.getElementById('btn-zh');
    const body = document.body;
    const form = document.getElementById('questionnaireForm');
    const statusEl = document.getElementById('status');

    function setStatus(type, enText, zhText) {
        statusEl.className = 'status ' + (type || '');
        statusEl.textContent = body.classList.contains('lang-zh') ? zhText : enText;
    }

    // Language Toggle Logic
    btnEn.addEventListener('click', () => {
        body.classList.remove('lang-zh');
        btnEn.classList.add('active');
        btnZh.classList.remove('active');
    });

    btnZh.addEventListener('click', () => {
        body.classList.add('lang-zh');
        btnZh.classList.add('active');
        btnEn.classList.remove('active');
    });

    // Form Submission Logic
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = body.classList.contains('lang-zh') ? '提交中...' : 'Submitting...';
        setStatus('loading', 'Uploading to LeanCloud...', '正在上传到 LeanCloud...');

        // Gather data
        const formData = new FormData(form);
        const data = {
            name: formData.get('username'),
            q1: formData.get('q1'),
            q2: formData.get('q2'),
            q3: formData.get('q3'),
            q4: formData.get('q4'),
            q5: formData.get('q5'),
            q6: formData.get('q6'),
            userAgent: navigator.userAgent,
            language: body.classList.contains('lang-zh') ? 'zh' : 'en'
        };

        // Create LeanCloud Object
        const QuestionnaireResponse = AV.Object.extend('QuestionnaireResponse');
        const response = new QuestionnaireResponse();
        try {
            const acl = new AV.ACL();
            acl.setPublicReadAccess(true);
            acl.setPublicWriteAccess(true);
            response.setACL(acl);
        } catch (_) {
            // ignore ACL setup errors in case SDK changes
        }

        for (const key in data) {
            response.set(key, data[key]);
        }

        // Save to LeanCloud
        response.save().then((saved) => {
            const id = saved && (saved.id || saved.get && saved.get('objectId'));
            setStatus('success', `Uploaded successfully. Record ID: ${id || 'N/A'}`, `上传成功。记录ID：${id || '未知'}`);
            // Optional verification: fetch by ID to ensure availability
            if (id) {
                const query = new AV.Query('QuestionnaireResponse');
                return query.get(id).then((obj) => {
                    // Confirm fetched
                    setStatus('success', `Verified on server. Record ID: ${id}`, `已在服务器验证。记录ID：${id}`);
                    form.reset();
                });
            } else {
                form.reset();
            }
        }).catch((error) => {
            console.error('Error saving to LeanCloud:', error);
            const msgEn = `Submission failed: ${error && error.message ? error.message : 'Unknown error'}`;
            const msgZh = `提交失败：${error && error.message ? error.message : '未知错误'}`;
            setStatus('error', msgEn, msgZh);
        }).finally(() => {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
        });
    });
});
