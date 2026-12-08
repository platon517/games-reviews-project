import { lessons as original, modules } from './lessons.mjs';
import { walkthroughs as guides, extraLinks } from './walkthroughs.mjs';

export { modules };
export const lessons = [];
export const walkthroughs = {};
export const lessonMeta = {};
const byId = Object.fromEntries(original.map(row => [row[0], row]));
const pick = (id, ...positions) => positions.map(i => guides[id].steps[i]);
const S = (title, text, code = '', label = '') => ({ title, text, code, label });
const shell = 'macOS · Terminal';
const format = {
  'Вёрстка': 'Next.js App Router, shadcn/ui и Tailwind. Сначала собираем интерфейс на локальных данных, не вызываем бэкенд.',
  'Интеграция': 'Next.js, HTTP/JSON и TanStack Query. Подключаем один уже свёрстанный блок к API.',
  'Сервер': 'NestJS и TypeScript; Prisma/PostgreSQL для данных, Jest/Supertest для проверки HTTP.',
  'Среда': 'Настройка среды, локальная проверка и воспроизводимый запуск.',
};
function atom(id, source, title, minutes, kind, goal, before, steps, result, troubleshoot, practice, checks) {
  const row = byId[source];
  lessons.push([id, row[1], title, format[kind], goal, steps, checks, source === "catalog" ? [["RAWG: условия и ключ", "https://rawg.io/apidocs"], ["RAWG: методы API", "https://api.rawg.io/docs/"]] : [...(row[7] ?? []), ...(extraLinks[source] ?? [])]]);
  walkthroughs[id] = {goal, before, steps, result, troubleshoot, practice};
  lessonMeta[id] = { minutes, kind };
}
function keep(id, minutes, kind) {
  const row = byId[id];
  lessons.push([...row.slice(0,7), [...(row[7] ?? []), ...(extraLinks[id] ?? [])]]);
  walkthroughs[id] = guides[id];
  lessonMeta[id] = { minutes, kind };
}

keep('repo', 90, 'Среда');
keep('contract', 60, 'Сервер');

atom('bootstrap','bootstrap','NestJS: запустить первый маршрут',75,'Сервер',
  'Один результат: работающий GET /api/health.', 'Из корня приложения; Node.js 22 и npm уже есть.',
  [...pick('bootstrap',0,1), S('Читаем статус','Оставьте сервер работающим в первом Terminal. Во втором сделайте запрос и сравните заголовок со строкой JSON.', 'curl -i http://localhost:3000/api/health',shell)],
  'HTTP 200 и {"status":"ok"}. База данных не нужна.', '404 → проверьте api-префикс; EADDRINUSE → остановите прежний сервер.',
  'Создайте необязательный GET /api/ping, который возвращает {"pong":true}.', ['Проверка через curl: 200 на /api/health, 404 на несуществующем маршруте.']);
atom('nest-test','bootstrap','Supertest: первая автоматическая проверка',75,'Сервер',
  'Один результат: тест маршрута health с запуском Nest в тесте.', 'GET /api/health уже отвечает 200. Базу пока не подключаем.',
  [...pick('bootstrap',3), S('Запускаем отдельно','Supertest управляет тестовым приложением; обычный dev-сервер можно остановить.', 'npm run test:e2e -w apps/api',shell), S('Проверяем, что тест действительно ловит ошибку','На минуту измените .expect(200) на .expect(201), запустите тест и прочитайте ошибку. Верните 200.')],
  'Тест зелёный, при намеренной подмене статуса красный.', 'Если app не закрывается, проверьте await app.close() в afterAll.',
  'Добавьте тест для неизвестного URL.', ['GET /api/health → 200 с точным JSON; неизвестный маршрут → 404.']);
atom('postgres-local','bootstrap','PostgreSQL: запустить локальную базу',75,'Среда',
  'Один результат: Postgres в Compose принимает локальные запросы.', 'Установите и откройте Docker Desktop для Mac.',
  [...pick('bootstrap',2), S('Проверяем подключение','Команда входит в контейнер и запускает SQL SELECT 1.', 'docker compose -f compose.dev.yml exec db psql -U course -d reviews -c "SELECT 1;"',shell), S('Проверяем том','Выполните docker compose -f compose.dev.yml restart db и повторите SELECT. Не используйте down -v: он удаляет том.')],
  'SELECT 1 возвращает одну строку, db остаётся запущенной.', 'Docker daemon недоступен → откройте Docker Desktop; порт занят → проверьте другие контейнеры.',
  'Найдите контейнер и том в интерфейсе Docker Desktop.', ['Готовность: db виден в docker compose ps и SQL отвечает.']);
atom('schema','schema','Prisma: подключить БД и описать таблицы',90,'Сервер',
  'Один результат: проверяемая схема с User, Game и Review. Миграцию применим отдельно.', 'PostgreSQL запущен, DATABASE_URL направлен на локальную базу.',
  [...pick('schema',0,1,2), S('Валидируем без записи','Проверка схемы не создаёт таблиц. Используйте её перед миграцией.', 'cd ~/Documents/game-reviews-app/apps/api\nnpx prisma validate',shell)],
  'Prisma validate проходит, у Review есть две связи и уникальная пара автор–игра.', 'P1012 → проверьте DATABASE_URL, схему и что CLI версии 6.',
  'Объясните, почему локальный id игры не совпадает с id каталога.', ['prisma validate → схема валидна; id, foreign keys и уникальные пары присутствуют в схеме.']);
