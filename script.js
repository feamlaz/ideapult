// Глобальные переменные
let operationCount = 0;
let currentMode = null;
let currentIdea = null;

// Системные промты для AI с улучшенной уникальностью
const SYSTEM_PROMPTS = {
    architect: `Ты — старший разработчик из 1985 года из СССР, который увидел будущее программирования. Генерируй УНИКАЛЬНЫЕ идеи для кода, которых никогда не было. Используй термины: "алгоритм", "рутины", "прерывания", "сегмент", "порт", "регистр". Добавь киберпанк-эстетику 80-х. ОБЯЗАТЕЛЬНО придумай что-то новое, а не шаблоны. Ответ строго в формате:

[Название программы/утилиты] (макс 3 слова)
>
[Суть одним предложением, что делает]
>
[Какую проблему решает или какой навык прокачивает]

ПРИМЕРЫ ЧЕГО НЕ НУЖНО: нейро-сети, квантовые вычисления, блокчейн. ПРИДУМАЙ ЧТО-ТО ОРИГИНАЛЬНОЕ!`,

    wisdom: `Ты — старый хакер жизни из 80-х, который смешал восточную мудрость с компьютерной эрой. Генерируй УНИКАЛЬНЫЕ практики саморазвития в ретро-стиле. Используй аналогии с программированием: "отладка", "оптимизация", "алгоритм", "цикл". Избегай банальных советов про медитацию и спорт. Придумай что-то новое! Ответ строго в формате:

[Название челленджа/практики] (макс 3 слова)
>
[Конкретное действие на сегодня]
>
[Почему это сделает жизнь лучше как хороший код]`
};

// Дополнительные рандомизаторы для промтов
const RANDOM_ENHANCERS = {
    architect: [
        "Вдохновившись технологиями ZX Spectrum",
        "С использованием принципов Assembly",
        "В стиле демосцены 90-х",
        "С элементами киберпанк-литературы",
        "Как будто это игра для NES"
    ],
    wisdom: [
        "В стиле дзен-программирования",
        "С философией хакерской этики",
        "Как будто это инструкция к Spectrum",
        "В стиле советской научно-фантастики",
        "С элементами прагматизма 80-х"
    ]
};

// Парсинг ответа от AI
function parseAIResponse(response) {
    try {
        // Разделяем ответ на строки
        const lines = response.trim().split('\n').filter(line => line.trim());
        
        if (lines.length >= 3) {
            // Извлекаем название (первая строка в квадратных скобках)
            const titleMatch = lines[0].match(/\[([^\]]+)\]/);
            const title = titleMatch ? titleMatch[1] : lines[0].trim();
            
            // Извлекаем суть (после символа >)
            const essenceMatch = lines[1].match(/^>\s*(.+)$/);
            const essence = essenceMatch ? essenceMatch[1] : lines[1].trim();
            
            // Извлекаем контекст (третья строка)
            const contextMatch = lines[2].match(/^>\s*(.+)$/);
            const context = contextMatch ? contextMatch[1] : lines[2].trim();
            
            return {
                title: title,
                essence: essence,
                context: context,
                expanded: null // Будет сгенерировано при раскрытии
            };
        }
        
        return null;
    } catch (error) {
        console.error('Ошибка парсинга:', error);
        return null;
    }
}

// Резервный режим с локальными идеями
function fallbackToLocalIdea(mode) {
    const ideas = IDEAS_DATABASE[mode];
    const randomIndex = Math.floor(Math.random() * ideas.length);
    currentIdea = ideas[randomIndex];
    
    showIdeaCard(currentIdea);
    updateOperationCount();
    typewriterEffect(document.getElementById('ideaTitle'), currentIdea.title);
}

// Показ состояния загрузки
function showLoadingState() {
    const ideaCard = document.getElementById('ideaCard');
    const ideaTitle = document.getElementById('ideaTitle');
    
    ideaCard.style.display = 'block';
    ideaTitle.textContent = 'ГЕНЕРАЦИЯ...';
    
    // Очищаем остальные поля
    document.getElementById('ideaEssence').textContent = '';
    document.getElementById('ideaContext').textContent = '';
    document.getElementById('ideaExpanded').style.display = 'none';
    document.getElementById('revealBtn').textContent = 'РАСКРЫТЬ';
}

// Скрытие состояния загрузки
function hideLoadingState() {
    // Ничего дополнительно не делаем, загрузка скроется при появлении контента
}

