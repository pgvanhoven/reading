# Reading

A bookshelf page with one file per book. GitHub Pages builds it from the files in this repository.

## Putting it online

1. Put these files and folders at the top level of a GitHub repository. If you call it `reading`, the address will be `https://your-username.github.io/reading/`. On a free account the repository has to be public.
2. In the repository, go to Settings → Pages. Under “Build and deployment”, choose “Deploy from a branch”, then `main` and `/ (root)`, and save. The page appears after a minute or two.

The page asks search engines not to list it, but anyone who has the address can open it.

## Adding a passage

**On the page.** Open the page once with `?edit` at the end of its address in each browser you want to write from. A browser that already has your token doesn’t need this. Then click a book, choose “Add a passage”, paste it in and save. The first time, the page asks for a GitHub access token and links to the form for making one. Limit the token to this repository. It is kept in that browser only, and lasts a year. To cut a browser off, delete the token on GitHub under Settings → Developer settings. Visitors don’t see the button. Someone who adds `?edit` does, but can’t save without a token for this repository.

The browser you saved from shows the passage straight away, and the public page follows in a minute or two. GitHub rebuilds a site about ten times an hour, so after a long run of saves the public page can lag.

**In the file.** Each book has a file in `_books`. The passage goes at the end, under the second row of dashes.

Either way it is plain text. A blank line starts a new paragraph, line breaks are kept, and `*asterisks*` give italics.

## Adding a book

Copy any file in `_books` and name the copy `2027-01-short-title.txt`: the year, its place in that year’s reading, and a short title of your own. Start the short title with a letter, because GitHub can mistake a number there for a date and then won’t build the page. Then change what’s inside:

| Field | |
| --- | --- |
| `title`, `author`, `year` | The only ones you need. The year can be words instead, such as `Pre-2025`. Books with the same words share a tab. |
| `link` | Where the title leads. |
| `cover` | The name of an image in `assets/covers`, about 500 pixels tall. |
| `pages` | Sets how thick the spine is. |
| `aspect` | The cover’s width divided by its height. |
| `color` | The spine, as `"#80775f"`. Keep the quotation marks. |
| `ink` | Optional. Runs the cover art onto the spine, with lettering in this colour. |
| `reread` | `true` for a book you’ve read before. |
| `class` | The name of the class, for a book you read for one, or just `true`. |
| `surname` | The name an author files under, if that isn’t just the last word, such as `García Márquez` or `Dante`. It goes on the spine too. |
| `articles` | Each has a `title`, `author` and `date`, and a `link`, a `reader` id or both. The id is the last part of the address when the article is open in Reader. |

A new book finds its own place on the shelf, beside others by its author if there are any. The places chosen by hand are at the top of `assets/reading.js`: an author’s books stand together, and books on one subject stand near each other. `CLAUDE.md` has the rules for adding and shelving books, which Claude reads when it works on this repository.

## Class books

A book with `class: "Law and Shakespeare"` has a sticker on its spine and names the class when it’s selected. With `class: true` it says “Read for class” instead. Once at least one book has either, you can switch between all books, class books and home books. The class and home bookcases arrange themselves.

## Related articles

Something you save to Reader after its book is on the shelf appears here after the next check, on the 1st of each month. For a sooner one, ask Claude to check Reader. `CLAUDE.md` holds the time of the last check, so only what was saved or changed since then has to be read, and every book is compared with it.

## Settings

`_config.yml` holds the name in the top left corner, the page it links to if you want one, and whether related articles open in Reader or at their source.

## Credits

The design is Nicole Fitzgerald’s, and the shelf code is adapted from [her reading page](https://ninkle.github.io/reading). Her typeface is Acceptera, from [Feliciano Type](https://felicianotype.com/typefaces/acceptera/), which needs a licence. This page uses [Inter](https://rsms.me/inter/) in its place, and the top of `assets/reading.css` says how to switch.
