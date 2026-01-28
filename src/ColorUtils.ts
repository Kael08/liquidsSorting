/**
 * Утилиты для работы с цветами (без учета регистра)
 */

/**
 * Нормализовать цвет для сравнения (привести строки к нижнему регистру)
 */
export function normalizeColor(color: number | string): number | string {
  if (typeof color === 'string') {
    return color.toLowerCase();
  }
  return color;
}

/**
 * Сравнить два цвета без учета регистра
 */
export function colorsEqual(color1: number | string | null, color2: number | string | null): boolean {
  if (color1 === null || color2 === null) {
    return color1 === color2;
  }
  return normalizeColor(color1) === normalizeColor(color2);
}
