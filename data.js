// ---------- Practice data: generated deterministically with a seeded RNG ----------
function buildData(db) {
  let s = 20260504;
  const rnd = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const pick = a => a[Math.floor(rnd() * a.length)];
  const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pad = n => String(n).padStart(2, '0');
  const D0 = Date.UTC(2026, 0, 1);
  const dayStr = d => { const x = new Date(D0 + d * 864e5); return x.getUTCFullYear() + '-' + pad(x.getUTCMonth() + 1) + '-' + pad(x.getUTCDate()); };
  const tsStr = (d, sec) => dayStr(d) + ' ' + pad(Math.floor(sec / 3600)) + ':' + pad(Math.floor(sec / 60) % 60) + ':' + pad(sec % 60);
  const LAST = 272; // 2026-09-30

  db.run(`
  CREATE TABLE users (user_id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT, signup_date TEXT NOT NULL, acquisition_channel TEXT);
  CREATE TABLE products (product_id INTEGER PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL, brand TEXT NOT NULL, retail_price REAL NOT NULL);
  CREATE TABLE orders (order_id INTEGER PRIMARY KEY, buyer_id INTEGER NOT NULL REFERENCES users(user_id), order_date TEXT NOT NULL, status TEXT NOT NULL);
  CREATE TABLE order_items (order_id INTEGER NOT NULL REFERENCES orders(order_id), product_id INTEGER NOT NULL REFERENCES products(product_id), quantity INTEGER NOT NULL, unit_price REAL NOT NULL, PRIMARY KEY (order_id, product_id));
  CREATE TABLE events (event_id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(user_id), event_type TEXT NOT NULL, event_time TEXT NOT NULL);
  CREATE TABLE artists (artist_id INTEGER PRIMARY KEY, name TEXT NOT NULL, genre TEXT NOT NULL, country TEXT NOT NULL);
  CREATE TABLE tracks (track_id INTEGER PRIMARY KEY, artist_id INTEGER NOT NULL REFERENCES artists(artist_id), title TEXT NOT NULL, release_date TEXT NOT NULL, duration_sec INTEGER NOT NULL);
  CREATE TABLE listeners (listener_id INTEGER PRIMARY KEY, username TEXT NOT NULL, plan TEXT NOT NULL, country TEXT NOT NULL, joined_date TEXT NOT NULL);
  CREATE TABLE plays (play_id INTEGER PRIMARY KEY, listener_id INTEGER NOT NULL REFERENCES listeners(listener_id), track_id INTEGER NOT NULL REFERENCES tracks(track_id), played_at TEXT NOT NULL, seconds_played INTEGER NOT NULL);
  `);

  // ----- Marketplace -----
  const first = ['Ava','Liam','Maya','Noah','Zoe','Ethan','Priya','Leo','Isla','Kai','Nina','Omar','Ruby','Theo','Aria','Jonah','Sana','Felix','Lena','Marco','Hana','Diego','Ivy','Rohan','Mila','Owen','Tara','Elias','Juno','Rafael'];
  const last = ['Chen','Patel','Garcia','Kim','Nguyen','Brooks','Rivera','Silva','Okafor','Haddad','Reyes','Park','Moreau','Ali','Costa','Ward','Iyer','Lopez','Tanaka','Bell'];
  const cities = ['San Francisco','New York','Miami','Los Angeles','Chicago','Austin','Phoenix','Seattle'];
  const channels = ['organic','instagram','referral','paid_search','event'];
  const users = [];
  const ins = (sql, rows) => { const st = db.prepare(sql); rows.forEach(r => st.run(r)); st.free(); };
  for (let i = 1; i <= 200; i++) {
    const signup = int(0, 240);
    const city = rnd() < 0.06 ? null : pick(cities);
    const ch = rnd() < 0.05 ? null : pick(channels);
    users.push([i, pick(first) + ' ' + pick(last), city, dayStr(signup), ch]);
  }
  ins('INSERT INTO users VALUES (?,?,?,?,?)', users);

  const catalog = {
    sneakers: [['Retro High OG Chicago','Jordan',420],['Retro 4 Bred','Jordan',380],['Dunk Low Panda','Nike',160],['Air Max 1 Patta','Nike',310],['Yeezy 350 Zebra','Adidas',290],['Samba OG Cloud','Adidas',120],['990v6 Grey','New Balance',230],['550 White Green','New Balance',140],['Gel-Kayano 14 Silver','Asics',180],['Retro 11 Concord','Jordan',450],['Chuck 70 Hi','Converse',95],['Old Skool Pro','Vans',85]],
    collectibles: [['Charizard Holo 1st Ed','Pokemon TCG',1850],['Bearbrick 1000% Chrome','Medicom',1200],['KAWS Companion Grey','KAWS',640],['Signed Rookie Card','Panini',890],['Vintage Game Boy Sealed','Nintendo',540],['Funko Retro Grail','Funko',75],['Lego Millennium Falcon UCS','Lego',820],['Hot Wheels Retro Pink Beach Bomb','Mattel',310],['Coin Set 1964 Proof','US Mint',260],['Vinyl Box Set Numbered','Indie Label',150]],
    art: [['Untitled Screenprint 12/50','Studio Mar',780],['Desert Light Giclee','R. Okoye',420],['Neon Grid Original','Kaito Works',2400],['Bay Fog Photo Print','L. Hart',350],['Retro Futures Poster','Atelier Nine',90],['Ceramic Vessel No.3','Clayhaus',560],['Charcoal Study','M. Varga',300],['Glitch Series #4','Kaito Works',1100]],
    streetwear: [['Box Logo Hoodie','Supreme',520],['Arch Logo Tee','Stussy',65],['Retro Track Jacket','Palace',240],['Fear of God Essentials Sweats','FOG',130],['Denim Tears Jeans','Denim Tears',380],['Corteiz Cargos','Corteiz',210],['Bape Shark Hoodie','Bape',450],['Kith Box Crewneck','Kith',190],['Carhartt WIP Detroit Jacket','Carhartt',230],['Aime Leon Dore Cap','ALD',75]]
  };
  const products = []; let pid = 0;
  for (const [cat, items] of Object.entries(catalog)) for (const [n, b, p] of items) products.push([++pid, n, cat, b, p]);
  ins('INSERT INTO products VALUES (?,?,?,?,?)', products);
  const neverSold = new Set([12, 22, 30, 37]);
  const sellable = products.filter(p => !neverSold.has(p[0]));

  // orders: ~40% of users are buyers; some heavy, some one-off. Sort chronologically before assigning IDs.
  const rawOrders = [];
  users.forEach(u => {
    const uid = u[0], sd = Math.round((Date.parse(u[3]) - D0) / 864e5);
    if (uid % 9 === 0 || rnd() < 0.18) return; // non-buyers
    const heavy = rnd() < 0.25;
    const n = heavy ? int(5, 12) : int(1, 3);
    let d = sd + int(0, 45);
    for (let k = 0; k < n && d <= LAST; k++) {
      const r = rnd();
      rawOrders.push({ buyer: uid, day: d, status: r < 0.82 ? 'completed' : r < 0.93 ? 'cancelled' : 'refunded' });
      d += heavy ? int(5, 35) : int(15, 90);
    }
  });
  rawOrders.sort((a, b) => a.day - b.day || a.buyer - b.buyer);
  const orders = [], items = [];
  rawOrders.forEach((o, i) => {
    const oid = 1000 + i;
    orders.push([oid, o.buyer, dayStr(o.day), o.status]);
    const k = rnd() < 0.7 ? 1 : int(2, 3); const used = new Set();
    for (let j = 0; j < k; j++) {
      const p = pick(sellable); if (used.has(p[0])) continue; used.add(p[0]);
      const price = Math.round(p[4] * (0.85 + rnd() * 0.5) * 100) / 100;
      items.push([oid, p[0], p[2] === 'streetwear' && rnd() < 0.3 ? 2 : 1, price]);
    }
  });
  ins('INSERT INTO orders VALUES (?,?,?,?)', orders);
  ins('INSERT INTO order_items VALUES (?,?,?,?)', items);

  // events: sessions per user, a funnel that drops off at each step
  const steps = ['visit','view_product','add_to_cart','checkout','purchase'];
  const keep = [1, 0.72, 0.45, 0.7, 0.8];
  const events = []; let eid = 0;
  users.forEach(u => {
    const sd = Math.round((Date.parse(u[3]) - D0) / 864e5);
    const sessions = int(1, 6);
    for (let k = 0; k < sessions; k++) {
      const d = Math.min(LAST, sd + int(0, 120)); let sec = int(8 * 3600, 22 * 3600);
      for (let j = 0; j < steps.length; j++) {
        if (rnd() > keep[j]) break;
        events.push([++eid, u[0], steps[j], tsStr(d, sec)]); sec += int(20, 400);
      }
    }
  });
  ins('INSERT INTO events VALUES (?,?,?,?)', events);

  // ----- Music -----
  const artists = [['Velvet Static','indie','US'],['Lumen Kids','pop','US'],['Mara Sol','latin','MX'],['NOVA:9','k-pop','KR'],['Copper Bloom','indie','UK'],['Daze Atlas','electronic','DE'],['Rico Vane','hip-hop','US'],['Sienna June','r&b','US'],['Hollow Pines','indie','CA'],['Kiko Ray','pop','JP'],['Bassline Saints','electronic','UK'],['Luna Verde','latin','CO'],['STARLIT','k-pop','KR'],['Jae & the Echo','r&b','US'],['Paper Comets','pop','AU'],['Ojo Negro','hip-hop','BR'],['Glass Harbor','electronic','NL'],['Tessa Wilde','pop','US'],['Mono Garden','indie','SE'],['Bright Yard','hip-hop','UK']];
  ins('INSERT INTO artists VALUES (?,?,?,?)', artists.map((a, i) => [i + 1, ...a]));
  const w1 = ['Midnight','Golden','Paper','Electric','Silver','Neon','Quiet','Summer','Broken','Velvet','Ocean','Static','Satellite','Honey','Lost'];
  const w2 = ['Hearts','Drive','Signals','Rain','City','Echoes','Fever','Lights','Letters','Waves','Bloom','Gravity','Dreams','Tides','Motel'];
  const tracks = []; const titles = new Set();
  for (let t = 1; t <= 80; t++) {
    let title; do { title = pick(w1) + ' ' + pick(w2); } while (titles.has(title)); titles.add(title);
    tracks.push([t, ((t - 1) % 20) + 1, title, dayStr(int(-700, 230)), int(140, 330)]);
  }
  ins('INSERT INTO tracks VALUES (?,?,?,?,?)', tracks);
  const countries = ['US','US','US','UK','MX','KR','DE','IN','BR','CA'];
  const adj = ['lofi','night','sunny','cosmic','tiny','loud','mellow','retro'];
  const noun = ['owl','tiger','wave','fox','echo','moth','comet','panda'];
  const listeners = [];
  for (let l = 1; l <= 150; l++) listeners.push([l, pick(adj) + '_' + pick(noun) + l, rnd() < 0.38 ? 'premium' : 'free', pick(countries), dayStr(int(-200, 200))]);
  ins('INSERT INTO listeners VALUES (?,?,?,?,?)', listeners);
  const weights = tracks.map(t => 1 + (t[1] % 5 === 0 ? 4 : 0) + (t[0] % 7 === 0 ? 3 : 0) + rnd() * 2);
  const wsum = weights.reduce((a, b) => a + b, 0);
  const pickTrack = () => { let r = rnd() * wsum; for (let i = 0; i < tracks.length; i++) { r -= weights[i]; if (r <= 0) return tracks[i]; } return tracks[tracks.length - 1]; };
  const plays = []; let pl = 0;
  listeners.forEach(L => {
    const jd = Math.max(0, Math.round((Date.parse(L[4]) - D0) / 864e5));
    const fav = int(1, 20);
    const n = L[2] === 'premium' ? int(15, 45) : int(3, 22);
    const churnDay = rnd() < 0.3 ? int(jd + 20, LAST) : LAST;
    for (let k = 0; k < n; k++) {
      const d = int(jd, Math.max(jd, churnDay));
      if (d > LAST) continue;
      const tr = rnd() < 0.3 ? tracks.find(t => t[1] === fav && rnd() < 0.5) || pickTrack() : pickTrack();
      const full = rnd() < 0.7;
      plays.push({ l: L[0], t: tr[0], d, sec: int(6 * 3600, 23 * 3600), s: full ? tr[4] : int(10, tr[4] - 1) });
    }
  });
  plays.sort((a, b) => a.d - b.d || a.sec - b.sec);
  ins('INSERT INTO plays VALUES (?,?,?,?,?)', plays.map(p => [++pl, p.l, p.t, tsStr(p.d, p.sec), p.s]));
}
if (typeof module !== 'undefined') module.exports = { buildData };
