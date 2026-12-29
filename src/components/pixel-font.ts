/** 5 by 7 letters; every "#" is one brick. */
const glyphs: Record<string, string[]> = {
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  I: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
};

const LETTER_COLUMNS = 6;
const ROW_LINES = 10;

/** Grid positions for centred rows of text. */
export function layoutBricks(rows: string[]) {
  const columns = Math.max(...rows.map((r) => r.length)) * LETTER_COLUMNS - 1;
  const lines = rows.length * ROW_LINES - 3;
  const bricks = rows.flatMap((row, r) => {
    const indent = (columns - (row.length * LETTER_COLUMNS - 1)) / 2;
    return Array.from(row).flatMap((letter, l) =>
      (glyphs[letter] ?? []).flatMap((line, y) =>
        Array.from(line).flatMap((cell, x) =>
          cell === "#"
            ? [{ x: indent + l * LETTER_COLUMNS + x, y: r * ROW_LINES + y }]
            : [],
        ),
      ),
    );
  });
  return { bricks, columns, lines };
}
