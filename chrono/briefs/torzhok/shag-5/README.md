# Торжок. Руки, шеи и выезд

[Как ехал курьер и кто его сопровождал](doroga.md) · [журнал источников станции](../istochniki.md)

Остановка с известием о Бородине, люди, время, разговоры, действия рук, проезд верхом и последовательность шумов — реконструкция.

## Из чего слышен двор

Все исходные записи опубликованы на Freesound под [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Лицензию проверил на странице каждого звука. В таблице прямые ссылки на страницы авторов с описаниями. Использованы HQ MP3, с обрезкой, изменениями уровня, темпа, полосы частот и положения в стереополе. Современные записи передают фактуру. Стук об железо, современное перо, замок и посуда лишь приближают звук предметов 1812 года. Далёкий колокол принадлежит фонограмме с собакой. Местный звон по часу не установлен. Без музыки и озвучки ролей.

| В кадре | Запись | Автор |
|---|---|---|
| Копыта на земле | [173159 · Paso Fino Horse](https://freesound.org/people/AlecCorday/sounds/173159/) | AlecCorday |
| Глухой удар копыта | [479691 · R13-19-Muffled Hooves.wav](https://freesound.org/people/craigsmith/sounds/479691/) | craigsmith |
| Удила, пряжки, стремя | [481830 · R12-62-Bridle and Leather Foley.wav](https://freesound.org/people/craigsmith/sounds/481830/) | craigsmith |
| Фырканье на шагу | [538697 · horse snort.wav](https://freesound.org/people/bruno.auzet/sounds/538697/) | bruno.auzet |
| Близкое дыхание коня | [531429 · horse snort breathe eat recording](https://freesound.org/people/Garuda1982/sounds/531429/) | Garuda1982 |
| Натяжение ремней | [584396 · belt leather creaking](https://freesound.org/people/breadparticles/sounds/584396/) | breadparticles |
| Шапка и сукно | [334219 · Clothes Rustling 1](https://freesound.org/people/WasabiWielder/sounds/334219/) | WasabiWielder |
| Сапоги на полу и удары о доски | [142000 · Steps on a wooden floor](https://freesound.org/people/jop9798/sounds/142000/) | jop9798 |
| Шаги по грязи, земля под копытами | [548384 · Footsteps_Mountain_Boots_Mud_Mono.wav](https://freesound.org/people/Nox_Sound/sounds/548384/) | Nox_Sound |
| Далёкая собака и отдельный удар колокола | [634976 · AMB dogs barking, church bell, distant city traff](https://freesound.org/people/tferrino/sounds/634976/) | tferrino |
| Ветер и воздух за двором | [653946 · Quiet breeze with bird singing softly, insect noi](https://freesound.org/people/felix.blume/sounds/653946/) | felix.blume |
| Ставня | [444799 · Pivoting Shutters Opening and Closing .wav](https://freesound.org/people/ross_sinc/sounds/444799/) | ross_sinc |
| Петли ворот и дверь | [342873 · Wooden door 1, opening and closing with different](https://freesound.org/people/Pfannkuchn/sounds/342873/) | Pfannkuchn |
| Молоток | [254371 · By the blacksmith-001.wav](https://freesound.org/people/Emmaproductions/sounds/254371/) | Emmaproductions |
| Огонь в печи | [81801 · Silencyo_CC_Fire in Fireplace_Close Up_Reverberan](https://freesound.org/people/silencyo/sounds/81801/) | silencyo |
| Бумага, чернильница, щелчок щипцов | [518477 · fountain_pen_inkwell.aiff](https://freesound.org/people/aktivfilm/sounds/518477/) | aktivfilm |
| Скрип пера по бумаге | [397282 · Writing with Fountain Pen Nib](https://freesound.org/people/black_trillium/sounds/397282/) | black_trillium |
| Лист в книге | [119110 · Turning pages; one by one_1-2.aif](https://freesound.org/people/domrodrig/sounds/119110/) | domrodrig |
| Чай в чашку | [788672 · Pouring cup of tea](https://freesound.org/people/hbinnie11/sounds/788672/) | hbinnie11 |
| Посуда на столе | [391497 · Teacup on Saucer 170504_1507.wav](https://freesound.org/people/megashroom/sounds/391497/) | megashroom |

[Исходные файлы и контрольные суммы](zapisi.json) · [Все фрагменты и точки монтажа](montage.py) · [Сведение для записи](zvuk.py)

Для воспроизведения монтажа сохранить файлы preview как ID.mp3 и передать путь к каталогу скрипту montage.py. Полученный tract.mp3 используется в игре. В нём первые 96 секунд отведены пути, 12 секунд двору и 24 секунды комнате на остановках. Шорох шапки и ответное движение за столом запускаются выбором игрока. Для фильма zvuk.py из каталога chrono берёт тот же файл из src/field3d/torzhok и соединяет части по фактическим нажатиям. Прежняя дорожка шага 4 сохранена отдельно.
