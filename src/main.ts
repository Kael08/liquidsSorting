import { GameState } from './GameState';
import { Solver } from './Solver';

/**
 * Главная функция программы
 */
/**
 * Простой тестовый пример (4 цвета, 4 пробирки, 2 пустые)
 */
function getSimpleExample(): { capacity: number; state: (number | string)[][] } {
  return {
    capacity: 4,
    state: [
      ['r', 'B', 'G', 'B'],  // Пробирка 0
      ['B', 'R', 'B', 'G'],  // Пробирка 1
      ['G', 'Y', 'R', 'Y'],  // Пробирка 2
      ['Y', 'G', 'Y', 'R'],  // Пробирка 3
      [],                     // Пробирка 4 (пустая)
      []                      // Пробирка 5 (пустая)
    ]
  };
}

function main() {
  const args = process.argv.slice(2);

  if (args.length > 0 && args[0] === '--help') {
    console.log('Использование:');
    console.log('  npm start                    - запустить с простым примером');
    console.log('  npm start -- --help          - показать эту справку');
    console.log('\nФормат входных данных:');
    console.log('Программа использует встроенный пример. Для изменения');
    console.log('входных данных отредактируйте файл src/main.ts');
    return;
  }

  console.log('Используется простой пример...\n');
  const { capacity: tubeCapacity, state: initialState } = getSimpleExample();

  console.log('Исходное состояние:');
  const gameState = new GameState(tubeCapacity, initialState);
  console.log(gameState.toString());
  
  // Проверяем, не решена ли головоломка уже
  if (gameState.isSolved()) {
    console.log('\n✓ Головоломка уже решена! Ходов не требуется.');
    return;
  }
  
  console.log('\nНачинаем решение...\n');

  const solver = new Solver();
  solver.setMaxDepth(2000);

  const startTime = Date.now();
  const solution = solver.solve(gameState);
  const endTime = Date.now();

  if (solution) {
    console.log(`Решение найдено за ${solution.length} ходов (время: ${endTime - startTime}мс)\n`);
    console.log('Последовательность ходов:');
    
    // Форматируем вывод как в примере из задания
    const movesPerLine = 8;
    for (let i = 0; i < solution.length; i += movesPerLine) {
      const line = solution
        .slice(i, i + movesPerLine)
        .map(([from, to]) => `(${String(from).padStart(2)}, ${String(to).padStart(2)})`)
        .join(' ');
      console.log(line);
    }

    // Проверяем решение
    console.log('\nПроверка решения...');
    const testState = new GameState(tubeCapacity, initialState);
    for (const [from, to] of solution) {
      if (!testState.makeMove(from, to)) {
        console.error(`Ошибка: неверный ход (${from}, ${to})`);
        return;
      }
    }
    
    if (testState.isSolved()) {
      console.log('✓ Решение корректно! Все пробирки отсортированы.');
    } else {
      console.log('✗ Решение некорректно. Состояние после выполнения ходов:');
      console.log(testState.toString());
    }
  } else {
    console.log('Решение не найдено. Возможно, требуется увеличить maxDepth или головоломка нерешаема.');
  }
}

// Запускаем программу
if (require.main === module) {
  main();
}
