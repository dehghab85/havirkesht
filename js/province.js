// js/province.js
let allProvinces = [];

document.addEventListener('DOMContentLoaded', () => {
    if (!localStorage.getItem('accessToken')) {
        window.location.href = 'index.html';
        return;
    }
    loadProvinces();
});

async function loadProvinces() {
    const tableBody = document.getElementById('table-body');
    if(!tableBody) return;

    try {
        const response = await fetch(`${API_BASE_URL}/province/`, {
            method: 'GET',
            headers: getHeaders()
        });

        if (response.ok) {
            const data = await response.json();
            // طبق swagger خروجی PaginatedResponse است و لیست در data.items قرار دارد
            allProvinces = data.items || []; 
            renderTable(allProvinces);
            
            const totalCount = document.getElementById('total-count');
            if(totalCount) totalCount.innerText = data.total || allProvinces.length;

        } else if (response.status === 401) {
            logout(); // توکن منقضی شده
        } else {
            tableBody.innerHTML = '<tr><td colspan="4" class="text-center py-4 text-red-500">خطا در دریافت اطلاعات</td></tr>';
        }
    } catch (error) {
        console.error(error);
        tableBody.innerHTML = '<tr><td colspan="4" class="text-center py-4 text-red-500">خطا در اتصال به سرور</td></tr>';
    }
}

function renderTable(provinces) {
    const tableBody = document.getElementById('table-body');
    tableBody.innerHTML = '';

    if (provinces.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="4" class="text-center py-8 text-gray-500">هیچ استانی ثبت نشده است</td></tr>';
        return;
    }

    provinces.forEach((item, index) => {
        const row = document.createElement('tr');
        row.className = 'hover:bg-gray-50 transition-colors';

        // چون سرور خودش تاریخ شمسی می‌فرستد، مستقیم از آن استفاده می‌کنیم
        const dateStr = item.created_at ? item.created_at : '-';

        row.innerHTML = `
            <td class="px-6 py-4 text-sm text-gray-600">${index + 1}</td>
            <td class="px-6 py-4 text-sm font-medium text-gray-800">${item.province}</td>
            <td class="px-6 py-4 text-sm text-gray-500" dir="ltr" style="text-align: right;">${dateStr}</td>
            <td class="px-6 py-4 text-sm">
                <button onclick="deleteProvince('${item.province}')" class="text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 p-2 rounded-lg transition-all" title="حذف">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}



// مدال
const modal = document.getElementById('add-modal');
function openModal() {
    modal.classList.remove('hidden');
    // انیمیشن کوچک
    setTimeout(() => {
        modal.classList.remove('opacity-0');
        modal.querySelector('div[class*="transform"]').classList.remove('scale-95');
        modal.querySelector('div[class*="transform"]').classList.add('scale-100');
    }, 10);
}

function closeModal() {
    modal.classList.add('opacity-0');
    modal.querySelector('div[class*="transform"]').classList.remove('scale-100');
    modal.querySelector('div[class*="transform"]').classList.add('scale-95');
    setTimeout(() => {
        modal.classList.add('hidden');
        document.getElementById('provinceName').value = '';
    }, 300);
}

async function saveProvince() {
    const nameInput = document.getElementById('provinceName');
    const name = nameInput.value.trim();

    if (!name) {
        showError('لطفاً نام استان را وارد کنید');
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/province/`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({ province: name }) // کلید province
        });

        if (response.ok) {
            showSuccess('استان با موفقیت ثبت شد');
            closeModal();
            loadProvinces();
        } else {
            const errData = await response.json();
            showError('خطا در ثبت: ' + (errData.detail || 'مشکلی پیش آمد'));
        }
    } catch (error) {
        showError('خطا در ارتباط با سرور');
    }
}

async function deleteProvince(provinceName) {
    const result = await confirmDelete('حذف استان', `آیا از حذف استان "${provinceName}" مطمئن هستید؟`);
    
    if (result.isConfirmed) {
        try {
            const response = await fetch(`${API_BASE_URL}/province/${provinceName}`, {
                method: 'DELETE',
                headers: getHeaders()
            });

            if (response.ok) {
                showSuccess('استان حذف شد');
                loadProvinces();
            } else {
                showError('خطا در حذف استان');
            }
        } catch (error) {
            showError('خطا در ارتباط با سرور');
        }
    }
}
