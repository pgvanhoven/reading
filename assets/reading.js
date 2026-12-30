// The shelf, its spines and the way the page behaves are Nicole Fitzgerald’s
// design, adapted from https://ninkle.github.io/reading. The related articles
// and the passage editor are additions.

// Where each book stands: [file name without its number, thickness, height].
// An author’s books stand together, and books on one subject stand near each
// other where that doesn’t split up an author. A title read twice stands
// twice, and the earlier copy goes by its full file name. Measurements use a
// 108 × 96 bay, in spine widths and heights rather than pixels. Groups share
// an angle so leaning books touch. Books that are not listed here are given a
// place automatically.
const bays = [
  // Wittgenstein with Bouwsma and Wittgensteinian ethics, other philosophy, politics
  [
    { books:[['culture-and-value',8,82],['blue-and-brown-books',8,82],['remarks-foundations-mathematics',12,88],['the-duty-of-genius',15,86],['wittgenstein-memoir',7,80],['philosophical-essays',8,83],['toward-a-new-sensibility',9,86],['moral-practices',7,86],['interventions-in-ethics',10,89],['ethics-and-action',9,87]] }
  ],
  [
    { books:[['meaning-and-saying',10,86],['dont-sleep',10,93]] },
    { angle:-24, books:[['radical-hope',8,84]] }
  ],
  [
    { angle:22, books:[['right-to-oblivion',9,85]] },
    { books:[['liberalism-as-a-way-of-life',10,85],['all-the-kingdoms-of-the-world',10,90],['common-good-constitutionalism',9,87]] }
  ],
  // Philologists and the history of ideas, Pierce Brown, the Greeks
  [
    { books:[['mimesis',15,89],['the-great-chain-of-being',11,87]] },
    { angle:-23, books:[['language-of-the-third-reich',10,85]] }
  ],
  [
    { stack:true, align:'end', books:[['dark-age',15,94],['iron-gold',14,93],['morning-star',13,93],['golden-son',12,92],['red-rising',11,92]] }
  ],
  [
    { books:[['shame-and-necessity',9,88],['oedipus-rex',6,78]] },
    { angle:-24, books:[['on-the-iliad',7,78],['the-poem-of-force',7,81]] }
  ],
  // Islington and Simmons, Gass and Williams, American novels
  [
    { stack:true, books:[['strength-of-the-few',15,93],['will-of-the-many',15,91],['fall-of-hyperion',13,76],['hyperion',13,75]] }
  ],
  [
    { books:[['the-tunnel',15,91],['heart-of-the-heart',9,84],['omensetters-luck',10,79]] },
    { angle:-24, books:[['2025-01-stoner',9,81],['stoner',9,81]] }
  ],
  [
    { angle:27, books:[['train-dreams',7,76]] },
    { books:[['lonesome-dove',15,78],['the-wapshot-chronicle',10,81],['the-secret-history',14,85]] }
  ],
  // Later novels in English, novels in translation, poetry
  [
    { books:[['the-last-samurai',13,87],['remains-of-the-day',9,79],['music-against-the-night',10,88]] },
    { angle:-26, books:[['transcription',7,82]] }
  ],
  [
    { stack:true, align:'end', books:[['my-struggle-1',12,84],['if-on-a-winters-night',9,82],['calculation-of-volume-1',8,81],['by-night-in-chile',7,80],['metamorphosis',8,74]] }
  ],
  [
    { books:[['the-wandering-scholars',11,84],['collected-poems',8,84],['glass-irony-and-god',8,81]] },
    { angle:-22, books:[['letters-to-a-young-poet',6,80]] }
  ]
];

const $ = selector => document.querySelector(selector);
const catalog = $('#catalog');
const shelf = $('#shelf');
const authors = $('#authors');
const details = $('#details');
const mode = $('#mode');
const mobile = matchMedia('(max-width: 600px), (max-width: 840px) and (hover: none)');

