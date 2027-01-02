"""Printable classroom set. Run node tools/istoria/materials.mjs DIR first.
Requires ReportLab, Pillow, pypdf and Noto fonts. Does not write to docs/.
"""
from pathlib import Path
import json
import sys
from xml.sax.saxutils import escape

from reportlab.lib.colors import HexColor as color
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph
from pypdf import PdfReader

home = Path(__file__).resolve().parents[2]
out = Path(sys.argv[1])
stories = json.loads((out / 'materials.json').read_text())['cases']
fonts = Path(sys.argv[2]) if len(sys.argv)>2 else Path('/usr/share/fonts/truetype/noto')
for name, font in [('text','NotoSans-Regular'),('bold','NotoSans-Bold'),('book','NotoSerif-Bold')]:
    pdfmetrics.registerFont(TTFont(name,str(fonts/(font+'.ttf'))))
W,H=A4
L,R=42,W-42
span=R-L
ink='#201D19'
dim='#554F46'
rule='#BBAC97'
accent='#804621'
abc='АБВ'
chapters={1:'Век перемен',16:'От фабрики до революции',26:'Мир за пределами Европы',
 35:'Рождение империи',57:'Дворцовые перевороты',63:'Власть и общество',84:'Наука и искусство',91:'От реформ до декабристов'}
skills={'sequence':'Восстанови порядок','match':'Найди пары','find':'Выбери свидетельства'}

def text(x,y,value,size=11,role='text',tone=ink,align='left'):
    pdf.setFont(role,size)
    pdf.setFillColor(color(tone))
    method={'left':pdf.drawString,'right':pdf.drawRightString,'center':pdf.drawCentredString}[align]
    method(x,y,value)

def line(x,y,x2,y2,tone=rule,thickness=.55):
    pdf.setStrokeColor(color(tone))
    pdf.setLineWidth(thickness)
    pdf.line(x,y,x2,y2)

def para(value,y,x=L,w=span,size=11.3,role='text',tone=ink,gap=1.39):
    style=ParagraphStyle('p',fontName=role,textColor=color(tone),fontSize=size,leading=size*gap,
      splitLongWords=True,allowWidows=0,allowOrphans=0)
    p=Paragraph(escape(value),style)
    _,h=p.wrap(w,H)
    if drawing:
        p.drawOn(pdf,x,y-h)
    return y-h

def roundel(x,y,txt):
    pdf.setStrokeColor(color(accent))
    pdf.setLineWidth(.8)
    pdf.circle(x,y,10,stroke=1,fill=0)
    text(x,y-3.5,txt,10,'bold',accent,'center')

def title(s,ans):
    n=s['n']
    label='Поурочный ключ' if ans else 'Рабочий лист'
    topic='Всеобщая история' if n<=34 else 'История России'
    page='p'+str(n)
    pdf.bookmarkPage(page)
    if n in chapters:
        pdf.addOutlineEntry(chapters[n],page,level=0)
    pdf.addOutlineEntry(str(n)+'   '+s['title'],page,level=1)
    text(L,H-43,'ИСТОРИЯ    /    8 КЛАСС',9,'bold',accent)
    text(L+160,H-43,topic,9,'text',dim)
    text(R,H-43,label+'    /    '+str(n).zfill(2),10,'bold',ink,'right')
    line(L,H-54,R,H-54,ink,.9)
    # The illustration is the original transparent poster from the interactive collection.
    pdf.drawImage(str(home/'src/istoria/img'/(s['exhibit']+'.webp')),R-91,H-136,width=92,height=70,
                  preserveAspectRatio=True,mask='auto')
    y=para(s['title'],H-68,w=span-97,size=22,role='book',gap=1.2)
    y=para(s['at'],y-5,w=span-100,size=10.1,role='bold',tone=accent)
    y=para(s['plan']['title'],y-6,w=span-100,size=9.8,tone=dim)
    return min(y-15,H-152)

