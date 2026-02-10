// villages.js

const token = checkAuth(); // از config.js
let currentPage = 1;
const pageSize = 50; // مقدار استاندارد برای هماهنگی با API

document.addEventListener('DOMContentLoaded', () => {
    loadVillages(currentPage);
    loadCities(); // لود کردن لیست شهرها برای فرم افزودن
});

// دریافت لیست شهرها برای دراپ‌داون فرم
async function loadCities() {
    try {
        const response = await fetch(`${BASE_URL}/city/`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
            const cities = await response.json();
            const citySelect = document.getElementById('citySelect');
            let options = '<option value="">انتخاب شهرستان...</option>';
            cities.forEach(city => {
                // فرض بر این است که آبجکت شهر دارای id و title/name است
                options += `<option value="${city.id}">${city.title || city.name}</option>`;
            });
            citySelect.innerHTML = options;
        }
    } catch (error) {
        console.error("خطا در بارگذاری لیست شهرها:", error);
    }
}

async function loadVillages(page = 1) {
    currentPage = page;
    const tableBody = document.getElementById('tableBody');
    const loadingState = document.getElementById('loadingState');
    const emptyState = document.getElementById('emptyState');

    tableBody.innerHTML = '';
    loadingState.classList.remove('hidden');
    emptyState.classList.add('hidden');

    try {
        // اعمال صفحه‌بندی مشابه استان‌ها
        const response = await fetch(`${BASE_URL}/village/?page=${currentPage}&size=${pageSize}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json'
            }
        });

        if (response.ok) {
            const data = await response.json();
            // مدیریت فرمت‌های مختلف پاسخ سرور (Array یا Object دارای items)
            const items = Array.isArray(data) ? data : (data.items || []);
            
            if (items.length === 0) {
                emptyState.classList.remove('hidden');
            } else {
                renderTable(items);
            }
        } else if (response.status === 401) {
            logout();
        } else {
            console.error("خطا در دریافت اطلاعات. وضعیت:", response.status);
            emptyState.innerHTML = '<p class="text-red-500">خطا در دریافت اطلاعات روستاها.</p>';
            emptyState.classList.remove('hidden');
        }
    } catch (error) {
        console.error('خطا در برقراری ارتباط:', error);
        emptyState.innerHTML = '<p class="text-red-500">خطا در برقراری ارتباط با سرور.</p>';
        emptyState.classList.remove('hidden');
    } finally {
        loadingState.classList.add('hidden');
    }
}

function renderTable(items) {
    const tableBody = document.getElementById('tableBody');
    
    tableBody.innerHTML = items.map(item => {
        const provinceTitle = item.province || "نامشخص";
        const shamsiDate = item.created_at || "---";

        return `
            <tr class="hover:bg-gray-50 border-b border-gray-100 last:border-0 transition-colors">
                <td class="p-4 text-right text-gray-700 font-medium">${provinceTitle}</td>
                <!-- خانه‌ی مربوط به شهرستان از اینجا حذف شد -->
                <td class="p-4 text-right text-gray-500 dir-ltr">${shamsiDate}</td>
                <td class="p-4 text-center">
                    <button onclick="deleteProvince('${provinceTitle}')" class="text-gray-400 hover:text-red-500 transition-colors p-1" title="حذف">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}


async function addVillage() {
    const nameInput = document.getElementById('villageName');
    const citySelect = document.getElementById('citySelect');

    const name = nameInput.value.trim();
    const cityId = citySelect.value;

    if (!name || !cityId) return alert('لطفا نام روستا و شهرستان را انتخاب کنید');

    try {
        const response = await fetch(`${BASE_URL}/village/`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: name,
                city_id: parseInt(cityId)
            })
        });

        if (response.ok) {
            alert('روستا با موفقیت ثبت شد');
            closeModal();
            loadVillages(1);
        } else {
            const err = await response.json();
            alert(err.detail || 'خطا در ثبت روستا');
        }
    } catch (error) {
        alert('خطا در ارتباط با سرور');
    }
}

async function deleteVillage(id) {
    if (!confirm('آیا از حذف این روستا مطمئن هستید؟')) return;

    try {
        const response = await fetch(`${BASE_URL}/village/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            alert('روستا حذف شد');
            loadVillages(currentPage);
        } else {
            const err = await response.json();
            alert(err.detail || 'خطا در حذف');
        }
    } catch (error) {
        alert('خطا در ارتباط با سرور');
    }
}

// مدیریت مودال
function openModal() {
    document.getElementById('modalOverlay').classList.remove('hidden');
    document.getElementById('modalOverlay').classList.add('flex');
    document.getElementById('villageName').value = '';
    document.getElementById('citySelect').value = '';
    document.getElementById('villageName').focus();
}

function closeModal() {
    document.getElementById('modalOverlay').classList.add('hidden');
    document.getElementById('modalOverlay').classList.remove('flex');
}

document.getElementById('modalOverlay').addEventListener('click', function(e) {
    if (e.target === this) closeModal();
});
