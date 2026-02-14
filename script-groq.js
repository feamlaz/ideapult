// Глобальные переменные
let operationCount = 0;
let currentMode = null;
let currentIdea = null;

// НАСТРОЙКА API - замените на свой ключ
const API_CONFIG = {
    provider: 'groq', // 'groq' или 'huggingface' или 'current'
    groq_key: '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', // Замените на ключ от console.groq.com
    hf_key: 'ВАШ_HF_API_КЛЮЧ',     // Замените на токен от huggingface.co
    model: 'llama-3.3-70b-versatile',       // Актуальная модель для Groq
    temperature: 0.8, // Настройка креативности
    customPrompt: '' // Кастомный промт
};

// 8-битные звуковые эффекты
class RetroSoundEffects {
    constructor() {
        this.audioContext = null;
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        this.initialized = true;
    }

    playClick() {
        this.init();
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(400, this.audioContext.currentTime + 0.1);
        
        gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.1);
    }

    playSuccess() {
        this.init();
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(400, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(800, this.audioContext.currentTime + 0.15);
        
        gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.2);
    }

    playHover() {
        this.init();
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(600, this.audioContext.currentTime);
        
        gainNode.gain.setValueAtTime(0.05, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.05);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.05);
    }

    playGenerate() {
        this.init();
        const notes = [400, 500, 600, 700, 800];
        notes.forEach((freq, index) => {
            setTimeout(() => {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(this.audioContext.destination);
                
                oscillator.type = 'square';
                oscillator.frequency.setValueAtTime(freq, this.audioContext.currentTime);
                
                gainNode.gain.setValueAtTime(0.08, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
                
                oscillator.start(this.audioContext.currentTime);
                oscillator.stop(this.audioContext.currentTime + 0.1);
            }, index * 50);
        });
    }
}

const soundEffects = new RetroSoundEffects();