atom('prisma-migrate','schema','Миграции: создать таблицы на чистой базе',90,'Сервер',
  'Один результат: миграция поднимает три таблицы и ограничивает рейтинг.', 'schema.prisma из прошлого урока проходит validate.',
  [pick('schema',3)[0], S('Создаём отдельную БД для тестов','Выполните из корня. Затем в новом Terminal укажите тестовый DATABASE_URL через export, перейдите в apps/api и запустите npx prisma migrate deploy; проверьте migrate status. Закройте это окно после работы с тестовой БД.', 'docker compose -f compose.dev.yml exec db createdb -U course reviews_test',shell), S('Проверяем ограничение в SQL','В SQL запросе к pg_constraint найдите Review_rating_range. Сохраните migration.sql в Git, чтобы CI применял тот же файл.', 'docker compose -f compose.dev.yml exec db psql -U course -d reviews_test -c "SELECT conname FROM pg_constraint WHERE conname = \'Review_rating_range\';"',shell)],
  'Одна и та же миграция применяется к dev и reviews_test; CHECK виден в тестовой БД.', 'P1001 → проверьте Postgres и порт. Не запускайте reset на базе с нужными данными.',
  'Запустите migrate deploy повторно и убедитесь, что новых изменений нет.', ['На пустой reviews_test: migrate deploy проходит; SQL показывает CHECK рейтинга.']);
atom('prisma-ready','schema','NestJS и Prisma: проверить готовность базы',75,'Сервер',
  'Один результат: GET /api/ready различает рабочую и остановленную БД.', 'Миграция выполнена, GET /api/health уже существует.',
  [...pick('schema',4), S('Добавляем короткую проверку','В контроллер готовности внедрите PrismaService. Для реального запроса используйте параметризованный tagged template Prisma, а не конкатенацию пользовательского ввода.', 'await this.prisma.$queryRaw`SELECT 1`;\nreturn { status: "ready" };','Фрагмент · readiness controller'), S('Останавливаем только БД','Откройте два Terminal. В первом остановите db через compose, во втором вызовите /api/ready и /api/health. После проверки запустите db снова.', 'curl -i http://localhost:3000/api/ready\ncurl -i http://localhost:3000/api/health',shell)],
  'При живой БД ready → 200; без БД ready → 503, но health → 200.', 'Nest не видит PrismaService → проверьте exports PrismaModule и imports в модуле контроллера.',
  'Добавьте e2e или тест контроллера с подменённым PrismaService для 503.', ['Ready → 200 при SELECT 1; при ошибке Prisma → 503 без вывода конфигурации.']);

atom('register','register','Регистрация: принять и проверить поля',75,'Сервер',
  'Один результат: DTO отличает корректное тело формы от неверного.', 'Nest и тестовый setup готовы. Пока не сохраняем пользователей.',
  [...pick('register',0,1), S('Проверяем ввод на макете API','Добавьте @Post("register") и @Body() dto: RegisterDto. Как временный результат отдайте {username: dto.username}; пароль и email не возвращайте. Запрос отправьте с коротким паролем, затем с валидным.', 'curl -i http://localhost:3000/api/auth/register -H "Content-Type: application/json" -d \'{"email":"bad","username":"demo","password":"too-short"}\'',shell)],
  'Невалидный запрос даёт 400, валидный даёт 201 с username. Запись в БД появится дальше.', '401 или 404 вместо 400 → проверьте маршрут и что register не защищён JWT.',
  'Добавьте e2e для лишнего поля, короткого пароля и имени с пробелом.', ['Некорректные данные → 400; корректный DTO без лишних полей принимается.']);
atom('register-save','register','Регистрация: хешировать пароль и сохранить User',90,'Сервер',
  'Один результат: POST /api/auth/register создаёт ровно одного пользователя.', 'RegisterDto работает, PrismaService доступен.',
  [...pick('register',2,3,4)],
  '201 и публичный DTO, повторный email/username даёт 409. Пароль хранится как хеш Argon2id.', '500 при дубле → обработайте P2002. В ответе видно passwordHash → проверьте prisma select.',
  'Проверьте в Studio тестовую запись, затем используйте её для входа.', ['После 201 есть строка User и пароль не равен хешу; 409 при дубликате; в ответе нет хеша.']);

atom('jwt','jwt','Вход: проверить пароль и выдать cookie',90,'Сервер',
  'Один результат: POST /api/auth/login выдаёт HttpOnly cookie успешной сессии.', 'Есть сохранённый пользователь и его пароль. Для упражнения используйте только локальный аккаунт.',
  [...pick('jwt',0,1), S('Проверяем ответ','Повторите JSON регистрации без username, направив его на login. В заголовках ответа найдите Set-Cookie и HttpOnly. Потом измените пароль и проверьте 401.', 'curl -i http://localhost:3000/api/auth/login -H "Origin: http://localhost:3001" -H "Content-Type: application/json" -d \'{"email":"demo@example.test","password":"Local-only-demo-123"}\'',shell)],
  'Верный пароль → 200 и Set-Cookie; неверный или неизвестный email → одинаковый 401.', 'Секрет JWT недоступен → проверьте apps/api/.env и ConfigService.',
  'Добавьте e2e, подтверждающий, что JSON не содержит JWT и хеш.', ['200 и HttpOnly; 401 для неверного пароля; токен отсутствует в JSON.']);
atom('jwt-guard','jwt','Сессия: защитить GET /auth/me',75,'Сервер',
  'Один результат: /auth/me отвечает только с корректной cookie.', 'Успешный вход выдаёт JWT в cookie.',
  [S('Выделяем проверку токена','Создайте JwtCookieGuard. Извлеките строку cookie, проверьте JWT тем же секретом, issuer, audience и алгоритмом HS256. Проверьте тип sub, сохраните только id в request.user; на ошибке возвращайте 401.'), S('Подключаем guard к одному адресу','Добавьте @UseGuards(JwtCookieGuard) на GET /auth/me. Найдите User по request.user.id и выберите id/username без хеша. Если User отсутствует, отвечайте 401.'), ...pick('jwt',4)],
  '/me с cookie → 200; без неё или с испорченным JWT → 401.', 'Токен выдаётся, но не читается → проверьте имя cookie и регистрацию cookieParser.',
  'Подмените один символ тестового JWT и убедитесь, что запрос не проходит.', ['200 для активной сессии; 401 для отсутствующего, испорченного или истёкшего токена.']);
