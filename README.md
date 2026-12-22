# Trail · Placement tracker

Trail helps students see which job applications need attention first. Search by role or employer, view stage counts, and open any row to edit or delete it. Overdue follow-ups appear first. Closing an application clears its reminder.

![Trail showing five sample applications arranged by follow-up date](docs/trail-1280.png)

[View the mobile layout](docs/trail-390.png)

## Run locally

Use Node.js 22.12+ or 24 with npm. From this directory run

```sh
npm install
npm run build
```

Start MongoDB on 127.0.0.1 port 27017 and run `npm start`. Open http://127.0.0.1:3000. The default database is trail. To use a different database, set MONGODB_URI in the process environment including the database name. Keep credentials out of source control. Rebuild after frontend changes.

## One-minute interactive demo

After building, run `node server/demo.js` and visit http://127.0.0.1:3001. This uses the same UI and routes with temporary sample data. Restart the demo to reset it.

1. Find Linear Bay at the top with an overdue follow-up.
2. Open the row, select Interview and set tomorrow's date. Save and check the Interview count rises to two.
3. Filter to Interview and search for Analyst. Only Linear Bay should remain.
4. Change its stage to Closed. The date disappears and the item moves below dated entries.
5. Add a new application, open it again and confirm deletion.

## Architecture

React and Vite build the client in client/ into dist/. Node runs Express, serving the client and a same-origin JSON API. server/routes.js takes a collection so the demo and tests can substitute temporary storage. server/index.js connects the MongoDB driver to the applications collection. Shared rules in core.js trim company and role, allow only four stages and check calendar dates. The server generates UUIDs and ignores unknown fields.

| Method | Path | Result |
|---|---|---|
| GET | /api/applications | List all |
| POST | /api/applications | Create, 201 |
| PUT | /api/applications/:id | Replace, 200 |
| DELETE | /api/applications/:id | Remove, 204 |

POST and PUT accept `{"company":"Acme","role":"Engineer","stage":"Applied","followUp":"2027-01-15"}`. Use an empty string for no date. Errors include 400 for invalid input, 404 for missing records and 413 for oversized bodies.

## Tests and limits

Run `npm test` for five validation, filtering and route tests. Run `npm run test:db` with local MongoDB for the HTTP lifecycle test. It creates and drops a unique collection in trail_test.

[GitHub Actions](https://github.com/kaushalborude/trail-placement-tracker/actions/workflows/checks.yml) builds the UI and runs both suites with Node 22 and MongoDB 7. Playwright drives Chrome to create an application, reload it from storage, update its stage, search and delete it. It then checks the demo at 1280px and 390px and captures both layouts. The first mobile capture revealed a missing plus glyph and a row arrow that wrapped onto a separate line. The button now uses a standard plus sign and the mobile layout hides the decorative arrow.

Designed for one person on localhost. No authentication, pagination, email reminders or concurrent edit protection. Keep the server private. Refresh to see changes from other tabs.

## Code0 development log — pending

The [Code0 extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) could not be installed in the development environment. The following are proposed tasks only. After using the extension, record its actual contribution, independent checks and outcome for each.

| Development task | Independent check to perform |
|---|---|
| Review date validation and add boundary tests | Compare leap days, invalid months and empty dates with calendar expectations |
| Improve stale-record recovery in the editor | Delete from a second tab, then try saving the old record and verify recovery |
| Review mobile and keyboard interaction | Test at 360px width, tab through the form and dismiss it with Escape |
