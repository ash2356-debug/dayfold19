# Dayfold

A daily, weekly and monthly planner you can install from the web. Built with HTML, CSS and JavaScript. No account, database, build, package install or third-party chart service is required for your GitHub copy.

## Set up on GitHub Pages

1. Extract the ZIP on your computer. In Windows, right-click the ZIP and choose Extract All.
2. Sign in to https://github.com/new and create a new repository named dayfold. For GitHub Free choose Public. You may initialize it with a README if you skip uploading the included README. Use a separate repository from any existing project.
3. Open the new repository. Use Add file > Upload files, or the upload link in an empty repository. Drag in the extracted files themselves. The top level must show index.html, app.js, art.js, style.css, sw.js, manifest.webmanifest, icon-192.png and icon-512.png. Commit to main. Do not upload the ZIP, your data backups, passwords or private files.
4. Go to Settings > Pages. Under Build and deployment, set Source to Deploy from a branch. Choose main and /(root), then Save.
5. Check Settings > Pages for the published URL after the deployment finishes. Normally it is https://YOUR-USERNAME.github.io/dayfold/ with your GitHub username substituted. Visit that address, not the repository file view. If it shows 404 check the branch, root folder, index.html spelling and the Pages workflow under Actions.
6. For Android, open the published URL in Chrome. From the three-dot menu select Install and create shortcut > Install. Some versions show Install app or Add to Home screen. Launch Dayfold from its new icon. On desktop Chrome you can use the install option when offered or bookmark the site.
7. To try offline mode, first load the installed app online, let it finish loading, then reopen it and check the dashboard with airplane mode on. Reconnect if the browser has not cached the app yet. Private browsing and clearing site storage can remove the cache and your records.

The public website contains the application code. Each browser stores its own records. No one gets your records just by visiting the address. Treat other scripts hosted on the same origin, including other projects under the same username.github.io, as trusted. Use a separate origin if you host untrusted content. The records and exports are not encrypted by Dayfold. Avoid shared browser profiles.

## Plan and grow

- Pick Daily, Weekly or Monthly in Tasks. Quick add uses the selected list. Add task also lets you change the list, period and priority. Daily entries can have a time. Choose any date in a week or month to select that entire period.
- Weeks run Monday through Sunday. Months follow the calendar. Every task belongs to one list. A weekly or monthly task appears throughout its period. It is counted once in Insights. Use the small arrows next to the date to switch periods. Tap the date between them to return to the current period.
- Your previous daily tasks stay daily. Open a task to change its list or move it. Unfinished tasks stay in their original period until moved. Moving completed work to a future period reopens it.
- For the current week or month, completing a period task records it on today's date. For past periods, the selected date applies. Daily completions count on the scheduled date. In Insights a period task is counted on its stored date, once only.
- My grove grows from saved records, including earlier entries. Each completed task adds 1 point. Each 15 minutes of saved focus time adds another point, including shorter sessions combined. Time is credited after stopping and saving a session or logging minutes manually.
- Seedling 0, sprout 1, sapling 4, young tree 9, blossom 16, fruit tree 25. Each 25 points adds a grown tree to your total. Further points grow a new tree. Days off do not reduce progress. Reopening or deleting work and correcting focus entries recalculates points.
- Tap the tree to see lifetime totals or take an optional 30-second quiet pause. You can close it early. The pause does not add focus minutes. If a focus timer is running, stop and save it before taking a break.
- Both Analytics and Bar graphs remain available in Insights. Growth is recalculated after restoring a backup, so you do not need a separate tree backup.

## Daily routine

- Open the sliders icon or ME to set your name, optional water amount in ml, spending limit in rupees and focus goal in minutes.
- Plan the day in Today. Quick add creates normal tasks. Add task lets you schedule a time and choose Must do, Normal or If time. Open a task to change its date, including moving it to tomorrow. Tick it to record completion. The list groups incomplete tasks by priority and sorts equal priorities by time.
- Choose Planner to select another date. Arrows move one week. Plan tasks ahead or correct a prior day's logs. A task counts toward its scheduled date.
- Tap +250 ml for a quick drink. Open the title or three dots on any tracker to enter custom amounts and edit or delete mistakes. Enter expenses in INR and choose a category.
- Tap Start timer, then Start session. You can close the page. Return and tap the running time, then Stop & save. Sessions round to the nearest minute and belong to the local start date. For sessions longer than a day, discard and log the time manually. Tap the focus title for manual entry.
- Tick the circles beside habits. Select a name to rename or remove it throughout the recurring list. Previous check-ins remain counted. Use Daily reflection for a win and next steps.
- Check Insights weekly. It compares totals for 7, 30 or 90 days ending today with the preceding equal period. Unlogged days count as zero. A lower total can mean missing logs. The 90-day view groups five days per bar. Tap a bar for its amount, or use Daily breakdown to open a date.

## Backups and changing devices

Use the sliders icon > Export backup each week and before changing devices, browsers or addresses. Keep the JSON file private in a safe folder outside your source repository. To move from the private preview to GitHub Pages, export from the old address, then open Settings > Restore backup at the new address. Restore replaces the destination data after confirmation. There is no automatic merge or sync. Finish any active timer first. Choose one primary device and URL for everyday use. Clearing browser data can erase your history.

## Local development

With Python installed on Windows, open PowerShell in the extracted folder and run:

    py -m http.server 8080 --bind 127.0.0.1

Then open http://127.0.0.1:8080/ in Chrome. Press Ctrl+C to stop the server. A local preview has separate records from your hosted site. Opening index.html directly is not recommended for storage or installation.

Edit the files in any code editor. The layout is in index.html and style.css, logic in app.js, the hand-drawn landscape and growing trees in art.js, and offline support in sw.js. Increment the cache version in sw.js if you change the cached file list. Commit changes to main to update the Pages copy.

Official setup references
- https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site
- https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- https://support.google.com/chrome/answer/9658361?hl=en&co=GENIE.Platform%3DAndroid

## Update an existing GitHub Pages installation

1. Use Settings > Export backup before any update. Keep your JSON backup private.
2. On the same repository and branch, replace app.js, art.js, style.css and sw.js with the files in this ZIP. Keep the site address unchanged. If you previously customized the source, merge your changes first.
3. Commit the files and wait for Pages to publish. Close all Dayfold tabs and the installed app, then reopen online. Do not clear site data.
4. In Insights, choose Analytics for daily trend lines, averages, goal summaries, task completion and check-in streaks. The dashed line represents the average across all dates including days with no entries. When there is a positive previous total, percentage change compares the entire current period with the previous same-length period.
5. Use Bar graphs to see the original interactive totals. Select a bar to inspect its value. Both views share the selected date range. The browser remembers the last view, and a reload starts at 7 days.