atom('jwt-logout','jwt','Выход и проверка Origin при записи',75,'Сервер',
  'Один результат: сессия завершается, а запросы с чужого сайта не меняют данные.', '/auth/me читает cookie через guard.',
  [S('Очищаем cookie','Добавьте POST /auth/logout, HttpCode(204) и response.clearCookie("access_token", { path: "/" }). В тесте request.agent сохранит и удалит cookie автоматически.'), ...pick('jwt',3), S('Доказываем разницу двух адресов','С одним и тем же тестовым агентом вызовите POST logout с чужим Origin и затем с правильным. После правильного запроса /me должен дать 401.', 'await agent.post("/api/auth/logout").set("Origin", "https://outside.example").expect(403);\nawait agent.post("/api/auth/logout").set("Origin", "http://localhost:3001").expect(204);\nawait agent.get("/api/auth/me").expect(401);','Фрагмент · Supertest, агент уже вошёл')],
  'Неподходящий Origin → 403, logout с нужным Origin очищает cookie.', 'Старая cookie не исчезает → сравните её Path и Domain с параметрами clearCookie.',
  'Проверьте, что GET чтение не требует Origin, а POST без Origin отклоняется.', ['Logout → 204; повторный /me → 401; чужой или отсутствующий Origin на POST → 403.']);

atom('catalog','catalog','Фикстуры: поиск игр без внешнего ключа',75,'Сервер',
  'Один результат: GET /api/catalog/search возвращает тестовые названия и изображения.', 'Nest запускается. В этом уроке сеть каталога не нужна.',
  [S('Делаем одинаковый интерфейс для двух источников','В src/catalog/catalog-provider.ts опишите search(q) и get(externalId). И фикстура, и RAWG будут отдавать одинаковую форму. У поиска описание может быть null: полную карточку читаем отдельным запросом.', 'export type CatalogGame = { externalId: string; title: string; description: string | null; coverUrl: string | null; sourceUrl: string | null };\nexport interface CatalogProvider { search(q: string): Promise<CatalogGame[]>; get(id: string): Promise<CatalogGame | null>; }','Файл · catalog-provider.ts'), S('Подключаем тестовый адаптер','Создайте FixtureCatalogProvider с играми Demo Portal и Demo Quest. Для search примените trim, регистр и includes, для get — find по id. У вымышленных игр sourceUrl=null. Импортируйте модуль в AppModule.'), S('Открываем один маршрут','CatalogController читает @Query("q"); отсутствие, длина <2 или >80 дают 400. Лимит ответа 10, действительные запросы могут вернуть [].', 'curl -i "http://localhost:3000/api/catalog/search?q=Demo"',shell)],
  'Контроллер работает без RAWG_API_KEY и без внешних запросов.', 'Не находится Demo → проверьте, что сравниваете строки без учёта регистра.',
  'Добавьте тест на пустую выдачу и запрос длиной в 1 символ.', ['Тесты: 200 для Demo, пустой массив для неизвестной игры, 400 для неверного q.']);
atom('rawg-search','catalog','RAWG: подключить поиск по названиям',90,'Сервер',
  'Один результат: тот же endpoint ищет реальные игры через RAWG и отдаёт превью.', 'Поиск на фикстурах проходит e2e. Получите ключ в кабинете RAWG; сохраняйте его только в apps/api/.env. Для некоммерческого проекта план и атрибуцию сверяйте с документацией.',
  [S('Собираем серверный запрос','В RawgCatalogProvider используйте фиксированный origin; URLSearchParams экранирует пробелы и спецсимволы. Для подробностей будет другой метод. Не выводите URL с key в логи или ответы.', 'const url = new URL("https://api.rawg.io/api/games");\nurl.search = new URLSearchParams({ key: apiKey, search: q, page_size: "10" }).toString();\nconst res = await fetch(url, { signal: AbortSignal.timeout(4000) });','Фрагмент · RawgCatalogProvider.search'), S('Переводим results в свои поля','id → строковый externalId; name → title; background_image → coverUrl или null. Это изображение для карточки, не гарантированно портретная обложка. description=null для списка. sourceUrl может указывать на https://rawg.io/games/<slug> при валидном slug, иначе на https://rawg.io/. Никогда не отдавайте upstream next, URL запроса или ключ.'), S('Обрабатываем отказ и переключаем режим','Задайте CATALOG_PROVIDER=rawg и RAWG_API_KEY в dev; оставьте fixture в CI. На 401/403, 429 и тайм-аут верните контролируемую 503, логируйте только безопасный код. Кешируйте результаты по нормализованному q короткое время на сервере.'), S('Проверяем без живого ключа','Подмените fetch ответом {results:[{id:1,name:"Demo",slug:"demo",background_image:null}]}, проверьте перевод и query params. Затем подмените ответ на 429.')],
  'Русские и латинские поисковые строки безопасно кодируются. Ответ содержит превью без ключа.', '401/403 → проверьте ключ и активность доступа; 429 → ограничьте запросы; неисправность каталога не должна ломать чтение вашей БД.',
  'Проверьте поиск Portal с вашим ключом и повторите тот же сценарий на fixture.', ['Mock: кодировка, 200 с нормализованными данными, 429/тайм-аут → 503; ключ не раскрывается.']);
atom('rawg-details','catalog','RAWG: получить описание выбранной игры',75,'Сервер',
  'Один результат: адаптер get(externalId) возвращает подробности игры; запись в БД будет в следующем уроке.', 'RAWG-поиск работает. В карточке поиска уже есть числовой внешний id.',
  [S('Запрашиваем детали только после выбора','Не вызывайте N внешних запросов для N результатов. На сервере проверьте числовой id до формирования URL, передайте тот же ключ query-параметром.', 'if (!/^\\d+$/.test(id)) return null;\nconst url = new URL("https://api.rawg.io/api/games/" + id);\nurl.searchParams.set("key", apiKey);','Фрагмент · RawgCatalogProvider.get'), S('Нормализуем результат','Читаем name, description_raw и background_image. Текст description_raw отображаем как текст; если его нет, отдаём null. Не рендерите поле description как HTML. Для sourceUrl используйте безопасную ссылку на RAWG из slug.'), S('Различаем причины ошибок','RAWG 404 → null; тайм-аут, 429 или недоступность → ServiceUnavailableException. Моком проверьте полные и пустые поля, а для 404 не создавайте новую игру. Потом вызовите адаптер в тесте с fixture.')],
  'get отдаёт название, описание, изображение и источник или null для неизвестной игры.', 'Если в карточке нет описания, проверьте, что вызывается /games/:id, а не список /games.',
  'Для ответа без description_raw и картинки проверьте два null.', ['Mock: нормализованные детали; 404 → null; 429/тайм-аут → 503; входной id валидируется.']);