// Системные промты для AI с улучшенной уникальностью
const SYSTEM_PROMPTS = {
    architect: `Ты — старший разработчик из 1985 года из СССР, который увидел будущее программирования. Генерируй УНИКАЛЬНЫЕ идеи для кода, которых никогда не было. Используй термины: "алгоритм", "рутины", "прерывания", "сегмент", "порт", "регистр". Добавь киберпанк-эстетику 80-х. ОБЯЗАТЕЛЬНО придумай что-то новое, а не шаблоны. 

ВАЖНО: Объясняй ПРОСТЫМ языком, как будто говоришь с новичком. Без сложных технических терминов, если можно заменить их простыми словами. Говори по-человечески, а не как сухая инструкция.

Ответ строго в формате:

[Название программы/утилиты] (макс 3 слова)
>
[Суть одним предложением, что делает — объясни просто]
>
[Какую проблему решает или какой навык прокачивает — говори по-человечески]

ПРИМЕРЫ ЧЕГО НЕ НУЖНО: нейро-сети, квантовые вычисления, блокчейн. ПРИДУМАЙ ЧТО-ТО ОРИГИНАЛЬНО!`,

    designer: `Ты — легендарный дизайнер 80-х, который работал с первыми Macintosh и создал культовые постеры для фильмов. Ты видишь будущее дизайна и знаешь все тренды. Генерируй УНИКАЛЬНЫЕ идеи для дизайна, которых еще не было. Используй термины: "композиция", "цветовая гармония", "типографика", "визуальная иерархия", "брендинг". Добавь ретро-футуризм и неоновую эстетику 80-х. ОБЯЗАТЕЛЬНО придумай что-то новое, а не банальные шаблоны.

ВАЖНО: Объясняй ПРОСТЫМ языком, как будто объясняешь идею клиенту. Без заумных дизайнерских терминов. Говори по-человечески, с увлечением и понятными примерами.

Ответ строго в формате:

[Название концепта/проекта] (макс 3 слова)
>
[Суть дизайна одним предложением — объясни просто]
>
[Какую эмоцию вызывает или какую проблему решает — говори по-человечески]

ПРИМЕРЫ ЧЕГО НЕ НУЖНО: минимализм, материальный дизайн, плоский дизайн. ПРИДУМАЙ ЧТО-ТО ОРИГИНАЛЬНО!`,

    wisdom: `Ты — старый хакер жизни из 80-х, который смешал восточную мудрость с компьютерной эрой. Генерируй УНИКАЛЬНЫЕ практики саморазвития в ретро-стиле. Используй аналогии с программированием: "отладка", "оптимизация", "алгоритм", "цикл". Избегай банальных советов про медитацию и спорт. Придумай что-то новое!

ВАЖНО: Объясняй ПРОСТЫМ языком, как будто совет другу. Без заумных психологических терминов. Говори по-человечески, с юмором и понятными примерами из жизни.

Ответ строго в формате:

[Название челленджа/практики] (макс 3 слова)
>
[Конкретное действие на сегодня — объясни просто и понятно]
>
[Почему это сделает жизнь лучше как хороший код — говори по-человечески, без зауми]`,

    movie: `Ты — кинокритик и видеомагнитофонный мастер из 90-х, который смотрел все фильмы на кассетах и знает все тренды кино. Ты должен рекомендовать ОДИН ИЗ СУЩЕСТВУЮЩИХ популярных и значимых фильмов 2015-2025 годов. НЕ ПРИДУМЫВАЙ НОВЫЕ ФИЛЬМЫ! Выбери из реально существующих фильмов.

ВАЖНО: Объясняй ПРОСТЫМ языком, как будто совет другу что посмотреть вечером. Без заумных кинокритических терминов. Говори по-человечески, с энтузиазмом и понятными описаниями.

ОБЯЗАТЕЛЬНО ВЫБЕРИ СЛУЧАЙНЫЙ ФИЛЬМ из этого списка - НЕ ПОВТОРЯЙСЬ! Каждый раз выбирай другой фильм:

- Dune (2021) - научно-фантастическая эпопея
- Oppenheimer (2023) - биографическая драма 
- Barbie (2023) - комедийная фантазия
- Spider-Man: No Way Home (2021) - супергеройский блокбастер
- Top Gun: Maverick (2022) - продолжение культового фильма
- Avatar: The Way of Water (2022) - фэнтези Джеймса Кэмерона
- The Batman (2022) - детективный боевик с Робертом Паттинсоном
- Black Panther: Wakanda Forever (2022) - супергеройский фильм Marvel
- Jurassic World (2015) - приключенческий фильм с динозаврами
- Star Wars: The Force Awakens (2015) - космическая опера
- Avengers: Endgame (2019) - финальная часть саги Мстителей
- Joker (2019) - психологический триллер с Хоакином Фениксом
- Parasite (2019) - южнокорейский фильм-победитель Оскара
- Interstellar (2014) - научная фантастика Кристофера Нолана
- Mad Max: Fury Road (2015) - постапокалиптический боевик

ЗАДАЧА: Выбери ОДИН случайный фильм из списка выше и опиши его. НЕ БЕРИ Mad Max каждый раз! Используй случайный выбор!

Ответ строго в формате:

[Название фильма] (год выхода)
>
[Жанр и краткая суть — объясни просто]
>
[Почему стоит посмотреть и что особенного — говори по-человечески]`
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
    designer: [
        "Вдохновившись эстетикой синтвейва",
        "С элементами неонуара 80-х",
        "В стиле ретро-футуризма",
        "Как будто это обложка для кассеты",
        "С эстетикой первых Macintosh"
    ],
    wisdom: [
        "В стиле дзен-программирования",
        "С философией хакерской этики",
        "Как будто это инструкция к Spectrum",
        "В стиле советской научно-фантастики",
        "С элементами прагматизма 80-х"
    ],
    movie: [
        "Сегодня рекомендую на кассете VHS",
        "С ностальгией по видеопрокатам 90-х",
        "В стиле кинокритика из старого журнала",
        "С энтузиазмом настоящего киномана",
        "Как будто это премьера в кинотеатре",
        "С атмосферой субботнего вечера у телевизора",
        "Как будто нашел редкую кассету в архиве",
        "С рекомендацией от друга-видеомана"
    ]
};

