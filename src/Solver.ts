import { GameState } from './GameState';
import { colorsEqual } from './ColorUtils';

/**
 * Класс для решения головоломки
 */
export class Solver {
  private maxDepth: number = 1000;
  private visitedStates: Set<string> = new Set();

  /**
   * Решить головоломку используя поиск в глубину с ограничением
   */
  solve(initialState: GameState): Array<[number, number]> | null {
    // Проверяем, не решена ли головоломка уже в начальном состоянии
    if (initialState.isSolved()) {
      return [];
    }

    this.visitedStates.clear();
    const solution: Array<[number, number]> = [];
    
    if (this.dfs(initialState, solution, 0)) {
      return solution;
    }

    return null;
  }

  /**
   * Поиск в глубину с возвратом
   */
  private dfs(
    state: GameState,
    solution: Array<[number, number]>,
    depth: number
  ): boolean {
    // Проверяем ограничение глубины
    if (depth > this.maxDepth) {
      return false;
    }

    // Проверяем, решена ли головоломка
    if (state.isSolved()) {
      return true;
    }

    // Проверяем, не были ли мы в этом состоянии ранее
    const stateHash = state.getHash();
    if (this.visitedStates.has(stateHash)) {
      return false;
    }

    this.visitedStates.add(stateHash);

    // Получаем все возможные ходы
    const moves = state.getPossibleMoves();

    // Сортируем ходы по приоритету (сначала более перспективные)
    const prioritizedMoves = this.prioritizeMoves(state, moves);

    // Пробуем каждый ход
    for (const [fromIndex, toIndex] of prioritizedMoves) {
      const newState = state.clone();
      if (newState.makeMove(fromIndex, toIndex)) {
        solution.push([fromIndex, toIndex]);

        if (this.dfs(newState, solution, depth + 1)) {
          return true;
        }

        // Откатываем ход
        solution.pop();
      }
    }

    this.visitedStates.delete(stateHash);
    return false;
  }

  /**
   * Приоритизация ходов для более эффективного поиска
   */
  private prioritizeMoves(
    state: GameState,
    moves: Array<[number, number]>
  ): Array<[number, number]> {
    return moves.sort((a, b) => {
      const [fromA, toA] = a;
      const [fromB, toB] = b;

      const tubeA = state.getTube(fromA);
      const tubeB = state.getTube(fromB);
      const targetA = state.getTube(toA);
      const targetB = state.getTube(toB);

      // Приоритет 1: переливание, которое завершает пробирку (делает её отсортированной)
      const completesA = this.wouldCompleteTube(tubeA, targetA);
      const completesB = this.wouldCompleteTube(tubeB, targetB);
      if (completesA !== completesB) {
        return completesB ? 1 : -1;
      }

      // Приоритет 2: переливание в пустую пробирку
      const toEmptyA = targetA.isEmpty();
      const toEmptyB = targetB.isEmpty();
      if (toEmptyA !== toEmptyB) {
        return toEmptyB ? 1 : -1;
      }

      // Приоритет 3: переливание большего количества капель
      const amountA = Math.min(tubeA.getTopColorCount() || 0, targetA.getFreeSpace());
      const amountB = Math.min(tubeB.getTopColorCount() || 0, targetB.getFreeSpace());
      if (amountA !== amountB) {
        return amountB - amountA;
      }

      return 0;
    });
  }

  /**
   * Проверить, завершит ли ход пробирку (сделает её отсортированной)
   */
  private wouldCompleteTube(fromTube: any, toTube: any): boolean {
    if (toTube.isEmpty()) {
      return false;
    }

    const topColor = fromTube.getTopColor();
    const targetTopColor = toTube.getTopColor();
    
    if (!colorsEqual(topColor, targetTopColor)) {
      return false;
    }

    const topColorCount = fromTube.getTopColorCount();
    const freeSpace = toTube.getFreeSpace();
    const wouldFill = Math.min(topColorCount, freeSpace);

    // Проверяем, заполнит ли это пробирку полностью одним цветом
    const currentVolume = toTube.getCurrentVolume();
    const targetCapacity = toTube.getCapacity();
    
    if (currentVolume + wouldFill === targetCapacity) {
      // Проверяем, все ли капли в целевой пробирке одного цвета
      const content = toTube.getContent();
      return content.every((color: number | string) => colorsEqual(color, targetTopColor));
    }

    return false;
  }

  /**
   * Установить максимальную глубину поиска
   */
  setMaxDepth(depth: number): void {
    this.maxDepth = depth;
  }
}