def answer(s,top,z):
    order=s['order']
    y=para(s['task'],top,size=z+1.4,role='book')-9
    for i,(cue,a,why) in enumerate(s['moves']):
        if drawing:
            roundel(L+12,y-11,str(i+1)+abc[order.index(i)])
        y=para(a,y,L+34,span-34,size=z,role='bold')-3
        y=para(why,y,L+34,span-34,size=z)-11
    def section(y,title,body):
        if drawing:
            line(L,y,R,y)
            text(L,y-18,title,9.5,'bold',accent)
        return para(body,y-6,L+112,span-112,z)-12
    y=section(y,'Вывод',s['end'])
    y=section(y,'Подсказка',s['hint'])
    y=section(y,'Обсуждение',s['discuss'])
    if s.get('link'):
        target=s['link']
        if drawing:
            pdf.linkRect('', 'p'+str(target),(L,y-25,R,y),relative=0,thickness=0)
        y=section(y,'К уроку '+str(target),s['bridge'])
    y=section(y,'Как проверить','Отметьте отдельно верные связи, две детали в обосновании и указание на границы вывода. Обсудите, чем проверить спорный тезис.')
    if drawing:
        text(L,y-10,'Основания и справки',9.2,'bold',accent)
    return para(s['ref'],y-16,size=9.1,tone=dim,gap=1.33)

def exercise(s,top,z):
    y=para(s['intro'],top,size=z+.2)-13
    y=para('1.   '+s['task'],y,size=z+1.25,role='book')-12
    w=(span-26)/2
    x=L+w+26
    for i,j in enumerate(s['order']):
        if drawing:
            line(L,y,R,y)
            text(L,y-z-5,str(i+1),z,'bold',accent)
            text(x,y-z-5,abc[i],z,'bold',accent)
        low=para(s['moves'][i][0],y-4,L+18,w-18,z)
        low2=para(s['moves'][j][1],y-4,x+18,w-18,z)
        y=min(low,low2)-9
    if drawing:
        line(L,y,R,y)
        text(L,y-24,'Впиши буквы',10,'bold',accent)
        for i in range(3):
            x=L+110+i*75
            text(x,y-24,str(i+1),10,'bold')
            line(x+14,y-26,x+57,y-26,dim)
    y=para('2.   Защити свою версию',y-44,size=z+1.25,role='book')-5
    y=para(s['discuss']+' Используй две детали.',y,size=z)-4
    for _ in range(4):
        y-=22
        if drawing:
            line(L,y,R,y)
    y=para('3.   Проверь границы вывода',y-15,size=z+1.25,role='book')-5
    y=para('Чего нельзя установить по этой реконструкции? Какой источник поможет проверить твою версию?',y,size=z)-4
    for _ in range(3):
        y-=22
        if drawing:
            line(L,y,R,y)
    if s.get('link') and y>149:
        target=s['link']
        if drawing:
            pdf.linkRect('', 'p'+str(target),(L,y-60,R,y),relative=0,thickness=0)
            text(L,y-25,'Продолжение    /    Урок '+str(target),10,'bold',accent)
        y=para(s['bridge'],y-33,size=10.8)
    return y