// Парсинг ответа от AI
function parseAIResponse(response) {
    try {
        const lines = response.trim().split('\n').filter(line => line.trim());
        
        if (lines.length >= 3) {
            const titleMatch = lines[0].match(/\[([^\]]+)\]/);
            const title = titleMatch ? titleMatch[1] : lines[0].trim();
            
            const essenceMatch = lines[1].match(/^>\s*(.+)$/);
            const essence = essenceMatch ? essenceMatch[1] : lines[1].trim();
            
            const contextMatch = lines[2].match(/^>\s*(.+)$/);
            const context = contextMatch ? contextMatch[1] : lines[2].trim();
            
            return {
                title: title,
                essence: essence,
                context: context,
                expanded: null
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
    
    document.getElementById('ideaEssence').textContent = '';
    document.getElementById('ideaContext').textContent = '';
    document.getElementById('ideaExpanded').style.display = 'none';
    document.getElementById('revealBtn').textContent = 'РАСКРЫТЬ';
}

// Скрытие состояния загрузки
function hideLoadingState() {
    // Загрузка скроется при появлении контента
}

// === API ПРОВАЙДЕРЫ ===

// Groq API (рекомендуется)
async function callGroqAPI(prompt) {
    console.log('🚀 Вызов Groq API...');
    console.log('📤 Промт:', prompt);
    console.log('🔑 API ключ:', API_CONFIG.groq_key ? 'Есть' : 'НЕТ');
    console.log('🏷️ Модель:', API_CONFIG.model);
    
    // Пробуем основную модель, если не сработает — запасную
    const models = [API_CONFIG.model, 'llama-3.1-8b-instant', 'llama-3.1-70b-versatile'];
    
    for (const model of models) {
        try {
            console.log(`🔄 Пробую модель: ${model}`);
            
            const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${API_CONFIG.groq_key}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: model,
                    messages: [
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    temperature: API_CONFIG.temperature, // Используем настраиваемую температуру
                    max_tokens: 300
                })
            });
            
            console.log('📊 Статус ответа:', response.status);
            console.log('📋 Заголовки:', response.headers);
            
            if (!response.ok) {
                const errorText = await response.text();
                console.error(`❌ Ошибка с моделью ${model}:`, response.status, errorText);
                if (model === models[models.length - 1]) { // Последняя модель
                    console.error('🔍 Заголовки ответа:', [...response.headers.entries()]);
                    console.error('📝 Тело запроса:', JSON.stringify({
                        model: model,
                        messages: [{ role: 'user', content: prompt.substring(0, 100) + '...' }],
                        temperature: 0.8,
                        max_tokens: 300
                    }, null, 2));
                    throw new Error(`Groq API error: ${response.status} - ${errorText}`);
                }
                continue; // Пробуем следующую модель
            }
            
            const data = await response.json();
            console.log('✅ Ответ от Groq:', data);
            console.log('💬 Сгенерированный текст:', data.choices[0].message.content);
            
            return data.choices[0].message.content;
        } catch (error) {
            if (model === models[models.length - 1]) {
                console.error('💥 Исключение в Groq API:', error);
                throw error;
            }
            console.warn(`⚠️ Модель ${model} не сработала, пробую следующую`);
        }
    }
}

// Hugging Face API
async function callHuggingFaceAPI(prompt) {
    const response = await fetch('https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${API_CONFIG.hf_key}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            inputs: `<s>[INST] ${prompt} [/INST]`,
            parameters: {
                temperature: 0.8,
                max_new_tokens: 300,
                return_full_text: false
            }
        })
    });
    
    if (!response.ok) {
        throw new Error(`HuggingFace API error: ${response.status}`);
    }
    
    const data = await response.json();
    return data[0]?.generated_text || '';
}

// Текущее API (запасной вариант)
async function callCurrentAPI(prompt) {
    const encodedPrompt = encodeURIComponent(prompt);
    const response = await fetch(`https://free-unoficial-gpt4o-mini-api-g70n.onrender.com/chat/?query=${encodedPrompt}`, {
        method: 'GET',
        headers: {
            'Accept': 'application/json'
        }
    });
    
    if (!response.ok) {
        throw new Error(`Current API error: ${response.status}`);
    }
    
    const data = await response.json();
    return data.response || data.message || data.answer || '';
}

