const readline = require("node:readline/promises");

/**
 * Базовий клас Character (Абстракція та Інкапсуляція)
 * Захищає внутрішній стан персонажа за допомогою приватних полів (#)
 */
class Character {
  #name;
  #health;
  #maxHealth;
  #attackPower;

  constructor(name, health, attackPower) {
    if (new.target === Character) {
      throw new Error("Неможливо створити екземпляр абстрактного класу Character напряму.");
    }
    this.#name = name;
    this.#health = health;
    this.#maxHealth = health;
    this.#attackPower = attackPower;
  }

  // Геттери для безпечного читання захищених властивостей
  get name() {
    return this.#name;
  }

  get health() {
    return this.#health;
  }

  get maxHealth() {
    return this.#maxHealth;
  }

  get attackPower() {
    return this.#attackPower;
  }

  // Перевірка, чи живий персонаж
  isAlive() {
    return this.#health > 0;
  }

  // Отримання шкоди з контролем меж (інваріант здоров'я >= 0)
  takeDamage(amount) {
    if (amount < 0) return;
    this.#health = Math.max(0, this.#health - amount);
  }

  // Атака іншого персонажа
  attack(target) {
    console.log(`${this.#name} завдає ${this.#attackPower} шкоди ${target.name}.`);
    target.takeDamage(this.#attackPower);
  }

  // Базовий метод відображення інформації (перевизначається в нащадках — Поліморфізм)
  showInfo() {
    console.log(`Персонаж: ${this.#name} | Здоров'я: ${this.#health}/${this.#maxHealth} HP | Атака: ${this.#attackPower}`);
  }
}

/**
 * Клас Player (Наслідування від Character)
 */
class Player extends Character {
  #gold;

  constructor(name, health = 100, attackPower = 25, gold = 0) {
    super(name, health, attackPower);
    this.#gold = gold;
  }

  get gold() {
    return this.#gold;
  }

  addGold(amount) {
    if (amount > 0) {
      this.#gold += amount;
    }
  }

  // Поліморфізм: перевизначення методу showInfo() для гравця
  showInfo(isGameRunning = true) {
    console.log("\n===============================");
    console.log(`Герой: ${this.name}`);
    console.log(`Здоров'я: ${this.health} HP`);
    console.log(`Сила атаки: ${this.attackPower}`);
    console.log(`Золото: ${this.#gold}`);
    console.log(`Стан гри: ${isGameRunning ? "Активна" : "Завершена"}`);
    console.log("===============================\n");
  }
}

/**
 * Клас Monster (Наслідування від Character)
 */
class Monster extends Character {
  #rewardGold;

  constructor(name = "Підземний монстр", health = 60, attackPower = 10, rewardGold = 30) {
    super(name, health, attackPower);
    this.#rewardGold = rewardGold;
  }

  get rewardGold() {
    return this.#rewardGold;
  }

  // Поліморфізм: перевизначення методу attack() з власною реплікою монстра
  attack(target) {
    console.log(`${this.name} атакує у відповідь і завдає ${this.attackPower} шкоди!`);
    target.takeDamage(this.attackPower);
  }

  // Поліморфізм: перевизначення методу showInfo() для монстра
  showInfo() {
    console.log(`На вас напав ${this.name}! (Здоров'я: ${this.health} HP, Атака: ${this.attackPower})`);
  }
}

/**
 * Клас Game — керує ігровим процесом, кімнатами, боєм та підсумками
 */
class Game {
  #player;
  #rooms;
  #isGameRunning;
  #completedRooms;

  constructor(player) {
    this.#player = player;
    this.#rooms = ["Темний коридор", "Кімната монстра", "Скарбниця"];
    this.#isGameRunning = true;
    this.#completedRooms = 0;
  }

  start() {
    console.log(`\nВітаємо, ${this.#player.name}!`);
    console.log("Ваша пригода починається!");
    this.#player.showInfo(this.#isGameRunning);

    for (let i = 0; i < this.#rooms.length; i++) {
      if (!this.#isGameRunning || !this.#player.isAlive()) {
        break;
      }

      const roomNumber = i + 1;
      const roomName = this.#rooms[i];
      console.log(`>>> Кімната №${roomNumber}: ${roomName}`);

      this.#handleRoomEvent(roomNumber);

      if (this.#player.isAlive() && this.#isGameRunning) {
        this.#completedRooms++;
        this.#player.showInfo(this.#isGameRunning);
      }
    }

    this.#isGameRunning = false;
    this.checkGameResult();
  }

  #handleRoomEvent(roomNumber) {
    switch (roomNumber) {
      case 1:
        console.log("Подія: Гравець знаходить пастку!");
        this.#player.takeDamage(15);
        if (!this.#player.isAlive()) {
          this.#isGameRunning = false;
        }
        console.log(`Результат: Втрачено 15 здоров'я. Поточне здоров'я: ${this.#player.health} HP.`);
        break;

      case 2:
        console.log("Подія: Бій із монстром!");
        const monster = new Monster("Монстр", 60, 10, 30);
        this.fightMonster(monster);
        break;

      case 3:
        console.log("Подія: Гравець знаходить скарб!");
        this.#player.addGold(100);
        console.log(`Результат: Отримано 100 золота! Усього золота: ${this.#player.gold}.`);
        break;

      default:
        console.log("Порожня кімната.");
        break;
    }
  }

  fightMonster(monster) {
    let round = 1;
    monster.showInfo();

    while (this.#player.isAlive() && monster.isAlive()) {
      console.log(`--- Раунд ${round} ---`);

      // 1. Гравець атакує монстра
      this.#player.attack(monster);

      // 2. Якщо монстр залишився живим, він атакує у відповідь
      if (monster.isAlive()) {
        monster.attack(this.#player);
      }

      console.log(`Поточний стан -> ${this.#player.name}: ${this.#player.health} HP | ${monster.name}: ${monster.health} HP`);
      round++;
    }

    if (this.#player.isAlive() && !monster.isAlive()) {
      this.#player.addGold(monster.rewardGold);
      console.log(`Ви перемогли монстра та отримали ${monster.rewardGold} золота!`);
    } else {
      this.#isGameRunning = false;
      console.log("Монстр виявився сильнішим... Ви загинули в бою.");
    }
  }

  checkGameResult() {
    console.log("\n===============================");
    console.log("       ПІДСУМКИ ГРИ");
    console.log("===============================");

    if (this.#player.isAlive() && this.#completedRooms === this.#rooms.length) {
      console.log(`ПЕРЕМОГА! ${this.#player.name} вижив і успішно пройшов усі ${this.#rooms.length} кімнати!`);
    } else {
      console.log(`ПОРАЗКА! ${this.#player.name} не зміг пройти підземелля (здоров'я: ${this.#player.health} HP).`);
    }

    console.log(`Зібрано золота за гру: ${this.#player.gold}`);
    console.log("===============================\n");
  }
}

async function main() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  try {
    const inputName = await rl.question("Введіть ім'я героя: ");
    const playerName = inputName.trim() || "Безіменний герой";

    const player = new Player(playerName);
    const game = new Game(player);
    game.start();
  } finally {
    rl.close();
  }
}

main();
