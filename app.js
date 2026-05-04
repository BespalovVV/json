/**
 * AJAX Application "Pobeda"
 * Реализация на чистом JavaScript (Vanilla JS)
 */

document.addEventListener('DOMContentLoaded', () => {
    const btnXml = document.getElementById('load-xml');
    const btnJson = document.getElementById('load-json');
    const dataList = document.getElementById('data-list');
    const loading = document.getElementById('loading');
    const statusText = document.getElementById('status-text');

    // Навешиваем обработчики событий
    btnXml.addEventListener('click', () => loadData('xml'));
    btnJson.addEventListener('click', () => loadData('json'));

    /**
     * Основная функция загрузки данных
     * @param {string} type - тип источника ('xml' или 'json')
     */
    function loadData(type) {
        // Визуальное переключение кнопок
        btnXml.classList.toggle('active', type === 'xml');
        btnJson.classList.toggle('active', type === 'json');

        // Показываем индикатор загрузки
        dataList.innerHTML = '';
        loading.classList.remove('hidden');
        statusText.innerText = `Загрузка из ${type.toUpperCase()}...`;

        // Создаем объект XMLHttpRequest (AJAX)
        const xhr = new XMLHttpRequest();
        const url = type === 'xml' ? 'pobeda.xml' : 'pobeda.json';

        // Настройка запроса
        xhr.open('GET', url, true);

        // Обработчик завершения запроса
        xhr.onload = function() {
            loading.classList.add('hidden');
            
            if (xhr.status === 200) {
                let items = [];
                
                if (type === 'xml') {
                    // Парсинг XML
                    const xmlDoc = xhr.responseXML;
                    // Если браузер не распарсил автоматически (например, неверный MIME-тип), парсим вручную
                    if (!xmlDoc) {
                        const parser = new DOMParser();
                        const doc = parser.parseFromString(xhr.responseText, "text/xml");
                        items = parseXmlNodes(doc);
                    } else {
                        items = parseXmlNodes(xmlDoc);
                    }
                    statusText.innerText = `Данные загружены из XML и сконвертированы в объекты.`;
                } else {
                    // Парсинг JSON
                    try {
                        items = JSON.parse(xhr.responseText);
                        statusText.innerText = `Данные загружены из JSON файла.`;
                    } catch (e) {
                        showError('Ошибка парсинга JSON');
                        return;
                    }
                }

                renderItems(items);
            } else {
                showError(`Ошибка сервера: ${xhr.status}`);
            }
        };

        // Обработчик ошибки сети
        xhr.onerror = function() {
            loading.classList.add('hidden');
            showError('Сетевая ошибка или файл не найден. (Проверьте, запущен ли локальный сервер)');
        };

        // Отправка запроса
        xhr.send();
    }

    /**
     * Преобразование XML узлов в массив объектов (Конвертация на стороне клиента)
     */
    function parseXmlNodes(xmlDoc) {
        const persons = xmlDoc.getElementsByTagName('person');
        const results = [];

        for (let i = 0; i < persons.length; i++) {
            const p = persons[i];
            
            // Вспомогательная функция для получения текста из тега
            const getTagText = (tagName) => {
                const node = p.getElementsByTagName(tagName)[0];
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

    /**
     * Отрисовка карточек на странице
     */
    function renderItems(items) {
        if (items.length === 0) {
            dataList.innerHTML = '<div class="empty-state">Данные не найдены.</div>';
            return;
        }

        const fragment = document.createDocumentFragment();

        items.forEach(item => {
            const card = document.createElement('div');
            card.className = 'person-card';
            
            // Форматируем голоса (разделение разрядов)
            const formattedVotes = Number(item.votes).toLocaleString('ru-RU');

            card.innerHTML = `
                <div class="person-id">#${item.id}</div>
                <h3 class="person-name">${item.name}</h3>
                <div class="person-dates">${item.lifedates || 'Даты неизвестны'}</div>
                <div class="person-desc">${item.description}</div>
                <div class="person-votes">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
                    Голосов: <strong>${formattedVotes}</strong>
                </div>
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
