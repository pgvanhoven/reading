# Working on this reading page

One text file per book in `_books`, covers in `assets/covers`, the bookcase in `assets/reading.js`. `README.md` explains the file format. GitHub Pages builds `main`, so a push is live in a minute or two. These are the owner’s standing instructions for adding books.

## Adding a book the owner names

1. Pull first. Passages saved on the page arrive as commits to `main`.
2. Never choose or write a passage, and never touch the text under a book’s second row of dashes. The owner adds passages.
3. Name the file `YEAR-NN-short-title.txt`, with `NN` continuing the order that year. Start the short title with a letter and spell out a leading number: Jekyll reads `2027-13-84-charing-cross-road.txt` as a date, and the build fails. A new year gets its own tab by itself. `year` can also be words, such as `Pre-2025`, which make one tab. File names set the order of the tabs.
4. Take the details from a widely read edition: title, author as credited, page count, and a link to its Goodreads page. Save the cover as WebP, at most 500 pixels tall, and pick the spine’s `color` from it. Add `reread: true` if it was read before, and `class: "Law and Shakespeare"` with the class’s own name if it was for class, or `class: true` if the owner gives no name.
5. Search the owner’s Readwise Reader for `articles`. List only what is directly about the book: a review, an essay or interview on it, or the author’s own article on its subject. Give the title, author and date as published, earliest first. A book with none has no `articles`. For several books at once, export the library and search the full text, which finds pieces that Reader’s own search misses. Then check Reader for the older books too, as below.
6. Give it a place on the shelf, build the page and look at it, then push to `main` without a pull request.

Ask only when a title could be more than one book.

## Checking Reader for new articles

Last checked: `2026-12-30T09:20:26Z`

Each book was compared with the whole library when it was added, so only what has been saved or changed since the time above needs a look. Do this when the owner asks, whenever you add a book, and when the scheduled task “Check Reader for new articles” runs, on the 1st of each month.

1. List Reader documents with `updated_after` set to that time, through every page, with their title, author, location and summary. Leave out the ones in `feed`, which the owner hasn’t saved. A piece moved out of the feed counts as changed, so it turns up here.
2. Compare each one with every book in `_books`, by the rule in step 5 above. Open whatever might fit, because a title can hide its subject: “If Plato Only Knew” reviews a translation of the *Republic*.
3. Add what fits to the book’s `articles`, unless it’s there already. Take the author and date from the published page: Reader often gives the site’s name as the author, and the date of a PDF is the date of the file.
4. Set the time above to the moment you listed the documents and push, even if nothing was added. Tell the owner what went under which book.

## Shelving

The table at the top of `assets/reading.js` says where each book stands.

- **Author first.** All of an author’s books stand together on one shelf. Books about an author count as theirs: Monk’s and Malcolm’s lives of Wittgenstein stand with Wittgenstein.
- **Subject second**, wherever that doesn’t split up an author. Bouwsma shares Wittgenstein’s shelf, and the Wittgensteinian ethics books stand right beside it. The comments in the table name the subjects.
- Move other books to make room rather than starting a second shelf for an author.
- An upright shelf holds about 100 units of thickness, or 65 to 70 with a few books leaning at the end. A pile holds up to 89, thickest at the bottom. Vary the kinds, so that two piles are never side by side.
- `bookSize()` turns pages and cover shape into thickness and height.
- If a shelf in the table holds more than 100 units, or a pile more than 89, the page ignores the table’s arrangement and shares out all the books itself. A book missing from the table goes next to its author, or onto a pile. Give it a proper place anyway.
- The class and home bookcases need no table. They arrange themselves from the order of this one.
