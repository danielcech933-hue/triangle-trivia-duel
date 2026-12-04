import { BANK } from "./bank";
import { answerAliases, clearPrompt } from "./quality";

export type BaseCategory =
  | "gaming" | "svet" | "sport" | "serialy" | "filmy" | "hudba" | "historie"
  | "veda" | "literatura" | "jidlo" | "burza" | "auta" | "politika"
  | "cestovani" | "krimi" | "fantasy" | "technologie" | "zvirata"
  | "anime" | "architektura" | "jazyk" | "komiksy" | "celebrity";
export type PackId = "pack-popkultura" | "pack-svet-a-historie" | "pack-sport-a-motory"
  | "pack-veda-a-technologie" | "pack-kultura-a-zivot" | "pack-penize-a-byznys";
export type CategoryId = BaseCategory | PackId | "mix";
export type QDiff = "easy" | "medium" | "hard";
export type Difficulty = QDiff | "mix";
export interface Question { id: string; cat: BaseCategory; q: string; answers: string[]; letter: string; diff: QDiff }

export const CATEGORIES: { id: BaseCategory | "mix"; name: string; desc: string; icon: string }[] = [
  { id: "gaming", name: "Gaming", desc: "Videohry, konzole, postavy a esport", icon: "🎮" },
  { id: "svet", name: "Svět a zeměpis", desc: "Státy, města, příroda a rekordy", icon: "🌍" },
  { id: "sport", name: "Sport", desc: "Fotbal, hokej, tenis, olympiáda a legendy", icon: "🏆" },
  { id: "serialy", name: "Seriály", desc: "České, slovenské i světové seriály", icon: "📺" },
  { id: "filmy", name: "Filmy", desc: "Filmy, režiséři, herci a kultovní scény", icon: "🎬" },
  { id: "hudba", name: "Hudba", desc: "Kapely, hity, interpreti a nástroje", icon: "🎵" },
  { id: "historie", name: "Historie", desc: "Panovníci, války, osobnosti a mytologie", icon: "📜" },
  { id: "veda", name: "Věda", desc: "Fyzika, chemie, vesmír a příroda", icon: "🔬" },
  { id: "literatura", name: "Knihy a umění", desc: "Autoři, romány, výtvarné umění a divadlo", icon: "📚" },
  { id: "jidlo", name: "Jídlo a pití", desc: "Kuchyně, suroviny, nápoje a speciality", icon: "🍕" },
  { id: "burza", name: "Peníze a burza", desc: "Akcie, indexy, investování a ekonomika", icon: "📈" },
  { id: "auta", name: "Auta a motory", desc: "Automobilky, modely, závody a technika", icon: "🏎️" },
  { id: "politika", name: "Politika a státy", desc: "Dějiny politiky, instituce a diplomacie", icon: "🏛️" },
  { id: "cestovani", name: "Cestování", desc: "Památky, města, přírodní divy a destinace", icon: "🧭" },
  { id: "krimi", name: "Krimi a detektivky", desc: "Detektivové, případy, žánr a kriminalistika", icon: "🕵️" },
  { id: "fantasy", name: "Fantasy a sci-fi", desc: "Fantastické světy, postavy a mytologie", icon: "🐉" },
  { id: "technologie", name: "Technologie", desc: "Vynálezy, počítače, internet a budoucnost", icon: "💻" },
  { id: "zvirata", name: "Zvířata a příroda", desc: "Druhy, prostředí, ekologie a biologie", icon: "🦊" },
  { id: "anime", name: "Anime a manga", desc: "Japonská animace, manga a postavy", icon: "🌸" },
  { id: "architektura", name: "Architektura", desc: "Stavby, architekti a stavební styly", icon: "🏰" },
  { id: "jazyk", name: "Jazyk a slova", desc: "Čeština, světové jazyky a pravopis", icon: "🔤" },
  { id: "komiksy", name: "Komiksy", desc: "Superhrdinové, vydavatelé a komiksové světy", icon: "💥" },
  { id: "celebrity", name: "Celebrity", desc: "Herci, tvůrci, známé osobnosti a ocenění", icon: "⭐" },
  { id: "mix", name: "Vše dohromady", desc: "Velký mix všech témat", icon: "🌀" },
];

export const PACKS: { id: PackId; name: string; desc: string; icon: string; categories: BaseCategory[] }[] = [
  { id: "pack-popkultura", name: "Popkultura", desc: "Gaming, filmy, seriály, hudba, anime a komiksy", icon: "🍿", categories: ["gaming", "filmy", "serialy", "hudba", "anime", "komiksy", "celebrity", "fantasy"] },
  { id: "pack-svet-a-historie", name: "Svět a historie", desc: "Zeměpis, cestování, dějiny, politika a architektura", icon: "🌐", categories: ["svet", "cestovani", "historie", "politika", "architektura"] },
  { id: "pack-sport-a-motory", name: "Sport a motory", desc: "Sportovní legendy, auta, závody a technologie", icon: "🏁", categories: ["sport", "auta", "technologie"] },
  { id: "pack-veda-a-technologie", name: "Věda a technologie", desc: "Věda, zvířata, technika, vesmír a příroda", icon: "🧪", categories: ["veda", "technologie", "zvirata"] },
  { id: "pack-kultura-a-zivot", name: "Kultura a život", desc: "Knihy, jídlo, jazyk, krimi, filmy a umění", icon: "🎭", categories: ["literatura", "jidlo", "jazyk", "krimi", "filmy", "fantasy"] },
  { id: "pack-penize-a-byznys", name: "Peníze a byznys", desc: "Burza, investování, ekonomika a podnikání", icon: "💼", categories: ["burza", "politika", "technologie"] },
];

export const CATEGORY_OPTIONS = [...CATEGORIES.filter((c) => c.id !== "mix"), ...PACKS, CATEGORIES.find((c) => c.id === "mix")!];
export const isCategoryId = (value: unknown): value is CategoryId =>
  typeof value === "string" && CATEGORY_OPTIONS.some((option) => option.id === value);

export const DIFFICULTIES: { id: Difficulty; name: string; desc: string }[] = [
  { id: "easy", name: "Lehká", desc: "Základní všeobecné znalosti" },
  { id: "medium", name: "Střední", desc: "Pro ty, kteří už něco vědí" },
  { id: "hard", name: "Těžká", desc: "Pro znalce a fajnšmekry" },
  { id: "mix", name: "Mix", desc: "Všechny obtížnosti dohromady" },
];

