// ===== Симплекс-метод (табличный) =====
// Решает задачу ЛП:  max c·x  при  A·x <= b,  x >= 0,  b >= 0.
// Начальный базис — дополнительные (slack) переменные, поэтому вспомогательная задача не нужна.
// Возвращает оптимум, остатки ограничений, двойственные оценки и журнал итераций.
(function (root) {
  const EPS = 1e-9;

  function simplex(c, A, b, names) {
    const m = A.length, n = c.length;
    const varNames = (names || c.map((_, j) => 'x' + (j + 1))).concat(A.map((_, i) => 's' + (i + 1)));
    // Таблица: m строк ограничений + строка целевой функции (z - c·x = 0)
    const T = [];
    for (let i = 0; i < m; i++) {
      const row = new Array(n + m + 1).fill(0);
      for (let j = 0; j < n; j++) row[j] = A[i][j];
      row[n + i] = 1;
      row[n + m] = b[i];
      T.push(row);
    }
    const z = new Array(n + m + 1).fill(0);
    for (let j = 0; j < n; j++) z[j] = -c[j];
    T.push(z);
    const basis = A.map((_, i) => n + i);
    const log = [];
    const point = () => { const x = new Array(n).fill(0); for (let i = 0; i < m; i++) if (basis[i] < n) x[basis[i]] = T[i][n + m]; return x; };

    for (let iter = 0; iter < 100; iter++) {
      // входящая переменная: самый отрицательный коэффициент в строке z (правило Бланда при равенстве)
      let enter = -1, best = -EPS;
      for (let j = 0; j < n + m; j++) if (T[m][j] < best - EPS) { best = T[m][j]; enter = j; }
      if (enter < 0) break; // оптимум
      // выходящая: минимальное отношение b_i / a_ie по положительным a_ie
      let leave = -1, ratio = Infinity;
      for (let i = 0; i < m; i++) {
        const a = T[i][enter];
        if (a > EPS) {
          const r = T[i][n + m] / a;
          if (r < ratio - EPS || (Math.abs(r - ratio) <= EPS && basis[i] < basis[leave])) { ratio = r; leave = i; }
        }
      }
      if (leave < 0) return { status: 'unbounded', log };
      log.push({ enter: varNames[enter], leave: varNames[basis[leave]], ratio, z: T[m][n + m] });
      // поворот вокруг элемента T[leave][enter]
      const p = T[leave][enter];
      for (let j = 0; j <= n + m; j++) T[leave][j] /= p;
      for (let i = 0; i <= m; i++) {
        if (i === leave) continue;
        const f = T[i][enter];
        if (Math.abs(f) < EPS) continue;
        for (let j = 0; j <= n + m; j++) T[i][j] -= f * T[leave][j];
      }
      basis[leave] = enter;
      log[log.length - 1].x = point(); // вершина, в которую перешли
      log[log.length - 1].zAfter = T[m][n + m];
    }

    const x = point();
    const value = T[m][n + m];
    const used = A.map(row => row.reduce((s, a, j) => s + a * x[j], 0));
    const slack = b.map((bi, i) => bi - used[i]);
    // двойственные оценки = коэффициенты при slack-переменных в строке z
    const duals = A.map((_, i) => T[m][n + i]);
    const tight = slack.map((s, i) => s <= 1e-6 * Math.max(1, b[i]) && duals[i] > 1e-6);
    return { status: 'optimal', x, value, used, slack, duals, tight, log };
  }

  root.simplex = simplex;
  if (typeof module !== 'undefined') module.exports = { simplex };
})(typeof window !== 'undefined' ? window : globalThis);