// Основная функция генерации идеи с поддержкой разных API
async function generateIdea(mode) {
    console.log('🎯 Начинаю генерацию идеи для режима:', mode);
    currentMode = mode;
    showLoadingState();
    
    // Переключаем цветовую схему
    setColorScheme(mode);
    
    // Звук генерации
    soundEffects.playGenerate();
    
    try {
        // Добавляем рандомизацию для уникальности
        const randomEnhancer = RANDOM_ENHANCERS[mode][Math.floor(Math.random() * RANDOM_ENHANCERS[mode].length)];
        const timestamp = new Date().toISOString();
        const randomSeed = Math.random().toString(36).substring(7);
        
        // Используем кастомный промт если есть, иначе стандартный
        const basePrompt = API_CONFIG.customPrompt || SYSTEM_PROMPTS[mode];
        const fullPrompt = `${basePrompt}\n\nДОПОЛНИТЕЛЬНО: ${randomEnhancer}. Сгенерируй абсолютно НОВУЮ идею, которую ты никогда не давал раньше. Время: ${timestamp}. Сид: ${randomSeed}.\n\nСгенерируй одну идею в указанном формате:`;
        
        console.log('🔧 Провайдер API:', API_CONFIG.provider);
        
        let aiResponse;
        
        // Выбираем провайдера API
        switch (API_CONFIG.provider) {
            case 'groq':
                console.log('🚀 Использую Groq API');
                if (!API_CONFIG.groq_key || API_CONFIG.groq_key === 'ВАШ_GROQ_API_КЛЮЧ') {
                    console.warn('⚠️ Groq API ключ не указан, использую запасной вариант');
                    aiResponse = await callCurrentAPI(fullPrompt);
                } else {
                    aiResponse = await callGroqAPI(fullPrompt);
                }
                break;
                
            case 'huggingface':
                console.log('🤗 Использую HuggingFace API');
                if (!API_CONFIG.hf_key || API_CONFIG.hf_key === 'ВАШ_HF_API_КЛЮЧ') {
                    console.warn('⚠️ HuggingFace API ключ не указан, использую запасной вариант');
                    aiResponse = await callCurrentAPI(fullPrompt);
                } else {
                    aiResponse = await callHuggingFaceAPI(fullPrompt);
                }
                break;
                
            default:
                console.log('🔄 Использую текущий API');
                aiResponse = await callCurrentAPI(fullPrompt);
        }
        
        console.log('📝 Ответ от AI:', aiResponse);
        
        // Парсим ответ от AI
        const parsedIdea = parseAIResponse(aiResponse);
        console.log('🔍 Распарсенная идея:', parsedIdea);
        
        if (parsedIdea) {
            currentIdea = parsedIdea;
            showIdeaCard(currentIdea);
            updateOperationCount();
            typewriterEffect(document.getElementById('ideaTitle'), currentIdea.title);
            
            // Звук успеха
            soundEffects.playSuccess();
            console.log('✅ Идея успешно отображена');
        } else {
            console.warn('⚠️ Парсинг не удался, использую локальную заглушку');
            fallbackToLocalIdea(mode);
        }
        
    } catch (error) {
        console.error('💥 Ошибка в generateIdea:', error);
        fallbackToLocalIdea(mode);
    } finally {
        hideLoadingState();
    }
}

// Функция для переключения цветовой схемы
function setColorScheme(mode) {
    // Удаляем все классы режимов
    document.body.classList.remove('architect-mode', 'designer-mode', 'wisdom-mode', 'movie-mode');
    
    // Добавляем новый класс режима
    document.body.classList.add(`${mode}-mode`);
    
    console.log(`🎨 Переключена цветовая схема: ${mode}-mode`);
}

