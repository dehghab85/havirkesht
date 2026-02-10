// js/villages.js

document.addEventListener('DOMContentLoaded', () => {
    // 1. بررسی توکن
    const token = localStorage.getItem('accessToken');
    if (!token) {
        window.location.href = 'index.html';
        return;
    }

    // 2. اجرای توابع بارگذاری
    loadCities(); 
    loadVillages();
});

// نکته: خط تعریف API_BASE_URL حذف شد چون قبلاً در فایل‌های دیگر تعریف شده است.

// نام تابع را تغییر دادیم تا تداخل ایجاد نشود
function getAuthHeaders() {
    const token = localStorage.getItem('accessToken');
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
}

// دریافت شهرها برای پر کردن لیست کشویی
async function loadCities() {
    const citySelect = document.getElementById('citySelect');
    if (!citySelect) return;

    try {
        // از متغیر سراسری API_BASE_URL استفاده می‌کنیم
        const response = await fetch(`${API_BASE_URL}/city/`, {
            headers: getAuthHeaders()
        });
        if (response.ok) {
            const data = await response.json();
            const cities = Array.isArray(data) ? data : (data.items || []);
            
            citySelect.innerHTML = '<option value="">انتخاب کنید...</option>';
            cities.forEach(city => {
                const opt = document.createElement('option');
                opt.value = city.id;
                // نمایش نام شهر (چه در فیلد city باشد چه name)
                opt.textContent = city.city || city.name || 'بدون نام'; 
                citySelect.appendChild(opt);
            });
        }
    } catch (err) {
        console.error("Error loading cities", err);
    }
}

// دریافت و نمایش لیست روستاها
async function loadVillages() {
    const tableBody = document.getElementById('table-body');
    if (!tableBody) return;

    try {
        const response = await fetch(`${API_BASE_URL}/village/`, {
            headers: getAuthHeaders()
        });

        if (response.ok) {
            const data = await response.json();
            const items = Array.isArray(data) ? data : (data.items || []);
            
            // بروزرسانی تعداد کل
            const totalCount = (typeof data.total !== 'undefined') ? data.total : items.length;
            const totalEl = document.getElementById('total-count');
            if(totalEl) totalEl.innerText = totalCount;

            tableBody.innerHTML = '';
            
            if (items.length === 0) {
                tableBody.innerHTML = '<tr><td colspan="4" class="text-center py-6 text-gray-500">هیچ روستایی ثبت نشده است</td></tr>';
                return;
            }

            items.forEach((item, index) => {
                // *** اصلاح نام شهر طبق JSON ارسالی شما ***
                // اگر فیلد city یک رشته باشد، آن را نشان می‌دهیم
                let cityName = '-';
                if (typeof item.city === 'string') {
                    cityName = item.city;
                } else if (item.city && item.city.city) {
                    cityName = item.city.city; // اگر آبجکت باشد
                } else if (item.city_name) {
                    cityName = item.city_name;
                }

                const row = document.createElement('tr');
                row.className = 'hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0';
                row.innerHTML = `
                    <td class="px-6 py-4 text-sm text-gray-600">${index + 1}</td>
                    <td class="px-6 py-4 text-sm font-medium text-gray-800">${item.village}</td>
                    <td class="px-6 py-4 text-sm text-gray-500">${cityName}</td>
                    <td class="px-6 py-4 text-sm">
                        <button onclick="deleteVillage('${item.village}')" class="text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 p-2 rounded-lg transition-all" title="حذف">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </td>
                `;
                tableBody.appendChild(row);
            });
        } else if (response.status === 401) {
            localStorage.removeItem('accessToken');
            window.location.href = 'index.html';
        }
    } catch (error) {
        console.error(error);
        tableBody.innerHTML = '<tr><td colspan="4" class="text-center py-6 text-red-500">خطا در اتصال به سرور</td></tr>';
    }
}

// --- توابع مربوط به مودال ---

const modal = document.getElementById('add-modal');

function openModal() {
    if(!modal) return;
    modal.classList.remove('hidden');
    setTimeout(() => {
        modal.classList.remove('opacity-0');
        const content = modal.querySelector('div[class*="transform"]');
        if(content) {
            content.classList.remove('scale-95');
            content.classList.add('scale-100');
        }
    }, 10);
}

function closeModal() {
    if(!modal) return;
    modal.classList.add('opacity-0');
    const content = modal.querySelector('div[class*="transform"]');
    if(content) {
        content.classList.remove('scale-100');
        content.classList.add('scale-95');
    }
    setTimeout(() => {
        modal.classList.add('hidden');
        const vName = document.getElementById('villageName');
        const cSelect = document.getElementById('citySelect');
        if(vName) vName.value = '';
        if(cSelect) cSelect.value = '';
    }, 300);
}

// تابع ذخیره روستا
async function saveVillage() {
    const nameInput = document.getElementById('villageName');
    const citySelect = document.getElementById('citySelect');
    
    if(!nameInput || !citySelect) return;

    const name = nameInput.value.trim();
    const cityId = citySelect.value;

    if (!name || !cityId) {
        if(typeof Swal !== 'undefined') {
            Swal.fire({ icon: 'warning', title: 'خطا', text: 'لطفاً نام روستا و شهر را وارد کنید' });
        } else {
            alert('لطفاً نام روستا و شهر را وارد کنید');
        }
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/village/`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ 
                village: name,
                city_id: parseInt(cityId)
            })
        });

        if (response.ok) {
            if(typeof Swal !== 'undefined') {
                Swal.fire({ icon: 'success', title: 'موفق', text: 'روستا با موفقیت ثبت شد', timer: 1500, showConfirmButton: false });
            } else {
                alert('ثبت شد');
            }
            closeModal();
            loadVillages();
        } else {
            const err = await response.json();
            const msg = err.detail || 'خطا در ثبت';
            if(typeof Swal !== 'undefined') Swal.fire({ icon: 'error', title: 'خطا', text: msg });
            else alert(msg);
        }
    } catch (error) {
        console.error(error);
        alert('خطا در ارتباط با سرور');
    }
}

// تابع حذف روستا
async function deleteVillage(villageName) {
    let isConfirmed = false;
    
    if(typeof Swal !== 'undefined') {
        const result = await Swal.fire({
            title: 'آیا مطمئن هستید؟',
            text: `روستای "${villageName}" حذف خواهد شد!`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'بله، حذف کن',
            cancelButtonText: 'انصراف'
        });
        isConfirmed = result.isConfirmed;
    } else {
        isConfirmed = confirm(`آیا از حذف ${villageName} مطمئن هستید؟`);
    }

    if (isConfirmed) {
        try {
            const response = await fetch(`${API_BASE_URL}/village/${villageName}`, {
                method: 'DELETE',
                headers: getAuthHeaders()
            });

            if (response.ok) {
                if(typeof Swal !== 'undefined') Swal.fire('حذف شد!', 'روستا با موفقیت حذف شد.', 'success');
                loadVillages();
            } else {
                const err = await response.json();
                if(typeof Swal !== 'undefined') Swal.fire('خطا', err.detail || 'مشکلی پیش آمد', 'error');
                else alert(err.detail);
            }
        } catch (error) {
            alert('خطا در ارتباط با سرور');
        }
    }
}
