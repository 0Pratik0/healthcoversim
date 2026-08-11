## 1. How to install and run it

Download the zip file, then extract the file which should reveal the project folder. Use vscode to open the folder.

You need **Node.js 22.5 or newer** installed (the backend uses Node's built-in `node:sqlite` module rather than a native-compiled package like `better-sqlite3`).And two terminals , one for each half of the app.

**Terminal 1 — backend (API + database): run the line below
        cd backend
        npm install
        npm start

**Terminal 2 — frontend (React UI): run the line below
        cd frontend
        npm install
        npm run dev

## 2. How the database is created

When you run the above code in terminal 1, `db.js` automatically creates(or opens) `backend/healthcoversim.db` and runs `init.sql` against it, so there's nothing else to set up. `init.sql` verifies with `CHECK` constraints on the enum-like columns (cover type, cover history, hospital/extras tiers) so bad data can't even get inserted at the SQLite level.

## 3. How the quote calculation works

All pricing logic lives in **one file**: `backend/calculateQuote.js`.  the assignment brief recommends storing only the raw inputs in the database and recalculating the quote whenever it's displayed, so the pricing rules only ever exist in one place. If the rules change, there's exactly one function to update.

The flow, per applicant:

1. Look up the hospital and extras tier prices from two fixed tables
   (`HOSPITAL_PRICES`, `EXTRAS_PRICES`).
2. Work out that applicant's **Lifetime Health Cover (LHC) loading**:
   - `0%` if hospital cover is `None` (nothing to load).
   - `0%` if their cover history is `Yes`.
   - `0%`, plus a warning, if their cover history is `Not sure`.
   - `(age − 30) × 2%` if their history is `No` and they're over 30;
     otherwise `0%`.
3. That applicant's hospital premium = tier price × (1 + loading).
4. Extras cover has **no loading**, it's priced flat, per adult, and
   summed separately. This separation is why the required statement
   *"Lifetime Health Cover loading applies only to hospital cover. It does not apply to extras cover."* is accurate, and it's returned
   verbatim from the calculation function so it can't drift from the
   wording.

Then, for the whole quote:

```
hospital total  = sum of each adult's hospital premium
extras total    = extras tier price × adult count
family fee      = $30 if cover type is Family, else $0
monthly premium = hospital total + extras total + family fee
yearly (before) = monthly premium × 12
yearly (after)  = yearly (before) × (1 − discount%)   [only if paying Yearly]
```

## 4. How Family cover is calculated

Family cover is treated as **2 adults** for pricing purposes (children aren't priced individually). Each of those two adults gets their own age, cover history and therefore their own LHC loading, calculated exactly the same way as Couple cover. On top of that, a flat **$30/month family upgrade fee** is added once to the
monthly premium, representing the cost of covering dependent children under the one policy. The UI only shows Applicant 2's fields and the backend only accepts/stores them when cover type is Couple or Family;
for Single cover, `applicant2_age` and `applicant2_cover_history` are forced to `NULL` server-side regardless of what the client sends
(see `pickFields()` in `routes/quotes.js`).

## 5. AI use statement

**Tools used:** Claude, ChatGPT.

I used Claude to help generate and understand the overall structure of the web app — scaffolding the Express/SQLite backend and the React frontend.

I worked on translating the pricing rules into `calculateQuote.js` myself, and tested it with `node -e` to confirm the figures were calculated accurately and matched the assignment's worked example.

I then worked on `init.sql`, using Claude to verify that it mirrors the assignment's requirements so that invalid data can't even be inserted at the SQLite level. Claude also helped me understand two-layer validation, once in the React form, and again inside every backend POST/PUT route.

After that, the frontend was built page by page, with Claude helping with the CSS.

## 6. Limitation

One limitation that stands out is, the validation rules live in two separate places: backend/calculateQuote.js and frontend/src/validate.js because the frontend and backend aren't set up to share code directly. They currently match, but if the rules are edited in one file without updating the other, they'd silently drift out of sync and the frontend could show different errors than the backend enforces.