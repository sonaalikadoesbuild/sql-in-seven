// ---------- SQL in Seven: 7 days, chapters = tutor beats + practice + quiz ----------
// beat: { say: html, sql?: string }   task: { prompt, hint, sol, ordered? }   quiz: { q, opts[], a, why }
const COURSE = [
// ====================== DAY 1 (≈3 hours) ======================
{ id: 'select', day: 1, title: 'Tables and SELECT', min: 20,
  beats: [
    { say: `Hi, I'm Sona, and I'll be your guide for the next seven days. The rhythm is always the same: I explain a small idea, you run it on the right, then you show me you can do it yourself. Every chapter ends with a quiz of at least 10 questions. Get one wrong and it comes back until you get it right, and only then does the next chapter unlock. Day 7 ends with a final exam: score 70% or more and you earn your certificate. Type a question in the box below whenever you're unsure.` },
    { say: `A database is a set of <b>tables</b>. Each row is one thing and each column is one fact about it. We have two worlds: a resale marketplace (<code>users</code>, <code>products</code>, <code>orders</code>, <code>order_items</code>, <code>events</code>) and a music app (<code>artists</code>, <code>tracks</code>, <code>listeners</code>, <code>plays</code>). The <b>Tables</b> button above the editor lists every column.` },
    { say: `<code>SELECT</code> picks the columns and <code>FROM</code> picks the table. I've put a query in the editor. Press <b>Run</b> (or Ctrl/⌘ + Enter).`, sql: `SELECT name, category, retail_price\nFROM products;` },
    { say: `<code>*</code> means every column. <code>LIMIT</code> keeps only the first few rows. Use both when you're exploring a table you don't know yet.`, sql: `SELECT *\nFROM users\nLIMIT 5;` },
    { say: `You can calculate new columns and name them with <code>AS</code>. Here's a 10% discount. <code>ROUND(x, 2)</code> rounds to 2 decimals.`, sql: `SELECT name,\n       retail_price,\n       ROUND(retail_price * 0.9, 2) AS sale_price\nFROM products\nLIMIT 5;` },
    { say: `Before any query, ask yourself one question: <i>what is one row of this table?</i> That's its <b>grain</b>. In <code>orders</code> one row is one order. In <code>order_items</code> one row is one product inside an order. Most wrong numbers come from forgetting this.` },
  ],
  tasks: [
    { prompt: `Show the <code>name</code> and <code>genre</code> of every artist.`, hint: `SELECT two columns FROM artists.`, sol: `SELECT name, genre FROM artists;` },
    { prompt: `Show every column of the first 10 rows of <code>tracks</code>.`, hint: `SELECT * … LIMIT 10`, sol: `SELECT * FROM tracks LIMIT 10;` },
    { prompt: `For every track, show <code>title</code> and its length in minutes as <code>minutes</code> (<code>duration_sec / 60.0</code>, rounded to 1 decimal).`, hint: `ROUND(duration_sec / 60.0, 1) AS minutes`, sol: `SELECT title, ROUND(duration_sec / 60.0, 1) AS minutes FROM tracks;` },
  ],
  quiz: [
    { q: `What does <code>SELECT * FROM users</code> return?`, opts: ['Only the first column', 'Every column of every row', 'The number of rows', 'Only rows with no NULLs'], a: 1, why: `* means all columns, and without a filter you get all rows.` },
    { q: `In <code>order_items</code>, one row represents…`, opts: ['One user', 'One order', 'One product inside one order', 'One day of sales'], a: 2, why: `An order with three products has three rows in order_items. That's its grain.` },
    { q: `Which keyword gives a calculated column a name?`, opts: ['NAME', 'AS', 'LIKE', 'SET'], a: 1, why: `retail_price * 0.9 AS sale_price names the new column sale_price.` },
  ] },

{ id: 'where', day: 1, title: 'Filtering with WHERE', min: 25,
  beats: [
    { say: `<code>WHERE</code> keeps only the rows where a condition is true. Text goes in single quotes. Run this to see only the sneakers.`, sql: `SELECT name, retail_price\nFROM products\nWHERE category = 'sneakers';` },
    { say: `Comparisons: <code>=</code>, <code>&lt;&gt;</code> (not equal), <code>&gt;</code>, <code>&gt;=</code>, <code>&lt;</code>, <code>&lt;=</code>. Combine conditions with <code>AND</code> (both true) and <code>OR</code> (either true).`, sql: `SELECT name, category, retail_price\nFROM products\nWHERE retail_price > 300 AND category <> 'art';` },
    { say: `Careful when you mix AND and OR: AND is evaluated first. Use parentheses so the query says what you mean. Try removing the parentheses and compare the results.`, sql: `SELECT name, category, retail_price\nFROM products\nWHERE (category = 'sneakers' OR category = 'streetwear')\n  AND retail_price > 300;` },
    { say: `Three shortcuts: <code>IN ('a','b')</code> matches a list, <code>BETWEEN x AND y</code> is a range that <b>includes both ends</b>, and <code>LIKE</code> matches patterns, where <code>%</code> means "any text".`, sql: `SELECT name, retail_price\nFROM products\nWHERE category IN ('sneakers', 'art')\n  AND retail_price BETWEEN 300 AND 800\n  AND name LIKE '%Retro%';` },
    { say: `Dates here are text like <code>'2026-03-15'</code>. That format sorts correctly, so <code>BETWEEN '2026-03-01' AND '2026-03-31'</code> gets all of March.` },
  ],
  tasks: [
    { prompt: `Show <code>name</code> and <code>retail_price</code> for every product in the <b>art</b> category.`, hint: `WHERE category = 'art'`, sol: `SELECT name, retail_price FROM products WHERE category = 'art';` },
    { prompt: `Show <code>name, category, retail_price</code> for products priced <b>over 500</b>.`, hint: `WHERE retail_price > 500`, sol: `SELECT name, category, retail_price FROM products WHERE retail_price > 500;` },
    { prompt: `Show <code>user_id, name, city</code> for users in <b>Miami or Austin</b> who came from <b>instagram</b>.`, hint: `city IN (...) AND acquisition_channel = 'instagram'`, sol: `SELECT user_id, name, city FROM users WHERE city IN ('Miami', 'Austin') AND acquisition_channel = 'instagram';` },
    { prompt: `Show <code>order_id, order_date, status</code> for orders placed in <b>March 2026</b>.`, hint: `order_date BETWEEN '2026-03-01' AND '2026-03-31'`, sol: `SELECT order_id, order_date, status FROM orders WHERE order_date BETWEEN '2026-03-01' AND '2026-03-31';` },
    { prompt: `Show the <code>title</code> of every track with <b>Midnight</b> anywhere in its title.`, hint: `LIKE '%Midnight%'`, sol: `SELECT title FROM tracks WHERE title LIKE '%Midnight%';` },
  ],
  quiz: [
    { q: `<code>WHERE price BETWEEN 100 AND 200</code> includes a price of exactly 200?`, opts: ['Yes', 'No', 'Only for integers', 'Depends on the database'], a: 0, why: `BETWEEN includes both ends.` },
    { q: `Which pattern matches names that <b>start</b> with "Air"?`, opts: [`LIKE '%Air'`, `LIKE 'Air%'`, `LIKE '%Air%'`, `= 'Air*'`], a: 1, why: `% after the text means "anything can follow". '%Air' would mean "ends with Air".` },
    { q: `<code>WHERE a = 1 OR b = 2 AND c = 3</code> is read as…`, opts: ['(a = 1 OR b = 2) AND c = 3', 'a = 1 OR (b = 2 AND c = 3)', 'An error', 'All three must be true'], a: 1, why: `AND binds tighter than OR. Add parentheses to avoid surprises.` },
  ] },

{ id: 'null', day: 1, title: 'NULL: missing values', min: 15,
  beats: [
    { say: `<code>NULL</code> means "unknown". It isn't zero and it isn't empty text. Some users have no city or no acquisition channel recorded.` },
    { say: `Here's the trap: <code>city = NULL</code> never matches anything, because comparing with an unknown gives unknown. Run this and see zero rows.`, sql: `SELECT user_id, name\nFROM users\nWHERE city = NULL;` },
    { say: `Use <code>IS NULL</code> and <code>IS NOT NULL</code> instead.`, sql: `SELECT user_id, name, city\nFROM users\nWHERE city IS NULL;` },
    { say: `A second trap: <code>WHERE city &lt;&gt; 'Miami'</code> also drops the NULL cities, because "unknown is not Miami" is unknown, not true. <code>COALESCE(a, b)</code> returns the first value that isn't NULL. It's how you label missing data.`, sql: `SELECT name, COALESCE(city, 'Unknown') AS city_label\nFROM users\nLIMIT 12;` },
  ],
  tasks: [
    { prompt: `Show <code>user_id, name</code> for users whose <code>acquisition_channel</code> is unknown.`, hint: `IS NULL, not = NULL`, sol: `SELECT user_id, name FROM users WHERE acquisition_channel IS NULL;` },
    { prompt: `Show <code>user_id, name, city</code> for every user who is <b>not</b> in Miami, <b>including</b> users whose city is unknown.`, hint: `city <> 'Miami' OR city IS NULL`, sol: `SELECT user_id, name, city FROM users WHERE city <> 'Miami' OR city IS NULL;` },
    { prompt: `Show every user's <code>name</code> and <code>channel</code>, where channel is their acquisition_channel or <b>'unknown'</b> if it's missing.`, hint: `COALESCE(acquisition_channel, 'unknown') AS channel`, sol: `SELECT name, COALESCE(acquisition_channel, 'unknown') AS channel FROM users;` },
  ],
  quiz: [
    { q: `How do you find rows where city is missing?`, opts: [`city = NULL`, `city = ''`, `city IS NULL`, `city = 0`], a: 2, why: `Only IS NULL works. = NULL is never true.` },
    { q: `<code>COALESCE(NULL, NULL, 'x', 'y')</code> returns…`, opts: ['NULL', `'x'`, `'y'`, 'An error'], a: 1, why: `COALESCE returns the first non-NULL argument.` },
    { q: `A user has city NULL. Does <code>WHERE city &lt;&gt; 'Miami'</code> return them?`, opts: ['Yes', 'No'], a: 1, why: `Comparing NULL gives unknown, and WHERE only keeps true. Add OR city IS NULL.` },
  ] },

{ id: 'sort', day: 1, title: 'Sorting, LIMIT and DISTINCT', min: 15,
  beats: [
    { say: `<code>ORDER BY</code> sorts the result. <code>DESC</code> means largest first; the default is <code>ASC</code>. List more than one column to break ties.`, sql: `SELECT name, category, retail_price\nFROM products\nORDER BY category, retail_price DESC;` },
    { say: `<code>ORDER BY</code> plus <code>LIMIT</code> is how you get a "top N". Without ORDER BY the database may return rows in <b>any</b> order, so never rely on the order you happen to see.`, sql: `SELECT name, retail_price\nFROM products\nORDER BY retail_price DESC\nLIMIT 3;` },
    { say: `<code>DISTINCT</code> removes duplicate rows from the result. It applies to the whole row, so with two columns you get unique <i>pairs</i>.`, sql: `SELECT DISTINCT genre\nFROM artists\nORDER BY genre;` },
  ],
  tasks: [
    { prompt: `Show the 5 <b>cheapest</b> products: <code>name, retail_price</code>, cheapest first. Break ties by name A→Z.`, hint: `ORDER BY retail_price, name LIMIT 5`, ordered: true, sol: `SELECT name, retail_price FROM products ORDER BY retail_price, name LIMIT 5;` },
    { prompt: `List each distinct <code>city</code> alphabetically, leaving out unknown cities.`, hint: `DISTINCT, IS NOT NULL, ORDER BY`, ordered: true, sol: `SELECT DISTINCT city FROM users WHERE city IS NOT NULL ORDER BY city;` },
    { prompt: `Show the 3 most recent orders: <code>order_id, order_date</code>. Newest first; if dates tie, higher order_id first.`, hint: `ORDER BY order_date DESC, order_id DESC`, ordered: true, sol: `SELECT order_id, order_date FROM orders ORDER BY order_date DESC, order_id DESC LIMIT 3;` },
    { prompt: `List every distinct <code>genre, country</code> combination among artists.`, hint: `SELECT DISTINCT genre, country`, sol: `SELECT DISTINCT genre, country FROM artists;` },
  ],
  quiz: [
    { q: `Without ORDER BY, is the row order guaranteed?`, opts: ['Yes, by primary key', 'Yes, by insert order', 'No'], a: 2, why: `It often looks ordered, but nothing guarantees it. Always sort when order matters.` },
    { q: `<code>SELECT DISTINCT city, channel</code> returns unique…`, opts: ['cities', 'channels', 'city + channel pairs'], a: 2, why: `DISTINCT applies to the whole output row.` },
    { q: `What's the right way to get the 3 most expensive products?`, opts: ['LIMIT 3', 'ORDER BY retail_price DESC LIMIT 3', 'ORDER BY retail_price LIMIT 3', 'WHERE TOP 3'], a: 1, why: `Sort descending, then keep 3.` },
  ] },

{ id: 'agg', day: 2, title: 'Counting and summing', min: 20,
  beats: [
    { say: `Aggregate functions turn many rows into one answer: <code>COUNT</code>, <code>SUM</code>, <code>AVG</code>, <code>MIN</code>, <code>MAX</code>.`, sql: `SELECT COUNT(*) AS products,\n       MIN(retail_price) AS cheapest,\n       MAX(retail_price) AS priciest,\n       ROUND(AVG(retail_price), 2) AS avg_price\nFROM products;` },
    { say: `There are three kinds of count, and interviewers love asking about the difference. <code>COUNT(*)</code> counts rows. <code>COUNT(city)</code> counts rows where city isn't NULL. <code>COUNT(DISTINCT city)</code> counts unique cities.`, sql: `SELECT COUNT(*)             AS all_users,\n       COUNT(city)          AS with_city,\n       COUNT(DISTINCT city) AS distinct_cities\nFROM users;` },
    { say: `Aggregates combine with WHERE: the filter runs first, then the aggregate. Revenue is <code>quantity * unit_price</code> summed over order_items.`, sql: `SELECT ROUND(SUM(quantity * unit_price), 2) AS revenue\nFROM order_items;` },
    { say: `One gotcha: dividing two whole numbers drops the decimals (<code>7 / 2 = 3</code>). Write <code>7 / 2.0</code> or multiply by <code>1.0</code> when you want a fraction. You'll use this for every percentage.`, sql: `SELECT 7 / 2 AS whole, 7 / 2.0 AS fraction, 100.0 * 3 / 8 AS pct;` },
  ],
  tasks: [
    { prompt: `How many orders are there in total? Return one column, <code>orders</code>.`, hint: `COUNT(*)`, sol: `SELECT COUNT(*) AS orders FROM orders;` },
    { prompt: `How many <b>different</b> buyers have placed at least one order? Return <code>buyers</code>.`, hint: `COUNT(DISTINCT buyer_id)`, sol: `SELECT COUNT(DISTINCT buyer_id) AS buyers FROM orders;` },
    { prompt: `For <b>sneakers</b> only, return <code>avg_price</code> (rounded to 2), <code>min_price</code> and <code>max_price</code>.`, hint: `WHERE category = 'sneakers', then AVG/MIN/MAX`, sol: `SELECT ROUND(AVG(retail_price), 2) AS avg_price, MIN(retail_price) AS min_price, MAX(retail_price) AS max_price FROM products WHERE category = 'sneakers';` },
    { prompt: `Total hours listened across all plays, rounded to 1 decimal, as <code>hours</code>. (<code>seconds_played</code> is in seconds.)`, hint: `SUM(seconds_played) / 3600.0`, sol: `SELECT ROUND(SUM(seconds_played) / 3600.0, 1) AS hours FROM plays;` },
  ],
  quiz: [
    { q: `10 users, 3 have a NULL city. <code>COUNT(city)</code> returns…`, opts: ['10', '7', '3', 'NULL'], a: 1, why: `COUNT(column) skips NULLs. COUNT(*) would be 10.` },
    { q: `<code>SELECT 5 / 2</code> in SQLite returns…`, opts: ['2.5', '2', '3', 'An error'], a: 1, why: `Integer division truncates. Use 5 / 2.0.` },
    { q: `Which counts unique values?`, opts: ['COUNT(*)', 'COUNT(col)', 'COUNT(DISTINCT col)', 'SUM(col)'], a: 2, why: `DISTINCT inside COUNT removes duplicates first.` },
  ] },

{ id: 'group', day: 2, title: 'GROUP BY and HAVING', min: 30,
  beats: [
    { say: `<code>GROUP BY</code> gives you one result row <b>per group</b> instead of one for the whole table. This is the single most-used idea in analytics.`, sql: `SELECT category, COUNT(*) AS products\nFROM products\nGROUP BY category;` },
    { say: `The rule: every column you SELECT must either be in GROUP BY or be inside an aggregate. SQLite is forgiving if you break it; Postgres, Snowflake and BigQuery give an error. Write it properly.`, sql: `SELECT category,\n       COUNT(*) AS products,\n       ROUND(AVG(retail_price), 2) AS avg_price\nFROM products\nGROUP BY category\nORDER BY avg_price DESC;` },
    { say: `<code>WHERE</code> filters rows <i>before</i> grouping. <code>HAVING</code> filters groups <i>after</i>, so it can use <code>COUNT(*)</code> or <code>SUM(...)</code>. Here: completed orders only, then buyers with 8 or more.`, sql: `SELECT buyer_id, COUNT(*) AS completed_orders\nFROM orders\nWHERE status = 'completed'\nGROUP BY buyer_id\nHAVING COUNT(*) >= 8\nORDER BY completed_orders DESC;` },
    { say: `You write SELECT first, but the database runs the clauses in this order: <b>FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT</b>. That's why WHERE can't use a SELECT alias but ORDER BY can. Remember this order; it explains most error messages.` },
  ],
  tasks: [
    { prompt: `Count orders per <code>status</code>. Columns: <code>status, orders</code>.`, hint: `GROUP BY status`, sol: `SELECT status, COUNT(*) AS orders FROM orders GROUP BY status;` },
    { prompt: `Count listeners per <code>country</code>. Columns: <code>country, listeners</code>.`, hint: `FROM listeners GROUP BY country`, sol: `SELECT country, COUNT(*) AS listeners FROM listeners GROUP BY country;` },
    { prompt: `Show <code>buyer_id, orders</code> for buyers with <b>10 or more</b> orders of any status.`, hint: `GROUP BY buyer_id HAVING COUNT(*) >= 10`, sol: `SELECT buyer_id, COUNT(*) AS orders FROM orders GROUP BY buyer_id HAVING COUNT(*) >= 10;` },
    { prompt: `Show <code>category, avg_price</code> (rounded to 2) for categories whose average retail price is <b>above 300</b>.`, hint: `HAVING AVG(retail_price) > 300`, sol: `SELECT category, ROUND(AVG(retail_price), 2) AS avg_price FROM products GROUP BY category HAVING AVG(retail_price) > 300;` },
    { prompt: `Count tracks per <code>artist_id</code> released in <b>2026</b> (release_date from 2026-01-01). Columns: <code>artist_id, tracks</code>.`, hint: `WHERE release_date >= '2026-01-01' GROUP BY artist_id`, sol: `SELECT artist_id, COUNT(*) AS tracks FROM tracks WHERE release_date >= '2026-01-01' GROUP BY artist_id;` },
  ],
  quiz: [
    { q: `You want categories with more than 5 products. Where does <code>COUNT(*) &gt; 5</code> go?`, opts: ['WHERE', 'HAVING', 'ORDER BY', 'SELECT'], a: 1, why: `Conditions on aggregates go in HAVING, which runs after grouping.` },
    { q: `Which clause runs first?`, opts: ['SELECT', 'WHERE', 'GROUP BY', 'ORDER BY'], a: 1, why: `FROM, then WHERE, then GROUP BY, HAVING, SELECT, ORDER BY, LIMIT.` },
    { q: `<code>SELECT city, name, COUNT(*) FROM users GROUP BY city</code> is a problem because…`, opts: ['COUNT needs a column', 'name is not grouped or aggregated', 'city can be NULL', 'Nothing is wrong'], a: 1, why: `Each city has many names; which one should the database show? Postgres would error.` },
  ] },

{ id: 'case', day: 2, title: 'CASE WHEN', min: 25,
  beats: [
    { say: `<code>CASE WHEN … THEN … ELSE … END</code> is SQL's if/else. Conditions are checked top to bottom and the first true one wins.`, sql: `SELECT name, retail_price,\n       CASE WHEN retail_price >= 1000 THEN 'grail'\n            WHEN retail_price >= 300  THEN 'premium'\n            ELSE 'everyday' END AS tier\nFROM products;` },
    { say: `You can group by a CASE to build buckets.`, sql: `SELECT CASE WHEN retail_price >= 300 THEN 'premium' ELSE 'everyday' END AS tier,\n       COUNT(*) AS products\nFROM products\nGROUP BY tier;` },
    { say: `The most useful pattern of the day: put CASE <b>inside</b> SUM to count only some rows. You get several metrics in one pass.`, sql: `SELECT COUNT(*) AS orders,\n       SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed,\n       SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled,\n       ROUND(100.0 * SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) / COUNT(*), 1) AS cancel_pct\nFROM orders;` },
    { say: `To group by month, cut the date: <code>strftime('%Y-%m', order_date)</code> turns '2026-03-15' into '2026-03'. Postgres writes this as <code>DATE_TRUNC('month', order_date)</code>; the idea is the same.`, sql: `SELECT strftime('%Y-%m', order_date) AS month, COUNT(*) AS orders\nFROM orders\nGROUP BY month\nORDER BY month;` },
  ],
  tasks: [
    { prompt: `For every product show <code>name, retail_price, price_band</code>: <b>'under 200'</b> below 200, <b>'200-499'</b> from 200 to 499.99, else <b>'500+'</b>.`, hint: `CASE WHEN retail_price < 200 THEN ... WHEN retail_price < 500 THEN ... ELSE ... END`, sol: `SELECT name, retail_price, CASE WHEN retail_price < 200 THEN 'under 200' WHEN retail_price < 500 THEN '200-499' ELSE '500+' END AS price_band FROM products;` },
    { prompt: `Count products per price band (same bands). Columns: <code>price_band, products</code>.`, hint: `GROUP BY the CASE expression (or its alias)`, sol: `SELECT CASE WHEN retail_price < 200 THEN 'under 200' WHEN retail_price < 500 THEN '200-499' ELSE '500+' END AS price_band, COUNT(*) AS products FROM products GROUP BY price_band;` },
    { prompt: `Per month, return <code>month, orders, completed, cancelled</code>. Sort by month.`, hint: `strftime('%Y-%m', order_date) plus two SUM(CASE…)`, ordered: true, sol: `SELECT strftime('%Y-%m', order_date) AS month, COUNT(*) AS orders, SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed, SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled FROM orders GROUP BY month ORDER BY month;` },
    { prompt: `Music: a play under 30 seconds is a <b>skip</b>. Return one row: <code>plays, skips, skip_pct</code> (rounded to 1).`, hint: `SUM(CASE WHEN seconds_played < 30 THEN 1 ELSE 0 END)`, sol: `SELECT COUNT(*) AS plays, SUM(CASE WHEN seconds_played < 30 THEN 1 ELSE 0 END) AS skips, ROUND(100.0 * SUM(CASE WHEN seconds_played < 30 THEN 1 ELSE 0 END) / COUNT(*), 1) AS skip_pct FROM plays;` },
  ],
  quiz: [
    { q: `A product costs 350. With <code>WHEN price &gt;= 100 THEN 'a' WHEN price &gt;= 300 THEN 'b'</code>, what's the label?`, opts: [`'a'`, `'b'`, 'Both', 'NULL'], a: 0, why: `The first true condition wins. Put the strictest condition first.` },
    { q: `CASE with no ELSE and no matching WHEN returns…`, opts: ['0', `''`, 'NULL', 'An error'], a: 2, why: `A missing ELSE means NULL.` },
    { q: `<code>SUM(CASE WHEN status = 'refunded' THEN 1 ELSE 0 END)</code> gives…`, opts: ['Refund revenue', 'Number of refunded orders', 'Refund rate', 'Number of statuses'], a: 1, why: `Each refunded row adds 1, everything else adds 0.` },
  ] },

{ id: 'd1check', day: 2, title: 'Basics checkpoint', min: 30,
  beats: [
    { say: `Last chapter of Day 2. No new ideas; you'll combine everything: SELECT, WHERE, NULL handling, sorting, aggregates, GROUP BY, HAVING and CASE. Read each question carefully, decide the grain of the answer first, then write it. Ask me if you get stuck.` },
  ],
  tasks: [
    { prompt: `Users per acquisition channel, with missing channels shown as <b>'unknown'</b>. Columns <code>channel, users</code>, most users first.`, hint: `COALESCE inside SELECT, GROUP BY 1 (the first column)`, ordered: true, sol: `SELECT COALESCE(acquisition_channel, 'unknown') AS channel, COUNT(*) AS users FROM users GROUP BY 1 ORDER BY users DESC, channel;` },
    { prompt: `Per category: <code>category, min_price, max_price, price_spread</code> (max − min). Biggest spread first.`, hint: `MAX(retail_price) - MIN(retail_price)`, ordered: true, sol: `SELECT category, MIN(retail_price) AS min_price, MAX(retail_price) AS max_price, MAX(retail_price) - MIN(retail_price) AS price_spread FROM products GROUP BY category ORDER BY price_spread DESC;` },
    { prompt: `Monthly listening hours: <code>month, hours</code> (rounded to 1), sorted by month.`, hint: `strftime('%Y-%m', played_at)`, ordered: true, sol: `SELECT strftime('%Y-%m', played_at) AS month, ROUND(SUM(seconds_played) / 3600.0, 1) AS hours FROM plays GROUP BY month ORDER BY month;` },
    { prompt: `Per country: <code>country, free, premium</code>, counting listeners on each plan. Sort by country.`, hint: `Two SUM(CASE WHEN plan = ... ) columns`, ordered: true, sol: `SELECT country, SUM(CASE WHEN plan = 'free' THEN 1 ELSE 0 END) AS free, SUM(CASE WHEN plan = 'premium' THEN 1 ELSE 0 END) AS premium FROM listeners GROUP BY country ORDER BY country;` },
    { prompt: `Months where more than <b>15%</b> of orders were cancelled or refunded. Columns <code>month, problem_pct</code> (rounded to 1).`, hint: `Compute the % with SUM(CASE…) and filter it with HAVING`, sol: `SELECT strftime('%Y-%m', order_date) AS month, ROUND(100.0 * SUM(CASE WHEN status IN ('cancelled', 'refunded') THEN 1 ELSE 0 END) / COUNT(*), 1) AS problem_pct FROM orders GROUP BY month HAVING 100.0 * SUM(CASE WHEN status IN ('cancelled', 'refunded') THEN 1 ELSE 0 END) / COUNT(*) > 15;` },
  ],
  quiz: [
    { q: `"Average order count per buyer". What's the grain of the first step?`, opts: ['One row per order', 'One row per buyer', 'One row per month', 'One row total'], a: 1, why: `First count orders per buyer (GROUP BY buyer_id), then average those counts.` },
    { q: `Which query fails in Postgres?`, opts: [`SELECT city, COUNT(*) FROM users GROUP BY city`, `SELECT name AS n FROM users WHERE n LIKE 'A%'`, `SELECT name AS n FROM users ORDER BY n`], a: 1, why: `WHERE runs before SELECT, so the alias n doesn't exist yet.` },
    { q: `To get a percentage that isn't rounded down to a whole number, you should…`, opts: ['Use ROUND first', 'Multiply by 100.0 before dividing', 'Use COUNT(DISTINCT)', 'Add LIMIT'], a: 1, why: `100.0 makes the math decimal so integer division doesn't drop the fraction.` },
  ] },

// ====================== DAY 2 (≈10 hours) ======================
{ id: 'join', day: 3, title: 'INNER JOIN', min: 45,
  beats: [
    { say: `Welcome to Day 3. So far you've worked with one table at a time. Real questions need several: "revenue by category" needs order_items <i>and</i> products. A <b>join</b> matches rows from two tables on a condition, almost always a key in one equal to a foreign key in the other.` },
    { say: `<code>orders.buyer_id</code> points at <code>users.user_id</code>. Give each table a short alias and prefix every column so it's clear where it comes from.`, sql: `SELECT o.order_id, o.order_date, u.name, u.city\nFROM orders o\nJOIN users u ON u.user_id = o.buyer_id\nLIMIT 10;` },
    { say: `<code>JOIN</code> means <code>INNER JOIN</code>: it keeps only rows that have a match on <b>both</b> sides. Chain joins to walk across tables: plays → tracks → artists.`, sql: `SELECT a.name AS artist, t.title, p.played_at\nFROM plays p\nJOIN tracks t  ON t.track_id = p.track_id\nJOIN artists a ON a.artist_id = t.artist_id\nLIMIT 10;` },
    { say: `Joins and GROUP BY together answer most business questions. Here: revenue (GMV) per category from completed orders.`, sql: `SELECT p.category,\n       ROUND(SUM(oi.quantity * oi.unit_price), 2) AS gmv\nFROM order_items oi\nJOIN orders o   ON o.order_id = oi.order_id\nJOIN products p ON p.product_id = oi.product_id\nWHERE o.status = 'completed'\nGROUP BY p.category\nORDER BY gmv DESC;` },
  ],
  tasks: [
    { prompt: `For every order show <code>order_id, order_date, name</code> (the buyer's name).`, hint: `orders o JOIN users u ON u.user_id = o.buyer_id`, sol: `SELECT o.order_id, o.order_date, u.name FROM orders o JOIN users u ON u.user_id = o.buyer_id;` },
    { prompt: `For every track show <code>title, artist</code> (the artist's name).`, hint: `tracks JOIN artists`, sol: `SELECT t.title, a.name AS artist FROM tracks t JOIN artists a ON a.artist_id = t.artist_id;` },
    { prompt: `Plays per genre: <code>genre, plays</code>, most plays first.`, hint: `plays → tracks → artists, GROUP BY genre`, ordered: true, sol: `SELECT a.genre, COUNT(*) AS plays FROM plays p JOIN tracks t ON t.track_id = p.track_id JOIN artists a ON a.artist_id = t.artist_id GROUP BY a.genre ORDER BY plays DESC;` },
    { prompt: `Top 5 artists by plays: <code>name, plays</code>, most first, ties by name.`, hint: `GROUP BY a.artist_id, a.name ORDER BY plays DESC, a.name LIMIT 5`, ordered: true, sol: `SELECT a.name, COUNT(*) AS plays FROM plays p JOIN tracks t ON t.track_id = p.track_id JOIN artists a ON a.artist_id = t.artist_id GROUP BY a.artist_id, a.name ORDER BY plays DESC, a.name LIMIT 5;` },
    { prompt: `Units sold per brand on <b>completed</b> orders: <code>brand, units</code> (SUM of quantity), most first, ties by brand.`, hint: `order_items → orders (status) → products (brand)`, ordered: true, sol: `SELECT p.brand, SUM(oi.quantity) AS units FROM order_items oi JOIN orders o ON o.order_id = oi.order_id JOIN products p ON p.product_id = oi.product_id WHERE o.status = 'completed' GROUP BY p.brand ORDER BY units DESC, p.brand;` },
    { prompt: `GMV per buyer <b>city</b> for completed orders: <code>city, gmv</code> (rounded to 2), leaving out unknown cities, highest first.`, hint: `Three tables: order_items, orders, users`, ordered: true, sol: `SELECT u.city, ROUND(SUM(oi.quantity * oi.unit_price), 2) AS gmv FROM order_items oi JOIN orders o ON o.order_id = oi.order_id JOIN users u ON u.user_id = o.buyer_id WHERE o.status = 'completed' AND u.city IS NOT NULL GROUP BY u.city ORDER BY gmv DESC;` },
  ],
  quiz: [
    { q: `An INNER JOIN between orders and users keeps…`, opts: ['All users', 'All orders', 'Only orders that have a matching user', 'Everything from both'], a: 2, why: `Inner joins keep only matched pairs.` },
    { q: `Why alias tables (<code>orders o</code>)?`, opts: ['It makes queries faster', 'Shorter, unambiguous column references', 'It is required by SQL', 'It removes duplicates'], a: 1, why: `Readability, and it's required when two tables share a column name.` },
    { q: `To get artist names for plays you must go through…`, opts: ['listeners', 'tracks', 'users', 'events'], a: 1, why: `plays has track_id, tracks has artist_id. Follow the keys.` },
  ] },

{ id: 'left', day: 3, title: 'LEFT JOIN and what is missing', min: 45,
  beats: [
    { say: `<code>LEFT JOIN</code> keeps <b>every</b> row from the left table. Where there's no match, the right side's columns come back as NULL. Use it whenever the question says "for every X", including the X's with no activity.`, sql: `SELECT u.user_id, u.name, o.order_id\nFROM users u\nLEFT JOIN orders o ON o.buyer_id = u.user_id\nWHERE u.user_id <= 10;` },
    { say: `To count after a LEFT JOIN, count a column from the right table, like <code>COUNT(o.order_id)</code>. <code>COUNT(*)</code> would count the empty match as 1 and give non-buyers 1 order.`, sql: `SELECT u.user_id, u.name,\n       COUNT(*)          AS wrong_count,\n       COUNT(o.order_id) AS right_count\nFROM users u\nLEFT JOIN orders o ON o.buyer_id = u.user_id\nGROUP BY u.user_id, u.name\nORDER BY right_count\nLIMIT 6;` },
    { say: `The <b>anti-join</b>: LEFT JOIN, then keep the rows where the right side is NULL. That's how you answer "who never…" or "what never…".`, sql: `SELECT p.product_id, p.name\nFROM products p\nLEFT JOIN order_items oi ON oi.product_id = p.product_id\nWHERE oi.product_id IS NULL;` },
    { say: `There's also RIGHT JOIN (the mirror image) and FULL OUTER JOIN (keep everything from both sides). In practice people swap the table order and use LEFT JOIN. Knowing they exist is enough.` },
  ],
  tasks: [
    { prompt: `For <b>every</b> user: <code>user_id, name, orders</code> (any status), including users with 0.`, hint: `LEFT JOIN orders, COUNT(o.order_id)`, sol: `SELECT u.user_id, u.name, COUNT(o.order_id) AS orders FROM users u LEFT JOIN orders o ON o.buyer_id = u.user_id GROUP BY u.user_id, u.name;` },
    { prompt: `Users who have <b>never</b> placed an order: <code>user_id, name</code>.`, hint: `LEFT JOIN … WHERE o.order_id IS NULL`, sol: `SELECT u.user_id, u.name FROM users u LEFT JOIN orders o ON o.buyer_id = u.user_id WHERE o.order_id IS NULL;` },
    { prompt: `For every product: <code>name, times_ordered</code> (number of order_items rows, any status), including 0.`, hint: `products LEFT JOIN order_items`, sol: `SELECT p.name, COUNT(oi.order_id) AS times_ordered FROM products p LEFT JOIN order_items oi ON oi.product_id = p.product_id GROUP BY p.product_id, p.name;` },
    { prompt: `How many users never placed an order? One column: <code>non_buyers</code>.`, hint: `Wrap the anti-join in COUNT(*)`, sol: `SELECT COUNT(*) AS non_buyers FROM users u LEFT JOIN orders o ON o.buyer_id = u.user_id WHERE o.order_id IS NULL;` },
    { prompt: `Users who <b>visited</b> (event_type 'visit') but never placed an order: <code>user_id</code> (distinct).`, hint: `events (visits) LEFT JOIN orders, keep where order is NULL`, sol: `SELECT DISTINCT e.user_id FROM events e LEFT JOIN orders o ON o.buyer_id = e.user_id WHERE e.event_type = 'visit' AND o.order_id IS NULL;` },
  ],
  quiz: [
    { q: `"Show every artist and their play count." Which join?`, opts: ['INNER JOIN', 'LEFT JOIN from artists', 'LEFT JOIN from plays', 'No join'], a: 1, why: `Start from the table you want every row of, then LEFT JOIN the activity.` },
    { q: `After a LEFT JOIN, a user with no orders has <code>o.order_id</code> equal to…`, opts: ['0', 'NULL', `''`, 'The user_id'], a: 1, why: `Unmatched right-side columns are NULL.` },
    { q: `Which count gives 0 for a user with no orders?`, opts: ['COUNT(*)', 'COUNT(o.order_id)', 'COUNT(u.user_id)', 'SUM(1)'], a: 1, why: `COUNT(column) skips the NULL from the missing match.` },
  ] },

{ id: 'traps', day: 3, title: 'Join traps', min: 40,
  beats: [
    { say: `Two bugs cause most wrong join numbers. Bug one: a filter on the right table in <b>WHERE</b> deletes the NULL rows that LEFT JOIN just kept, quietly turning it into an inner join. Put right-table filters in <b>ON</b>. Compare these counts.`, sql: `SELECT 'filter in ON' AS version, COUNT(DISTINCT u.user_id) AS users\nFROM users u\nLEFT JOIN orders o ON o.buyer_id = u.user_id AND o.status = 'refunded'\nUNION ALL\nSELECT 'filter in WHERE', COUNT(DISTINCT u.user_id)\nFROM users u\nLEFT JOIN orders o ON o.buyer_id = u.user_id\nWHERE o.status = 'refunded';` },
    { say: `Bug two is <b>fan-out</b>. Join orders (one row per order) to order_items (many rows per order) and every order row is repeated once per item. Count or sum an order-level thing after that and you over-count.`, sql: `SELECT COUNT(*) AS rows_after_join,\n       COUNT(DISTINCT o.order_id) AS real_orders\nFROM orders o\nJOIN order_items oi ON oi.order_id = o.order_id;` },
    { say: `Fixes: use <code>COUNT(DISTINCT …)</code>, or sum only columns that live at the many-side's grain, or aggregate before joining (you'll learn CTEs soon). Always ask: <i>did this join change my grain?</i>` },
    { say: `A <b>self-join</b> joins a table to itself under two aliases, to compare rows with other rows. <code>a.id &lt; b.id</code> stops a row pairing with itself and stops each pair showing twice.`, sql: `SELECT a.name AS product_a, b.name AS product_b, a.brand\nFROM products a\nJOIN products b ON a.brand = b.brand AND a.product_id < b.product_id;` },
    { say: `<code>UNION ALL</code> stacks two results with the same columns. <code>UNION</code> also removes duplicate rows, which is slower. Default to UNION ALL.` },
  ],
  tasks: [
    { prompt: `For <b>every</b> user: <code>user_id, name, completed_orders</code>, including 0. Only completed orders count.`, hint: `Put o.status = 'completed' in the ON clause`, sol: `SELECT u.user_id, u.name, COUNT(o.order_id) AS completed_orders FROM users u LEFT JOIN orders o ON o.buyer_id = u.user_id AND o.status = 'completed' GROUP BY u.user_id, u.name;` },
    { prompt: `Per acquisition channel (missing as <b>'unknown'</b>), completed orders only: <code>channel, orders, gmv</code>. orders must count each order once; gmv rounded to 2.`, hint: `COUNT(DISTINCT o.order_id) because order_items fans out`, sol: `SELECT COALESCE(u.acquisition_channel, 'unknown') AS channel, COUNT(DISTINCT o.order_id) AS orders, ROUND(SUM(oi.quantity * oi.unit_price), 2) AS gmv FROM orders o JOIN users u ON u.user_id = o.buyer_id JOIN order_items oi ON oi.order_id = o.order_id WHERE o.status = 'completed' GROUP BY 1;` },
    { prompt: `Pairs of users who signed up on the <b>same day</b> in the <b>same city</b>: <code>user_a, user_b, city, signup_date</code> with user_a &lt; user_b.`, hint: `users a JOIN users b ON city, signup_date and a.user_id < b.user_id`, sol: `SELECT a.user_id AS user_a, b.user_id AS user_b, a.city, a.signup_date FROM users a JOIN users b ON a.city = b.city AND a.signup_date = b.signup_date AND a.user_id < b.user_id;` },
    { prompt: `One list of every artist name and every product brand: a single column <code>label</code>, no duplicates.`, hint: `SELECT name AS label FROM artists UNION SELECT brand FROM products`, sol: `SELECT name AS label FROM artists UNION SELECT brand FROM products;` },
  ],
  quiz: [
    { q: `LEFT JOIN orders, then <code>WHERE o.status = 'completed'</code>. Users with no orders…`, opts: ['Stay, with NULLs', 'Disappear', 'Get counted twice'], a: 1, why: `NULL = 'completed' isn't true, so WHERE drops them. Move the filter into ON.` },
    { q: `You join orders to order_items and SUM a shipping fee stored on orders. The total will be…`, opts: ['Correct', 'Too low', 'Too high for multi-item orders'], a: 2, why: `Fan-out repeats the order row per item, so its fee is added several times.` },
    { q: `UNION vs UNION ALL?`, opts: ['Same thing', 'UNION removes duplicates', 'UNION ALL removes duplicates', 'UNION needs ORDER BY'], a: 1, why: `UNION de-duplicates; UNION ALL keeps every row and is faster.` },
  ] },

{ id: 'dates', day: 4, title: 'Dates and text', min: 40,
  beats: [
    { say: `Date functions differ most across databases, so learn the ideas and look up the spelling. In SQLite: <code>strftime(format, date)</code> extracts parts, <code>date(d, '+7 days')</code> does math, <code>julianday(b) - julianday(a)</code> gives days between.`, sql: `SELECT order_date,\n       strftime('%Y', order_date) AS year,\n       strftime('%m', order_date) AS month,\n       strftime('%w', order_date) AS weekday_0_sun,\n       date(order_date, '+30 days') AS plus_30,\n       julianday('2026-10-01') - julianday(order_date) AS days_ago\nFROM orders\nLIMIT 5;` },
    { say: `Timestamps work the same way. <code>%H</code> is the hour, and <code>date(played_at)</code> drops the time part.`, sql: `SELECT strftime('%H', played_at) AS hour, COUNT(*) AS plays\nFROM plays\nGROUP BY hour\nORDER BY hour;` },
    { say: `Text functions: <code>||</code> joins text, <code>UPPER</code>/<code>LOWER</code>, <code>LENGTH</code>, <code>SUBSTR(text, start, length)</code>, <code>REPLACE</code>, <code>TRIM</code>.`, sql: `SELECT name,\n       UPPER(name) AS shout,\n       LENGTH(name) AS chars,\n       SUBSTR(name, 1, INSTR(name, ' ') - 1) AS first_name,\n       name || ' (' || COALESCE(city, '?') || ')' AS label\nFROM users\nLIMIT 5;` },
    { say: `Conversion: <code>CAST(x AS INTEGER)</code>, <code>CAST(x AS REAL)</code>, <code>CAST(x AS TEXT)</code>. You'll need it when a date part like '03' has to become the number 3.` },
  ],
  tasks: [
    { prompt: `Signups per month: <code>month, signups</code>, sorted by month.`, hint: `strftime('%Y-%m', signup_date)`, ordered: true, sol: `SELECT strftime('%Y-%m', signup_date) AS month, COUNT(*) AS signups FROM users GROUP BY month ORDER BY month;` },
    { prompt: `Plays by hour of day for the <b>evening</b> (hours 18 to 23): <code>hour, plays</code>, sorted by hour.`, hint: `strftime('%H', played_at) BETWEEN '18' AND '23'`, ordered: true, sol: `SELECT strftime('%H', played_at) AS hour, COUNT(*) AS plays FROM plays WHERE strftime('%H', played_at) BETWEEN '18' AND '23' GROUP BY hour ORDER BY hour;` },
    { prompt: `Orders per weekday: <code>weekday, orders</code> where weekday is <code>strftime('%w', order_date)</code> (0 = Sunday). Sort by weekday.`, hint: `GROUP BY strftime('%w', order_date)`, ordered: true, sol: `SELECT strftime('%w', order_date) AS weekday, COUNT(*) AS orders FROM orders GROUP BY weekday ORDER BY weekday;` },
    { prompt: `For each listener, a single column <code>label</code> like <b>lofi_owl8 · premium</b> (username, a space, a middle dot ·, a space, plan).`, hint: `username || ' · ' || plan`, sol: `SELECT username || ' · ' || plan AS label FROM listeners;` },
    { prompt: `Orders placed within <b>7 days</b> of the buyer's signup: <code>order_id, buyer_id, days_after_signup</code> (whole days, as an integer).`, hint: `CAST(julianday(o.order_date) - julianday(u.signup_date) AS INTEGER) and a WHERE on the same expression`, sol: `SELECT o.order_id, o.buyer_id, CAST(julianday(o.order_date) - julianday(u.signup_date) AS INTEGER) AS days_after_signup FROM orders o JOIN users u ON u.user_id = o.buyer_id WHERE julianday(o.order_date) - julianday(u.signup_date) <= 7;` },
  ],
  quiz: [
    { q: `<code>strftime('%Y-%m', '2026-07-19')</code> returns…`, opts: [`'2026-07'`, `'07'`, `'2026'`, `'2026-07-01'`], a: 0, why: `%Y is the year and %m the month, joined by the dash in the format.` },
    { q: `In SQLite, how do you join two pieces of text?`, opts: ['a + b', 'a || b', 'a & b', 'JOIN(a, b)'], a: 1, why: `|| concatenates. MySQL and BigQuery use CONCAT().` },
    { q: `Postgres equivalent of <code>strftime('%Y-%m', d)</code> for grouping by month?`, opts: [`DATE_TRUNC('month', d)`, `MONTH(d)`, `d::month`, `TRUNC(d)`], a: 0, why: `DATE_TRUNC('month', d) gives the first day of the month.` },
  ] },

{ id: 'sub', day: 4, title: 'Subqueries', min: 45,
  beats: [
    { say: `A subquery is a query inside another query, in parentheses. A <b>scalar</b> subquery returns one value and can be used like a number.`, sql: `SELECT name, retail_price\nFROM products\nWHERE retail_price > (SELECT AVG(retail_price) FROM products)\nORDER BY retail_price DESC;` },
    { say: `A subquery that returns a <b>list</b> goes with <code>IN</code>.`, sql: `SELECT user_id, name\nFROM users\nWHERE user_id IN (SELECT buyer_id FROM orders WHERE status = 'refunded');` },
    { say: `A subquery in <code>FROM</code> acts like a temporary table. Give it an alias. This is how you aggregate twice: first per buyer, then over buyers.`, sql: `SELECT ROUND(AVG(n), 2) AS avg_orders_per_buyer\nFROM (SELECT buyer_id, COUNT(*) AS n FROM orders GROUP BY buyer_id) AS per_buyer;` },
    { say: `A <b>correlated</b> subquery refers to the outer row. <code>EXISTS</code> asks "is there at least one matching row?". <code>NOT EXISTS</code> is the safest anti-join. Avoid <code>NOT IN (subquery)</code> when the list can contain a NULL: one NULL makes it return nothing.`, sql: `SELECT l.listener_id, l.username\nFROM listeners l\nWHERE l.plan = 'free'\n  AND EXISTS (SELECT 1 FROM plays p\n              WHERE p.listener_id = l.listener_id\n                AND p.seconds_played < 30);` },
  ],
  tasks: [
    { prompt: `Tracks longer than the average track: <code>title, duration_sec</code>.`, hint: `WHERE duration_sec > (SELECT AVG(duration_sec) FROM tracks)`, sol: `SELECT title, duration_sec FROM tracks WHERE duration_sec > (SELECT AVG(duration_sec) FROM tracks);` },
    { prompt: `Products priced above the average of <b>their own category</b>: <code>name, category, retail_price</code>.`, hint: `Correlated: (SELECT AVG(retail_price) FROM products p2 WHERE p2.category = p.category)`, sol: `SELECT name, category, retail_price FROM products p WHERE retail_price > (SELECT AVG(retail_price) FROM products p2 WHERE p2.category = p.category);` },
    { prompt: `Users with at least one <b>cancelled</b> order, using <code>IN</code>: <code>user_id, name</code>.`, hint: `user_id IN (SELECT buyer_id FROM orders WHERE …)`, sol: `SELECT user_id, name FROM users WHERE user_id IN (SELECT buyer_id FROM orders WHERE status = 'cancelled');` },
    { prompt: `Users who never ordered, using <code>NOT EXISTS</code>: <code>user_id, name</code>.`, hint: `WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.buyer_id = u.user_id)`, sol: `SELECT u.user_id, u.name FROM users u WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.buyer_id = u.user_id);` },
    { prompt: `<b>Free</b> listeners who played at least one <b>k-pop</b> track: <code>listener_id, username</code>. Use EXISTS.`, hint: `EXISTS (SELECT 1 FROM plays JOIN tracks JOIN artists WHERE … = l.listener_id AND a.genre = 'k-pop')`, sol: `SELECT l.listener_id, l.username FROM listeners l WHERE l.plan = 'free' AND EXISTS (SELECT 1 FROM plays p JOIN tracks t ON t.track_id = p.track_id JOIN artists a ON a.artist_id = t.artist_id WHERE p.listener_id = l.listener_id AND a.genre = 'k-pop');` },
    { prompt: `Average plays per listener, as one value <code>avg_plays</code> (rounded to 1). Use a subquery in FROM.`, hint: `FROM (SELECT listener_id, COUNT(*) AS n FROM plays GROUP BY listener_id)`, sol: `SELECT ROUND(AVG(n), 1) AS avg_plays FROM (SELECT listener_id, COUNT(*) AS n FROM plays GROUP BY listener_id) AS t;` },
  ],
  quiz: [
    { q: `<code>WHERE id NOT IN (1, 2, NULL)</code> returns…`, opts: ['All rows except 1 and 2', 'No rows', 'Only NULL rows', 'An error'], a: 1, why: `id <> NULL is unknown for every row, so nothing passes. Use NOT EXISTS.` },
    { q: `A scalar subquery must return…`, opts: ['Exactly one row and one column', 'Any number of rows', 'One column, many rows', 'A table'], a: 0, why: `It's used as a single value.` },
    { q: `A correlated subquery…`, opts: ['Runs once in total', 'Refers to a column of the outer query', 'Must be in FROM', 'Cannot use aggregates'], a: 1, why: `It depends on the current outer row, like p2.category = p.category.` },
  ] },

{ id: 'cte', day: 4, title: 'CTEs: thinking in steps', min: 50,
  beats: [
    { say: `A <b>CTE</b> (Common Table Expression) names a step with <code>WITH name AS (…)</code>. Later steps and the final query can use it like a table. Your SQL then reads top to bottom like your reasoning.`, sql: `WITH per_buyer AS (\n  SELECT buyer_id, COUNT(*) AS orders\n  FROM orders\n  GROUP BY buyer_id\n)\nSELECT orders, COUNT(*) AS buyers\nFROM per_buyer\nGROUP BY orders\nORDER BY orders;` },
    { say: `Chain several, separated by commas. Each step has <b>one grain</b>. This fixes fan-out properly: total each order first, then work with order totals.`, sql: `WITH order_totals AS (          -- one row per order\n  SELECT o.order_id, o.buyer_id, SUM(oi.quantity * oi.unit_price) AS total\n  FROM orders o JOIN order_items oi ON oi.order_id = o.order_id\n  WHERE o.status = 'completed'\n  GROUP BY o.order_id, o.buyer_id\n),\nbuyer_stats AS (                -- one row per buyer\n  SELECT buyer_id, COUNT(*) AS orders, ROUND(AVG(total), 2) AS aov\n  FROM order_totals GROUP BY buyer_id\n)\nSELECT * FROM buyer_stats ORDER BY aov DESC LIMIT 5;` },
    { say: `In interviews, say each step out loud as you write it ("first I'll get one row per order…"). And when something's wrong, run each CTE on its own to find the broken step.` },
    { say: `A <b>recursive</b> CTE repeats until a condition stops it. The everyday use is a <b>date spine</b>: one row per day, so days with zero orders still show up.`, sql: `WITH RECURSIVE days(d) AS (\n  SELECT '2026-03-01'\n  UNION ALL\n  SELECT date(d, '+1 day') FROM days WHERE d < '2026-03-10'\n)\nSELECT d, COUNT(o.order_id) AS orders\nFROM days\nLEFT JOIN orders o ON o.order_date = d\nGROUP BY d;` },
  ],
  tasks: [
    { prompt: `Using a CTE of orders per buyer: how many buyers have exactly 1 order, 2 orders, etc.? Columns <code>orders, buyers</code>, sorted by orders.`, hint: `WITH per_buyer AS (...) SELECT orders, COUNT(*) … GROUP BY orders`, ordered: true, sol: `WITH per_buyer AS (SELECT buyer_id, COUNT(*) AS orders FROM orders GROUP BY buyer_id) SELECT orders, COUNT(*) AS buyers FROM per_buyer GROUP BY orders ORDER BY orders;` },
    { prompt: `Users whose <b>first</b> order was cancelled (first = lowest order_id): <code>user_id, name</code>.`, hint: `CTE: MIN(order_id) per buyer. Join back to orders for its status.`, sol: `WITH firsts AS (SELECT buyer_id, MIN(order_id) AS first_order_id FROM orders GROUP BY buyer_id) SELECT u.user_id, u.name FROM firsts f JOIN orders o ON o.order_id = f.first_order_id JOIN users u ON u.user_id = f.buyer_id WHERE o.status = 'cancelled';` },
    { prompt: `One row: <code>buyers</code> (with ≥1 completed order), <code>over_500</code> (whose average completed-order total is above 500), and <code>pct</code> (rounded to 1).`, hint: `CTE 1 order totals, CTE 2 AOV per buyer, then count with CASE`, sol: `WITH order_totals AS (SELECT o.order_id, o.buyer_id, SUM(oi.quantity * oi.unit_price) AS total FROM orders o JOIN order_items oi ON oi.order_id = o.order_id WHERE o.status = 'completed' GROUP BY o.order_id, o.buyer_id), aov AS (SELECT buyer_id, AVG(total) AS aov FROM order_totals GROUP BY buyer_id) SELECT COUNT(*) AS buyers, SUM(CASE WHEN aov > 500 THEN 1 ELSE 0 END) AS over_500, ROUND(100.0 * SUM(CASE WHEN aov > 500 THEN 1 ELSE 0 END) / COUNT(*), 1) AS pct FROM aov;` },
    { prompt: `Tracks with more plays than the average track: <code>title, plays</code>. (Average over tracks with at least one play.)`, hint: `CTE plays per track; WHERE plays > (SELECT AVG(plays) FROM cte)`, sol: `WITH per_track AS (SELECT t.track_id, t.title, COUNT(*) AS plays FROM plays p JOIN tracks t ON t.track_id = p.track_id GROUP BY t.track_id, t.title) SELECT title, plays FROM per_track WHERE plays > (SELECT AVG(plays) FROM per_track);` },
    { prompt: `Every day of <b>March 2026</b> with its order count, zeros included: <code>day, orders</code>, sorted by day.`, hint: `Recursive date spine to '2026-03-31', LEFT JOIN orders`, ordered: true, sol: `WITH RECURSIVE days(d) AS (SELECT '2026-03-01' UNION ALL SELECT date(d, '+1 day') FROM days WHERE d < '2026-03-31') SELECT d AS day, COUNT(o.order_id) AS orders FROM days LEFT JOIN orders o ON o.order_date = d GROUP BY d ORDER BY d;` },
  ],
  quiz: [
    { q: `What's the main benefit of CTEs?`, opts: ['They always run faster', 'Readable step-by-step logic you can debug piece by piece', 'They store data permanently', 'They replace indexes'], a: 1, why: `CTEs are about clarity. Performance is usually the same as a subquery.` },
    { q: `How do you write two CTEs?`, opts: ['WITH a AS (...) WITH b AS (...)', 'WITH a AS (...), b AS (...)', 'WITH a, b AS (...)', 'CTE a; CTE b;'], a: 1, why: `One WITH, steps separated by commas.` },
    { q: `Why use a date spine?`, opts: ['To speed up queries', 'So days with zero activity still appear', 'To remove duplicates', 'To convert time zones'], a: 1, why: `GROUP BY on orders alone can't produce a day with no orders.` },
  ] },

{ id: 'rank', day: 5, title: 'Window functions: ranking', min: 50,
  beats: [
    { say: `GROUP BY collapses rows into one per group. A <b>window function</b> calculates across related rows but keeps every row. Syntax: <code>FUNCTION() OVER (PARTITION BY … ORDER BY …)</code>. PARTITION BY is like GROUP BY without collapsing.`, sql: `SELECT name, category, retail_price,\n       ROUND(AVG(retail_price) OVER (PARTITION BY category), 2) AS category_avg\nFROM products\nORDER BY category, retail_price DESC;` },
    { say: `Three ranking functions differ only on ties. For 100, 90, 90, 80: <code>ROW_NUMBER</code> gives 1,2,3,4; <code>RANK</code> gives 1,2,2,4; <code>DENSE_RANK</code> gives 1,2,2,3.`, sql: `SELECT buyer_id, COUNT(*) AS orders,\n       ROW_NUMBER() OVER (ORDER BY COUNT(*) DESC) AS row_num,\n       RANK()       OVER (ORDER BY COUNT(*) DESC) AS rnk,\n       DENSE_RANK() OVER (ORDER BY COUNT(*) DESC) AS dense\nFROM orders\nGROUP BY buyer_id\nORDER BY orders DESC\nLIMIT 10;` },
    { say: `"Top N per group" is the most common window question in interviews. Number the rows inside each group, then keep the first N. Window functions run after WHERE, so filter in an outer query or a CTE.`, sql: `WITH ranked AS (\n  SELECT category, name, retail_price,\n         ROW_NUMBER() OVER (PARTITION BY category\n                            ORDER BY retail_price DESC, product_id) AS rn\n  FROM products\n)\nSELECT category, name, retail_price\nFROM ranked\nWHERE rn <= 2;` },
    { say: `Always add a tie-breaker (like <code>product_id</code>) to ROW_NUMBER's ORDER BY, or the result can change between runs. And a window with an empty OVER () covers the whole table: <code>SUM(x) OVER ()</code> is the grand total, handy for "% of total".` },
  ],
  tasks: [
    { prompt: `Every product with <code>name, category, retail_price, price_rank</code>: its DENSE_RANK by price within its category (1 = most expensive).`, hint: `DENSE_RANK() OVER (PARTITION BY category ORDER BY retail_price DESC)`, sol: `SELECT name, category, retail_price, DENSE_RANK() OVER (PARTITION BY category ORDER BY retail_price DESC) AS price_rank FROM products;` },
    { prompt: `The 2 most expensive products in each category: <code>category, name, retail_price</code>. Ties: lower product_id wins.`, hint: `ROW_NUMBER in a CTE, keep rn <= 2`, sol: `WITH ranked AS (SELECT category, name, retail_price, ROW_NUMBER() OVER (PARTITION BY category ORDER BY retail_price DESC, product_id) AS rn FROM products) SELECT category, name, retail_price FROM ranked WHERE rn <= 2;` },
    { prompt: `The most-played track in each genre: <code>genre, title, plays</code>. Ties: lower track_id wins.`, hint: `CTE plays per (genre, track), then ROW_NUMBER partitioned by genre`, sol: `WITH per_track AS (SELECT a.genre, t.track_id, t.title, COUNT(*) AS plays FROM plays p JOIN tracks t ON t.track_id = p.track_id JOIN artists a ON a.artist_id = t.artist_id GROUP BY a.genre, t.track_id, t.title), ranked AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY genre ORDER BY plays DESC, track_id) AS rn FROM per_track) SELECT genre, title, plays FROM ranked WHERE rn = 1;` },
    { prompt: `Each listener's favourite artist: <code>listener_id, artist, plays</code>. Ties: lower artist_id wins.`, hint: `CTE plays per (listener, artist), ROW_NUMBER partitioned by listener_id`, sol: `WITH per_pair AS (SELECT p.listener_id, a.artist_id, a.name AS artist, COUNT(*) AS plays FROM plays p JOIN tracks t ON t.track_id = p.track_id JOIN artists a ON a.artist_id = t.artist_id GROUP BY p.listener_id, a.artist_id, a.name), ranked AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY listener_id ORDER BY plays DESC, artist_id) AS rn FROM per_pair) SELECT listener_id, artist, plays FROM ranked WHERE rn = 1;` },
    { prompt: `Share of the catalog per category: <code>category, products, pct_of_total</code> (rounded to 1).`, hint: `100.0 * COUNT(*) / SUM(COUNT(*)) OVER ()`, sol: `SELECT category, COUNT(*) AS products, ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 1) AS pct_of_total FROM products GROUP BY category;` },
  ],
  quiz: [
    { q: `Scores 50, 40, 40, 30. What does RANK() give the 30?`, opts: ['3', '4', '2', '1'], a: 1, why: `RANK leaves a gap after ties: 1, 2, 2, 4. DENSE_RANK would give 3.` },
    { q: `Can you write <code>WHERE ROW_NUMBER() OVER (…) = 1</code>?`, opts: ['Yes', 'No, filter in an outer query or CTE'], a: 1, why: `Windows are computed after WHERE. (Snowflake and BigQuery offer QUALIFY as a shortcut.)` },
    { q: `What does PARTITION BY do?`, opts: ['Sorts the result', 'Splits rows into groups for the window without collapsing them', 'Removes duplicates', 'Same as GROUP BY'], a: 1, why: `Each partition gets its own ranking or total, and every row stays.` },
  ] },

{ id: 'lag', day: 5, title: 'Window functions: LAG and running totals', min: 50,
  beats: [
    { say: `<code>LAG(col)</code> reads the value from the previous row in the window; <code>LEAD(col)</code> reads the next one. That's how you get "change since last month" or "days since the last purchase".`, sql: `WITH monthly AS (\n  SELECT strftime('%Y-%m', order_date) AS month, COUNT(*) AS orders\n  FROM orders GROUP BY month\n)\nSELECT month, orders,\n       LAG(orders) OVER (ORDER BY month) AS prev,\n       orders - LAG(orders) OVER (ORDER BY month) AS change\nFROM monthly;` },
    { say: `Add PARTITION BY to restart for each person. Here: days between each buyer's consecutive orders.`, sql: `SELECT buyer_id, order_id, order_date,\n       LAG(order_date) OVER (PARTITION BY buyer_id ORDER BY order_id) AS prev_date\nFROM orders\nWHERE buyer_id IN (1, 129)\nORDER BY buyer_id, order_id;` },
    { say: `An aggregate with ORDER BY inside OVER becomes <b>cumulative</b>: a running total. A <b>frame</b> like <code>ROWS BETWEEN 6 PRECEDING AND CURRENT ROW</code> gives a 7-row moving average.`, sql: `WITH daily AS (\n  SELECT order_date AS day, COUNT(*) AS orders\n  FROM orders\n  WHERE order_date LIKE '2026-07%'\n  GROUP BY order_date\n)\nSELECT day, orders,\n       SUM(orders) OVER (ORDER BY day) AS running_total,\n       ROUND(AVG(orders) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS avg_3\nFROM daily;` },
    { say: `A trap: LAG looks at the previous <i>row</i>, not the previous <i>day</i>. If some days are missing, "yesterday" may be three days ago. Use a date spine first when gaps matter.` },
  ],
  tasks: [
    { prompt: `Monthly orders with change vs the previous month: <code>month, orders, change</code> (NULL for the first month). Sorted by month.`, hint: `CTE monthly counts, then orders - LAG(orders) OVER (ORDER BY month)`, ordered: true, sol: `WITH monthly AS (SELECT strftime('%Y-%m', order_date) AS month, COUNT(*) AS orders FROM orders GROUP BY month) SELECT month, orders, orders - LAG(orders) OVER (ORDER BY month) AS change FROM monthly ORDER BY month;` },
    { prompt: `For every order: <code>buyer_id, order_id, days_since_prev</code>, whole days since that buyer's previous order (NULL for their first).`, hint: `CAST(julianday(order_date) - julianday(LAG(order_date) OVER (PARTITION BY buyer_id ORDER BY order_id)) AS INTEGER)`, sol: `SELECT buyer_id, order_id, CAST(julianday(order_date) - julianday(LAG(order_date) OVER (PARTITION BY buyer_id ORDER BY order_id)) AS INTEGER) AS days_since_prev FROM orders;` },
    { prompt: `June 2026 running GMV from completed orders: <code>day, gmv, running_gmv</code> (both rounded to 2), one row per day that had sales, sorted by day.`, hint: `CTE of daily GMV, then SUM(gmv) OVER (ORDER BY day)`, ordered: true, sol: `WITH daily AS (SELECT o.order_date AS day, SUM(oi.quantity * oi.unit_price) AS gmv FROM orders o JOIN order_items oi ON oi.order_id = o.order_id WHERE o.status = 'completed' AND o.order_date BETWEEN '2026-06-01' AND '2026-06-30' GROUP BY o.order_date) SELECT day, ROUND(gmv, 2) AS gmv, ROUND(SUM(gmv) OVER (ORDER BY day), 2) AS running_gmv FROM daily ORDER BY day;` },
    { prompt: `August 2026 daily plays with a 7-row moving average: <code>day, plays, avg_7d</code> (rounded to 1), sorted by day.`, hint: `AVG(plays) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)`, ordered: true, sol: `WITH daily AS (SELECT date(played_at) AS day, COUNT(*) AS plays FROM plays WHERE played_at >= '2026-08-01' AND played_at < '2026-09-01' GROUP BY date(played_at)) SELECT day, plays, ROUND(AVG(plays) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 1) AS avg_7d FROM daily ORDER BY day;` },
    { prompt: `Each listener's <b>first</b> play: <code>listener_id, first_track_id, first_played_at</code>.`, hint: `ROW_NUMBER() OVER (PARTITION BY listener_id ORDER BY played_at, play_id), keep rn = 1`, sol: `WITH ranked AS (SELECT listener_id, track_id, played_at, ROW_NUMBER() OVER (PARTITION BY listener_id ORDER BY played_at, play_id) AS rn FROM plays) SELECT listener_id, track_id AS first_track_id, played_at AS first_played_at FROM ranked WHERE rn = 1;` },
  ],
  quiz: [
    { q: `<code>LAG(x)</code> on the first row of a partition returns…`, opts: ['0', 'NULL', 'The same row\'s x', 'An error'], a: 1, why: `There's no previous row, so NULL. LAG(x, 1, 0) sets a default of 0.` },
    { q: `<code>SUM(x) OVER (ORDER BY day)</code> gives…`, opts: ['The grand total on every row', 'A running total', 'The daily total', 'A 7-day sum'], a: 1, why: `ORDER BY inside OVER makes the sum cumulative.` },
    { q: `Days 1, 2 and 5 have data. LAG on day 5 returns the value from…`, opts: ['Day 4', 'Day 2', 'NULL'], a: 1, why: `LAG is the previous row. Fill gaps with a date spine if you need true yesterday.` },
  ] },

{ id: 'metrics', day: 6, title: 'Product metrics', min: 75,
  beats: [
    { say: `This is where SQL meets your PM work. Before writing anything, pin down four things and say them out loud: the <b>metric definition</b> (what counts as active or converted?), the <b>grain</b>, the <b>time window</b>, and the <b>filters</b> (completed orders only?).` },
    { say: `A <b>funnel</b> counts distinct users at each step and the conversion from step to step. Map each step to a number so it sorts, then use LAG.`, sql: `SELECT event_type, COUNT(DISTINCT user_id) AS users\nFROM events\nGROUP BY event_type\nORDER BY users DESC;` },
    { say: `<b>Activation</b> and <b>retention</b> use cohorts: group users by when they started, then ask what share did something within a window, or came back later. The pattern: assign a cohort, find their activity, count distinct users, divide by cohort size.`, sql: `SELECT strftime('%Y-%m', u.signup_date) AS cohort,\n       COUNT(DISTINCT u.user_id)  AS users,\n       COUNT(DISTINCT o.buyer_id) AS ordered_within_30d\nFROM users u\nLEFT JOIN orders o\n  ON o.buyer_id = u.user_id\n AND o.order_date <= date(u.signup_date, '+30 days')\nGROUP BY cohort\nORDER BY cohort;` },
    { say: `<b>DAU</b> is distinct active users per day, <b>MAU</b> per month. <b>Stickiness</b> = average DAU ÷ MAU. You can't add up DAU to get MAU, because the same person shows up on many days. And remember the current month is partial: say so before comparing it.` },
  ],
  tasks: [
    { prompt: `The purchase funnel in step order (visit, view_product, add_to_cart, checkout, purchase): <code>step, users, pct_of_prev</code>. pct_of_prev is % of the previous step's users (rounded to 1; NULL for visit).`, hint: `CASE to number each step, COUNT(DISTINCT user_id), then LAG(users) OVER (ORDER BY step_no)`, ordered: true, sol: `WITH counts AS (SELECT event_type AS step, CASE event_type WHEN 'visit' THEN 1 WHEN 'view_product' THEN 2 WHEN 'add_to_cart' THEN 3 WHEN 'checkout' THEN 4 ELSE 5 END AS step_no, COUNT(DISTINCT user_id) AS users FROM events GROUP BY event_type) SELECT step, users, ROUND(100.0 * users / LAG(users) OVER (ORDER BY step_no), 1) AS pct_of_prev FROM counts ORDER BY step_no;` },
    { prompt: `Monthly active buyers (distinct buyers with a completed order) with month-over-month % change: <code>month, buyers, mom_pct</code> (rounded to 1). Sorted by month.`, hint: `CTE of buyers per month, then 100.0 * (buyers - LAG) / LAG`, ordered: true, sol: `WITH m AS (SELECT strftime('%Y-%m', order_date) AS month, COUNT(DISTINCT buyer_id) AS buyers FROM orders WHERE status = 'completed' GROUP BY month) SELECT month, buyers, ROUND(100.0 * (buyers - LAG(buyers) OVER (ORDER BY month)) / LAG(buyers) OVER (ORDER BY month), 1) AS mom_pct FROM m ORDER BY month;` },
    { prompt: `30-day activation for signup cohorts 2026-01 to 2026-06: <code>cohort, users, activated, activation_pct</code>, where activated = placed a <b>completed</b> order within 30 days of signup. Round pct to 1. Sort by cohort.`, hint: `LEFT JOIN orders with status and date window in ON; WHERE signup_date < '2026-07-01'`, ordered: true, sol: `SELECT strftime('%Y-%m', u.signup_date) AS cohort, COUNT(DISTINCT u.user_id) AS users, COUNT(DISTINCT o.buyer_id) AS activated, ROUND(100.0 * COUNT(DISTINCT o.buyer_id) / COUNT(DISTINCT u.user_id), 1) AS activation_pct FROM users u LEFT JOIN orders o ON o.buyer_id = u.user_id AND o.status = 'completed' AND o.order_date <= date(u.signup_date, '+30 days') WHERE u.signup_date < '2026-07-01' GROUP BY cohort ORDER BY cohort;` },
    { prompt: `Music, August 2026, one row: <code>avg_dau</code> (rounded to 1), <code>mau</code>, <code>stickiness_pct</code> (avg DAU ÷ MAU × 100, rounded to 1).`, hint: `One CTE for daily DAU, one for MAU`, sol: `WITH dau AS (SELECT date(played_at) AS day, COUNT(DISTINCT listener_id) AS dau FROM plays WHERE played_at >= '2026-08-01' AND played_at < '2026-09-01' GROUP BY day), mau AS (SELECT COUNT(DISTINCT listener_id) AS mau FROM plays WHERE played_at >= '2026-08-01' AND played_at < '2026-09-01') SELECT ROUND(AVG(dau), 1) AS avg_dau, (SELECT mau FROM mau) AS mau, ROUND(100.0 * AVG(dau) / (SELECT mau FROM mau), 1) AS stickiness_pct FROM dau;` },
    { prompt: `Of listeners active in <b>July 2026</b>, how many were also active in <b>August</b>? <code>july_listeners, retained, retention_pct</code> (rounded to 1).`, hint: `Two DISTINCT lists, LEFT JOIN July to August`, sol: `WITH jul AS (SELECT DISTINCT listener_id FROM plays WHERE played_at LIKE '2026-07%'), aug AS (SELECT DISTINCT listener_id FROM plays WHERE played_at LIKE '2026-08%') SELECT COUNT(*) AS july_listeners, COUNT(aug.listener_id) AS retained, ROUND(100.0 * COUNT(aug.listener_id) / COUNT(*), 1) AS retention_pct FROM jul LEFT JOIN aug ON aug.listener_id = jul.listener_id;` },
    { prompt: `Repeat purchase rate by channel: among buyers with ≥1 completed order, the share with ≥2. <code>channel</code> (missing as 'unknown'), <code>buyers, repeat_buyers, repeat_pct</code> (rounded to 1).`, hint: `CTE completed orders per buyer, join users, conditional count`, sol: `WITH per_buyer AS (SELECT buyer_id, COUNT(*) AS n FROM orders WHERE status = 'completed' GROUP BY buyer_id) SELECT COALESCE(u.acquisition_channel, 'unknown') AS channel, COUNT(*) AS buyers, SUM(CASE WHEN pb.n >= 2 THEN 1 ELSE 0 END) AS repeat_buyers, ROUND(100.0 * SUM(CASE WHEN pb.n >= 2 THEN 1 ELSE 0 END) / COUNT(*), 1) AS repeat_pct FROM per_buyer pb JOIN users u ON u.user_id = pb.buyer_id GROUP BY 1;` },
    { prompt: `Premium vs free engagement: <code>plan, listeners, plays_per_listener</code> (rounded to 1), <code>avg_minutes_per_play</code> (rounded to 2).`, hint: `COUNT(DISTINCT listener_id), 1.0 * COUNT(*) / …, AVG(seconds_played) / 60.0`, sol: `SELECT l.plan, COUNT(DISTINCT p.listener_id) AS listeners, ROUND(1.0 * COUNT(*) / COUNT(DISTINCT p.listener_id), 1) AS plays_per_listener, ROUND(AVG(p.seconds_played) / 60.0, 2) AS avg_minutes_per_play FROM plays p JOIN listeners l ON l.listener_id = p.listener_id GROUP BY l.plan;` },
  ],
  quiz: [
    { q: `To get MAU you should…`, opts: ['Sum DAU over the month', 'Count distinct users active in the month', 'Average DAU', 'Count all events'], a: 1, why: `One user active on 20 days is still one monthly user.` },
    { q: `The conversion rate denominator should be…`, opts: ['All users ever', 'Users who reached the previous step (or the cohort that could convert)', 'Total events', 'The number of days'], a: 1, why: `Divide by the people who had the chance to convert.` },
    { q: `It's Oct 24 and October's orders are down 30% vs September. First thing to say?`, opts: ['Sales are collapsing', 'October is a partial month', 'The query is wrong', 'Use RANK'], a: 1, why: `Compare like with like: month-to-date vs the same days of last month.` },
  ] },

{ id: 'dml', day: 6, title: 'Creating and changing data', min: 35,
  beats: [
    { say: `So far you've only read data. As a PM you'll mostly query, but you should know how tables are built and changed. Anything you do here only changes this browser tab; <b>Reset data</b> undoes it.` },
    { say: `<code>CREATE TABLE</code> defines columns, types and rules. <b>Constraints</b> protect data quality: PRIMARY KEY (unique and not null), NOT NULL, UNIQUE, CHECK and REFERENCES (a foreign key).`, sql: `CREATE TABLE IF NOT EXISTS reviews (\n  review_id  INTEGER PRIMARY KEY,\n  user_id    INTEGER NOT NULL REFERENCES users(user_id),\n  product_id INTEGER NOT NULL REFERENCES products(product_id),\n  stars      INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),\n  UNIQUE (user_id, product_id)\n);\nINSERT INTO reviews (user_id, product_id, stars) VALUES (1, 3, 5), (2, 3, 4);\nSELECT * FROM reviews;` },
    { say: `<code>UPDATE … SET … WHERE</code> changes rows and <code>DELETE FROM … WHERE</code> removes them. Golden rule: run the WHERE as a SELECT first, so you see exactly which rows you'll touch. Without a WHERE, every row changes.` },
    { say: `A <b>transaction</b> makes several changes all-or-nothing: <code>BEGIN</code>, your changes, then <code>COMMIT</code> to keep them or <code>ROLLBACK</code> to undo. That's the A (atomicity) in ACID.`, sql: `BEGIN;\nUPDATE products SET retail_price = retail_price * 2 WHERE category = 'art';\nSELECT 'during' AS stage, MAX(retail_price) AS max_art FROM products WHERE category = 'art';\nROLLBACK;\nSELECT 'after rollback' AS stage, MAX(retail_price) FROM products WHERE category = 'art';` },
  ],
  tasks: [
    { prompt: `Create <code>wishlists(user_id, product_id, added_at)</code> where a user can save a product only once. Insert (1, 5, '2026-10-01'), (1, 12, '2026-10-02'), (7, 5, '2026-10-03'). End with <code>product_id, saves</code> per product.`, hint: `PRIMARY KEY (user_id, product_id). The check compares your final SELECT.`, sol: `CREATE TABLE wishlists (user_id INTEGER NOT NULL, product_id INTEGER NOT NULL, added_at TEXT NOT NULL, PRIMARY KEY (user_id, product_id)); INSERT INTO wishlists VALUES (1, 5, '2026-10-01'), (1, 12, '2026-10-02'), (7, 5, '2026-10-03'); SELECT product_id, COUNT(*) AS saves FROM wishlists GROUP BY product_id;` },
    { prompt: `Mark down every <b>collectible</b> over 500 by 10%. Then show <code>product_id, retail_price</code> (rounded to 2) for all collectibles, sorted by product_id.`, hint: `UPDATE … SET retail_price = retail_price * 0.9 WHERE …; then SELECT`, ordered: true, sol: `UPDATE products SET retail_price = retail_price * 0.9 WHERE category = 'collectibles' AND retail_price > 500; SELECT product_id, ROUND(retail_price, 2) AS retail_price FROM products WHERE category = 'collectibles' ORDER BY product_id;` },
    { prompt: `Delete every <b>cancelled</b> order, then return the remaining orders per status: <code>status, orders</code>.`, hint: `DELETE FROM orders WHERE status = 'cancelled'; then GROUP BY status`, sol: `DELETE FROM orders WHERE status = 'cancelled'; SELECT status, COUNT(*) AS orders FROM orders GROUP BY status;` },
  ],
  quiz: [
    { q: `<code>UPDATE users SET city = 'Miami';</code> changes…`, opts: ['Nothing, it needs WHERE', 'Every user', 'Only users with no city', 'The first user'], a: 1, why: `No WHERE means every row. Always run the WHERE as a SELECT first.` },
    { q: `Which constraint stops a star rating of 7?`, opts: ['UNIQUE', 'NOT NULL', 'CHECK (stars BETWEEN 1 AND 5)', 'PRIMARY KEY'], a: 2, why: `CHECK enforces a rule on values.` },
    { q: `After BEGIN; DELETE …; ROLLBACK; the rows are…`, opts: ['Deleted', 'Back as they were'], a: 1, why: `ROLLBACK undoes everything since BEGIN.` },
  ] },

{ id: 'engine', day: 6, title: 'How queries run', min: 30,
  beats: [
    { say: `Without help, finding rows means reading the whole table: a <b>scan</b>. An <b>index</b> is a sorted structure (a B-tree) on one or more columns, so the database can jump straight to matching rows: a <b>search</b>. Run this and compare the two plans.`, sql: `EXPLAIN QUERY PLAN SELECT * FROM plays WHERE listener_id = 42;\nCREATE INDEX IF NOT EXISTS idx_plays_listener ON plays(listener_id);\nEXPLAIN QUERY PLAN SELECT * FROM plays WHERE listener_id = 42;` },
    { say: `Two rules interviewers test. <b>Left prefix</b>: an index on (buyer_id, order_date) helps filters on buyer_id, or on buyer_id and order_date together, but not on order_date alone. <b>Sargable</b> filters: wrapping the column in a function, like <code>strftime('%Y', order_date) = '2026'</code>, usually stops the index being used. Write <code>order_date &gt;= '2026-01-01'</code> instead.` },
    { say: `Indexes make reads faster and writes slower, and they use space, so you don't index everything. Warehouses (Snowflake, BigQuery) work differently: they store data by column and scan in parallel, so there the levers are partitioning, clustering and selecting only the columns you need. That's why <code>SELECT *</code> on a huge table costs real money there.` },
    { say: `Last idea: <b>normalized</b> schemas (like ours) store each fact once. Analytics warehouses often use a <b>star schema</b>: a central <b>fact</b> table of events with numbers (orders, plays) joined to <b>dimension</b> tables that describe them (users, products, artists). Fact and dimension are words you'll hear constantly.` },
  ],
  tasks: [
    { prompt: `Rewrite to be index-friendly (no function on the column): orders placed in <b>August 2026</b>, <code>order_id, order_date</code>.`, hint: `order_date >= '2026-08-01' AND order_date < '2026-09-01'`, sol: `SELECT order_id, order_date FROM orders WHERE order_date >= '2026-08-01' AND order_date < '2026-09-01';` },
    { prompt: `Create an index on <code>orders(buyer_id)</code>, then return <code>order_id, status</code> for buyer 1.`, hint: `CREATE INDEX idx_orders_buyer ON orders(buyer_id); SELECT …`, sol: `CREATE INDEX idx_orders_buyer ON orders(buyer_id); SELECT order_id, status FROM orders WHERE buyer_id = 1;` },
  ],
  quiz: [
    { q: `Index on (buyer_id, order_date). Which filter can use it?`, opts: [`WHERE order_date = '2026-05-01'`, `WHERE buyer_id = 5`, 'Neither'], a: 1, why: `Composite indexes follow the left prefix: buyer_id first.` },
    { q: `Which filter is sargable?`, opts: [`WHERE UPPER(name) = 'AVA'`, `WHERE strftime('%Y', d) = '2026'`, `WHERE d >= '2026-01-01'`], a: 2, why: `The bare column can use an index; wrapping it in a function usually can't.` },
    { q: `In a star schema, <code>plays</code> would be…`, opts: ['A dimension table', 'A fact table', 'An index', 'A view'], a: 1, why: `It records events with measures (seconds played). artists and listeners are dimensions.` },
  ] },

{ id: 'mock', day: 7, title: 'Mock interview', min: 90,
  beats: [
    { say: `Last chapter before the final exam. These are written the way interviewers phrase them. Give yourself about <b>12 minutes each</b>. For each one: restate the question, pick the grain of the answer, build it in CTEs, then check the edge cases (ties, NULLs, duplicates, empty periods). When you're done, use "Review my query" for feedback the way an interviewer would give it.` },
    { say: `One more tool: <code>NULLIF(x, 0)</code> returns NULL when x is 0, so <code>a / NULLIF(b, 0)</code> never errors on division by zero.`, sql: `SELECT 10 / NULLIF(0, 0) AS safe_division;` },
  ],
  tasks: [
    { prompt: `"What was the top-selling product in each category in <b>Q3 2026</b> (Jul–Sep), by units on completed orders? If two tie, take the lower product ID." Return <code>category, name, units</code>.`, hint: `Units per product in a CTE, ROW_NUMBER partitioned by category`, sol: `WITH units AS (SELECT p.category, p.product_id, p.name, SUM(oi.quantity) AS units FROM order_items oi JOIN orders o ON o.order_id = oi.order_id JOIN products p ON p.product_id = oi.product_id WHERE o.status = 'completed' AND o.order_date BETWEEN '2026-07-01' AND '2026-09-30' GROUP BY p.category, p.product_id, p.name), ranked AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY category ORDER BY units DESC, product_id) AS rn FROM units) SELECT category, name, units FROM ranked WHERE rn = 1;` },
    { prompt: `"For each artist with at least 100 plays, what share of plays came from premium listeners?" <code>artist, plays, premium_pct</code> (rounded to 1), highest share first, ties by artist.`, hint: `plays → tracks → artists + listeners, HAVING COUNT(*) >= 100`, ordered: true, sol: `SELECT a.name AS artist, COUNT(*) AS plays, ROUND(100.0 * SUM(CASE WHEN l.plan = 'premium' THEN 1 ELSE 0 END) / COUNT(*), 1) AS premium_pct FROM plays p JOIN tracks t ON t.track_id = p.track_id JOIN artists a ON a.artist_id = t.artist_id JOIN listeners l ON l.listener_id = p.listener_id GROUP BY a.artist_id, a.name HAVING COUNT(*) >= 100 ORDER BY premium_pct DESC, artist;` },
    { prompt: `"In each city, who is the <b>second-highest</b> spender by completed GMV? Skip unknown cities. Tied spenders share a rank; return everyone at rank 2." <code>city, user_id, gmv</code> (rounded to 2).`, hint: `Spend per user, DENSE_RANK by city, keep 2`, sol: `WITH spend AS (SELECT u.city, u.user_id, SUM(oi.quantity * oi.unit_price) AS gmv FROM users u JOIN orders o ON o.buyer_id = u.user_id AND o.status = 'completed' JOIN order_items oi ON oi.order_id = o.order_id WHERE u.city IS NOT NULL GROUP BY u.city, u.user_id), ranked AS (SELECT *, DENSE_RANK() OVER (PARTITION BY city ORDER BY gmv DESC) AS r FROM spend) SELECT city, user_id, ROUND(gmv, 2) AS gmv FROM ranked WHERE r = 2;` },
    { prompt: `"Each user's <b>most recent</b> event." <code>user_id, event_type, event_time</code>. Ties on time: higher event_id wins.`, hint: `ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY event_time DESC, event_id DESC)`, sol: `WITH ranked AS (SELECT user_id, event_type, event_time, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY event_time DESC, event_id DESC) AS rn FROM events) SELECT user_id, event_type, event_time FROM ranked WHERE rn = 1;` },
    { prompt: `"Which buyers placed completed orders in at least <b>3 consecutive months</b>?" Return distinct <code>buyer_id</code>.`, hint: `month_no = year*12 + month; month_no − ROW_NUMBER() is constant inside a streak; GROUP BY buyer, that value; HAVING COUNT(*) >= 3`, sol: `WITH bm AS (SELECT DISTINCT buyer_id, CAST(strftime('%Y', order_date) AS INTEGER) * 12 + CAST(strftime('%m', order_date) AS INTEGER) AS month_no FROM orders WHERE status = 'completed'), grp AS (SELECT buyer_id, month_no, month_no - ROW_NUMBER() OVER (PARTITION BY buyer_id ORDER BY month_no) AS g FROM bm) SELECT DISTINCT buyer_id FROM grp GROUP BY buyer_id, g HAVING COUNT(*) >= 3;` },
    { prompt: `"What % of each month's GMV came from <b>first-time</b> buyers?" A buyer's first order is their lowest completed order_id. <code>month, gmv, first_time_pct</code> (gmv rounded to 2, pct to 1), sorted by month.`, hint: `CTE order totals for completed orders; CTE first order per buyer; LEFT JOIN and SUM(CASE WHEN is first …)`, ordered: true, sol: `WITH totals AS (SELECT o.order_id, o.buyer_id, strftime('%Y-%m', o.order_date) AS month, SUM(oi.quantity * oi.unit_price) AS total FROM orders o JOIN order_items oi ON oi.order_id = o.order_id WHERE o.status = 'completed' GROUP BY o.order_id, o.buyer_id, month), firsts AS (SELECT buyer_id, MIN(order_id) AS first_id FROM totals GROUP BY buyer_id) SELECT t.month, ROUND(SUM(t.total), 2) AS gmv, ROUND(100.0 * SUM(CASE WHEN t.order_id = f.first_id THEN t.total ELSE 0 END) / SUM(t.total), 1) AS first_time_pct FROM totals t JOIN firsts f ON f.buyer_id = t.buyer_id GROUP BY t.month ORDER BY t.month;` },
  ],
  quiz: [
    { q: `The interviewer says "top 3 products" and two products tie for 3rd. Best move?`, opts: ['Pick one silently', 'Ask whether ties should be included, then choose RANK or ROW_NUMBER', 'Always use LIMIT 3'], a: 1, why: `Clarifying ties is exactly what they want to see.` },
    { q: `Your answer looks too high. The most likely culprit after a join is…`, opts: ['Integer division', 'Fan-out duplicating rows', 'A missing LIMIT', 'Wrong ORDER BY'], a: 1, why: `Check COUNT(*) against COUNT(DISTINCT key) after each join.` },
    { q: `How do you avoid a division-by-zero error?`, opts: ['a / b + 0', 'a / NULLIF(b, 0)', 'a / COALESCE(b, 0)', 'ROUND(a / b)'], a: 1, why: `NULLIF turns a 0 denominator into NULL, so the result is NULL instead of an error.` },
  ] },
];
if (typeof module !== 'undefined') module.exports = { COURSE };