// A number that stays with a book, so its spine looks the same on every visit.
const hash = text => [...text].reduce((n,c)=>(Math.imul(n,31)+c.codePointAt(0))>>>0, 7);
const cloths = ['#6b6f5e','#8a5a44','#44546a','#a08a5b','#5d4a56'];

const records = Array.from(catalog.children, item => {
  const {id, year, color, ink, cover, pages, aspect, surname, reread} = item.dataset;
  const link = item.querySelector('a');
  const seed = hash(id);
  return {
    id, seed, ink, surname,
    year: year || id.slice(0,4),
    slug: id.replace(/^\d+-\d+-/,''),
    color: /^#[\da-f]{6}$/i.test(color) ? color : cloths[seed%cloths.length],
    pages: Number(pages), aspect: Number(aspect),
    reread: reread !== undefined,
    title: link.textContent, href: link.getAttribute('href') && link.href,
    author: item.querySelector('span').textContent,
    quote: item.querySelector('blockquote')?.textContent || '',
    articles: item.querySelector('ul'),
    image: cover && 'assets/covers/'+cover
  };
}).reverse();
const years = [...new Set(records.map(book => book.year))].reverse();
// The book with this file name, or the latest reading if only the title is given.
const named = name => records.find(book => book.id===name) || records.findLast(book => book.slug===name);
let selected = '', current, available, pinned = false, byAuthor = false, editing = false;

function sortName(credit) {
  const first = credit.replace(/^Edited by /,'').split(' and ')[0];
  return records.find(book => book.surname && book.author===credit)?.surname || first.split(' ').at(-1);
}