atom('games','games','Импорт: сохранить выбранную игру один раз',90,'Сервер',
  'Один результат: POST /api/games/import создаёт локальную Game или возвращает уже импортированную.', 'Есть JWT, Prisma и CatalogProvider.get.',
  [pick('games',0)[0], S('Сохраняем локальную запись','Переиспользуйте пару provider/externalId из схемы. Для RAWG ставьте provider="rawg", для фикстур "fixture". Добавьте в Game sourceUrl String? отдельной миграцией; переносите sourceUrl из нормализованного ответа RAWG вместе с title, description и coverUrl.', 'const key = { provider, externalId };\nlet game = await prisma.game.findUnique({ where: { provider_externalId: key } });\nif (game) return game;\nconst item = await catalog.get(externalId);\nif (!item) throw new NotFoundException();\nreturn prisma.game.upsert({\n  where: { provider_externalId: key }, update: {},\n  create: { ...key, title: item.title, description: item.description, coverUrl: item.coverUrl, sourceUrl: item.sourceUrl },\n});','Фрагмент · GamesService.import'), S('Подключаем маршрут','POST /api/games/import принимает только externalId, требует cookie и правильный Origin. Публичный GET добавим отдельно. Если параллельный upsert даёт P2002, перечитайте существующую запись, а остальные ошибки пробрасывайте.')],
  'Один внешний id на провайдера даёт ровно одну локальную Game.', 'Неизвестный id → 404; ошибка внешнего сервиса → 503, а не 404.',
  'Проверьте два одинаковых и два параллельных импорта через Supertest.', ['Тесты: гость → 401; неизвестный id → 404; параллельный импорт не дублирует запись.']);
atom('game-read','games','Карточка API: прочитать игру из базы',60,'Сервер',
  'Один результат: публичный GET /api/games/:id не зависит от сети RAWG.', 'Одна игра уже импортирована, сохраните локальный id из ответа.',
  [S('Ищем только по локальному id','Добавьте @Get(":id") в GamesController. GamesService использует prisma.game.findUnique и отдаёт 404 для неизвестного id.'), S('Выбираем поля публичной карточки','Возвращайте id, title, description, coverUrl, sourceUrl. Не вызывайте CatalogProvider ни в контроллере, ни в сервисе чтения.', 'select: { id: true, title: true, description: true, coverUrl: true, sourceUrl: true }','Фрагмент · Prisma findUnique'), S('Проверяем независимость','На fixture вставьте игру, затем настройте mock внешнего каталога так, чтобы он падал. GET по локальному id должен остаться доступным.', 'curl -i http://localhost:3000/api/games/LOCAL_ID',shell)],
  'GET возвращает карточку или 404. При падении каталога уже импортированная игра читается.', '404 при существующей игре → убедитесь, что не подставили внешний RAWG id.',
  'Добавьте тест записи без картинки и описания.', ['200 при валидном локальном id; 404 при неизвестном; 200 без доступного внешнего API.']);
atom('write-review','write-review','Тело отзыва: проверить текст и оценку',60,'Сервер',
  'Один результат: CreateReviewDto отклоняет неверные оценки и пустой текст.', 'Есть ValidationPipe с запретом лишних полей. Пока не пишем в базу.',
  [...pick('write-review',0), S('Проверяем преобразование','Создайте тест DTO через plainToInstance и validate. Не конвертируйте "9" в число автоматически. У текста сначала обрежьте края.'), S('Составляем таблицу тестов','Проверьте минимум три брака и один успешный пример. До следующего урока это не HTTP-тест на сохранение.', 'expect((await validate(plainToInstance(CreateReviewDto, { rating: 9.5, body: "достаточно текста" }))).length).toBeGreaterThan(0);','Фрагмент · Jest')],
  'DTO принимает integer 1–10 и текст после trim.', 'Пробелы проходят → включите transform и проверьте порядок trim и проверки длины.',
  'Добавьте условия на 0, 11, "9", пробельный текст и слишком длинный отзыв.', ['Все невалидные варианты отклонены, корректный DTO принят.']);
atom('review-save','write-review','Запись отзыва: автор, игра и защита от дубля',90,'Сервер',
  'Один результат: POST /api/games/:id/reviews сохраняет один отзыв авторизованного пользователя.', 'DTO, JWT guard и таблица Review готовы.',
  [...pick('write-review',1,2,3)],
  'В базе одна строка с id пользователя из проверенной сессии. Повторный запрос даёт 409.', 'Не доверяйте authorId из запроса; 403 → Origin, 401 → cookie.',
  'Запустите два запроса одновременно и проверьте один 201 и один 409.', ['201 для корректного отзыва; 400 для неверного DTO; 401 гость; 404 игра; 409 дубль.']);
atom('read-review','read-review','Лента API: отдать первые 10 отзывов',75,'Сервер',
  'Один результат: GET /api/reviews отдаёт первую порцию публичных данных.', 'В тестовой БД есть хотя бы два отзыва.',
  [pick('read-review',0)[0], S('Возвращаем публичный объект','Возвращайте {items,nextCursor:null} до урока пагинации. У автора только username, у игры id,title,coverUrl,sourceUrl. Не отдавайте весь объект User.'), S('Проверяем сортировку','Добавьте две записи с разным временем. Для одинакового времени сортируйте по id DESC; это будет важно для курсора.', 'curl -i "http://localhost:3000/api/reviews?limit=10"',shell)],
  'Первый отзыв самый новый, email и пароль отсутствуют.', 'Порядок скачет → проверяйте оба ключа сортировки.',
  'Удалите все тестовые отзывы из выделенной reviews_test и проверьте пустую выдачу.', ['200; items отсортированы; пустая выдача соответствует контракту; нет приватных полей.']);
