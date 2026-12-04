// Слайд «Game Mixing» в лекции 3 (presentation-3.html).
// Каждая комбинация: две игры → результат + короткая подпись о смешанных механиках.
// Новую комбинацию достаточно добавить сюда — код слайда менять не нужно.
// Обложки лежат в assets/mixing/ (Steam и Википедия; Minecraft — свободные материалы CC BY 3.0).
// Это шуточные аналогии, а не история разработки игр.
window.GAME_MIXES = [
  {
    a: { title: 'FIFA', img: 'assets/mixing/fifa.webp' },
    b: { title: 'Need for Speed: Most Wanted', img: 'assets/mixing/nfsmw.webp' },
    result: { title: 'Rocket League', img: 'assets/mixing/rocketleague.webp' },
    note: 'Футбол и командный матч + управление машиной',
  },
  {
    a: { title: 'Diablo II', img: 'assets/mixing/diablo2.webp' },
    b: { title: 'Dance Dance Revolution', img: 'assets/mixing/ddr.webp' },
    result: { title: 'Crypt of the NecroDancer', img: 'assets/mixing/necrodancer.webp' },
    note: 'Подземелья и монстры + музыкальный ритм',
  },
  {
    a: { title: 'Minecraft', img: 'assets/mixing/minecraft.webp' },
    b: { title: 'Pokémon', img: 'assets/mixing/pokemon.webp' },
    result: { title: 'Palworld', img: 'assets/mixing/palworld.webp' },
    note: 'Строительство и выживание + коллекционирование существ',
  },
  {
    a: { title: 'Left 4 Dead 2', img: 'assets/mixing/l4d2.webp' },
    b: { title: 'Warhammer Fantasy', img: 'assets/mixing/warhammer.webp' },
    result: { title: 'Warhammer: Vermintide 2', img: 'assets/mixing/vermintide2.webp' },
    note: 'Кооперативные бои с ордами + фэнтези-мир Warhammer',
  },
  {
    a: { title: 'Super Mario Bros.', img: 'assets/mixing/smb.webp' },
    b: { title: 'Dark Souls', img: 'assets/mixing/darksouls.webp' },
    result: { title: 'Hollow Knight', img: 'assets/mixing/hollowknight.webp' },
    note: 'Платформинг + сложные бои и мрачная атмосфера',
  },
];
