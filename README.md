# Hourmark

Hourmark is a clock-hour ledger. A person logs a score from 0 to 10, the clock hour, and one activity word. The `HOUR_BAND` job files the part of the day with the highest average this week:

| Band | Clock hours |
| --- | --- |
| Morning | 05:00–11:00 |
| Afternoon | 12:00–16:00 |
| Evening | 17:00–21:00 |
| Night | 22:00–04:00 (wraps midnight) |

A score of 9 or 10 stores the line `Contact your clinician.` Hourmark does not prescribe pain medicine and does not name a diagnosis.

`bandEnabled` lives in Setting. When it is off, `HOUR_BAND` skips and does not write or rewrite the filed band.

Prices on the public page are labels. There is no checkout, no email delivery, no upload, and no live model.

Website: https://imrandev.bd

## Features

- **Marks.** Create, read, update, and remove a score, a clock hour, and an activity word. Staff with the right permission can write on another person’s ledger.
- **Hour band.** A page for the filed week: the winning band, four averages, and the counts behind them.
- **Severe list.** Every mark scored 9 or 10, with the stored clinician line beside it.
- **Calendar.** A Monday-first month. Each day shows the hour and the score that were logged.
- **CSV.** Download your own marks. A desk role with export permission can download every ledger.
- **Guide and notices.** The guide states the rules in plain language. Notices stay inside the app. No email is sent.
- **City desk.** Metrics, charts, accounts, roles, permissions, audit, the job queue, settings, the column, contacts, quotes, price labels, a media register, and notices.
- **Flag.** bandEnabled is a setting. Off means the next HOUR_BAND run skips and leaves the filed band untouched.
- **Theme.** Ink black is the default column. Newsprint is the light paper. The choice is kept in this browser.

## Seed facts

The member ledger is `user@hourmark.test` (Mina Cho). Marks are placed in the current Monday–Sunday week. Averages are the sum of scores divided by the count, rounded to two decimal places.

| Band | Hours | Scores | Count | Average |
| --- | --- | --- | --- | --- |
| Morning | 07, 09, 11 | 2, 3, 4 | 3 | 3.00 |
| Afternoon | 13, 15 | 4, 5 | 2 | 4.50 |
| Evening | 18, 19, 20 | 6, 7, 9 | 3 | 7.33 |
| Night | 23, 02 | 1, 2 | 2 | 1.50 |

Evening is the highest. The score of 9 is at 20:00 with the activity word `stairs`, and it stores `Contact your clinician.`

A previous-week mark (Monday before this week, hour 08, score 8, activity `hauling`) is excluded. If it were included, morning would be 4.25 across 4 marks. The filing keeps morning at 3.00 across 3.

The staff ledger files afternoon (5.00 from hour 14) over evening (3.00 from hour 18).

The seed also proves the flag: with `bandEnabled` off, the job writes no band; after evening is filed, a later run with the flag off leaves that row unchanged. The seed leaves `bandEnabled` on.

## Logins

| Role | Email | Password |
| --- | --- | --- |
| ADMIN | admin@hourmark.test | Admin12345! |
| STAFF | staff@hourmark.test | Staff12345! |
| USER | user@hourmark.test | User12345! |

Staff cannot edit roles or delete users. Those server actions refuse the request.

## Run

```bash
cd apps/pain-pattern-agent
npm install
npx prisma migrate deploy
npx prisma db seed
npm run jobs
npm run dev
```

`npm run jobs` drains the `HOUR_BAND` queue. The admin jobs page has the same run button. After a fresh seed the queue is already drained and the evening band is filed.

Open `http://localhost:3000`. Sign in as the member and read the band page, or sign in as admin and run the queue again.

Copy `.env.example` to `.env` if you are starting from a clean checkout. `JWT_SECRET` must be at least 32 characters. The database file is `prisma/dev.db`.

## Contact
Imran Ahmed
Email: me@imrandev.bd
GitHub: https://github.com/imranbru99
