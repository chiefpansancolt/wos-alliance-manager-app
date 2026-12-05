interface StoredChief {
  name: string;
  power: bigint;
  furnaceLevel: number;
  avatarUrl: string | null;
}

interface GameValues {
  name: string;
  power: number;
  furnaceLevel: number;
  avatarUrl: string | null;
}

export function differsFromGame(chief: StoredChief, game: GameValues): boolean {
  return (
    game.name !== chief.name ||
    BigInt(game.power) !== chief.power ||
    game.furnaceLevel !== chief.furnaceLevel ||
    game.avatarUrl !== chief.avatarUrl
  );
}
