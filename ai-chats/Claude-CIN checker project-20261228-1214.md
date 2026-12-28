# CIN checker project

**Created:** 12/25/2026 21:40:18  
**Updated:** 12/28/2026 12:12:26  
**Exported:** 12/28/2026 12:14:36  
**Link:** [https://claude.ai/chat/da2a6cd7-9c80-3a13-aa60-b223618167f9](https://claude.ai/chat/da2a6cd7-9c80-3a13-aa60-b223618167f9)  

## User:

> 12/25/2026 21:40:19

i first want to know what is to be made, why is it made, in bullet points to the point 
CIN checker
Thank you for applying to FileSure. This is your take-home project: one task, about 3 hours.
FileSure (filesure.in) holds the official records of every Indian company and LLP: master data, directors, financials, filings and the original MCA documents. A small team builds it with the best AI tools available.
Use AI. We expect it. Claude, ChatGPT, Cursor, Copilot, anything you like. We are not testing whether you can work without AI. We are testing how well you work with it: how you prompt it, how you check it, and what you make with it.
There is one task. It takes about 3 hours. Send everything from the [Send your work](https://careers.filesure.in/project/send) tab by Monday, 28 December at 11:59 pm India time.
The task: build a CIN checker
Every Indian company has a 21-character Corporate Identity Number (CIN), for example L17110MH1973PLC019786. Every LLP has an LLPIN, for example AAA-1234. Build a web page where someone pastes a list of CINs and LLPINs, one per line, and gets back what each one means:

* Valid or not (and if not, exactly what is wrong)
* Company or LLP
* Listed or unlisted
* State
* Year of incorporation
* Company type (public, private, one-person company, government company, …)

Research the CIN format yourself. Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).
Design counts as much as the code. Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:

* How clear and pleasant it is to use, the first time, with no instructions
* Layout, typography, spacing and colour
* How it looks and works on a phone as well as on a laptop
* What it shows when the input is empty, wrong, or very long

What to send

1. Live link to the page. It must open for anyone, without signing in.
2. Code repository. A public GitHub link, with all your code pushed.
3. Your full AI chats. Every conversation you had with AI for this task, unedited. We read them to see how you prompt. For Claude.ai or ChatGPT, share links to the chats, and also save each chat as a Markdown file (.md) in a folder named ai-chats in your repository. Use a chat-export browser extension: it saves the whole chat as Markdown in one click. We need Markdown, not PDF or screenshots. Open the file and check it shows your own messages in full. Don’t ask the AI to write out the chat for you: that is a rewrite, not the chat. We can’t always open share links, and a chat we can’t read counts as not sent. For Claude Code, Cursor or another editor, export the chat history into that same folder.
4. A video, 10 minutes or less, with your screen, face and voice. Show the page working, explain one design decision you are proud of, walk through the code, and show at least one place the AI got something wrong and how you caught it.

Without the AI chats and the video, the project is not reviewed.
The next round: live, with your AI tools
If we shortlist you, we meet for 30 minutes on a video call. You share your screen, and we ask you to change something in your own page, live, using whatever AI tools you like, while you talk us through it.
What we look at

* Does it work? We’ll paste in tricky numbers.
* Is it well designed? Would a first-time visitor understand it and enjoy it?
* How do you prompt? Clear asks, good context, steering the AI when it goes wrong, not just accepting its first answer.
* Do you understand what you built? Can you explain it simply?

## Assistant:

> 12/25/2026 21:40:30

> Checking the format of the CIN code.
>
> - Checking the format of the CIN code.
> - **Done**

**What is to be made**
- A single web page called a **CIN checker**, live on a free host.
- The user pastes a list of company numbers (CINs) and LLP numbers (LLPINs), one per line.
- For each one, the page shows:
  - Valid or not, and exactly what is wrong if not
  - Company or LLP
  - Listed or unlisted
  - State
  - Year of incorporation
  - Company type (public, private, one-person, government and so on)

**How it works**
- A CIN has its details coded inside it, so the page mostly just decodes the text. For example, `L17110MH1973PLC019786`:
  - `L` = listed
  - `17110` = industry code
  - `MH` = Maharashtra
  - `1973` = year of incorporation
  - `PLC` = public limited company
  - `019786` = registration number
- **Likely trap:** as far as I know, an LLPIN like `AAA-1234` is only a serial number, with no state or year in it. The page should say "not contained in an LLPIN" instead of guessing. We should confirm this when we research the format.
- A correct format doesn't prove the company exists, so the page should say that too.

**Why it is made**
- **For users:** CAs, lawyers and business owners can check many numbers at once, catch typos and understand each number without looking it up.
- **For FileSure:** company records are their business, so this tool would fit on their site.
- **For you:** it's their hiring test. They're judging:
  - Whether it handles tricky inputs
  - Design, on both phone and laptop
  - How you prompt and correct AI
  - Whether you can explain what you built

**What to send by Monday, 28 December, 11:59 pm**
- Live link that opens without signing in
- Public GitHub repo
- All AI chats, unedited, as `.md` files in an `ai-chats` folder, plus share links for Claude.ai or ChatGPT chats
- Video of 10 minutes or less with your screen, face and voice, including one AI mistake you caught

**Keep in mind**
- **This chat counts too**, so export it with the rest. They will read your prompts, so give clear reasons and question my answers.
- Without the chats and the video, they won't review the project.
- If you're shortlisted, you'll have to change the page live on a call, so make sure you understand the code.

The next step is to research the exact CIN and LLPIN rules, since the validation depends on them. Want me to start on that?

## User:

> 12/25/2026 21:43:59

what are valid from the below things
क्लॉड मेरे ऐप में रेडिस कैशिंग डाल दो ताकि वो फास्ट हो सके। सर्च में डीबाउंस लगाओ ताकि हर अक्षर पर रिक्वेस्ट ना जाए। इमेजेस लेजी लोड करो ताकि पेज तुरंत खुले। फोटोज को वेब बनाओ ताकि साइज घटे। रिजल्ट्स पैजिनेट करो ताकि सब एक साथ ना आए। N+1 क्वेरीज हटाओ ताकि डेटाबेस थके नहीं। ब्रॉडली कंप्रेशन चालू करो ताकि फाइल्स छोटी हो। क्लॉड अब सुंदर बनाओ। स्केलेटन लोडर्स डालो ताकि खाली स्क्रीन ना दिखे। ऑप्टिमिस्टिक यूआई लगाओ ताकि लाइक तुरंत दिखे। लेआउट शिफ्ट रोको ताकि बटन उछले नहीं। लेआउट रिस्पॉन्सिव करो ताकि हर स्क्रीन पर फिट हो। एम्प्टी स्टेट्स बनाओ ताकि यूजर खोए नहीं। पेज ट्रांजिशन स्मूथ करो ताकि ऐप मक्खन लगे। क्लॉड अब सिक्योर करो। आर्गन 2ID से पासवर्ड्स हैश करो ताकि चोर ना पड़े। एपीआई की सर्वर पर रखो ताकि चोरी ना हो। RBAC लगाओ ताकि हर कोई एडमिन ना बने। SQL इंजेक्शन रोको ताकि डेटाबेस सेफ रहे। रेट लिमिट लगाओ ताकि बॉट्स रुकें। कुकीज सिक्योर करो ताकि लॉगिन चोरी ना हो। क्लॉड लाखों यूजर संभालो। हॉरिजॉन्टल स्केलिंग करो ताकि लोड बढ़े। भारी काम क्यू में डालो ताकि यूजर रुके नहीं। सर्वर स्टेटलेस रखो ताकि कोई भी जवाब दे। लोड बैलेंसर लगाओ ताकि ट्रैफिक बराबर बढ़े। सर्किट ब्रेकर लगाओ ताकि एक गिरे सब नहीं। आइटम पोटेंसी कीज डालो ताकि पेमेंट 2 बार ना कटे। क्लॉड अब भरोसेमंद बनाओ। ऑटोमेटिक बैकअप लगाओ ताकि डेटा ना खोए। स्ट्रक्चर्ड लॉग्स लिखो ताकि गलती जल्दी मिले। ओपन टेलीमेट्री ट्रेसिंग लगाओ ताकि रिक्वेस्ट का रास्ता दिखे। एपीआई टाइम आउट लगाओ ताकि ऐप अटके नहीं। इंटीग्रेशन टेस्ट लिखो ताकि सब साथ चले। ऑटो रोलबैक लगाओ ताकि खराब अपडेट वापस जाए। P95 लेटेंसी देखो ताकि स्लो यूजर्स भी दिखें।

## Assistant:

> 12/25/2026 21:44:11

> Sorting the speed ideas for the page.
>
> - Sorting the speed ideas for the page.
> - **Done**

Only 7 of these 32 are worth building. The CIN checker is one page that decodes text inside the browser, so it needs no server, database, login or payments, and most of this list is for apps that have those.

**Valid: do these**
- **Responsive layout:** they will check it on both phone and laptop.
- **Empty states:** the brief asks what the page shows when input is empty, wrong or very long.
- **No layout shift:** buttons shouldn't jump when results appear.
- **Tests:** they will paste tricky numbers, so test the validation rules heavily. Simple unit tests matter more here than integration tests.

**Valid, but in a smaller form**
- **Debounce:** useful if results update while typing. It avoids re-checking a long list on every key press; there are no requests to save.
- **Pagination:** only for very long lists. "Show more" may feel simpler than page numbers.
- **Smooth transitions:** there is only one page, so just a subtle animation when results appear.

**Usually handled by the host**
- **Compression (Brotli or gzip)**
- **Rollback:** on Vercel or Netlify, you can go back to an earlier deploy, though it's normally a manual step.

**Not needed: skip these**
- **Speed:** Redis, lazy-loaded images, WebP, N+1 query fixes
- **UI:** skeleton loaders (results are instant), optimistic UI
- **Security:** Argon2id, API key storage, RBAC, SQL injection protection, rate limiting, secure cookies
- **Scale:** horizontal scaling, queues, stateless servers, load balancer, circuit breaker, idempotency keys
- **Reliability:** backups, structured logs, OpenTelemetry, API timeouts, P95 latency

**Missing from the list, but important here**
- **Safe display of pasted text (XSS protection):** if someone pastes HTML or code, show it as plain text and never run it.
- **Input cleanup:** handle lowercase, extra spaces, blank lines and duplicates.
- **Accessibility:** keyboard use, readable contrast, and not relying on red and green alone.

Don't add the skipped items to look impressive. You'll have to explain your code, and "I left out Redis because there is no server" is a good point for your video.

## User:

> 12/25/2026 21:44:55

I want you to create the entire website or the entire setup or whatever it is.

## Assistant:

> 12/25/2026 21:46:46

> Choosing how the site's items should be laid out.
>
> - Choosing how the site's items should be laid out.
> - **Done**

I'll research the CIN and LLPIN rules first, then build and test the full project, ready to push to GitHub.

Three tools you could use for the site:
- **React Bits** (reactbits.dev): animated React components
- **motionsites.ai**: prompts and templates for animated sites
- **Unsloth** (GitHub): for fine-tuning AI models, so it doesn't fit here

I'm going with plain HTML, CSS and JavaScript. It's one small page, it loads instantly, and it's easier for you to explain and edit live on the call.

> Settling how the results sit in the layout.
>
> - Searched the web
> - Searched the web
> - Searched the web
> - Read a page
> - Ran a command
> - Looking up the state code list.
> - Read a page
> - Searched the web
> - Cloud browser: Batch
> - Settling how the results sit in the layout.
> - Searched the web
> - Read a page
> - Read a page
> - Ran a command
> - **Done**

## User:

> 12/25/2026 21:46:46

you can refer similar projects present in the online and push at https://github.com/roshanamancha17/CIN-checker.git

## Assistant:

> 12/25/2026 21:51:29

> Checking the length and position rule for the match.
>
> - Added repository
> - Searched the web
> - Checking the empty project folder before cloning.
> - Ran a command
> - Cloud browser: Batch
> - Read a page
> - Writing the validator's result display and CSV export.
> - Ran a command
> - Checking the length and position rule for the match.
> - **Done**

The tests caught a real bug in my logic: a letter O typed for a zero next to the state code was blamed on the wrong part. I'll fix that and build the page.

> - Command failed
> - **Done**

Everything passes, but the browser took over 30 seconds to put 5,000 lines in the box. "Very long input" is something they judge, so I need to find out if that's my page or the test tool.

> - Ran a command
> - **Done**

Real pastes are fast: 5,000 lines in 0.2 seconds, so the delay was the test tool. Now the rest of the checks and the visual review.

> - Ran a command
> - Read a file
> - Read a file
> - Read a file
> - Adjusting table column widths and cell overflow.
> - Fixing small layout flaws before writing the README
> - Ran a command
> - Read a file
> - Read a file
> - Shared files
> - **Done**

The CIN checker is built and tested, but **it isn't on GitHub yet**. Your repo refused the push (error 403) because Claude doesn't have write access to it. The full project is in `CIN-checker.zip`.

**To get it live**
1. Unzip it and open a terminal in the `cin-checker` folder.
2. Run:
   ```
   git init -b main
   git add .
   git commit -m "Add CIN and LLPIN checker"
   git remote add origin https://github.com/roshanamancha17/CIN-checker.git
   git push -u origin main
   ```
3. On GitHub, go to Settings → Pages, choose the `main` branch and save. That gives you the live link.

If you'd rather I push, [connect GitHub to Claude](https://claude.ai/customize/connectors?auth_start=github&auth_start_force=1) and tell me.

**What it does**
- Shows all six things in the brief for each number, as a table on a laptop and cards on a phone.
- Marks the exact wrong part in red, and offers a one-click fix for typos like the letter O for a zero.
- Recognises a PAN, GSTIN, DIN or FCRN pasted by mistake.
- Handles long lists: 5,000 pasted lines took 0.2 seconds. You can also download the results as a CSV.

All 18 rule tests pass, and I checked the page in a browser at four screen sizes. I looked at FileSure's site and an existing CIN decoder first. That decoder takes one number at a time, so lists and exact errors are where yours stands out.

**For your video**
- **AI mistake:** my first version blamed the wrong part of `L1711OMH1973PLC019786`, saying the state code had 3 letters. A test caught it, and the fix is in `checkShape` in `js/cin.js`.
- **Design decision:** the number is split into its six parts, so people see where the error is.

**Check these yourself**
- I found no official public list of state and company type codes. My sources disagree on `CG`, `FLC` and `GAP`, and the README says so.
- "Valid" means correctly formed, not that the company exists. The page says this too.

**Still to do by Monday, 28 December, 11:59 pm**
- Export this chat with a browser extension into `ai-chats`, then push again.
- Read `js/cin.js` until you can explain it, because they'll ask you to change the page live.
- Record the video.

## User:

> 12/26/2026 13:52:22

cool you have done a good job

## Assistant:

> 12/26/2026 13:52:26

Thanks, Roshan! The page is done, but the submission isn't yet. You have until Monday, 28 December, 11:59 pm:

- **Push the code** to your GitHub repo and turn on Pages, then open the live link on your phone in a private window to confirm it works without signing in.
- **Export this chat** as Markdown into `ai-chats`, and check that your own messages show in full. Do this last, so it includes everything.
- **Read `js/cin.js`** and try a small change yourself, like adding a new state code. That's good practice for the live round.
- **Record the video**, 10 minutes or less, with your screen, face and voice.
- **Send everything** from their "Send your work" tab.

Leave some time for the video, since they won't review the project without it. If it would help, I can write a short outline for it or walk you through the code in simple words.

Powered by Claude Exporter (https://www.ai-chat-exporter.net)