def make(ans):
    global pdf,drawing
    dest=out/('teacher.pdf' if ans else 'student.pdf')
    pdf=canvas.Canvas(str(dest),pagesize=A4,pageCompression=1,lang='ru-RU')
    pdf.setTitle('История, 8 класс · '+('Ключи и обсуждение' if ans else '102 рабочих листа'))
    pdf.setAuthor('ChronoGlobe')
    pdf.showOutline()
    scales=[]
    for s in stories:
        drawing=True
        top=title(s,ans)
        page=answer if ans else exercise
        sz=11 if ans else 11.35
        drawing=False
        while page(s,top,sz)<68 and sz>9.8:
            sz=round(sz-.15,2)
        drawing=True
        y=page(s,top,sz)
        assert y>=60 and sz>=9.6,(s['n'],y,sz)
        scales.append(sz)
        line(L,49,R,49,dim,.7)
        text(L,33,'ФРП «История. 5–9 классы», 2025, с. '+str(s['plan']['page'])+'    /    Учебная реконструкция',8.5,'text',dim)
        text(R,33,'ChronoGlobe    /    '+str(s['n']),8.5,'bold',accent,'right')
        pdf.showPage()
    pdf.save()
    print(dest, 'minimum size', min(scales))
    doc=PdfReader(dest)
    assert len(doc.pages)==102
    for i,p in enumerate(doc.pages):
        flat=lambda s:''.join(s.split())
        body=flat(p.extract_text())
        assert flat(stories[i]['title']) in body,(i+1,'title')
        if ans:
            for k in range(3):
                assert str(k+1)+abc[stories[i]['order'].index(k)] in body,(i+1,k)
        else:
            assert 'Впишибуквы' in body and 'Поурочныйключ' not in body
make(False)
make(True)

