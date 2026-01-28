import { colorsEqual, normalizeColor } from './ColorUtils';

/**
 * Класс для представления пробирки
 */
export class Tube {
  private content: (number | string)[] = [];
  private readonly capacity: number;

  constructor(capacity: number, initialContent: (number | string)[] = []) {
    this.capacity = capacity;
    this.content = [...initialContent];
  }

  /**
   * Получить содержимое пробирки
   */
  getContent(): (number | string)[] {
    return [...this.content];
  }

  /**
   * Получить объем пробирки
   */
  getCapacity(): number {
    return this.capacity;
  }

  /**
   * Получить текущий объем жидкости
   */
  getCurrentVolume(): number {
    return this.content.length;
  }

  /**
   * Проверить, пуста ли пробирка
   */
  isEmpty(): boolean {
    return this.content.length === 0;
  }

  /**
   * Проверить, полна ли пробирка
   */
  isFull(): boolean {
    return this.content.length >= this.capacity;
  }

  /**
   * Получить количество свободного места
   */
  getFreeSpace(): number {
    return this.capacity - this.content.length;
  }

  /**
   * Получить цвет верхней капли
   */
  getTopColor(): number | string | null {
    if (this.isEmpty()) {
      return null;
    }
    return this.content[this.content.length - 1];
  }

  /**
   * Получить количество верхних капель одного цвета
   */
  getTopColorCount(): number {
    if (this.isEmpty()) {
      return 0;
    }
    const topColor = this.getTopColor();
    if (topColor === null) {
      return 0;
    }
    const normalizedTopColor = normalizeColor(topColor);
    let count = 0;
    for (let i = this.content.length - 1; i >= 0; i--) {
      if (colorsEqual(this.content[i], topColor)) {
        count++;
      } else {
        break;
      }
    }
    return count;
  }

  /**
   * Добавить каплю в пробирку
   */
  addDrop(color: number | string): boolean {
    if (this.isFull()) {
      return false;
    }
    this.content.push(color);
    return true;
  }

  /**
   * Удалить верхнюю каплю
   */
  removeTopDrop(): number | string | null {
    if (this.isEmpty()) {
      return null;
    }
    return this.content.pop() || null;
  }

  /**
   * Перелить верхние капли одного цвета в другую пробирку
   * @param target целевая пробирка
   * @param maxAmount максимальное количество капель для переливания
   * @returns количество перелитых капель
   */
  pourTo(target: Tube, maxAmount?: number): number {
    if (this.isEmpty() || target.isFull()) {
      return 0;
    }

    const topColor = this.getTopColor();
    if (topColor === null) {
      return 0;
    }

    // Проверяем, можно ли переливать в целевую пробирку
    const targetTopColor = target.getTopColor();
    if (targetTopColor !== null && !colorsEqual(targetTopColor, topColor)) {
      return 0;
    }

    const topColorCount = this.getTopColorCount();
    const freeSpace = target.getFreeSpace();
    const amountToPour = maxAmount 
      ? Math.min(maxAmount, topColorCount, freeSpace)
      : Math.min(topColorCount, freeSpace);

    if (amountToPour <= 0) {
      return 0;
    }

    // Переливаем капли
    for (let i = 0; i < amountToPour; i++) {
      const drop = this.removeTopDrop();
      if (drop !== null) {
        target.addDrop(drop);
      }
    }

    return amountToPour;
  }

  /**
   * Проверить, отсортирована ли пробирка (все капли одного цвета или пуста)
   */
  isSorted(): boolean {
    if (this.isEmpty()) {
      return true;
    }
    const firstColor = this.content[0];
    return this.content.every(color => colorsEqual(color, firstColor));
  }

  /**
   * Создать копию пробирки
   */
  clone(): Tube {
    return new Tube(this.capacity, [...this.content]);
  }

  /**
   * Получить строковое представление пробирки
   */
  toString(): string {
    return `[${this.content.join(', ')}]`;
  }
}