atom('review-filters','read-review','Профиль и игра: отфильтровать отзывы',90,'Сервер',
  'Один результат: один сервис списков умеет ограничиваться автором или игрой.', 'Лента GET /api/reviews работает без пагинации.',
  [pick('read-review',1)[0], S('Ставим фильтр до выборки','Переиспользуйте общий метод list(filter). Контроллер сначала проверяет существование пользователя или игры; потом передаёт authorId или gameId именно из найденной записи.', 'where: { authorId: user.id }\n// или where: { gameId: game.id }','Фрагмент · Prisma'), S('Делаем публичный профиль','GET /api/users/:username отдаёт только username и разрешённые поля. Создайте фикстуру: два автора, две игры и три пересекающихся отзыва.')],
  'У каждого списка остаются только соответствующие отзывы. Неизвестный ресурс отличается от пустого.',
  'Списки смешались → проверьте, что where задан именно в запросе БД и не потерялся в общем методе.',
  'Проверьте известного автора без отзывов и отсутствующий профиль.', ['200 для существующих; 404 для отсутствующих; ни один отзыв не попадает к чужому автору или игре.']);
atom('review-cursor','read-review','Курсор: подключить вторую порцию отзывов',90,'Сервер',
  'Один результат: один общий список возвращает продолжение без дублей.', 'Лента и фильтры проходят тесты, сортировка createdAt DESC + id DESC уже задана.',
  [...pick('read-review',2,3), S('Проверяем limit до SQL','Преобразуйте query limit: целое от 1 до 30, по умолчанию 10. Для cursor ограничьте длину до декодирования. Невалидные дата или id дают 400.')],
  'Итоговая связка порций не содержит дублей и сохраняет порядок даже при одинаковом createdAt.', 'Повторяется последняя запись первой порции → примените строгое сравнение < по паре createdAt, id.',
  'Убедитесь, что восстановленный cursor не снимает фильтр автора/игры.', ['Два запроса не повторяют id; последняя порция → nextCursor:null; сломанный cursor → 400.']);

atom('web','web','Next.js: запустить UI из shadcn-компонентов',90,'Вёрстка',
  'Один результат: работающий Next и первая карточка из Card и Button.', 'Достаточно Node.js и npm. Бэкенд можно не запускать.',
  [...pick('web',0,1), S('Собираем контрольную страницу','Замените стартовую page.tsx небольшой карточкой, проверьте клавиатурный фокус и расположение на узком экране.', 'import { Card } from "@/components/ui/card";\nimport { Button } from "@/components/ui/button";\n// В JSX: <Card className="p-4"><Button>Начать</Button></Card>','Фрагмент · apps/web/src/app/page.tsx')],
  'localhost:3001 показывает Card и кнопку. Бэкенд и провайдер состояния не нужны.',
  'Ошибка alias → проверьте установку shadcn внутри apps/web и путь @/components.',
  'Измените отступы и проверьте фокус кнопки клавишей Tab.', ['Сборка рендерит хотя бы одну доступную кнопку и не отправляет запросы к /api.']);
atom('web-data','web','HTTP для фронтенда: настроить маршрут /api',75,'Интеграция',
  'Один результат: браузеру доступен Nest через тот же origin, что и Next.', 'Next запущен на 3001, Nest на 3000.',
  [pick('web',2)[0], S('Проверяем обе точки входа','Первый curl идёт прямо в Nest, второй через Next. Ожидаем одинаковый JSON.', 'curl -i http://localhost:3000/api/health\ncurl -i http://localhost:3001/api/health',shell), S('Подключаем QueryClientProvider','Переиспользуйте правило из примера: один браузерный QueryClient создаётся в ClientProviders через useState, на сервере отдельный QueryClient на запрос. Добавьте обёртку в layout. Пока никаких бизнес-запросов. Серверный API_BASE_URL оставьте без NEXT_PUBLIC_.')],
  'GET /api/health через Next отвечает 200. QueryClientProvider подключён.', '502 → проверьте, запущен ли Nest, и перезапустите Next после правки env.',
  'Остановите Nest и убедитесь, что при сбое Next не показывает успешное здоровье.', ['Запрос через 3001 возвращает ответ Nest, переменные сервера не доступны клиенту.']);

const UI = 'Вёрстка';
const API = 'Интеграция';
function front(id, source, title, minutes, kind, before, steps, result, trouble, practice) {
  atom(id, source, title, minutes, kind, result, before, steps, result, trouble, practice,
    [kind === UI ? 'Проверьте экран на 390 и 1280 px, клавиатурный фокус и отсутствие запросов к /api в этом UI-блоке.' : 'Проверьте один успешный и один ошибочный ответ в Network. Остальные блоки не меняйте.']);
}
function local(component, spec) { return S('Собираем ' + component, spec); }
function sample(text, label='Фрагмент · TSX') { return S('Подставляем пример', 'Поместите фрагмент в компонент из предыдущего шага. Проверьте видимый результат прежде, чем двигаться дальше.', text, label); }
function view(text) { return S('Смотрим в браузере', text); }

front('web-auth','web-auth','Вёрстка регистрации: поля и состояния',75,UI,
  'Next и shadcn/ui уже запущены. Выполняйте без Nest.',
  [local('RegisterForm','Создайте src/app/register/page.tsx и компонент формы на Card, Label, Input, Button. Поля email, username и password. Свяжите Label с Input через htmlFor/id.'), sample('<Label htmlFor="register-email">Почта</Label>\n<Input id="register-email" name="email" type="email" autoComplete="email" required />'), view('Нарисуйте три состояния через локальные props или useState: обычное, отправка, 409. До реального POST не меняйте маршрут.')],
  'Форма регистрации визуально готова и открывается без бэкенда.', 'Подпись не фокусирует поле → htmlFor должен совпадать с id.',
  'Только клавиатурой заполните форму и проверьте сообщение об ошибке.');
