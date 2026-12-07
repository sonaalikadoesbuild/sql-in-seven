# SQL in Seven

A free, hands-on SQL course that runs entirely in your browser. Seven days, 20 chapters, 92 practice exercises, 200 quiz questions, a timed final exam, and a certificate of completion.

**[Start the course →](https://sonaalikadoesbuild.github.io/sql-in-seven/)**

![SQL in Seven welcome page](docs/intro-screenshot.png)

![SQL in Seven course screen](docs/course-screenshot.png)

## How it works

Each chapter follows the same loop:

1. **Learn.** Sona, your guide, explains one small idea at a time and loads a live example into the editor.
2. **Practice.** You write the query yourself. The checker runs it against real data and tells you what's off: wrong columns, wrong row count, wrong order or wrong values.
3. **Quiz.** At least 10 questions per chapter. Miss one and it comes back, with the options reshuffled, until you get it right. The next chapter unlocks only when every answer is correct.

You can ask Sona about any SQL idea or error message from the box under her messages. The **Ask SQL** chat in the corner answers general SQL questions at any time: syntax, concepts, interview questions and differences between Postgres, MySQL, Snowflake, BigQuery and others.

A welcome page explains the course, the weekly plan, the exam rules and the certificate before you begin. Open it again any time with **Course intro**.

## The seven days

| Day | Chapters |
|---|---|
| 1 | Tables and SELECT · Filtering with WHERE · NULL · Sorting, LIMIT and DISTINCT |
| 2 | Counting and summing · GROUP BY and HAVING · CASE WHEN · Basics checkpoint |
| 3 | INNER JOIN · LEFT JOIN · Join traps |
| 4 | Dates and text · Subqueries · CTEs |
| 5 | Window functions: ranking · LAG and running totals |
| 6 | Product metrics · Creating and changing data · How queries run |
| 7 | Mock interview · **Final exam** |

## Final exam and certificate

The exam unlocks after all 20 chapters. It has 20 multiple-choice questions and 10 questions where you write SQL, with a 60-minute timer. Score 70% or more to earn a certificate with your name, score, completion date and a certificate ID. You can download it as a PNG or print it to PDF.

![Sample certificate](docs/certificate-sample.png)

The certificate records completion of this self-paced course. It isn't an accredited qualification.

## Practice data

Two made-up datasets, generated in the browser every time:

- **Resale marketplace:** `users`, `products`, `orders`, `order_items`, `events`
- **Music streaming app:** `artists`, `tracks`, `listeners`, `plays`

## Technical notes

- Pure HTML, CSS and JavaScript. No build step, no server, no sign-up.
- SQL runs on [sql.js](https://github.com/sql-js/sql.js) (SQLite compiled to JavaScript).
- Progress is saved in your browser's local storage, so use the same browser to continue.
- Source files are in `src/`. After editing them, run `python3 src/build.py` to rebuild `index.html`.

## Author

Created by **Sonaalika Sundareswaran** · [GitHub](https://github.com/sonaalikadoesbuild) · ssunda96@asu.edu
