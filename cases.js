/* Teacher cases (PSY 344.02): only the cases that have a student presentation — 2, 5, 6.
   Case conditions come from the course file of 12 cases; solutions come from the presentations.
   Every text is [kk, ru, en]. */
(function(){
'use strict';
var QB=window.QB;

Object.assign(QB.S,{
cs_eb:["PSY 344.02 · Оқыту әдістемесі","PSY 344.02 · Методика преподавания","PSY 344.02 · Teaching methodology"],
cs_h:["Педагогтарға арналған кейстер","Кейсы для педагогов","Case studies for teachers"],
cs_intro:["Курстағы 12 оқу кейсінің ішінен студенттер презентация дайындаған үш кейс. Әрқайсысында бастапқы жағдай, әдістемелік мәселелер, жетілдірілген сабақ фрагменті, авторлық тапсырма, рубрика және презентацияның өзі бар.","Из 12 учебных кейсов курса — три, по которым студенты подготовили презентации. В каждом: исходная ситуация, методические проблемы, улучшенный фрагмент урока, авторское задание, рубрика и сама презентация.","Three of the course's 12 teaching cases, the ones students made presentations for. Each has the starting situation, the methodological problems, an improved lesson fragment, an original task, a rubric and the presentation itself."],
cs_variant:["нұсқа","вариант","case"],
cs_by:["Орындағандар","Выполнили","Prepared by"],
cs_sit:["Жағдай","Ситуация","Situation"],
cs_task:["Нақты міндет","Конкретная задача","Task"],
cs_prod:["Дайындайтын өнім","Что подготовить","Product"],
cs_slides:["Презентация","Презентация","Presentation"],
cs_pdf:["PDF ашу","Открыть PDF","Open PDF"],
cs_video:["Кейс бойынша видео","Видео по кейсу","Video for this case"],
cs_video_p:["Видео 6-кейс бойынша жасалған: нұсқаулықты қолжетімді етудің қадамдары қысқаша көрсетілген.","Видео сделано по 6-му кейсу: коротко показаны шаги, как сделать инструкцию доступной.","This video was made for case 6 and briefly shows how to make the instructions accessible."],
cs_solution:["Шешім","Решение","Solution"],
cs_prev:["Алдыңғы","Назад","Previous"],
cs_next:["Келесі","Далее","Next"],
cs_slide:["Слайд","Слайд","Slide"],
cs_ask:["🤖 Осы кейс бойынша ЖИ-ден сұрау","🤖 Спросить ИИ об этом кейсе","🤖 Ask the AI about this case"],
cs_crit_h:["Барлық кейске ортақ бағалау критерийлері (40 балл)","Общие критерии оценки для всех кейсов (40 баллов)","Shared assessment criteria for all cases (40 points)"],
cs_crit_note:["Әр 2 балдық тармақша: 2 — толық, дұрыс, нақты кейске сай және негізделген; 1 — ішінара дұрыс немесе нақтылауды қажет етеді; 0 — жоқ, қате не жағдайға сәйкес емес. Мәтін көлемі мен безендіру емес, әдістемелік шешім бағаланады.","Каждый пункт по 2 балла: 2 — полно, верно, соответствует кейсу и обосновано; 1 — частично верно или требует уточнения; 0 — нет, ошибочно или не соответствует ситуации. Оценивается методическое решение, а не объём текста и оформление.","Each 2-point item: 2 — complete, correct, fits the case and is justified; 1 — partly correct or needs clarification; 0 — missing, wrong or does not fit. The methodological decision is assessed, not the length or design."],
cs_crit_cols:[["Критерий","Балл","Балл қою негізі"],["Критерий","Балл","Основание"],["Criterion","Points","What earns the points"]],
cs_self_h:["Өзіндік тексеру","Самопроверка","Self-check"],
cs_vchip:["Видео бар","Есть видео","Includes video"],
cs_rh_cta:["Кейстер","Кейсы","Cases"]
});

function T(kk,ru,en){return [kk,ru,en];}

QB.CRITERIA=[
 [T("Мақсат және оқу нәтижелері","Цель и результаты обучения","Aim and learning outcomes"),6,T("Нақты мақсат — 2; кемінде 2 өлшенетін нәтиже — 2; топ, мақсат және нәтиже сәйкестігі — 2.","Конкретная цель — 2; не менее 2 измеримых результатов — 2; соответствие группы, цели и результата — 2.","A specific aim — 2; at least 2 measurable outcomes — 2; group, aim and outcome fit together — 2.")],
 [T("Мазмұн және құрылым","Содержание и структура","Content and structure"),6,T("Мәселелерді анықтау және мазмұн дұрыстығы — 2; кезеңдердің логикасы — 2; уақыт пен екі тараптың әрекеті — 2.","Выявление проблем и верность содержания — 2; логика этапов — 2; время и действия обеих сторон — 2.","Problems identified and content correct — 2; logical stages — 2; timing and actions of both sides — 2.")],
 [T("Әдістер және қатыстыру","Методы и вовлечение","Methods and participation"),8,T("Әдістің нәтижеге сәйкестігі — 2; авторлық тапсырма сапасы — 2; түсінікті нұсқаулық — 2; белсенді және қолжетімді қатысу — 2.","Соответствие метода результату — 2; качество авторского задания — 2; понятная инструкция — 2; активное и доступное участие — 2.","Method fits the outcome — 2; quality of the original task — 2; clear instructions — 2; active, accessible participation — 2.")],
 [T("Бағалау және кері байланыс","Оценивание и обратная связь","Assessment and feedback"),8,T("Тексеру құралының сәйкестігі — 2; критерийлер — 2; бақыланатын дескрипторлар — 2; әрекетке бағытталған кері байланыс — 2.","Соответствие инструмента проверки — 2; критерии — 2; наблюдаемые дескрипторы — 2; обратная связь, ведущая к действию — 2.","A fitting assessment tool — 2; criteria — 2; observable descriptors — 2; action-oriented feedback — 2.")],
 [T("Бейімдеу және қауіпсіздік","Адаптация и безопасность","Adaptation and safety"),6,T("Жас ерекшелігі — 2; мақсатты сақтайтын нақты бейімдеу — 2; этика және психологиялық/цифрлық қауіпсіздік — 2.","Возрастные особенности — 2; конкретная адаптация с сохранением цели — 2; этика и психологическая/цифровая безопасность — 2.","Age fit — 2; a concrete adaptation that keeps the aim — 2; ethics and psychological/digital safety — 2.")],
 [T("Негіздеу және жетілдіру","Обоснование и улучшение","Justification and improvement"),6,T("Ғылыми-әдістемелік дәлел — 2; нәтиже дәлелін талдау не жинау жоспары — 2; соған сай нақты жетілдіру — 2.","Научно-методическое обоснование — 2; анализ или план сбора доказательств результата — 2; конкретное улучшение на этой основе — 2.","Research-based justification — 2; a plan to analyse or collect evidence of the outcome — 2; a concrete improvement based on it — 2.")]
];
QB.SELFCHECK=[
 T("Оқу нәтижесін бақылауға және тексеруге болады.","Результат обучения можно наблюдать и проверить.","The learning outcome can be observed and checked."),
 T("Әдіс осы нәтижеге жеткізеді.","Метод ведёт к этому результату.","The method leads to that outcome."),
 T("Тапсырма нұсқаулығы түсінікті.","Инструкция к заданию понятна.","The task instructions are clear."),
 T("Уақыттар қосындысы жоспарға сәйкес.","Сумма времени соответствует плану.","The timings add up to the plan."),
 T("Бағалау нақты дағдыны тексереді.","Оценивание проверяет конкретный навык.","The assessment checks a specific skill."),
 T("Бейімдеу оқу мақсатын сақтайды.","Адаптация сохраняет цель обучения.","The adaptation keeps the learning aim."),
 T("Қатысу қауіпсіз.","Участие безопасно.","Participation is safe."),
 T("Жетілдіру ұсынысы нақты дерекке сүйенеді.","Предложение по улучшению опирается на данные.","The improvement is based on actual evidence.")
];

/* block kinds: p (text), list, pairs (problem → solution), table, quote */
QB.CASES=[
{
 id:'c2',n:2,slides:17,pdf:'media/case2.pdf',emo:'🎧',
 title:T("Мини дәрісті қолдануға бағыттау","Направить мини-лекцию на применение","Turning a mini-lecture into application"),
 meta:T("1-курс студенттері · «Зейін және оқу» · 12 минут","Студенты 1 курса · «Внимание и учёба» · 12 минут","1st-year students · \"Attention and learning\" · 12 minutes"),
 authors:"Азаматқызы Амина, Қапан Аяла",
 sit:T("1-курс студенттеріне «Зейін және оқу» тақырыбында 20 минуттық мини-дәріс ұсынылған. Жүргізуші 18 минут термин оқып, соңында «зейін маңызды ма?» деп сұрайды. Нәтиже «оқу ортасындағы зейінді бөлетін факторларды анықтап, өзгеріс ұсынады» деп белгіленген. Кейбір студентке мәтіндік тірек қажет.",
  "Студентам 1 курса предложена 20-минутная мини-лекция «Внимание и учёба». Ведущий 18 минут зачитывает термины, а в конце спрашивает: «Важно ли внимание?». Результат сформулирован так: «определяет факторы, отвлекающие внимание в учебной среде, и предлагает изменения». Некоторым студентам нужна текстовая опора.",
  "First-year students get a 20-minute mini-lecture on \"Attention and learning\". The presenter reads out terms for 18 minutes and ends by asking \"Is attention important?\". The stated outcome is \"identifies factors that distract attention in the learning environment and proposes a change\". Some students need a written support."),
 task:T("12 минуттық белсенді мини-дәріс құрып, түсіндіруді нақты оқу жағдайымен байланыстырыңыз.","Постройте 12-минутную активную мини-лекцию и свяжите объяснение с реальной учебной ситуацией.","Build a 12-minute active mini-lecture and tie the explanation to a real learning situation."),
 prod:T("Бір қысқа проблемалық жағдаят, аудиторияға сұрақ және қолдану тапсырмасы.","Короткая проблемная ситуация, вопрос аудитории и задание на применение.","One short problem situation, a question for the audience and an application task."),
 blocks:[
  {k:'pairs',h:T("6 мәселе және шешім","6 проблем и решение","6 problems and the fix"),items:[
   [T("Мақсат пен өлшенетін нәтиже жоқ","Нет цели и измеримого результата","No aim or measurable outcome"),T("3 өлшенетін оқу нәтижесі (ОН1–ОН3)","3 измеримых результата обучения (РО1–РО3)","3 measurable learning outcomes (LO1–LO3)")],
   [T("18 минуттық пассивті монолог (Freeman т.б., 2014)","18 минут пассивного монолога (Freeman и др., 2014)","An 18-minute passive monologue (Freeman et al., 2014)"),T("5 белсенді кезең, әр 2–3 минут сайын әрекет","5 активных этапов, действие каждые 2–3 минуты","5 active stages, an activity every 2–3 minutes")],
   [T("Терминдер көп, жұмыс жады шектеулі (Sweller)","Много терминов, рабочая память ограничена (Sweller)","Too many terms for limited working memory (Sweller)"),T("3 түр + 2 модель, сызбамен бөліп беру","3 вида + 2 модели, по частям и со схемой","3 types + 2 models, in chunks with a diagram")],
   [T("Қорытынды сұрақ жабық","Итоговый вопрос закрытый","The final question is closed"),T("Ашық сұрақ: талдау + шешім","Открытый вопрос: анализ + решение","An open question: analysis + solution")],
   [T("Нәтиже мен әрекет сәйкес емес","Результат и действия не совпадают","Outcome and activity do not match"),T("«Зейін аудиті» қолдану тапсырмасы","Задание на применение «Аудит внимания»","The \"Attention audit\" application task")],
   [T("Бейімдеу мен кері байланыс жоқ","Нет адаптации и обратной связи","No adaptation or feedback"),T("Мәтіндік тірек, рубрика, шығу билеті","Текстовая опора, рубрика, билет на выход","Written support, rubric, exit ticket")]
  ]},
  {k:'p',h:T("Мақсат және оқу нәтижелері","Цель и результаты обучения","Aim and learning outcomes"),
   t:T("Мақсат: мини-дәрістің соңында студент оқу ортасындағы жағдайда зейінді бөлетін факторларды анықтап, теориямен дәлелденген бір өзгеріс ұсына алады.","Цель: к концу мини-лекции студент определяет факторы, отвлекающие внимание в учебной ситуации, и предлагает одно изменение, обоснованное теорией.","Aim: by the end of the mini-lecture the student can identify what distracts attention in a learning situation and propose one change backed by theory."),
   items:[T("ОН1 — зейіннің 3 түрін (таңдамалы, бөлінген, тұрақты) өз сөзімен анықтап, әрқайсысына мысал келтіреді. Тексеру: 3 ұяшық.","РО1 — своими словами определяет 3 вида внимания (избирательное, распределённое, устойчивое) и приводит пример каждого. Проверка: 3 ячейки.","LO1 — defines the 3 types of attention (selective, divided, sustained) in their own words with an example of each. Check: 3 boxes."),
    T("ОН2 — жағдаяттан кемінде 3 фактор тауып, сыртқы/ішкі деп жіктейді. Тексеру: «Зейін аудиті», А бөлімі.","РО2 — находит в ситуации не менее 3 факторов и классифицирует их как внешние/внутренние. Проверка: «Аудит внимания», часть А.","LO2 — finds at least 3 factors in the situation and sorts them as external/internal. Check: \"Attention audit\", part A."),
    T("ОН3 — бір фактор үшін өзгеріс ұсынып, 2–3 сөйлеммен теориямен түсіндіреді. Тексеру: Ә және Б бөлімдері.","РО3 — предлагает изменение для одного фактора и объясняет его теорией в 2–3 предложениях. Проверка: части Б и В.","LO3 — proposes a change for one factor and explains it with theory in 2–3 sentences. Check: parts B and C.")]},
  {k:'table',h:T("Кезеңдік жоспар (12 мин)","Поэтапный план (12 мин)","Stage plan (12 min)"),
   head:T(["Кезең","Уақыт","Оқытушы","Студент","Дәлел"],["Этап","Время","Преподаватель","Студент","Доказательство"],["Stage","Time","Teacher","Student","Evidence"]),
   rows:[
    [T("1. Проблема","1. Проблема","1. Problem"),"0:00–1:30",T("Жағдаятты оқиды, мақсат пен критерийді айтады","Читает ситуацию, называет цель и критерии","Reads the situation, states the aim and criteria"),T("Болжамын 1 сөйлеммен жазады","Записывает предположение одним предложением","Writes a one-sentence prediction"),T("«Менің болжамым»","«Моё предположение»","\"My prediction\"")],
    [T("2. Дәріс-блок","2. Блок лекции","2. Lecture block"),"1:30–5:00",T("Зейіннің 3 түрін, Бродбент сүзгісі мен Канеман моделін сызбамен түсіндіреді","Объясняет со схемой 3 вида внимания, фильтр Бродбента и модель Канемана","Explains the 3 types, Broadbent's filter and Kahneman's model with a diagram"),T("Сызба ұяшықтарын толтырады","Заполняет ячейки схемы","Fills in the diagram boxes"),T("3 ұяшық (ОН1)","3 ячейки (РО1)","3 boxes (LO1)")],
    [T("3. Жұпта талқылау","3. Обсуждение в парах","3. Pair discussion"),"5:00–6:30",T("Сұрақ қояды, бақылайды","Задаёт вопрос, наблюдает","Asks the question, observes"),T("Зейіннің қай түрі бұзылғанын талқылайды","Обсуждают, какой вид внимания нарушен","Discuss which type of attention broke down"),T("Жұптың жауабы","Ответ пары","The pair's answer")],
    [T("4. Қолдану тапсырмасы","4. Задание на применение","4. Application task"),"6:30–9:00",T("Нұсқаулық көрсетеді, 1–2 студентке көмектеседі","Показывает инструкцию, помогает 1–2 студентам","Shows the instructions, helps 1–2 students"),T("«Зейін аудиті» кестесін жеке орындайды","Индивидуально заполняет таблицу «Аудит внимания»","Completes the \"Attention audit\" table alone"),T("Кесте (ОН2, ОН3)","Таблица (РО2, РО3)","Table (LO2, LO3)")],
    [T("5. Жұптық тексеру","5. Взаимопроверка","5. Peer check"),"9:00–10:30",T("Тексеру парағын таратады, 2 жұпты тыңдайды","Раздаёт лист проверки, слушает 2 пары","Hands out the check sheet, listens to 2 pairs"),T("Жұбын 3 критерий бойынша тексереді","Проверяет партнёра по 3 критериям","Checks the partner against 3 criteria"),T("Тексеру парағы","Лист проверки","Check sheet")],
    [T("6. Қорытынды","6. Итог","6. Wrap-up"),"10:30–12:00",T("Идеяны қорытындылайды, шығу билетін таратады","Подводит итог, раздаёт билет на выход","Sums up, hands out the exit ticket"),T("«Қандай өзгерісті енгіземін және неге?» деп жазады","Пишет: «Какое изменение я внесу и почему?»","Writes \"What change will I make and why?\""),T("Шығу билеті","Билет на выход","Exit ticket")]
   ],
   note:T("Уақыт қоры 8 мин: сұрақтар 3 · ауысу 2 · кенжелеген студенттер 3.","Резерв времени 8 мин: вопросы 3 · переходы 2 · отстающие студенты 3.","8 minutes in reserve: questions 3 · transitions 2 · students who fall behind 3.")},
  {k:'quote',h:T("Авторлық проблемалық жағдаят","Авторская проблемная ситуация","Original problem situation"),
   t:T("Айгүл — 1-курс студенті. 20 минуттық дәрісте ол ноутбукқа әр сөзді көшіріп отыр. Телефонына әр 2–3 минут сайын хабарлама келеді, артқы қатардағы курстастары сыбырласады, ал оқытушы слайдтағы мәтінді дауыстап оқиды. Соңында Айгүл: «Бәрін жаздым, бірақ не туралы екенін түсінбедім», — дейді.",
    "Айгуль — студентка 1 курса. На 20-минутной лекции она переписывает в ноутбук каждое слово. Каждые 2–3 минуты на телефон приходят сообщения, однокурсники сзади перешёптываются, а преподаватель читает текст со слайда вслух. В конце Айгуль говорит: «Я всё записала, но не поняла, о чём это».",
    "Aigul is a first-year student. During a 20-minute lecture she types every word into her laptop. Her phone buzzes every 2–3 minutes, classmates whisper in the back row, and the lecturer reads the slide text aloud. At the end Aigul says: \"I wrote it all down, but I didn't understand what it was about.\""),
   q:T("Аудиторияға сұрақ: Айгүлдің зейіні нақты қандай себептермен бөлінді, және оқытушы мен студент мұны өзгерту үшін бірден не істей алады?","Вопрос аудитории: по каким именно причинам рассеялось внимание Айгуль и что преподаватель и студентка могут сразу изменить?","Question for the audience: what exactly split Aigul's attention, and what can the lecturer and the student change right away?")},
  {k:'list',h:T("Қолдану тапсырмасы «Зейін аудиті» (2,5 мин, жеке, қағазда)","Задание «Аудит внимания» (2,5 мин, индивидуально, на бумаге)","\"Attention audit\" task (2.5 min, individual, on paper)"),items:[
   T("А. Факторлар — кемінде 3 фактор тауып, «сыртқы» немесе «ішкі» деп белгілеңіз.","А. Факторы — найдите не менее 3 факторов и отметьте: «внешний» или «внутренний».","A. Factors — find at least 3 and mark each \"external\" or \"internal\"."),
   T("Ә. Өзгеріс — бір факторды таңдап жазыңыз: кім, не істейді, қашан.","Б. Изменение — выберите один фактор и напишите: кто, что делает, когда.","B. Change — pick one factor and write who does what, and when."),
   T("Б. Теория — 2–3 сөйлеммен: өзгеріс неліктен жұмыс істейді? (сүзгі немесе сыйымдылық моделі)","В. Теория — 2–3 предложения: почему изменение сработает? (модель фильтра или ёмкости)","C. Theory — 2–3 sentences: why will the change work? (filter or capacity model)"),
   T("Үлгі жауап: хабарлама, сыбырлау, слайдты оқу — сыртқы; бәрін жазу — ішкі. Айгүл телефонды сөмкеге салып, әр 5 минут сайын 3 негізгі ойды жазады. Бродбент: айқын сигнал сүзгіден өтіп, зейінді тартады; Канеман: көшіру мен түсіну бір ресурсты бөліседі.","Образец: сообщения, шёпот, чтение слайда — внешние; запись всего подряд — внутренний. Айгуль убирает телефон в сумку и каждые 5 минут записывает 3 главные мысли. Бродбент: яркий сигнал проходит фильтр и захватывает внимание; Канеман: переписывание и понимание делят один ресурс.","Model answer: messages, whispering, reading the slide — external; copying everything — internal. Aigul puts the phone in her bag and writes 3 key ideas every 5 minutes. Broadbent: a salient signal passes the filter and grabs attention; Kahneman: copying and understanding share one resource.")]},
  {k:'table',h:T("Бағалау рубрикасы (6 балл)","Рубрика оценивания (6 баллов)","Rubric (6 points)"),
   head:T(["Критерий","2 балл","1 балл","0 балл"],["Критерий","2 балла","1 балл","0 баллов"],["Criterion","2 points","1 point","0 points"]),
   rows:[
    [T("Факторларды анықтау","Определение факторов","Identifying factors"),T("3-тен көп, нақты деталь, жіктеу дұрыс","Больше 3, конкретные детали, верная классификация","More than 3, specific details, correct sorting"),T("2 фактор немесе жіктеу қатесі","2 фактора или ошибка классификации","2 factors or a sorting error"),T("0–1 фактор","0–1 фактор","0–1 factors")],
    [T("Өзгерістің нақтылығы","Конкретность изменения","How specific the change is"),T("Кім, не, қашан — үшеуі бар","Есть кто, что, когда","Who, what and when are all there"),T("Біреуі жоқ","Одного нет","One is missing"),T("Жалпы ұсыныс","Общее предложение","A vague suggestion")],
    [T("Теориямен байланыс","Связь с теорией","Link to theory"),T("Термин дұрыс, себеп-салдар бар","Термин верный, есть причина и следствие","Correct term with cause and effect"),T("Термин бар, түсіндірме жоқ","Термин есть, объяснения нет","Term but no explanation"),T("Термин жоқ немесе қате","Термина нет или он неверный","No term or a wrong one")]
   ],
   note:T("Жетістік шегі: 4 және одан көп балл.","Порог успеха: 4 балла и выше.","Success threshold: 4 points or more.")},
  {k:'quote',h:T("Кері байланыс үлгісі","Образец обратной связи","Feedback example"),
   t:T("Студент: «Телефон — сыртқы фактор. Өзгеріс: телефонды өшіру». Кері байланыс: «Жіктеу дұрыс, жағдаяттан таптыңыз. Өзгеріс жалпы: кім, қашан? Келесі қадам: сүзгі моделімен түсіндіріңіз».","Студент: «Телефон — внешний фактор. Изменение: выключить телефон». Обратная связь: «Классификация верная, вы нашли это в ситуации. Изменение общее: кто и когда? Следующий шаг: объясните через модель фильтра».","Student: \"The phone is an external factor. Change: switch it off.\" Feedback: \"Your sorting is right and you found it in the situation. The change is vague: who, and when? Next step: explain it with the filter model.\""),
   q:T("Құрылым: не жақсы → нені жетілдіру → келесі қадам. Пікір нақты дерекке сүйенеді және бір ғана келесі қадам береді.","Структура: что хорошо → что улучшить → следующий шаг. Отзыв опирается на факты и даёт один следующий шаг.","Structure: what works → what to improve → next step. It rests on evidence and gives a single next step.")},
  {k:'list',h:T("Бейімдеу және қауіпсіздік","Адаптация и безопасность","Adaptation and safety"),items:[
   T("Жұмыс жеке → жұп → көпшілік ретімен, ауысу әр 2–3 минут сайын; жағдаят ойдан құрастырылған.","Работа по схеме: индивидуально → в парах → всей группой; смена каждые 2–3 минуты; ситуация вымышленная.","Work goes individual → pairs → whole group, switching every 2–3 minutes; the situation is fictional."),
   T("Мәтіндік тірек: 6 терминдік сөздік пен сызба, сөйлем үлгілері, +30–45 секунд, жауап жазбаша немесе ауызша. Мақсат өзгермейді.","Текстовая опора: словарь из 6 терминов и схема, шаблоны предложений, +30–45 секунд, ответ письменно или устно. Цель не меняется.","Written support: a 6-term glossary and diagram, sentence starters, +30–45 seconds, answer written or spoken. The aim stays the same."),
   T("Қате — талдау материалы; баллдар жарияланбайды; қағаз нұсқа, QR-форма анонимді, телефон міндетті емес.","Ошибка — материал для анализа; баллы не объявляются; бумажный вариант, QR-форма анонимна, телефон не обязателен.","Mistakes are material for analysis; scores are not announced; paper version, anonymous QR form, no phone required.")]},
  {k:'list',h:T("Әдістемелік негіздеме","Методическое обоснование","Methodological rationale"),items:[
   T("12 минут, блоктар: жұмыс жады шектеулі (Sweller).","12 минут и блоки: рабочая память ограничена (Sweller).","12 minutes in blocks: working memory is limited (Sweller)."),
   T("Белсенді әрекеттер: Freeman т.б., 2014.","Активные действия: Freeman и др., 2014.","Active learning: Freeman et al., 2014."),
   T("Өз жауабын құру: Roediger, Karpicke, 2006.","Самостоятельное построение ответа: Roediger, Karpicke, 2006.","Generating one's own answer: Roediger & Karpicke, 2006."),
   T("Нәтиже — әрекет — бағалау сәйкестігі: Biggs.","Связка «результат — действие — оценка»: Biggs.","Outcome, activity and assessment aligned: Biggs."),
   T("Рубрика мен кері байланыс: Black, Wiliam, 1998. Мәтіндік тірек: UDL.","Рубрика и обратная связь: Black, Wiliam, 1998. Текстовая опора: UDL.","Rubric and feedback: Black & Wiliam, 1998. Written support: UDL."),
   T("Мазмұн: Бродбент, Трейсман, Канеман (Солсо).","Содержание: Бродбент, Трейсман, Канеман (Солсо).","Content: Broadbent, Treisman, Kahneman (Solso).")]},
  {k:'list',h:T("Жетілдіру жоспары","План улучшения","Improvement plan"),
   t:T("Дерек: «Зейін аудиті» балдары + шығу билеті. Шек: студенттердің кемінде 70%-ы 4+ балл алады.","Данные: баллы «Аудита внимания» + билет на выход. Порог: не менее 70% студентов набирают 4+ балла.","Evidence: \"Attention audit\" scores + exit tickets. Threshold: at least 70% of students score 4+."),
   items:[
   T("Факторлар аз → 1 факторлы үлгіні 1 минутта көрсету.","Мало факторов → за 1 минуту показать образец с одним фактором.","Too few factors → show a one-factor model in 1 minute."),
   T("Өзгеріс жалпы → «кім / не / қашан» бағаналы кесте қосу.","Изменение общее → добавить таблицу «кто / что / когда».","Change too vague → add a who / what / when table."),
   T("Теория әлсіз → сөйлем үлгісін кеңейту, блокты 2 типтен бастау.","Слабая теория → расширить шаблон предложения, начинать блок с 2 видов.","Weak theory → expand the sentence starter, start the block with 2 types."),
   T("Уақыт асса → 3-кезеңді 5-кезеңмен біріктіру. Қайта тексеру: келесі топта сол критерийлермен.","Не хватает времени → объединить этапы 3 и 5. Повторная проверка: в следующей группе по тем же критериям.","Over time → merge stages 3 and 5. Re-check with the next group on the same criteria.")]}
 ]
},
{
 id:'c5',n:5,slides:12,pdf:'media/case5.pdf',emo:'⚖️',
 title:T("Бағалаудың айқындығы","Прозрачность оценивания","Making assessment transparent"),
 meta:T("2-курс студенттері · «Жанжалдағы диалог» · 15 минут","Студенты 2 курса · «Диалог в конфликте» · 15 минут","2nd-year students · \"Dialogue in conflict\" · 15 minutes"),
 authors:"Maysara, Ayaulym",
 sit:T("Студенттер «Жанжалдағы диалог» тапсырмасында жауап ұсынады. Оқытушы бір жұмысқа «жақсы» деп 9, екіншісіне «толық емес» деп 6 балл қойған. Алдын ала критерий берілмеген. Нәтиже — бейтарап сөйлем құрап, шешімге әкелетін екі қадам ұсыну. Бір студент жазбаша, екіншісі ауызша жауап берген.",
  "Студенты отвечают на задание «Диалог в конфликте». Преподаватель поставил одной работе 9 баллов с пометкой «хорошо», другой — 6 с пометкой «неполно». Критерии заранее не давались. Результат — составить нейтральное высказывание и предложить два шага к решению. Один студент отвечал письменно, другой устно.",
  "Students answer a \"Dialogue in conflict\" task. The lecturer gave one piece 9 points (\"good\") and another 6 (\"incomplete\"). No criteria were given in advance. The outcome is to build a neutral statement and propose two steps toward a solution. One student answered in writing, the other orally."),
 task:T("10 балдық рубрика жасап, жауап формасынан тәуелсіз бірдей мазмұнның тең бағалануын көрсетіңіз.","Составьте 10-балльную рубрику и покажите, что одинаковое содержание оценивается одинаково независимо от формы ответа.","Build a 10-point rubric and show that the same content earns the same score whatever the answer format."),
 prod:T("Кемінде 2 критерий, деңгейлік дескрипторлар және бір жауапқа кері байланыс.","Не менее 2 критериев, уровневые дескрипторы и обратная связь на один ответ.","At least 2 criteria, level descriptors and feedback on one answer."),
 blocks:[
  {k:'list',h:T("Бес әдістемелік мәселе","Пять методических проблем","Five methodological problems"),items:[
   T("Критерий жоқ.","Нет критериев.","There are no criteria."),
   T("«Жақсы» деген сөз нақты дәлелге сілтемейді.","Слово «хорошо» не опирается на конкретные доказательства.","\"Good\" does not point to any evidence."),
   T("Жауап формасы (жазбаша/ауызша) балға әсер етуі мүмкін.","Форма ответа (письменно/устно) может влиять на балл.","The answer format (written/oral) may affect the score."),
   T("Нәтижеде екі дағды бар, бірақ олар бөлек өлшенбейді.","В результате два навыка, но они не измеряются отдельно.","The outcome has two skills, but they are not measured separately."),
   T("Кері байланыс әрекетке бағытталмаған.","Обратная связь не ведёт к действию.","Feedback does not lead to action.")]},
  {k:'p',h:T("Мақсат және оқу нәтижелері","Цель и результаты обучения","Aim and learning outcomes"),
   t:T("Мақсат: 2-курс студенті шартты жанжалда бейтарап сөйлем құрып, шешімге әкелетін қадамдар ұсынады.","Цель: студент 2 курса в условном конфликте строит нейтральное высказывание и предлагает шаги к решению.","Aim: a second-year student builds a neutral statement in a hypothetical conflict and proposes steps toward a solution."),
   items:[T("Нәтиже 1: фактіні, сезімді және қажеттілікті айыптамай айтады.","Результат 1: называет факт, чувство и потребность без обвинений.","Outcome 1: states the fact, the feeling and the need without blame."),
    T("Нәтиже 2: «кім, не, қашан» көрсетілген 2 нақты қадам ұсынады.","Результат 2: предлагает 2 конкретных шага с указанием «кто, что, когда».","Outcome 2: proposes 2 concrete steps with who, what and when."),
    T("Өлшем: әр критерий бойынша 5 балдың кемінде 4-і.","Мера: не менее 4 из 5 баллов по каждому критерию.","Measure: at least 4 of 5 points on each criterion.")]},
  {k:'table',h:T("Кезеңдік жоспар (15 мин)","Поэтапный план (15 мин)","Stage plan (15 min)"),
   head:T(["Кезең","Уақыт","Нәтиже дәлелі"],["Этап","Время","Доказательство результата"],["Stage","Time","Evidence"]),
   rows:[
    [T("1. Нәтиже мен рубриканы таныстыру","1. Знакомство с результатом и рубрикой","1. Present the outcome and rubric"),"2 мин",T("Студент критерийді өз сөзімен айтады","Студент пересказывает критерий своими словами","The student restates a criterion in their own words")],
    [T("2. Екі үлгі жауапты жұппен бағалау","2. Оценка двух образцов в парах","2. Pairs score two sample answers"),"3 мин",T("Жұптық бақылау парағы","Лист наблюдения пары","Pair check sheet")],
    [T("3. Жеке жауап дайындау (жазбаша немесе ауызша)","3. Индивидуальный ответ (письменно или устно)","3. Individual answer (written or oral)"),"4 мин",T("Жауап парағы","Лист ответа","Answer sheet")],
    [T("4. Кері байланыс және өзіндік тексеру","4. Обратная связь и самопроверка","4. Feedback and self-check"),"4 мин",T("Рубрикамен тексерілген жауап","Ответ, проверенный по рубрике","Answer checked against the rubric")],
    [T("5. Қорытынды","5. Итог","5. Wrap-up"),"2 мин",T("Шығу билеті","Билет на выход","Exit ticket")]
   ]},
  {k:'quote',h:T("Авторлық тапсырма: шартты кейс «Жұптық жоба»","Авторское задание: условный кейс «Парный проект»","Original task: hypothetical case \"Pair project\""),
   t:T("Динара мен Ерлан жобаны сенбіде сағат 12:00-ге дейін тапсыруы керек. Динара 2-бөлімнің бос екенін көрді, Ерлан жауап бермеген.","Динара и Ерлан должны сдать проект до 12:00 в субботу. Динара увидела, что 2-я часть пустая, а Ерлан не отвечает.","Dinara and Yerlan must submit their project by 12:00 on Saturday. Dinara sees that part 2 is empty, and Yerlan isn't replying."),
   q:T("Тапсырма: Динараның орнынан 1 сөйлем айт (не көрдің, не сездің, не қажет). Содан кейін 2 қадам ұсын (кім, не, қашан). Нақты сабақтағы жанжал талқыланбайды.","Задание: скажите одно предложение от лица Динары (что увидела, что чувствует, что нужно). Затем предложите 2 шага (кто, что, когда). Реальные конфликты группы не обсуждаются.","Task: say one sentence as Dinara (what you saw, what you feel, what you need). Then propose 2 steps (who, what, when). No real class conflicts are discussed.")},
  {k:'table',h:T("10 балдық рубрика","Рубрика на 10 баллов","10-point rubric"),
   head:T(["Критерий","Дескриптор","Балл"],["Критерий","Дескриптор","Балл"],["Criterion","Descriptor","Points"]),
   rows:[
    [T("А. Бейтарап сөйлем","А. Нейтральное высказывание","A. Neutral statement"),T("Фактіні бағасыз сипаттайды","Описывает факт без оценки","Describes the fact without judgement"),"2"],
    ["",T("«Мен» формасымен сезім мен қажеттілікті айтады","Называет чувство и потребность в форме «я»","States feeling and need as an I-statement"),"2"],
    ["",T("Айыптау мен жалпылау («сен әрқашан…») жоқ","Нет обвинений и обобщений («ты всегда…»)","No blame or generalising (\"you always…\")"),"1"],
    [T("Б. Екі қадам","Б. Два шага","B. Two steps"),T("Екі бөлек, нақты әрекет","Два отдельных конкретных действия","Two separate, concrete actions"),"2"],
    ["",T("Қадамдар шешімге бағытталған","Шаги ведут к решению","The steps lead to a solution"),"2"],
    ["",T("Мерзім немесе шарт көрсетілген","Указан срок или условие","A deadline or condition is given"),"1"]
   ]},
  {k:'quote',h:T("Форма өзгерсе де балл бірдей","Форма другая — балл тот же","Same score whatever the format"),
   t:T("Үлгі жауап: «Мен 2-бөлім бос екенін көрдім, уайымдап отырмын. 1-қадам: не болғанын сұрау. 2-қадам: бірге тезірек бітіру». А — 4 балл (факт пен сезім бар, қажеттілік жоқ); Б — 2 балл (қадамдар бар, бірақ кім/қашан жоқ). Барлығы 6/10 — жазбаша да, ауызша да.","Образец: «Я увидела, что 2-я часть пустая, и волнуюсь. Шаг 1: спросить, что случилось. Шаг 2: вместе быстрее закончить». А — 4 балла (есть факт и чувство, нет потребности); Б — 2 балла (шаги есть, но нет «кто/когда»). Итого 6/10 — и письменно, и устно.","Sample answer: \"I saw part 2 is empty and I'm worried. Step 1: ask what happened. Step 2: finish it faster together.\" A — 4 points (fact and feeling, no need); B — 2 points (steps, but no who/when). Total 6/10, written or oral."),
   q:T("Ережелер: емле мен сөйлеу стилі бағаланбайды · ауызша жауап параққа сөзбе-сөз жазылады · бірдей мазмұн = бірдей балл.","Правила: орфография и манера речи не оцениваются · устный ответ записывается дословно · одинаковое содержание = одинаковый балл.","Rules: spelling and speaking style are not scored · oral answers are written down word for word · same content = same score.")},
  {k:'list',h:T("Әрекетке бағытталған кері байланыс","Обратная связь, ведущая к действию","Action-oriented feedback"),items:[
   T("Не жақсы: факт пен сезім бағасыз айтылды.","Что хорошо: факт и чувство названы без оценки.","What works: fact and feeling are stated without judgement."),
   T("Не жетпейді: қажеттілік жоқ, қадамдар нақты емес, мерзім жоқ.","Чего не хватает: нет потребности, шаги неконкретны, нет срока.","What's missing: no need, the steps are vague, no deadline."),
   T("Келесі қадам: әр қадамға «кім, не, қашан» қосып, рубрикамен қайта тексер.","Следующий шаг: добавьте к каждому шагу «кто, что, когда» и перепроверьте по рубрике.","Next step: add who, what and when to each step and re-check with the rubric."),
   T("Пікір адамға емес, жауапқа беріледі және студентке жеке айтылады.","Отзыв даётся ответу, а не человеку, и сообщается студенту лично.","Feedback is about the answer, not the person, and is given privately.")]},
  {k:'list',h:T("Бейімдеу және қауіпсіздік","Адаптация и безопасность","Adaptation and safety"),items:[
   T("Мақсат бірдей, жауап формасын студент таңдайды: жазбаша немесе ауызша.","Цель одна, форму ответа выбирает студент: письменно или устно.","The aim is the same; the student chooses written or oral."),
   T("Жазбаша дайындалатынға: +1 минут және сөйлем тірегі.","Тем, кто готовится письменно: +1 минута и опорные фразы.","For those who prepare in writing: +1 minute and sentence starters."),
   T("Психологиялық қауіпсіздік: кейс шартты, балдар жария етілмейді, бас тартуға болады.","Психологическая безопасность: кейс условный, баллы не объявляются, можно отказаться.","Psychological safety: the case is hypothetical, scores stay private, students can opt out."),
   T("Цифрлық қауіпсіздік: аудио жазылмайды; жазылса — келісіммен және бағалаудан кейін жойылады.","Цифровая безопасность: аудио не записывается; если записывается — с согласия и удаляется после оценки.","Digital safety: no audio recording; if recorded, only with consent and deleted after grading.")]},
  {k:'list',h:T("Ғылыми-әдістемелік негіздеме","Научно-методическое обоснование","Rationale"),items:[
   T("Алдымен нәтиже, содан кейін тапсырма мен бағалау (Biggs; Wiggins & McTighe).","Сначала результат, потом задание и оценивание (Biggs; Wiggins & McTighe).","Outcome first, then task and assessment (Biggs; Wiggins & McTighe)."),
   T("Алдын ала берілген рубрика субъективтілікті азайтады (Brookhart).","Заранее данная рубрика снижает субъективность (Brookhart).","A rubric shared in advance reduces subjectivity (Brookhart)."),
   T("Нақты кері байланыс оқуды жақсартады (Black & Wiliam; Hattie & Timperley).","Конкретная обратная связь улучшает обучение (Black & Wiliam; Hattie & Timperley).","Specific feedback improves learning (Black & Wiliam; Hattie & Timperley)."),
   T("Нәтижені әртүрлі формада көрсету (UDL); «Мен» сөйлемі (Gordon; Rosenberg).","Разные формы демонстрации результата (UDL); «я-высказывание» (Gordon; Rosenberg).","Multiple ways to show learning (UDL); I-statements (Gordon; Rosenberg).")]},
  {k:'list',h:T("Жетілдіру жоспары","План улучшения","Improvement plan"),items:[
   T("Екі оқытушы 5 жұмысты бөлек бағалайды: айырма ±1 балл, келісім кемінде 80%.","Два преподавателя отдельно оценивают 5 работ: расхождение ±1 балл, согласие не менее 80%.","Two lecturers score 5 pieces separately: within ±1 point, at least 80% agreement."),
   T("Жазбаша мен ауызша жауаптың орташа айырмасы 1 балдан асса → дескрипторды нақтылаймыз.","Если средняя разница письменных и устных ответов больше 1 балла → уточняем дескриптор.","If written and oral answers differ by more than 1 point on average → refine the descriptor."),
   T("Студенттердің жартысынан көбі Б бойынша 4 балл алмаса → қосымша үлгі мен жұптық жаттығу, 1 аптадан кейін жаңа кейспен қайта тексеру.","Если больше половины не набирают 4 по Б → дополнительный образец и парное упражнение, через неделю повторная проверка на новом кейсе.","If more than half score under 4 on B → an extra model and pair practice, then re-check with a new case after a week."),
   T("Қорытынды: баға «жақсы» деген сөзге емес, дескрипторға сүйенгенде айқын болады.","Вывод: оценка прозрачна, когда опирается на дескриптор, а не на слово «хорошо».","Conclusion: a grade is transparent when it rests on a descriptor, not on the word \"good\".")]}
 ]
},
{
 id:'c6',n:6,slides:14,pdf:'media/case6.pdf',emo:'🙋',video:'media/case6.mp4',poster:'media/case6-poster.jpg',
 title:T("Нұсқаулықты қолжетімді ету","Сделать инструкцию доступной","Making instructions accessible"),
 meta:T("3-сынып (8–9 жас) · «Көмекке жүгіну» · 15 минут","3 класс (8–9 лет) · «Обращение за помощью» · 15 минут","Grade 3 (age 8–9) · \"Asking for help\" · 15 minutes"),
 authors:"Азиза, Мадина",
 sit:T("3-сыныптың «Көмекке жүгіну» сабағында бір карточкада 12 күрделі сөйлем бар. Нұсқаулық тек бір рет жылдам оқылады. Сыныпта оқу қарқыны баяу және қысқа жазбаша нұсқаулықты қажет ететін балалар бар. Мұғалім оларға тапсырманың орнына сурет салуды ұсынады. Ортақ нәтиже — көмек сұрау ретін орындау.",
  "На уроке «Обращение за помощью» в 3 классе на одной карточке 12 сложных предложений. Инструкцию один раз быстро зачитывают. В классе есть дети с медленным темпом чтения, которым нужна короткая письменная инструкция. Учитель предлагает им вместо задания порисовать. Общий результат — выполнить порядок обращения за помощью.",
  "In a grade 3 lesson on \"Asking for help\", one card holds 12 complex sentences. The instructions are read once, quickly. Some children read slowly and need short written instructions. The teacher offers them drawing instead of the task. The shared outcome is to follow the sequence for asking for help."),
 task:T("Оқу мақсатын сақтай отырып, мәтінді, қатысу және нәтижені көрсету тәсілін бейімдеңіз.","Адаптируйте текст, способ участия и способ показать результат, сохранив цель обучения.","Adapt the text, the way pupils take part and the way they show the result, while keeping the learning aim."),
 prod:T("Қысқа қадамдық нұсқаулық пен суретті тіректің мазмұндық сызбасы.","Короткая пошаговая инструкция и содержательная схема визуальной опоры.","A short step-by-step instruction and a content outline for a picture support."),
 blocks:[
  {k:'list',h:T("Мәселені талдау","Анализ проблемы","Problem analysis"),
   t:T("Кедергі балаларда емес, нұсқаулықтың, мәтіннің және нәтижені көрсету тәсілінің қолжетімсіздігінде. Мақсат сақталады — жол өзгереді.","Барьер не в детях, а в недоступности инструкции, текста и способа показать результат. Цель сохраняется — меняется путь.","The barrier is not the children but inaccessible instructions, text and ways to show the result. The aim stays; the route changes."),
   items:[
   T("12 сөйлем бір карточкада — жұмыс жады шамадан тыс жүктеледі: 8–9 жастағы бала көп ақпаратты бірден ұстап тұра алмайды.","12 предложений на одной карточке — рабочая память перегружена: ребёнок 8–9 лет не удержит столько сразу.","12 sentences on one card overload working memory: an 8–9-year-old can't hold that much at once."),
   T("Нұсқаулық бір рет, жылдам — ауызша ақпарат із қалдырмайды, қайта қарау мүмкін емес, жазбаша тірек жоқ.","Инструкция один раз и быстро — устная информация не оставляет следа, вернуться нельзя, письменной опоры нет.","Instructions given once, quickly — spoken words leave no trace, there is nothing to look back at."),
   T("Тапсырма орнына сурет салу — баяу балалардың мақсаты алмасады, көмек сұрау реті орындалмайды.","Рисование вместо задания — у медленных детей подменяется цель, порядок обращения за помощью не выполняется.","Drawing instead of the task replaces the aim for slower pupils; they never practise asking for help."),
   T("Нәтиже өлшенбейді — «көмек сұрау ретін орындау» критерийсіз, бақыланатын қадамдарға бөлінбеген.","Результат не измеряется — «выполнить порядок» не имеет критериев и не разбит на наблюдаемые шаги.","The outcome isn't measured — there are no criteria and no observable steps.")]},
  {k:'p',h:T("Мақсат және оқу нәтижелері","Цель и результаты обучения","Aim and learning outcomes"),
   t:T("Мақсат: 15 минуттың соңында 3-сынып оқушылары көмек сұраудың төрт қадамдық ретін өздері таңдаған тәсілмен (айтып, жазып немесе нөмірленген суретпен) ретімен көрсетеді.","Цель: к концу 15 минут ученики 3 класса показывают четыре шага обращения за помощью по порядку выбранным способом (сказать, написать или нумерованным рисунком).","Aim: after 15 minutes, grade 3 pupils show the four steps for asking for help in order, in a way they choose (saying, writing or a numbered drawing)."),
   items:[
    T("Реті: төрт қадамды (Тоқта — Таңда — Сұра — Алғыс айт) карточкалармен 4-тен 4 дұрыс ретімен қояды.","Порядок: раскладывает 4 шага (Стоп — Выбери — Попроси — Поблагодари) карточками, 4 из 4 верно.","Order: lays out the four steps (Stop — Choose — Ask — Thank) with cards, 4 out of 4 correct."),
    T("Сөйлем: ойдан шығарылған 3 жағдаяттың біріне «Маған көмек керек» + не болғанын айтады, жазады немесе сызбамен көрсетеді.","Фраза: для одной из 3 вымышленных ситуаций говорит, пишет или рисует «Мне нужна помощь» + что случилось.","Sentence: for one of 3 made-up situations, says, writes or draws \"I need help\" + what happened."),
    T("Ересек: көмекке сенімді ересекті (мұғалім, ата-ана) таңдап, неліктен екенін қысқа түсіндіреді.","Взрослый: выбирает надёжного взрослого (учитель, родитель) и коротко объясняет почему.","Adult: chooses a trusted adult (teacher, parent) and briefly says why.")]},
  {k:'table',h:T("Кезеңдік жоспар (15 мин)","Поэтапный план (15 мин)","Stage plan (15 min)"),
   head:T(["Кезең","Уақыт","Оқытушы","Оқушы","Дәлел"],["Этап","Время","Учитель","Ученик","Доказательство"],["Stage","Time","Teacher","Pupil","Evidence"]),
   rows:[
    [T("1. Ынталандыру","1. Мотивация","1. Hook"),"2 мин",T("Қысқа жағдаят айтады: «Қарындашың сынды. Не істейсің?»","Рассказывает ситуацию: «Сломался карандаш. Что сделаешь?»","Gives a short situation: \"Your pencil broke. What do you do?\""),T("Жұппен бір сөйлем айтады, қолмен «білемін / білмеймін» көрсетеді","Говорит в паре одно предложение, показывает рукой «знаю / не знаю»","Says one sentence in pairs, signals \"I know / I don't know\""),T("Бастапқы жауаптар","Исходные ответы","Starting answers")],
    [T("2. Үлгі және нұсқаулық","2. Образец и инструкция","2. Model and instructions"),"3 мин",T("4 қадамды баяу, 2 рет айтады, қимылмен көрсетеді, суретті тіректі тақтаға іледі","Медленно, дважды называет 4 шага, показывает жестами, вешает визуальную опору","Says the 4 steps slowly twice, with gestures, and hangs the picture support"),T("Қимылды қайталайды, 4 қадам карточкасын ретімен қояды","Повторяет жесты, раскладывает 4 карточки по порядку","Copies the gestures, puts the 4 step cards in order"),T("Реттелген карточкалар","Разложенные карточки","Ordered cards")],
    [T("3. Жұптық жаттығу","3. Работа в парах","3. Pair practice"),"5 мин",T("Жағдаят карточкасын береді, жұптарды аралап бақылау парағына белгі қояды","Раздаёт карточки ситуаций, обходит пары, отмечает в листе наблюдения","Hands out situation cards, circulates, ticks the observation sheet"),T("«Сұраушы» мен «көмектесуші» рөлінде жұмыс істейді, рөл ауысады","Работают в ролях «просящий» и «помощник», меняются","Work as \"asker\" and \"helper\", then swap"),T("Жұмыс парағы, бақылау белгілері","Рабочий лист, отметки наблюдения","Worksheet, observation ticks")],
    [T("4. Нәтижені көрсету","4. Показ результата","4. Showing the result"),"3 мин",T("Үш форманы ұсынады: айту, жазу, нөмірленген сурет","Предлагает три формы: сказать, написать, нумерованный рисунок","Offers three forms: say, write, numbered drawing"),T("Таңдаған формасымен 4 қадамды және көмек сұрау сөйлемін көрсетеді","Показывает 4 шага и просьбу о помощи выбранным способом","Shows the 4 steps and the help sentence in the chosen form"),T("Жеке жауап (рубрика бойынша)","Индивидуальный ответ (по рубрике)","Individual answer (rubric)")],
    [T("5. Қорытынды","5. Итог","5. Wrap-up"),"2 мин",T("«Қадам баспалдағы»: қай қадам қиын болды? Қысқа кері байланыс береді","«Лесенка шагов»: какой шаг был трудным? Короткая обратная связь","\"Step ladder\": which step was hard? Short feedback"),T("Қиын қадамды белгілейді, шығу карточкасын толтырады","Отмечает трудный шаг, заполняет карточку выхода","Marks the hard step, fills in the exit card"),T("Шығу карточкасы","Карточка выхода","Exit card")]
   ]},
  {k:'list',h:T("Авторлық тапсырма «Көмек баспалдағы» (жұпта, 5 мин, қағаз карточкалар)","Авторское задание «Лесенка помощи» (в парах, 5 мин, бумажные карточки)","Original task \"Help ladder\" (pairs, 5 min, paper cards)"),
   t:T("Жағдаяттар ойдан шығарылған; балалардың жеке өмірі туралы сұралмайды. Сурет салу тапсырманы алмастырмайды, көрсету формасының бірі болады.","Ситуации вымышленные; о личной жизни детей не спрашивают. Рисунок не заменяет задание, а остаётся одной из форм показа.","Situations are made up; no questions about children's private lives. Drawing doesn't replace the task; it is one way to show the answer."),
   items:[
    T("А жағдаяты: Қарындашың сынды. Мұғалім басқа балаларға түсіндіріп жатыр.","Ситуация А: Сломался карандаш. Учитель объясняет другим детям.","Situation A: Your pencil broke. The teacher is explaining something to other children."),
    T("Ә жағдаяты: Асханада стақаннан су төгілді. Еден дымқыл болып қалды.","Ситуация Б: В столовой разлилась вода из стакана. Пол мокрый.","Situation B: Water spilled from a glass in the canteen. The floor is wet."),
    T("Б жағдаяты: Тапсырма түсініксіз. Көршің де қалай істеуді білмейді.","Ситуация В: Задание непонятно. Сосед тоже не знает, как делать.","Situation C: The task is unclear. Your neighbour doesn't know how to do it either."),
    T("Қалай: жұп бір жағдаятты таңдайды, мұғалім оқып береді. «Сұраушы» 4 қадам карточкасын ретімен қойып, көмек сұрайды; «көмектесуші» тыңдап, қадамдарды белгілейді. Рөл ауысады.","Как: пара выбирает ситуацию, учитель её читает. «Просящий» раскладывает 4 карточки и просит помощи; «помощник» слушает и отмечает шаги. Затем роли меняются.","How: the pair picks a situation and the teacher reads it. The \"asker\" orders the 4 cards and asks for help; the \"helper\" listens and ticks the steps. Then they swap.")]},
  {k:'list',h:T("Қысқа қадамдық нұсқаулық (оқушыға)","Короткая пошаговая инструкция (для ученика)","Short step-by-step instruction (for pupils)"),
   t:T("Әр партада жазбаша карточка, тақтада үлкен нұсқа. Әр жол — бір әрекет, 8 сөзден аспайды. Үш арна: мұғалім айтады, карточкада жазылған, суретті тірек бар; әр қадамнан кейін 5 секунд үзіліс; тексеру сұрағы: «Бірінші не істейсің?»","На каждой парте письменная карточка, на доске крупная версия. Одна строка — одно действие, не больше 8 слов. Три канала: учитель говорит, написано на карточке, есть картинка; после каждого шага пауза 5 секунд; проверка: «Что ты делаешь сначала?»","A written card on every desk and a big version on the board. One line, one action, 8 words max. Three channels: the teacher says it, it's on the card, there's a picture; a 5-second pause after each step; check question: \"What do you do first?\""),
   items:[
    T("1. Жағдаят карточкасын таңда.","1. Выбери карточку ситуации.","1. Pick a situation card."),
    T("2. 4 қадамды ретімен қой.","2. Разложи 4 шага по порядку.","2. Put the 4 steps in order."),
    T("3. Серіктесіңе «Маған көмек керек…» де.","3. Скажи партнёру: «Мне нужна помощь…».","3. Tell your partner \"I need help…\"."),
    T("4. Рөлдерді ауыстыр.","4. Поменяйтесь ролями.","4. Swap roles."),
    T("5. Өз тәсіліңмен көрсет: айт, жаз немесе сурет сал.","5. Покажи своим способом: скажи, напиши или нарисуй.","5. Show it your way: say, write or draw.")]},
  {k:'table',h:T("Суретті тіректің мазмұндық сызбасы","Содержательная схема визуальной опоры","Picture support outline"),
   head:T(["Қадам","Сурет","Сөз","Қимыл"],["Шаг","Рисунок","Слова","Жест"],["Step","Picture","Words","Gesture"]),
   rows:[
    [T("1. Тоқта","1. Стоп","1. Stop"),T("Бала тоқтап, алақанын көрсетіп тұр; басында «?» белгісі","Ребёнок остановился, показывает ладонь; над головой «?»","A child stops with palm out; a \"?\" above the head"),T("«Маған қиын.»","«Мне трудно.»","\"This is hard for me.\""),T("Алақанды алға көрсету","Ладонь вперёд","Palm forward")],
    [T("2. Таңда","2. Выбери","2. Choose"),T("Бала және үш сенімді ересек: мұғалім, ата-ана, мектеп қызметкері","Ребёнок и три надёжных взрослых: учитель, родитель, работник школы","A child and three trusted adults: teacher, parent, school staff"),T("«Кімнен сұраймын?»","«У кого спросить?»","\"Who will I ask?\""),T("Саусақпен ересекті көрсету","Указать пальцем на взрослого","Point to the adult")],
    [T("3. Сұра","3. Попроси","3. Ask"),T("Бала ересекке қарап сөйлеп тұр; сөйлеу бұлтында «Көмек керек»","Ребёнок говорит со взрослым; в облачке «Нужна помощь»","A child talks to an adult; speech bubble \"Need help\""),T("«Маған көмек керек. …»","«Мне нужна помощь. …»","\"I need help. …\""),T("Қолды көтеру","Поднять руку","Raise a hand")],
    [T("4. Алғыс айт","4. Поблагодари","4. Thank"),T("Ересек көмектесіп жатыр, бала жымиып тұр; көмек болмаса — келесі ересекке бару белгісі","Взрослый помогает, ребёнок улыбается; если не помогли — знак «иди к следующему взрослому»","The adult helps and the child smiles; if no help, a sign to try the next adult"),T("«Рақмет!»","«Спасибо!»","\"Thank you!\""),T("Қолды кеудеге қою","Рука на груди","Hand on heart")]
   ]},
  {k:'table',h:T("Бағалау рубрикасы (9 балл)","Рубрика оценивания (9 баллов)","Rubric (9 points)"),
   head:T(["Критерий","3 балл: мақсатқа жетті","2 балл: ішінара","1 балл: қолдау қажет"],["Критерий","3 балла: цель достигнута","2 балла: частично","1 балл: нужна поддержка"],["Criterion","3: achieved","2: partly","1: needs support"]),
   rows:[
    [T("Қадамдар реті","Порядок шагов","Order of steps"),T("4 қадамның 4-і ескертусіз дұрыс ретімен","4 из 4 шагов верно без подсказки","All 4 steps in order without prompting"),T("3 қадам дұрыс не бір реттік қате; тірекке қарап түзетеді","3 шага верно или одна ошибка; исправляет по опоре","3 correct or one slip; fixes it using the support"),T("1–2 қадам дұрыс не реті араласқан","1–2 шага верно или порядок перепутан","1–2 correct or order mixed up")],
    [T("Көмек сұрау сөйлемі","Просьба о помощи","Help sentence"),T("«Маған көмек керек» + не болғанын нақты айтады, жазады немесе сызады","«Мне нужна помощь» + конкретно что случилось (устно, письменно или рисунком)","\"I need help\" + what happened, said, written or drawn"),T("Көмек сұрайды, бірақ не болғанын көрсетпейді","Просит помощи, но не говорит, что случилось","Asks for help but doesn't say what happened"),T("Мәселені айтады, бірақ көмек сұрамайды","Называет проблему, но не просит помощи","Names the problem but doesn't ask for help")],
    [T("Ересекті таңдау","Выбор взрослого","Choosing an adult"),T("Сенімді ересекті таңдап, неліктен екенін көрсетеді","Выбирает надёжного взрослого и объясняет почему","Picks a trusted adult and shows why"),T("Сенімді ересекті таңдайды, себебін көрсете алмайды","Выбирает надёжного взрослого, но не объясняет","Picks a trusted adult but can't say why"),T("Таңдамайды не бейтаныс адамды таңдайды","Не выбирает или выбирает незнакомца","Doesn't choose, or picks a stranger")]
   ],
   note:T("8–9 балл: мақсатқа жетті · 6–7 балл: ішінара · 5 және одан төмен: қосымша қолдау. Форма (айту, жазу, сурет) бағаға әсер етпейді.","8–9 баллов: цель достигнута · 6–7: частично · 5 и ниже: дополнительная поддержка. Форма (устно, письменно, рисунок) на балл не влияет.","8–9: achieved · 6–7: partly · 5 or less: extra support. The form (say, write, draw) does not change the score.")},
  {k:'quote',h:T("Кері байланыс үлгісі","Образец обратной связи","Feedback example"),
   t:T("«Сен тоқтадың, ересекті таңдадың және „Маған көмек керек, қарындашым сынды“ дедің. Бұл өте нақты. 2 және 3-қадамдар орнын ауыстырды: алдымен кімнен сұрайтыныңды таңда, содан кейін сұра. Карточкаларды қайта қойып, серіктесіңе бір рет көрсет.»","«Ты остановился, выбрал взрослого и сказал: „Мне нужна помощь, у меня сломался карандаш“. Это очень конкретно. Шаги 2 и 3 поменялись местами: сначала выбери, у кого спросить, потом проси. Разложи карточки заново и покажи партнёру ещё раз.»","\"You stopped, chose an adult and said 'I need help, my pencil broke'. That's very clear. Steps 2 and 3 swapped places: first choose who to ask, then ask. Lay the cards out again and show your partner once more.\""),
   q:T("Құрылым: не орындалды → келесі қадам → қайта көрсету. Жұпта «екі жұлдыз және бір қадам»; бала туралы емес, әрекет туралы айтамыз; балаларды бір-бірімен салыстырмаймыз.","Структура: что сделано → следующий шаг → показать снова. В паре — «две звезды и один шаг»; говорим о действии, а не о ребёнке; детей не сравниваем.","Structure: what was done → next step → show again. In pairs, \"two stars and a step\"; talk about the action, not the child; never compare children.")},
  {k:'table',h:T("Бейімдеу: мақсат сақталады","Адаптация: цель сохраняется","Adaptation: the aim stays"),
   head:T(["","Бұрын","Енді"],["","Было","Стало"],["","Before","Now"]),
   rows:[
    [T("Мәтін","Текст","Text"),T("Бір карточкада 12 күрделі сөйлем","12 сложных предложений на одной карточке","12 complex sentences on one card"),T("3 жағдаят карточкасы, әрқайсысы 2 қысқа сөйлем (8 сөзге дейін), ірі әріппен; мұғалім оқып береді","3 карточки ситуаций по 2 коротких предложения (до 8 слов), крупным шрифтом; учитель читает","3 situation cards, 2 short sentences each (up to 8 words), large print; the teacher reads them")],
    [T("Қатысу","Участие","Participation"),T("Нұсқаулық бір рет, жылдам","Инструкция один раз, быстро","Instructions once, quickly"),T("Баяу 2 рет, жазбаша карточка және суретті тірек; жұпта біреуі сұрайды, екіншісі көмектеседі","Медленно, дважды, плюс карточка и картинка; в паре один просит, другой помогает","Slowly, twice, plus a card and a picture; in pairs one asks, the other helps")],
    [T("Нәтиже көрсету","Показ результата","Showing the result"),T("Кейбір балаларға тапсырма орнына сурет салу","Некоторым детям — рисование вместо задания","Drawing instead of the task for some children"),T("Барлығына бірдей 3 форма: айту, жазу немесе 4 қадам нөмірленген сурет; критерийлер бірдей","Всем одинаково 3 формы: сказать, написать или нумерованный рисунок; критерии одни","Three forms for everyone: say, write or a numbered drawing; same criteria")]
   ],
   note:T("Жас ерекшелігі (8–9 жас): нақты ойлау, көрнекілік, қимыл, зейін шамамен 10–15 минут. Сондықтан жұмыс 2–5 минуттық бөліктерге бөлінген.","Возраст 8–9 лет: конкретное мышление, наглядность, движение, внимание около 10–15 минут. Поэтому работа разбита на части по 2–5 минут.","Age 8–9: concrete thinking, visuals, movement, attention around 10–15 minutes, so the work is split into 2–5-minute parts.")},
  {k:'list',h:T("Қауіпсіздік және этика","Безопасность и этика","Safety and ethics"),items:[
   T("Тек ойдан шығарылған жағдаяттар; жеке тәжірибені айтқызбаймыз; қателікке жаза жоқ, баллдар сыныпқа жарияланбайды; «Көмек сұрау — батыл әрекет» деп айтамыз.","Только вымышленные ситуации; личный опыт не обсуждаем; за ошибки не наказываем, баллы классу не объявляем; говорим: «Попросить помощи — смелый поступок».","Only made-up situations; no personal stories; no penalty for mistakes, no public scores; we say \"Asking for help is brave\"."),
   T("Қауіпті әрекет орындатылмайды (су төгу тек карточкада); бала қиналса, бақылаушы не көмектесуші рөлін алады; сөйлеуге мәжбүрлемейміз.","Опасные действия не выполняются (вода разливается только на карточке); если ребёнку трудно, он берёт роль наблюдателя или помощника; говорить не заставляем.","No risky actions (the spill is only on a card); a child who struggles can be observer or helper; nobody is forced to speak."),
   T("Тапсырма қағазда: құрылғы мен интернет қажет емес; балалардың жұмысы суретке не бейнеге түсірілмейді; оқушылар ЖИ құралдарын қолданбайды.","Задание на бумаге: устройства и интернет не нужны; работы детей не фотографируются и не снимаются; ученики не используют ИИ.","Paper only: no devices or internet; children's work is not photographed or filmed; pupils don't use AI tools."),
   T("Тоқтату ережесі: бала қолын көтеріп «тоқта» белгісін көрсетсе, жұмыс бірден тоқтайды, мұғалім жеке сөйлеседі.","Правило остановки: если ребёнок показывает жест «стоп», работа сразу прекращается, учитель говорит с ним лично.","Stop rule: if a child raises the \"stop\" sign, the activity stops at once and the teacher talks to them privately.")]},
  {k:'table',h:T("Әдістемелік негіздеме","Методическое обоснование","Rationale"),
   head:T(["Шешім","Ғылыми-әдістемелік негіз"],["Решение","Научно-методическая основа"],["Decision","Research basis"]),
   rows:[
    [T("12 сөйлемді 3 қысқа жағдаятқа бөлу","Разбить 12 предложений на 3 короткие ситуации","Split 12 sentences into 3 short situations"),T("Когнитивті жүктеме теориясы (Sweller, 1988)","Теория когнитивной нагрузки (Sweller, 1988)","Cognitive load theory (Sweller, 1988)")],
    [T("Сөз + сурет + қимыл тірегі","Опора: слово + рисунок + жест","Word + picture + gesture support"),T("Қос кодтау теориясы (Paivio, 1986)","Теория двойного кодирования (Paivio, 1986)","Dual coding theory (Paivio, 1986)")],
    [T("4 қадамдық тірек, кейін оны біртіндеп алу","4-шаговая опора, затем постепенно убирается","A 4-step scaffold, then gradually removed"),T("Scaffolding (Wood, Bruner, Ross, 1976); Выготскийдің жақын даму аймағы","Scaffolding (Wood, Bruner, Ross, 1976); зона ближайшего развития Выготского","Scaffolding (Wood, Bruner, Ross, 1976); Vygotsky's zone of proximal development")],
    [T("Нәтижені көрсетудің үш формасы, мақсат бірдей","Три формы показа результата, цель одна","Three ways to show the result, one aim"),T("Оқытудың әмбебап дизайны, UDL (CAST, 2018)","Универсальный дизайн обучения, UDL (CAST, 2018)","Universal Design for Learning (CAST, 2018)")],
    [T("Мақсат — әдіс — бағалау сәйкестігі","Соответствие цели, метода и оценивания","Aim, method and assessment aligned"),T("Конструктивті сәйкестік (Biggs, 1996)","Конструктивное согласование (Biggs, 1996)","Constructive alignment (Biggs, 1996)")],
    [T("Нақты, әрекетке бағытталған кері байланыс","Конкретная обратная связь, ведущая к действию","Specific, action-oriented feedback"),T("Hattie & Timperley, 2007","Hattie & Timperley, 2007","Hattie & Timperley, 2007")]
   ]},
  {k:'list',h:T("Жетілдіру жоспары","План улучшения","Improvement plan"),
   t:T("Дерек: рубрика баллдары, нұсқауды қайта түсіндіру саны, әр кезеңнің уақыты, шығу карточкасындағы «ең қиын қадам». Шек: оқушылардың кемінде 80%-ы 8–9 балл алады; қайта түсіндіру 1 реттен аспайды; барлық бала жауап береді.","Данные: баллы по рубрике, число повторных объяснений, время этапов, «самый трудный шаг» в карточке выхода. Порог: не менее 80% учеников получают 8–9 баллов; повторное объяснение не больше 1 раза; отвечают все дети.","Evidence: rubric scores, how often instructions are repeated, timing per stage, \"hardest step\" on exit cards. Thresholds: at least 80% score 8–9; instructions repeated no more than once; every child answers."),
   items:[
    T("Көп қате 2-қадамда болса → ересектердің рөл карточкасын қосу.","Много ошибок на шаге 2 → добавить ролевые карточки взрослых.","Many errors at step 2 → add adult role cards."),
    T("Уақыт жетпесе → жаттығу 5→6 минут, түсіндіру 3→2 минут.","Не хватает времени → упражнение 5→6 минут, объяснение 3→2 минуты.","Short on time → practice 5→6 minutes, explanation 3→2 minutes."),
    T("Тірексіз тапсырма қиын болса → тіректі сызбадан сөзге дейін біртіндеп азайту.","Без опоры трудно → постепенно убирать опору: от схемы к словам.","Hard without support → fade the support step by step from picture to words."),
    T("Қайта тексеру: 1 аптадан кейін жаңа жағдаятпен, тірексіз, 3 минуттық тапсырма.","Повторная проверка: через неделю, новая ситуация, без опоры, 3 минуты.","Re-check after a week: a new situation, no support, 3 minutes.")]}
 ]
}
];

/* ---------- render ---------- */
var U=QB.u,t=U.t,L=U.L,esc=U.esc;
var cur=0,slideIx={c2:1,c5:1,c6:1};
function pad(n){return n<10?'0'+n:''+n;}
function cell(x){return x===''?'':esc(typeof x==='string'?x:L(x));}
function block(b,open){
  var h='<details class="cs-blk"'+(open?' open':'')+'><summary>'+esc(L(b.h))+'</summary><div class="cs-in">';
  if(b.t&&b.k!=='quote')h+='<p>'+esc(L(b.t))+'</p>';
  if(b.k==='pairs'){h+='<ul class="cs-pairs">'+b.items.map(function(p){return '<li><span class="cs-prob">'+esc(L(p[0]))+'</span><span class="cs-arr" aria-hidden="true">→</span><span class="cs-fix">'+esc(L(p[1]))+'</span></li>';}).join('')+'</ul>';}
  if((b.k==='list'||b.k==='p')&&b.items){h+='<ul class="cs-list">'+b.items.map(function(x){return '<li>'+esc(L(x))+'</li>';}).join('')+'</ul>';}
  if(b.k==='table'){var hd=L(b.head);
    h+='<div class="cs-tw"><table class="cs-tbl"><thead><tr>'+hd.map(function(x){return '<th>'+esc(x)+'</th>';}).join('')+'</tr></thead><tbody>'+
      b.rows.map(function(r){return '<tr>'+r.map(function(c,i){return '<td'+(hd[i]?' data-h="'+esc(hd[i])+'"':'')+'>'+cell(c)+'</td>';}).join('')+'</tr>';}).join('')+'</tbody></table></div>';}
  if(b.k==='quote'){h+='<blockquote class="cs-q">'+esc(L(b.t))+'</blockquote>';if(b.q)h+='<p class="cs-qq">'+esc(L(b.q))+'</p>';}
  if(b.note)h+='<p class="cs-note">'+esc(L(b.note))+'</p>';
  return h+'</div></details>';
}
function slider(c){
  var i=slideIx[c.id];
  return '<div class="cs-slides" data-cs="'+c.id+'">'+
   '<div class="cs-stage" role="button" tabindex="0" title="⤢"><img src="media/'+c.id+'/'+pad(i)+'.webp" alt="'+esc(t('cs_slide')+' '+i+' / '+c.slides+' — '+L(c.title))+'" loading="lazy" width="1280" height="720"></div>'+
   '<div class="cs-ctl"><button type="button" class="btn sm ghost" data-csnav="-1" aria-label="'+esc(t('cs_prev'))+'">←</button>'+
   '<span class="cs-count">'+t('cs_slide')+' '+i+' / '+c.slides+'</span>'+
   '<button type="button" class="btn sm ghost" data-csnav="1" aria-label="'+esc(t('cs_next'))+'">→</button>'+
   '<a class="btn sm" href="'+c.pdf+'" target="_blank" rel="noopener" data-pdf="'+c.id+'">'+t('cs_pdf')+' ↓</a></div>'+
   '<div class="cs-thumbs" role="list">'+U.range(1,c.slides).map(function(k){return '<button type="button" role="listitem" data-csgo="'+k+'"'+(k===i?' aria-current="true"':'')+' aria-label="'+t('cs_slide')+' '+k+'"><img src="media/'+c.id+'/'+pad(k)+'.webp" alt="" loading="lazy"></button>';}).join('')+'</div></div>';
}
function render(){
  var root=document.getElementById('cases');if(!root)return;
  var tabs='<div class="cs-tabs" role="tablist">'+QB.CASES.map(function(c,i){
    return '<button type="button" role="tab" class="cs-tab" data-csi="'+i+'" aria-selected="'+(i===cur)+'"><span class="cs-emo">'+c.emo+'</span><span class="cs-tn">'+c.n+'-'+t('cs_variant')+'</span><span class="cs-tt">'+esc(L(c.title))+'</span><span class="cs-tm">'+esc(L(c.meta))+'</span>'+(c.video?'<span class="chip">🎬 '+t('cs_vchip')+'</span>':'')+'</button>';}).join('')+'</div>';
  var c=QB.CASES[cur];
  var h='<article class="cs-case" role="tabpanel">'+
    '<header class="cs-head"><p class="eyebrow">'+c.n+'-'+t('cs_variant')+' · '+esc(L(c.meta))+'</p><h3>'+esc(L(c.title))+'</h3><p class="cs-by">'+t('cs_by')+': <b>'+esc(c.authors)+'</b></p></header>'+
    '<div class="cs-cond"><div class="cs-sit"><h4>'+t('cs_sit')+'</h4><p>'+esc(L(c.sit))+'</p></div>'+
    '<div class="cs-tp"><div><h4>🎯 '+t('cs_task')+'</h4><p>'+esc(L(c.task))+'</p></div><div><h4>📦 '+t('cs_prod')+'</h4><p>'+esc(L(c.prod))+'</p></div></div></div>'+
    '<div class="cs-media"><div><h4>🖥️ '+t('cs_slides')+'</h4>'+slider(c)+'</div>'+
    (c.video?'<div class="cs-vid"><h4>🎬 '+t('cs_video')+'</h4><video controls playsinline preload="metadata" poster="'+c.poster+'" src="'+c.video+'"></video><p class="cs-note">'+t('cs_video_p')+'</p></div>':'')+'</div>'+
    '<h4 class="cs-solh">'+t('cs_solution')+'</h4>'+
    c.blocks.map(function(b,i){return block(b,i<2);}).join('')+
    '<div class="cs-ask"><button type="button" class="btn warm" data-ai-open="expert" data-ai-case="'+c.id+'">'+t('cs_ask')+'</button></div>'+
    '</article>';
  var cr='<details class="cs-blk cs-crit"><summary>📋 '+t('cs_crit_h')+'</summary><div class="cs-in"><div class="cs-tw"><table class="cs-tbl"><thead><tr>'+
    L(QB.S.cs_crit_cols).map(function(x){return '<th>'+esc(x)+'</th>';}).join('')+'</tr></thead><tbody>'+
    QB.CRITERIA.map(function(r){var hd=L(QB.S.cs_crit_cols);return '<tr><td data-h="'+esc(hd[0])+'">'+esc(L(r[0]))+'</td><td data-h="'+esc(hd[1])+'">'+r[1]+'</td><td data-h="'+esc(hd[2])+'">'+esc(L(r[2]))+'</td></tr>';}).join('')+
    '<tr class="cs-tot"><td>Σ</td><td>40</td><td></td></tr></tbody></table></div><p class="cs-note">'+t('cs_crit_note')+'</p>'+
    '<h4>'+t('cs_self_h')+'</h4><ul class="cs-check">'+QB.SELFCHECK.map(function(x,i){return '<li><label><input type="checkbox" data-csck="'+i+'"> '+esc(L(x))+'</label></li>';}).join('')+'</ul></div></details>';
  root.innerHTML=tabs+h+cr;
}
QB.casesText=function(id){
  var c=QB.CASES.filter(function(x){return x.id===id;})[0];if(!c)return '';
  var k=QB.LI[QB.lang];function g(x){return typeof x==='string'?x:x[k];}
  var s=g(c.title)+' ('+g(c.meta)+')\n'+t('cs_sit')+': '+g(c.sit)+'\n'+t('cs_task')+': '+g(c.task)+'\n'+t('cs_prod')+': '+g(c.prod)+'\n';
  c.blocks.forEach(function(b){s+='\n## '+g(b.h)+'\n';if(b.t)s+=g(b.t)+'\n';
    (b.items||[]).forEach(function(it){s+='- '+(Array.isArray(it)&&Array.isArray(it[0])?g(it[0])+' → '+g(it[1]):g(it))+'\n';});
    if(b.rows)b.rows.forEach(function(r){s+='| '+r.map(function(x){return x===''?'':g(x);}).join(' | ')+'\n';});
    if(b.k==='quote'&&b.q)s+=g(b.q)+'\n';if(b.note)s+=g(b.note)+'\n';});
  return s;
};
function go(id,delta,abs){
  var c=QB.CASES.filter(function(x){return x.id===id;})[0];
  var i=abs||slideIx[id]+delta;if(i<1)i=c.slides;if(i>c.slides)i=1;slideIx[id]=i;
  var box=document.querySelector('[data-cs="'+id+'"]');if(!box)return;
  var img=box.querySelector('.cs-stage img');img.src='media/'+id+'/'+pad(i)+'.webp';img.alt=t('cs_slide')+' '+i+' / '+c.slides+' — '+L(c.title);
  box.querySelector('.cs-count').textContent=t('cs_slide')+' '+i+' / '+c.slides;
  box.querySelectorAll('[data-csgo]').forEach(function(b){var on=+b.dataset.csgo===i;b.setAttribute('aria-current',on?'true':'false');if(on&&b.scrollIntoView){var p=b.parentNode;p.scrollTo({left:b.offsetLeft-p.clientWidth/2+b.clientWidth/2,behavior:'smooth'});}});
}
document.addEventListener('click',function(e){
  var tb=e.target.closest('[data-csi]');if(tb){cur=+tb.dataset.csi;render();return;}
  var nv=e.target.closest('[data-csnav]');if(nv){go(nv.closest('[data-cs]').dataset.cs,+nv.dataset.csnav);return;}
  var gg=e.target.closest('[data-csgo]');if(gg){go(gg.closest('[data-cs]').dataset.cs,0,+gg.dataset.csgo);return;}
  var pl=e.target.closest('[data-pdf]');if(pl&&QB.saveFile){e.preventDefault();var href=pl.getAttribute('href');
    fetch(href).then(function(r){if(!r.ok)throw 0;return r.blob();}).then(function(b){return QB.saveFile(href.split('/').pop(),b);}).catch(function(){window.open(href,'_blank','noopener');});return;}
  var stg=e.target.closest('.cs-stage');if(stg){var on=!stg.classList.contains('full');stg.classList.toggle('full',on);document.documentElement.classList.toggle('ai-lock',on);return;}
});
document.addEventListener('keydown',function(e){
  var box=e.target.closest&&e.target.closest('[data-cs]');if(!box)return;
  if(e.key==='Escape'){var f=box.querySelector('.cs-stage.full');if(f){f.classList.remove('full');document.documentElement.classList.remove('ai-lock');}return;}
  if(e.key==='ArrowLeft'){go(box.dataset.cs,-1);}else if(e.key==='ArrowRight'){go(box.dataset.cs,1);}
});
/* swipe on the slide */
var sx=null;
document.addEventListener('touchstart',function(e){var s=e.target.closest&&e.target.closest('.cs-stage');sx=s?e.touches[0].clientX:null;},{passive:true});
document.addEventListener('touchend',function(e){if(sx===null)return;var s=e.target.closest&&e.target.closest('[data-cs]');var dx=e.changedTouches[0].clientX-sx;sx=null;if(s&&Math.abs(dx)>40)go(s.dataset.cs,dx<0?1:-1);},{passive:true});
QB.renderCases=render;QB.on('render',render);
QB.openCase=function(id){var i=QB.CASES.map(function(c){return c.id;}).indexOf(id);if(i>=0){cur=i;render();}};
})();