def guide():
    global pdf,drawing
    drawing=True
    dest=out/'seminars.pdf'
    extra=json.loads((out/'materials.json').read_text())['seminar']
    pdf=canvas.Canvas(str(dest),pagesize=A4,pageCompression=1,lang='ru-RU')
    pdf.setTitle('История, 8 класс · Руководство и 32 темы обсуждения')
    pdf.setAuthor('ChronoGlobe')
    def begin(number,name):
        page='guide'+str(number)
        pdf.bookmarkPage(page)
        pdf.addOutlineEntry(name,page,level=0)
        text(L,H-43,'ИСТОРИЯ    /    8 КЛАСС',9,'bold',accent)
        text(R,H-43,'Учителю    /    '+str(number).zfill(2),10,'bold',ink,'right')
        line(L,H-54,R,H-54,ink)
        line(L,49,R,49,dim)
        text(L,33,'ФРП «История. 5–9 классы», Минпросвещения России, 2025, с. 49–50, 163–166',8.4,'text',dim)
        text(R,33,'ChronoGlobe',8.5,'bold',accent,'right')
    def panel(at,caption,body):
        at=para(caption,at,size=13.8,role='book',tone=accent)
        return para(body,at-5,size=11.2)-16
    begin(1,'Первый урок')
    pdf.drawImage(str(home/'src/istoria/img/press.webp'),R-106,H-155,width=105,height=88,preserveAspectRatio=True,mask='auto')
    y=para('Из штаба в типографию',H-74,w=span-97,size=22,role='book',gap=1.2)
    y=para('Первый урок за 40 минут   /   1812 год',y-9,w=span-112,size=11.4,role='bold',tone=accent)-41
    y=panel(y,'До урока','Откройте istoria-8.html в браузере. В разделе «Уроки» введите 94, затем перейдите в «Учителю». Для класса распечатайте страницы 94 и 95 из student.pdf. В teacher.pdf номера страниц совпадают. Ученикам не нужен аккаунт.')
    y=panel(y,'0–5 минут   /   Версия','Покажите карту похода. Найдите Бородино, Можайск и Москву. Спросите, почему гонец с донесением после боя мог двигаться в ту же сторону, что и войска. Запишите две версии.')
    y=panel(y,'5–15 минут   /   Дорога','В мастерской выберите «Доставить донесение». Поручите одной группе следить за дорогой, другой — за людьми. Остановитесь у свидетеля. После передачи пакета обсудите, что в сцене условно. Если поездка недоступна, используйте карту и лист 94.')
    y=panel(y,'15–26 минут   /   Два текста','В типографии проверьте судьбу строки об отходе. Попросите отличить текст донесения от сведений о публикации. Пропуск в газете известен по сообщению Богдановича. Сверку с самим выпуском оставьте как исследовательскую задачу.')
    y=panel(y,'26–36 минут   /   Спор','Задайте вопрос из темы 95 на следующих страницах. Обменяйте доводы групп. На доске откройте по одному ответу. Уточните, что шесть и десять вёрст относятся к плану отхода войск. Обе цифры не измеряют путь всадника.')
    y=panel(y,'36–40 минут   /   Выходной билет','Каждый записывает один факт, одно допущение реконструкции и название источника, которым проверил бы свой вывод. Оценивайте обоснование отдельно от результата игры.')
    assert y>48,y
    pdf.showPage()
    begin(2,'Как устроен комплект')
    y=para('Выберите формат работы',H-76,size=22,role='book')-20
    for title_,body in [
      ('Каждому по листу','На страницах 1–34 — всеобщая история, 35–102 — история России. Номер урока совпадает с номером страницы обоих сборников. Ключи относятся к порядку вариантов в печати. В игре буквы меняются. Подготовьте учебник и атлас для поиска дополнительных сведений.'),
      ('Один экран на всех','В плане урока выберите «На доску». Стрелки влево и вправо переключают слайды. Первый ответ открывается после задания. В «Двух командах» ученики одновременно показывают буквы А, Б или В. Дайте дополнительное очко за убедительный довод или разбор ошибки.'),
      ('Пары у компьютера','Один ученик управляет моделью, второй ищет в объяснении, что можно подтвердить документом. Поменяйте роли. Обсудите разницу между учебной моделью и подлинным предметом. В архиве можно сравнить перевод и оригинал.'),
      ('Практика и повторение','Мастерская объединяет опыты, карту, архив, «Неверную этикетку» и «В одно время». В тетради можно провести короткое повторение с учётом затруднений или оформить краеведческий проект и исторический портрет. Свободные ответы обсуждайте с классом.'),
      ('Общее устройство','Сведения остаются в браузере, если он разрешает хранение. На общем компьютере тетрадь тоже общая. Не записывайте имена и личные данные. Скопируйте нужные черновики до очистки тетради. В режиме «Две команды» счёт исчезает при выходе.'),
      ('Технические условия','Извлеките файлы из архива. Откройте HTML в современном браузере с JavaScript. Для плавной поездки требуется WebGL 2. Если графическое ускорение недоступно, используйте иллюстрации, карту и печатные задания. Ссылки на внешние публикации требуют интернета.'),
    ]:
        y=panel(y,title_,body)
    assert y>48,y
    pdf.showPage()
    entries=list(extra.items())
    for j in range(0,len(entries),2):
        twin=entries[j:j+2]
        begin(3+j//2,'Обсуждение · уроки '+' и '.join(k for k,v in twin))
        for slot,(k,v) in enumerate(twin):
            top=H-78-slot*362
            text(L,top,'УРОК '+k+'    /    '+stories[int(k)-1]['title'],10,'bold',accent)
            y=para(v['title'],top-9,size=17,role='book',gap=1.27)-8
            y=para(v['ask'],y,size=11.3)-13
            text(L,y-10,'Ориентир для учителя',9.6,'bold',accent)
            y=para(v['guide'],y-16,size=10.7)-12
            y=para(v['ref'],y,size=9,tone=dim,gap=1.3)
            assert y>top-331,(k,y,top)
            if not slot:
                line(L,top-335,R,top-335)
        pdf.showPage()
    begin(19,'Предметные результаты')
    y=para('Как проверить результат',H-75,size=21,role='book')-9
    y=para('Ученик должен объяснить решение без подсветки верного ответа. Ниже даны примеры устной проверки и задания для пары. Они опираются на результаты ФРП, с. 49–50.',y,size=10.7)-14
    for skill,room,evidence in [
      ('Хронология','«В одно время» и уроки 16, 94','Попросите назвать два события 1812 года в разных странах. Уточните, что случилось раньше. Совпадение года ещё не устанавливает причинную связь.'),
      ('Работа с фактами','Уроки 17, 18 и 21','Предложите на бумаге таблицу с четырьмя колонками. Для двух событий укажите место, дату, участников и итог. Защитите один выбранный признак группировки.'),
      ('Карта','Уроки 44, 73, 77, 94 и школьный атлас','На картах разных лет покажите, как менялись границы и выходы к морю. На схеме кампании выделите маршрут армии. Объясните, почему по нему нельзя провести границу.'),
      ('Источники','Уроки 5, 13, 26, 32 и 95','Сравните закон, дневниковую запись и литературную сатиру. Укажите автора или орган власти, адресата, цель и ограничение каждого текста. Проверьте один вывод по подлинному изображению или музейному предмету.'),
      ('Описание эпохи','Уроки 11, 48, 67, 88 и 100','Воссоздайте рабочий день представителей двух сословий. Отдельно подготовьте портрет исторического деятеля. Обоснуйте поступок и отделите известное от реконструкции.'),
      ('Причины и следствия','Уроки 8 и 48','Сравните два способа пополнения казны. Объясните, кто платит и кто принимает решение. Почему одинаковая потребность государства могла иметь разные политические последствия?'),
      ('Спор историков','Уроки 95 и 102','Сопоставьте версии. Выделите общий факт, спорное утверждение и доказательство. Назовите находку, которая заставила бы вас пересмотреть вывод.'),
      ('Культура и край','Уроки 88–90','Выберите местное здание или предмет. По каталогу и ещё одному источнику проверьте датировку. Покажите, какие черты связаны с местной традицией и какие можно сопоставить с европейскими образцами.'),
    ]:
        line(L,y,R,y)
        left=para(skill,y-7,L,142,10.8,'bold',accent)
        left=para(room,left-3,L,142,9.3,'text',dim)
        right=para(evidence,y-7,L+156,span-156,10.4)
        y=min(left,right)-9
    assert y>55,y
    pdf.showPage()
    begin(20,'Наблюдение за работой класса')
    y=para('Лист наблюдения',H-75,size=21,role='book')-15
    text(L,y-8,'Урок',10,'bold',accent)
    line(L+36,y-11,L+90,y-11)
    text(L+110,y-8,'Тема',10,'bold',accent)
    line(L+150,y-11,R,y-11)
    y=para('Можно вести на бумаге по парам или небольшим группам. Вписывайте условное обозначение команды. Выберите для урока два или три наблюдаемых умения.',y-24,size=10.9)-12
    for v in [
      'Факт. Правильно названы участники, время и место.',
      'Связь. Объяснено, как одно событие повлияло на другое.',
      'Источник. Ученик указал, на какое свидетельство опирается.',
      'Предел. Отмечено, какой вывод потребует дополнительной проверки.',
      'Пересмотр. Ответ уточнён после возражения или новой находки.',
    ]:
        y=para(v,y,size=10.7)-4
    y=para('Используйте буквы. С — самостоятельно, П — после подсказки, В — стоит вернуться. Оставьте ячейку пустой, если умение сегодня не проверялось.',y-4,size=10.5,tone=dim)-14
    col=span/6
    for i,key in enumerate(['Команда','Факт','Связь','Источник','Предел','Пересмотр']):
        text(L+(i+.5)*col,y-13,key,9.3,'bold',ink,'center')
    y-=23
    for j in range(7):
        line(L+j*col,y,L+j*col,y-8*27)
    for j in range(9):
        line(L,y-j*27,R,y-j*27)
    y-=8*27+15
    for prompt in ['Какой довод класса стоит сохранить?', 'Что проверить на следующей встрече?']:
        y=para(prompt,y,size=11,role='bold',tone=accent)
        for _ in range(2):
            y-=21
            line(L,y,R,y)
        y-=12
    assert y>52,y
    pdf.showPage()
    pdf.save()
    doc=PdfReader(dest)
    assert len(doc.pages)==20
    body=''.join(p.extract_text() for p in doc.pages)
    for v in extra.values():
        assert ''.join(v['title'].split()) in ''.join(body.split())
    print(dest,len(doc.pages))
guide()