// Format: "Otázka|Odpověď|Alternativa|..." — písmeno = první písmeno první odpovědi.
const RAW: Partial<Record<BaseCategory, string[]>> = {
  gaming: [
    "Jak se jmenuje kníratý instalatér, maskot Nintenda?|Mario",
    "Jak se jmenuje Mariův zelený bratr?|Luigi",
    "Titulní princezna série The Legend of…?|Zelda",
    "Jak se jmenuje hlavní hrdina série The Legend of Zelda?|Link",
    "Žlutý elektrický Pokémon, maskot celé série?|Pikachu",
    "Modrý superrychlý ježek od Segy?|Sonic",
    "Česká RPG ze středověkých Čech od Warhorse Studios?|Kingdom Come|Kingdom Come Deliverance",
    "Herní konzole od Sony?|PlayStation|PS",
    "Herní konzole od Microsoftu?|Xbox",
    "Hybridní konzole Nintenda z roku 2017?|Switch|Nintendo Switch",
    "Kostičková hra, kterou v roce 2014 koupil Microsoft?|Minecraft",
    "Battle royale od Epic Games?|Fortnite",
    "Polská herní série o Geraltovi z Rivie?|Zaklínač|Witcher|The Witcher",
    "Taktická střílečka od Valve s teroristy a protiteroristy?|Counter-Strike|CS|CS2|CSGO",
    "MOBA hra od Valve s turnajem The International?|Dota|Dota 2",
    "MOBA hra od Riot Games?|League of Legends|LoL",
    "Vojenská simulace od českého studia Bohemia Interactive?|Arma",
    "Archeoložka a hrdinka série Tomb Raider?|Lara Croft|Lara",
    "Žluté kolečko, které pojídá tečky a utíká duchům?|Pac-Man|Pacman",
    "Logická hra s padajícími kostkami ze SSSR?|Tetris",
    "Přezdívka hlavního hrdiny série Halo?|Master Chief",
    "Česká hra o gangsterech ve městě Lost Heaven?|Mafia",
    "Gorila z Nintenda s červenou kravatou?|Donkey Kong",
    "Fialový dráček z her od Insomniac Games?|Spyro",
    "Vačnatec, který rozbíjí bedny s ovocem?|Crash Bandicoot|Crash",
    "Herní engine od Epic Games?|Unreal|Unreal Engine",
    "Digitální obchod s PC hrami od Valve?|Steam",
    "Fialová streamovací platforma pro hráče?|Twitch",
    "Hra o posádce vesmírné lodi a podvodníkovi mezi nimi?|Among Us",
    "Hororová série o mlhavém městě?|Silent Hill",
    "Zombie hororová série od Capcomu s Umbrella Corporation?|Resident Evil",
    "Rogue-like hra o útěku z podsvětí od Supergiant Games?|Hades",
    "Série s bohem války Kratosem?|God of War",
    "Herní série o Bratrstvu asasínů od Ubisoftu?|Assassin's Creed|Assassins Creed",
    "MMORPG od Blizzardu ze světa Azeroth?|World of Warcraft|WoW|Warcraft",
    "Dánská esportová organizace, čtyřnásobný CS:GO major šampion?|Astralis",
    "Ninja z Mortal Kombat se žlutým oblekem a hláškou Get over here?|Scorpion",
    "Přenosná konzole Nintenda se dvěma displeji?|DS|Nintendo DS",
    "Logická hra od Valve s teleportační pistolí?|Portal",
    "Kooperativní chaotická hra o vaření?|Overcooked",
    "Farmářská hra od ConcernedApe?|Stardew Valley",
    "Kódové jméno hlavního hrdiny Metal Gear Solid?|Snake|Solid Snake",
    "České studio, které vytvořilo hru Vietcong?|Pterodon",
    "Hlavní hrdina Final Fantasy VII s obřím mečem?|Cloud|Cloud Strife",
    "Akční RPG od Blizzardu o boji s Pánem hrůzy?|Diablo",
    "Nejprodávanější herní konzole všech dob?|PlayStation 2|PS2",
    "Hra od FromSoftware s otevřeným světem The Lands Between?|Elden Ring",
    "Sci-fi RPG od Bethesdy z postapokalyptické pustiny?|Fallout",
    "Fantasy RPG od Bethesdy s draky a hláškou Fus Ro Dah?|Skyrim",
    "České studio za hrou Kingdom Come?|Warhorse|Warhorse Studios",
    "Fotbalová herní série od Konami?|PES|Pro Evolution Soccer|eFootball",
    "Hra, ve které auta s raketovým pohonem hrají fotbal?|Rocket League",
    "Střílečka od Valve s vědcem Gordonem Freemanem?|Half-Life",
    "Jak se jmenuje Mariův úhlavní nepřítel, želví král?|Bowser",
    "Mobilní hra s naštvanými ptáky?|Angry Birds",
    "Hra s ovocem rozsekávaným prstem?|Fruit Ninja",
    "Esport turnaj ve hře Dota 2 s obřím prize poolem?|The International|International",
    "Bojová hra od Capcomu s Ryuem a Kenem?|Street Fighter",
    "Herní série od Rockstaru o krádežích aut?|GTA|Grand Theft Auto",
    "Westernová hra od Rockstaru s Arthurem Morganem?|Red Dead Redemption|Red Dead",
  ],
  svet: [
    "Hlavní město Austrálie?|Canberra",
    "Nejvyšší hora světa?|Mount Everest|Everest",
    "Nejdelší řeka Afriky?|Nil",
    "Hlavní město Kanady?|Ottawa",
    "Planeta nejblíže Slunci?|Merkur",
    "Která planeta se přezdívá Rudá?|Mars",
    "Latinský název zlata (Au)?|Aurum",
    "Mořeplavec, který roku 1492 doplul do Ameriky?|Kolumbus|Kryštof Kolumbus",
    "První člověk na Měsíci?|Armstrong|Neil Armstrong",
    "Největší oceán světa?|Tichý oceán|Tichý|Pacifik",
    "Hlavní město Japonska?|Tokio|Tokyo",
    "Nejvyšší hora České republiky?|Sněžka",
    "Nejdelší řeka v Česku?|Vltava",
    "Římský císař a český král přezdívaný Otec vlasti?|Karel IV|Karel",
    "První československý prezident?|Masaryk|Tomáš Garrigue Masaryk|TGM",
    "Stavby faraonů v Gíze?|Pyramidy|Pyramida",
    "Autor teorie relativity?|Einstein|Albert Einstein",
    "Hlavní město Islandu?|Reykjavík",
    "Největší horká poušť světa?|Sahara",
    "Nejlidnatější země světa od roku 2023?|Indie",
    "Autorka Babičky?|Němcová|Božena Němcová",
    "Měna Japonska?|Jen",
    "Plyn, který potřebujeme k dýchání?|Kyslík",
    "Prvek s chemickou značkou Fe?|Železo",
    "Nejmenší stát světa?|Vatikán",
    "Hlavní město Brazílie?|Brasília",
    "Řecký bůh moře s trojzubcem?|Poseidon|Poseidón",
    "Francouzský císař poražený u Waterloo?|Napoleon",
    "Město s Eiffelovou věží?|Paříž",
    "Brněnský mnich, zakladatel genetiky?|Mendel|Gregor Mendel",
    "Kontinent s nejvíce tučňáky a ledem?|Antarktida",
    "Hlavní město Itálie?|Řím",
    "Nejhlubší jezero světa?|Bajkal",
    "Prezident po sametové revoluci?|Havel|Václav Havel",
    "Vynálezce žárovky (populárně uváděný)?|Edison|Thomas Edison",
    "Částice se záporným nábojem?|Elektron",
    "Největší planeta Sluneční soustavy?|Jupiter",
    "Hlavní město Egypta?|Káhira",
    "Bitva roku 1620 u Prahy?|Bílá hora",
    "Na kterém kontinentu leží Keňa?|Afrika",
    "Hlavní město Norska?|Oslo",
    "Skákající vačnatec, symbol Austrálie?|Klokan",
    "Hlavní město Ukrajiny?|Kyjev",
    "Český vynálezce měkkých kontaktních čoček?|Wichterle|Otto Wichterle",
    "Ostrov, kde zemřel Napoleon v exilu?|Svatá Helena",
    "Napadením které země začala 2. světová válka?|Polsko",
    "Nejdelší řeka Jižní Ameriky?|Amazonka",
    "Hlavní město Španělska?|Madrid",
    "Nejvyšší hora Afriky?|Kilimandžáro",
    "Kdo formuloval zákon gravitace (jablko)?|Newton|Isaac Newton",
    "Hlavní město Polska?|Varšava",
    "Starověká říše s Caesarem?|Řím|Římská říše",
    "Plyn, který rostliny přijímají při fotosyntéze?|Oxid uhličitý|CO2",
    "Nejbližší hvězda Zemi?|Slunce",
    "Hlavní město Velké Británie?|Londýn",
    "Hrad, sídlo českých prezidentů?|Pražský hrad|Hradčany",
    "Kontinent s Mount Everestem?|Asie",
    "Nejvyšší vodopád světa?|Salto Ángel|Angel Falls",
    "Tvůrce periodické tabulky prvků?|Mendělejev",
    "Benátský kupec a cestovatel do Číny?|Marco Polo|Polo",
    "Nejlidnatější město Česka?|Praha",
    "Věda o zemětřeseních?|Seismologie",
  ],
  sport: [
    "Český hokejista s číslem 68, legenda NHL?|Jágr|Jaromír Jágr",
    "Tenistka z Řevnic, devítinásobná vítězka Wimbledonu?|Navrátilová|Martina Navrátilová",
    "Český oštěpař a držitel světového rekordu?|Železný|Jan Železný",
    "Česká Lokomotiva, vytrvalec se čtyřmi zlatými z OH?|Zátopek|Emil Zátopek",
    "Brankář přezdívaný Dominátor?|Hašek|Dominik Hašek",
    "Japonské město, kde Češi vyhráli hokejový turnaj století 1998?|Nagano",
    "Argentinský fotbalista s osmi Zlatými míči?|Messi|Lionel Messi",
    "Portugalská fotbalová hvězda CR7?|Ronaldo|Cristiano Ronaldo",
    "Švýcarský tenista s 20 grandslamy, král Wimbledonu?|Federer|Roger Federer",
    "Španělský tenista, král antuky?|Nadal|Rafael Nadal",
    "Srbský tenista s rekordním počtem grandslamů?|Djoković|Novak Djoković",
    "Jamajský sprinter, rekordman na 100 m?|Bolt|Usain Bolt",
    "Kolik hráčů jednoho týmu je na fotbalovém hřišti?|Jedenáct|11",
    "Pražský klub z Letné?|Sparta|Sparta Praha",
    "Pražský klub z Edenu?|Slavia|Slavia Praha",
    "Nejstarší tenisový turnaj, hraje se na trávě v Londýně?|Wimbledon",
    "Grandslam na antuce v Paříži?|Roland Garros|French Open",
    "Zámořská profesionální hokejová liga?|NHL",
    "Americká profesionální basketbalová liga?|NBA",
    "Legenda Chicago Bulls s číslem 23?|Jordan|Michael Jordan",
    "Pravidlo postavení mimo hru se odborně nazývá?|Ofsajd|Offside",
    "Kolik minut trvá jedna hokejová třetina?|Dvacet|20",
    "Sport s míčem ve tvaru vejce?|Ragby|Rugby",
    "Česká sportovkyně se zlatem v lyžování i snowboardu na OH 2018?|Ledecká|Ester Ledecká",
    "Česká tenistka, vítězka Wimbledonu 2011 a 2014?|Kvitová|Petra Kvitová",
    "Česká tenistka, vítězka Wimbledonu 2023?|Vondroušová|Markéta Vondroušová",
    "Pořadatel fotbalového MS 2022?|Katar",
    "Ukončení boxerského zápasu, když soupeř nevstane?|Knockout|KO|Knokaut",
    "Cyklistický závod Tour de…?|France",
    "Německý jezdec F1 se sedmi tituly z éry Ferrari?|Schumacher|Michael Schumacher",
    "Britský jezdec F1 se sedmi tituly?|Hamilton|Lewis Hamilton",
    "Sport, ve kterém se hraje s pukem?|Hokej|Lední hokej",
    "Kolik vteřin má v NBA tým na útok?|Dvacet čtyři|24",
    "Kolik kruhů je na olympijské vlajce?|Pět|5",
    "Kde se konaly starověké olympijské hry?|Olympie|Olympia",
    "Golfista s přezdívkou Tiger?|Woods|Tiger Woods",
    "Brazilský fotbalový král, trojnásobný mistr světa?|Pelé|Pele",
    "Ve kterém sportu se hraje tie-break a eso?|Tenis",
    "Hra s raketou a košíčkem?|Badminton",
    "Kolik bodů je za touchdown?|Šest|6",
    "Anglický klub Rudí ďáblové?|Manchester United|United",
    "Katalánský fotbalový velkoklub?|Barcelona|FC Barcelona|Barca",
    "Z jakého města je hokejová Kometa?|Brno",
    "Kdo vyhrál MS v hokeji 2024 v Praze?|Česko|Česká republika",
    "Americký plavec s 23 olympijskými zlaty?|Phelps|Michael Phelps",
    "Česká biatlonistka, olympijská medailistka a vítězka Světového poháru 2016?|Koukalová|Gabriela Koukalová|Soukalová",
    "Hokejový útočník, olympijský vítěz z Nagana, autor rozhodujícího nájezdu?|Reichel|Robert Reichel",
    "Basketbalová legenda Lakers, zemřela při nehodě vrtulníku 2020?|Bryant|Kobe Bryant",
    "Ruská hokejová liga?|KHL",
    "Jezdecká disciplína se skoky přes překážky?|Parkur|Jezdectví",
    "Síťový míčový sport se smečí, blokem a šesti hráči?|Volejbal",
    "Česká fotbalová legenda, Zlatý míč 2003?|Nedvěd|Pavel Nedvěd",
    "Fotbalový trenér přezdívaný Special One?|Mourinho|José Mourinho",
    "Šachový mistr světa z Norska?|Carlsen|Magnus Carlsen",
    "Disciplína spojující plavání, kolo a běh?|Triatlon",
    "Česká vodní slalomářka, olympijská vítězka z let 1996 a 2000?|Hilgertová|Štěpánka Hilgertová",
    "Turnaj v Melbourne zahajující tenisovou sezónu?|Australian Open",
    "Kolik jamek má standardní golfové hřiště?|Osmnáct|18",
    "Klub Bayern je z města?|Mnichov",
    "Italský klub Stará dáma?|Juventus",
  ],
  serialy: [
    "Sitkom o šesti kamarádech z New Yorku?|Přátelé|Friends",
    "Kavárna, kde se scházejí Přátelé?|Central Perk",
    "Seriál o učiteli chemie, který začne vařit pervitin?|Perníkový táta|Breaking Bad",
    "Přezdívka Waltera Whitea?|Heisenberg",
    "Seriál HBO o boji o Železný trůn?|Hra o trůny|Game of Thrones",
    "Rod Daenerys, Matky draků?|Targaryen",
    "Sitkom se Sheldonem Cooperem?|Teorie velkého třesku|Big Bang Theory",
    "Žlutá rodina ze Springfieldu?|Simpsonovi|Simpsons",
    "Oblíbená sladkost Homera Simpsona?|Donut|Kobliha",
    "Seriál o papírenské firmě Dunder Mifflin?|Kancl|The Office|Office",
    "Československý seriál o pražské nemocnici s primářem Sovou?|Nemocnice na kraji města",
    "Socialistický kriminální seriál o majoru Zemanovi?|Třicet případů majora Zemana|30 případů majora Zemana",
    "Seriál o chalupě, Evženovi a Bohoušovi?|Chalupáři",
    "Pohádková princezna, která se zamiluje do Petra Majera?|Arabela",
    "Pán s buřinkou, který kouzlí?|Pan Tau",
    "Seriál o severočeském městě s Luďkem Sobotou z roku 2019?|Most|Most!",
    "Seriál o vesnickém fotbale s trenérem Pepíkem Hnátkem?|Okresní přebor",
    "Seriál o návštěvě z budoucnosti s Adamem Bernauem?|Návštěvníci",
    "Seriál z městečka Hawkins s dívkou Eleven?|Stranger Things",
    "Korejský seriál o smrtících dětských hrách?|Hra na oliheň|Squid Game",
    "Seriál o mafiánovi Tonym?|Sopránovi|Sopranos",
    "Příjmení doktora s holí z Princetonu?|House|Gregory House",
    "Detektiv s obsedantně kompulzivní poruchou?|Monk",
    "Sitkom, kde Ted vypráví dětem, jak poznal jejich matku?|Jak jsem poznal vaši matku|How I Met Your Mother",
    "Herec, který hrál Barneyho Stinsona?|Neil Patrick Harris|Harris",
    "Forenzní technik z Miami a sériový vrah?|Dexter",
    "Seriál o útěku Michaela Scofielda?|Útěk z vězení|Prison Break",
    "Seriál o trosečnících z letu Oceanic 815?|Ztraceni|Lost",
    "Seriál ze světa Star Wars s malým Grogu?|Mandalorian|The Mandalorian",
    "Jak se jmenuje Baby Yoda?|Grogu",
    "Gang Shelbyů z Birminghamu?|Peaky Blinders",
    "Příjmení herce Benedicta, představitele Sherlocka?|Cumberbatch",
    "Cestovatel časem v policejní budce TARDIS?|Doktor|Doctor Who|Doktor Who",
    "Dcera Addamsových se seriálem od Netflixu?|Wednesday|Středa",
    "Příjmení herce Henryho, Geralta v seriálu Zaklínač?|Cavill|Henry Cavill",
    "Nejdéle vysílaný český seriál na Nově?|Ulice",
    "Novácký nemocniční seriál s růžovou zahradou v názvu?|Ordinace v růžové zahradě|Ordinace",
    "Animovaný seriál o šíleném vědci a jeho vnukovi?|Rick a Morty|Rick and Morty",
    "Robot ze seriálu Futurama?|Bender",
    "Animovaný seriál, ve kterém neustále umírá Kenny?|Městečko South Park|South Park",
    "Sitkom o ničem s Jerrym?|Seinfeld",
    "Sitkom s Charliem Sheenem a jeho bratrem Alanem?|Dva a půl chlapa|Two and a Half Men",
    "Antologie o temné straně technologií?|Černé zrcadlo|Black Mirror",
    "Britský sci-fi sitkom o posledním člověku Listerovi?|Červený trpaslík|Red Dwarf",
    "Netflixový seriál o královně Alžbětě II.?|Koruna|The Crown",
    "Seriál o Ragnaru Lothbrokovi?|Vikingové|Vikings",
    "Spin-off Perníkového táty o právníkovi?|Better Call Saul|Saul",
    "Minisérie HBO o jaderné havárii z roku 1986?|Černobyl|Chernobyl",
    "Seriál o loupeži v mincovně s Profesorem?|Papírový dům|La Casa de Papel|Money Heist",
    "Sestra Rosse z Přátel?|Monica|Monika",
    "Seriál o čarodějnicích sestrách Halliwellových?|Čarodějky|Charmed",
    "Seriál o mladých lékařích v Seattlu, Grey?|Chirurgové|Grey's Anatomy",
    "Animovaný seriál o rodině z doby kamenné?|Flintstoneovi|Flintstonovi|Flintstones",
    "Ve kterém městě se odehrává seriál Případy 1. oddělení?|Praha",
    "Poručík v baloňáku z detektivního seriálu?|Columbo",
    "Animovaný seriál o rodině Griffinových?|Family Guy|Griffinovi",
    "Seriál o upírech, Eleně a bratrech Salvatoreových?|Upíří deníky|Vampire Diaries",
    "Seriál o prodavačce Anně Holubové?|Žena za pultem",
    "Seriál The Last of Us vznikl podle…?|Videohry|Hry|Hra",
    "Kdo je Joel v The Last of Us (herec)?|Pascal|Pedro Pascal",
  ],
  filmy: [
    "Režisér Titanicu a Avatara?|Cameron|James Cameron",
    "Kdo hrál Jacka v Titanicu?|DiCaprio|Leonardo DiCaprio",
    "Sága s hláškou Ať tě provází Síla?|Hvězdné války|Star Wars",
    "Temný lord, otec Luka Skywalkera?|Darth Vader|Vader|Anakin",
    "Čarodějnický učeň s jizvou ve tvaru blesku?|Harry Potter|Harry|Potter",
    "Hobit, který nese Jeden prsten do Mordoru?|Frodo",
    "Režisér Pelíšků?|Hřebejk|Jan Hřebejk",
    "Režisér oscarového filmu Kolja?|Svěrák|Jan Svěrák",
    "Režisér Vesničko má středisková?|Menzel|Jiří Menzel",
    "Český režisér Amadea a Přeletu nad kukaččím hnízdem?|Forman|Miloš Forman",
    "Vesnice z filmů Slunce, seno…?|Hoštice",
    "Zelený obr od Marvelu?|Hulk",
    "Miliardář v železném obleku od Marvelu?|Iron Man|Tony Stark",
    "Bůh hromu od Marvelu?|Thor",
    "Režisér Pulp Fiction?|Tarantino|Quentin Tarantino",
    "Režisér Počátku a Oppenheimera?|Nolan|Christopher Nolan",
    "Režisér Čelistí a E.T.?|Spielberg|Steven Spielberg",
    "Film o dinosaurech v zábavním parku?|Jurský park|Jurassic Park",
    "Disney film o lvíčeti Simbovi?|Lví král|Lion King",
    "Zelený zlobr z bažiny?|Shrek",
    "Film o kovbojovi Woodym a Buzzovi?|Toy Story|Příběh hraček",
    "Film s modrou a červenou pilulkou?|Matrix",
    "Jak se jmenuje hlavní hrdina Matrixu?|Neo",
    "Agent 007?|James Bond|Bond",
    "Příjmení mafiánské rodiny z Kmotra?|Corleone",
    "Archeolog s bičem a kloboukem?|Indiana Jones|Indy",
    "Příjmení herce, který hrál Terminátora?|Schwarzenegger|Arnold",
    "Film s hláškou Houstone, máme problém?|Apollo 13",
    "Herec Forresta Gumpa?|Hanks|Tom Hanks",
    "Film s hláškou Život je jako bonboniéra?|Forrest Gump",
    "Sněhulák z Ledového království?|Olaf",
    "Disney film s Elsou a Annou?|Ledové království|Frozen",
    "Film s hláškou Hasta la vista, baby?|Terminátor|Terminator",
    "Příjmení Jokera z roku 2019 — herec Joaquin?|Phoenix|Joaquin Phoenix",
    "Město, které chrání Batman?|Gotham",
    "Vánoční pohádka Tři oříšky pro…?|Popelku|Popelka",
    "Cenu jaké akademie získal film Kolja?|Oscar|Oscara",
    "Herec Pelíšků a scenárista Kolji, otec Jana?|Svěrák|Zdeněk Svěrák",
    "Pixar film o hledání malé rybky?|Hledá se Nemo|Nemo",
    "Příjmení herce Gandalfa?|McKellen|Ian McKellen",
    "Příjmení kapitána Jacka z Pirátů z Karibiku?|Sparrow|Jack Sparrow",
    "Modrá rasa z Avatara?|Navi|Na'vi",
    "Film o zaoceánské lodi, která narazila na ledovec?|Titanic",
    "Příjmení herce Gladiátora Russella?|Crowe|Russell Crowe",
    "Herec Rockyho a Ramba?|Stallone|Sylvester Stallone",
    "Příjmení režisérky filmu Barbie?|Gerwig|Greta Gerwig",
    "Režisér filmu Psycho?|Hitchcock|Alfred Hitchcock",
    "Pouštní planeta z Duny?|Arrakis",
    "Česká pohádka o princezně, která chce zpívat? Pyšná…?|Princezna|Pyšná princezna",
    "Film Ocean's Eleven má český název Dannyho…?|Parťáci",
    "Česká komedie Jáchyme, hoď ho do…?|Stroje",
    "Česká pohádka S čerty nejsou…?|Žerty",
    "Spielbergův film o záchraně vojína…?|Ryana",
    "Kultovní komedie o večerní škole: Marečku, podejte mi…?|Pero",
    "Pixar film o krysě, která vaří?|Ratatouille|Ratatouille",
    "Režisér Pána prstenů?|Jackson|Peter Jackson",
    "Animovaný film o mamutovi Mannym?|Doba ledová|Ice Age",
    "Film o boxerovi s hláškou Adrian!?|Rocky",
    "Upír z Transylvánie?|Drákula|Dracula",
    "Kultovní česká komedie Vrchní, prchni! — herec Josef?|Abrhám|Josef Abrhám",
    "Film Ostře sledované vlaky — kdo získal Oscara za režii?|Menzel|Jiří Menzel",
    "Hlavní hrdina Gladiátora — Maximus Decimus…?|Meridius",
  ],
};

