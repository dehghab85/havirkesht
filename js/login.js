const BASE_URL = "https://edu-api.havirkesht.ir";

// اگر کاربر لاگین است، مستقیم برود به صفحه استان
document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    if (token) {
        window.location.href = 'province.html';
    }
});

async function login(event) {
    event.preventDefault();
    
    const submitBtn = document.getElementById('submitBtn');
    const btnText = document.getElementById('btnText');
    const btnLoader = document.getElementById('btnLoader');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');

    // شروع لودینگ
    submitBtn.disabled = true;
    btnText.classList.add('hidden');
    btnLoader.classList.remove('hidden');

    const formData = new FormData();
    formData.append('username', usernameInput.value);
    formData.append('password', passwordInput.value);

    try {
        const response = await fetch(`${BASE_URL}/token`, {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (response.ok) {
            // ورود موفق
            localStorage.setItem('token', data.access_token);
            
            await Swal.fire({
                icon: 'success',
                title: 'خوش آمدید!',
                text: 'ورود موفقیت‌آمیز بود',
                timer: 1000,
                showConfirmButton: false
            });
            
            // هدایت به صفحه استان‌ها
            window.location.href = 'province.html';
            
        } else {
            // *** اصلاح شده: استفاده مستقیم از Swal ***
            Swal.fire({
                icon: 'error',
                title: 'خطا',
                text: data.detail || 'نام کاربری یا رمز عبور اشتباه است'
            });
        }
    } catch (error) {
        console.error('Login error:', error);
        // *** اصلاح شده: استفاده مستقیم از Swal ***
        Swal.fire({
            icon: 'error',
            title: 'خطای ارتباط',
            text: 'خطا در برقراری ارتباط با سرور. لطفا اتصال اینترنت خود را بررسی کنید.'
        });
    } finally {
        // پایان لودینگ
        submitBtn.disabled = false;
        btnText.classList.remove('hidden');
        btnLoader.classList.add('hidden');
    }
}
