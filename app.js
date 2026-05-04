/**
 * AJAX Application "Pobeda"
 * Реализация на чистом JavaScript (Vanilla JS)
 */

document.addEventListener('DOMContentLoaded', () => {
    const btnXml = document.getElementById('load-xml');
    const btnJson = document.getElementById('load-json');
    const sortSelect = document.getElementById('sort-select');
    const sortOrderBtn = document.getElementById('sort-order');
    const dataList = document.getElementById('data-list');
    const loading = document.getElementById('loading');
    const statusText = document.getElementById('status-text');

    let currentItems = []; // Храним текущие загруженные данные
    let isAscending = true; // Порядок сортировки

    // Навешиваем обработчики событий
    btnXml.addEventListener('click', () => loadData('xml'));
    btnJson.addEventListener('click', () => loadData('json'));
    sortSelect.addEventListener('change', applySort);
    sortOrderBtn.addEventListener('click', () => {
        isAscending = !isAscending;
        sortOrderBtn.innerText = isAscending ? '↑' : '↓';
        applySort();
    });

    /**
     * Основная функция загрузки данных
     */
    function loadData(type) {
        btnXml.classList.toggle('active', type === 'xml');
        btnJson.classList.toggle('active', type === 'json');

        dataList.innerHTML = '';
        loading.classList.remove('hidden');
        statusText.innerText = `Загрузка из ${type.toUpperCase()}...`;

        const xhr = new XMLHttpRequest();
        const url = type === 'xml' ? 'pobeda.xml' : 'pobeda.json';

        xhr.open('GET', url, true);

        xhr.onload = function() {
            loading.classList.add('hidden');
            
            if (xhr.status === 200) {
                if (type === 'xml') {
                    const xmlDoc = xhr.responseXML || (new DOMParser()).parseFromString(xhr.responseText, "text/xml");
                    currentItems = parseXmlNodes(xmlDoc);
                    statusText.innerText = `Данные загружены из XML.`;
                } else {
                    try {
                        currentItems = JSON.parse(xhr.responseText);
                        statusText.innerText = `Данные загружены из JSON.`;
                    } catch (e) {
                        showError('Ошибка парсинга JSON');
                        return;
                    }
                }
                applySort(); // Применяем текущую сортировку после загрузки
            } else {
                showError(`Ошибка сервера: ${xhr.status}`);
            }
        };

        xhr.onerror = () => showError('Сетевая ошибка');
        xhr.send();
    }

    /**
     * Функция сортировки и отрисовки
     */
    function applySort() {
        const criteria = sortSelect.value;
        if (currentItems.length === 0) return;

        let sorted = [...currentItems];

        if (criteria !== 'none') {
            sorted.sort((a, b) => {
                let valA, valB;

                if (criteria === 'name') {
                    valA = a.name.toLowerCase();
                    valB = b.name.toLowerCase();
                } else if (criteria === 'votes') {
                    valA = parseInt(a.votes) || 0;
                    valB = parseInt(b.votes) || 0;
                } else if (criteria === 'date') {
                    valA = extractYear(a.lifedates);
                    valB = extractYear(b.lifedates);
                }

                if (valA < valB) return isAscending ? -1 : 1;
                if (valA > valB) return isAscending ? 1 : -1;
                return 0;
            });
        }

        renderItems(sorted);
    }

    /**
     * Извлечение года из строки дат (для сортировки)
     */
    function extractYear(str) {
        if (!str) return 9999;
        // Ищем первое четырехзначное число или число после "?"
        const match = str.match(/\d{3,4}/);
        return match ? parseInt(match[0]) : 9999;
    }

    function parseXmlNodes(xmlDoc) {
        const persons = xmlDoc.getElementsByTagName('person');
        const results = [];
        for (let i = 0; i < persons.length; i++) {
            const p = persons[i];
            const getTagText = (tag) => {
                const node = p.getElementsByTagName(tag)[0];
                return node ? node.textContent.trim() : "";
            };
            results.push({
                id: getTagText('id'),
                name: getTagText('name'),
                votes: getTagText('votes'),
                lifedates: getTagText('lifedates'),
                description: getTagText('description'),
                url: getTagText('url')
            });
        }
        return results;
    }

    function renderItems(items) {
        dataList.innerHTML = '';
        const fragment = document.createDocumentFragment();
        items.forEach(item => {
            const card = document.createElement('div');
            card.className = 'person-card';
            const formattedVotes = Number(item.votes).toLocaleString('ru-RU');
            card.innerHTML = `
                <div class="person-id">#${item.id}</div>
                <h3 class="person-name">${item.name}</h3>
                <div class="person-dates">${item.lifedates || 'Даты неизвестны'}</div>
                <div class="person-desc">${item.description}</div>
                <div class="person-votes">Голосов: <strong>${formattedVotes}</strong></div>
            `;
            fragment.appendChild(card);
        });
        dataList.appendChild(fragment);
    }

    function showError(msg) {
        statusText.innerText = msg;
        dataList.innerHTML = `<div class="empty-state" style="color: #ef4444;">${msg}</div>`;
    }
});
