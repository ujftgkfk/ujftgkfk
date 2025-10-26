// Основной класс игры
class Game {
    constructor() {
        this.stats = {
            popularity: 50,
            economy: 50,
            military: 50,
            politics: 50
        };
        this.day = 1;
        this.eventLog = [];
        this.presidentName = "Иванов";
        this.currentEvent = null;
        this.eventHistory = [];
    }

    startGame() {
        // Переключение экранов
        document.getElementById('start-screen').classList.remove('active');
        document.getElementById('game-screen').classList.add('active');

        // Инициализация
        this.updateUI();
        this.showNextEvent();
    }

    updateUI() {
        // Обновление статистики
        document.getElementById('president-name').textContent = this.presidentName;
        document.getElementById('game-day').textContent = this.day;

        // Обновление полос и значений
        this.updateStat('popularity', this.stats.popularity);
        this.updateStat('economy', this.stats.economy);
        this.updateStat('military', this.stats.military);
        this.updateStat('politics', this.stats.politics);
    }

    updateStat(statName, value) {
        // Ограничение значений от 0 до 100
        value = Math.max(0, Math.min(100, value));
        this.stats[statName] = value;

        // Обновление визуального отображения
        const bar = document.getElementById(`${statName}-bar`);
        const valueDisplay = document.getElementById(`${statName}-value`);

        bar.style.width = value + '%';
        valueDisplay.textContent = value;

        // Изменение цвета в зависимости от значения
        if (value < 20) {
            bar.style.opacity = '0.5';
        } else {
            bar.style.opacity = '1';
        }
    }

    showNextEvent() {
        // Проверка условий окончания игры
        if (this.checkGameOver()) {
            return;
        }

        // Выбор случайного события
        this.currentEvent = this.getRandomEvent();

        // Отображение события
        document.getElementById('event-type').textContent = this.currentEvent.type;
        document.getElementById('event-source').textContent = this.currentEvent.source;
        document.getElementById('event-title').textContent = this.currentEvent.title;
        document.getElementById('event-description').textContent = this.currentEvent.description;

        // Создание кнопок выбора
        const choicesContainer = document.getElementById('event-choices');
        choicesContainer.innerHTML = '';

        this.currentEvent.choices.forEach((choice, index) => {
            const button = document.createElement('button');
            button.className = 'choice-btn';
            button.onclick = () => this.makeChoice(index);

            let choiceHTML = `<strong>${choice.text}</strong>`;

            // Отображение эффектов
            if (choice.effects) {
                choiceHTML += '<div class="choice-effects">';
                for (let stat in choice.effects) {
                    const effect = choice.effects[stat];
                    const effectClass = effect > 0 ? 'positive' : 'negative';
                    const effectSign = effect > 0 ? '+' : '';
                    const statNames = {
                        popularity: '👥',
                        economy: '💰',
                        military: '⚔️',
                        politics: '🏛️'
                    };
                    choiceHTML += `<span class="effect ${effectClass}">${statNames[stat]} ${effectSign}${effect}</span>`;
                }
                choiceHTML += '</div>';
            }

            button.innerHTML = choiceHTML;
            choicesContainer.appendChild(button);
        });
    }

    makeChoice(choiceIndex) {
        const choice = this.currentEvent.choices[choiceIndex];

        // Применение эффектов
        if (choice.effects) {
            for (let stat in choice.effects) {
                this.stats[stat] += choice.effects[stat];
            }
        }

        // Добавление в лог
        this.addToLog(this.currentEvent.title, choice.text);

        // Сохранение в историю
        this.eventHistory.push({
            day: this.day,
            event: this.currentEvent.title,
            choice: choice.text
        });

        // Следующий день
        this.day++;

        // Обновление UI и следующее событие
        this.updateUI();

        // Небольшая задержка перед следующим событием
        setTimeout(() => {
            this.showNextEvent();
        }, 300);
    }

    addToLog(eventTitle, choice) {
        const logContent = document.getElementById('log-content');
        const entry = document.createElement('div');
        entry.className = 'log-entry';
        entry.innerHTML = `<span class="log-day">День ${this.day}:</span> ${eventTitle} - ${choice}`;
        logContent.insertBefore(entry, logContent.firstChild);

        // Ограничение количества записей в логе
        if (logContent.children.length > 10) {
            logContent.removeChild(logContent.lastChild);
        }
    }

