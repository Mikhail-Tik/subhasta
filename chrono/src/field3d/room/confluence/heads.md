# Головы и кожа

Источник — `chrono/src/field3d/courier/camp.glb` из `codex/astra-g1`, ревизия `f08206570b626dc997a4d8450f89a8ddb0ea0e59`, объект Git `2e26adc84d5b578dd08188addc3e010ea7b60ff7`.
Эти строки из `chrono/LICENSES.md` той ревизии относятся к сохранённым здесь копиям.

| Материал | Автор и источник | Лицензия |
|---|---|---|
| `courier/camp.glb` и `courier/march.glb`, человек | [MakeHuman, HM08](https://github.com/makehumancommunity/makehuman/tree/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data), `3dobjs/base.obj`, `targets/macrodetails/caucasian-male-{young,old}`, `universal-male-young-maxmuscle-averageweight`, `rigs/default.mhskel`, `default_weights.mhw`. Manuel Bastioni, Data Collection AB, Joel Palmius, Jonas Hauquier. Переработаны голова, шея и кисти, веса век и пальцев. Собственная одежда и скелет в Blender | [CC0 1.0](https://github.com/makehumancommunity/makehuman/blob/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/LICENSE.md), графические данные, код MakeHuman не включён. |
| Карты внутри `courier/camp.glb`, лица и кисти | [MakeHuman Skins 02](https://static.makehumancommunity.org/assets/assetpacks/skins02.html), Mindfront (Aksel, цвет, нормали и обратная карта блеска), jartur69 (Middleage Slavic Male, цвет), MargaretToigo (Light Skin Male Freckles, цвет). WebP. Происхождение от сканирования лиц не установлено | CC0 1.0, указана у каждой позиции пакета. |

Из каталога chrono командой `node tools/kyiv-988-heads.mjs` можно повторить выборку с помощью meshoptimizer, Git и ImageMagick.
В faces.generated.ts сохранена сетка Face двух уровней с оригинальными нормалями и UV. В skin.webp находятся участки карт aksel, light, beard и skinN. Сцена меняет пропорции, возраст, взгляд, волосы и головные уборы отдельно для каждого человека. Это художественная реконструкция, портретных свидетельств нет.
