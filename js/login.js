// js/login.js
document.addEventListener('DOMContentLoaded', () => {
    // چک کردن توکن فعلی
    if (localStorage.getItem('accessToken')) {
        window.location.href = 'province.html';
        return;
    }

    const loginForm = document.getElementById('login-form');
    if (!loginForm) return;

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value.trim();
        const loginBtn = document.getElementById('login-btn');

        if (!username || !password) {
            showError('لطفاً نام کاربری و رمز عبور را وارد کنید');
            return;
        }

        const originalText = loginBtn.innerHTML;
        loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> در حال بررسی...';
        loginBtn.disabled = true;

        try {
            // فرمت استاندارد OAuth2 (x-www-form-urlencoded)
            const formData = new URLSearchParams();
            formData.append('username', username);
            formData.append('password', password);

            const response = await fetch(`${API_BASE_URL}/token`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                body: formData
            });

            if (response.ok) {
                const data = await response.json();
                localStorage.setItem('accessToken', data.access_token);
                if(data.refresh_token) localStorage.setItem('refreshToken', data.refresh_token);
                
                showSuccess('ورود موفقیت‌آمیز');
                setTimeout(() => {
                    window.location.href = 'province.html';
                }, 1000);
            } else {
                showError('نام کاربری یا رمز عبور اشتباه است');
                loginBtn.innerHTML = originalText;
                loginBtn.disabled = false;
            }
        } catch (error) {
            console.error(error);
            showError('خطا در برقراری ارتباط با سرور (مطمئن شوید سرور روشن است)');
            loginBtn.innerHTML = originalText;
            loginBtn.disabled = false;
        }
    });
});