    checkGameOver() {
        let reason = null;

        if (this.stats.popularity <= 0) {
            reason = "Народ восстал против вас. Вы потеряли всю поддержку населения.";
        } else if (this.stats.economy <= 0) {
            reason = "Экономика страны рухнула. Государство находится в дефолте.";
        } else if (this.stats.military <= 0) {
            reason = "Армия полностью деморализована. Началась военная катастрофа.";
        } else if (this.stats.politics <= 0) {
            reason = "Вы потеряли всё политическое влияние. Вас свергли.";
        }

        if (reason) {
            this.gameOver(reason);
            return true;
        }

        return false;
    }

    gameOver(reason) {
        // Переключение на экран окончания игры
        document.getElementById('game-screen').classList.remove('active');
        document.getElementById('game-over-screen').classList.add('active');

        // Отображение причины и статистики
        document.getElementById('game-over-reason').textContent = reason;
        document.getElementById('final-days').textContent = this.day - 1;
        document.getElementById('final-popularity').textContent = this.stats.popularity;
        document.getElementById('final-economy').textContent = this.stats.economy;
        document.getElementById('final-military').textContent = this.stats.military;
        document.getElementById('final-politics').textContent = this.stats.politics;
    }

    getRandomEvent() {
        // Выбор случайного события из базы
        const events = this.getEventDatabase();
        const randomIndex = Math.floor(Math.random() * events.length);
        return events[randomIndex];
    }