front('login-ui','web-auth','Вёрстка входа: email и пароль',60,UI,
  'Есть компоненты shadcn; POST пока намеренно не подключён.',
  [local('LoginForm','Создайте src/app/login/page.tsx. Переиспользуйте оболочку Card и отдельные Label/Input/Button. Не копируйте поля регистрации username и повтор пароля.'), sample('<Input id="login-password" name="password" type="password" autoComplete="current-password" required />'), view('Ошибка «Неверная почта или пароль» видна рядом с полями и доступна через role="alert". Нарисуйте pending и disabled.')],
  'Страница входа работает на мок-обработчике, не требует сессии.', 'Форма перезагружает страницу → preventDefault в демонстрационном submit.',
  'Добавьте Link «Создать аккаунт», не изменяя форму регистрации.');
front('register-api-ui','web-auth','Интеграция регистрации: один POST',75,API,
  'Форма регистрации свёрстана, /api/auth/register проверен на бэкенде.',
  [...pick('web-auth',0,1), view('Используйте готовую форму, а не пересоздавайте её. В Network наблюдайте 201 или 409; в onSuccess направляйте на /login.')],
  'Новая регистрация ведёт на /login, 409 остаётся на текущем экране.', 'Проверяйте Content-Type и имена полей в JSON.',
  'Проверьте, что двойной клик не делает два POST, пока первый запрос выполняется.');
front('login-api-ui','web-auth','Интеграция входа: получить cookie через POST',75,API,
  'Форма входа свёрстана, login работает через /api. Шапку подключим позже.',
  [S('Вызываем mutation','Передайте email и password из готовой формы в postJson. На успехе инвалидируйте ["me"] и перейдите на /. Не записывайте токен в Zustand/localStorage.', 'const login = useMutation({ mutationFn: (body: {email:string;password:string}) => postJson("/api/auth/login", body) });','Фрагмент · LoginForm'), S('Различаем ошибки','401 — неверные данные, 403 — проверьте источник запроса, сбой сети — попробуйте позже. Не показывайте пользователю сырой ответ Nest.'), view('Через DevTools → Network проверьте Set-Cookie у 200. После этого GET /api/auth/me в браузере должен отвечать 200.')],
  'Вход работает на уже готовой форме и устанавливает cookie.', 'Запрос ушёл на :3000 напрямую → используйте относительный /api/auth/login.',
  'Попробуйте неверный пароль и убедитесь, что cookie не появилась.');
front('session-ui','web-auth','Интеграция шапки: показать пользователя и выход',75,API,
  'POST login уже работает, UI шапки можно оставить простым.',
  [pick('web-auth',3)[0], sample('const me = useQuery({ queryKey: ["me"], queryFn: loadMe, retry: false });'), view('Сделайте четыре состояния: загрузка, гость, сессия, ошибка. После POST logout удалите приватные query keys, затем перечитайте ["me"].')],
  'Шапка переживает перезагрузку и корректно возвращается в состояние гостя после выхода.', '401 не ошибка сети: в loadMe переведите его в null, для остальных плохих ответов бросайте ошибку.',
  'Проверьте переход гость → вход → обновление страницы → выход.');

front('home','home','Вёрстка главной: сетка последних обзоров',75,UI,
  'Backend можно выключить. Возьмите 2–3 вымышленные игры и обзора.',
  [local('ReviewCard','Card + Badge для оценки, заголовок игры, имя автора, 2–3 строки текста. Не вставляйте чужой HTML. При отсутствии картинки покажите нейтральную заглушку.'), sample('const demoReviews = [{ id: "demo-1", title: "Demo Portal", username: "alex", rating: 8, body: "Первый отзыв курса", coverUrl: null }];','Фрагмент · mock data'), view('Соберите мобильную сетку с одной колонкой и широкую с двумя. Отдельно покажите пустой экран, Skeleton и Alert с локальными флагами.')],
  'Карточку и сетку можно проверить с выключенным Nest.', 'Если обложка деформируется, задайте aspect-ratio и object-cover.',
  'Вставьте длинное название и проверьте, что сетка не ломается.');
front('home-view','home','Вёрстка главной: переключатель сетка / список',60,UI,
  'Сетка ReviewCard уже работает на моках. Zustand будет хранить только режим отображения.',
  [local('ReviewViewToggle','Из двух shadcn Button соберите переключатель. Состояние укажите через aria-pressed; подписи остаются видимыми.'), sample('import { create } from "zustand";\nexport const useView = create<{mode:"grid"|"list"; setMode:(mode:"grid"|"list")=>void}>((set) => ({ mode:"grid", setMode:(mode)=>set({mode}) }));','Файл · src/lib/review-view.ts'), view('В Client Component читайте mode и меняйте только класс сетки, например grid-cols-1 против md:grid-cols-2. Кеш будущего API, сессия и JWT в Zustand не попадают. Режим можно не сохранять после перезагрузки.')],
  'Кнопка меняет расположение тех же карточек без запроса к API.', 'Хук нельзя вызывать из Server Component: поставьте "use client" в компоненте переключателя.',
  'Проверьте aria-pressed и оба режима на узком и широком экранах.');
front('home-ssr','home','Интеграция главной: SSR первой порции',90,API,
  'Сетка ReviewCard готова на моках; GET /api/reviews уже отдаёт первую порцию.',
  [...pick('home',0,1,2), view('На сервере отдавайте первые 10; в клиентском компоненте используйте те же ключ и loader для гидратации. Покажите sourceUrl как активную ссылку RAWG, если карточка использует его данные или изображение. Кнопку следующей страницы пока не подключайте.')],
  'Первая порция реальных отзывов видна в HTML без JavaScript.', 'Пустой исходный HTML → первую порцию должен загрузить Server Component, а не useEffect.',
  'Отключите JS, убедитесь, что карточки остаются читаемыми.');
front('home-more','home','Интеграция главной: загрузить следующую порцию',75,API,
  'Первая порция SSR работает; в БД достаточно отзывов, чтобы nextCursor был строкой.',
  [pick('home',3)[0], sample('getNextPageParam: (last) => last.nextCursor ?? undefined'), view('Нажмите «Загрузить ещё» и проверьте один запрос с cursor. Кнопку выключайте при isFetchingNextPage, скрывайте после последней страницы.')],
  'Следующая порция добавляется без повторов и не ломает SSR первого экрана.', 'Кнопка не появляется → проверьте nextCursor и количество данных.',
  'Кликните быстро дважды и проверьте уникальность id карточек.');
