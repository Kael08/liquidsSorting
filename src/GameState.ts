import { Tube } from './Tube';
import { colorsEqual } from './ColorUtils';

/**
 * Класс для представления состояния игры
 */
export class GameState {
  private tubes: Tube[] = [];
  private readonly tubeCapacity: number;

  constructor(tubeCapacity: number, initialState: (number | string)[][]) {
    this.tubeCapacity = tubeCapacity;
    this.tubes = initialState.map(content => new Tube(tubeCapacity, content));
  }

  /**
   * Получить количество пробирок
   */
  getTubeCount(): number {
    return this.tubes.length;
  }

  /**
   * Получить пробирку по индексу
   */
  getTube(index: number): Tube {
    return this.tubes[index];
  }

  /**
   * Проверить, решена ли головоломка
   */
  isSolved(): boolean {
    return this.tubes.every(tube => tube.isSorted());
  }

  /**
   * Выполнить ход (переливание из пробирки A в пробирку B)
   */
  makeMove(fromIndex: number, toIndex: number): boolean {
    if (fromIndex < 0 || fromIndex >= this.tubes.length ||
        toIndex < 0 || toIndex >= this.tubes.length ||
        fromIndex === toIndex) {
      return false;
    }

    const fromTube = this.tubes[fromIndex];
    const toTube = this.tubes[toIndex];

    const poured = fromTube.pourTo(toTube);
    return poured > 0;
  }

  /**
   * Получить все возможные ходы из текущего состояния
   */
  getPossibleMoves(): Array<[number, number]> {
    const moves: Array<[number, number]> = [];

    for (let fromIndex = 0; fromIndex < this.tubes.length; fromIndex++) {
      const fromTube = this.tubes[fromIndex];
      
      if (fromTube.isEmpty()) {
        continue;
      }

      const topColor = fromTube.getTopColor();
      if (topColor === null) {
        continue;
      }

      for (let toIndex = 0; toIndex < this.tubes.length; toIndex++) {
        if (fromIndex === toIndex) {
          continue;
        }

        const toTube = this.tubes[toIndex];
        
        // Можно переливать, если целевая пробирка пуста или верхняя капля того же цвета
        const toTopColor = toTube.getTopColor();
        if (toTopColor === null || colorsEqual(toTopColor, topColor)) {
          // Проверяем, есть ли свободное место
          if (toTube.getFreeSpace() > 0) {
            moves.push([fromIndex, toIndex]);
          }
        }
      }
    }

    return moves;
  }

  /**
   * Создать копию состояния игры
   */
  clone(): GameState {
    const initialState = this.tubes.map(tube => tube.getContent());
    return new GameState(this.tubeCapacity, initialState);
  }

  /**
   * Получить строковое представление состояния
   */
  toString(): string {
    return this.tubes.map((tube, index) => 
      `Tube ${index}: ${tube.toString()}`
    ).join('\n');
  }

  /**
   * Получить хеш состояния для проверки циклов
   */
  getHash(): string {
    return this.tubes.map(tube => {
      const content = tube.getContent();
      return content.join(',');
    }).join('|');
  }
}
