# CIN checker

Paste a list of Indian company numbers (CINs) and LLP numbers (LLPINs), one per line. The page shows which are valid, exactly what is wrong with the rest, and what each one means.

Take-home project for FileSure by Roshan Amancha, built with Claude. The AI chats are in [`ai-chats/`](ai-chats/).

## Run it

Open `index.html` in a browser. There is nothing to install or build.

To run the tests (Node 20 or newer):

```
npm test
```

## Files

| File | What it does |
| --- | --- |
| `js/cin.js` | All the CIN and LLPIN rules. No page code. |
| `js/app.js` | Connects the page to the rules and draws the results. |
| `css/styles.css` | Layout, colours and type. |
| `tests/cin.test.js` | Tests for the rules. |

## The rules

A CIN has 21 characters: `L 17110 MH 1973 PLC 019786`

1. `L` listed or `U` unlisted
2. Industry code, 5 digits
3. State code, 2 letters
4. Year of incorporation, 4 digits
5. Company type, 3 letters
6. Registration number, 6 digits

An LLPIN is three letters and four digits, like `AAA-1234`. It does not contain a state or year, so the page says that instead of guessing.

## Decisions

- **The industry code is shown but not named.** The official industry list has changed over the years, so the same code can mean different things for older and newer companies.
- **Several codes can mean one state.** For example, Maharashtra is `MH`, `PN`, `MR` or `ME`. Five codes were added when new Registrar offices opened on 16 February 2026.
- **Unusual is not the same as invalid.** A listed private company gets a note, not an error.
- **No server.** The list never leaves the browser.

## Limits

- "Valid" means correctly formed. The page does not check that the company exists or is active.
- I found no official public table of the state and type codes. The lists come from the sources below, which disagree in places (for example on `CG`, `FLC` and `GAP`).

## Sources

- [FalconEbiz: CIN format and state codes](https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html)
- [CS Pratik: state codes and CIN format](https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/)
- [CorpIntel: CIN, LLPIN and FCRN differences](https://corpintel.io/blog/llpin-cin-fcrn-identifier-differences)

Fonts: Geist and Geist Mono, under the SIL Open Font License (`fonts/LICENSE-Geist.txt`).