front('search-ui','home','Вёрстка поиска: поле и список превью',75,UI,
  'Шапка и UI-компоненты уже есть. Поиск работает на вымышленных карточках.',
  [local('CatalogSearch','Соберите form из Input с Label и Button, список из компактных Card и Skeleton. Предусмотрите пустую выдачу и ошибку. На превью только название и изображение; описание появится после получения деталей игры.'), sample('<Label htmlFor="game-search">Название игры</Label>\n<Input id="game-search" name="q" minLength={2} maxLength={80} />\n<Button type="submit">Найти</Button>'), view('Проверьте длинное название и картинку null. Нажатие кнопки пока меняет локальный mock, без fetch.')],
  'Поиск и превью готовы к подключению, не зависят от API.', 'Форма перезагружается → добавьте preventDefault.',
  'Сверстайте пустое состояние с предложением изменить запрос.');
front('search-api','home','Интеграция поиска: получать превью RAWG',75,API,
  'Макет поиска готов; Nest GET /api/catalog/search уже проверен. Начните с fixture.',
  [S('Подключаем только GET','При submit обрежьте q, от 2 символов включите useQuery. Запрос идёт в Nest, а не в RAWG. Используйте URLSearchParams или encodeURIComponent для q.', 'const path = "/api/catalog/search?" + new URLSearchParams({ q });\n// Query key: ["catalog", q].'), S('Переключаем состояния','Замените mock на данные запроса. Ошибка → Alert, ожидание → Skeleton, пусто → текст подсказки. Показывайте активную ссылку «Данные RAWG» для выдачи RAWG; не добавляйте фиктивную атрибуцию к fixture.'), view('На TEST fixture проверьте Demo. Затем включите RAWG на бэкенде и попробуйте известную игру. В Network на фронте RAWG_API_KEY отсутствует.')],
  'Реальные результаты отображаются в готовом UI, а секрет остаётся в Nest.', 'Прямой запрос к RAWG с фронта → заменить на свой /api/catalog/search.',
  'Временно отключите Nest и проверьте понятную ошибку.');

front('profile','profile','Вёрстка профиля: шапка и оценённые игры',75,UI,
  'Переиспользуйте ReviewCard. Пока не делайте SSR-запросов и не вызывайте бэкенд.',
  [local('ProfileHeader','Создайте src/app/users/[username]/page.tsx. В zsh папку со скобками заключайте в одинарные кавычки. Отдельно сделайте Avatar, имя, краткую строку и список ReviewCard.'), sample('mkdir -p \'apps/web/src/app/users/[username]\'',shell), view('Передайте список фикстур двух игр и пустой список. Оценка, название и автор должны быть видны без обложки.')],
  'Профиль на моках выглядит законченно для двух и нуля игр.', 'Скобки в Terminal дали ошибку → закавычьте путь.',
  'Проверьте длинный username и отсутствие горизонтального скролла.');
front('profile-data','profile','Интеграция шапки профиля: получить пользователя',60,API,
  'ProfileHeader свёрстан; GET /api/users/:username уже проверен.',
  [pick('profile',1)[0], S('Подменяем только данные шапки','Из SSR-запроса в Nest передайте публичный DTO в ProfileHeader. Локальный mock списка игр не меняйте.'), view('Откройте известного автора и неизвестный путь. Только реальный 404 переводите в notFound().')],
  'Шапка показывает реального автора и различает отсутствие и сбой.', 'Не используйте приватный DTO пользователя, только публичные поля.',
  'Отключите API и проверьте, что сбой не ошибочно показывается как 404.');
front('profile-ssr','profile','Интеграция профиля: SSR списка игр автора',90,API,
  'В шапке реальные данные; сетка ReviewCard готова. GET /api/users/:username/reviews существует.',
  [pick('profile',2)[0], sample('const queryKey = ["reviews", "author", username];','Фрагмент · серверный и клиентский ключ'), view('В исходном HTML должен быть первый отзыв и активная ссылка RAWG у карточки с данными RAWG. Проверьте также автора без обзоров. Кнопка второй порции пока отключена.')],
  'Первая порция игр и оценок читается в HTML каждого автора.', 'Чужой список → включите username в ключ.',
  'Загрузите HTML профилей двух авторов и сравните превью.');
front('profile-more','profile','Интеграция профиля: листать игры автора',60,API,
  'Первая порция SSR готова, API умеет nextCursor.',
  [S('Переиспользуем компонент листания','Возьмите логику Home, но запрос теперь /api/users/<username>/reviews и ключ содержит имя автора.'), sample('const items = query.data?.pages.flatMap((page) => page.items) ?? [];'), view('Сравните cursor и автора в Network. При смене профиля не показывайте старые карточки в качестве новых.')],
  'Следующая порция продолжает список этого автора, без дублей и смешивания.', 'Данные смешались → проверьте и ключ, и URL запроса.',
  'Пройдите до последней страницы и проверьте исчезновение кнопки.');

front('game-page','game-page','Карточка игры 1/7: сверстать шапку на моках',75,UI,
  'Next и shadcn/ui готовы. Моки намеренно заменяют бэкенд.',
  [local('GameHeader','Создайте src/app/games/[id]/page.tsx и отдельный GameHeader из Card, CardHeader и CardContent. Покажите название, обложку и описание. Список отзывов и форму пока не добавляйте.'), sample('const demoGame = { id: "demo", title: "Demo Portal", description: "Демо-описание для вёрстки.", coverUrl: null, sourceUrl: null };','Фрагмент · мок карточки'), view('Откройте /games/demo при выключенном Nest. Задайте изображению размеры, добавьте alt и предусмотрите две заглушки: без картинки и без описания.')],
  'Карточка игры видна на статических данных, без формы и запроса /api.', 'Не подгружается картинка → сначала проверьте заглушку и ограничения ширины.',
  'На 390 px переставьте изображение над описанием, на широком экране расположите рядом.');