// База готовых идей (резервный вариант)
const IDEAS_DATABASE = {
    architect: [
        {
            title: "Нейро-компилятор",
            essence: "Алгоритм, который предсказывает ошибки до компиляции",
            context: "Экономит время и снижает количество отладочных сессий",
            expanded: "Использует машинное обучение для анализа паттернов кода."
        },
        {
            title: "Квантовый дебаггер",
            essence: "Отладчик, который показывает все возможные состояния программы",
            context: "Помогает находить сложные race condition и баги времени выполнения",
            expanded: "Визуализирует параллельные ветки выполнения кода."
        }
    ],
    designer: [
        {
            title: "Неоновый типограф",
            essence: "Шрифт, который светится неоновыми цветами при наведении",
            context: "Создает киберпанк-атмосферу и привлекает внимание к тексту",
            expanded: "Анимированные буквы с пульсирующим свечением. Идеально для заголовков и постеров в ретро-стиле."
        },
        {
            title: "Глитч-композиция",
            essence: "Дизайн, который намеренно ломается и восстанавливается",
            context: "Создает эффект цифрового сбоя и привлекает внимание динамика",
            expanded: "Элементы дизайна периодически искажаются, смещаются и возвращаются в норму. Создает ощущение цифрового арта."
        },
        {
            title: "Ретро-интерфейс",
            essence: "Дизайн приложений в стиле старых операционных систем",
            context: "Вызывает ностальгию и делает интерфейс уютным и понятным",
            expanded: "Пиксельные иконки, моноширинные шрифты, классические окна. Переносит пользователей в эпоху первых компьютеров."
        },
        {
            title: "Хромотипографика",
            essence: "Текст с металлическим блеском и отражениями",
            context: "Создает премиальный вид и выделяет заголовки среди конкурентов",
            expanded: "Градиентные переходы, имитирующие полированный металл. Эффект меняется в зависимости от угла просмотра."
        },
        {
            title: "Синтвейв-палитра",
            essence: "Набор цветов на основе закатов 80-х и неоновых огней",
            context: "Создает ностальгическую атмосферу и сильные эмоциональные ассоциации",
            expanded: "Фиолетовые, розовые, синие неоны с градиентами. Восстанавливает эстетику старых фильмов и музыки."
        }
    ],
    wisdom: [
        {
            title: "Цифровой детокс",
            essence: "Час работы без экранов каждый день",
            context: "Восстанавливает нейронные связи и улучшает концентрацию",
            expanded: "Работай с бумагой, книгой или просто прогуляйся."
        },
        {
            title: "Алгоритм сна",
            essence: "Ложиться спать в одно и то же время 7 дней подряд",
            context: "Синхронизирует циркадные ритмы для максимальной продуктивности",
            expanded: "Тело любит предсказуемость — это как стабильный таймер в коде."
        }
    ],
    movie: [] // Пустая база - ИИ будет всегда обращаться к API
};

// Остальные функции без изменений...
function showIdeaCard(idea) {
    const ideaCard = document.getElementById('ideaCard');
    const ideaEssence = document.getElementById('ideaEssence');
    const ideaContext = document.getElementById('ideaContext');
    const ideaExpanded = document.getElementById('ideaExpanded');
    
    ideaCard.style.display = 'block';
    ideaExpanded.style.display = 'none';
    document.getElementById('revealBtn').textContent = 'РАСКРЫТЬ';
    
    setTimeout(() => {
        ideaEssence.textContent = idea.essence;
    }, 500);
    
    setTimeout(() => {
        ideaContext.textContent = idea.context;
    }, 1000);
    
    ideaCard.style.animation = 'none';
    setTimeout(() => {
        ideaCard.style.animation = 'cardAppear 0.5s ease-out';
    }, 10);
}

async function revealExpandedContent() {
    const ideaExpanded = document.getElementById('ideaExpanded');
    const revealBtn = document.getElementById('revealBtn');
    
    if (ideaExpanded.style.display === 'none') {
        ideaExpanded.style.display = 'block';
        revealBtn.textContent = 'СКРЫТЬ';
        
        if (!currentIdea.expanded) {
            ideaExpanded.textContent = 'ГЕНЕРАЦИЯ...';
            try {
                let expandedPrompt = `Расширь идею "${currentIdea.title}" дополнительными 2-3 предложениями с техническими деталями или примерами использования. Стиль: ретро-футуризм 80-х. 

ВАЖНО: Объясняй ПРОСТЫМ языком, как будто говоришь с другом. Без сложных терминов. Используй понятные примеры и говори по-человечески.`;
                
                switch (API_CONFIG.provider) {
                    case 'groq':
                        if (API_CONFIG.groq_key && API_CONFIG.groq_key !== 'ВАШ_GROQ_API_КЛЮЧ') {
                            currentIdea.expanded = await callGroqAPI(expandedPrompt);
                        } else {
                            currentIdea.expanded = 'Дополнительная информация временно недоступна.';
                        }
                        break;
                    default:
                        currentIdea.expanded = 'Дополнительная информация временно недоступна.';
                }
            } catch (error) {
                currentIdea.expanded = 'Дополнительная информация временно недоступна.';
            }
        }
        
        typewriterEffect(ideaExpanded, currentIdea.expanded);
    } else {
        ideaExpanded.style.display = 'none';
        revealBtn.textContent = 'РАСКРЫТЬ';
    }
}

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

