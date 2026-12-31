/** « Léa », « Léa et Tom », « Léa, Tom et Zoé ». */
export const joinNames = (names: string[]) =>
  names.length < 2
    ? names.join('')
    : `${names.slice(0, -1).join(', ')} et ${names[names.length - 1]}`

/** « 1 gorgée », « 3 gorgées ». */
export const sipsLabel = (count: number) => `${count} ${count > 1 ? 'gorgées' : 'gorgée'}`