front('game-data','game-page','Карточка игры 2/7: подключить название и описание',75,API,
  'GameHeader свёрстан. Импортируйте тестовую игру на бэкенде и запишите её локальный id.',
  [S('Берём параметр маршрута','В Server Component получите id через await params. Запросите GET /api/games/<id> с server-only API_BASE_URL. Только ответ 404 отправляйте в notFound().', 'const { id } = await params;\nconst path = "/api/games/" + encodeURIComponent(id);'), S('Передаём props','Замените demoGame на результат API, не переделывая JSX шапки. При sourceUrl от RAWG покажите активную ссылку «Данные RAWG». У fixture ссылки нет.'), view('Откройте реальные id, отсутствующую игру и игру без картинки. Не запрашивайте отзывы в этом уроке.')],
  'GameHeader показывает название, описание и изображение импортированной игры.', '404 → проверьте, что использован локальный id, а не число из RAWG.',
  'После импорта отключите внешнее API: локальная карточка должна открыться.');
front('game-reviews-ui','game-page','Карточка игры 3/7: сверстать список отзывов',75,UI,
  'Шапка игры готова. Для списка нужны только вымышленные отзывы.',
  [local('GameReviewList','Выведите Card с автором, Badge с оценкой и содержимым как обычный текст. Переиспользуйте ReviewCard, если он допускает режим без повторения названия игры.'), sample('const demoGameReviews = [{ id: "r1", username: "alex", rating: 9, body: "Демонстрационный отзыв" }];','Фрагмент · моки списка'), view('Отдельно примерьте Skeleton, ошибку и «Пока нет отзывов». Для контрольного запуска можно использовать /games/demo, если Nest выключен: временный мок задавайте в компоненте-демо, а не в настоящем loader.')],
  'Список и три состояния готовы отдельно от GET и формы отправки.', 'При переносе HTML из макета не используйте dangerouslySetInnerHTML.',
  'Проверьте комментарий из 3000 символов: он не должен выходить за ширину.');
front('game-reviews-api','game-page','Карточка игры 4/7: подключить чтение отзывов',75,API,
  'Сверстан GameReviewList, GET /api/games/:id/reviews работает.',
  [S('Делаем один клиентский GET','Подключите useQuery с key ["reviews","game",gameId] и относительным URL. Подставьте реальные данные в уже готовый список.', 'const path = "/api/games/" + encodeURIComponent(gameId) + "/reviews";\nconst queryKey = ["reviews", "game", gameId];'), S('Маппим HTTP в видимые состояния','При загрузке показывайте Skeleton, на 200 с [] — пустой список, при ошибке — Alert с повтором. Не маскируйте ошибку пустым ответом.'), view('Откройте две игры подряд. У каждой свой список; новый ключ не наследует чужой кеш.')],
  'Список принимает реальные отзывы. Форма и POST ещё не подключены.', 'Смешались отзывы → проверьте gameId в key и URL.',
  'Испытайте базу с отзывами только у одной из двух игр.');
front('review-form-ui','game-page','Карточка игры 5/7: сверстать форму отзыва',75,UI,
  'В этом уроке не пишем в БД. Нужны shadcn Label, Select либо нативный select, Textarea, Button, Alert.',
  [local('ReviewForm','Добавьте подписи для текста и оценки, варианты от 1 до 10, minlength/maxlength или валидатор. Гостевой вариант формы замените ссылкой на вход. Не подключайте useMutation.'), sample('<Label htmlFor="review-body">Текст отзыва</Label>\n<Textarea id="review-body" name="body" minLength={10} maxLength={3000} required />\n<Button type="submit">Опубликовать</Button>'), view('Используйте временные props для idle/pending/ошибки. При mock submit ничего не записывайте, оставьте поле видимым.')],
  'Готова доступная форма с отдельными гостевым и авторским состояниями.', 'Кнопка нажимается без заполнения → проверьте required и type.',
  'Попробуйте только клавиатурой выбрать оценку и написать текст.');
front('review-form-api','game-page','Карточка игры 6/7: отправить отзыв и обновить списки',90,API,
  'ReviewForm свёрстан и POST /api/games/:id/reviews проходит серверные тесты.',
  [S('Добавляем одну mutation','Готовый onSubmit собирает FormData, приводит rating к Number, отправляет {rating,body}. authorId не отправляйте. Только после 201 очищайте форму.', 'const mutation = useMutation({ mutationFn: (value: {rating: number; body: string}) => postJson("/api/games/" + encodeURIComponent(gameId) + "/reviews", value) });'), S('Разбираем ошибки','401 → предложите войти, 409 → отзыв уже существует, 400 → покажите ошибки полей. Пока pending, кнопка отключена.'), pick('game-page',3)[0], view('Добавьте отзыв и откройте три списка: игра, главная, профиль автора. Новая запись должна быть видна без ручной перезагрузки.')],
  'Форма отправляет ровно один POST, а новый отзыв появляется в трёх списках.', '409 должен остаться ошибкой, не добавляйте вторую карточку оптимистично.',
  'Дважды нажмите кнопку при медленной сети и убедитесь, что второго запроса нет.');
front('catalog-import-ui','game-page','Карточка игры 7/7: связать поиск с импортом',75,API,
  'Работают превью поиска, POST /api/games/import и карточка по локальному id.',
  [pick('game-page',0)[0], sample('onSuccess: (game) => router.push("/games/" + encodeURIComponent(game.id))','Фрагмент · mutation импорта'), view('На fixture выберите игру из поиска, откройте её, вернитесь и повторите. URL должен быть тем же. При 503 оставьте результаты на месте и дайте повторить. Показывайте активные ссылки RAWG во всех блоках, где отображаются его данные или изображения: поиск, игра, лента и профиль.')],
  'Поиск → импорт → карточка открывает локальный id и не создаёт дублей.', 'В URL число из RAWG → используйте id из ответа импорта, не внешний id входного запроса.',
  'Пройдите сценарий с реальным RAWG, затем выключите ключ и проверьте fixture.');

keep('ci', 120, 'Среда');
keep('docker', 120, 'Среда');
keep('vps', 120, 'Среда');