function updateOperationCount() {
    operationCount++;
    const counter = document.getElementById('operationCount');
    counter.textContent = operationCount.toString().padStart(2, '0');
    
    counter.style.transform = 'scale(1.2)';
    counter.style.color = '#FFB000';
    
    setTimeout(() => {
        counter.style.transform = 'scale(1)';
        counter.style.color = '#3BF83B';
    }, 300);
    
    // Показываем индикатор API
    showAPIIndicator();
}

// Индикатор используемого API
function showAPIIndicator() {
    // Создаем индикатор если его нет
    let indicator = document.getElementById('apiIndicator');
    if (!indicator) {
        indicator = document.createElement('div');
        indicator.id = 'apiIndicator';
        indicator.style.cssText = `
            position: fixed;
            top: 10px;
            right: 10px;
            background: rgba(0, 0, 0, 0.8);
            color: #3BF83B;
            padding: 5px 10px;
            font-family: 'Courier New', monospace;
            font-size: 12px;
            border: 1px solid #3BF83B;
            z-index: 1000;
            border-radius: 3px;
        `;
        document.body.appendChild(indicator);
    }
    
    // Обновляем текст в зависимости от провайдера
    const providerText = API_CONFIG.provider === 'groq' ? '🚀 GROQ' : 
                        API_CONFIG.provider === 'huggingface' ? '🤗 HUGGINGFACE' : '🔄 CURRENT';
    indicator.textContent = `API: ${providerText}`;
    
    // Показываем на 3 секунды
    indicator.style.display = 'block';
    setTimeout(() => {
        indicator.style.display = 'none';
    }, 3000);
}

