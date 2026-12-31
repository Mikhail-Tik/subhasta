"""Ход Данзаса из четырёх отрезков базы CMU (120 кадров в секунду, до растяжения времени)."""
import numpy as np
from stitch import load, join, yaw

# запись, с какой секунды, по какую — и что в ней
PARTS = [('36_02', 14.3, 18.35, 'идёт от нас, оборачивается через левое плечо, первые шаги назад'),
         ('07_01', 0.15, 2.55, 'идёт обычным шагом'),
         ('07_01', 0.15, 2.55, 'тот же шаг ещё раз: до шести метров записи не хватает'),
         ('19_12', 0.05, 4.4, 'подходит, поворачивается, садится рядом с сидящим')]


def hod(cmu, hip, say=False):
    bv = t = None
    for name, a, z, _ in PARTS:
        b, k = load(f'{cmu}/{name}.bvh', a, z, hip)
        bv = bv or b
        t = k if t is None else join(bv, t, k)
    if say:
        for f in range(0, t.n, 30):
            g = min(t.n - 1, f + 12); v = np.linalg.norm((t.root[g] - t.root[f])[[0, 2]]) / ((g - f) / 120 + 1e-9)
            print(f'{f/120:5.2f} курс {np.degrees(yaw(t.local[f,0])):5.0f} v {v:.2f} таз {t.root[f,1]:.2f}', end=' | ' if (f // 30) % 3 != 2 else '\n')
        print()
    return bv, t


if __name__ == '__main__':
    import sys
    hod(sys.argv[1], 0.86, True)
