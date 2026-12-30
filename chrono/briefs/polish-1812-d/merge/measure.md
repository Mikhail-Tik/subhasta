# Сборка №48. Полный measure

Слияние `50c84995`, собранный сайт `dafb901b`. В качестве исходного main служил `08d76538`. До `d935e5a8` поменялась только доска. Chromium, SwiftShader, 1920×1080. На видеокарте не измерено.

Запуск из `chrono/` командой `CHROME_PATH=/usr/bin/chromium node tools/measure.mjs --part N/100`. Ссылки ведут к полным журналам. Сборка, режим измерения и пороги внутри серии одинаковые. После нескольких одиночных прогонов для долгих сцен использовались два процесса. Счётчики зависят от того, какой кадр движения попал в выборку. Для первой Думы дополнительно выполнены три пары по одному браузеру за раз.

Все 100 частей завершились с кодом 1. Общая причина — [216 файлов превью до слияния](measure/main-100.txt) и [столько же после](measure/pr-100.txt) при лимите 185 (G-6). Один и тот же счётчик повторяется во всех частях. Ещё в четырёх сценах превышены 115 вызовов. При превышении выполнялась та же часть на исходной сборке. Ошибок страницы и внешних запросов нет.

| Часть | Проверка | №48 | До слияния при превышении | Карточка |
|---:|---|---:|---:|---|
| 1 | Глобус, 92 вызова. Доля надписей при t = 0,25 | [14,9 %](measure/pr-1.txt) | | |
| 2 | Поле, девять видов, 5 из 5 кадров при перемотке совпали | [56](measure/pr-2.txt) | | |
| 3 | Земля Москвы по ссылке, объём загрузки | [7993 КБ](measure/pr-3.txt) | | |
| 4 | vienna-belvedere-1759 | [55](measure/pr-4.txt) |  |  |
| 5 | lomonosov-lab-1752 | [54](measure/pr-5.txt) |  |  |
| 6 | erebuni-782bc | [50](measure/pr-6.txt) |  |  |
| 7 | rome-forum | [50](measure/pr-7.txt) |  |  |
| 8 | moscow-university-1755 | [60](measure/pr-8.txt) |  |  |
| 9 | marx-london | [33](measure/pr-9.txt) |  |  |
| 10 | mendeleev-1869 | [43](measure/pr-10.txt) |  |  |
| 11 | tauride-duma-1906 | [129](measure/pr-11.txt) | [117](measure/main-11.txt) | D-67 |
| 12 | winter-palace-1914 | [49](measure/pr-12.txt) |  |  |
| 13 | nikolskoe-1885 | [93](measure/pr-13.txt) |  |  |
| 14 | nikolskoe-1885-01-11 | [87](measure/pr-14.txt) |  |  |
| 15 | khodynka-1896 | [60](measure/pr-15.txt) |  |  |
| 16 | mkht-1902 | [84](measure/pr-16.txt) |  |  |
| 17 | cherry-orchard-1904 | [88](measure/pr-17.txt) |  |  |
| 18 | petrograd-1917 | [61](measure/pr-18.txt) |  |  |
| 19 | bloody-sunday-1905 | [74](measure/pr-19.txt) |  |  |
| 20 | portsmouth-1905 | [75](measure/pr-20.txt) |  |  |
| 21 | zurich-1917 | [46](measure/pr-21.txt) |  |  |
| 22 | pskov-1917 | [67](measure/pr-22.txt) |  |  |
| 23 | sealed-train-1917 | [67](measure/pr-23.txt) |  |  |
| 24 | finland-station-1917 | [71](measure/pr-24.txt) |  |  |
| 25 | vyborg-bread-1917 | [68](measure/pr-25.txt) |  |  |
| 26 | tauride-february-1917 | [188](measure/pr-26.txt) | [188](measure/main-26.txt) | D-68 |
| 27 | winter-palace-1917 | [69](measure/pr-27.txt) |  |  |
| 28 | constituent-1918 | [129](measure/pr-28.txt) | [129](measure/main-28.txt) | D-69 |
| 29 | brest-1918 | [72](measure/pr-29.txt) |  |  |
| 30 | ipatiev-1918 | [239](measure/pr-30.txt) | [239](measure/main-30.txt) | D-70 |
| 31 | prechistenka-1919 | [89](measure/pr-31.txt) |  |  |
| 32 | prechistenka-1919-06 | [92](measure/pr-32.txt) |  |  |
| 33 | sukharevka-1922 | [97](measure/pr-33.txt) |  |  |
| 34 | dostoevsky-1866 | [73](measure/pr-34.txt) |  |  |
| 35 | novgorod-1270 | [84](measure/pr-35.txt) |  |  |
| 36 | kyiv-988 | [74](measure/pr-36.txt) |  |  |
| 37 | pushkin-mikhailovskoe-1825 | [79](measure/pr-37.txt) |  |  |
| 38 | yasnaya-polyana-1873 | [73](measure/pr-38.txt) |  |  |
| 39 | fili-1812 | [90](measure/pr-39.txt) |  |  |
| 40 | poklonnaya-1812 | [56](measure/pr-40.txt) |  |  |
| 41 | petrovsky-1812 | [93](measure/pr-41.txt) |  |  |
| 42 | tarutino-1812 | [108](measure/pr-42.txt) |  |  |
| 43 | maloyaroslavets-1812 | [84](measure/pr-43.txt) |  |  |
| 44 | berezina-1812 | [67](measure/pr-44.txt) |  |  |
| 45 | kronstadt-1803 | [71](measure/pr-45.txt) |  |  |
| 46 | dostoevsky-1866 | [73](measure/pr-46.txt) |  |  |
| 47 | marx-london | [36](measure/pr-47.txt) |  |  |
| 48 | mendeleev-1869 | [43](measure/pr-48.txt) |  |  |
| 49 | yasnaya-polyana-1873 | [73](measure/pr-49.txt) |  |  |
| 50 | tauride-duma-1906 | [128](measure/pr-50.txt) | [121](measure/main-50.txt) | D-67 |
| 51 | nikolskoe-1885 | [93](measure/pr-51.txt) |  |  |
| 52 | nikolskoe-1885-01-11 | [87](measure/pr-52.txt) |  |  |
| 53 | khodynka-1896 | [60](measure/pr-53.txt) |  |  |
| 54 | mkht-1902 | [83](measure/pr-54.txt) |  |  |
| 55 | cherry-orchard-1904 | [86](measure/pr-55.txt) |  |  |
| 56 | bloody-sunday-1905 | [74](measure/pr-56.txt) |  |  |
| 57 | portsmouth-1905 | [75](measure/pr-57.txt) |  |  |
| 58 | winter-palace-1914 | [52](measure/pr-58.txt) |  |  |
| 59 | vyborg-bread-1917 | [70](measure/pr-59.txt) |  |  |
| 60 | tauride-february-1917 | [188](measure/pr-60.txt) | [189](measure/main-60.txt) | D-68 |
| 61 | zurich-1917 | [47](measure/pr-61.txt) |  |  |
| 62 | pskov-1917 | [67](measure/pr-62.txt) |  |  |
| 63 | sealed-train-1917 | [67](measure/pr-63.txt) |  |  |
| 64 | finland-station-1917 | [71](measure/pr-64.txt) |  |  |
| 65 | petrograd-1917 | [60](measure/pr-65.txt) |  |  |
| 66 | winter-palace-1917 | [68](measure/pr-66.txt) |  |  |
| 67 | constituent-1918 | [129](measure/pr-67.txt) | [129](measure/main-67.txt) | D-69 |
| 68 | brest-1918 | [72](measure/pr-68.txt) |  |  |
| 69 | ipatiev-1918 | [239](measure/pr-69.txt) | [239](measure/main-69.txt) | D-70 |
| 70 | prechistenka-1919 | [89](measure/pr-70.txt) |  |  |
| 71 | prechistenka-1919-06 | [95](measure/pr-71.txt) |  |  |
| 72 | sukharevka-1922 | [97](measure/pr-72.txt) |  |  |

