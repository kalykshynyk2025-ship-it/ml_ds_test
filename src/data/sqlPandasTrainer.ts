export interface SqlTaskItem {
  id: string;
  order: number;
  category: 'JOIN' | 'Агрегации' | 'Подзапросы и CTE' | 'Оконные функции' | 'Бизнес-кейсы';
  difficulty: 'Базовый' | 'Средний' | 'Интервью';
  title: string;
  prompt: string;
  hint: string;
  solution: string;
  explanation: string;
}

export interface PandasTaskItem {
  id: string;
  order: number;
  title: string;
  prompt: string;
  hint: string;
  solution: string;
  explanation: string;
}

export const TRAINER_SCHEMAS = [
  {
    name: 'customers',
    columns: 'customer_id INT, name TEXT, city TEXT, reg_date DATE',
  },
  {
    name: 'orders',
    columns: 'order_id INT, customer_id INT, show_id INT, order_date DATE, amount NUMERIC, status TEXT',
  },
  {
    name: 'shows',
    columns: 'show_id INT, title TEXT, genre TEXT, city TEXT, capacity INT',
  },
  {
    name: 'events',
    columns: 'event_id INT, customer_id INT, event_type TEXT, event_ts TIMESTAMP',
  },
];

export const SQL_TASKS: SqlTaskItem[] = [
  {
    id: 'sql_t1',
    order: 1,
    category: 'JOIN',
    difficulty: 'Базовый',
    title: 'Заказы с именами клиентов',
    prompt: 'Выведите order_id, имя клиента и сумму заказа для всех оплаченных заказов (status = \'paid\').',
    hint: 'Используйте INNER JOIN между orders и customers по customer_id.',
    solution: `SELECT o.order_id, c.name, o.amount
FROM orders o
INNER JOIN customers c ON c.customer_id = o.customer_id
WHERE o.status = 'paid';`,
    explanation: 'INNER JOIN оставляет только заказы, у которых есть совпадение клиента, а WHERE фильтрует оплаченные.',
  },
  {
    id: 'sql_t2',
    order: 2,
    category: 'JOIN',
    difficulty: 'Базовый',
    title: 'Клиенты без единого заказа',
    prompt: 'Найдите всех клиентов, которые зарегистрировались, но не сделали ни одного заказа.',
    hint: 'Сделайте LEFT JOIN и оставьте строки, где o.order_id IS NULL.',
    solution: `SELECT c.customer_id, c.name, c.city
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.customer_id
WHERE o.order_id IS NULL;`,
    explanation: 'Классический anti-join: строки слева без пары справа получают NULL в колонках orders.',
  },
  {
    id: 'sql_t3',
    order: 3,
    category: 'JOIN',
    difficulty: 'Средний',
    title: 'Ловушка LEFT JOIN с фильтром',
    prompt: 'Выведите всех клиентов и сумму их оплаченных заказов (включая клиентов с 0 ₽).',
    hint: 'Условие status = \'paid\' нужно поставить в ON, а не в WHERE!',
    solution: `SELECT c.customer_id, c.name, COALESCE(SUM(o.amount), 0) AS paid_sum
FROM customers c
LEFT JOIN orders o
  ON o.customer_id = c.customer_id
 AND o.status = 'paid'
GROUP BY c.customer_id, c.name;`,
    explanation: 'Если вынести status = \'paid\' в WHERE, клиенты без оплат пропадут. COALESCE меняет NULL на 0.',
  },
  {
    id: 'sql_t4',
    order: 4,
    category: 'JOIN',
    difficulty: 'Средний',
    title: 'Совмещение трёх таблиц',
    prompt: 'Посчитайте выручку по каждому жанру спектаклей за 2026 год (только оплаченные заказы).',
    hint: 'Соедините orders с shows по show_id и отфильтруйте год.',
    solution: `SELECT s.genre, SUM(o.amount) AS revenue
FROM orders o
JOIN shows s ON s.show_id = o.show_id
WHERE o.status = 'paid'
  AND o.order_date >= DATE '2026-01-01'
  AND o.order_date <  DATE '2027-01-01'
GROUP BY s.genre
ORDER BY revenue DESC;`,
    explanation: 'Полуоткрытый интервал по датам дружелюбен к индексам в PostgreSQL.',
  },
  {
    id: 'sql_t5',
    order: 5,
    category: 'JOIN',
    difficulty: 'Средний',
    title: 'Спектакли без продаж',
    prompt: 'Найдите названия спектаклей, на которые не было ни одного оплаченного билета.',
    hint: 'LEFT JOIN shows → orders с условием status = \'paid\' в ON.',
    solution: `SELECT s.show_id, s.title
FROM shows s
LEFT JOIN orders o
  ON o.show_id = s.show_id
 AND o.status = 'paid'
WHERE o.order_id IS NULL;`,
    explanation: 'Показывает спектакли, которые либо ещё не стартовали в продаже, либо не имеют оплат.',
  },
  {
    id: 'sql_t6',
    order: 6,
    category: 'JOIN',
    difficulty: 'Интервью',
    title: 'Покупки в «чужом» городе',
    prompt: 'Найдите заказы, где город клиента отличается от города проведения спектакля.',
    hint: 'Соедините orders, customers и shows, сравните c.city <> s.city.',
    solution: `SELECT o.order_id, c.city AS customer_city, s.city AS show_city, o.amount
FROM orders o
JOIN customers c ON c.customer_id = o.customer_id
JOIN shows s ON s.show_id = o.show_id
WHERE c.city <> s.city
  AND o.status = 'paid';`,
    explanation: 'Помогает выделять туристический спрос на гастрольные и межрегиональные события.',
  },
  {
    id: 'sql_t7',
    order: 7,
    category: 'Агрегации',
    difficulty: 'Базовый',
    title: 'Основные метрики по городам',
    prompt: 'По каждому городу посчитайте число заказов, уникальных покупателей, выручку и средний чек.',
    hint: 'Используйте GROUP BY c.city, COUNT(DISTINCT ...) и AVG().',
    solution: `SELECT
  c.city,
  COUNT(o.order_id) AS orders_cnt,
  COUNT(DISTINCT o.customer_id) AS unique_buyers,
  SUM(o.amount) AS revenue,
  ROUND(AVG(o.amount), 2) AS avg_check
FROM orders o
JOIN customers c ON c.customer_id = o.customer_id
WHERE o.status = 'paid'
GROUP BY c.city
ORDER BY revenue DESC;`,
    explanation: 'COUNT(DISTINCT customer_id) защищает от повторного подсчёта одного и того же покупателя.',
  },
  {
    id: 'sql_t8',
    order: 8,
    category: 'Агрегации',
    difficulty: 'Базовый',
    title: 'Постоянные клиенты (HAVING)',
    prompt: 'Выведите клиентов, у которых 3 и более оплаченных заказа.',
    hint: 'Условие на результат COUNT(*) задаётся в HAVING.',
    solution: `SELECT customer_id, COUNT(*) AS paid_orders
FROM orders
WHERE status = 'paid'
GROUP BY customer_id
HAVING COUNT(*) >= 3
ORDER BY paid_orders DESC;`,
    explanation: 'WHERE фильтрует строки до группировки, HAVING — готовые группы после неё.',
  },
  {
    id: 'sql_t9',
    order: 9,
    category: 'Агрегации',
    difficulty: 'Средний',
    title: 'Условные суммы через CASE WHEN',
    prompt: 'По каждому месяцу выведите выручку оплаченных заказов и сумму возвратов (status = \'refund\').',
    hint: 'DATE_TRUNC(\'month\', order_date) + SUM(CASE WHEN ...).',
    solution: `SELECT
  DATE_TRUNC('month', order_date)::DATE AS month_dt,
  SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END) AS paid_revenue,
  SUM(CASE WHEN status = 'refund' THEN amount ELSE 0 END) AS refund_sum
FROM orders
GROUP BY 1
ORDER BY 1;`,
    explanation: 'Один проход по таблице сразу даёт две метрики по разным статусам.',
  },
  {
    id: 'sql_t10',
    order: 10,
    category: 'Агрегации',
    difficulty: 'Средний',
    title: 'Доля отменённых заказов',
    prompt: 'Посчитайте долю отмен (status = \'cancelled\') в процентах по каждому месяцу.',
    hint: 'Используйте FILTER (WHERE ...) или AVG(CASE WHEN ... THEN 1.0 ELSE 0 END).',
    solution: `SELECT
  DATE_TRUNC('month', order_date)::DATE AS month_dt,
  ROUND(100.0 * AVG(CASE WHEN status = 'cancelled' THEN 1.0 ELSE 0.0 END), 2) AS cancel_pct
FROM orders
GROUP BY 1
ORDER BY 1;`,
    explanation: 'Трюк AVG(CASE WHEN ... THEN 1.0 ELSE 0.0 END) компактно считает долю без риска деления на ноль.',
  },
  {
    id: 'sql_t11',
    order: 11,
    category: 'Агрегации',
    difficulty: 'Средний',
    title: 'Сегментация чеков (CASE)',
    prompt: 'Разделите оплаченные заказы на сегменты: low (< 1000), mid (1000–2999), high (>= 3000) и посчитайте их число.',
    hint: 'Оберните CASE WHEN в группировку.',
    solution: `SELECT
  CASE
    WHEN amount < 1000 THEN 'low'
    WHEN amount < 3000 THEN 'mid'
    ELSE 'high'
  END AS segment,
  COUNT(*) AS orders_cnt,
  SUM(amount) AS revenue
FROM orders
WHERE status = 'paid'
GROUP BY 1
ORDER BY revenue DESC;`,
    explanation: 'CASE проверяет условия сверху вниз: первая сработавшая ветка завершает проверку.',
  },
  {
    id: 'sql_t12',
    order: 12,
    category: 'Агрегации',
    difficulty: 'Интервью',
    title: 'Поиск дубликатов заказов',
    prompt: 'Найдите потенциальные дубли: один клиент, один спектакль и одна дата заказа встречаются больше одного раза.',
    hint: 'GROUP BY по трём колонкам + HAVING COUNT(*) > 1.',
    solution: `SELECT customer_id, show_id, order_date, COUNT(*) AS dup_cnt
FROM orders
GROUP BY customer_id, show_id, order_date
HAVING COUNT(*) > 1;`,
    explanation: 'Типовая проверка качества данных (Data Quality check) в ETL-пайплайнах.',
  },
  {
    id: 'sql_t13',
    order: 13,
    category: 'Подзапросы и CTE',
    difficulty: 'Базовый',
    title: 'Заказы выше среднего чека',
    prompt: 'Выведите оплаченные заказы, сумма которых строго выше среднего оплаченного заказа.',
    hint: 'Скалярный подзапрос в WHERE amount > (SELECT AVG(amount) ...).',
    solution: `SELECT order_id, customer_id, amount
FROM orders
WHERE status = 'paid'
  AND amount > (
    SELECT AVG(amount) FROM orders WHERE status = 'paid'
  )
ORDER BY amount DESC;`,
    explanation: 'Не забывайте повторить фильтр status = \'paid\' внутри подзапроса, чтобы не смешать статусы.',
  },
  {
    id: 'sql_t14',
    order: 14,
    category: 'Подзапросы и CTE',
    difficulty: 'Средний',
    title: 'Средний чек выше среднего по городам',
    prompt: 'Найдите города, где суммарная выручка выше средней выручки одного города.',
    hint: 'Сначала посчитайте выручку по городам в CTE city_rev.',
    solution: `WITH city_rev AS (
  SELECT c.city, SUM(o.amount) AS revenue
  FROM orders o
  JOIN customers c ON c.customer_id = o.customer_id
  WHERE o.status = 'paid'
  GROUP BY c.city
)
SELECT city, revenue
FROM city_rev
WHERE revenue > (SELECT AVG(revenue) FROM city_rev)
ORDER BY revenue DESC;`,
    explanation: 'CTE разбивает многошаговую задачу на читаемые блоки и облегчает отладку.',
  },
  {
    id: 'sql_t15',
    order: 15,
    category: 'Подзапросы и CTE',
    difficulty: 'Средний',
    title: 'LTV на клиента и средний LTV',
    prompt: 'Посчитайте суммарную выручку на каждого покупателя и среднее значение LTV по всей базе покупателей.',
    hint: 'CTE с SUM(amount) GROUP BY customer_id, затем AVG(ltv).',
    solution: `WITH customer_ltv AS (
  SELECT customer_id, SUM(amount) AS ltv
  FROM orders
  WHERE status = 'paid'
  GROUP BY customer_id
)
SELECT ROUND(AVG(ltv), 2) AS avg_ltv,
       PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY ltv) AS median_ltv
FROM customer_ltv;`,
    explanation: 'Всегда полезно смотреть медиану LTV рядом со средним из-за «китов» (клиентов с огромными чеками).',
  },
  {
    id: 'sql_t16',
    order: 16,
    category: 'Подзапросы и CTE',
    difficulty: 'Средний',
    title: 'EXISTS вместо IN с NULL',
    prompt: 'Выведите клиентов, у которых есть хотя бы один оплаченный заказ дороже 5000 ₽.',
    hint: 'Коррелированный EXISTS безопасно работает при наличии NULL.',
    solution: `SELECT c.customer_id, c.name
FROM customers c
WHERE EXISTS (
  SELECT 1
  FROM orders o
  WHERE o.customer_id = c.customer_id
    AND o.status = 'paid'
    AND o.amount > 5000
);`,
    explanation: 'EXISTS останавливается на первом совпадении и не страдает от ловушки NOT IN с NULL.',
  },
  {
    id: 'sql_t17',
    order: 17,
    category: 'Подзапросы и CTE',
    difficulty: 'Интервью',
    title: 'Второй по величине чек (без LIMIT)',
    prompt: 'Найдите вторую по величине уникальную сумму заказа в таблице orders.',
    hint: 'Используйте подзапрос MAX(amount) WHERE amount < (SELECT MAX(amount)...).',
    solution: `SELECT MAX(amount) AS second_max_amount
FROM orders
WHERE status = 'paid'
  AND amount < (SELECT MAX(amount) FROM orders WHERE status = 'paid');`,
    explanation: 'Классический вопрос собеседования: работает даже при дублях максимальной суммы.',
  },
  {
    id: 'sql_t18',
    order: 18,
    category: 'Подзапросы и CTE',
    difficulty: 'Интервью',
    title: 'Доля повторных покупателей',
    prompt: 'Посчитайте процент покупателей, совершивших 2 и более оплаченных заказов.',
    hint: 'CTE с COUNT(*) по customer_id, затем доля тех, у кого cnt >= 2.',
    solution: `WITH buyers AS (
  SELECT customer_id, COUNT(*) AS orders_cnt
  FROM orders
  WHERE status = 'paid'
  GROUP BY customer_id
)
SELECT ROUND(100.0 * AVG(CASE WHEN orders_cnt >= 2 THEN 1.0 ELSE 0.0 END), 2) AS repeat_pct
FROM buyers;`,
    explanation: 'Одна из главных продуктовых метрик возвращаемости (repeat rate).',
  },
  {
    id: 'sql_t19',
    order: 19,
    category: 'Оконные функции',
    difficulty: 'Средний',
    title: 'Последний заказ каждого клиента',
    prompt: 'Выведите самый свежий оплаченный заказ каждого клиента со всеми полями заказа.',
    hint: 'ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC).',
    solution: `WITH ranked AS (
  SELECT
    o.*,
    ROW_NUMBER() OVER (
      PARTITION BY o.customer_id
      ORDER BY o.order_date DESC, o.order_id DESC
    ) AS rn
  FROM orders o
  WHERE o.status = 'paid'
)
SELECT order_id, customer_id, order_date, amount
FROM ranked
WHERE rn = 1;`,
    explanation: 'Добавление order_id DESC в сортировку делает результат детерминированным, если два заказа были в один день.',
  },
  {
    id: 'sql_t20',
    order: 20,
    category: 'Оконные функции',
    difficulty: 'Средний',
    title: 'Топ-3 спектакля в каждом городе',
    prompt: 'Для каждого города выведите топ-3 спектакля по выручке (учитывая равные места без пропусков).',
    hint: 'DENSE_RANK() OVER (PARTITION BY city ORDER BY revenue DESC).',
    solution: `WITH show_rev AS (
  SELECT s.city, s.title, SUM(o.amount) AS revenue
  FROM orders o
  JOIN shows s ON s.show_id = o.show_id
  WHERE o.status = 'paid'
  GROUP BY s.city, s.title
),
ranked AS (
  SELECT *, DENSE_RANK() OVER (PARTITION BY city ORDER BY revenue DESC) AS rnk
  FROM show_rev
)
SELECT city, title, revenue, rnk
FROM ranked
WHERE rnk <= 3;`,
    explanation: 'DENSE_RANK не пропускает ранги при равенстве выручки (1, 1, 2 вместо 1, 1, 3).',
  },
  {
    id: 'sql_t21',
    order: 21,
    category: 'Оконные функции',
    difficulty: 'Средний',
    title: 'Накопительная выручка (Running Total)',
    prompt: 'Выведите ежедневную выручку и накопительный итог с начала периода.',
    hint: 'SUM(daily_rev) OVER (ORDER BY order_date ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW).',
    solution: `WITH daily AS (
  SELECT order_date, SUM(amount) AS daily_rev
  FROM orders
  WHERE status = 'paid'
  GROUP BY order_date
)
SELECT
  order_date,
  daily_rev,
  SUM(daily_rev) OVER (
    ORDER BY order_date
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS running_total
FROM daily
ORDER BY order_date;`,
    explanation: 'Явная рамка ROWS BETWEEN защищает от неожиданностей при дублях дат.',
  },
  {
    id: 'sql_t22',
    order: 22,
    category: 'Оконные функции',
    difficulty: 'Средний',
    title: 'Прирост выручки месяц к месяцу (LAG)',
    prompt: 'Посчитайте выручку за каждый месяц, выручку прошлого месяца и % изменения (MoM).',
    hint: 'LAG(revenue) OVER (ORDER BY month_dt) и NULLIF против деления на ноль.',
    solution: `WITH monthly AS (
  SELECT DATE_TRUNC('month', order_date)::DATE AS month_dt, SUM(amount) AS revenue
  FROM orders
  WHERE status = 'paid'
  GROUP BY 1
)
SELECT
  month_dt,
  revenue,
  LAG(revenue) OVER (ORDER BY month_dt) AS prev_revenue,
  ROUND(100.0 * (revenue - LAG(revenue) OVER (ORDER BY month_dt))
    / NULLIF(LAG(revenue) OVER (ORDER BY month_dt), 0), 2) AS mom_pct
FROM monthly
ORDER BY month_dt;`,
    explanation: 'LAG() — главный инструмент для сравнения периода с предыдущим периодом.',
  },
  {
    id: 'sql_t23',
    order: 23,
    category: 'Оконные функции',
    difficulty: 'Интервью',
    title: 'Скользящее среднее за 7 дней',
    prompt: 'Посчитайте 7-дневное скользящее среднее дневной выручки.',
    hint: 'ROWS BETWEEN 6 PRECEDING AND CURRENT ROW.',
    solution: `WITH daily AS (
  SELECT order_date, SUM(amount) AS daily_rev
  FROM orders
  WHERE status = 'paid'
  GROUP BY order_date
)
SELECT
  order_date,
  daily_rev,
  ROUND(AVG(daily_rev) OVER (
    ORDER BY order_date
    ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
  ), 2) AS ma_7d
FROM daily
ORDER BY order_date;`,
    explanation: 'Сглаживает шум выходных и праздников, показывая реальный тренд.',
  },
  {
    id: 'sql_t24',
    order: 24,
    category: 'Оконные функции',
    difficulty: 'Интервью',
    title: 'Доля заказа внутри клиента',
    prompt: 'Для каждого заказа выведите его долю в общей сумме покупок этого клиента.',
    hint: 'amount / SUM(amount) OVER (PARTITION BY customer_id).',
    solution: `SELECT
  order_id,
  customer_id,
  amount,
  ROUND(100.0 * amount / NULLIF(SUM(amount) OVER (PARTITION BY customer_id), 0), 2) AS share_pct
FROM orders
WHERE status = 'paid';`,
    explanation: 'Оконная функция сохраняет все строки и одновременно даёт доступ к итогу группы.',
  },
  {
    id: 'sql_t25',
    order: 25,
    category: 'Оконные функции',
    difficulty: 'Интервью',
    title: 'Дней между заказами (LEAD / LAG)',
    prompt: 'Посчитайте, сколько дней проходит между соседними оплаченными заказами одного клиента.',
    hint: 'order_date - LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date).',
    solution: `SELECT
  customer_id,
  order_date,
  order_date - LAG(order_date) OVER (
    PARTITION BY customer_id
    ORDER BY order_date, order_id
  ) AS days_since_prev
FROM orders
WHERE status = 'paid';`,
    explanation: 'Средний интервал между покупками помогает настроить триггерные напоминания.',
  },
  {
    id: 'sql_t26',
    order: 26,
    category: 'Бизнес-кейсы',
    difficulty: 'Интервью',
    title: 'Воронка событий (events)',
    prompt: 'Посчитайте уникальных пользователей на шагах view → cart → pay и конверсию из view в pay.',
    hint: 'COUNT(DISTINCT CASE WHEN event_type = ... THEN customer_id END).',
    solution: `WITH funnel AS (
  SELECT
    COUNT(DISTINCT CASE WHEN event_type = 'view' THEN customer_id END) AS views,
    COUNT(DISTINCT CASE WHEN event_type = 'cart' THEN customer_id END) AS carts,
    COUNT(DISTINCT CASE WHEN event_type = 'pay'  THEN customer_id END) AS pays
  FROM events
)
SELECT views, carts, pays,
       ROUND(100.0 * pays / NULLIF(views, 0), 2) AS conv_view_to_pay_pct
FROM funnel;`,
    explanation: 'Базовый расчёт продуктовой воронки в одном CTE.',
  },
  {
    id: 'sql_t27',
    order: 27,
    category: 'Бизнес-кейсы',
    difficulty: 'Интервью',
    title: 'Покупка в день регистрации',
    prompt: 'Определите долю новых клиентов, совершивших оплаченный заказ в первые 7 дней после reg_date.',
    hint: 'LEFT JOIN customers → orders с фильтром o.order_date BETWEEN c.reg_date AND c.reg_date + 7.',
    solution: `SELECT
  ROUND(100.0 * COUNT(DISTINCT CASE
    WHEN o.order_date BETWEEN c.reg_date AND c.reg_date + INTERVAL '7 days'
    THEN c.customer_id END) / NULLIF(COUNT(DISTINCT c.customer_id), 0), 2) AS d7_conv_pct
FROM customers c
LEFT JOIN orders o
  ON o.customer_id = c.customer_id
 AND o.status = 'paid';`,
    explanation: 'Классическая метрика активации новых пользователей (7-day conversion).',
  },
  {
    id: 'sql_t28',
    order: 28,
    category: 'Бизнес-кейсы',
    difficulty: 'Интервью',
    title: 'Когортный Retention (месяц +1)',
    prompt: 'Для каждой когорты регистрации (месяц reg_date) найдите долю клиентов, вернувшихся с оплатой в следующий месяц.',
    hint: 'Сравните месяц заказа и месяц регистрации через разницу месяцев.',
    solution: `WITH base AS (
  SELECT
    c.customer_id,
    DATE_TRUNC('month', c.reg_date)::DATE AS cohort_m,
    DATE_TRUNC('month', o.order_date)::DATE AS order_m
  FROM customers c
  LEFT JOIN orders o
    ON o.customer_id = c.customer_id AND o.status = 'paid'
)
SELECT
  cohort_m,
  COUNT(DISTINCT customer_id) AS cohort_size,
  COUNT(DISTINCT CASE
    WHEN order_m = (cohort_m + INTERVAL '1 month')::DATE THEN customer_id
  END) AS retained_m1
FROM base
GROUP BY cohort_m
ORDER BY cohort_m;`,
    explanation: 'Фундаментальный запрос продуктовой аналитики на удержание аудитории.',
  },
  {
    id: 'sql_t29',
    order: 29,
    category: 'Бизнес-кейсы',
    difficulty: 'Интервью',
    title: 'Заполняемость зала (Capacity)',
    prompt: 'Выведите спектакли, у которых число проданных билетов превысило 90% вместимости зала.',
    hint: 'JOIN shows → orders, HAVING COUNT(*) * 1.0 / s.capacity > 0.9.',
    solution: `SELECT
  s.show_id,
  s.title,
  COUNT(o.order_id) AS tickets_sold,
  s.capacity,
  ROUND(100.0 * COUNT(o.order_id) / NULLIF(s.capacity, 0), 1) AS fill_rate_pct
FROM shows s
LEFT JOIN orders o
  ON o.show_id = s.show_id AND o.status = 'paid'
GROUP BY s.show_id, s.title, s.capacity
HAVING 1.0 * COUNT(o.order_id) / NULLIF(s.capacity, 0) > 0.9
ORDER BY fill_rate_pct DESC;`,
    explanation: 'Прямой сигнал бизнесу, на какие постановки пора добавлять дополнительные показы.',
  },
  {
    id: 'sql_t30',
    order: 30,
    category: 'Бизнес-кейсы',
    difficulty: 'Интервью',
    title: 'Дедупликация таблицы событий',
    prompt: 'Оставьте только одну запись события на пару (customer_id, event_type, дата) — самую первую по event_ts.',
    hint: 'ROW_NUMBER() OVER (PARTITION BY customer_id, event_type, event_ts::DATE ORDER BY event_ts).',
    solution: `WITH dedup AS (
  SELECT *,
    ROW_NUMBER() OVER (
      PARTITION BY customer_id, event_type, event_ts::DATE
      ORDER BY event_ts ASC, event_id ASC
    ) AS rn
  FROM events
)
SELECT event_id, customer_id, event_type, event_ts
FROM dedup
WHERE rn = 1;`,
    explanation: 'Универсальный паттерн очистки повторных кликов и двойных отправок в аналитических витринах.',
  },
];

