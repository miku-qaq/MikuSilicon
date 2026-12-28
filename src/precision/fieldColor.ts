// Palette shared by the article and the bit editor, independent of field position.
export function fieldColor(label: string) {
  switch (label) {
    case '符号':
      return 0
    case '整数':
    case '指数':
      return 1
    case '前缀 D':
      return 3
    default:
      return 2
  }
}