function authorIndex(books) {
  const groups = new Map();
  for (const book of books) {
    const name = book.author.replace(/ \(.*\)$/, '');
    if (!groups.has(name)) groups.set(name, new Map());
    const works = groups.get(name);
    const key = book.title.toLowerCase().replace(/[-’']/g,'');
    if (!works.has(key)) works.set(key, []);
    works.get(key).push(book);
  }
  const compare = new Intl.Collator('en', {sensitivity:'base'}).compare;
  const names = [...groups.keys()].sort((a,b)=>compare(sortName(a),sortName(b)) || compare(a,b));
  const ordered = [];
  authors.replaceChildren();
  for (const name of names) {
    const section = document.createElement('section');
    const heading = document.createElement('h2');
    heading.textContent = name;
    const list = document.createElement('ul');
    const titles = [...groups.get(name).values()].sort((a,b)=>compare(a[0].title,b[0].title));
    for (const readings of titles) {
      const row = document.createElement('li');
      for (const [i,book] of readings.entries()) {
        const button = document.createElement('button');
        button.setAttribute('aria-label', book.title+', '+name+', '+book.year);
        if (!i) {
          const title = document.createElement('span');
          title.textContent = book.title;
          button.append(title);
        }
        const year = document.createElement('time');
        year.textContent = book.year;
        button.append(year);
        book.entry = button;
        bindBook(button,book);
        row.append(button);
        ordered.push(book);
      }
      list.append(row);
    }
    section.append(heading,list);
    authors.append(section);
  }
  return ordered;
}

function jacket(book) {
  if (!book.image) {
    const plain = document.createElement('span');
    plain.style.borderColor = book.color;
    plain.textContent = book.title;
    return plain;
  }
  const img = new Image();
  img.src = book.image;
  img.alt = '';
  img.draggable = false;
  return img;
}

function randomSource(seed) {
  let n = seed;
  return () => {
    n = (Math.imul(n,1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}

function spine(book, w, h) {
  const {seed, author, title, color} = book;
  const rand = randomSource(1491 + seed);
  const [r,g,b] = color.slice(1).match(/../g).map(n=>parseInt(n,16));
  const pale = .3*r+.6*g+.1*b > 154;
  const ink = pale ? ['#312e28','#353b4d','#51312d'][seed%3] : ['#fff9e7','#fff8f1','#f8e2b7'][seed%3];
  const accent = pale ? ['#b84429','#345e68','#1c2021'][seed%3] : '#f6edcf';
  const pattern = Math.floor(rand()*11);
  const mid = w/2;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 '+w+' '+h);
  svg.setAttribute('preserveAspectRatio','none');
  svg.setAttribute('aria-hidden','true');
  function draw(tag,attrs,text='') {
    const el = document.createElementNS(ns,tag);
    for (const [key,value] of Object.entries(attrs)) el.setAttribute(key,value);
    el.textContent = text;
    svg.append(el);
  }
  const band = (y,height,fill) => draw('rect',{y,width:w,height,fill});
  const line = (text,x,center,size,maxWidth,font,fill,bold=false) => {
    draw('text',{x,y:-center+size*.34,transform:'rotate(90)',fill,
      'font-family':font, 'font-size':size, 'font-weight':bold?700:400,
      textLength:Math.min(maxWidth, text.length*size*.54),lengthAdjust:'spacingAndGlyphs'},text);
  };
  const main = title.split(':')[0];
  const surname = book.surname || author.split(' (')[0].split(' ').pop();
  if (book.ink && book.image) {
    // Continue the artwork at the hinge onto the spine, beneath the type.
    band(0,h,color);
    draw('image',{href:book.image,x:0,y:0,width:w,height:h,opacity:.48,preserveAspectRatio:'xMinYMid slice'});
    const size = Math.min(w*.64,5.2);
    const credit = Math.min(h*.24, Math.max(10,surname.length*2.1));
    line(main,4,mid,size,h-credit-14,'Georgia',book.ink,true);
    line(surname.toUpperCase(),h-credit-6,mid,Math.min(3.5,w*.44),credit,'Arial',book.ink,true);
    band(h-3,.45,book.ink);
    return svg;
  }
  const font = ['Georgia','Arial','Times New Roman','Helvetica Neue','Baskerville','Arial'][Math.floor(rand()*6)];
  const label = rand()>.5 ? main.toUpperCase() : main;
  const scale = Math.min(w*.66, 3.9+rand()*2.8);
  let start = 4+rand()*4, end = h-11;
  if (pattern===1 || pattern===7) {
    const tall = pattern===1;
    const offset = tall ? 0 : h*.65;
    const length = tall ? 15 : h*.22;
    if (tall) start = length+3; else end = offset-2;
    if (book.image) {
      draw('image',{href:book.image, x:0,y:offset,width:w,height:length,preserveAspectRatio:'xMidYMid slice'});
    }
  } else if (pattern===2) {
    band(3,.45,ink); band(4,.25,ink);
    band(h-11,.5,ink); band(h-10,.25,ink);
    start = 8; end = h-14;
  } else if (pattern===4 || pattern===9) {
    const y = h*(.77+.09*rand());
    band(y,7,pale?'#bb482b':'#f4d88c');
    band(y+7,.55,ink);
    line(surname.toUpperCase(),y+.6,mid,2.3,5.8,'Arial',pale?'#fff':'#271f11');
    end = y-2;
  } else if (pattern===6) {
    band(0,11,pale?'#423731':'#f9f0da');
    line(surname,1,mid,3.1,9,'Georgia',pale?'#fff8ee':'#292520');
    start = 14;
  }
  const length = end-start;
  if (w>=12 && pattern!==4 && pattern!==9) {
    line(label,start,w*.34,Math.min(scale,w*.46),length,font,ink,rand()>.45);
    line(author.toUpperCase(),start,w*.74,Math.min(3.3,w*.25),length,'Arial',accent,rand()>.6);
  } else if (pattern===0 || pattern===3 || pattern===8) {
    line(surname.toUpperCase(),start,mid,scale*.69,length*.29,'Arial',accent,true);
    line(main,start+length*.33,mid,scale,length*.67,font,ink,rand()>.45);
  } else {
    const offset = rand()*Math.max(0,length-label.length*scale*.54);
    line(label,start+offset,mid,scale,length-offset,font,ink,rand()>.57);
  }
  // Small, varied printer's marks and the occasional unprinted spine.
  const y = h-4.5-rand()*2;
  if (pattern%4===1) {
    draw('circle',{cx:mid,cy:y,r:Math.min(1.75,w/4),stroke:ink,'stroke-width':.42,fill:'none'});
    line('P',y-.95,mid,2.4,2,'Georgia',ink,true);
  } else if (pattern%4===2) {
    for (let i=-1;i<=1;i++) draw('rect',{x:mid+i-.25,y:y-1.6,width:.55,height:2.8+rand(),fill:ink});
  } else if (pattern%4===3) {
    line(['NY','folio','press','books','ÉD.'][seed%5],h-8,mid,2.45,6,'Arial',ink,true);
  }
  return svg;
}

function place(bay, [book,w,h], x, bottom, angle, exposed) {
  const rand = randomSource(book.seed^917);
  const button = document.createElement('button');
  button.className = 'book';
  if (angle===90) button.classList.add('flat');
  button.setAttribute('aria-label', book.title+', '+book.author+', '+book.year);
  const yaw = exposed ? 3+rand()*4 : .3+rand()*1.6;
  button.style.cssText = 'left:'+x/108*100+'%;bottom:'+bottom/96*100+'%;width:'+w/108*100+
    '%;height:'+h/96*100+'%;transform:rotate('+angle+'deg);--cloth:'+book.color+
    ';--depth:'+(h*(book.aspect || .635)/(columns*1.08))+'cqw;--delay:'+(book.seed%7)*19+'ms;--turn:-'+yaw+'deg;'+
    '--bend:'+(3+rand()*15)+'%;--shine:'+(rand()*.12+.03)+';--wear:'+(rand()*.23+.06);
  // Express movement in each spine's local coordinates. Viewport changes
  // should resize the pose without starting another transform transition.
  const offset = (dx,dy) => (-100*dx*reach/w)+'%, '+(-100*dy*reach/h)+'%';
  // Pulled out, a standing book keeps its feet on the board and one in a pile
  // slides along the book beneath it.
  button.style.setProperty('--pulled', angle===90 ? offset(0,1.78) : offset(1.94,-.5));
  button.style.setProperty('--lifted', offset(2.75,2.72));
  button.innerHTML = '<span class="volume"><span class="side"></span><span class="pages"></span><span class="binding"></span></span>';
  const binding = button.querySelector('.binding');
  binding.append(spine(book,w,h));
  if (book.image) {
    const art = 'url("'+new URL(book.image, document.baseURI).href+'")';
    button.querySelector('.side').style.backgroundImage = art;
    if (!book.ink && rand()<.35) binding.style.setProperty('--wrap',art);
  }
  book.button = button;
  bindBook(button,book);
  bay.append(button);
}

function bindBook(button, book) {
  // Zoom can trigger pointerenter under a stationary cursor.
  button.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || mobile.matches || pinned || editing || e.ctrlKey) return;
    if (book===current && (byAuthor || button.classList.contains('inspecting'))) return;
    show(book);
  });
  button.addEventListener('focus', () => {
    if (button.matches(':focus-visible') && !mobile.matches && !editing) { pinned = false; show(book); }
  });
  button.addEventListener('click', () => {
    pinned = !mobile.matches && !(pinned && current===book);
    show(book);
    if (mobile.matches) {
      details.classList.add('open');
      if (button.matches(':focus-visible')) $('.close').focus({preventScroll:true});
    }
  });
}

// Rotation is around the lower left corner. Add the rise of the opposite
// corner and project each neighbour along the same tilt to keep them touching.
function fill(groups,index) {
  const bay = document.createElement('div');
  bay.className = 'bay';
  bay.classList.toggle('top', index<columns);
  bay.classList.toggle('bottom', index>=bays.length-columns);
  bay.classList.toggle('left', index%columns===0);
  bay.classList.toggle('second', index%columns===1);
  shelf.append(bay);
  const rand = randomSource(182*index+71);
  let x = 2.65;
  for (const group of groups) {
    const {books,angle=0,align,stack} = group;
    if (stack) {
      let y = 2.5;
      const base = align==='end' ? 102-Math.max(...books.map(b=>b[2])) : 3;
      for (const [n,tuple] of books.entries()) {
        place(bay,tuple,base+rand()*3,y+tuple[1],90,false);
        tuple[0].button.style.setProperty('--layer',books.length-n);
        tuple[0].button.style.setProperty('--tip',n ? '-5deg' : '0deg');
        y += tuple[1]+.28;
      }
      continue;
    }
    const sin = Math.sin(Math.abs(angle)*Math.PI/180);
    const cos = Math.cos(angle*Math.PI/180);
    if (angle<0) x += sin*books[0][2];
    for (const [n,tuple] of books.entries()) {
      const tilt = angle || (rand()-.5)*.64;
      const rise = Math.max(0,Math.sin(tilt*Math.PI/180)*tuple[1]);
      place(bay,tuple,x,2.35+rise+rand()*.65,tilt,n===books.length-1 && x+tuple[1]<98 && angle<=0);
      x += (tuple[1]+.42)/cos;
    }
    if (angle>0) x += sin*books.at(-1)[2] - sin*sin*books.at(-1)[1]/cos - .4;
  }
}

// Static monochrome grain at twice the largest shelf width.
function film() {
  const layer = document.createElement('canvas');
  layer.className = 'grain';
  layer.setAttribute('aria-hidden','true');
  layer.width = 1080; layer.height = 1920;
  const ctx = layer.getContext('2d');
  const pixels = ctx.createImageData(layer.width,layer.height);
  const rand = randomSource(5307);
  for (let i=0;i<pixels.data.length;i+=4) {
    const v = 128+(rand()+rand()+rand()-1.5)*98;
    pixels.data[i] = pixels.data[i+1] = pixels.data[i+2] = v;
    pixels.data[i+3] = 255;
  }
  ctx.putImageData(pixels,0,0);
  shelf.append(layer);
}

// A passage is plain text. A blank line starts a paragraph, line breaks are
// kept, and *asterisks* give italics.
function paragraphs(text) {
  return text.split(/\n\s*\n/).filter(Boolean).map(part => {
    const p = document.createElement('p');
    p.append(...part.split(/\*([^\s*](?:[^*\n]*[^\s*])?)\*/).map((piece,i) => {
      if (i%2===0) return piece;
      const em = document.createElement('em');
      em.textContent = piece;
      return em;
    }));
    return p;
  });
}

function show(book, inspect=true) {
  if (book.button.disabled) return;
  closeEditor();
  current?.button.classList.remove('inspecting','pinned');
  current?.entry?.removeAttribute('aria-current');
  current = book;
  if (byAuthor) book.entry.setAttribute('aria-current','true');
  book.button.classList.toggle('inspecting',inspect && !byAuthor);
  book.button.classList.toggle('pinned',pinned && !byAuthor);
  $('#title').textContent = book.title;
  if (book.href) $('#title').href = book.href; else $('#title').removeAttribute('href');
  $('#author').textContent = book.author;
  $('.jacket').replaceChildren(jacket(book));
  $('#position').textContent = book.year+(book.reread ? ', reread' : '')+'  ·  '+(available.indexOf(book)+1)+' / '+available.length;
  showNotes();
  $('#notes').scrollTop = 0;
  details.scrollTop = 0;
}

function showNotes(message='') {
  $('#passage').replaceChildren(...paragraphs(current.quote));
  $('#passage').hidden = !current.quote;
  $('#edit').textContent = current.quote ? 'Edit passage' : 'Add a passage';
  $('#edit').hidden = false;
  $('#articles').hidden = !current.articles;
  $('#articles ul').replaceChildren(...(current.articles ? current.articles.cloneNode(true).children : []));
  $('#status').textContent = message;
}

function filter(preferred) {
  const year = location.hash.slice(1);
  if (byAuthor) window.scrollTo(0,0);
  selected = years.includes(year) ? year : '';
  pinned = false;
  details.classList.remove('open');
  available = records.filter(b=>!selected||b.year===selected);
  shelf.setAttribute('aria-label', !selected ? 'All books' : /^\d+$/.test(selected) ? 'Books read in '+selected : selected+' books');
  for (const b of records) {
    b.button.disabled = !!selected && b.year!==selected;
    b.button.classList.toggle('out', !!selected && !b.button.disabled);
  }
  for (const btn of document.querySelectorAll('nav button')) {
    btn.setAttribute('aria-pressed',btn.value===selected);
  }
  if (byAuthor) available = authorIndex(available);
  const initial = byAuthor ? available.find(b=>b.quote) || available[0]
                           : selected ? available[0] : available.at(-1);
  show(available.includes(preferred) ? preferred : initial,false);
}

function activeButton() {
  return byAuthor ? current.entry : current.button;
}

function step(delta) {
  pinned = false;
  show(available[(available.indexOf(current)+delta+available.length)%available.length]);
  if (byAuthor) current.entry.scrollIntoView({block:'nearest'});
}

function bookSize(book) {
  const random = randomSource(421+book.seed);
  const width = book.pages > 0 ? Math.max(6,Math.min(15,Math.round(5+book.pages/64)))
                               : 7+Math.floor(random()*6);
  const height = book.aspect ? Math.max(76,Math.min(90,Math.round(84*Math.sqrt(.65/book.aspect))))
                             : 79+Math.floor(random()*11);
  return [width,height];
}

// Keep the arrangement above and pack later readings in order, so that a new
// arrival never moves an earlier one within its bay. They top up the piles
// first, then open new bays: a row with a leaning end, a pile, a full row.
function shelveBooks() {
  const waiting = new Set(records);
  for (const group of bays.flat()) {
    group.books = group.books.flatMap(([slug,w,h]) => {
      const book = named(slug);
      waiting.delete(book);
      return book ? [[book,w,h]] : [];
    });
  }
  bays.forEach((groups,i) => bays[i] = groups.filter(group => group.books.length));
  const piles = bays.flat().filter(group => group.stack);
  const width = (group,gap=.42) => group.books.reduce((n,b)=>n+b[1]+gap,0);
  let row, lean, opened = 0;
  for (const book of waiting) {
    const [w,h] = bookSize(book);
    const pile = piles.sort((a,b)=>width(a,.28)-width(b,.28))[0];
    if (pile && width(pile,.28)+w<89) { pile.books.push([book,w,h]); continue; }
    if (row && width(row)+w<(lean ? 58 : 100)) { row.books.push([book,w,h]); continue; }
    if (lean && width(lean)+w<18) {
      if (!lean.books.length) bays.at(-1).push(lean);
      lean.books.push([book,w,h]);
      continue;
    }
    const plan = opened++%3;
    const group = {books:[[book,w,h]], stack:plan===1};
    bays.push([group]);
    if (plan===1) piles.push(group);
    row = plan===1 ? null : group;
    lean = plan===0 ? {angle:-19,books:[]} : null;
  }
}
shelveBooks();
// The case is two bays wide at first and three from the ninth bay on, and gains
// a row at a time.
const columns = bays.length>8 ? 3 : 2;
const rows = Math.max(4, Math.ceil(bays.length/columns));
while (bays.length<columns*rows) bays.push([]);
// Books are larger on two columns than on her three. This keeps their movement
// the same size as hers in relation to the case.
const reach = columns/3;
shelf.style.cssText = '--columns:'+columns+';--rows:'+rows+';--reach:'+reach+';aspect-ratio:'+columns*108+' / '+rows*96;
bays.forEach(fill);
film();

mobile.addEventListener('change', () => {
  details.classList.remove('open');
  releasePin();
});
for (const year of ['',...years]) {
  const btn = document.createElement('button');
  btn.textContent = year||'All years';
  btn.value = year;
  btn.onclick = () => {
    if (year===selected) return;
    const url = new URL(location.href);
    url.searchParams.delete('book');
    url.hash = year;
    history.pushState(null,'',url);
    filter();
  };
  $('nav').append(btn);
}
window.addEventListener('popstate',()=>filter());
// Clicking holds the passage while the pointer crosses other books on its way to the margin.
function releasePin() {
  pinned = false;
  current.button.classList.remove('pinned');
}
shelf.addEventListener('pointerleave',releasePin);
authors.addEventListener('pointerleave',releasePin);
mode.onclick = () => {
  byAuthor = !byAuthor;
  mode.textContent = byAuthor ? 'Bookshelf' : 'By author';
  shelf.hidden = byAuthor;
  authors.hidden = !byAuthor;
  window.scrollTo(0,0);
  filter(byAuthor ? undefined : current);
};
$('.browse button:first-child').onclick = () => step(-1);
$('.browse button:last-child').onclick = () => step(1);
function closeDetails() {
  if (mobile.matches) closeEditor();
  if (details.classList.contains('open') && details.contains(document.activeElement)) activeButton().focus({preventScroll:true});
  details.classList.remove('open');
  releasePin();
}
$('.close').onclick = closeDetails;
document.addEventListener('keydown', e => {
  if (e.target.matches('textarea, input')) return;
  if (e.key==='Escape') closeDetails();
  if (!['ArrowLeft','ArrowRight'].includes(e.key) || e.altKey || e.metaKey) return;
  e.preventDefault();
  step(e.key==='ArrowRight'?1:-1);
  if (shelf.contains(document.activeElement) || authors.contains(document.activeElement)) activeButton().focus({preventScroll:true});
  if (mobile.matches) details.classList.add('open');
});
document.addEventListener('click', e => {
  if (!details.contains(e.target) && !e.target.closest('.book, #authors button')) closeDetails();
});

// ————— Adding and changing passages —————
// A passage lives in its book's file, below the details. Saving here commits
// that file to GitHub, and GitHub Pages then rebuilds the page.
const {repository} = document.body.dataset;
const form = $('#editor');
const {passage:field, token:tokenField} = form.elements;

// This browser keeps the GitHub token, unfinished passages, and saved passages
// until the published page shows them.
const kept = {
  get(name) {
    try { return JSON.parse(localStorage.getItem('reading:'+name)); } catch { return null; }
  },
  set(name,value) {
    try {
      if (value==null) localStorage.removeItem('reading:'+name);
      else localStorage.setItem('reading:'+name,JSON.stringify(value));
    } catch {}
  }
};
for (const book of records) {
  const saved = kept.get('saved:'+book.id);
  if (saved?.was.includes(book.quote)) book.quote = saved.now;
  else if (saved) kept.set('saved:'+book.id,null);
}

function openEditor() {
  editing = true;
  details.classList.add('editing');
  field.value = kept.get('draft:'+current.id) ?? current.quote;
  field.rows = 10;
  $('#connect').hidden = true;
  $('#passage').hidden = $('#edit').hidden = true;
  $('#status').textContent = '';
  form.hidden = false;
  field.focus();
}

// Unfinished text is kept, so closing never loses it.
function closeEditor() {
  if (!editing) return;
  editing = false;
  details.classList.remove('editing');
  form.hidden = true;
  showNotes();
}

function askForToken(message='') {
  kept.set('token',null);
  $('#new-token').href = 'https://github.com/settings/personal-access-tokens/new?'+new URLSearchParams({
    name:'Reading page', description:'Lets the reading page save passages.',
    target_name:repository.split('/')[0], expires_in:366, contents:'write'
  });
  $('#source').href = 'https://github.com/'+repository+'/blob/HEAD/'+path(current);
  $('.repository').textContent = repository.split('/')[1];
  $('#connect').hidden = false;
  field.rows = 4;
  tokenField.value = '';
  tokenField.focus();
  report(message);
}

function report(message) {
  $('#status').textContent = message;
  (message ? $('#status') : $('.actions')).scrollIntoView({block:'nearest'});
}

const path = book => '_books/'+encodeURIComponent(book.id)+'.txt';
const encode = text => btoa(Array.from(new TextEncoder().encode(text),n=>String.fromCharCode(n)).join(''));
const decode = data => new TextDecoder().decode(Uint8Array.from(atob(data.replace(/\s/g,'')),c=>c.charCodeAt(0)));

async function github(file, token, change) {
  const response = await fetch('https://api.github.com/repos/'+repository+'/contents/'+file, {
    method: change ? 'PUT' : 'GET',
    cache: 'no-store',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: 'Bearer '+token,
      ...(change && {'Content-Type':'application/json'})
    },
    body: change && JSON.stringify(change)
  });
  if (!response.ok) throw Object.assign(new Error('GitHub '+response.status),{status:response.status});
  return response.json();
}

async function savePassage(book, text, token) {
  for (let again=false;;again=true) {
    const file = await github(path(book),token);
    const source = decode(file.content);
    const [about] = source.match(/^---\r?\n[^]*?\n---(?=\r?\n|$)/);
    // Jekyll reads {{ and {% as its own code unless told otherwise.
    const plain = /\{[{%]/.test(text) ? '{% raw %}'+text+'{% endraw %}' : text;
    const updated = about+'\n'+(text && '\n'+plain+'\n');
    if (updated===source) return;
    try {
      return await github(path(book),token,{
        message: (text ? 'Passage from ' : 'Remove passage from ')+book.title,
        content: encode(updated), sha: file.sha
      });
    } catch (error) {
      // The file changed after it was read. Read it again, once.
      if (error.status!==409 || again) throw error;
    }
  }
}

$('#edit').onclick = openEditor;
$('#cancel').onclick = () => {
  kept.set('draft:'+current.id,null);
  closeEditor();
  $('#edit').focus();
};
field.oninput = () => kept.set('draft:'+current.id,field.value);
form.onkeydown = e => {
  if (e.key!=='Escape') return;
  closeEditor();
  $('#edit').focus();
};
form.onsubmit = async e => {
  e.preventDefault();
  const book = current;
  const text = field.value.trim();
  if (text===book.quote) { $('#cancel').click(); return; }
  if (!repository) {
    report('This copy of the page can’t save passages. Saving works on the GitHub Pages version.');
    return;
  }
  const token = tokenField.value.trim() || kept.get('token');
  if (!token) { askForToken(); return; }
  const save = form.querySelector('.actions button');
  save.disabled = true;
  report('Saving…');
  try {
    await savePassage(book,text,token);
    kept.set('token',token);
    kept.set('saved:'+book.id,{was:[...(kept.get('saved:'+book.id)?.was ?? []),book.quote],now:text});
    kept.set('draft:'+book.id,null);
    book.quote = text;
    if (current===book) {
      closeEditor();
      showNotes('Saved. The published page catches up in a minute or two.');
      $('#edit').focus({preventScroll:true});
    }
  } catch (error) {
    if (current!==book || !editing) {
      $('#status').textContent = 'The passage from '+book.title+' wasn’t saved. It’s kept in this browser, so open that book and save it again.';
    } else if (error.status===401) askForToken('GitHub doesn’t accept that token. It may have expired, so make a new one.');
    else if ([403,404].includes(error.status)) askForToken('That token can’t change this site. It needs access to '+repository+', with Contents set to “Read and write”.');
    else report((error.status ? 'GitHub returned an error ('+error.status+').' : 'GitHub can’t be reached.')+' Your text is kept in this browser. Try again in a moment.');
  } finally {
    save.disabled = false;
  }
};

const preferred = named(new URLSearchParams(location.search).get('book'));
filter(preferred);
if (preferred && preferred===current) {
  current.button.classList.add('inspecting');
  current.button.scrollIntoView({block:'nearest'});
}
catalog.hidden = true;
mode.hidden = shelf.hidden = details.hidden = false;
