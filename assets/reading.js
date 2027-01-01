// The shelf, its spines and the way the page behaves are Nicole Fitzgerald’s
// design, adapted from https://ninkle.github.io/reading. The related articles,
// the passage editor and the class books are additions.

// Where each book stands: [file name without its number, thickness, height].
// An author’s books stand together, and books on one subject stand near each
// other where that doesn’t split up an author. A title read twice stands
// twice, and the earlier copy goes by its full file name. Measurements use a
// 108 × 96 bay, in spine widths and heights rather than pixels. Groups share
// an angle so leaning books touch. Books that are not listed here are given a
// place automatically, and so is everything if a bay is too full.
const places = [
  // Wittgenstein with Bouwsma, Wittgensteinian ethics, Kant to Nietzsche
  [
    { books:[['tractatus',7,84],['philosophical-investigations',12,83],['culture-and-value',8,82],['blue-and-brown-books',8,82],['remarks-foundations-mathematics',12,88],['the-duty-of-genius',15,86],['wittgenstein-memoir',7,80],['philosophical-essays',8,83],['toward-a-new-sensibility',9,86]] }
  ],
  [
    { books:[['meaning-and-saying',10,86],['moral-practices',7,86],['interventions-in-ethics',10,89],['ethics-and-action',9,87]] },
    { angle:-24, books:[['radical-hope',8,84]] }
  ],
  [
    { books:[['critique-of-pure-reason',15,87],['grounding-metaphysics-of-morals',7,83],['philosophy-of-right',14,85],['communist-manifesto',10,84],['german-ideology',7,84]] },
    { angle:-21, books:[['genealogy-of-morals',8,84]] }
  ],
  // Political philosophy, Arendt
  [
    { books:[['leviathan',15,84],['second-treatise',7,85],['emile',13,85]] },
    { angle:-24, books:[['social-contract',8,84]] }
  ],
  [
    { angle:22, books:[['right-to-oblivion',9,85]] },
    { books:[['liberalism-as-a-way-of-life',10,85],['all-the-kingdoms-of-the-world',10,90],['common-good-constitutionalism',9,87],['language-of-the-third-reich',10,85]] }
  ],
  [
    { stack:true, align:'end', books:[['for-love-of-the-world',15,82],['origins-of-totalitarianism',13,83],['eichmann-in-jerusalem',10,84],['between-past-and-future',10,84],['responsibility-and-judgment',10,84],['crises-of-the-republic',9,85]] }
  ],
  // Homer and Hesiod with Plato, the plays, the Middle Ages
  [
    { books:[['the-odyssey',13,84],['on-the-iliad',7,78],['the-poem-of-force',7,81],['works-and-days',7,84],['shame-and-necessity',9,88],['alcibiades',9,86],['the-republic',12,86],['symposium',7,86],['meno',6,84]] }
  ],
  [
    { stack:true, books:[['lysistrata',7,85],['bacchae',7,85],['medea',7,84],['ajax',7,84],['antigone',7,85],['oedipus-rex',6,78]] }
  ],
  [
    { books:[['lais-of-marie-de-france',8,84],['story-of-the-grail',10,83],['romance-of-the-rose',11,83],['divine-comedy',15,87]] },
    { angle:-22, books:[['vita-nuova',7,84]] }
  ],
  // Shakespeare and the poets, philologists and the history of ideas, Gass and Williams
  [
    { stack:true, books:[['richard-iii',11,87],['henry-vi-part-3',10,86],['henry-vi-part-2',10,86],['henry-vi-part-1',10,86],['new-and-selected-poems-1',9,83],['collected-poems',8,84],['glass-irony-and-god',8,81],['letters-to-a-young-poet',6,80]] }
  ],
  [
    { angle:23, books:[['dont-sleep',10,93]] },
    { books:[['the-wandering-scholars',11,84],['the-great-chain-of-being',11,87],['mimesis',15,89]] }
  ],
  [
    { books:[['the-tunnel',15,91],['heart-of-the-heart',9,84],['omensetters-luck',10,79]] },
    { angle:-24, books:[['2025-01-stoner',9,81],['stoner',9,81]] }
  ],
  // American novels, novels in translation, later novels in English
  [
    { books:[['lonesome-dove',15,78],['the-secret-history',14,85]] },
    { angle:-24, books:[['the-wapshot-chronicle',10,81],['train-dreams',7,76]] }
  ],
  [
    { stack:true, align:'end', books:[['my-struggle-1',12,84],['if-on-a-winters-night',9,82],['calculation-of-volume-1',8,81],['by-night-in-chile',7,80],['metamorphosis',8,74]] }
  ],
  [
    { books:[['the-last-samurai',13,87],['remains-of-the-day',9,79],['brother-of-the-more-famous-jack',10,86],['music-against-the-night',10,88]] },
    { angle:-26, books:[['transcription',7,82]] }
  ],
  // Pierce Brown, Robert Jordan, Simmons and Islington
  [
    { stack:true, books:[['dark-age',15,94],['iron-gold',14,93],['morning-star',13,93],['golden-son',12,92],['red-rising',11,92]] }
  ],
  [
    { books:[['eye-of-the-world',14,84],['great-hunt',13,84],['dragon-reborn',13,83],['shadow-rising',14,85],['fires-of-heaven',14,85],['lord-of-chaos',14,86],['new-spring',9,83]] }
  ],
  [
    { angle:24, books:[['hyperion',13,75]] },
    { books:[['fall-of-hyperion',13,76],['will-of-the-many',15,91],['strength-of-the-few',15,93]] }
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
  const {id, year, color, ink, cover, pages, aspect, surname, reread, class:course} = item.dataset;
  const link = item.querySelector('a');
  const seed = hash(id);
  return {
    id, seed, ink, surname,
    year: year || id.slice(0,4),
    slug: id.replace(/^\d+-\d+-/,''),
    color: /^#[\da-f]{6}$/i.test(color) ? color : cloths[seed%cloths.length],
    pages: Number(pages), aspect: Number(aspect),
    reread: reread !== undefined,
    forClass: course !== undefined,
    course: course && course !== 'true' ? 'Class: '+course : 'Read for class',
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

// There is one bookcase for everything, one for class books and one for the
// rest. The last two only matter once some books, but not all, are for class.
const bookcases = new Map([['','All books'],['class','Class books'],['home','Home books']]);
const mixed = new Set(records.map(book => book.forClass)).size>1;
let bookcase, bays;
const holds = (name,book) => !name || book.forClass===(name==='class');

const lead = credit => credit.replace(/^Edited by /,'').split(' and ')[0];
function sortName(credit) {
  return records.find(book => book.surname && book.author===credit)?.surname || lead(credit).split(' ').at(-1);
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
  // The lettering of a class book leaves room for its sticker.
  const foot = book.forClass ? h-12 : h;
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
    const credit = Math.min(foot*.24, Math.max(10,surname.length*2.1));
    line(main,4,mid,size,foot-credit-14,'Georgia',book.ink,true);
    line(surname.toUpperCase(),foot-credit-6,mid,Math.min(3.5,w*.44),credit,'Arial',book.ink,true);
    band(foot-3,.45,book.ink);
    return svg;
  }
  const font = ['Georgia','Arial','Times New Roman','Helvetica Neue','Baskerville','Arial'][Math.floor(rand()*6)];
  const label = rand()>.5 ? main.toUpperCase() : main;
  const scale = Math.min(w*.66, 3.9+rand()*2.8);
  let start = 4+rand()*4, end = foot-11;
  if (pattern===1 || pattern===7) {
    const tall = pattern===1;
    const offset = tall ? 0 : foot*.65;
    const length = tall ? 15 : foot*.22;
    if (tall) start = length+3; else end = offset-2;
    if (book.image) {
      draw('image',{href:book.image, x:0,y:offset,width:w,height:length,preserveAspectRatio:'xMidYMid slice'});
    }
  } else if (pattern===2) {
    band(3,.45,ink); band(4,.25,ink);
    band(foot-11,.5,ink); band(foot-10,.25,ink);
    start = 8; end = foot-14;
  } else if (pattern===4 || pattern===9) {
    const y = foot*(.77+.09*rand());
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
  const y = foot-4.5-rand()*2;
  if (pattern%4===1) {
    draw('circle',{cx:mid,cy:y,r:Math.min(1.75,w/4),stroke:ink,'stroke-width':.42,fill:'none'});
    line('P',y-.95,mid,2.4,2,'Georgia',ink,true);
  } else if (pattern%4===2) {
    for (let i=-1;i<=1;i++) draw('rect',{x:mid+i-.25,y:y-1.6,width:.55,height:2.8+rand(),fill:ink});
  } else if (pattern%4===3) {
    line(['NY','folio','press','books','ÉD.'][seed%5],foot-8,mid,2.45,6,'Arial',ink,true);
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
    ';--depth:'+h*(book.aspect || .635)/3.24+'cqw;--delay:'+(book.seed%7)*19+'ms;--turn:-'+yaw+'deg;'+
    '--bend:'+(3+rand()*15)+'%;--shine:'+(rand()*.12+.03)+';--wear:'+(rand()*.23+.06);
  // Express movement in each spine's local coordinates. Viewport changes
  // should resize the pose without starting another transform transition.
  const offset = (dx,dy) => (-100*dx/w)+'%, '+(-100*dy/h)+'%';
  // Pulled out, a standing book keeps its feet on the board and one in a pile
  // slides along the book beneath it.
  button.style.setProperty('--pulled', angle===90 ? offset(0,1.78) : offset(1.94,-.5));
  button.style.setProperty('--lifted', offset(2.75,2.72));
  button.innerHTML = '<span class="volume"><span class="side"></span><span class="pages"></span><span class="binding"></span></span>';
  const binding = button.querySelector('.binding');
  binding.append(spine(book,w,h));
  if (book.forClass && !bookcase) {
    const sticker = document.createElement('span');
    sticker.className = 'sticker';
    binding.append(sticker);
  }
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

// Stand books side by side and return how far they reach. Rotation is around
// the lower left corner. Add the rise of the opposite corner and project each
// neighbour along the same tilt to keep them touching.
function along(groups, stand=()=>{}) {
  let x = 2.65;
  for (const {books,angle=0} of groups) {
    const sin = Math.sin(Math.abs(angle)*Math.PI/180);
    const cos = Math.cos(angle*Math.PI/180);
    if (angle<0) x += sin*books[0][2];
    for (const tuple of books) {
      stand(tuple,x,angle,tuple===books.at(-1) && x+tuple[1]<98 && angle<=0);
      x += (tuple[1]+.42)/cos;
    }
    if (angle>0) x += sin*books.at(-1)[2] - sin*sin*books.at(-1)[1]/cos - .4;
  }
  return x;
}

// A bay holds either books side by side or a single pile.
function fill(groups,index) {
  const bay = document.createElement('div');
  bay.className = 'bay';
  bay.classList.toggle('top', index<3);
  bay.classList.toggle('bottom', index>=bays.length-3);
  bay.classList.toggle('left', index%3===0);
  bay.classList.toggle('second', index%3===1);
  shelf.append(bay);
  const rand = randomSource(182*index+71);
  if (!groups[0]?.stack) {
    along(groups, (tuple,x,angle,exposed) => {
      const tilt = angle || (rand()-.5)*.64;
      const rise = Math.max(0,Math.sin(tilt*Math.PI/180)*tuple[1]);
      place(bay,tuple,x,2.35+rise+rand()*.65,tilt,exposed);
    });
    return;
  }
  const {books,align} = groups[0];
  const base = align==='end' ? 102-Math.max(...books.map(b=>b[2])) : 3;
  let y = 2.5;
  for (const [n,tuple] of books.entries()) {
    place(bay,tuple,base+rand()*3,y+tuple[1],90,false);
    tuple[0].button.style.setProperty('--layer',books.length-n);
    tuple[0].button.style.setProperty('--tip',n ? '-5deg' : '0deg');
    y += tuple[1]+.28;
  }
}

// Static monochrome grain at twice the largest shelf width.
const grain = film();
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
  return layer;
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
  $('#class').hidden = !book.forClass;
  $('#class span:last-child').textContent = book.course;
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
  $('#edit').hidden = !kept.get('owner');
  $('#articles').hidden = !current.articles;
  $('#articles ul').replaceChildren(...(current.articles ? current.articles.cloneNode(true).children : []));
  $('#status').textContent = message;
}

// The address says which bookcase and which year are on show.
function filter(preferred) {
  const url = new URL(location.href);
  const asked = url.searchParams.get('shelf');
  const name = mixed && bookcases.has(asked) ? asked : '';
  if (name!==bookcase) build(name);
  const held = records.filter(book => holds(bookcase,book));
  const read = new Set(held.map(book => book.year));
  if (byAuthor) window.scrollTo(0,0);
  selected = years.find(year => read.has(year) && new URL('#'+year,url).hash===url.hash) || '';
  pinned = false;
  details.classList.remove('open');
  available = held.filter(b=>!selected||b.year===selected);
  const kind = bookcase ? bookcases.get(bookcase) : selected ? 'Books' : 'All books';
  shelf.setAttribute('aria-label', kind+(!selected ? '' : /^\d+$/.test(selected) ? ' read in '+selected : ', '+selected));
  for (const b of held) {
    b.button.disabled = !!selected && b.year!==selected;
    b.button.classList.toggle('out', !!selected && !b.button.disabled);
  }
  for (const btn of document.querySelectorAll('nav button')) {
    const year = btn.parentNode.id==='years';
    btn.disabled = year && !!btn.value && !read.has(btn.value);
    btn.setAttribute('aria-pressed',btn.value===(year ? selected : bookcase));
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

const pileHeight = books => books.reduce((n,[,w])=>n+w+.28,0);
const fits = bay => !bay.length || (bay[0].stack ? pileHeight(bay[0].books)<=89 : along(bay)<=100);

// The whole collection stands where the table puts it. A book that is not in
// the table goes next to its author, or on top of a pile if it is that author's
// first. If that overfills a bay, all of them are shared out afresh in order.
function everything() {
  const waiting = new Set(records);
  const shelves = places.map(groups => groups.map(group => ({...group,
    books: group.books.flatMap(([name,w,h]) => {
      const book = named(name);
      waiting.delete(book);
      return book ? [[book,w,h]] : [];
    })
  })).filter(group => group.books.length));
  for (const book of waiting) {
    const tuple = [book,...bookSize(book)];
    const kin = ([other]) => lead(other.author)===lead(book.author);
    const group = shelves.flat().findLast(group => group.books.some(kin));
    const [pile] = shelves.flat().filter(group => group.stack).sort((a,b)=>pileHeight(a.books)-pileHeight(b.books));
    if (group) group.books.splice(group.books.findLastIndex(kin)+1,0,tuple);
    else if (pile && pileHeight([...pile.books,tuple])<=89) pile.books.push(tuple);
    else shelves.push([{books:[tuple]}]);
  }
  return shelves.length===places.length && shelves.every(fits) ? shelves
    : pack(shelves.flat().flatMap(group => group.books));
}

// Share books out over as many rows as they need, in the order given, without
// parting an author's books. Each row is meant to have a pile and books leaning
// both ways, and what a bay holds decides whether it can.
function pack(books) {
  const total = books.reduce((n,[,w])=>n+w+.42,0);
  const count = 3*Math.max(1,Math.ceil(total/186));
  const settled = new Map();
  // The best way to fill the bays so far, by the number of books it takes.
  let best = [{cost:0,shelves:[]}];
  for (let i=0; i<count; i++) {
    const plan = ['right','pile','left'][(i%3+2*Math.floor(i/3))%3];
    const share = total/count*(plan==='pile' ? 1.2 : .9);
    const next = [];
    best.forEach(({cost,shelves},start) => {
      const parted = start && start<books.length && lead(books[start-1][0].author)===lead(books[start][0].author);
      for (let end=start, width=0; end<=books.length && width<=97; width+=books[end++]?.[1]+.42) {
        // Only the last bays may stay empty.
        if (end===start && start<books.length) continue;
        const key = plan+start+'-'+end;
        if (!settled.has(key)) settled.set(key,settle(books.slice(start,end),plan,width));
        const [groups,flaw] = settled.get(key);
        const sum = cost+(width/share-1)**2+flaw+(parted ? 4 : 0);
        if (!next[end] || sum<next[end].cost) next[end] = {cost:sum,shelves:[...shelves,groups]};
      }
    });
    best = next;
  }
  return best[books.length].shelves;
}

// Arrange a bay as planned, or as near to it as its books allow, and say how
// far that falls short.
function settle(books, plan, width) {
  if (!books.length) return [[],0];
  if (plan==='pile' && books.length>2 && pileHeight(books)<=89) {
    // The largest go at the bottom, with each author's books kept together.
    const sized = [...books].sort((a,b)=>b[2]-a[2] || b[1]-a[1]);
    const rank = ([book]) => sized.findIndex(([other]) => lead(other.author)===lead(book.author));
    return [[{stack:true,align:books[0][0].seed%2 ? 'end' : '',books:[...sized].sort((a,b)=>rank(a)-rank(b))}],0];
  }
  const planned = lean(books,plan==='left');
  if (planned) return [planned,plan==='pile' ? .3 : 0];
  const other = lean(books,plan!=='left');
  return other ? [other,.1] : [[{books}],width>75 ? .1 : .4];
}

// Lean one or two thin books against the others, at the end of the bay or its
// start. A book on its own leans on the side of the bookcase.
function lean(books, atStart) {
  for (const n of books.length>4 ? [2,1] : [1]) {
    const loose = atStart ? books.slice(0,n) : books.slice(-n);
    const upright = atStart ? books.slice(n) : books.slice(0,-n);
    if (atStart && !upright.length || loose.some(([,w]) => w>10)) continue;
    // The tilt has to bring the top of the book below the top of its support.
    const [tip,support] = atStart ? [loose.at(-1),upright[0]] : [loose[0],upright.at(-1)];
    const least = support ? Math.acos(Math.min(1,support[2]/tip[2]))*180/Math.PI+1 : 13;
    for (let angle=Math.max(20+tip[0].seed%7,least); angle>=Math.max(13,least); angle--) {
      const groups = atStart ? [{angle,books:loose},{books:upright}]
                             : [{books:upright},{angle:-angle,books:loose}].filter(group => group.books.length);
      if (along(groups)<=100) return groups;
    }
  }
}

const whole = everything();
function build(name) {
  bookcase = name;
  bays = name ? pack(whole.flat().flatMap(group => group.books).filter(([book]) => holds(name,book))) : [...whole];
  while (bays.length%3) bays.push([]);
  shelf.replaceChildren();
  shelf.style.cssText = '--rows:'+bays.length/3+';aspect-ratio:324 / '+bays.length*32;
  bays.forEach(fill);
  shelf.append(grain);
}

mobile.addEventListener('change', () => {
  details.classList.remove('open');
  releasePin();
});
function choice(nav, value, label, change) {
  const btn = document.createElement('button');
  btn.textContent = label;
  btn.value = value;
  btn.onclick = () => {
    if (btn.getAttribute('aria-pressed')==='true') return;
    const url = new URL(location.href);
    url.searchParams.delete('book');
    change(url);
    history.pushState(null,'',url);
    filter();
  };
  nav.append(btn);
}
for (const year of ['',...years]) choice($('#years'), year, year||'All years', url => url.hash = year);
if (mixed) for (const [name,label] of bookcases) choice($('#bookcases'), name, label, url => {
  if (name) url.searchParams.set('shelf',name); else url.searchParams.delete('shelf');
  if (!records.some(book => holds(name,book) && book.year===selected)) url.hash = '';
});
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

// Only the owner's browsers show the passage button: one that has saved with a
// token, or one that has opened the page with ?edit. The button is a convenience.
// What stops everyone else from saving is GitHub, which wants the owner's token.
if (kept.get('token')) kept.set('owner',true);
if (new URLSearchParams(location.search).has('edit')) {
  kept.set('owner',true);
  const url = new URL(location.href);
  url.searchParams.delete('edit');
  history.replaceState(null,'',url);
}

const preferred = named(new URLSearchParams(location.search).get('book'));
filter(preferred);
if (preferred && preferred===current) {
  current.button.classList.add('inspecting');
  current.button.scrollIntoView({block:'nearest'});
}
catalog.hidden = true;
mode.hidden = shelf.hidden = details.hidden = false;
