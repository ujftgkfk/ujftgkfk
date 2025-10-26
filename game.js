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

        // Система советников
        this.advisors = this.initializeAdvisors();

        // Система фракций (отношения с разными группами)
        this.factions = {
            oligarchs: 50,      // Олигархи и бизнес
            military: 50,       // Военные
            people: 50,         // Простой народ
            intellectuals: 50,  // Интеллигенция
            bureaucrats: 50     // Чиновники
        };

        // Ресурсы
        this.resources = {
            money: 1000,        // Деньги в миллиардах
            influence: 100      // Очки влияния
        };

        // Достижения
        this.achievements = [];
        this.unlockedAchievements = [];

        // Цепочки событий
        this.eventChains = {};
        this.completedChains = [];

        // История статистики для графиков
        this.statsHistory = [];

        // Максимальные значения за игру
        this.maxStats = {
            popularity: 50,
            economy: 50,
            military: 50,
            politics: 50,
            days: 0
        };
    }

    initializeAdvisors() {
        return [
            {
                id: 'economics',
                name: 'Анна Петрова',
                role: 'Министр экономики',
                avatar: '👩‍💼',
                personality: 'pragmatic', // прагматичная
                loyalty: 70,
                expertise: 'economy'
            },
            {
                id: 'defense',
                name: 'Генерал Сидоров',
                role: 'Министр обороны',
                avatar: '👨‍✈️',
                personality: 'hawkish', // ястреб
                loyalty: 60,
                expertise: 'military'
            },
            {
                id: 'internal',
                name: 'Виктор Кузнецов',
                role: 'Министр внутренних дел',
                avatar: '👨‍💼',
                personality: 'authoritarian', // авторитарный
                loyalty: 80,
                expertise: 'politics'
            },
            {
                id: 'foreign',
                name: 'Ольга Смирнова',
                role: 'Министр иностранных дел',
                avatar: '👩‍🎓',
                personality: 'diplomatic', // дипломатичная
                loyalty: 75,
                expertise: 'politics'
            },
            {
                id: 'social',
                name: 'Мария Иванова',
                role: 'Министр социальной политики',
                avatar: '👩‍⚕️',
                personality: 'liberal', // либеральная
                loyalty: 65,
                expertise: 'popularity'
            },
            {
                id: 'chief',
                name: 'Дмитрий Волков',
                role: 'Руководитель администрации',
                avatar: '🕴️',
                personality: 'opportunist', // оппортунист
                loyalty: 50,
                expertise: 'politics'
            }
        ];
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

        // Обновление ресурсов
        this.updateResources();

        // Обновление фракций
        this.updateFactions();

        // Обновление советников
        this.updateAdvisors();

        // Сохранение истории статистики
        this.saveStatsHistory();
    }

    updateResources() {
        const moneyEl = document.getElementById('money-value');
        const influenceEl = document.getElementById('influence-value');

        if (moneyEl) moneyEl.textContent = this.resources.money.toFixed(0) + ' млрд';
        if (influenceEl) influenceEl.textContent = this.resources.influence;
    }

    updateFactions() {
        const factionNames = {
            oligarchs: 'Олигархи',
            military: 'Военные',
            people: 'Народ',
            intellectuals: 'Интеллигенция',
            bureaucrats: 'Чиновники'
        };

        for (let faction in this.factions) {
            const value = Math.max(0, Math.min(100, this.factions[faction]));
            this.factions[faction] = value;

            const barEl = document.getElementById(`faction-${faction}-bar`);
            const valueEl = document.getElementById(`faction-${faction}-value`);

            if (barEl) {
                barEl.style.width = value + '%';
                // Цвет в зависимости от отношения
                if (value >= 70) {
                    barEl.style.background = 'linear-gradient(90deg, #4ade80, #22c55e)';
                } else if (value >= 40) {
                    barEl.style.background = 'linear-gradient(90deg, #fbbf24, #f59e0b)';
                } else {
                    barEl.style.background = 'linear-gradient(90deg, #ef4444, #dc2626)';
                }
            }

            if (valueEl) valueEl.textContent = value;
        }
    }

    updateAdvisors() {
        this.advisors.forEach(advisor => {
            const loyaltyEl = document.getElementById(`advisor-${advisor.id}-loyalty`);
            if (loyaltyEl) {
                loyaltyEl.textContent = advisor.loyalty;
                // Предупреждение если лояльность низкая
                if (advisor.loyalty < 30) {
                    loyaltyEl.style.color = '#ef4444';
                } else if (advisor.loyalty < 60) {
                    loyaltyEl.style.color = '#f59e0b';
                } else {
                    loyaltyEl.style.color = '#4ade80';
                }
            }
        });
    }

    saveStatsHistory() {
        this.statsHistory.push({
            day: this.day,
            ...this.stats
        });

        // Обновление максимальных значений
        for (let stat in this.stats) {
            if (this.stats[stat] > this.maxStats[stat]) {
                this.maxStats[stat] = this.stats[stat];
            }
        }
        this.maxStats.days = this.day;
    }

    getAdvisorOpinion(event) {
        // Получить мнение советников о событии
        const opinions = [];

        this.advisors.forEach(advisor => {
            const opinion = this.generateAdvisorOpinion(advisor, event);
            if (opinion) {
                opinions.push({
                    advisor: advisor,
                    opinion: opinion
                });
            }
        });

        return opinions;
    }

    generateAdvisorOpinion(advisor, event) {
        // Генерация мнения советника на основе его характера
        const templates = {
            pragmatic: [
                'Нужно взвесить все за и против.',
                'Давайте посмотрим на факты.',
                'Это решение должно быть обоснованным.'
            ],
            hawkish: [
                'Мы должны показать силу!',
                'Слабость недопустима.',
                'Нужна жёсткая позиция.'
            ],
            authoritarian: [
                'Порядок превыше всего.',
                'Нужен контроль над ситуацией.',
                'Дисциплина важнее всего.'
            ],
            diplomatic: [
                'Давайте найдём компромисс.',
                'Переговоры - лучшее решение.',
                'Нужен взвешенный подход.'
            ],
            liberal: [
                'Подумайте о людях!',
                'Свобода и права важнее.',
                'Народ должен быть доволен.'
            ],
            opportunist: [
                'Что выгоднее для нас?',
                'Нужно использовать ситуацию.',
                'Посмотрим, кто победит.'
            ]
        };

        const personality = advisor.personality;
        const personalityTemplates = templates[personality] || templates.pragmatic;

        return personalityTemplates[Math.floor(Math.random() * personalityTemplates.length)];
    }

    checkAchievements() {
        const achievementsList = this.getAchievementsList();

        achievementsList.forEach(achievement => {
            if (!this.unlockedAchievements.includes(achievement.id)) {
                if (achievement.condition(this)) {
                    this.unlockAchievement(achievement);
                }
            }
        });
    }

    unlockAchievement(achievement) {
        this.unlockedAchievements.push(achievement.id);
        this.showAchievementNotification(achievement);
    }

    showAchievementNotification(achievement) {
        // Показать уведомление о достижении
        const notification = document.createElement('div');
        notification.className = 'achievement-notification';
        notification.innerHTML = `
            <div class="achievement-icon">${achievement.icon}</div>
            <div class="achievement-info">
                <div class="achievement-title">${achievement.title}</div>
                <div class="achievement-description">${achievement.description}</div>
            </div>
        `;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.classList.add('show');
        }, 100);

        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 500);
        }, 4000);
    }

    getAchievementsList() {
        return [
            {
                id: 'first_week',
                title: 'Первая неделя',
                description: 'Продержались 7 дней у власти',
                icon: '🏆',
                condition: (game) => game.day >= 7
            },
            {
                id: 'first_month',
                title: 'Первый месяц',
                description: 'Продержались 30 дней у власти',
                icon: '🥇',
                condition: (game) => game.day >= 30
            },
            {
                id: 'popular_leader',
                title: 'Народный лидер',
                description: 'Достигли популярности 90+',
                icon: '❤️',
                condition: (game) => game.stats.popularity >= 90
            },
            {
                id: 'economic_genius',
                title: 'Экономический гений',
                description: 'Достигли экономики 90+',
                icon: '💎',
                condition: (game) => game.stats.economy >= 90
            },
            {
                id: 'military_power',
                title: 'Военная мощь',
                description: 'Достигли показателя армии 90+',
                icon: '⚔️',
                condition: (game) => game.stats.military >= 90
            },
            {
                id: 'political_master',
                title: 'Политический мастер',
                description: 'Достигли политического влияния 90+',
                icon: '👑',
                condition: (game) => game.stats.politics >= 90
            },
            {
                id: 'balanced',
                title: 'Баланс во всём',
                description: 'Все показатели выше 60',
                icon: '⚖️',
                condition: (game) => {
                    return game.stats.popularity >= 60 &&
                           game.stats.economy >= 60 &&
                           game.stats.military >= 60 &&
                           game.stats.politics >= 60;
                }
            },
            {
                id: 'survivor',
                title: 'Выживший',
                description: 'Продержались 100 дней',
                icon: '🎖️',
                condition: (game) => game.day >= 100
            },
            {
                id: 'crisis_manager',
                title: 'Антикризисный менеджер',
                description: 'Восстановились после показателя ниже 15',
                icon: '🚀',
                condition: (game) => {
                    return (game.maxStats.popularity >= 70 || game.maxStats.economy >= 70 ||
                            game.maxStats.military >= 70 || game.maxStats.politics >= 70);
                }
            }
        ];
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

        // Применение эффектов к статам
        if (choice.effects) {
            for (let stat in choice.effects) {
                this.stats[stat] += choice.effects[stat];
            }
        }

        // Применение эффектов к фракциям
        if (choice.factionEffects) {
            for (let faction in choice.factionEffects) {
                this.factions[faction] = Math.max(0, Math.min(100,
                    this.factions[faction] + choice.factionEffects[faction]));
            }
        }

        // Применение эффектов к ресурсам
        if (choice.resourceEffects) {
            if (choice.resourceEffects.money) {
                this.resources.money += choice.resourceEffects.money;
            }
            if (choice.resourceEffects.influence) {
                this.resources.influence = Math.max(0,
                    this.resources.influence + choice.resourceEffects.influence);
            }
        }

        // Изменение лояльности советников
        if (choice.advisorEffects) {
            for (let advisorId in choice.advisorEffects) {
                const advisor = this.advisors.find(a => a.id === advisorId);
                if (advisor) {
                    advisor.loyalty = Math.max(0, Math.min(100,
                        advisor.loyalty + choice.advisorEffects[advisorId]));
                }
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

        // Проверка цепочки событий
        if (choice.triggersChain) {
            this.eventChains[choice.triggersChain] = choice.triggersChain;
        }

        // Следующий день
        this.day++;

        // Проверка достижений
        this.checkAchievements();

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
                        effects: { popularity: 15, economy: -20 },
                        factionEffects: { people: 15, oligarchs: -10 },
                        resourceEffects: { money: -100 }
                    },
                    {
                        text: "Развивать альтернативную энергетику",
                        effects: { economy: -10, politics: 5, popularity: 5 },
                        factionEffects: { intellectuals: 10 },
                        resourceEffects: { money: -50 }
                    },
                    {
                        text: "Позволить ценам расти свободно",
                        effects: { popularity: -20, economy: 10 },
                        factionEffects: { people: -20, oligarchs: 15 }
                    }
                ]
            },

            // НОВЫЕ СОБЫТИЯ - Расширенная база

            // Медиа и пропаганда
            {
                type: "Медиа",
                source: "Пресс-секретарь",
                title: "Скандал в СМИ",
                description: "Крупное независимое издание опубликовало компрометирующие материалы о вашем окружении.",
                choices: [
                    {
                        text: "Подать в суд и закрыть издание",
                        effects: { politics: 10, popularity: -15 },
                        factionEffects: { intellectuals: -20, bureaucrats: 10 },
                        advisorEffects: { internal: 5 }
                    },
                    {
                        text: "Провести независимое расследование",
                        effects: { popularity: 10, politics: -10 },
                        factionEffects: { intellectuals: 15, people: 10 }
                    },
                    {
                        text: "Игнорировать скандал",
                        effects: { popularity: -5, politics: 5 }
                    }
                ]
            },
            {
                type: "Медиа",
                source: "Министерство информации",
                title: "Контроль над интернетом",
                description: "Предлагается усилить контроль над социальными сетями для борьбы с дезинформацией.",
                choices: [
                    {
                        text: "Ввести жёсткую цензуру",
                        effects: { politics: 15, popularity: -20 },
                        factionEffects: { intellectuals: -25, bureaucrats: 15 }
                    },
                    {
                        text: "Создать систему проверки фактов",
                        effects: { politics: 5, economy: -5 },
                        factionEffects: { intellectuals: 10 }
                    },
                    {
                        text: "Сохранить свободу слова",
                        effects: { popularity: 10, politics: -10 },
                        factionEffects: { intellectuals: 20, people: 10 }
                    }
                ]
            },

            // Наука и технологии
            {
                type: "Наука",
                source: "Академия наук",
                title: "Прорыв в технологиях",
                description: "Отечественные учёные совершили важное открытие. Требуется финансирование для развития.",
                choices: [
                    {
                        text: "Выделить крупный грант",
                        effects: { economy: -15, politics: 5 },
                        factionEffects: { intellectuals: 20 },
                        resourceEffects: { money: -80, influence: 10 }
                    },
                    {
                        text: "Умеренное финансирование",
                        effects: { economy: -5 },
                        factionEffects: { intellectuals: 10 }
                    },
                    {
                        text: "Отказать в финансировании",
                        effects: { economy: 5, popularity: -10 },
                        factionEffects: { intellectuals: -15 }
                    }
                ]
            },
            {
                type: "Наука",
                source: "IT-корпорации",
                title: "Развитие цифровой экономики",
                description: "IT-компании просят поддержки государства для развития цифровой экономики.",
                choices: [
                    {
                        text: "Создать технопарки и дать льготы",
                        effects: { economy: 10, politics: 5 },
                        factionEffects: { intellectuals: 15, oligarchs: 10 },
                        resourceEffects: { money: -50 }
                    },
                    {
                        text: "Умеренная поддержка",
                        effects: { economy: 5 },
                        factionEffects: { intellectuals: 5 }
                    },
                    {
                        text: "Сосредоточиться на традиционной экономике",
                        effects: { economy: -5 },
                        factionEffects: { intellectuals: -10, oligarchs: 10 }
                    }
                ]
            },

            // Культура и религия
            {
                type: "Культура",
                source: "Министерство культуры",
                title: "Реставрация памятников",
                description: "Исторические памятники требуют срочной реставрации.",
                choices: [
                    {
                        text: "Выделить большой бюджет",
                        effects: { economy: -10, popularity: 10 },
                        factionEffects: { intellectuals: 15, people: 10 },
                        resourceEffects: { money: -60 }
                    },
                    {
                        text: "Привлечь частные инвестиции",
                        effects: { economy: 5, politics: 5 },
                        factionEffects: { oligarchs: 10, intellectuals: 5 }
                    },
                    {
                        text: "Отложить реставрацию",
                        effects: { economy: 5, popularity: -10 },
                        factionEffects: { intellectuals: -15 }
                    }
                ]
            },
            {
                type: "Религия",
                source: "Религиозные лидеры",
                title: "Конфликт конфессий",
                description: "Между разными религиозными группами возник конфликт.",
                choices: [
                    {
                        text: "Поддержать традиционную конфессию",
                        effects: { politics: 10, popularity: -10 },
                        factionEffects: { people: -10, bureaucrats: 10 }
                    },
                    {
                        text: "Созвать межконфессиональный совет",
                        effects: { politics: 5, popularity: 10 },
                        factionEffects: { people: 10, intellectuals: 10 }
                    },
                    {
                        text: "Отделить религию от государства",
                        effects: { politics: -10, popularity: 5 },
                        factionEffects: { intellectuals: 15, people: -5 }
                    }
                ]
            },

            // Экология
            {
                type: "Экология",
                source: "Экологи",
                title: "Загрязнение окружающей среды",
                description: "Крупные заводы сильно загрязняют окружающую среду. Экологи требуют действий.",
                choices: [
                    {
                        text: "Закрыть опасные производства",
                        effects: { popularity: 15, economy: -20 },
                        factionEffects: { intellectuals: 20, people: 15, oligarchs: -25 }
                    },
                    {
                        text: "Ввести экологические стандарты",
                        effects: { economy: -10, popularity: 10 },
                        factionEffects: { intellectuals: 15, oligarchs: -10 }
                    },
                    {
                        text: "Сохранить статус-кво",
                        effects: { economy: 10, popularity: -15 },
                        factionEffects: { oligarchs: 15, intellectuals: -20 }
                    }
                ]
            },
            {
                type: "Экология",
                source: "Международные организации",
                title: "Климатическое соглашение",
                description: "Вас приглашают подписать международное климатическое соглашение.",
                choices: [
                    {
                        text: "Подписать и выполнять",
                        effects: { economy: -15, politics: 10, popularity: 10 },
                        factionEffects: { intellectuals: 20, oligarchs: -15 }
                    },
                    {
                        text: "Подписать, но не торопиться с выполнением",
                        effects: { politics: 5, economy: -5 },
                        factionEffects: { intellectuals: 5 }
                    },
                    {
                        text: "Отказаться от подписания",
                        effects: { politics: -10, economy: 10 },
                        factionEffects: { oligarchs: 15, intellectuals: -15 }
                    }
                ]
            },

            // Криминал и безопасность
            {
                type: "Безопасность",
                source: "МВД",
                title: "Рост преступности",
                description: "Статистика показывает рост уличной преступности в крупных городах.",
                choices: [
                    {
                        text: "Увеличить финансирование полиции",
                        effects: { popularity: 10, economy: -10 },
                        factionEffects: { people: 15, bureaucrats: 10 },
                        resourceEffects: { money: -40 }
                    },
                    {
                        text: "Ввести комендантский час",
                        effects: { politics: 10, popularity: -15, military: 5 },
                        factionEffects: { people: -20, military: 10 }
                    },
                    {
                        text: "Сосредоточиться на социальных программах",
                        effects: { economy: -10, popularity: 5 },
                        factionEffects: { people: 10, intellectuals: 10 }
                    }
                ]
            },
            {
                type: "Безопасность",
                source: "ФСБ",
                title: "Шпионский скандал",
                description: "Задержан высокопоставленный чиновник по подозрению в шпионаже.",
                choices: [
                    {
                        text: "Публичный суд и жёсткое наказание",
                        effects: { politics: 15, popularity: 10 },
                        factionEffects: { military: 15, bureaucrats: -10 }
                    },
                    {
                        text: "Тихо обменять на наших агентов",
                        effects: { politics: 5, military: 5 },
                        factionEffects: { military: 10 }
                    },
                    {
                        text: "Провести тщательное расследование",
                        effects: { politics: -5, popularity: 5 },
                        factionEffects: { intellectuals: 10 }
                    }
                ]
            },

            // Миграция
            {
                type: "Общество",
                source: "Миграционная служба",
                title: "Миграционный кризис",
                description: "Большой поток мигрантов создаёт социальное напряжение.",
                choices: [
                    {
                        text: "Закрыть границы для мигрантов",
                        effects: { popularity: 10, politics: 5, economy: -10 },
                        factionEffects: { people: 15, oligarchs: -15 }
                    },
                    {
                        text: "Создать интеграционные программы",
                        effects: { economy: -10, popularity: -5 },
                        factionEffects: { intellectuals: 15, people: -10 }
                    },
                    {
                        text: "Привлекать квалифицированных мигрантов",
                        effects: { economy: 10, popularity: -5 },
                        factionEffects: { oligarchs: 15, people: -5 }
                    }
                ]
            },

            // Жилищная политика
            {
                type: "Общество",
                source: "Минстрой",
                title: "Жилищный кризис",
                description: "Цены на жильё выросли настолько, что большинство граждан не могут позволить себе квартиру.",
                choices: [
                    {
                        text: "Запустить программу социального жилья",
                        effects: { popularity: 20, economy: -20 },
                        factionEffects: { people: 25, oligarchs: -15 },
                        resourceEffects: { money: -150 }
                    },
                    {
                        text: "Дать ипотечные субсидии",
                        effects: { popularity: 10, economy: -10 },
                        factionEffects: { people: 15, oligarchs: 10 }
                    },
                    {
                        text: "Регулировать рынок недвижимости",
                        effects: { economy: -5, popularity: 5 },
                        factionEffects: { oligarchs: -10, people: 10 }
                    }
                ]
            },

            // Пенсионная реформа
            {
                type: "Экономика",
                source: "Минфин",
                title: "Пенсионная реформа",
                description: "Пенсионный фонд испытывает дефицит. Необходимы изменения.",
                choices: [
                    {
                        text: "Повысить пенсионный возраст",
                        effects: { economy: 15, popularity: -25 },
                        factionEffects: { people: -30, bureaucrats: 10 }
                    },
                    {
                        text: "Увеличить пенсионные взносы",
                        effects: { economy: 10, popularity: -15 },
                        factionEffects: { people: -20, oligarchs: -10 }
                    },
                    {
                        text: "Дотировать из бюджета",
                        effects: { economy: -15, popularity: 15 },
                        factionEffects: { people: 20 },
                        resourceEffects: { money: -100 }
                    }
                ]
            },

            // Налоговая политика
            {
                type: "Экономика",
                source: "Налоговая служба",
                title: "Налоговая реформа",
                description: "Предлагается изменить налоговую систему.",
                choices: [
                    {
                        text: "Прогрессивная шкала налогов",
                        effects: { economy: 10, popularity: 15 },
                        factionEffects: { people: 20, oligarchs: -25 }
                    },
                    {
                        text: "Снизить налоги для бизнеса",
                        effects: { economy: 15, popularity: -10 },
                        factionEffects: { oligarchs: 25, people: -15 }
                    },
                    {
                        text: "Сохранить текущую систему",
                        effects: { politics: -5, economy: 5 }
                    }
                ]
            },

            // Приватизация
            {
                type: "Экономика",
                source: "Минэкономразвития",
                title: "Приватизация госпредприятий",
                description: "Олигархи хотят выкупить крупные государственные предприятия.",
                choices: [
                    {
                        text: "Разрешить приватизацию",
                        effects: { economy: 20, popularity: -15 },
                        factionEffects: { oligarchs: 30, people: -20 },
                        resourceEffects: { money: 200 }
                    },
                    {
                        text: "Частичная приватизация",
                        effects: { economy: 10, popularity: -5 },
                        factionEffects: { oligarchs: 15, people: -10 },
                        resourceEffects: { money: 100 }
                    },
                    {
                        text: "Отказать и укрепить госсектор",
                        effects: { economy: -10, popularity: 10, politics: 10 },
                        factionEffects: { oligarchs: -25, people: 15 }
                    }
                ]
            },

            // Олимпиада / Мундиаль
            {
                type: "Общество",
                source: "Спорткомитет",
                title: "Проведение международных соревнований",
                description: "Стране предложено провести крупное международное спортивное мероприятие.",
                choices: [
                    {
                        text: "Согласиться и вложить большие средства",
                        effects: { popularity: 20, economy: -25, politics: 15 },
                        factionEffects: { people: 25 },
                        resourceEffects: { money: -200, influence: 20 }
                    },
                    {
                        text: "Согласиться с умеренным бюджетом",
                        effects: { popularity: 10, economy: -10 },
                        factionEffects: { people: 15 },
                        resourceEffects: { money: -80 }
                    },
                    {
                        text: "Отказаться от проведения",
                        effects: { politics: -10, economy: 10 },
                        factionEffects: { people: -10 }
                    }
                ]
            },

            // Космическая программа
            {
                type: "Наука",
                source: "Роскосмос",
                title: "Космическая программа",
                description: "Предлагается запустить амбициозную космическую программу.",
                choices: [
                    {
                        text: "Одобрить полную программу",
                        effects: { economy: -20, politics: 10, popularity: 15 },
                        factionEffects: { intellectuals: 25, military: 10 },
                        resourceEffects: { money: -150, influence: 15 }
                    },
                    {
                        text: "Урезанная программа",
                        effects: { economy: -10, politics: 5 },
                        factionEffects: { intellectuals: 10 }
                    },
                    {
                        text: "Заморозить программу",
                        effects: { economy: 10, popularity: -10 },
                        factionEffects: { intellectuals: -20 }
                    }
                ]
            },

            // Кибербезопасность
            {
                type: "Безопасность",
                source: "Центр кибербезопасности",
                title: "Кибератака на инфраструктуру",
                description: "Хакеры атаковали критическую государственную инфраструктуру.",
                choices: [
                    {
                        text: "Создать мощное киберподразделение",
                        effects: { politics: 15, economy: -15, military: 10 },
                        factionEffects: { military: 15, intellectuals: 10 },
                        resourceEffects: { money: -100 }
                    },
                    {
                        text: "Нанять частных специалистов",
                        effects: { economy: -10, politics: 5 },
                        factionEffects: { oligarchs: 10 }
                    },
                    {
                        text: "Провести ответную кибератаку",
                        effects: { politics: 10, military: 5, popularity: -5 },
                        factionEffects: { military: 10 }
                    }
                ]
            },

            // Урбанистика
            {
                type: "Общество",
                source: "Градостроительство",
                title: "Развитие городов",
                description: "Предложен план масштабной реконструкции городов.",
                choices: [
                    {
                        text: "Запустить масштабную программу",
                        effects: { economy: -20, popularity: 20 },
                        factionEffects: { people: 20, oligarchs: 15 },
                        resourceEffects: { money: -180 }
                    },
                    {
                        text: "Поэтапная реконструкция",
                        effects: { economy: -10, popularity: 10 },
                        factionEffects: { people: 10 }
                    },
                    {
                        text: "Минимальные изменения",
                        effects: { economy: 5, popularity: -5 }
                    }
                ]
            },

            // Сельское хозяйство
            {
                type: "Экономика",
                source: "Минсельхоз",
                title: "Кризис в сельском хозяйстве",
                description: "Фермеры требуют господдержки из-за неурожая.",
                choices: [
                    {
                        text: "Крупные субсидии фермерам",
                        effects: { economy: -15, popularity: 15 },
                        factionEffects: { people: 20 },
                        resourceEffects: { money: -100 }
                    },
                    {
                        text: "Умеренная поддержка",
                        effects: { economy: -8, popularity: 8 },
                        factionEffects: { people: 10 }
                    },
                    {
                        text: "Импортировать продукты",
                        effects: { economy: -5, popularity: -10 },
                        factionEffects: { people: -15, oligarchs: 10 }
                    }
                ]
            },

            // Транспорт
            {
                type: "Инфраструктура",
                source: "Минтранс",
                title: "Транспортная инфраструктура",
                description: "Дороги и общественный транспорт требуют модернизации.",
                choices: [
                    {
                        text: "Масштабная модернизация",
                        effects: { economy: -20, popularity: 20 },
                        factionEffects: { people: 20, oligarchs: 10 },
                        resourceEffects: { money: -150 }
                    },
                    {
                        text: "Ремонт самых важных участков",
                        effects: { economy: -10, popularity: 10 },
                        factionEffects: { people: 10 }
                    },
                    {
                        text: "Привлечь частные инвестиции",
                        effects: { economy: 5, politics: 5 },
                        factionEffects: { oligarchs: 15 }
                    }
                ]
            },

            // Коррупция
            {
                type: "Политика",
                source: "Антикоррупционный комитет",
                title: "Борьба с коррупцией",
                description: "Граждане требуют решительной борьбы с коррупцией.",
                choices: [
                    {
                        text: "Создать независимый антикоррупционный орган",
                        effects: { popularity: 20, politics: -15 },
                        factionEffects: { people: 25, intellectuals: 20, bureaucrats: -25 }
                    },
                    {
                        text: "Усилить контроль существующих органов",
                        effects: { popularity: 10, politics: -5 },
                        factionEffects: { people: 10, bureaucrats: -10 }
                    },
                    {
                        text: "Показательные аресты",
                        effects: { popularity: 15, politics: 10 },
                        factionEffects: { people: 15, bureaucrats: -5 }
                    }
                ]
            },

            // Молодёжная политика
            {
                type: "Общество",
                source: "Молодёжный совет",
                title: "Поддержка молодёжи",
                description: "Молодёжь требует больших возможностей для развития.",
                choices: [
                    {
                        text: "Создать программы для молодёжи",
                        effects: { economy: -15, popularity: 20 },
                        factionEffects: { people: 25, intellectuals: 15 },
                        resourceEffects: { money: -80 }
                    },
                    {
                        text: "Стипендии и гранты",
                        effects: { economy: -8, popularity: 12 },
                        factionEffects: { people: 15, intellectuals: 10 }
                    },
                    {
                        text: "Минимальная поддержка",
                        effects: { popularity: -10, economy: 5 },
                        factionEffects: { people: -15 }
                    }
                ]
            },

            // Ветераны
            {
                type: "Общество",
                source: "Совет ветеранов",
                title: "Поддержка ветеранов",
                description: "Ветераны требуют улучшения пенсий и льгот.",
                choices: [
                    {
                        text: "Значительно повысить выплаты",
                        effects: { popularity: 20, economy: -15, politics: 10 },
                        factionEffects: { people: 20, military: 20 },
                        resourceEffects: { money: -100 }
                    },
                    {
                        text: "Умеренное повышение",
                        effects: { popularity: 10, economy: -8 },
                        factionEffects: { people: 10, military: 10 }
                    },
                    {
                        text: "Сохранить текущий уровень",
                        effects: { popularity: -15, economy: 5 },
                        factionEffects: { people: -20, military: -15 }
                    }
                ]
            },

            // Туризм
            {
                type: "Экономика",
                source: "Минтуризма",
                title: "Развитие туризма",
                description: "Предложена программа развития внутреннего и международного туризма.",
                choices: [
                    {
                        text: "Масштабные инвестиции в туризм",
                        effects: { economy: 15, popularity: 10 },
                        factionEffects: { oligarchs: 15, people: 10 },
                        resourceEffects: { money: -120, influence: 10 }
                    },
                    {
                        text: "Умеренное развитие",
                        effects: { economy: 8, popularity: 5 },
                        factionEffects: { oligarchs: 5 }
                    },
                    {
                        text: "Сосредоточиться на других отраслях",
                        effects: { economy: -5 }
                    }
                ]
            },

            // Банковский сектор
            {
                type: "Экономика",
                source: "Центробанк",
                title: "Кризис в банковском секторе",
                description: "Несколько крупных банков оказались на грани банкротства.",
                choices: [
                    {
                        text: "Спасти банки из бюджета",
                        effects: { economy: -20, politics: 5 },
                        factionEffects: { oligarchs: 20, people: -15 },
                        resourceEffects: { money: -200 }
                    },
                    {
                        text: "Позволить банкам обанкротиться",
                        effects: { economy: -15, popularity: -20 },
                        factionEffects: { oligarchs: -25, people: -20 }
                    },
                    {
                        text: "Национализировать проблемные банки",
                        effects: { economy: -10, politics: 10 },
                        factionEffects: { oligarchs: -15, people: 10 }
                    }
                ]
            },

            // Свобода собраний
            {
                type: "Политика",
                source: "МВД",
                title: "Регулирование митингов",
                description: "Оппозиция проводит всё больше несанкционированных митингов.",
                choices: [
                    {
                        text: "Ужесточить законы о митингах",
                        effects: { politics: 15, popularity: -20 },
                        factionEffects: { bureaucrats: 15, people: -25, intellectuals: -20 }
                    },
                    {
                        text: "Разрешить свободные собрания",
                        effects: { popularity: 15, politics: -15 },
                        factionEffects: { people: 20, intellectuals: 20 }
                    },
                    {
                        text: "Сохранить текущее регулирование",
                        effects: { politics: 5, popularity: -5 },
                        factionEffects: { people: -10 }
                    }
                ]
            },

            // Искусственный интеллект
            {
                type: "Наука",
                source: "Технологический институт",
                title: "Развитие ИИ",
                description: "Предложена национальная стратегия развития искусственного интеллекта.",
                choices: [
                    {
                        text: "Масштабные инвестиции в ИИ",
                        effects: { economy: -15, politics: 10 },
                        factionEffects: { intellectuals: 25, oligarchs: 15 },
                        resourceEffects: { money: -150, influence: 15 }
                    },
                    {
                        text: "Умеренное развитие",
                        effects: { economy: -8 },
                        factionEffects: { intellectuals: 10 }
                    },
                    {
                        text: "Регулировать и ограничить ИИ",
                        effects: { politics: 5, economy: -5 },
                        factionEffects: { intellectuals: -15 }
                    }
                ]
            },

            // Лоббизм
            {
                type: "Политика",
                source: "Парламент",
                title: "Закон о лоббизме",
                description: "Предлагается законодательно урегулировать лоббистскую деятельность.",
                choices: [
                    {
                        text: "Строгое регулирование лоббизма",
                        effects: { politics: -10, popularity: 20 },
                        factionEffects: { people: 20, oligarchs: -25, bureaucrats: -15 }
                    },
                    {
                        text: "Прозрачность лоббистов",
                        effects: { politics: 5, popularity: 10 },
                        factionEffects: { people: 15, intellectuals: 15, oligarchs: -10 }
                    },
                    {
                        text: "Сохранить статус-кво",
                        effects: { politics: 10, popularity: -10 },
                        factionEffects: { oligarchs: 20, people: -15 }
                    }
                ]
            }
        ];
    }
}

// Инициализация игры
const game = new Game();