В списке сценариев 69 позиций, включая повторные входы, всего 42 разные сцены 1:1. В частях 73–100 сценариев нет, проверяются вес, превью и первая страница.

[73](measure/pr-73.txt) · [74](measure/pr-74.txt) · [75](measure/pr-75.txt) · [76](measure/pr-76.txt) · [77](measure/pr-77.txt) · [78](measure/pr-78.txt) · [79](measure/pr-79.txt) · [80](measure/pr-80.txt) · [81](measure/pr-81.txt) · [82](measure/pr-82.txt) · [83](measure/pr-83.txt) · [84](measure/pr-84.txt) · [85](measure/pr-85.txt) · [86](measure/pr-86.txt) · [87](measure/pr-87.txt) · [88](measure/pr-88.txt) · [89](measure/pr-89.txt) · [90](measure/pr-90.txt) · [91](measure/pr-91.txt) · [92](measure/pr-92.txt) · [93](measure/pr-93.txt) · [94](measure/pr-94.txt) · [95](measure/pr-95.txt) · [96](measure/pr-96.txt) · [97](measure/pr-97.txt) · [98](measure/pr-98.txt) · [99](measure/pr-99.txt) · [100](measure/pr-100.txt)

### Первая Дума, 11/100

В исходном замере было 117 вызовов до слияния и 129 после. Снова открывал всю сцену с переходами и действиями, поочерёдно для двух сборок.

| Пара | Исходный main | №48 |
|---|---:|---:|
| 1 | [124](repeat1/main-11.txt) | [127](repeat1/pr-11.txt) |
| 2 | [127](repeat2/main-11.txt) | [123](repeat2/pr-11.txt) |
| 3 | [132](repeat3/main-11.txt) | [129](repeat3/pr-11.txt) |
| **Медиана** | **127** | **127** |

Превышение лимита сохраняется у обеих сборок. Рост на 12 вызовов из первого замера при повторе не подтвердился.

### Первая Дума, 50/100

Вторая позиция той же сцены в перечне measure дала 121 на исходной сборке и 128 на №48. Для проверки этой позиции выполнены ещё три пары по очереди на одном наборе ядер. Параллельно на компьютере шли другие части measure.

| Пара | Исходный main | №48 |
|---|---:|---:|
| 1 | [127](repeat1/main-50.txt) | [121](repeat1/pr-50.txt) |
| 2 | [128](repeat2/main-50.txt) | [124](repeat2/pr-50.txt) |
| 3 | [123](repeat3/main-50.txt) | [120](repeat3/pr-50.txt) |
| **Медиана** | **127** | **121** |

Во всех трёх повторах на №48 вызовов меньше, чем на исходной сборке. В обоих случаях лимит превышен. Задачи о прежних превышениях D-67, D-68, D-69, D-70 и G-6 оставлены открытыми. Пороги и порядок действий в сценах не менялись.
