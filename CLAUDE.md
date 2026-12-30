# Working on this reading page

One text file per book in `_books`, covers in `assets/covers`, the bookcase in `assets/reading.js`. `README.md` explains the file format. GitHub Pages builds `main`, so a push is live in a minute or two. These are the owner’s standing instructions for adding books.

## Adding a book the owner names

1. Pull first. Passages saved on the page arrive as commits to `main`.
2. Never choose or write a passage, and never touch the text under a book’s second row of dashes. The owner adds passages.
3. Name the file `YEAR-NN-short-title.txt`, with `NN` continuing the order that year. Start the short title with a letter and spell out a leading number: Jekyll reads `2027-13-84-charing-cross-road.txt` as a date, and the build fails. A new year gets its own tab by itself. `year` can also be words, such as `Pre-2025`, which make one tab. File names set the order of the tabs.
4. Take the details from a widely read edition: title, author as credited, page count, and a link to its Goodreads page. Save the cover as WebP, at most 500 pixels tall, and pick the spine’s `color` from it. Add `reread: true` if it was read before, and `class: true` if the owner says it was for class.
5. Search the owner’s Readwise Reader for `articles`. List only what is directly about the book: a review, an essay or interview on it, or the author’s own article on its subject. Give the title, author and date as published. A book with none has no `articles`.
6. Give it a place on the shelf, build the page and look at it, then push to `main` without a pull request.

Ask only when a title could be more than one book.

## Shelving

The table at the top of `assets/reading.js` says where each book stands.

- **Author first.** All of an author’s books stand together on one shelf. Books about an author count as theirs: Monk’s and Malcolm’s lives of Wittgenstein stand with Wittgenstein.
- **Subject second**, wherever that doesn’t split up an author. Bouwsma and the Wittgensteinian ethics books share Wittgenstein’s shelf. The comments in the table name the subjects.
- Move other books to make room rather than starting a second shelf for an author.
- An upright shelf holds about 100 units of thickness, or 65 to 70 with a few books leaning at the end. A pile holds up to 89, thickest at the bottom. Vary the kinds, so that two piles are never side by side.
- `bookSize()` turns pages and cover shape into thickness and height.
- If a shelf in the table holds more than 100 units, or a pile more than 89, the page ignores the table’s arrangement and shares out all the books itself. A book missing from the table goes next to its author, or onto a pile. Give it a proper place anyway.
- The class and home bookcases need no table. They arrange themselves from the order of this one.
