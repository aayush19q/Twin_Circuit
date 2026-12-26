import { board } from './puzzle.js'
export const levels = [
  board('First steps', ['..#..', '.a.#.', '#..b.', '..#..', '.A.B.']),
  board('Side by side', ['#..#.', '.....', '..#.#', 'B...a', '..Ab#']),
  board('The detour', ['...A#', '..#.#', '..ab.', '.#B..', '#....']),
  board('Around the bend', ['..#..', '#..#.', '....#', '.A.b.', '.#Ba.']),
  board('Taking turns', ['....##', '.B..#.', '.A#...', 'b.#.#.', '.a#.#.']),
  board('Mirror mode', ['..#..', '..#.A', '..#.#', '.....', '#Bba.'], true),
  board('Opposites', ['.#..#', '...a.', '.B...', '.b##A', '...#.'], true),
  board('Cross paths', ['.#...', '.....', 'a.B.A', 'b#...', '.#.##'], true),
  board('Narrow escape', ['...a..', 'B...##', '##...#', '#.#bA.', '..#...'], true),
  board('Flip switch', ['..*.b', '.aB..', '.#...', '.#.#.', '#.#.A']),
  board('Wrong way', ['*#.#.', 'bA.B#', '.#...', '...a.', '.#...']),
  board('Relay station', ['.b#B.#', '...#..', '##*...', '..A..a', '..###.']),
  board('Double take', ['.#...A', '#..#.#', 'a...*.', 'B..##.', '....#.', '...#b.']),
  board('Triple twist', ['.....B', '.###..', '#.#.*a', '#.....', '.A...#', '#b....']),
  board('Full circuit', ['b.....', 'A.#..#', '##....', '..a...', '.#.##*', '..#.B.']),
]