    getEventDatabase() {
        return [
            // Экономические события
            {
                type: "Экономика",
                source: "Министр финансов",
                title: "Экономический кризис",
                description: "Мировой экономический кризис затронул нашу страну. Необходимо принять меры для стабилизации экономики.",
                choices: [
                    {
                        text: "Увеличить государственные расходы на социальные программы",
                        effects: { popularity: 10, economy: -15, politics: 5 }
                    },
                    {
                        text: "Провести жёсткую экономию бюджета",
                        effects: { popularity: -10, economy: 15, politics: -5 }
                    },
                    {
                        text: "Взять международный кредит",
                        effects: { economy: 10, politics: -10, popularity: -5 }
                    }
                ]
            },
            {
                type: "Экономика",
                source: "Деловые круги",
                title: "Предложение об инвестициях",
                description: "Крупная международная корпорация предлагает инвестировать в экономику страны, но требует налоговых льгот.",
                choices: [
                    {
                        text: "Принять предложение и дать льготы",
                        effects: { economy: 15, popularity: -5, politics: 10 }
                    },
                    {
                        text: "Отказать и поддержать местный бизнес",
                        effects: { economy: -5, popularity: 10, politics: 5 }
                    },
                    {
                        text: "Договориться о компромиссе",
                        effects: { economy: 5, politics: 5 }
                    }
                ]
            },
            {
                type: "Экономика",
                source: "Профсоюзы",
                title: "Требование повысить зарплаты",
                description: "Профсоюзы требуют значительного повышения минимальной зарплаты. Угрожают забастовками.",
                choices: [
                    {
                        text: "Повысить зарплаты на 20%",
                        effects: { popularity: 15, economy: -10, politics: -5 }
                    },
                    {
                        text: "Повысить на 5% и обещать больше в будущем",
                        effects: { popularity: 5, economy: -3 }
                    },
                    {
                        text: "Отказать и подавить забастовки",
                        effects: { popularity: -15, military: 5, politics: 10 }
                    }
                ]
            },

            // Политические события
            {
                type: "Политика",
                source: "Парламент",
                title: "Оппозиция требует отставки",
                description: "Оппозиционные партии собрали митинг и требуют вашей отставки. Как вы поступите?",
                choices: [
                    {
                        text: "Пойти на диалог и включить оппозицию в правительство",
                        effects: { popularity: 5, politics: -10, economy: -5 }
                    },
                    {
                        text: "Игнорировать требования",
                        effects: { popularity: -5, politics: 10 }
                    },
                    {
                        text: "Провести досрочные выборы",
                        effects: { popularity: 10, politics: -15 }
                    }
                ]
            },
            {
                type: "Политика",
                source: "Ваша партия",
                title: "Предложение о реформе",
                description: "Ваша партия предлагает провести масштабную политическую реформу, которая усилит вашу власть.",
                choices: [
                    {
                        text: "Поддержать реформу",
                        effects: { politics: 15, popularity: -10 }
                    },
                    {
                        text: "Отложить реформу на потом",
                        effects: { politics: -5, popularity: 5 }
                    },
                    {
                        text: "Провести референдум",
                        effects: { politics: 5, popularity: 10, economy: -5 }
                    }
                ]
            },
            {
                type: "Политика",
                source: "Спецслужбы",
                title: "Коррупционный скандал",
                description: "Спецслужбы обнаружили коррупцию в вашем правительстве. Несколько министров замешаны в махинациях.",
                choices: [
                    {
                        text: "Провести чистку и уволить всех замешанных",
                        effects: { popularity: 15, politics: -10 }
                    },
                    {
                        text: "Замять скандал",
                        effects: { politics: 10, popularity: -10 }
                    },
                    {
                        text: "Назначить независимое расследование",
                        effects: { popularity: 5, politics: -5, economy: -3 }
                    }
                ]
            },

            // Военные события
            {
                type: "Оборона",
                source: "Министр обороны",
                title: "Модернизация армии",
                description: "Генералы требуют увеличения военного бюджета для модернизации вооружённых сил.",
                choices: [
                    {
                        text: "Значительно увеличить военный бюджет",
                        effects: { military: 15, economy: -10, popularity: -5 }
                    },
                    {
                        text: "Умеренно увеличить бюджет",
                        effects: { military: 5, economy: -5 }
                    },
                    {
                        text: "Отказать и сократить расходы на армию",
                        effects: { military: -10, economy: 10, politics: -5 }
                    }
                ]
            },
            {
                type: "Оборона",
                source: "Внешняя разведка",
                title: "Военная угроза",
                description: "Разведка сообщает о потенциальной военной угрозе на границе. Соседнее государство наращивает войска.",
                choices: [
                    {
                        text: "Мобилизовать армию и усилить границу",
                        effects: { military: 10, economy: -10, popularity: -5 }
                    },
                    {
                        text: "Начать дипломатические переговоры",
                        effects: { politics: 10, military: -5 }
                    },
                    {
                        text: "Обратиться к международным союзникам",
                        effects: { politics: 5, military: 5, popularity: -5 }
                    }
                ]
            },
            {
                type: "Оборона",
                source: "Генеральный штаб",
                title: "Военные учения",
                description: "Генералы предлагают провести масштабные военные учения для демонстрации силы.",
                choices: [
                    {
                        text: "Провести масштабные учения",
                        effects: { military: 10, economy: -8, politics: 5 }
                    },
                    {
                        text: "Провести небольшие учения",
                        effects: { military: 3, economy: -3 }
                    },
                    {
                        text: "Отказаться от учений",
                        effects: { military: -5, economy: 5, popularity: 5 }
                    }
                ]
            },

            // Социальные события
            {
                type: "Общество",
                source: "Граждане",
                title: "Массовые протесты",
                description: "В столице начались массовые протесты против политики правительства. Люди требуют перемен.",
                choices: [
                    {
                        text: "Выйти к протестующим и обещать реформы",
                        effects: { popularity: 15, politics: -10 }
                    },
                    {
                        text: "Разогнать протесты силой",
                        effects: { popularity: -20, military: -5, politics: 10 }
                    },
                    {
                        text: "Пойти на уступки и провести реформы",
                        effects: { popularity: 10, economy: -10, politics: -5 }
                    }
                ]
            },
            {
                type: "Общество",
                source: "Министерство образования",
                title: "Реформа образования",
                description: "Министр предлагает провести масштабную реформу системы образования, что потребует больших вложений.",
                choices: [
                    {
                        text: "Провести полную реформу",
                        effects: { popularity: 10, economy: -15, politics: 5 }
                    },
                    {
                        text: "Провести умеренную реформу",
                        effects: { popularity: 5, economy: -5 }
                    },
                    {
                        text: "Отложить реформу",
                        effects: { popularity: -10, economy: 5 }
                    }
                ]
            },
            {
                type: "Общество",
                source: "Министерство здравоохранения",
                title: "Эпидемия",
                description: "В стране началась эпидемия. Необходимо принять срочные меры для защиты населения.",
                choices: [
                    {
                        text: "Ввести карантин и выделить средства на медицину",
                        effects: { popularity: 15, economy: -15 }
                    },
                    {
                        text: "Провести умеренные меры",
                        effects: { popularity: 5, economy: -5 }
                    },
                    {
                        text: "Минимизировать вмешательство",
                        effects: { popularity: -15, economy: 5 }
                    }
                ]
            },

            // Дипломатические события
            {
                type: "Дипломатия",
                source: "МИД",
                title: "Международный конфликт",
                description: "Два союзных государства находятся в конфликте и просят вас выбрать сторону.",
                choices: [
                    {
                        text: "Поддержать первую сторону",
                        effects: { politics: 10, military: 5, economy: -5 }
                    },
                    {
                        text: "Поддержать вторую сторону",
                        effects: { politics: 10, economy: 5, military: -5 }
                    },
                    {
                        text: "Сохранить нейтралитет",
                        effects: { politics: -10, popularity: 5 }
                    }
                ]
            },
            {
                type: "Дипломатия",
                source: "Международные организации",
                title: "Вступление в союз",
                description: "Вам предлагают вступить в международный экономический союз.",
                choices: [
                    {
                        text: "Вступить в союз",
                        effects: { economy: 15, politics: 10, popularity: -5 }
                    },
                    {
                        text: "Отказаться от вступления",
                        effects: { politics: -5, popularity: 10 }
                    },
                    {
                        text: "Провести референдум",
                        effects: { popularity: 15, politics: -5, economy: -3 }
                    }
                ]
            },
            {
                type: "Дипломатия",
                source: "Посольство",
                title: "Торговые санкции",
                description: "Враждебное государство ввело против вас экономические санкции.",
                choices: [
                    {
                        text: "Ввести ответные санкции",
                        effects: { economy: -10, politics: 5, popularity: 10 }
                    },
                    {
                        text: "Искать новых торговых партнёров",
                        effects: { economy: 5, politics: 10 }
                    },
                    {
                        text: "Пойти на переговоры",
                        effects: { politics: -5, economy: 5, popularity: -5 }
                    }
                ]
            },

            // Кризисные события
            {
                type: "Кризис",
                source: "МЧС",
                title: "Стихийное бедствие",
                description: "Страну поразило сильное наводнение. Тысячи людей остались без крова.",
                choices: [
                    {
                        text: "Выделить максимум средств на помощь",
                        effects: { popularity: 20, economy: -15 }
                    },
                    {
                        text: "Организовать умеренную помощь",
                        effects: { popularity: 10, economy: -8 }
                    },
                    {
                        text: "Минимизировать расходы",
                        effects: { popularity: -15, economy: 3 }
                    }
                ]
            },
            {
                type: "Кризис",
                source: "Национальная безопасность",
                title: "Террористическая угроза",
                description: "Спецслужбы предотвратили теракт. Общество требует усиления безопасности.",
                choices: [
                    {
                        text: "Ввести чрезвычайное положение",
                        effects: { politics: 10, military: 10, popularity: -10 }
                    },
                    {
                        text: "Усилить меры безопасности",
                        effects: { military: 5, economy: -5, popularity: 5 }
                    },
                    {
                        text: "Не менять текущую политику",
                        effects: { popularity: -10, economy: 5 }
                    }
                ]
            },
            {
                type: "Кризис",
                source: "Энергетика",
                title: "Энергетический кризис",
                description: "Резкое подорожание энергоносителей привело к энергетическому кризису в стране.",
                choices: [
                    {
                        text: "Субсидировать энергию из бюджета",
                        effects: { popularity: 15, economy: -20 }
                    },
                    {
                        text: "Развивать альтернативную энергетику",
                        effects: { economy: -10, politics: 5, popularity: 5 }
                    },
                    {
                        text: "Позволить ценам расти свободно",
                        effects: { popularity: -20, economy: 10 }
                    }
                ]
            }
        ];
    }
}

// Инициализация игры
const game = new Game();