export const PANDAS_TASKS: PandasTaskItem[] = [
  {
    id: 'pd_t1',
    order: 1,
    title: 'Загрузка CSV и первичный аудит',
    prompt: 'Загрузите файл tickets.csv с парсингом даты order_date, посмотрите форму таблицы, типы и долю пропусков по столбцам.',
    hint: 'parse_dates, .info(), .isna().mean()',
    solution: `import pandas as pd

df = pd.read_csv('tickets.csv', parse_dates=['order_date'])
print(df.shape)
print(df.dtypes)
print((df.isna().mean() * 100).round(2).sort_values(ascending=False))`,
    explanation: 'С этого начинается любой EDA: сразу видны объём, типы данных и проблемные колонки с пропусками.',
  },
  {
    id: 'pd_t2',
    order: 2,
    title: 'Удаление дублей и очистка пропусков',
    prompt: 'Удалите полные дубли по order_id (оставив самую свежую запись), пропуски в city заполните "Не указан", а в price — медианой.',
    hint: 'sort_values + drop_duplicates(subset=..., keep="last") + fillna',
    solution: `df = df.sort_values('order_date').drop_duplicates(subset=['order_id'], keep='last')
df['city'] = df['city'].fillna('Не указан')
df['price'] = df['price'].fillna(df['price'].median())`,
    explanation: 'Для категориальных пропусков часто полезен отдельный маркер, для числовых с выбросами — медиана.',
  },
  {
    id: 'pd_t3',
    order: 3,
    title: 'Фильтрация и создание признаков',
    prompt: 'Отфильтруйте оплаченные заказы с ценой > 0 и добавьте колонки month (YYYY-MM) и is_weekend (0/1).',
    hint: '.dt.to_period("M") и .dt.dayofweek >= 5',
    solution: `paid = df[(df['status'] == 'paid') & (df['price'] > 0)].copy()
paid['month'] = paid['order_date'].dt.to_period('M').astype(str)
paid['is_weekend'] = (paid['order_date'].dt.dayofweek >= 5).astype(int)`,
    explanation: '.copy() предотвращает предупреждение SettingWithCopyWarning при добавлении новых колонок.',
  },
  {
    id: 'pd_t4',
    order: 4,
    title: 'Группировка с именованной агрегацией',
    prompt: 'Посчитайте по каждому городу выручку, средний чек, число заказов и уникальных покупателей.',
    hint: 'groupby().agg(name=(col, func))',
    solution: `city_stats = (
    paid.groupby('city', as_index=False)
        .agg(
            revenue=('price', 'sum'),
            avg_check=('price', 'mean'),
            orders=('order_id', 'count'),
            buyers=('customer_id', 'nunique'),
        )
        .sort_values('revenue', ascending=False)
)`,
    explanation: 'Читаемый продакшен-синтаксис без мультииндексов в заголовках столбцов.',
  },
  {
    id: 'pd_t5',
    order: 5,
    title: 'Безопасный merge справочника',
    prompt: 'Присоедините таблицу users (customer_id, segment) к paid так, чтобы поймать случайные дубликаты в users.',
    hint: 'pd.merge(..., how="left", validate="many_to_one")',
    solution: `merged = pd.merge(
    paid,
    users[['customer_id', 'segment']],
    on='customer_id',
    how='left',
    validate='many_to_one',
)`,
    explanation: 'validate="many_to_one" мгновенно выбросит ошибку, если в справочнике users задублирован customer_id.',
  },
  {
    id: 'pd_t6',
    order: 6,
    title: 'Сводная таблица pivot_table',
    prompt: 'Постройте матрицу выручки: строки — жанры спектаклей, столбцы — месяцы, пропуски заполните 0.',
    hint: 'pd.pivot_table(..., index="genre", columns="month", values="price", aggfunc="sum", fill_value=0)',
    solution: `pivot = pd.pivot_table(
    paid,
    index='genre',
    columns='month',
    values='price',
    aggfunc='sum',
    fill_value=0,
)`,
    explanation: 'Идеальный формат для последующего построения тепловой карты sns.heatmap(pivot, annot=True).',
  },
  {
    id: 'pd_t7',
    order: 7,
    title: 'Поиск выбросов по методу IQR',
    prompt: 'Найдите верхнюю границу выбросов цены заказа по правилу Q3 + 1.5 * IQR и отфильтруйте аномалии.',
    hint: 'quantile(0.25) и quantile(0.75)',
    solution: `q1 = paid['price'].quantile(0.25)
q3 = paid['price'].quantile(0.75)
iqr = q3 - q1
upper = q3 + 1.5 * iqr
outliers = paid[paid['price'] > upper]
print('Найдено выбросов:', len(outliers))`,
    explanation: 'Межквартильный размах (IQR) устойчив к экстремальным значениям и часто используется в EDA.',
  },
  {
    id: 'pd_t8',
    order: 8,
    title: 'Доля строки внутри группы (transform)',
    prompt: 'Добавьте колонку share_in_city — долю конкретного заказа в общей выручке его города.',
    hint: 'groupby("city")["price"].transform("sum")',
    solution: `city_total = paid.groupby('city')['price'].transform('sum')
paid['share_in_city'] = (paid['price'] / city_total).round(4)`,
    explanation: 'transform возвращает Series той же длины, что и исходный DataFrame — прямой аналог SUM OVER в SQL.',
  },
  {
    id: 'pd_t9',
    order: 9,
    title: 'Когорта и повторный клиент',
    prompt: 'Посчитайте долю клиентов с 2 и более оплаченными заказами.',
    hint: 'groupby("customer_id")["order_id"].nunique() >= 2',
    solution: `orders_per_user = paid.groupby('customer_id')['order_id'].nunique()
repeat_rate = (orders_per_user >= 2).mean()
print(f'Repeat rate: {repeat_rate * 100:.1f}%')`,
    explanation: 'Среднее от булевой маски (.mean()) — самый лаконичный способ посчитать долю в Python.',
  },
  {
    id: 'pd_t10',
    order: 10,
    title: 'Визуализация динамики выручки',
    prompt: 'Постройте график месячной выручки по городам с подписями осей и тепловой картой сводной таблицы.',
    hint: 'seaborn.heatmap или matplotlib.pyplot.plot',
    solution: `import matplotlib.pyplot as plt
import seaborn as sns

fig, ax = plt.subplots(figsize=(9, 4))
sns.heatmap(pivot, annot=True, fmt='.0f', cmap='YlGnBu', ax=ax)
ax.set_title('Выручка по жанрам и месяцам')
ax.set_xlabel('Месяц')
ax.set_ylabel('Жанр')
plt.tight_layout()
plt.show()`,
    explanation: 'Хороший график всегда имеет заголовок, понятные подписи осей и аккуратные отступы (tight_layout).',
  },
];