function letterOf(a: string): string {
  const ch = a.trim().charAt(0).toUpperCase();
  return /[0-9]/.test(ch) ? "#" : ch;
}

type BankItem = { c: BaseCategory; d: QDiff; q: string; a: string[] };

const LEGACY: Question[] = (Object.keys(RAW) as BaseCategory[]).flatMap((cat) =>
  (RAW[cat] ?? []).map((line, i) => {
    const [q, ...answers] = line.split("|");
    return { id: `${cat}-${i}`, cat, q: q!, answers, letter: letterOf(answers[0]!), diff: "easy" as const };
  }),
);

const GENERATED: Question[] = BANK.map((b, i) => ({
  id: `b${i}`, cat: b.c, q: b.q, answers: b.a, letter: letterOf(b.a[0]!), diff: b.d,
}));

type ExtraQuestion = { cat: BaseCategory; diff: QDiff; q: string; a: string[] };

const EXTRA: ExtraQuestion[] = [
  // HUDBA — lehká
  { cat: "hudba", diff: "easy", q: "Kdo složil symfonickou báseň Vltava?", a: ["Bedřich Smetana"] },
  { cat: "hudba", diff: "easy", q: "Která britská skupina nazpívala píseň Bohemian Rhapsody?", a: ["Queen"] },
  { cat: "hudba", diff: "easy", q: "Kdo je známý jako král popu?", a: ["Michael Jackson"] },
  { cat: "hudba", diff: "easy", q: "Který italský skladatel napsal cyklus Čtvero ročních dob?", a: ["Antonio Vivaldi", "Vivaldi"] },
  { cat: "hudba", diff: "easy", q: "Kdo složil operu Carmen?", a: ["Georges Bizet", "Bizet"] },
  { cat: "hudba", diff: "easy", q: "Na jaký klávesový nástroj se hraje oběma rukama na černé a bílé klávesy?", a: ["Klavír", "Piano"] },
  { cat: "hudba", diff: "easy", q: "Která skupina proslavila písně Yellow Submarine a Hey Jude?", a: ["The Beatles", "Beatles"] },
  { cat: "hudba", diff: "easy", q: "Která zpěvačka nazpívala hit Rolling in the Deep?", a: ["Adele"] },
  { cat: "hudba", diff: "easy", q: "Na jaký smyčcový nástroj se běžně hraje se čtyřmi strunami a smyčcem?", a: ["Housle"] },
  { cat: "hudba", diff: "easy", q: "Kdo nazpíval píseň Imagine jako sólový umělec?", a: ["John Lennon"] },
  { cat: "hudba", diff: "easy", q: "Jak se jmenuje americký rapper, který nazpíval Lose Yourself?", a: ["Eminem"] },
  { cat: "hudba", diff: "easy", q: "Který hudebník proslul hrou na elektrickou kytaru a písní Purple Haze?", a: ["Jimi Hendrix"] },
  { cat: "hudba", diff: "easy", q: "Kdo nazpíval původní country píseň I Will Always Love You?", a: ["Dolly Parton"] },
  { cat: "hudba", diff: "easy", q: "Který český skladatel složil operu Prodaná nevěsta?", a: ["Bedřich Smetana", "Smetana"] },
  { cat: "hudba", diff: "easy", q: "Jak se nazývá nejvyšší běžný mužský pěvecký hlas?", a: ["Tenor"] },

  // HUDBA — těžká
  { cat: "hudba", diff: "hard", q: "Kdo složil orchestrální skladbu Boléro?", a: ["Maurice Ravel", "Ravel"] },
  { cat: "hudba", diff: "hard", q: "Který skladatel vytvořil balet Svěcení jara?", a: ["Igor Stravinskij", "Stravinskij"] },
  { cat: "hudba", diff: "hard", q: "Kdo je autorem opery Její pastorkyňa?", a: ["Leoš Janáček", "Janáček"] },
  { cat: "hudba", diff: "hard", q: "Který barokní skladatel napsal oratorium Mesiáš?", a: ["Georg Friedrich Händel", "Händel", "Handel"] },
  { cat: "hudba", diff: "hard", q: "Kdo složil orchestrální suitu Planety?", a: ["Gustav Holst", "Holst"] },
  { cat: "hudba", diff: "hard", q: "Který jazzový trumpetista vydal album Kind of Blue?", a: ["Miles Davis"] },
  { cat: "hudba", diff: "hard", q: "Který pianista a kapelník je spojen s jazzovou skladbou Take Five?", a: ["Dave Brubeck"] },
  { cat: "hudba", diff: "hard", q: "Kdo složil hudební drama Tristan a Isolda?", a: ["Richard Wagner", "Wagner"] },
  { cat: "hudba", diff: "hard", q: "Do kterého cyklu symfonických básní patří Smetanova Vltava?", a: ["Má vlast"] },
  { cat: "hudba", diff: "hard", q: "Kdo je autorem cyklu preludií a fug Dobře temperovaný klavír?", a: ["Johann Sebastian Bach", "Bach", "J. S. Bach"] },
  { cat: "hudba", diff: "hard", q: "Který italský skladatel napsal operu Rigoletto?", a: ["Giuseppe Verdi", "Verdi"] },
  { cat: "hudba", diff: "hard", q: "V jakém taktu je napsána jazzová skladba Take Five?", a: ["Pět čtvrtin", "5/4", "Pětičtvrťový takt"] },
  { cat: "hudba", diff: "hard", q: "Ve kterém italském městě působil houslař Antonio Stradivari?", a: ["Cremona"] },
  { cat: "hudba", diff: "hard", q: "Který skladatel napsal Toccatu a fugu d moll?", a: ["Johann Sebastian Bach", "Bach"] },
  { cat: "hudba", diff: "hard", q: "Který český skladatel složil operu Káťa Kabanová?", a: ["Leoš Janáček", "Janáček"] },

  // HISTORIE — lehká
  { cat: "historie", diff: "easy", q: "Kdo byl prvním prezidentem Československa?", a: ["Tomáš Garrigue Masaryk", "T. G. Masaryk", "Masaryk"] },
  { cat: "historie", diff: "easy", q: "Ve kterém roce skončila druhá světová válka v Evropě?", a: ["1945"] },
  { cat: "historie", diff: "easy", q: "Ve kterém roce padla Berlínská zeď?", a: ["1989"] },
  { cat: "historie", diff: "easy", q: "V kterém roce se potopil Titanic?", a: ["1912"] },
  { cat: "historie", diff: "easy", q: "Ve které starověké civilizaci vznikly pyramidy v Gíze?", a: ["Egypt", "Starověký Egypt"] },
  { cat: "historie", diff: "easy", q: "Kdo vedl Francii jako císař během napoleonských válek?", a: ["Napoleon Bonaparte", "Napoleon"] },
  { cat: "historie", diff: "easy", q: "Ve kterém roce začala Velká francouzská revoluce?", a: ["1789"] },
  { cat: "historie", diff: "easy", q: "Které město bylo hlavním centrem antické demokracie?", a: ["Athény"] },
  { cat: "historie", diff: "easy", q: "Který český panovník je známý jako Otec vlasti?", a: ["Karel IV.", "Karel Čtvrtý"] },
  { cat: "historie", diff: "easy", q: "Kdo byl upálen v Kostnici roku 1415?", a: ["Jan Hus"] },
  { cat: "historie", diff: "easy", q: "Který český světec je známý jako patron české země a kníže z 10. století?", a: ["Svatý Václav", "Václav"] },
  { cat: "historie", diff: "easy", q: "Jak se nazývá nenásilná změna režimu v Československu v listopadu 1989?", a: ["Sametová revoluce"] },
  { cat: "historie", diff: "easy", q: "Které město bylo centrem Římské říše?", a: ["Řím"] },
  { cat: "historie", diff: "easy", q: "Ve kterém roce byla založena Univerzita Karlova?", a: ["1348"] },
  { cat: "historie", diff: "easy", q: "Který mořeplavec doplul roku 1492 do Karibiku při výpravě pro španělskou korunu?", a: ["Kryštof Kolumbus", "Kolumbus"] },

  // HISTORIE — těžká
  { cat: "historie", diff: "hard", q: "Ve kterém roce se odehrála bitva u Hastingsu?", a: ["1066"] },
  { cat: "historie", diff: "hard", q: "Ve kterém roce byla vydána Magna charta libertatum?", a: ["1215"] },
  { cat: "historie", diff: "hard", q: "Které mírové smlouvy ukončily třicetiletou válku?", a: ["Vestfálský mír", "Vestfálské mírové smlouvy"] },
  { cat: "historie", diff: "hard", q: "Ve kterém roce se odehrála bitva u Slavkova?", a: ["1805"] },
  { cat: "historie", diff: "hard", q: "Jak se nazývá kongres, který po Napoleonově porážce přetvořil Evropu v letech 1814 až 1815?", a: ["Vídeňský kongres"] },
  { cat: "historie", diff: "hard", q: "Ve kterém roce proběhla bitva u Marathonu mezi Řeky a Peršany?", a: ["490 př. n. l.", "490 před naším letopočtem"] },
  { cat: "historie", diff: "hard", q: "Která smlouva z roku 1920 stanovila podmínky míru s Maďarskem po první světové válce?", a: ["Trianonská smlouva", "Trianon"] },
  { cat: "historie", diff: "hard", q: "Ve kterém roce proběhla bitva u Kurska?", a: ["1943"] },
  { cat: "historie", diff: "hard", q: "Který římský císař vydal roku 313 toleranční edikt známý jako Milánský?", a: ["Konstantin Veliký", "Konstantin"] },
  { cat: "historie", diff: "hard", q: "Ve kterém roce začala v Japonsku reformní éra Meidži?", a: ["1868"] },
  { cat: "historie", diff: "hard", q: "Která starověká civilizace používala klínové písmo v Mezopotámii?", a: ["Sumerové", "Sumer"] },
  { cat: "historie", diff: "hard", q: "Který babylonský panovník je spojen se známým zákoníkem vytesaným do kamenné stély?", a: ["Chammurapi", "Hammurabi"] },
  { cat: "historie", diff: "hard", q: "Která říše měla ve 14. století panovníka Mansa Musu a centrum v západní Africe?", a: ["Mali", "Manská říše", "Mali Empire"] },
  { cat: "historie", diff: "hard", q: "Ve kterém roce došlo k bitvě na Bílé hoře?", a: ["1620"] },
  { cat: "historie", diff: "hard", q: "Která smlouva z roku 1555 uznala v části Svaté říše římské zásadu cuius regio, eius religio?", a: ["Augsburský mír"] },

  // VĚDA A TECHNIKA — lehká
  { cat: "veda", diff: "easy", q: "Jaká je chemická značka kyslíku?", a: ["O"] },
  { cat: "veda", diff: "easy", q: "Jaký je chemický vzorec vody?", a: ["H2O", "H₂O"] },
  { cat: "veda", diff: "easy", q: "Která planeta je známá jako rudá planeta?", a: ["Mars"] },
  { cat: "veda", diff: "easy", q: "Jak se nazývá hvězda, kolem které obíhá Země?", a: ["Slunce"] },
  { cat: "veda", diff: "easy", q: "Jak se nazývá proces, kterým rostliny za pomoci světla vytvářejí cukry?", a: ["Fotosyntéza"] },
  { cat: "veda", diff: "easy", q: "Kolik stupňů Celsia má bod varu vody při normálním atmosférickém tlaku?", a: ["100", "100 °C"] },
  { cat: "veda", diff: "easy", q: "Který orgán v lidském těle pumpuje krev?", a: ["Srdce"] },
  { cat: "veda", diff: "easy", q: "Který fyzik formuloval zákon všeobecné gravitace?", a: ["Isaac Newton", "Newton"] },
  { cat: "veda", diff: "easy", q: "Jak se nazývá molekula nesoucí dědičnou informaci?", a: ["DNA"] },
  { cat: "veda", diff: "easy", q: "Kolik chromozomů má běžná lidská tělesná buňka?", a: ["46"] },
  { cat: "veda", diff: "easy", q: "Která planeta Sluneční soustavy je proslulá výraznými prstenci?", a: ["Saturn"] },
  { cat: "veda", diff: "easy", q: "Jaká je základní jednotka elektrického proudu v soustavě SI?", a: ["Ampér", "A"] },
  { cat: "veda", diff: "easy", q: "Jaká jednotka se používá pro měření síly?", a: ["Newton", "N"] },
  { cat: "veda", diff: "easy", q: "Jak se nazývá největší orgán lidského těla?", a: ["Kůže"] },
  { cat: "veda", diff: "easy", q: "Jakou barvu má chlorofyl, který zachycuje světlo v rostlinách?", a: ["Zelenou", "Zelená"] },

  // VĚDA A TECHNIKA — těžká
  { cat: "veda", diff: "hard", q: "Jaká je přibližná hodnota Avogadrovy konstanty?", a: ["6,022 × 10 na 23", "6,022e23", "6.022 × 10^23"] },
  { cat: "veda", diff: "hard", q: "Jaké číslo má pH neutrálního vodného roztoku při 25 °C?", a: ["7"] },
  { cat: "veda", diff: "hard", q: "Jak se nazývá konstanta vystupující v Planckově vztahu pro energii kvanta?", a: ["Planckova konstanta"] },
  { cat: "veda", diff: "hard", q: "Jak se nazývá metoda cílených úprav DNA, často využívající protein Cas9?", a: ["CRISPR", "CRISPR-Cas9"] },
  { cat: "veda", diff: "hard", q: "Jak se nazývá hypotetické tepelné záření černých děr předpovězené Stephenem Hawkingem?", a: ["Hawkingovo záření"] },
  { cat: "veda", diff: "hard", q: "Která rovnice popisuje časový vývoj kvantového stavu v nerelativistické kvantové mechanice?", a: ["Schrödingerova rovnice", "Schrodingerova rovnice"] },
  { cat: "veda", diff: "hard", q: "Jak se nazývají organely, které v buňce vytvářejí většinu využitelné energie ve formě ATP?", a: ["Mitochondrie"] },
  { cat: "veda", diff: "hard", q: "Který fyzikální zákon vyjadřuje vztah napětí, proudu a odporu?", a: ["Ohmův zákon"] },
  { cat: "veda", diff: "hard", q: "Který zákon popisuje nepřímou úměrnost tlaku a objemu ideálního plynu při stálé teplotě?", a: ["Boyleův zákon", "Boyle-Mariottův zákon"] },
  { cat: "veda", diff: "hard", q: "Jaké protonové číslo má zlato?", a: ["79"] },
  { cat: "veda", diff: "hard", q: "Jak se nazývají atomy téhož prvku s různým počtem neutronů?", a: ["Izotopy"] },
  { cat: "veda", diff: "hard", q: "Jak se označuje matematická konstanta přibližně rovná 2,71828?", a: ["Eulerovo číslo", "E"] },
  { cat: "veda", diff: "hard", q: "Který princip zakazuje dvěma identickým fermionům obsadit tentýž kvantový stav?", a: ["Pauliho vylučovací princip", "Pauliho princip"] },
  { cat: "veda", diff: "hard", q: "Jaká je jednotka svítivosti v soustavě SI?", a: ["Kandela", "cd"] },
  { cat: "veda", diff: "hard", q: "Jaký model popisuje rozpínání vesmíru pozorované jako vztah mezi vzdáleností galaxií a jejich rudým posuvem?", a: ["Hubbleův zákon"] },

  // LITERATURA A UMĚNÍ — lehká
  { cat: "literatura", diff: "easy", q: "Kdo napsal román Don Quijote?", a: ["Miguel de Cervantes", "Cervantes"] },
  { cat: "literatura", diff: "easy", q: "Kdo je autorem Malého prince?", a: ["Antoine de Saint-Exupéry", "Saint-Exupéry"] },
  { cat: "literatura", diff: "easy", q: "Která spisovatelka napsala sérii knih o Harrym Potterovi?", a: ["J. K. Rowlingová", "J. K. Rowling", "Rowlingová"] },
  { cat: "literatura", diff: "easy", q: "Kdo napsal román Moby Dick?", a: ["Herman Melville", "Melville"] },
  { cat: "literatura", diff: "easy", q: "Který český spisovatel napsal drama R.U.R.?", a: ["Karel Čapek", "Čapek"] },
  { cat: "literatura", diff: "easy", q: "Kdo je autorem tragédie Romeo a Julie?", a: ["William Shakespeare", "Shakespeare"] },
  { cat: "literatura", diff: "easy", q: "Kdo napsal Hobita a Pána prstenů?", a: ["J. R. R. Tolkien", "Tolkien"] },
  { cat: "literatura", diff: "easy", q: "Který spisovatel vytvořil detektiva Sherlocka Holmese?", a: ["Arthur Conan Doyle", "Conan Doyle"] },
  { cat: "literatura", diff: "easy", q: "Kdo napsal román 1984?", a: ["George Orwell", "Orwell"] },
  { cat: "literatura", diff: "easy", q: "Která česká spisovatelka napsala Babičku?", a: ["Božena Němcová", "Němcová"] },
  { cat: "literatura", diff: "easy", q: "Kdo je autorem básnické skladby Máj?", a: ["Karel Hynek Mácha", "Mácha"] },
  { cat: "literatura", diff: "easy", q: "Kdo napsal sbírku balad Kytice?", a: ["Karel Jaromír Erben", "Erben"] },
  { cat: "literatura", diff: "easy", q: "Který český autor stvořil postavu dobrého vojáka Švejka?", a: ["Jaroslav Hašek", "Hašek"] },
  { cat: "literatura", diff: "easy", q: "Kdo napsal Povídky malostranské?", a: ["Jan Neruda", "Neruda"] },
  { cat: "literatura", diff: "easy", q: "Který český spisovatel napsal román Válka s mloky?", a: ["Karel Čapek", "Čapek"] },

  // LITERATURA A UMĚNÍ — těžká
  { cat: "literatura", diff: "hard", q: "Kdo je autorem románu Odysseus, odehrávajícího se během jediného dne v Dublinu?", a: ["James Joyce", "Joyce"] },
  { cat: "literatura", diff: "hard", q: "Který francouzský spisovatel napsal Hledání ztraceného času?", a: ["Marcel Proust", "Proust"] },
  { cat: "literatura", diff: "hard", q: "Kdo napsal román Bratři Karamazovi?", a: ["Fjodor Michajlovič Dostojevskij", "Dostojevskij"] },
  { cat: "literatura", diff: "hard", q: "Který německý autor napsal dramatickou báseň Faust?", a: ["Johann Wolfgang Goethe", "Goethe"] },
  { cat: "literatura", diff: "hard", q: "Kdo je autorem Sto roků samoty?", a: ["Gabriel García Márquez", "García Márquez", "Marquez"] },
  { cat: "literatura", diff: "hard", q: "Který italský spisovatel napsal Jméno růže?", a: ["Umberto Eco", "Eco"] },
  { cat: "literatura", diff: "hard", q: "Kdo napsal román Kouzelný vrch?", a: ["Thomas Mann", "Mann"] },
  { cat: "literatura", diff: "hard", q: "Který francouzský spisovatel je autorem románu Cizinec?", a: ["Albert Camus", "Camus"] },
  { cat: "literatura", diff: "hard", q: "Kdo napsal Božskou komedii?", a: ["Dante Alighieri", "Dante"] },
  { cat: "literatura", diff: "hard", q: "Který ruský spisovatel napsal Mistra a Markétku?", a: ["Michail Bulgakov", "Bulgakov"] },
  { cat: "literatura", diff: "hard", q: "Kdo je autorem básnické skladby Pustá země?", a: ["T. S. Eliot", "Thomas Stearns Eliot", "Eliot"] },
  { cat: "literatura", diff: "hard", q: "Který argentinský spisovatel napsal povídkovou sbírku Fikce?", a: ["Jorge Luis Borges", "Borges"] },
  { cat: "literatura", diff: "hard", q: "Kdo napsal novelu Příliš hlučná samota?", a: ["Bohumil Hrabal", "Hrabal"] },
  { cat: "literatura", diff: "hard", q: "Který český spisovatel napsal román Spalovač mrtvol?", a: ["Ladislav Fuks", "Fuks"] },
  { cat: "literatura", diff: "hard", q: "Kdo napsal román Žert?", a: ["Milan Kundera", "Kundera"] },

  // JÍDLO A ŽIVOTNÍ STYL — lehká
  { cat: "jidlo", diff: "easy", q: "Z jaké luštěniny se připravuje tradiční hummus?", a: ["Cizrna"] },
  { cat: "jidlo", diff: "easy", q: "Které ovoce je hlavní surovinou mexického guacamole?", a: ["Avokádo"] },
  { cat: "jidlo", diff: "easy", q: "Která japonská specialita se často připravuje z rýže a syrové ryby?", a: ["Sushi"] },
  { cat: "jidlo", diff: "easy", q: "Jak se nazývá italský pokrm z plochého kynutého těsta s oblohou?", a: ["Pizza"] },
  { cat: "jidlo", diff: "easy", q: "Který italský pokrm se připravuje z rýže vařené postupným přidáváním vývaru?", a: ["Risotto", "Rizoto"] },
  { cat: "jidlo", diff: "easy", q: "Jak se jmenuje francouzské pečivo ve tvaru půlměsíce?", a: ["Croissant", "Croisant"] },
  { cat: "jidlo", diff: "easy", q: "Z jaké byliny se tradičně připravuje zelené italské pesto alla genovese?", a: ["Bazalka"] },
  { cat: "jidlo", diff: "easy", q: "Jak se nazývá japonská nudlová polévka, často podávaná s vývarem a masem?", a: ["Ramen"] },
  { cat: "jidlo", diff: "easy", q: "Který řecký sýr se tradičně vyrábí z ovčího a kozího mléka?", a: ["Feta"] },
  { cat: "jidlo", diff: "easy", q: "Jak se nazývá hustá studená omáčka z jogurtu, okurky a česneku?", a: ["Tzatziki", "Tsatsiki"] },
  { cat: "jidlo", diff: "easy", q: "Z čeho se vyrábí čokoláda?", a: ["Kakao", "Kakaové boby"] },
  { cat: "jidlo", diff: "easy", q: "Která česká omáčka se obvykle podává s hovězím masem a houskovým knedlíkem?", a: ["Svíčková", "Svíčková na smetaně"] },
  { cat: "jidlo", diff: "easy", q: "Jak se nazývá silná káva připravená protlačením horké vody pod tlakem?", a: ["Espresso"] },
  { cat: "jidlo", diff: "easy", q: "Která obilovina je základní surovinou tradiční italské polenty?", a: ["Kukuřice", "Kukuřičná mouka"] },
  { cat: "jidlo", diff: "easy", q: "Jak se nazývá japonská pasta z fermentovaných sójových bobů?", a: ["Miso"] },

  // JÍDLO A ŽIVOTNÍ STYL — těžká
  { cat: "jidlo", diff: "hard", q: "Z blizen které rostliny se získává nejdražší běžné koření šafrán?", a: ["Krokus", "Šafrán setý"] },
  { cat: "jidlo", diff: "hard", q: "Jak se nazývá pátá základní chuť spojovaná například s glutamátem?", a: ["Umami"] },
  { cat: "jidlo", diff: "hard", q: "Jak se ve francouzské kuchyni nazývá směs mouky a tuku používaná k zahušťování omáček?", a: ["Jíška", "Roux"] },
  { cat: "jidlo", diff: "hard", q: "Jak se nazývá francouzský základ z cibule, mrkve a řapíkatého celeru?", a: ["Mirepoix"] },
  { cat: "jidlo", diff: "hard", q: "Jaké tři hlavní suroviny tvoří klasickou gremolatu?", a: ["Petržel, česnek a citronová kůra", "Petržel česnek citron"] },
  { cat: "jidlo", diff: "hard", q: "Jak se nazývá francouzská bílá omáčka připravená z mléka a světlé jíšky?", a: ["Bešamel", "Béchamel"] },
  { cat: "jidlo", diff: "hard", q: "Jaký druh plísně se používá při výrobě tradičního japonského koji?", a: ["Aspergillus oryzae", "Kódži plíseň", "Koji"] },
  { cat: "jidlo", diff: "hard", q: "Z jaké suroviny se vyrábí bulgur?", a: ["Pšenice", "Pšeničná zrna"] },
  { cat: "jidlo", diff: "hard", q: "Jak se nazývá severoafrická ostrá pasta z chilli papriček a koření?", a: ["Harissa", "Harísa"] },
  { cat: "jidlo", diff: "hard", q: "Z jaké části rostliny se získává koření sumak?", a: ["Sušené plody škumpy", "Plody škumpy", "Škumpa"] },
  { cat: "jidlo", diff: "hard", q: "Jak se nazývá starověká římská fermentovaná rybí omáčka?", a: ["Garum"] },
  { cat: "jidlo", diff: "hard", q: "Které francouzské přístavní město je proslulé rybí polévkou bouillabaisse?", a: ["Marseille"] },
  { cat: "jidlo", diff: "hard", q: "Jak se nazývá tradiční provensálská omáčka z másla, bílého vína a šalotky?", a: ["Beurre blanc"] },
  { cat: "jidlo", diff: "hard", q: "Které japonské sušené řasy a rybí vločky se používají jako základ vývaru dashi?", a: ["Kombu a katsuobushi", "Kombu a bonito"] },
  { cat: "jidlo", diff: "hard", q: "Jak se nazývá peruánská úprava syrové ryby marinované v citrusové šťávě?", a: ["Ceviche", "Cebiche"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá cenný papír představující podíl ve společnosti?", a: ["Akcie"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá organizované místo, kde se obchoduje s akciemi a dalšími cennými papíry?", a: ["Burza"] },
  { cat: "burza", diff: "easy", q: "Jak se říká člověku, který vlastní akcie společnosti?", a: ["Akcionář"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá část zisku společnosti vyplácená jejím akcionářům?", a: ["Dividenda"] },
  { cat: "burza", diff: "easy", q: "Jakou zkratkou se označuje fond obchodovaný na burze?", a: ["ETF","Exchange traded fund"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá ukazatel sledující vývoj skupiny vybraných akcií?", a: ["Index","Burzovní index","Akciový index"] },
  { cat: "burza", diff: "easy", q: "Jak se jmenuje známý americký akciový index zahrnující přibližně 500 velkých společností?", a: ["S&P 500","SP 500"] },
  { cat: "burza", diff: "easy", q: "Jak se jmenuje americký akciový index složený z 30 významných společností?", a: ["Dow Jones Industrial Average","Dow Jones","DJIA"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá široký americký index zahrnující akcie obchodované na burze Nasdaq?", a: ["Nasdaq Composite"] },
  { cat: "burza", diff: "easy", q: "Jak se jmenuje hlavní německý akciový index velkých společností?", a: ["DAX"] },
  { cat: "burza", diff: "easy", q: "Jaká je zkratka hlavního akciového indexu pražské burzy?", a: ["PX"] },
  { cat: "burza", diff: "easy", q: "Jak se běžně nazývá české organizované tržiště akcií v Praze?", a: ["Pražská burza","Burza cenných papírů Praha"] },
  { cat: "burza", diff: "easy", q: "Jak se zkracuje název New York Stock Exchange?", a: ["NYSE"] },
  { cat: "burza", diff: "easy", q: "Jak se jmenuje americká burza, která je známá obchodováním mnoha technologických společností?", a: ["Nasdaq"] },
  { cat: "burza", diff: "easy", q: "Jak se říká osobě nebo firmě, která zprostředkovává nákup a prodej cenných papírů?", a: ["Broker","Makléř"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá soubor různých investic, které investor vlastní?", a: ["Portfolio"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá rozložení investic mezi více aktiv za účelem omezení rizika?", a: ["Diverzifikace"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá celková tržní hodnota akcií veřejně obchodované společnosti?", a: ["Tržní kapitalizace","Market cap"] },
  { cat: "burza", diff: "easy", q: "Jaký pojem označuje, jak snadno lze aktivum koupit nebo prodat bez výrazného pohybu jeho ceny?", a: ["Likvidita"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá míra kolísání ceny finančního aktiva?", a: ["Volatilita"] },
  { cat: "burza", diff: "easy", q: "Jak se anglicky nazývá rozdíl mezi nejlepší nákupní a prodejní nabídkou?", a: ["Spread"] },
  { cat: "burza", diff: "easy", q: "Jak se na burze označuje cena, kterou je kupující ochoten zaplatit?", a: ["Bid","Bid cena"] },
  { cat: "burza", diff: "easy", q: "Jak se na burze označuje cena, za kterou je prodávající ochoten aktivum prodat?", a: ["Ask","Ask cena"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá pokyn k nákupu nebo prodeji, který se provede za nejlepší dostupnou cenu?", a: ["Tržní příkaz","Market příkaz"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá pokyn, který stanoví maximální nákupní nebo minimální prodejní cenu?", a: ["Limitní příkaz"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá období, kdy ceny na trhu obecně rostou a převládá optimismus?", a: ["Býčí trh"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá období, kdy ceny na trhu obecně klesají a převládá pesimismus?", a: ["Medvědí trh"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá cenný papír, kterým investor půjčuje peníze státu nebo společnosti?", a: ["Dluhopis"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá procentní cena za půjčení peněz?", a: ["Úroková sazba","Úrok"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá dlouhodobý růst všeobecné cenové hladiny v ekonomice?", a: ["Inflace"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá instituce, která řídí měnovou politiku a ovlivňuje úrokové sazby?", a: ["Centrální banka"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá společnost nebo stát, který vydává cenné papíry?", a: ["Emitent"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá rozdělení jedné akcie na více kusů při odpovídající úpravě ceny za kus?", a: ["Split akcií","Štěpení akcií"] },
  { cat: "burza", diff: "easy", q: "Jak se anglicky označuje prodej vypůjčené akcie s cílem později ji koupit levněji?", a: ["Short selling","Shortování"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá burzovní symbol společnosti, například AAPL nebo MSFT?", a: ["Ticker"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá zisk vzniklý prodejem aktiva za vyšší cenu, než byla pořizovací?", a: ["Kapitálový zisk"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá trh, na kterém společnost poprvé nabízí nově vydané akcie investorům?", a: ["Primární trh"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá trh, na kterém investoři obchodují s již vydanými cennými papíry?", a: ["Sekundární trh"] },
  { cat: "burza", diff: "easy", q: "Jakou zkratkou se označuje první veřejná nabídka akcií společnosti?", a: ["IPO","Initial public offering"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá fond, který obvykle sleduje vývoj určitého burzovního indexu a obchoduje se na burze?", a: ["ETF","Exchange traded fund"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá formální setkání akcionářů, na kterém hlasují o důležitých otázkách společnosti?", a: ["Valná hromada"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá aktuální cena, za kterou se cenný papír obchoduje?", a: ["Tržní cena","Kurz"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá cena, za kterou investor nakoupil cenný papír?", a: ["Pořizovací cena","Nákupní cena"] },
  { cat: "burza", diff: "easy", q: "Jaká třípísmenná zkratka označuje americký dolar na měnovém trhu?", a: ["USD"] },
  { cat: "burza", diff: "easy", q: "Jaká třípísmenná zkratka označuje společnou evropskou měnu?", a: ["EUR"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá pokyn, který se po dosažení stanovené ceny aktivuje a má omezit ztrátu?", a: ["Stop-loss"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá aplikace nebo služba, přes kterou investor zadává burzovní pokyny?", a: ["Obchodní platforma"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá doba, po kterou chce investor obvykle držet svou investici?", a: ["Investiční horizont"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá konkrétní období, během kterého je burza otevřená pro obchodování?", a: ["Obchodní seance"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá poměr roční dividendy na akcii k její aktuální tržní ceně?", a: ["Dividendový výnos"] },
  { cat: "burza", diff: "easy", q: "Jak se říká investorovi, který plánuje držet investice po mnoho let?", a: ["Dlouhodobý investor"] },
  { cat: "burza", diff: "easy", q: "Jak se běžně nazývá aktuální kurz nebo cena cenného papíru na burze?", a: ["Kurz"] },
  { cat: "burza", diff: "easy", q: "Jak se označuje společnost, jejíž akcie lze veřejně nakupovat a prodávat na burze?", a: ["Veřejně obchodovaná společnost"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá pozice investora, který nakoupil aktivum a vydělává při růstu jeho ceny?", a: ["Long pozice","Dlouhá pozice"] },
  { cat: "burza", diff: "easy", q: "Jak se říká člověku, který se snaží vydělávat na krátkodobých cenových pohybech?", a: ["Spekulant"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá soubor pravidel a dohledu, který má zajišťovat férové fungování finančních trhů?", a: ["Regulace"] },
  { cat: "burza", diff: "easy", q: "Jak se zkracuje česká měna na mezinárodních devizových trzích?", a: ["CZK"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá vizuální znázornění historického vývoje ceny akcie?", a: ["Graf"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá předem stanovený soubor pravidel, podle kterého investor rozhoduje o nákupech a prodejích?", a: ["Investiční plán"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá záporný výsledek investice, když je její prodejní hodnota nižší než pořizovací?", a: ["Ztráta"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá částka peněz, kterou investor vloží do nákupu určitého aktiva?", a: ["Investice"] },
  { cat: "burza", diff: "easy", q: "Jak se nazývá osoba, která nakupuje a prodává finanční aktiva na vlastní účet?", a: ["Investor"] },
  { cat: "burza", diff: "hard", q: "Jak se označuje ukazatel porovnávající cenu akcie se ziskem připadajícím na jednu akcii?", a: ["P/E poměr","Price-to-earnings ratio","P/E"] },
  { cat: "burza", diff: "hard", q: "Jak se zkracuje účetní ukazatel zisku připadajícího na jednu akcii?", a: ["EPS","Earnings per share"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá ukazatel rentability vlastního kapitálu, často zkracovaný ROE?", a: ["ROE","Return on equity"] },
  { cat: "burza", diff: "hard", q: "Jak se zkracuje zisk před úroky, daněmi, odpisy a amortizací?", a: ["EBITDA"] },
  { cat: "burza", diff: "hard", q: "Jak se anglicky nazývá hotovost, která společnosti zůstane po provozních a investičních výdajích?", a: ["Free cash flow","FCF"] },
  { cat: "burza", diff: "hard", q: "Jak se označuje poměr hodnoty podniku k jeho provoznímu zisku před odpisy, často používaný při oceňování?", a: ["EV/EBITDA"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá ukazatel citlivosti výnosu akcie na pohyb celého trhu?", a: ["Beta"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá ukazatel citlivosti ceny dluhopisu na změnu úrokových sazeb?", a: ["Durace","Duration"] },
  { cat: "burza", diff: "hard", q: "Jak se zkracuje výnos dluhopisu do doby jeho splatnosti?", a: ["YTM","Yield to maturity"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá pravidelná úroková platba, kterou vyplácí kupónový dluhopis?", a: ["Kupón","Kupónová platba"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá standardizovaný termínový kontrakt obchodovaný na burze?", a: ["Futures","Futures kontrakt"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá opce, která dává kupujícímu právo koupit podkladové aktivum za sjednanou cenu?", a: ["Call opce","Kupní opce"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá opce, která dává kupujícímu právo prodat podkladové aktivum za sjednanou cenu?", a: ["Put opce","Prodejní opce"] },
  { cat: "burza", diff: "hard", q: "Jak se anglicky nazývá sjednaná cena, za kterou lze u opce koupit nebo prodat podkladové aktivum?", a: ["Strike price","Strike"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá datum, kdy opce přestává platit?", a: ["Expirace","Datum expirace"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá účet, na kterém broker umožňuje obchodovat s vypůjčenými prostředky?", a: ["Maržový účet","Margin account"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá použití vypůjčených peněz ke zvětšení velikosti investiční pozice?", a: ["Páka","Finanční páka"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá výzva brokera k doplnění prostředků, když hodnota zajištění klesne pod požadovanou mez?", a: ["Margin call"] },
  { cat: "burza", diff: "hard", q: "Jak se souhrnně nazývá finanční nástroj, jehož hodnota je odvozena od jiného aktiva?", a: ["Derivát","Derivátový nástroj"] },
  { cat: "burza", diff: "hard", q: "Jak se anglicky nazývá zajištění investice proti nežádoucímu pohybu ceny nebo kurzu?", a: ["Hedging","Zajištění"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá využití cenového rozdílu stejného aktiva na různých trzích k dosažení zisku?", a: ["Arbitráž","Arbitrage"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá účastník trhu, který průběžně nabízí nákupní i prodejní ceny a podporuje likviditu?", a: ["Market maker","Tvůrce trhu"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá elektronický seznam čekajících nákupních a prodejních pokynů?", a: ["Order book","Kniha objednávek"] },
  { cat: "burza", diff: "hard", q: "Jak se anglicky nazývá rozdíl mezi nejlepší nákupní a nejlepší prodejní cenou v knize objednávek?", a: ["Bid-ask spread","Bid ask spread"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá pokyn, který se aktivuje po dosažení spouštěcí ceny, ale následně zadá limitní pokyn?", a: ["Stop-limit příkaz","Stop-limit order"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá skrytý pokyn, který zobrazuje na trhu jen část skutečně velké objednávky?", a: ["Iceberg order","Ledovcový pokyn"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá styl obchodování, při kterém obchodník otevírá a uzavírá pozice během jednoho dne?", a: ["Day trading","Intraday trading"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá prudký růst ceny, který může nastat, když obchodníci sázející na pokles musí hromadně nakupovat?", a: ["Short squeeze"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá automatické dočasné zastavení obchodování při mimořádném pohybu trhu?", a: ["Circuit breaker","Přerušovač obchodování"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá instituce, která zajišťuje clearing a vypořádání obchodů mezi účastníky trhu?", a: ["Clearing house","Zúčtovací centrum"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá proces, při kterém se po uzavření obchodu převedou cenné papíry a peníze mezi stranami?", a: ["Vypořádání","Settlement"] },
  { cat: "burza", diff: "hard", q: "Jak se označuje část akcií společnosti, která je volně dostupná k obchodování na trhu?", a: ["Free float","Volně obchodované akcie"] },
  { cat: "burza", diff: "hard", q: "Jak se anglicky nazývá zpětný odkup vlastních akcií společností?", a: ["Buyback","Share buyback"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá nabídka nových akcií stávajícím akcionářům, často s přednostním právem na úpis?", a: ["Rights issue","Emise práv"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá den, od kterého se akcie obchoduje bez nároku na nejbližší dividendu?", a: ["Ex-dividend date","Ex-date"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá rozhodný den, podle kterého se určí akcionáři oprávnění získat dividendu?", a: ["Record date","Rozhodný den"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá opačný typ štěpení akcií, při kterém se více akcií sloučí do menšího počtu?", a: ["Reverse split","Reverzní split"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá dluhopis, který lze za stanovených podmínek vyměnit za akcie emitenta?", a: ["Konvertibilní dluhopis","Vyměnitelný dluhopis"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá druh akcie, který může mít přednostní nárok na dividendu nebo majetek při likvidaci?", a: ["Preferenční akcie","Prioritní akcie"] },
  { cat: "burza", diff: "hard", q: "Jak se zkracuje americký depozitní certifikát reprezentující akcie zahraniční společnosti?", a: ["ADR","American Depositary Receipt"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá realitní investiční fond, jehož podíly se často obchodují na burze?", a: ["REIT","Real estate investment trust"] },
  { cat: "burza", diff: "hard", q: "Jaký je obvyklý vztah mezi tržní cenou běžného dluhopisu a jeho výnosem do splatnosti?", a: ["Nepřímý","Opačný"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá graf znázorňující výnosy dluhopisů s různou dobou splatnosti?", a: ["Výnosová křivka","Yield curve"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá situace, kdy jsou krátkodobé tržní úrokové výnosy vyšší než dlouhodobé?", a: ["Invertovaná výnosová křivka","Inverzní výnosová křivka"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá dodatečný výnos, který investor požaduje za podstoupení určitého rizika?", a: ["Riziková prémie","Risk premium"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá riziko, které ovlivňuje celý trh a nelze ho odstranit pouhou diverzifikací?", a: ["Systematické riziko"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá riziko specifické pro jednu firmu nebo odvětví, které lze částečně snížit diverzifikací?", a: ["Nesystematické riziko","Specifické riziko"] },
  { cat: "burza", diff: "hard", q: "Jaký statistický ukazatel se často používá k měření rozptýlení výnosů kolem průměru?", a: ["Směrodatná odchylka"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá ukazatel, který porovnává nadvýnos investice s její volatilitou?", a: ["Sharpe ratio","Sharpeho poměr"] },
  { cat: "burza", diff: "hard", q: "Jak se v investiční analýze označuje výnos portfolia nad rámec výnosu referenčního indexu?", a: ["Alfa","Alpha"] },
  { cat: "burza", diff: "hard", q: "Jak se zkracuje model oceňování kapitálových aktiv, který propojuje očekávaný výnos s beta koeficientem?", a: ["CAPM","Capital asset pricing model"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá obchodování na základě neveřejných, cenotvorných informací?", a: ["Insider trading","Obchodování zasvěcených osob"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá nekalá praktika, při které obchodník využije zákaznický pokyn ještě před jeho provedením pro vlastní obchod?", a: ["Front running","Front-running"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá manipulační praktika zadávání velkých pokynů bez úmyslu je skutečně provést, aby ovlivnily cenu?", a: ["Spoofing"] },
  { cat: "burza", diff: "hard", q: "Jak se zkracuje americká Komise pro cenné papíry a burzy?", a: ["SEC","Securities and Exchange Commission"] },
  { cat: "burza", diff: "hard", q: "Jak se zkracuje Evropský orgán pro cenné papíry a trhy?", a: ["ESMA","European Securities and Markets Authority"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá evropský legislativní rámec upravující investiční služby a obchodování s finančními nástroji?", a: ["MiFID II","MiFID"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá měnověpolitický nástroj, při kterém centrální banka ve velkém nakupuje aktiva, například státní dluhopisy?", a: ["Kvantitativní uvolňování","Quantitative easing"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá proces, při kterém centrální banka zmenšuje svou rozvahu a stahuje likviditu z finančního systému?", a: ["Kvantitativní zpřísňování","Quantitative tightening"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá krátkodobá sazba, za kterou si banky půjčují prostředky proti zajištění v repo operacích centrální banky?", a: ["Repo sazba","Repo rate"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá metoda konstrukce indexu, při které mají firmy váhu podle své tržní kapitalizace?", a: ["Vážení podle tržní kapitalizace","Kapitalizační vážení"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá účetní ukazatel porovnávající tržní cenu akcie s účetní hodnotou vlastního kapitálu na akcii?", a: ["P/B poměr","Price-to-book ratio"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá dluhopis, jehož kupónová sazba se během života mění podle referenční úrokové sazby?", a: ["Dluhopis s pohyblivým kupónem","Floatující dluhopis"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá období, kdy společnost nesmí podle pravidel vyplácet nebo oznamovat některé významné informace před výsledky?", a: ["Tiché období","Quiet period"] },
  { cat: "burza", diff: "hard", q: "Jak se nazývá dokument, který společnost zveřejňuje při nabídce cenných papírů a popisuje emitenta i rizika investice?", a: ["Prospekt","Emisní prospekt"] },
];

const CURATED: Question[] = EXTRA.map((item, i) => ({
  id: "extra-" + item.cat + "-" + item.diff + "-" + i,
  cat: item.cat,
  q: item.q,
  answers: item.a,
  letter: letterOf(item.a[0]!),
  diff: item.diff,
}));

const STOPWORDS = new Set([
  "jak", "jaka", "jake", "jaky", "jakeho", "jakeho", "jaky", "kdo", "co", "kde", "kdy",
  "ktery", "ktera", "ktere", "ktereho", "kterou", "kterem", "ktery", "se", "je", "jsou",
  "byl", "byla", "bylo", "ma", "maji", "do", "od", "za", "z", "ze", "na", "v", "ve",
  "a", "i", "nebo", "pro", "pri", "po", "pod", "nad", "mezi", "jmenuje", "nazýva", "nazývá",
  "oznacuje", "oznacovan", "slouzi", "patri", "spojen", "spojena", "spojeny", "hlavni",
]);
const normalizeText = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const tokens = (value: string) => new Set(normalizeText(value).split(" ").filter((word) => word.length > 2 && !STOPWORDS.has(word)));
function questionSimilarity(a: string, b: string): number {
  const aa = tokens(a), bb = tokens(b);
  if (!aa.size || !bb.size) return 0;
  let common = 0;
  for (const word of aa) if (bb.has(word)) common++;
  return common / (aa.size + bb.size - common);
}

/** Remove exact prompts and obvious paraphrases that ask the same fact. */
export function deduplicateQuestions(input: Question[]): Question[] {
  const result: Question[] = [];
  const exact = new Set<string>();
  const byAnswer = new Map<string, Question[]>();
  for (const question of input) {
    const prompt = normalizeText(question.q);
    if (!prompt || exact.has(prompt)) continue;
    const answers = [...new Set(question.answers.map(normalizeText).filter(Boolean))];
    let duplicate = false;
    for (const answer of answers) {
      for (const previous of byAnswer.get(answer) ?? []) {
        if (questionSimilarity(question.q, previous.q) >= 0.82) { duplicate = true; break; }
      }
      if (duplicate) break;
    }
    if (duplicate) continue;
    exact.add(prompt);
    result.push(question);
    for (const answer of answers) {
      const bucket = byAnswer.get(answer) ?? [];
      bucket.push(question);
      byAnswer.set(answer, bucket);
    }
  }
  return result;
}

const ANSWER_STOPWORDS = new Set([
  "a", "i", "či", "nebo", "the", "of", "at", "in", "on", "and", "to", "for",
  "ve", "v", "na", "z", "ze", "do", "od", "pro", "při", "pod", "nad", "se",
  "s", "u", "za", "by", "o", "k", "ke", "po", "před", "přes", "který", "která",
  "které", "je", "jsou", "byl", "byla", "bylo", "jako", "jakožto",
]);
function wordCount(value: string): number {
  return value.trim().split(/\s+/).filter(Boolean).length;
}

/** Keep every accepted answer short enough to say in at most two words. */
export function shortenAnswer(answer: string, prompt: string): string {
  const clean = answer.replace(/\s+/g, " ").trim().replace(/^[,;:]+|[,;:]+$/g, "");
  if (!clean || wordCount(clean) <= 2) return clean;
  const question = prompt.toLocaleLowerCase("cs-CZ");
  const normalized = clean.toLocaleLowerCase("cs-CZ");
  const countryAliases: Record<string, string> = {
    "spojené arabské emiráty": "SAE",
    "spojené státy americké": "USA",
    "papua nová guinea": "Papua",
    "střední a jižní amerika": "Jižní Amerika",
    "bosna a hercegovina": "Bosna Hercegovina",
    "trinidad a tobago": "Trinidad Tobago",
    "antigua a barbuda": "Antigua Barbuda",
  };
  if (countryAliases[normalized]) return countryAliases[normalized]!;
  const isPeriod = /roce|století|období|kdy působil|kdy vznikl|kdy vyšel/.test(question);
  if (isPeriod) {
    if (/př\.?\s*n\.?\s*l\.?/i.test(clean)) return "Starověk";
    const year = clean.match(/\b(?:1[0-9]{3}|20[0-9]{2}|[0-9]{3,4})(?:[–-][0-9]{3,4})?\b/);
    if (year) return year[0];
    const century = clean.match(/\b\d+\.\s*století\b/i);
    if (century) return century[0];
    const decade = clean.match(/\b\d{4}\.\s*léta\b/i);
    if (decade) return decade[0];
  }
  const chunks = clean.split(/\s+(?:a|či|nebo|and)\s+|[,;]\s*/i).map(x => x.trim()).filter(Boolean);
  if (/zem[iě]|měst[ěe]|kontinent|oblast[iě]|pocház|kde se nachází|kde leží/.test(question)) {
    const place = chunks[0] ?? clean;
    return place.split(/\s+/).slice(0, 2).join(" ");
  }
  if (/hlavní postav|která postav|který hrdina|jak se jmenuje/.test(question)) {
    return (chunks[0] ?? clean).split(/\s+/).slice(0, 2).join(" ");
  }
  if (/kdo |kdo$|který autor|která autorka|který spisovatel|který režisér|který skladatel|který vědec|který politik|kdo vytvořil|kdo napsal|kdo režíroval|kdo složil|kdo je autorem/.test(question)) {
    const person = chunks[0] ?? clean;
    const tokens = person.split(/\s+/).filter(Boolean);
    return tokens.length > 2 ? tokens[tokens.length - 1]!.replace(/[.,]$/, "") : tokens.join(" ");
  }
  if (/film|seriál|album|skladb|román|kniha|dílo|příběh|památk|stavb|model|značk/.test(question)) {
    const title = clean.replace(/^(the|a|an)\s+/i, "");
    const tokens = title.split(/\s+/).filter(x => !ANSWER_STOPWORDS.has(x.toLocaleLowerCase("cs-CZ")));
    return tokens.slice(0, 2).join(" ") || tokens[0] || clean.split(/\s+/).slice(0, 2).join(" ");
  }
  const firstChunk = chunks.find(x => wordCount(x) <= 2);
  if (firstChunk) return firstChunk;
  const tokens = clean.split(/\s+/).filter(x => !ANSWER_STOPWORDS.has(x.toLocaleLowerCase("cs-CZ")));
  return tokens.slice(0, 2).join(" ");
}

const REVIEWED_QUESTIONS = [...LEGACY, ...GENERATED, ...CURATED].flatMap((question) => {
  const q = clearPrompt(question.q, question.answers);
  return q ? [{ ...question, q }] : [];
});

const DEDUPED_QUESTIONS = deduplicateQuestions(REVIEWED_QUESTIONS)
  .map((question) => {
    const answers = [...new Set(question.answers.flatMap((answer) => [
      shortenAnswer(answer, question.q), ...answerAliases(answer, question.q, question.cat),
    ]).filter(Boolean))];
    return { ...question, answers, letter: letterOf(answers[0] ?? question.letter) };
  });

// The two largest legacy genres originally had only easy and hard entries.
// Move a stable share of easy questions into medium so every genre supports
// the same three difficulty modes without creating or changing any answers.
export const QUESTIONS: Question[] = DEDUPED_QUESTIONS.map((question, index) =>
  (question.cat === "gaming" || question.cat === "svet") && question.diff === "easy" && index % 3 === 0
    ? { ...question, diff: "medium" }
    : question,
);

const PACK_CATEGORY_SET: Record<PackId, BaseCategory[]> = Object.fromEntries(
  PACKS.map((pack) => [pack.id, pack.categories]),
) as Record<PackId, BaseCategory[]>;

export function categoriesFor(cat: CategoryId): BaseCategory[] {
  if (cat === "mix") return CATEGORIES.filter((item) => item.id !== "mix").map((item) => item.id as BaseCategory);
  return cat in PACK_CATEGORY_SET ? PACK_CATEGORY_SET[cat as PackId] : [cat as BaseCategory];
}

export function poolFor(cat: CategoryId, diff: Difficulty = "mix"): Question[] {
  const included = new Set(categoriesFor(cat));
  return QUESTIONS.filter((q) => included.has(q.cat) && (diff === "mix" || q.diff === diff));
}

export function questionCountFor(cat: CategoryId, diff: Difficulty = "mix"): number {
  return poolFor(cat, diff).length;
}

export function categoryOption(cat: CategoryId) {
  return CATEGORY_OPTIONS.find((option) => option.id === cat);
}

export const QUESTION_COUNTS: Record<BaseCategory, number> = Object.fromEntries(
  CATEGORIES.filter((c) => c.id !== "mix").map((c) => [c.id, QUESTIONS.filter((q) => q.cat === c.id).length]),
) as Record<BaseCategory, number>;

