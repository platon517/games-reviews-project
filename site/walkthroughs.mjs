const s = (title, text, code = '', label = '') => ({title, text, code, label});
const l = (goal, before, steps, result, troubleshoot, practice) => ({goal,before,steps,result,troubleshoot,practice});
export const walkthroughs = {
repo:l('Из пустой папки сделать Git-репозиторий сервиса и отправить первый коммит на GitHub.',
'На Mac откройте Terminal через Spotlight. Вводите по одной строке и нажимайте Return. Символ приглашения вроде % копировать не нужно.',
[
s('Проверяем программы','Git хранит историю файлов, Node.js запускает JavaScript вне браузера, npm устанавливает библиотеки. Нужен Node.js 22: установите его с nodejs.org; если macOS предложит установить Git, подтвердите или выполните xcode-select --install. Откройте Terminal заново.',`git --version
node --version
npm --version`,'macOS · Terminal'),
s('Создаём папку для приложения','Это отдельная папка, не папка сайта с уроками. mkdir создаёт папку, cd переходит в неё, pwd показывает путь. В дальнейшем «из корня» означает из game-reviews-app.',`mkdir -p ~/Documents/game-reviews-app
cd ~/Documents/game-reviews-app
pwd
git init -b main
mkdir -p apps
npm init -y
npm pkg set private=true --json
npm pkg set 'workspaces[0]=apps/*'
printf '22\n' > .node-version`,'macOS · Terminal'),
s('Настраиваем исключения Git','Откройте nano .gitignore, вставьте эти строки. Для записи нажмите Control+O, Return, Control+X. Файлы с точкой скрыты в Finder. .env содержит настройки и секреты, .env.example содержит только шаблон.',`node_modules/
.next/
dist/
coverage/
.DS_Store
.env
.env.*
!.env.example`,'Файл · .gitignore'),
s('Сохраняем первый коммит','git add выбирает файлы, git commit сохраняет снимок. Если Git попросит имя и email, выполните git config user.name "ВАШЕ ИМЯ" и git config user.email "ВАШ EMAIL". Для публичного проекта можно взять noreply-адрес из GitHub Settings → Emails.',`printf '# Game Reviews App\n' > README.md
git add README.md package.json .gitignore .node-version
git commit -m "Initialize app workspace"
git log --oneline -1`,'macOS · Terminal'),
s('Отправляем на GitHub','Создайте на GitHub пустой game-reviews-app без README. Замените YOUR_LOGIN своим логином. Если вход не настроен, установите официальный GitHub CLI, выполните gh auth login и gh auth setup-git. Пароль аккаунта не подходит для HTTPS Git.',`git remote add origin https://github.com/YOUR_LOGIN/game-reviews-app.git
git push -u origin main
git status --short`,'macOS · Terminal'),
], 'На GitHub видны 4 файла. git status --short ничего не выводит.', 'not a git repository → проверьте pwd. remote origin already exists → проверьте git remote -v.', 'Допишите строку в README, закоммитьте и проверьте два коммита в git log.'),
contract:l('Прочитать HTTP-ответ и описать правила MVP.',
'Находитесь в корне приложения. Для примера не нужны NestJS и ключи.',
[
s('Делаем реальный запрос','GET означает «прочитать». curl отправляет запрос, а -i показывает статус и заголовки. Это открытый API GitHub, а не будущий API проекта.',`curl -i https://api.github.com/repos/nestjs/nest`,'macOS · Terminal'),
s('Записываем сценарии','Создайте docs/api.md (mkdir -p docs, затем nano docs/api.md). Гость читает ленту, профиль и игру. Вошедший пользователь оставляет не больше одного отзыва на игру. Список игр в профиле строится из его обзоров.',`GET  /api/reviews
GET  /api/users/:username
GET  /api/users/:username/reviews
GET  /api/games/:id
GET  /api/games/:id/reviews
POST /api/games/:id/reviews`,'Файл · docs/api.md'),
s('Проектируем вход и выход','POST означает «создать». DTO описывает ожидаемую форму данных. Подставьте конкретный id вместо :id. Для будущего запроса оценка должна быть целым числом от 1 до 10, текст — 10–3000 символов после обрезки.',`POST /api/games/game-1/reviews
Content-Type: application/json

{"rating":9,"body":"Это пример текста моего игрового обзора."}`,'Пример · HTTP, пока не запускаем'),
s('Договариваемся об ошибках и списках','В docs/api.md напишите: 201 — создано, 400 — неверные данные, 401 — нужно войти, 404 — игры нет, 409 — такой отзыв уже есть. Список возвращает items и nextCursor. null означает конец списка.',`{"items":[],"nextCursor":null}`,'Пример · JSON'),
], 'В docs/api.md есть маршруты, пример запроса, статусы и формат списка.', 'curl показал много строк? HTTP-статус находится в первой строке, JSON — после пустой строки.', 'Для запросов с рейтингом 11 и с повторным отзывом выберите по одному статусу и объясните выбор.'),
bootstrap:l('Запустить NestJS, первую проверку HTTP и локальный PostgreSQL.',
'Нужен Node 22. Установите Docker Desktop для Mac (выберите Apple silicon или Intel в зависимости от Mac) и запустите приложение. В уроках — Nest 11, CommonJS/Jest.',
[
s('Генерируем Nest-приложение','Запустите из корня. Если CLI спросит модульную систему, выберите CommonJS с Jest. --skip-git не создаёт отдельный репозиторий внутри apps/api.',`npx @nestjs/cli@11 new api --directory apps/api --package-manager npm --skip-git --skip-install
npm install
npm install -w apps/api class-validator class-transformer @nestjs/config
npm run start:dev -w apps/api`,'macOS · Terminal'),
s('Добавляем первый маршрут','В apps/api/src/main.ts перед app.listen добавьте app.setGlobalPrefix("api"). В apps/api/src/app.controller.ts вставьте пример. В другом окне выполните curl -i http://localhost:3000/api/health. Декоратор @Get указывает адрес, Nest отдаёт JS-объект как JSON.',`import { Controller, Get } from '@nestjs/common';
@Controller()
export class AppController {
  @Get('health')
  health() { return { status: 'ok' }; }
}`,'Файл · apps/api/src/app.controller.ts'),
s('Поднимаем базу','Создайте compose.dev.yml в корне и выполните docker compose -f compose.dev.yml up -d. Контейнер запускает PostgreSQL, том хранит данные, порт доступен только с вашего Mac. Примерный пароль только для локальной разработки.',`services:
  db:
    image: postgres:16
    environment:
      POSTGRES_USER: course
      POSTGRES_PASSWORD: local_only
      POSTGRES_DB: reviews
    ports:
      - "127.0.0.1:5432:5432"
    volumes:
      - reviews_data:/var/lib/postgresql/data
volumes:
  reviews_data:`,'Файл · compose.dev.yml'),
s('Проверяем приложение через Supertest','В apps/api/test/app.e2e-spec.ts оставьте создание тестового app из шаблона CLI. До app.init() добавьте такой же префикс api, после тестов закрывайте app. Замените исходный GET / следующим тестом. Замените старые примеры Hello World новым результатом и в unit-тесте.',`it('GET /api/health returns 200', async () => {
  await request(app.getHttpServer()).get('/api/health')
    .expect(200).expect({ status: 'ok' });
});`,'Файл · apps/api/test/app.e2e-spec.ts · фрагмент'),
s('Запускаем проверку','В корне проекта запустите команду ниже. e2e означает проверку через реальный HTTP-вход приложения, а не только вызов отдельной функции.',`npm run test:e2e -w apps/api
docker compose -f compose.dev.yml ps`,'macOS · Terminal'),
], 'curl даёт 200 и {"status":"ok"}, Jest показывает PASS, db запущена.', 'EADDRINUSE → закройте старый Nest через Control+C. Docker daemon недоступен → запустите Docker Desktop. 404 → проверьте префикс api.', 'Замените в тесте 200 на 201, проверьте красный тест и верните ожидаемый статус.'),
schema:l('Создать таблицы User, Game и Review и применить миграцию.',
'PostgreSQL уже запущен. Prisma — библиотека для чтения/записи в БД из TypeScript. Миграция — SQL-файл в Git, воспроизводящий изменение схемы. Примеры закреплены на Prisma 6.',
[
s('Устанавливаем Prisma','Из корня выполните команды. После cd команды Prisma запускайте из apps/api. Если init предложит более новую основную версию, не обновляйтесь посередине курса.',`npm install -D -w apps/api prisma@6
npm install -w apps/api @prisma/client@6
cd apps/api
npx prisma init --datasource-provider postgresql`,'macOS · Terminal'),
s('Подключаем PostgreSQL','В apps/api/.env укажите строку ниже. В .env.example оставьте только шаблон. Если init сгенерировал prisma.config.ts, эта конфигурация курса использует datasource в schema.prisma: удалите только сгенерированный prisma.config.ts в apps/api.',`DATABASE_URL="postgresql://course:local_only@localhost:5432/reviews?schema=public"`,'Файл · apps/api/.env'),
s('Описываем строки и связи','В prisma/schema.prisma вставьте этот файл. @id — главный ключ, @relation связывает строки, @@unique запрещает повтор пары. externalId приходит извне, наш id создаётся отдельно.',`generator client {
  provider = "prisma-client-js"
}
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
model User {
  id           String   @id @default(cuid())
  email        String   @unique
  username     String   @unique
  passwordHash String
  createdAt    DateTime @default(now())
  reviews      Review[]
}
model Game {
  id          String @id @default(cuid())
  provider    String
  externalId  String
  title       String
  description String?
  coverUrl    String?
  reviews     Review[]
  @@unique([provider, externalId])
}
model Review {
  id        String   @id @default(cuid())
  authorId  String
  gameId    String
  rating    Int
  body      String
  createdAt DateTime @default(now())
  author    User     @relation(fields: [authorId], references: [id])
  game      Game     @relation(fields: [gameId], references: [id])
  @@unique([authorId, gameId])
  @@index([createdAt, id])
  @@index([authorId, createdAt, id])
  @@index([gameId, createdAt, id])
}`,'Файл · apps/api/prisma/schema.prisma'),
s('Применяем изменения','Сначала выполните npx prisma migrate dev --name init --create-only. В конец созданного migration.sql добавьте ALTER TABLE "Review" ADD CONSTRAINT "Review_rating_range" CHECK ("rating" BETWEEN 1 AND 10);. После правки выполните команды ниже. Studio открывает таблицы в браузере.',`npx prisma migrate dev
npx prisma generate
npx prisma studio`,'macOS · Terminal, из apps/api'),
s('Подключаем клиент в Nest','Создайте @Injectable() class PrismaService extends PrismaClient, зарегистрируйте и экспортируйте его из PrismaModule. Импортируйте этот модуль там, где нужна БД. ConfigModule.forRoot({ isGlobal: true }) читает .env. Для /api/ready вызовите prisma.$queryRaw с SELECT 1, а при ошибке верните ServiceUnavailableException. /health продолжает проверять только процесс.'),
], 'В Studio видны User, Game и Review. /api/ready даёт 200 при подключении, 503 при остановленной БД.', 'P1001 → проверьте db и порт. P1012 → проверьте DATABASE_URL и схему. Не соглашайтесь на reset для базы с нужными данными.', 'Создайте БД reviews_test (docker compose -f compose.dev.yml exec db createdb -U course reviews_test). Примените миграции к ней по отдельному DATABASE_URL.'),
register:l('Добавить регистрацию и убедиться, что API не раскрывает хеш пароля.',
'Таблица User и PrismaService готовы. Хеш Argon2id необратим: пароль проверяется через verify, а не расшифровывается.',
[
s('Генерируем модуль','Установите argon2. Из apps/api выполните генерацию. В AuthModule импортируйте PrismaModule.',`npm install -w apps/api argon2
cd apps/api
npx nest g module auth
npx nest g controller auth --no-spec
npx nest g service auth`,'macOS · Terminal'),
s('Проверяем вход','Добавьте в main.ts глобальный ValidationPipe из @nestjs/common с whitelist: true и forbidNonWhitelisted: true. Создайте RegisterDto. Пароль не обрезаем: пробелы могут быть его частью.',`import { IsEmail, IsString, Length, Matches, MaxLength } from 'class-validator';
export class RegisterDto {
  @IsEmail() @MaxLength(254) email!: string;
  @IsString() @Length(3, 24) @Matches(/^[a-zA-Z0-9_]+$/) username!: string;
  @IsString() @Length(12, 128) password!: string;
}`,'Файл · apps/api/src/auth/register.dto.ts'),
s('Пишем безопасную запись','Внедрите PrismaService в конструктор AuthService. В register(dto) хешируйте пароль; на Prisma P2002 отвечайте ConflictException, остальные ошибки пробрасывайте. select ограничивает поля ответа.',`const passwordHash = await argon2.hash(dto.password, { type: argon2.argon2id });
return this.prisma.user.create({
  data: { email: dto.email.trim().toLowerCase(),
    username: dto.username.toLowerCase(), passwordHash },
  select: { id: true, username: true },
});`,'AuthService.register · фрагмент'),
s('Вызываем endpoint','В AuthController добавьте @Controller("auth") и @Post("register"). Метод принимает @Body() dto: RegisterDto и вызывает AuthService. На обычном POST Nest отдаёт 201.',`curl -i http://localhost:3000/api/auth/register -H 'Content-Type: application/json' -d '{"email":"demo@example.test","username":"demo","password":"Local-only-demo-123"}'`,'macOS · Terminal'),
s('Пишем e2e','Supertest отправляет валидное тело → 201 и только id/username, второй раз тот же email → 409, а короткий пароль и лишнее поле → 400. Импортируйте общую настройку приложения и запускайте тесты только на reviews_test.'),
], 'curl впервые даёт 201, повторно 409; passwordHash отсутствует в HTTP и не совпадает с паролем в БД.', '400 → проверьте JSON и длину пароля. 500 на дубликате → обработайте P2002.', 'Напишите тест для имени с пробелом и проверьте, что строка пользователя не создана.'),
jwt:l('Войти через email и пароль и прочитать свой профиль по HttpOnly cookie.',
'Регистрация работает. JWT — подписанный пропуск с ограниченным сроком, не хранилище секретов. Браузер отправляет cookie автоматически; HttpOnly запрещает JavaScript читать её.',
[
s('Готовим секрет и парсер cookie','Вставьте результат openssl в JWT_SECRET в apps/api/.env. Зарегистрируйте cookieParser() в main.ts. В AuthModule подключите JwtModule.registerAsync с ConfigService, сроком 15m, issuer game-reviews-api и audience game-reviews-web.',`npm install -w apps/api @nestjs/jwt cookie-parser
npm install -D -w apps/api @types/cookie-parser
openssl rand -base64 48`,'macOS · Terminal'),
s('Подписываем пропуск после проверки пароля','Найдите User по нормализованному email. Если его нет или argon2.verify вернул false, отвечайте одинаковым 401. Через @Res({ passthrough: true }) выставьте cookie; добавьте @HttpCode(200). В ответе достаточно username.',`const token = await this.jwt.signAsync({ sub: user.id });
response.cookie('access_token', token, {
  httpOnly: true, sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/', maxAge: 15 * 60 * 1000,
});`,'POST /api/auth/login · фрагмент'),
s('Добавляем guard и выход','В JwtCookieGuard берите request.cookies.access_token; проверяйте verifyAsync с теми же issuer, audience и HS256. При неуспехе 401, при успехе запишите sub в request.user.id. GET /auth/me использует guard и отдаёт username. POST /auth/logout очищает cookie с тем же Path.'),
s('Проверяем источник записывающих запросов','Для cookie-based POST/PATCH/DELETE сравните Origin с PUBLIC_ORIGIN. В dev поставьте http://localhost:3001, на VPS — HTTPS адрес. Неизвестный или отсутствующий Origin отклоняется. Ограничьте попытки логина, не логируйте пароли и токены.'),
s('Читаем профиль с cookie','-c сохраняет cookie, -b подставляет её. Используйте тестового пользователя из прошлого урока. Для e2e создайте отдельный request.agent приложения.',`COOKIE_FILE=$(mktemp)
curl -i -c "$COOKIE_FILE" http://localhost:3000/api/auth/login -H 'Origin: http://localhost:3001' -H 'Content-Type: application/json' -d '{"email":"demo@example.test","password":"Local-only-demo-123"}'
curl -i -b "$COOKIE_FILE" http://localhost:3000/api/auth/me
rm "$COOKIE_FILE"`,'macOS · Terminal'),
], 'Вход → 200 и HttpOnly cookie; /me с cookie → 200, без неё → 401. После logout cookie исчезает, но ранее скопированный токен сам не отзывается.', '403 → сравните Origin и PUBLIC_ORIGIN буквально. 401 с cookie → проверьте имя, срок и параметры подписи.', 'Добавьте тесты на неверный пароль, истёкший JWT, чужой Origin и выход.'),
catalog:l('Найти игру по названию через свой API и получить описание и URL обложки.',
'Для начала ключ не нужен. Наш Nest API подключится к каталогу через адаптер: одну и ту же функцию сможет реализовать фикстура или IGDB. Steam не используем.',
[
s('Сначала возвращаем тестовую игру','В apps/api/src/catalog создайте catalog-provider.ts. Интерфейс специально повторяет форму, удобную нашему приложению, а не формат IGDB. Создайте FixtureCatalogProvider с массивом из 2–3 игр. search сравнивает title.toLowerCase() с query, get ищет externalId.',`export type CatalogGame = {
  externalId: string; title: string;
  description: string | null; coverUrl: string | null;
};
export interface CatalogProvider {
  search(query: string): Promise<CatalogGame[]>;
  get(externalId: string): Promise<CatalogGame | null>;
}`,'Файл · catalog-provider.ts'),
s('Открываем поиск','Создайте CatalogModule, CatalogService и CatalogController. Через токен провайдера и useClass подключите фикстуру. В controller @Get("search") читайте q через @Query("q"), обрезайте края. Разрешите от 2 до 80 символов; пока ограничьте запрос буквами, цифрами, пробелом и дефисом. Возвращайте первые 10 результатов.',`curl -i 'http://localhost:3000/api/catalog/search?q=Demo'`,'macOS · Terminal'),
s('Подключаем настоящий IGDB','По инструкции IGDB зарегистрируйте confidential app в Twitch Developer Console. В .env: IGDB_CLIENT_ID и IGDB_CLIENT_SECRET. Обменяйте их на токен через POST https://id.twitch.tv/oauth2/token с grant_type=client_credentials. Обрабатывайте !response.ok, не логируйте тело с секретами; держите токен на сервере до expires_in минус 60 секунд.',`POST https://api.igdb.com/v4/games
Client-ID: <app client id>
Authorization: Bearer <app token>

fields id,name,summary,cover.image_id; search "Portal"; limit 10;`,'Пример запроса из Nest, не из браузера'),
s('Переводим ответ в наш формат','id → String(id), name → title, summary может отсутствовать. Для cover.image_id стройте https://images.igdb.com/igdb/image/upload/t_cover_big/IMAGE_ID.jpg; если поля нет, отдавайте null. Для get используйте where id = … и limit 1, сначала проверьте, что id состоит только из цифр. Ограничьте время fetch через AbortSignal.timeout(4000); 429 и недоступность переводите в понятную 503. Кешируйте результаты по запросу и не превышайте лимиты IGDB.'),
s('Тестируем отдельно от внешней сети','Храните CATALOG_PROVIDER=fixture для CI. В тестах клиента IGDB подменяйте fetch: задайте ответ без cover, затем 429 и тайм-аут. Проверьте, что сервер не отдаёт ключ или токен. Для доступности уроков реальные ключи не обязательны.'),
], 'Поиск Demo возвращает фикстуру. После выбора IGDB поиск Portal возвращает имя, описание (или null) и URL обложки (или null).', '401 от IGDB → проверьте Client-ID и Bearer; браузерная ошибка CORS → перенесите вызов IGDB в Nest; пусто на фикстуре → проверьте регистр/название.', 'Добавьте тест на q длиной один символ (400), поиск без совпадений (200 и []) и результат без картинки.'),
games:l('Добавить найденную игру в нашу БД и получить карточку по локальному id.',
'Умеете искать через CatalogProvider и входить. Пользователь не обязан знать id внешнего каталога; список хранит внешний id, а отзывы используют наш.',
[
s('Создаём модуль игр','В apps/api выполните npx nest g module games, npx nest g service games, npx nest g controller games. Импортируйте CatalogModule, PrismaModule и нужный AuthModule. Опишите ImportGameDto с externalId как строкой, ограничьте длину; проверьте формат в выбранном адаптере.'),
s('Сначала ищем у себя','В методе импортирования найдите запись findUnique по provider_externalId. Если есть, сразу отдайте её. Иначе получите CatalogGame у провайдера, при null ответьте NotFoundException; затем создайте строку. Ключ provider не берите из HTTP-запроса.',`const key = { provider, externalId };
const previous = await prisma.game.findUnique({ where: { provider_externalId: key } });
if (previous) return previous;
const game = await catalog.get(externalId);
if (!game) throw new NotFoundException('Игра не найдена');
return prisma.game.upsert({
  where: { provider_externalId: key },
  create: { ...key, title: game.title,
    description: game.description, coverUrl: game.coverUrl },
  update: {},
});`,'GamesService · основной алгоритм'),
s('Делаем два маршрута','POST /api/games/import защищён guard и Origin-проверкой, принимает {"externalId":"demo-1"}. GET /api/games/:id открыт. Для GET используйте findUnique по локальному id, 404 если пусто. Отдавайте id, title, description, coverUrl; не используйте IGDB при чтении из БД.'),
s('Проверяем дубликаты и чтение','В e2e войдите через request.agent и используйте Origin. Отправьте два импорта одной игры; ответы должны указывать на одну строку Game. Если ваш Prisma upsert сталкивается с P2002 при параллельных вызовах, перехватите конфликт и перечитайте строку. GET должен работать при недоступном IGDB.'),
], 'POST от гостя даёт 401; вошедший получает локальный id. GET /api/games/<id> отдаёт карточку.', 'Ищете по id из IGDB, а GET отвечает 404? Для GET нужен id из ответа импорта, не externalId.', 'Проверьте неизвестный externalId (404) и два параллельных импорта (одна строка).'),
'write-review':l('Сохранить текст и оценку от вошедшего пользователя для одной игры.',
'Нужны User, Game, JWT guard. Автор приходит из проверенного токена, а не из поля формы.',
[
s('Проверяем тело','Создайте CreateReviewDto. @Transform меняет строку до проверки длины. В глобальном ValidationPipe задайте transform: true и forbidNonWhitelisted: true, не превращайте строку "9" в число неявно.',`import { Transform } from 'class-transformer';
import { IsInt, IsString, Length, Min, Max } from 'class-validator';
export class CreateReviewDto {
  @IsInt() @Min(1) @Max(10) rating!: number;
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString() @Length(10, 3000) body!: string;
}`,'Файл · reviews/create-review.dto.ts'),
s('Создаём маршрут','В ReviewsController используйте @Controller("games/:id/reviews") и @Post(); добавьте JwtCookieGuard. Из @Param("id") берите gameId, из @Req() — req.user.id. Проверьте игру через findUnique и верните 404, если нет.'),
s('Пишем в БД','Вставьте фрагмент после проверки. Обработайте P2002 как ConflictException: уникальная пара authorId/gameId запрещает второй отзыв даже если два запроса пришли вместе. Текст сохраняйте и показывайте как текст, не HTML.',`return prisma.review.create({
  data: { gameId, authorId: req.user.id, rating: dto.rating, body: dto.body },
  select: { id: true, rating: true, body: true, createdAt: true },
});`,'ReviewsService · запись, authorId передайте из контроллера'),
s('Проверяем request.agent','Войдите агентом Supertest, при POST установите Origin и отправьте .send({ rating: 9, body: "Это мой тестовый отзыв." }). Ожидайте 201. Повторите тот же запрос → 409; тот же POST без сессии → 401. Проверка результата в БД подтверждает авторство.'),
], 'Сохранена ровно одна строка Review, автор соответствует сессии.', '400 → проверьте числовой rating, длину текста и Content-Type. 403 → проверяйте Origin. Нельзя передавать authorId в JSON.', 'Добавьте 400 для rating 0/11/9.5 и 404 для отсутствующей игры.'),
'read-review':l('Выдать новые отзывы, отдельный список автора и отдельный список игры.',
'В базе есть отзывы. Пагинация выдаёт небольшие порции. Курсор — закладка после последнего элемента, а не номер страницы.',
[
s('Начинаем без курсора','Для GET /api/reviews временно сделайте prisma.review.findMany с take: 10, orderBy: [{createdAt:"desc"},{id:"desc"}] и select только публичных полей. Нужны id, rating, body, createdAt, author.username и game.id/title/coverUrl. Вставьте JSON в docs/api.md.'),
s('Добавляем одну реализацию для трёх списков','В общий метод передайте filter: {} для ленты, {authorId} для пользователя, {gameId} для игры. Узнайте id автора по username. Для GET /api/users/:username выберите username и createdAt, не email. Возвращайте 404 для неизвестного автора или игры, а для существующего без отзывов — пустой список.'),
s('Читаем порцию после курсора','Кодируйте JSON {createdAt,id} через Buffer.toString("base64url"). На входе декодируйте, проверьте типы и корректность даты; на ошибке 400. Для экрана берите 10, из БД 11, затем обрезайте до 10; nextCursor берите из последней отправленной строки, только если пришло 11.',`const after = cursor ? { OR: [
  { createdAt: { lt: cursor.createdAt } },
  { createdAt: cursor.createdAt, id: { lt: cursor.id } },
]} : {};
const rows = await prisma.review.findMany({
  where: { AND: [filter, after] },
  orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
  take: limit + 1, select: publicReviewSelect,
});`,'Фрагмент · createdAt в cursor здесь уже Date'),
s('Проверяем на нескольких строках','Создайте в тестовой БД минимум 3 отзыва, в том числе два с одинаковым createdAt. Запросите limit=2, возьмите nextCursor и сделайте второй запрос. Объединённые id уникальны и отсортированы. Проверьте оба фильтра.'),
], 'Три GET-маршрута возвращают {items,nextCursor}; нет дубликатов между страницами и секретов в ответе.', 'Следующая страница повторяет запись → сравнивайте оба поля через <, не <=. Не возвращайте полный User через include: {author:true}.', 'Проверьте неверный курсор → 400, неизвестный username → 404, существующий без обзоров → пустые items.'),
web:l('Поднять Next.js на порту 3001 и создать первую карточку на shadcn/ui.',
'Nest работает на localhost:3000. React-компонент — функция возвращающая интерфейс; Next App Router создаёт маршруты из папок. В курсе используем Next 16.',
[
s('Создаём приложение','Из корня. Выбираем TypeScript, App Router, Tailwind, src и npm. Если CLI поищет несколько lockfile, держите один корневой package-lock.json. Не создавайте отдельный Git в apps/web. Сервер запустим после установки пакетов.',`npx create-next-app@16 apps/web --ts --eslint --tailwind --src-dir --app --use-npm --yes --disable-git --skip-install
npm install
npm install -w apps/web @tanstack/react-query zustand`,'macOS · Terminal'),
s('Добавляем компоненты','Перейдите в apps/web и запустите shadcn. Сохраните обычный alias @/*. CLI копирует исходники компонентов в проект. В src/app/page.tsx попробуйте Button из @/components/ui/button и Card из @/components/ui/card.',`cd apps/web
npx shadcn@latest init
npx shadcn@latest add button card input label alert skeleton
npm run dev -- --port 3001`,'macOS · Terminal'),
s('Связываем порты','В apps/web/.env.local задайте API_BASE_URL=http://127.0.0.1:3000. В next.config.ts на dev добавьте rewrite: браузер обращается к /api/… на 3001, а Next пересылает в Nest; для VPS это позже сделает Caddy. API_BASE_URL не должен иметь NEXT_PUBLIC_ префикс.',`async rewrites() {
  if (process.env.NODE_ENV !== 'development') return [];
  return [{
    source: '/api/:path*',
    destination: 'http://127.0.0.1:3000/api/:path*',
  }];
}`,'Фрагмент · объект next.config.ts'),
s('Разделяем состояния','В ClientProviders используйте QueryClientProvider и один браузерный QueryClient через useState. Для каждого серверного запроса создадим отдельный клиент. Zustand хранит только переключатель вида сетка/список; API, пароли и токен туда не кладём. Оберните children в providers через src/app/layout.tsx.'),
], 'На localhost:3001 видна карточка с кнопкой; curl http://localhost:3001/api/health возвращает JSON от Nest.', '502/ECONNREFUSED → запустите Nest на 3000. Ошибка @/components → проверьте alias и что shadcn запустили внутри apps/web.', 'Переключите вид списка через Zustand. Пройдите форму клавишей Tab и проверьте видимый фокус.'),
'web-auth':l('Создать /register и /login и менять шапку после входа.',
'Nest работает на 3000, Next на 3001; /api/health через Next возвращает JSON.',
[
s('Пишем общий HTTP-запрос','Создайте apps/web/src/lib/api.ts. fetch не считает 400 сетевой ошибкой, поэтому проверяем res.ok. Браузер не должен читать HttpOnly cookie: он подставляет её сам.',`export async function postJson(path: string, payload: unknown) {
  const res = await fetch(path, {
    method: 'POST', credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res;
}`,'Файл · src/lib/api.ts'),
s('Рисуем регистрацию','Создайте src/app/register/page.tsx с "use client". Сделайте form с подписанными полями email, username и password. В onSubmit вызовите preventDefault(), соберите FormData и передайте в useMutation. При isPending отключайте кнопку, при 409 пишите, что email или имя заняты.',`const register = useMutation({
  mutationFn: (data: {email: string; username: string; password: string}) =>
    postJson('/api/auth/register', data),
  onSuccess: () => router.push('/login'),
});`,'Фрагмент · register/page.tsx'),
s('Рисуем вход','В src/app/login/page.tsx оставьте email/password и замените адрес на /api/auth/login. При успехе инвалидируйте ["me"] и перейдите на /. Для неверных данных покажите ошибку рядом с формой. Для паролей регистрации поставьте autocomplete new-password, для входа current-password.'),
s('Добавляем состояние сессии','Header вызывает GET /api/auth/me через useQuery: 401 значит гость, сеть недоступна — отдельное сообщение. Кнопка выхода отправляет POST /api/auth/logout и очищает ключи приватных данных.'),
], 'Регистрация → вход → перезагрузка → выход. Шапка отражает состояние сессии.', '403 → сравните PUBLIC_ORIGIN с http://localhost:3001. Форма сразу перезагружается → preventDefault().', 'Пройдите поля с Tab и отправьте неправильный пароль клавишей Enter.'),
home:l('Показать первый отзыв уже в HTML, а следующие порции загружать по кнопке.',
'API возвращает {items,nextCursor}. SSR — построение HTML на сервере. HydrationBoundary передаёт браузеру данные, которые сервер уже получил.',
[
s('Сначала выводим один отзыв','В src/app/page.tsx без "use client" сделайте fetch на API_BASE_URL + "/api/reviews?limit=10" с cache: "no-store". Покажите items[0]?.body, для пустого списка выведите сообщение. В браузере откройте исходный код страницы и найдите текст тестового отзыва.'),
s('Пишем общую функцию','В loadFeed(base,pageParam) соберите query через URLSearchParams: limit=10, cursor только при наличии. На сервере base равен API_BASE_URL, в браузере пустой строке. Проверьте res.ok. У результата тип {items: ReviewCardData[]; nextCursor: string | null}.'),
s('Предзагружаем на сервере','В page.tsx создайте QueryClient внутри запроса, а не общий экземпляр для всех посетителей. Импортируйте QueryClient, dehydrate и HydrationBoundary из @tanstack/react-query. ReviewFeed — клиентский компонент, который сделаем на следующем шаге.',`const qc = new QueryClient();
await qc.fetchInfiniteQuery({
  queryKey: ['reviews','feed'],
  initialPageParam: null as string | null,
  queryFn: ({pageParam}) => loadFeed(serverBase, pageParam),
  getNextPageParam: (last) => last.nextCursor ?? undefined,
});
return <HydrationBoundary state={dehydrate(qc)}>
  <ReviewFeed />
</HydrationBoundary>;`,'Фрагмент · src/app/page.tsx'),
s('Добавляем кнопки','В ReviewFeed используйте useInfiniteQuery с тем же ключом, initialPageParam и getNextPageParam; укажите staleTime: 60_000. Выведите data.pages.flatMap(page => page.items). «Загрузить ещё» вызывает fetchNextPage(), кнопка выключена при isFetchingNextPage и скрыта без hasNextPage.'),
s('Подключаем поиск','Рядом добавьте форму q и кнопку «Найти». Запрос /api/catalog/search запускается через useQuery с ключом ["catalog",q] только после отправки непустой строки от 2 символов. Покажите загрузку, ошибку и отсутствие совпадений.'),
], 'Первый отзыв есть в HTML без JS. Кнопка добавляет отзывы без дублей, поиск показывает фикстуру.', 'Серверный HTML пуст → не переносите первый fetch в useEffect. Мгновенный повтор запроса → проверьте общий ключ и staleTime.', 'Отключите JavaScript и перезагрузите главную. Первый отзыв остаётся на экране.'),
profile:l('Сделать профиль: первая порция игр и оценок видна до загрузки JavaScript.',
'Есть лента с SSR и GET /api/users/:username. Список игр автора состоит из игр, на которые он уже оставил отзыв.',
[
s('Создаём маршрут','В квадратных скобках — параметр Next. В zsh заключайте путь в кавычки, иначе скобки трактуются как шаблон.',`mkdir -p 'apps/web/src/app/users/[username]'`,'macOS · Terminal, из корня'),
s('Читаем имя и HTTP-результат','В page.tsx используйте await params. Сначала получите профиль; 404 преобразуйте в notFound(), сбой сети оставьте ошибкой. Не используйте email пользователя в интерфейсе.',`export default async function ProfilePage(
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params;
  const path = '/api/users/' + encodeURIComponent(username);
  // Загрузите профиль по path и отзывы по path + '/reviews'.
}`,'Фрагмент · users/[username]/page.tsx'),
s('Предзагружаем первую порцию','Примените паттерн предыдущего урока: Promise.all для профиля и fetchInfiniteQuery, ключ ["reviews","author",username], отдельный QueryClient на сервере. В клиентском списке — тот же ключ и relative path, следующие порции по кнопке.'),
s('Показываем карточки и исключения','Выведите имя автора, название игры, оценку и текст. Link на /games/<локальный-id>. Если отзывов нет, пишите «Пока нет обзоров». Не используйте прежний список другого автора во время загрузки.'),
], 'Профиль и первый обзор видны в HTML; отсутствующий профиль → 404, пустой профиль → сообщение.', 'zsh: no matches found → закавычьте путь. Перепутались авторы → добавьте username в query key.', 'Откройте два разных профиля и сравните первую страницу и пагинацию.'),
'game-page':l('Отобразить карточку игры и опубликовать отзыв с проверкой формы.',
'Работают поиск, /api/games/import и POST отзывов. Из каталога приходит внешний id, на карточке нужен локальный.',
[
s('Открываем игру из поиска','Гостю покажите название, описание и обложку в превью. Вошедший нажимает «Открыть игру»: mutation отправляет externalId в /api/games/import, затем router.push с id из ответа. При сбое оставьте результат поиска и покажите ошибку.'),
s('Создаём экран','Создайте src/app/games/[id]/page.tsx (в Terminal путь со скобками в кавычках). Возьмите id через await params. На сервере получите /api/games/<id>, 404 через notFound(). Выведите title, description или «Нет описания», обложку с alt или заглушку.'),
s('Пишем форму','Загрузите список /api/games/<id>/reviews с ключом ["reviews","game",gameId]. Гость видит ссылку входа. Форма имеет Label, select 1–10 и textarea. При submit преобразуйте select через Number(), отправьте только rating и body. Покажите 409 вместо дубликата. Текст рендерится как текст, не HTML.'),
s('Обновляем данные после записи','После 201 сбросьте поля, инвалидируйте три ключа. Тогда лента, профиль и карточка прочитают свежие данные. username получен из /me и нужен только для ключа кеша.',`await Promise.all([
  queryClient.invalidateQueries({ queryKey: ['reviews','game',gameId] }),
  queryClient.invalidateQueries({ queryKey: ['reviews','feed'] }),
  queryClient.invalidateQueries({ queryKey: ['reviews','author',username] }),
]);`,'Фрагмент · onSuccess формы'),
], 'Поиск → импорт → игра → отзыв. Отзыв появляется во всех трёх списках.', '404 → используйте id из импорта; 400 → числовой рейтинг и достаточная длина; 409 → обзор уже есть.', 'Пройдите путь гостем и автором, затем попробуйте отправить обзор второй раз.'),
ci:l('Запустить проверки GitHub Actions на чистой PostgreSQL без ключей IGDB.',
'CI — отдельный компьютер. На нём нет вашей БД и .env; зависимости и схема должны восстанавливаться из Git.',
[
s('Повторяем команды локально','Укажите тестовый DATABASE_URL и CATALOG_PROVIDER=fixture в тестовой среде; никогда не направляйте e2e в dev или production. Node 22 и корневой package-lock нужны всем.',`npm ci
npm run test -w apps/api -- --runInBand
npm run test:e2e -w apps/api -- --runInBand
npm run build -w apps/api
npm run build -w apps/web`,'macOS · Terminal'),
s('Создаём workflow','В репозитории приложения создайте .github/workflows/ci.yml. Для линта используйте проверяющий скрипт, который не переписывает файлы, либо добавьте команды eslint . в каждом workspace. Если env приложения ожидает другие имена, синхронизируйте их перед отправкой.',`name: App CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    env:
      DATABASE_URL: postgresql://course:test_only@localhost:5432/reviews_test
      CATALOG_PROVIDER: fixture
      JWT_SECRET: fake-ci-secret-only-never-use-in-prod
      PUBLIC_ORIGIN: http://localhost:3001
    services:
      db:
        image: postgres:16
        env:
          POSTGRES_USER: course
          POSTGRES_PASSWORD: test_only
          POSTGRES_DB: reviews_test
        ports: ["5432:5432"]
        options: >-
          --health-cmd "pg_isready -U course -d reviews_test"
          --health-interval 5s --health-timeout 5s --health-retries 10
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
          cache: npm
      - run: npm ci
      - run: npx prisma generate && npx prisma migrate deploy
        working-directory: apps/api
      - run: npm run test -w apps/api -- --runInBand
      - run: npm run test:e2e -w apps/api -- --runInBand
      - run: npm run build -w apps/api
      - run: npm run build -w apps/web`,'Файл · .github/workflows/ci.yml'),
s('Добавляем сквозной сценарий','Supertest: зарегистрируйтесь → войдите → импортируйте фикстуру → создайте обзор → найдите его в трёх GET. Проверьте 409 на повтор. Для интерфейса отдельно проверьте HTML главной и профиля без JS.'),
s('Читаем отчёт','Отправьте коммит, откройте GitHub → Actions → App CI. Откройте первый красный шаг, прочитайте конкретную команду и повторите её локально. Не добавляйте production-секреты для исправления тестов.'),
], 'Тесты и сборка проходят при пустой PostgreSQL в CI.', 'npm ci → проверьте lockfile; Prisma Client не создан → prisma generate в apps/api; база недоступна → healthcheck и DATABASE_URL.', 'Поломайте один тест на отдельной ветке, убедитесь, что CI красный, и исправьте его.'),
docker:l('Собрать образы и поднять сервис с БД через Compose на Mac.',
'Образ — пакет кода и зависимостей, контейнер — запущенный образ, том — данные вне контейнера. Сначала проверим локально.',
[
s('Готовим контекст','В корне создайте .dockerignore. Docker build читает корень monorepo: корневые package*.json и manifests обоих workspace должны попасть в сборку, но не секреты.',`.git
**/node_modules
**/.next
**/dist
**/.env*`,'Файл · .dockerignore'),
s('Собираем Nest','В Dockerfile.api начните FROM node:22-bookworm-slim AS build, добавьте openssl и WORKDIR /app, COPY . . и RUN npm ci. Из apps/api запустите npx prisma generate, из корня npm run build -w apps/api. Для MVP разделите build на этап migrate (из apps/api CMD npx prisma migrate deploy) и runtime (процесс запускает dist/main.js от node). Точный путь main.js проверьте через find apps/api/dist -name main.js.'),
s('Сравниваем с минимальным Dockerfile API','Скопируйте этот пример в Dockerfile.api и проверьте путь build. Этап migrate выберет Compose. CONFIG и Prisma берут DATABASE_URL из контейнера только в момент запуска.',`FROM node:22-bookworm-slim AS build
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY . .
RUN npm ci
RUN cd apps/api && npx prisma generate
RUN npm run build -w apps/api

FROM build AS migrate
WORKDIR /app/apps/api
USER node
CMD ["npx", "prisma", "migrate", "deploy"]

FROM build AS runtime
ENV NODE_ENV=production
USER node
CMD ["node", "apps/api/dist/main.js"]`,'Файл · Dockerfile.api · учебный образ'),
s('Собираем Next','В next.config.ts установите output: "standalone" и outputFileTracingRoot корня монорепозитория. В Dockerfile.web соберите через npm run build -w apps/web. В runtime положите standalone, .next/static и public в поддерево рядом с соответствующим server.js; если public нет, создайте пустую папку. Запускайте от node с HOSTNAME=0.0.0.0.'),
s('Записываем Dockerfile для Next','Пример предполагает outputFileTracingRoot корня и путь apps/web/server.js внутри standalone. Создайте apps/web/public даже если он пустой. Если npm run build ищет работающий API, задайте export const dynamic = "force-dynamic" на SSR-страницах и загружайте данные с cache: "no-store".',`FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY . .
RUN npm ci
RUN mkdir -p apps/web/public && npm run build -w apps/web

FROM node:22-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build /app/apps/web/.next/standalone ./
COPY --from=build /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=build /app/apps/web/public ./apps/web/public
USER node
CMD ["node", "apps/web/server.js"]`,'Файл · Dockerfile.web'),
s('Соединяем сервисы','В compose.yml опишите db, migrate, api, web, caddy. Только caddy публикует порты. db получает healthcheck pg_isready, migrate ждёт service_healthy, api ждёт service_completed_successfully у migrate. В DATABASE_URL хост db; у web API_BASE_URL=http://api:3000. Том db сохраняет данные, том Caddy нужен для сертификатов. Начните с этого прокси:',`:80 {
  @api path /api /api/*
  handle @api {
    reverse_proxy api:3000
  }
  handle {
    reverse_proxy web:3000
  }
}`,'Файл · Caddyfile · локальный HTTP'),
s('Собираем compose.yml по образцу','В .env в корне задайте POSTGRES_PASSWORD, DATABASE_URL и JWT_SECRET. Для URL используйте hostname db; спецсимволы пароля в URL нужно percent-encode. В Caddyfile локально слушайте :80, для VPS укажите домен. API и Next в своих контейнерах слушают порт 3000.',`services:
  db:
    image: postgres:16
    environment:
      POSTGRES_USER: course
      POSTGRES_PASSWORD: \${POSTGRES_PASSWORD:?set POSTGRES_PASSWORD}
      POSTGRES_DB: reviews
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U course -d reviews"]
      interval: 3s
      timeout: 3s
      retries: 15
    volumes: ["db_data:/var/lib/postgresql/data"]
  migrate:
    build: {context: ., dockerfile: Dockerfile.api, target: migrate}
    environment:
      DATABASE_URL: \${DATABASE_URL:?set DATABASE_URL}
    depends_on:
      db: {condition: service_healthy}
  api:
    build: {context: ., dockerfile: Dockerfile.api, target: runtime}
    environment:
      DATABASE_URL: \${DATABASE_URL:?set DATABASE_URL}
      JWT_SECRET: \${JWT_SECRET:?set JWT_SECRET}
      PUBLIC_ORIGIN: \${PUBLIC_ORIGIN:-http://localhost}
      AUTH_COOKIE_SECURE: \${AUTH_COOKIE_SECURE:-false}
      CATALOG_PROVIDER: fixture
    depends_on:
      migrate: {condition: service_completed_successfully}
  web:
    build: {context: ., dockerfile: Dockerfile.web}
    environment:
      API_BASE_URL: http://api:3000
  caddy:
    image: caddy:2
    ports: ["80:80", "443:443"]
    volumes:
      - "./Caddyfile:/etc/caddy/Caddyfile:ro"
      - "tls_data:/data"
volumes:
  db_data:
  tls_data:`,'Файл · compose.yml'),
s('Запускаем и смотрим логи','Задайте PUBLIC_ORIGIN=http://localhost. Для HTTP добавьте явную настройку AUTH_COOKIE_SECURE=false, изменив вычисление secure в JWT-уроке; на VPS обязательно true. Не печатайте реальные значения env в логи. Проверяйте через этот адрес, а не напрямую через контейнеры.',`docker compose config --quiet
docker compose up -d --build
docker compose ps
docker compose logs --tail=50 migrate api web
curl -i http://localhost/api/ready`,'macOS · Terminal'),
], 'Сайт и /api/ready работают через один адрес; перезапуск сохраняет отзывы.', '502 → проверьте контейнеры и их порты. /api/health даёт 404 через proxy → не используйте handle_path: он удаляет /api.', 'Остановите и запустите db на тестовом стенде. Не используйте down -v, если данные нужны.'),
vps:l('Опубликовать учебный сервис на Ubuntu VPS по HTTPS и подготовить откат.',
'Нужны VPS, домен, SSH-ключ и проверенный Compose. Сайт с уроками остаётся в GitHub Pages; здесь работаем с вашим приложением.',
[
s('Подключаемся с Mac','Замените пользователя и IP на данные VPS. 203.0.113.10 — демонстрационный адрес. При первом входе сравните отпечаток SSH с панелью провайдера; после входа команды выполняются на Ubuntu.',`ssh ubuntu@203.0.113.10`,'macOS · Terminal'),
s('Готовим сервер и домен','Установите Docker Engine и Compose plugin по инструкции Docker для Ubuntu; проверьте sudo docker version. В firewall разрешите SSH и TCP 80/443; не открывайте порт PostgreSQL. Укажите DNS A на IP сервера, AAAA только с рабочим IPv6.'),
s('Доставляем выбранную версию','Создайте тег v0.1.0 и отправьте его в репозиторий приложения заранее. Для приватного репозитория используйте ключ деплоя только на чтение, не копируйте личный ключ. В .env задайте новый пароль БД, JWT_SECRET, PUBLIC_ORIGIN=https://ВАШ_ДОМЕН и AUTH_COOKIE_SECURE=true. Выполните chmod 600 .env. В Caddyfile замените :80 на домен.',`git clone https://github.com/YOUR_LOGIN/game-reviews-app.git
cd game-reviews-app
git checkout v0.1.0
sudo docker compose config --quiet
sudo docker compose up -d --build
sudo docker compose ps`,'Ubuntu VPS · SSH · сначала замените YOUR_LOGIN'),
s('Проверяем снаружи','В новом окне Terminal на Mac замените YOUR_DOMAIN. Ожидайте 200 и рабочий HTTPS. Откройте домен, создайте тестового пользователя, оставьте отзыв, проверьте три списка. Если есть 502, на сервере откройте логи migrate, api, web.',`curl -i https://YOUR_DOMAIN/api/health
curl -i https://YOUR_DOMAIN/api/ready`,'macOS · Terminal'),
s('Сохраняем базу и планируем откат','Перед обновлением снимите pg_dump, вынесите копию с VPS, проверьте восстановление в отдельную БД. Сохраните предыдущий тег. Если миграция несовместима, возврат контейнера сам не откатит схему.',`umask 077
sudo docker compose exec -T db pg_dump -Fc -U course reviews > "reviews-$(date +%F).dump"
ls -lh reviews-*.dump`,'Ubuntu VPS · имена БД и пользователя подставьте из compose'),
], 'Публичный HTTPS даёт 200; отзыв переживает перезапуск; пробное восстановление возвращает записи.', 'HTTPS не поднимается → проверьте DNS и TCP 80/443. Cookie не приходит → проверьте Secure и Origin. 502 → docker compose logs.', 'Запишите в README адрес, тег релиза, способ проверки и порядок восстановления из резервной копии.'),
};
export const extraLinks = {
  repo:[['Node.js: скачать','https://nodejs.org/en/download'],['GitHub CLI: вход','https://cli.github.com/manual/gh_auth_login']],
  bootstrap:[['Docker Desktop для Mac','https://docs.docker.com/desktop/setup/install/mac-install/'],['NestJS: первые шаги','https://docs.nestjs.com/first-steps']],
  schema:[['Prisma 6: миграции','https://www.prisma.io/docs/orm/v6/prisma-migrate/workflows/development-and-production']],
  register:[['NestJS: ValidationPipe','https://docs.nestjs.com/techniques/validation']],
  jwt:[['NestJS: аутентификация','https://docs.nestjs.com/security/authentication']],
  home:[['TanStack Query: SSR','https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr']],
  docker:[['Next.js: standalone output','https://nextjs.org/docs/app/api-reference/config/next-config-js/output'],['Compose: порядок запуска','https://docs.docker.com/compose/how-tos/startup-order/']],
  vps:[['Docker Engine для Ubuntu','https://docs.docker.com/engine/install/ubuntu/']],
};