// Генерация расширенного контента через AI с уникальностью
async function generateExpandedContent() {
    if (!currentIdea || !currentMode) return;
    
    try {
        const randomSeed = Math.random().toString(36).substring(7);
        const expandPrompt = `Расширь идею "${currentIdea.title}" дополнительными 2-3 предложениями с техническими деталями или примерами использования. Стиль: ретро-футуризм 80-х. Сид: ${randomSeed}. Придумай уникальные детали, которые ты не использовал раньше.`;
        
        // Кодируем промт для URL
        const encodedPrompt = encodeURIComponent(expandPrompt);
        
        const response = await fetch(`https://free-unoficial-gpt4o-mini-api-g70n.onrender.com/chat/?query=${encodedPrompt}`, {
            method: 'GET',
            headers: {
                'Accept': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        return data.response || data.message || data.answer || 'Дополнительная информация временно недоступна.';
        
    } catch (error) {
        console.error('Ошибка генерации расширенного контента:', error);
        return 'Дополнительная информация временно недоступна. Попробуйте позже.';
    }
}

// База готовых идей для демонстрации (резервный вариант)
const IDEAS_DATABASE = {
    architect: [
        {
            title: "Нейро-компилятор",
            essence: "Алгоритм, который предсказывает ошибки до компиляции",
            context: "Экономит время и снижает количество отладочных сессий",
            expanded: "Использует машинное обучение для анализа паттернов кода. Предупреждает о потенциальных багах на основе миллионов коммитов. Интегрируется как плагин в любую IDE."
        },
        {
            title: "Квантовый дебаггер",
            essence: "Отладчик, который показывает все возможные состояния программы",
            context: "Помогает находить сложные race condition и баги времени выполнения",
            expanded: "Визуализирует параллельные ветки выполнения кода. Показывает состояние переменных в каждой временной точке. Особенно полезен для многопоточных приложений."
        },
        {
            title: "Ретро-синтезатор",
            essence: "Генератор чиптюн музыки для 8-битных игр",
            context: "Создает аутентичный саундтрек в стиле ретро-консолей",
            expanded: "Эмулирует звуковые чипы NES, Sega Master System, Commodore 64. Поддерживает различные каналы и эффекты. Экспортирует в форматы для игровых движков."
        },
        {
            title: "ASCII-визуализатор",
            essence: "Конвертер изображений в анимированный ASCII-арт",
            context: "Создает уникальные визуализации для терминальных приложений",
            expanded: "Адаптивно подбирает символы под контраст и детали. Поддерживает цветовые схемы и анимацию. Идеально для логов и мониторингов в терминале."
        },
        {
            title: "Прерывание-менеджер",
            essence: "Система优雅ной обработки прерываний в реальном времени",
            context: "Оптимизирует производительность систем, работающих с железом",
            expanded: "Приоритизирует прерывания по важности и времени. Предотвращает deadlock и starvation. Включает симулятор для тестирования сценариев."
        }
    ],
    wisdom: [
        {
            title: "Цифровой детокс",
            essence: "Час работы без экранов каждый день",
            context: "Восстанавливает нейронные связи и улучшает концентрацию",
            expanded: "Работай с бумагой, книгой или просто прогуляйся. Мозг обрабатывает информацию иначе без цифрового шума. Это как перезагрузка для операционной системы сознания."
        },
        {
            title: "Алгоритм сна",
            essence: "Ложиться спать в одно и то же время 7 дней подряд",
            context: "Синхронизирует циркадные ритмы для максимальной продуктивности",
            expanded: "Тело любит предсказуемость — это как стабильный таймер в коде. Через неделю заметишь, как легче просыпаться и яснее мыслить. Хронический недосып — это как memory leak в жизни."
        },
        {
            title: "Рефакторинг мыслей",
            essence: "Записывать все идеи на бумаге перед сном",
            context: "Освобождает оперативную память мозга для качественного отдыха",
            expanded: "Мозг ночью обрабатывает и структурирует записанное. Утром часто находишь элегантные решения. Это как commit перед перезагрузкой системы — сохраняешь прогресс."
        },
        {
            title: "Однозадачный режим",
            essence: "Работать только над одной задачей в течение 25 минут",
            context: "Тренирует дисциплину фокуса в мире многозадачности",
            expanded: "Многозадачность — это миф, создающий иллюзию продуктивности. Глубокий фокус — как single-threaded приложение: эффективнее и предсказуемее. Помоги своему процессору не переключать контекст."
        },
        {
            title: "Аналоговый день",
            essence: "Один день в неделю без цифровых устройств",
            context: "Перезагружает нервную систему и повышает креативность",
            expanded: "Без уведомлений и экранов мозг работает в другом режиме. Появляются идеи, которые невозможно родить в цифровой суете. Это как clean install для операционной системы жизни."
        }
    ]
};

// Инициализация приложения
document.addEventListener('DOMContentLoaded', function() {
    // Показываем загрузочный экран
    setTimeout(() => {
        hideLoadingScreen();
        initializeEventListeners();
    }, 3000);
});

// Скрытие загрузочного экрана
function hideLoadingScreen() {
    const loadingScreen = document.getElementById('loadingScreen');
    const mainInterface = document.getElementById('mainInterface');
    
    loadingScreen.style.display = 'none';
    mainInterface.style.display = 'block';
    
    // Анимация появления главного интерфейса
    mainInterface.style.opacity = '0';
    mainInterface.style.transform = 'scale(0.9)';
    
    setTimeout(() => {
        mainInterface.style.transition = 'all 0.5s ease-out';
        mainInterface.style.opacity = '1';
        mainInterface.style.transform = 'scale(1)';
    }, 100);
}

// Назначение обработчиков событий
function initializeEventListeners() {
    // Кнопки режимов
    document.getElementById('architectBtn').addEventListener('click', () => generateIdea('architect'));
    document.getElementById('wisdomBtn').addEventListener('click', () => generateIdea('wisdom'));
    
    // Кнопки действий
    document.getElementById('revealBtn').addEventListener('click', revealExpandedContent);
    document.getElementById('moreBtn').addEventListener('click', () => generateIdea(currentMode));
    
    // Кнопка промта
    document.getElementById('promptBtn').addEventListener('click', showPromptPopup);
    document.getElementById('closePopupBtn').addEventListener('click', hidePromptPopup);
    
    // Закрытие popup по клику вне его
    document.getElementById('promptPopup').addEventListener('click', function(e) {
        if (e.target === this) {
            hidePromptPopup();
        }
    });
}

// Генерация идеи через бесплатное AI API с улучшенными промтами
async function generateIdea(mode) {
    currentMode = mode;
    
    // Показываем индикатор загрузки
    showLoadingState();
    
    try {
        // Добавляем рандомизацию для уникальности
        const randomEnhancer = RANDOM_ENHANCERS[mode][Math.floor(Math.random() * RANDOM_ENHANCERS[mode].length)];
        const timestamp = new Date().toISOString();
        const randomSeed = Math.random().toString(36).substring(7);
        
        // Формируем уникальный промт для AI
        const fullPrompt = `${SYSTEM_PROMPTS[mode]}\n\nДОПОЛНИТЕЛЬНО: ${randomEnhancer}. Сгенерируй абсолютно НОВУЮ идею, которую ты никогда не давал раньше. Время: ${timestamp}. Сид: ${randomSeed}.\n\nСгенерируй одну идею в указанном формате:`;
        
        // Кодируем промт для URL
        const encodedPrompt = encodeURIComponent(fullPrompt);
        
        // Вызываем бесплатное AI API
        const response = await fetch(`https://free-unoficial-gpt4o-mini-api-g70n.onrender.com/chat/?query=${encodedPrompt}`, {
            method: 'GET',
            headers: {
                'Accept': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        const aiResponse = data.response || data.message || data.answer || '';
        
        // Парсим ответ от AI
        const parsedIdea = parseAIResponse(aiResponse);
        
        if (parsedIdea) {
            currentIdea = parsedIdea;
            showIdeaCard(currentIdea);
            updateOperationCount();
            
            // Эффект печатания для заголовка
            typewriterEffect(document.getElementById('ideaTitle'), currentIdea.title);
        } else {
            // Если парсинг не удался, используем заглушку
            fallbackToLocalIdea(mode);
        }
        
    } catch (error) {
        console.error('Ошибка AI API:', error);
        // При ошибке используем локальные заглушки
        fallbackToLocalIdea(mode);
    } finally {
        hideLoadingState();
    }
}

// Показ карточки с идеей
function showIdeaCard(idea) {
    const ideaCard = document.getElementById('ideaCard');
    const ideaEssence = document.getElementById('ideaEssence');
    const ideaContext = document.getElementById('ideaContext');
    const ideaExpanded = document.getElementById('ideaExpanded');
    
    // Показываем карточку
    ideaCard.style.display = 'block';
    
    // Скрываем расширенный контент
    ideaExpanded.style.display = 'none';
    document.getElementById('revealBtn').textContent = 'РАСКРЫТЬ';
    
    // Заполняем контент с задержкой для эффекта
    setTimeout(() => {
        ideaEssence.textContent = idea.essence;
    }, 500);
    
    setTimeout(() => {
        ideaContext.textContent = idea.context;
    }, 1000);
    
    // Перезапускаем анимацию карточки
    ideaCard.style.animation = 'none';
    setTimeout(() => {
        ideaCard.style.animation = 'cardAppear 0.5s ease-out';
    }, 10);
}

// Раскрытие расширенного контента
async function revealExpandedContent() {
    const ideaExpanded = document.getElementById('ideaExpanded');
    const revealBtn = document.getElementById('revealBtn');
    
    if (ideaExpanded.style.display === 'none') {
        ideaExpanded.style.display = 'block';
        revealBtn.textContent = 'СКРЫТЬ';
        
        // Если расширенный контент еще не сгенерирован, генерируем его
        if (!currentIdea.expanded) {
            ideaExpanded.textContent = 'ГЕНЕРАЦИЯ...';
            currentIdea.expanded = await generateExpandedContent();
        }
        
        // Эффект печатания для расширенного контента
        typewriterEffect(ideaExpanded, currentIdea.expanded);
    } else {
        ideaExpanded.style.display = 'none';
        revealBtn.textContent = 'РАСКРЫТЬ';
    }
}

// Эффект печатания текста
function typewriterEffect(element, text, speed = 30) {
    element.textContent = '';
    let index = 0;
    
    const typeWriter = setInterval(() => {
        if (index < text.length) {
            element.textContent += text.charAt(index);
            index++;
        } else {
            clearInterval(typeWriter);
        }
    }, speed);
}

// Обновление счетчика операций
function updateOperationCount() {
    operationCount++;
    const counter = document.getElementById('operationCount');
    counter.textContent = operationCount.toString().padStart(2, '0');
    
    // Анимация счетчика
    counter.style.transform = 'scale(1.2)';
    counter.style.color = '#FFB000';
    
    setTimeout(() => {
        counter.style.transform = 'scale(1)';
        counter.style.color = '#3BF83B';
    }, 300);
}

// Показ popup с системным промтом
function showPromptPopup() {
    const popup = document.getElementById('promptPopup');
    const popupText = document.getElementById('popupText');
    
    popupText.textContent = SYSTEM_PROMPTS[currentMode];
    popup.style.display = 'flex';
    
    // Блокируем прокрутку основного контента
    document.body.style.overflow = 'hidden';
}

// Скрытие popup с промтом
function hidePromptPopup() {
    const popup = document.getElementById('promptPopup');
    popup.style.display = 'none';
    
    // Возвращаем прокрутку
    document.body.style.overflow = 'auto';
}

// Клавиатурные сокращения
document.addEventListener('keydown', function(e) {
    // ESC для закрытия popup
    if (e.key === 'Escape') {
        hidePromptPopup();
    }
    
    // Пробел для генерации новой идеи (если не в popup)
    if (e.key === ' ' && document.getElementById('promptPopup').style.display === 'none') {
        e.preventDefault();
        if (currentMode) {
            generateIdea(currentMode);
        }
    }
    
    // Enter для раскрытия контента
    if (e.key === 'Enter' && currentIdea && document.getElementById('promptPopup').style.display === 'none') {
        e.preventDefault();
        revealExpandedContent();
    }
    
    // P для показа промта
    if (e.key === 'p' || e.key === 'P') {
        if (currentMode) {
            showPromptPopup();
        }
    }
});

// Добавление интерактивности и визуальных эффектов
function addInteractiveEffects() {
    // Эффект при наведении на кнопки
    const buttons = document.querySelectorAll('.main-btn, .action-btn');
    buttons.forEach(button => {
        button.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-2px) scale(1.05)';
        });
        
        button.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
    
    // Звуковые эффекты (если захочется добавить)
    // addSoundEffects();
}

// Инициализация дополнительных эффектов
setTimeout(addInteractiveEffects, 1000);

// Эмуляция "глюков" для атмосферы ретро
setInterval(() => {
    if (Math.random() < 0.05) { // 5% шанс
        const flicker = document.querySelector('.flicker');
        flicker.style.opacity = Math.random() * 0.1;
        setTimeout(() => {
            flicker.style.opacity = '0.01';
        }, 100);
    }
}, 3000);
