# Архитектура игры EDEN

```mermaid
flowchart LR
    Player[Игрок] --> View[Архипелаг и сад]
    View --> Action[Действие игрока]
    Action --> Rules[Правила острова]
    Rules --> State[Состояние сада]
    State --> View
    Action --> Cross[Скрещивание]
    Cross --> Choice[Выбор гибрида игроком]
    Choice --> State
    State --> Anneal[Отжиг при сборе семян]
    Anneal --> Collection[Коллекция семян]
    Collection --> Player
    State --> Save[Локальное сохранение]
```

- game.js связывает экраны, действия, ручной выбор потомка, открытие глав и сохранение.
- garden.js и scene.js отображают интерактивный сад, местность и поля.
- world.js и maps.json задают геометрию, биомы, пищевые цепочки и правила победы.
- core.js реализует геномы, генерацию кандидатов, имитацию отжига и проверку ограничений.
- build.py собирает автономный HTML. experiment.cjs сравнивает стратегии отдельно от браузера.
- Карта строит цели из действующих требований и рационов острова. Просмотр начального поля использует отдельное состояние без игровых действий. Допуск к переходу проверяет завершение текущего острова.

Лаборатория в главном меню и Node.js-команда campaign-solver.cjs вызывают тот же B.seedStep, что и кампания при формировании семян. Команда загружает исходные core.js, world.js и maps.json из папки сборки. Академический CLI app/src/next-cli.mjs сохраняет свои сценарии GA, SA и chain. Он запускается отдельно и не вызывается браузером.


```sh
python3 game/source/build.py
node --test app/tests/*.test.mjs
(cd game/source && node progression.cjs && node campaign-solver.cjs 43)
```
