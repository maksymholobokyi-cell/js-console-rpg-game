const readline = require("node:readline/promises");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// Завдання 1. Створення персонажа (типи даних: string, number, boolean)
let playerName = "";
let playerHealth = 100;
const playerAttack = 25;
let playerGold = 0;
let isGameRunning = true;

// Завдання 2. Функція інформації про персонажа
function showPlayerInfo() {
  console.log("\n===============================");
  console.log(`Герой: ${playerName}`);
  console.log(`Здоров'я: ${playerHealth} HP`);
  console.log(`Сила атаки: ${playerAttack}`);
  console.log(`Золото: ${playerGold}`);
  console.log(`Стан гри: ${isGameRunning ? "Активна" : "Завершена"}`);
  console.log("===============================\n");
}

// Завдання 5. Бій із монстром (функції та цикл while)
function fightMonster() {
  let monsterHealth = 60;
  const monsterAttack = 10;
  let round = 1;

  console.log(`На вас напав монстр! (Здоров'я: ${monsterHealth} HP, Атака: ${monsterAttack})`);

  while (playerHealth > 0 && monsterHealth > 0) {
    console.log(`--- Раунд ${round} ---`);

    // 1. Гравець атакує монстра
    monsterHealth -= playerAttack;
    if (monsterHealth < 0) {
      monsterHealth = 0;
    }
    console.log(`${playerName} завдає ${playerAttack} шкоди монстру.`);

    // 2. Якщо монстр залишився живим, він атакує у відповідь
    if (monsterHealth > 0) {
      playerHealth -= monsterAttack;
      if (playerHealth < 0) {
        playerHealth = 0;
      }
      console.log(`Монстр атакує у відповідь і завдає ${monsterAttack} шкоди!`);
    }

    // Виведення поточного здоров'я після кожного раунду
    console.log(`Поточний стан -> ${playerName}: ${playerHealth} HP | Монстр: ${monsterHealth} HP`);
    round++;
  }

  // Перевірка результату бою
  if (playerHealth > 0 && monsterHealth <= 0) {
    playerGold += 30;
    console.log("Ви перемогли монстра та отримали 30 золота!");
  } else {
    isGameRunning = false;
    console.log("Монстр виявився сильнішим... Ви загинули в бою.");
  }
}

// Завдання 6. Перевірка перемоги
function checkGameResult(completedRooms, totalRooms) {
  console.log("\n===============================");
  console.log("       ПІДСУМКИ ГРИ");
  console.log("===============================");

  if (playerHealth > 0 && completedRooms === totalRooms) {
    console.log(`ПЕРЕМОГА! ${playerName} вижив і успішно пройшов усі ${totalRooms} кімнати!`);
  } else if (playerHealth <= 0 || !isGameRunning) {
    console.log(`ПОРАЗКА! ${playerName} не зміг пройти підземелля (здоров'я: ${playerHealth} HP).`);
  }

  console.log(`Зібрано золота за гру: ${playerGold}`);
  console.log("===============================\n");
}

async function main() {
  const inputName = await rl.question("Введіть ім'я героя: ");
  playerName = inputName.trim() || "Безіменний герой";

  console.log(`\nВітаємо, ${playerName}!`);
  console.log("Ваша пригода починається!");

  showPlayerInfo();

  // Завдання 3. Проходження кімнат (масив із трьох кімнат і цикл for)
  const rooms = ["Темний коридор", "Кімната монстра", "Скарбниця"];
  let completedRooms = 0;

  for (let i = 0; i < rooms.length; i++) {
    // Якщо гра вже завершена (герой загинув), припиняємо рух далі
    if (!isGameRunning || playerHealth <= 0) {
      break;
    }

    const roomNumber = i + 1;
    const roomName = rooms[i];

    console.log(`>>> Кімната №${roomNumber}: ${roomName}`);

    // Завдання 4. Події в кімнатах (розгалуження switch)
    switch (roomNumber) {
      case 1:
        console.log("Подія: Гравець знаходить пастку!");
        playerHealth -= 15;
        if (playerHealth <= 0) {
          playerHealth = 0;
          isGameRunning = false;
        }
        console.log(`Результат: Втрачено 15 здоров'я. Поточне здоров'я: ${playerHealth} HP.`);
        break;

      case 2:
        console.log("Подія: Бій із монстром!");
        fightMonster();
        break;

      case 3:
        console.log("Подія: Гравець знаходить скарб!");
        playerGold += 100;
        console.log(`Результат: Отримано 100 золота! Усього золота: ${playerGold}.`);
        break;

      default:
        console.log("Порожня кімната.");
        break;
    }

    if (playerHealth > 0 && isGameRunning) {
      completedRooms++;
      showPlayerInfo();
    }
  }

  isGameRunning = false;
  checkGameResult(completedRooms, rooms.length);
}

main().finally(() => rl.close());