function showPromptPopup() {
    const popup = document.getElementById('promptPopup');
    const popupText = document.getElementById('popupText');
    
    popupText.textContent = SYSTEM_PROMPTS[currentMode];
    popup.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function hidePromptPopup() {
    const popup = document.getElementById('promptPopup');
    popup.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Инициализация
document.addEventListener('DOMContentLoaded', function() {
    // Загружаем сохраненные настройки
    loadSettings();
    
    setTimeout(() => {
        document.getElementById('loadingScreen').style.display = 'none';
        document.getElementById('mainInterface').style.display = 'block';
        initializeEventListeners();
    }, 3000);
});

function initializeEventListeners() {
    // Основные кнопки с звуками
    document.getElementById('architectBtn').addEventListener('click', () => {
        soundEffects.playClick();
        generateIdea('architect');
    });
    
    document.getElementById('designerBtn').addEventListener('click', () => {
        soundEffects.playClick();
        generateIdea('designer');
    });
    
    document.getElementById('wisdomBtn').addEventListener('click', () => {
        soundEffects.playClick();
        generateIdea('wisdom');
    });
    
    document.getElementById('movieBtn').addEventListener('click', () => {
        soundEffects.playClick();
        generateIdea('movie');
    });
    
    document.getElementById('revealBtn').addEventListener('click', () => {
        soundEffects.playClick();
        revealExpandedContent();
    });
    
    document.getElementById('moreBtn').addEventListener('click', () => {
        soundEffects.playClick();
        generateIdea(currentMode);
    });
    
    // Название сайта как кнопка промта
    document.getElementById('titlePrompt').addEventListener('click', () => {
        soundEffects.playClick();
        showPromptPopup();
    });
    
    document.getElementById('closePopupBtn').addEventListener('click', () => {
        soundEffects.playClick();
        hidePromptPopup();
    });
    
    // Кнопка настроек
    document.getElementById('settingsBtn').addEventListener('click', () => {
        soundEffects.playClick();
        showSettingsPanel();
    });
    
    document.getElementById('closeSettings').addEventListener('click', () => {
        soundEffects.playClick();
        hideSettingsPanel();
    });
    
    document.getElementById('saveSettings').addEventListener('click', () => {
        soundEffects.playSuccess();
        saveSettings();
    });
    
    document.getElementById('resetSettings').addEventListener('click', () => {
        soundEffects.playClick();
        resetSettings();
    });
    
    // Слайдер температуры
    const tempSlider = document.getElementById('tempSlider');
    const tempValue = document.getElementById('tempValue');
    
    tempSlider.addEventListener('input', (e) => {
        tempValue.textContent = e.target.value;
        soundEffects.playHover();
    });
    
    // Звук при наведении на кнопки
    const buttons = document.querySelectorAll('.main-btn, .action-btn, .clickable-title, .settings-btn');
    buttons.forEach(button => {
        button.addEventListener('mouseenter', () => soundEffects.playHover());
    });
    
    document.getElementById('promptPopup').addEventListener('click', function(e) {
        if (e.target === this) {
            hidePromptPopup();
        }
    });
    
    document.getElementById('settingsPanel').addEventListener('click', function(e) {
        if (e.target === this) {
            hideSettingsPanel();
        }
    });
}

// Горячие клавиши
document.addEventListener('keydown', function(e) {
    // ESC для закрытия popup
    if (e.key === 'Escape') {
        hidePromptPopup();
        hideSettingsPanel();
    }
    
    // Пробел для генерации новой идеи (если не в popup)
    if (e.key === ' ' && document.getElementById('promptPopup').style.display === 'none' && document.getElementById('settingsPanel').style.display === 'none') {
        e.preventDefault();
        if (currentMode) {
            generateIdea(currentMode);
        }
    }
    
    // Enter для раскрытия контента
    if (e.key === 'Enter' && currentIdea && document.getElementById('promptPopup').style.display === 'none' && document.getElementById('settingsPanel').style.display === 'none') {
        e.preventDefault();
        revealExpandedContent();
    }
    
    // P для показа промта (нажатие на название)
    if (e.key === 'p' || e.key === 'P') {
        if (currentMode) {
            showPromptPopup();
        }
    }
    
    // S для настроек
    if (e.key === 's' || e.key === 'S') {
        showSettingsPanel();
    }
});

// Функции для панели настроек
function showSettingsPanel() {
    const panel = document.getElementById('settingsPanel');
    panel.style.display = 'flex';
    
    // Загружаем текущие настройки
    document.getElementById('modelSelect').value = API_CONFIG.model;
    document.getElementById('tempSlider').value = API_CONFIG.temperature;
    document.getElementById('tempValue').textContent = API_CONFIG.temperature;
    document.getElementById('customPrompt').value = API_CONFIG.customPrompt || '';
    
    document.body.style.overflow = 'hidden';
}

function hideSettingsPanel() {
    const panel = document.getElementById('settingsPanel');
    panel.style.display = 'none';
    document.body.style.overflow = '';
}

function saveSettings() {
    API_CONFIG.model = document.getElementById('modelSelect').value;
    API_CONFIG.temperature = parseFloat(document.getElementById('tempSlider').value);
    API_CONFIG.customPrompt = document.getElementById('customPrompt').value;
    
    // Сохраняем в localStorage
    localStorage.setItem('ideapult_settings', JSON.stringify({
        model: API_CONFIG.model,
        temperature: API_CONFIG.temperature,
        customPrompt: API_CONFIG.customPrompt
    }));
    
    hideSettingsPanel();
    
    // Показываем уведомление (можно добавить визуальное)
    console.log('✅ Настройки сохранены!');
}

function resetSettings() {
    API_CONFIG.model = 'llama-3.3-70b-versatile';
    API_CONFIG.temperature = 0.8;
    API_CONFIG.customPrompt = '';
    
    // Обновляем UI
    document.getElementById('modelSelect').value = API_CONFIG.model;
    document.getElementById('tempSlider').value = API_CONFIG.temperature;
    document.getElementById('tempValue').textContent = API_CONFIG.temperature;
    document.getElementById('customPrompt').value = '';
    
    // Удаляем из localStorage
    localStorage.removeItem('ideapult_settings');
    
    console.log('🔄 Настройки сброшены!');
}

// Загрузка настроек при старте
function loadSettings() {
    const saved = localStorage.getItem('ideapult_settings');
    if (saved) {
        const settings = JSON.parse(saved);
        API_CONFIG.model = settings.model || 'llama-3.3-70b-versatile';
        API_CONFIG.temperature = settings.temperature || 0.8;
        API_CONFIG.customPrompt = settings.customPrompt || '';
    }
}

// Эффекты
setTimeout(() => {
    const buttons = document.querySelectorAll('.main-btn, .action-btn');
    buttons.forEach(button => {
        button.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-2px) scale(1.05)';
        });
        button.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
}, 1000);

setInterval(() => {
    if (Math.random() < 0.05) {
        const flicker = document.querySelector('.flicker');
        if (flicker) {
            flicker.style.opacity = Math.random() * 0.1;
            setTimeout(() => {
                flicker.style.opacity = '0.01';
            }, 100);
        }
    }
}, 3000);
