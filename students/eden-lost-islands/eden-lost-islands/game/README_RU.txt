EDEN
Запуск: откройте index.html в этой папке. Инструкция: START_RU.md.

python3 game/source/build.py
node --test app/tests/*.test.mjs
(cd game/source && node progression.cjs && node campaign-solver.cjs 43)
