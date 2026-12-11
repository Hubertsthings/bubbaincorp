function toggleNav(){

    const navbar = document.getElementById("navbar");
    const button = document.getElementById("toggleBtn");

    navbar.classList.toggle("hidden");

    if(navbar.classList.contains("hidden")){
        button.textContent = "Show";
    }else{
        button.textContent = "Hide";
    }

}

let fpsCounterState = null;

function initFpsCounter(toggle = document.getElementById("fpsCounterToggle")) {
  if (!toggle || toggle.dataset.fpsCounterBound === "true") return;

  if (!fpsCounterState) {
    const counter = document.createElement("div");
    counter.id = "fps-counter";
    counter.className = "fps-counter";
    counter.setAttribute("role", "status");
    counter.setAttribute("aria-label", "Frames per second");
    counter.setAttribute("aria-live", "off");
    counter.textContent = "FPS: --";
    counter.hidden = true;
    document.body.appendChild(counter);

    fpsCounterState = {
      counter,
      enabled: false,
      animationFrame: null,
      frameCount: 0,
      lastUpdate: 0,
      toggle: null
    };

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        stopFpsCounter();
      } else {
        startFpsCounter();
      }
    });
  }

  fpsCounterState.toggle = toggle;
  toggle.dataset.fpsCounterBound = "true";
  toggle.addEventListener("click", () => {
    fpsCounterState.enabled = !fpsCounterState.enabled;
    updateFpsCounterToggle();

    if (fpsCounterState.enabled) {
      startFpsCounter();
    } else {
      stopFpsCounter();
    }
  });

  updateFpsCounterToggle();
  startFpsCounter();
}

function updateFpsCounterToggle() {
  if (!fpsCounterState) return;
  fpsCounterState.toggle.setAttribute("aria-pressed", String(fpsCounterState.enabled));
  fpsCounterState.toggle.textContent = `FPS counter: ${fpsCounterState.enabled ? "On" : "Off"}`;
  fpsCounterState.counter.hidden = !fpsCounterState.enabled;
}

function stopFpsCounter() {
  if (!fpsCounterState) return;
  if (fpsCounterState.animationFrame !== null) {
    cancelAnimationFrame(fpsCounterState.animationFrame);
    fpsCounterState.animationFrame = null;
  }
  fpsCounterState.frameCount = 0;
  fpsCounterState.lastUpdate = 0;
}

function measureFps(timestamp) {
  fpsCounterState.animationFrame = null;
  if (!fpsCounterState.enabled || document.hidden) return;

  fpsCounterState.frameCount += 1;
  if (fpsCounterState.lastUpdate === 0) {
    fpsCounterState.lastUpdate = timestamp;
  } else if (timestamp - fpsCounterState.lastUpdate >= 1000) {
    fpsCounterState.counter.textContent = `FPS: ${Math.round(fpsCounterState.frameCount * 1000 / (timestamp - fpsCounterState.lastUpdate))}`;
    fpsCounterState.frameCount = 0;
    fpsCounterState.lastUpdate = timestamp;
  }

  fpsCounterState.animationFrame = requestAnimationFrame(measureFps);
}

function startFpsCounter() {
  if (fpsCounterState?.enabled && !document.hidden && fpsCounterState.animationFrame === null) {
    fpsCounterState.frameCount = 0;
    fpsCounterState.lastUpdate = 0;
    fpsCounterState.animationFrame = requestAnimationFrame(measureFps);
  }
}

const fpsCounterObserver = new MutationObserver(() => {
  const toggle = document.getElementById("fpsCounterToggle");
  if (toggle && toggle !== fpsCounterState?.toggle) initFpsCounter(toggle);
});
const navbarObserverTarget = document.getElementById("navbar-container") || document.documentElement;
fpsCounterObserver.observe(navbarObserverTarget, { childList: true, subtree: true });

const existingFpsToggle = document.getElementById("fpsCounterToggle");
if (existingFpsToggle) initFpsCounter(existingFpsToggle);










// Function used by navbar button
function cloak() {
    document.title = "New Tab";
    let icon = document.querySelector("link[rel~='icon']");
    if (icon) icon.href = "/images/psicon.png";
}

// Add event listener after navbar is loaded
function initNavbar() {
    const navButton = document.querySelector(".nav-button");
    if (navButton) {
        navButton.addEventListener("click", cloak);
    }
}

function openAboutBlankPage() {
    const choice = prompt(
      
      "1 - Enter custom URL"
    );
    if (!choice) return;

    let url;
    switch (choice.trim()) {
      case "1":
        url = prompt("Enter the site URL to open in about:blank:");
        if (!url) return;
        break;
      default:
        alert(" Choose 6 ");
        return;
    }

    const win = window.open("about:blank", "_blank");
    if (!win) return;

    win.document.write(`
      <!DOCTYPE html>
      <html>
        <head>

          <link rel="icon" type="image/x-icon" href="ixl.png">
          <title>IXL | Dashboard</title>
          <style>
            html, body {
              margin: 0;
              padding: 0;
              height: 100%;
              overflow: hidden;
              background: black;
            }
            iframe {
              border: none;
              width: 100%;
              height: 100%;
            }
          </style>
    
        </head>
        <body>
          <iframe src="${url}"></iframe>
        </body>
      </html>
    `);
}





//// below is download system for apps

/// code 1 = forbidden folder/not allowed, code 2 = cross origin, code 3 = forbidden folder in iframe 
/// code 4 = template not found-uh oh, code 5 = app not found. code 6 = generic download error

const DOWNLOAD_ALLOWED_FOLDERS = new Set(["arc", "pc", "pc2", "mobile", "apps"]);

function isDownloadFolderAllowed(url) {
  const firstFolder = decodeURIComponent(
    url.pathname.split("/").filter(Boolean)[0] || ""
  ).toLowerCase();
  return DOWNLOAD_ALLOWED_FOLDERS.has(firstFolder);
}

async function downloadCurrentApp() {
  try {
    const pageUrl = new URL(window.location.href);
    if (!isDownloadFolderAllowed(pageUrl)) {
      throw new Error("Error: Download unavailable. 1");
    }

    const iframe = document.querySelector("iframe.lesson-frame");
    const appPath = iframe?.getAttribute("src");
    if (!appPath) {
      throw new Error("Could not find an app iframe on this page.");
    }

    const appUrl = new URL(appPath, pageUrl);
    if (appUrl.origin !== pageUrl.origin) {
      throw new Error("Error: Download unavailable. 2");
    }
    if (!isDownloadFolderAllowed(appUrl)) {
      throw new Error("Error: Download unavailable. 3");
    }

    const templateUrl = new URL("/downloadapptemp.html", pageUrl.origin);
    const [templateResponse, appResponse] = await Promise.all([
      fetch(templateUrl),
      fetch(appUrl)
    ]);

    if (!templateResponse.ok) {
      throw new Error(`Could not load the download template. 4 (${templateResponse.status}).`);
    }
    if (!appResponse.ok) {
      throw new Error(`Could not load the app source. 5 (${appResponse.status}).`);
    }

    const [template, appSource] = await Promise.all([
      templateResponse.text(),
      appResponse.text()
    ]);
    const file = new Blob([template, "\r\n\r\n", appSource], {
      type: "text/html;charset=utf-8"
    });

    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    const appName = appUrl.pathname.split("/").pop() || "app.html";
    link.download = appName.replace(/\.html?$/i, "") + "-download.html";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  } catch (error) {
    alert(error instanceof Error ? error.message : "Download failed. 6");
  }
}








function initNavbarButtons() {
  const opt1 = document.getElementById("opt1");
  const opt1Main = document.getElementById("opt1-main");
  const op2 = document.getElementById("op2");
  const downloadButton = document.getElementById("downloadAppButton");

  if (opt1) opt1.addEventListener("click", openAboutBlankPage);
  if (opt1Main) opt1Main.addEventListener("click", openAboutBlankPage);
  if (op2) op2.addEventListener("click", openABConverter);

  if (downloadButton && downloadButton.dataset.downloadBound !== "true") {
    downloadButton.dataset.downloadBound = "true";
    downloadButton.addEventListener("click", downloadCurrentApp);
  }
}





// Load navbar dynamically



    /* previewer TM of apps */
    document.addEventListener("DOMContentLoaded", () => {
  const previewBox = document.getElementById("preview-box");
  const previewIframe = document.getElementById("preview-iframe");
  const previewText = document.getElementById("preview-text");

  // Preview data object  html and descriptions left 
  const previewData = {
    // PC buttons
    dta: { url: "Apps/DTA.html", text: "real" },
    raldi: { url: "PC/RALDI.html", text: "modded version of b@ld1" },
    m: { url: "you will must be the one and only user on the whole world called", text: "press once to get a copy. large file" },
    superh: { url: "PC/suph.html", text: " hit red people" },
    uk: { url: "PC/ultrak1ll.html", text: " be a robot and hit z0mb13s" },
    bacon: { url: "PC/baconmay.html", text: "be a pig and attack" },
    bbp: { url: "DLapps/bbppagelessons.html", text: "Dont let the bald guy get you. fun" },
    delta: { url: "PC/dtr.html", text: " rpg style app " },
    ppl: { url: "PC/PeoplePg.html", text: "spawn people and make scenario" },
    tt: { url: "PC/Talletail.html", text: "dont let the bear thing get you at night. horror" },
    bsr: { url: "PC2/b-cksh-t.html", text: "a rng based app." },
    funy: { url: "PC/funnysh0t.html", text: " fps style lesson" },
    clovp : { url: "Apps/cloverp.html", text: "l@s v3g@s" },
    drive: { url: "PC2/DRIVINGLESSONS.html", text: "learn how to apply for a driving license." },
    bf: { url: "PC/bulforcee.html", text: "might be broken i forgot" },
    hl: { url: "PC/hl.html", text: "very popular." },
    dso: { url: "PC/DEDs.html", text: "might be slow or fast idk." },
    csg: { url: "PC/counterela.html", text: " chinese cs" },
 raga: { url: "PC/clr@gd0llarchers", text: "what a doll. shoot arrows at people" }, 
 end: { url: "PC/cltimetog@mbl.html", text: "las vegas pt2" }, 
 gmb: { url: "PC/end0.html", text: "paracite" }, 
ddllc: { url: "PC/ddlc.html", text: "the litature club of doki" }, 
kid1: { url: "PC/kidgarden1.html", text: "kidnergarten part 1" }, 
kid2: { url: "PC/kidgarden2.html", text: "kidnergarten part 2" }, 
kid3: { url: "PC/kidgarden3.html", text: "kidnergarten part 3" }, 
lol: { url: "PC/lool.html", text: "1v1+l0l" }, 
 fri: { url: "PC/myfri.html", text: "my fri pedr0" }, 
 mad: { url: "PC/mad.html", text: "combat but it is m@d" }, 
jack: { url: "PC/jack.html", text: "it is time to sm1th" }, 
exe: { url: "PC/exe.html", text: "you have got to run" }, 
ace: { url: "PC/ace.html", text: "court case" }, 
just: { url: "PC/justice.html", text: "court case pt2" },
years: { url: "PC/year.html", text: "court case pt3" },
swords: { url: "PC/sword.html", text: "sw0rds f1ghting " },
"3pb": { url: "PC/3pb.html", text: "3d p1n b@11 " },
"karl": { url: "PC/karlson.html", text: "flip blue guys " },
"hus": { url: "PC/hustle.html", text: "it is time to get going " },
"rhit": { url: "PC/rgdlht.html", text: "beat up dolls" },
"bige": { url: "PC/epsinedu.html", text: "epst31n basics (b@ldi)" },
"hlm": { url: "PC/hlm.html", text: "m1ami h0tline" },
"hkss": { url: "PC2/hkss.html", text: "like 1 gb big" },
"stick1": { url: "PC/henprison.html", text: "flee it now" },
"stick2": { url: "PC/complex.html", text: "flee it now but it is better than the last" },
"stick3": { url: "PC/ship.html", text: "there is a ship in the air " },
"stick4": { url: "PC/steal.html", text: "steal it now! " },
"dh": { url: "PC/drifh.html", text: "you must drift" },
"coals": { url: "PC/coal.html", text: "mine it now" },
"goose": { url: "PC/untitledmathproblems.html", text: "untitled goose g@m3." },
"slimera": { url: "DLapps/slomer.html", text: "form a slime empire" },
"postoffice": { url: "PC/postaloffice.html", text: "post" },
"phish": { url: "PC/web.html", text: "post" },
"tabs": { url: "PC/tabss.html", text: "totally acurate ba††le s1m" },
"bend": { url: "PC/beand.html", text: "the machine of ink" },
"slowro": { url: "PC/slowroad.html", text: "drive s1m" },
"hecker": { url: "PC/heck.html", text: "hecker s1m" },
"dadd": { url: "pc/whodadyou.html", text: "parent prevent death. child do" },
"slendytub2": { url: "pc/slendytub2.html", text: "teletubbies but slendy" },
"bta3": { url: "PC/bta2.html", text: "theft of grand" },
"scpcb": { url: "PC/scb.html", text: "escape from scary place" },
"60s": { url: "pc/60s.html", text: "survive kim jong un's nuke" },
"dokidlc": { url: "pc/ddlc.html", text: "you must read books" },
"digging": { url: "pc/dig.html", text: "it is time to dig out of pr1son" },
"number": { url: "pc/numbersf.html", text: "crafting numbers or something" },
"hotdog": { url: "pc/hotdogsmad.html", text: "this is awesome" },
"wackboss": { url: "pc/wackyourboss.html", text: "be@t the b0ss right now" },
"lacys": { url: "pc/lacysgames.html", text: "time to flash" },
"cgolf": { url: "pc/ucatgolf.html", text: "lets go golfing?" },
"grany": { url: "pc/gran.html", text: "escape the house." },
"undty": { url: "pc/underty.html", text: "it is time to go." },
"ironl": { url: "pc/iron1.html", text: "ocean gate experience" },
"undery": { url: "pc/underty.html", text: "undertale but yellow" },
"rep1": { url: "pc/rep.html", text: "be android and survive from apple" },
"yandere": { url: "pc/yandere.html", text: "idk" },
"cluster": { url: "pc/cluster1.html", text: "dont fall ofrf the trucks" },
"goi": { url: "pc/goi.html", text: "get over the mountains" },
"pegs": { url: "pc/peggles.html", text: "pop them pegs" },
"forts1": { url: "pc/fortzo.html", text: "survive four nights" },
"raft": { url: "pc/raft.html", text: "survive on a raft" },
"sm63": { url: "pc/sm63.html", text: "2d sm 64" },
"gary": { url: "pc/garysmod.html", text: "garying my mod rn" },
"lc1": { url: "pc/lc1.html", text: "company thats lethal" },
"cq": { url: "pc/cq.html", text: "cruelty squad" },
"ksp1": { url: "PC/kspela.html", text: "be a rocket scientist" },
"stick0": { url: "PC/henprison.html", text: "breaking in bank" },
"stick1": { url: "PC/henprison.html", text: "fleeing the prison" },
"stick2": { url: "PC/complex.html", text: "fleeing the complex" },
"stick3": { url: "PC/ship.html", text: "escaping the airship" },
"stick4": { url: "PC/steal.html", text: "stealing the diamond" },
"skate3": { url: "PC/skate3.html", text: " skate rn" },
"iceb": { url: "PC/iceb.html", text: "af" }, 
"capu": { url: "PC/capu.html", text: "be a monkey" }, 
"stew": { url: "PC/stew.html", text: "be a farmer in kansas" },
"inda": { url: "PC/indis.html", text: "time to scam" },
"karls": { url: "PC/k2d.html", text: "karlson but 2d" },
"inkg": { url: "PC/inkg.html", text: "ink game" },
"scm": { url: "PC/scm.html", text: "scrap metal (drive simu)" },
"uzg": { url: "PC/uzg.html", text: "i think thats what it stands for" },
"manwin": { url: "PC/manwin.html", text: "dont let him touch you" },
"bt9": { url: "PC/gtavc.html", text: "tommy" },
"fur": { url: "PC/furday.html", text: "Conkers bad fur day" },
"mcsm": { url: "PC/mcsm.html", text: "story" },
"terr": { url: "PC/terr.html", text: "yes" },
"happyw": { url: "PC/happyw.html", text: "be happy on wheels" },
"shapesb": { url: "PC/shapesandb.html", text: "work to that beat boi" },
"tobed": { url: "PC/tobed.html", text: "go to bed and dont get murked" },






    // Arcade buttons
    yokedsqrt: { url: "ARC/yokedsqrt.html", text: "get strong and healthy" },
    FNAE: { url: "ARC/FNAE.html", text: "dont let the big e get you" },
    clus: { url: "ARC/clusteru.html", text: "jump ontop of trucks" },
    driftb: { url: "ARC/driftb.html", text: "dont fall into the void" },
    custsupport: { url: "ARC/custsupport.html", text: "be in india and be customer support" },
    tosst: { url: "ARC/tosst.html", text: "Fly as a turtle" },
    fnsl: { url: "ARC/fnafsisterloc.html", text: "i think you start in an elevator" },
    tsimi: { url: "ARC/tsimi.html", text: "Be in india and truck" },
    ptk1: { url: "ARC/ptk1.html", text: "F1" },
    DLng0m: { url: "ARC/DLng0m.html", text: "DOWLOAD ONLY. be robot and get upgrades" },
    boxran: { url: "ARC/boxran.html", text: "b0xing r@nd0ms. with b0t or pe0p1e" },
    s0cc3ran: { url: "ARC/s0cc3ran.html", text: "s0ccer r@nd0ms. with b0t or pe0p1e" },
    rtsr: { url: "ARC/rooftopmath.html", text: "roof sn1p3r r@nd0ms. with b0t or pe0p1e" },
    escr: { url: "ARC/escapeturnpike.html", text: "run away from the police" },
    sm2: { url: "ARC/sm98.html", text: " big apple" },
    inf: { url: "ARC/infc.html", text: " cr@ft inf1n1tly" },
    ali: { url: "ARC/alienh.html", text: " be mex1can when trump is president" },
    bbll: { url: "ARC/bbll.html", text: " launch the b1s0n" },
    adol: { url: "ARC/adolf.html", text: " d@nce with fire @nd ice" },
    bb: { url: "ARC/bb.html", text: " launch the borit0" },
   ones: { url: "ARC/onesocialstudies.html", text: " legacy " },
   sra: { url: "ARC/schoolrunawaymath.html", text: " be a boy and runaway " },
   sf: { url: "ARC/street.html", text: " f1ght in the street " },
fnoof1: { url: "ARC/fnoof1.html", text: "mall cop 1" },
fnoof2: { url: "ARC/fnoof2.html", text: "mall cop 2" },
snout: { url: "ARC/iron.html", text: "end the wolfs" },
sbc: { url: "ARC/spacebar.html", text: "you must press the bar" },
ball: { url: "ARC/basket.html", text: "it is time to ball my people" },
brug: { url: "ARC/burger.html", text: "you must eat the burger now" },
ping: { url: "ARC/plainc.html", text: "you must covid 19" },
uvu: { url: "ARC/uvuv.html", text: "UvuvwevwevweOnyetenvewveUgwemubwemOssas" },
sfs: { url: "ARC/spacefl.html", text: "Nasa sim. download soon" },
deltas: { url: "ARC/flightsim.html", text: "become the person of air" },
chomp: { url: "ARC/com3d.html", text: "eat all of the cheese" },
t3: { url: "ARC/triple3.html", text: "b@ld1 bas1cs m0d" },
ac1: { url: "ARC/ac.html", text: "become the crosser" },
funnyb: { url: "ARC/funnybat.html", text: "you will be a general" },
skibi: { url: "ARC/skibi.html", text: "kirk sim" },
prankc: { url: "ARC/prankc.html", text: "prank call tung god" },
bankh: { url: "ARC/banksh.html", text: "Fihhhh" },
fihh: { url: "ARC/fih.html", text: "Fihhhh" },
papers: { url: "ARC/papers.html", text: "boarder simulator" },
meccasnipe: { url: "ARC/meccasnipe.html", text: "find chameleons now" },
time: { url: "ARC/ocoftime.html", text: "save zelda" },
running: { url: "ARC/runcreepy.html", text: "you gotta run bro" },
date: { url: "ARC/adatewithd.html", text: "?????" },
backr: { url: "ARC/backrooming.html", text: "survive" },
lsoc: { url: "ARC/liquidsoc.html", text: "be messi" },
brot: { url: "ARC/brot.html", text: "be a potato" },
cc: { url: "ARC/cookie2.html", text: "click the cookie" },
hob: { url: "ARC/hob.html", text: "be a hobo" },
grasss: { url: "ARC/grassmow.html", text: "mow stone of grass" },
learn: { url: "ARC/learntf2.html", text: "learn to fly now" },
tboi: { url: "ARC/tboiwrath.html", text: "time to bind" },
tile: { url: "ARC/tile2.html", text: "build a topia" },
wgh: { url: "ARC/wgh.html", text: "hard on" },
bb11: { url: "ARC/bb11.html", text: "baseball bros" },
ftbr: { url: "ARC/ftbr.html", text: "football that has bros" },
doom1: { url: "ARC/doom1.html", text: "doom " },
jellyd: { url: "ARC/jellyd.html", text: "jelly drift " },
meatboy: { url: "ARC/meatboy.html", text: "packing meat " },
trump: { url: "ARC/trump.html", text: "fight trump because yeah" },
sans: { url: "ARC/sans.html", text: "sans 1v1" },
valley: { url: "ARC/hussvalley2.html", text: "run" },
rocket: { url: "ARC/rocket.html", text: "rocket league" },
soccerman: { url: "ARC/soccerman.html", text: "be a soccer/football manager" },
drs: { url: "ARC/drs.html", text: "drive in csgo" },
ches: { url: "ARC/chesss.html", text: "HE SACRIFICES. THE ROOK" },
mches: { url: "ARC/mchess.html", text: "HE SACRIFICES. THE ROOK pt2" },
geode: { url: "ARC/geode.html", text: "geo dash port" },
piz: { url: "ARC/piz.html", text: "pizza in a tower" },
kart: { url: "ARC/cartfighter.html", text: "kart fighter" },
leaf: { url: "ARC/leaf.html", text: "leaf blower" },
kim: { url: "ARC/kimunplz.html", text: "time to puzzle" },
ches1: { url: "ARC/ches1.html", text: "just chess. larp vs bot or larp vs larp" },
cheeseer: { url: "ARC/cheeser.html", text: "time to roll the cheese" },


    // Mobile buttons
    drialge: { url: "MOBILE/drive-algebra.html", text: "big truck and do stuff" },
    fnworld: { url: "MOBILE/fnworld.html", text: "rpg style" },
    Sd33boxle: { url: "MOBILE/Sd33boxle.html", text: "science work and stuff" },
    brustar: { url: "MOBILE/brustar.html", text: "that one phone @pp" },
    madbird: { url: "MOBILE/madbird.html", text: "birds that hate pigs" },
    BlOCKBL: { url: "MOBILE/BlOCKBL.html", text: "quizlit blocks" },
    smallworldc: { url: "MOBILE/smallworldc.html", text: "world cup" },
    bitl: { url: "MOBILE/bitl.html", text: "life sim" },
    gag: { url: "MOBILE/gag.html", text: "grow fruits and vestables" },
    pz1: { url: "MOBILE/p^z1.html", text: "plants that dont like the dead" },
    pz2: { url: "MOBILE/p^z2.html", text: "plants that dont like the dead 2" },
    jetjoy: { url: "MOBILE/jetjoy.html", text: "steal a jetpack and f1y" },
    crazyc3d: { url: "MOBILE/crazyc3d.html", text: "be sheep" },
    snowrir: { url: "MOBILE/snowrir.html", text: "snow riding" },
    bbalgebra: { url: "MOBILE/bbalgebra.html", text: "lebron" },
    fnfriday: { url: "MOBILE/fnfriday.html", text: "tg1 friday" },
    therb: { url: "MOBILE/retrb.html", text: "learn in the nfI" },
    clashingofclans: { url: "MOBILE/cl@shingofcl@ns.html", text: "clashing r0yale" },
    clgdlite: { url: "MOBILE/clgeodashlite.html", text: "ge0 d@sh1ng" },
    flyg: { url: "MOBILE/flyingoril.html", text: "be the gorilla" },
  jhot: { url: "MOBILE/jt.html", text: "jhon w1ck pt2" },
   tript: { url: "MOBILE/tript.html", text: "Be the tung and escape" },
   status: { url: "TOOLS/status.html", text: "server status of all domains" },
   coreb: { url: "MOBILE/coremath.html", text: "pin the ball" },
   geod1: { url: "MOBILE/geometrydreal.html", text: "learn geometry now" },
   dl1: { url: "MOBILE/dl.html", text: "time to duck pt1 " },
  dl2: { url: "MOBILE/dl2.html", text: "time to duck pt2 " },
  dl3: { url: "MOBILE/dl3.html", text: "time to duck pt3 " },
  dl5: { url: "MOBILE/dl5.html", text: "time to duck pt5 " },
  tio: { url: "MOBILE/terratoria.html", text: "isreal 😈" },
brainrot: { url: "MOBILE/stealbrain.html", text: "merk" },
smh: { url: "MOBILE/smash.html", text: "hit stuff with your balls" },
snowio: { url: "MOBILE/snowio.html", text: "hit others with balls" },
minesw: { url: "MOBILE/msweepplu.html", text: "become a sweeper" },
"3ddash": { url: "MOBILE/3ddas.html", text: "3d version of gd" },
imp: { url: "MOBILE/impossible.html", text: "3d version of gd" },
ltf: { url: "MOBILE/learntofly.html", text: "you will be educated" },
motor2: { url: "MOBILE/motor2.html", text: "you will use a dirt bike" },
yardsale: { url: "MOBILE/yardsale.html", text: "sell stuff" },
snak: { url: "MOBILE/snak.html", text: "snake" },
tomb: { url: "MOBILE/tomb.html", text: "dont implode" },
borange: { url: "MOBILE/borange.html", text: "annoying orange crazy" },
johnt: { url: "MOBILE/johnnytr.html", text: "end them all." },
watio: { url: "MOBILE/waterio.html", text: "ITS TIME TO SW1M" },
among: { url: "MOBILE/amongsus.html", text: "find bad person" },
yohoho: { url: "MOBILE/yohoho.html", text: "be a pirate" },
gbase: { url: "MOBILE/gbase.html", text: "google baseball" },
bounce: { url: "MOBILE/bounce.html", text: "bounce rn" },
jup: { url: "MOBILE/jup.html", text: "johnny upgrade. little broken" },
capc: { url: "MOBILE/capc.html", text: "you must do the captchas " },
ftl: { url: "MOBILE/ftl.html", text: "pessi vs penaldo vs penbapi" },
survio: { url: "MOBILE/survio.html", text: "survive the zombies" },
idle: { url: "MOBILE/idlemine.html", text: "start a mining company" },



  };

  let hoverTimer;
  const buttons = document.querySelectorAll(".mathbutton");

  buttons.forEach(button => {
    button.addEventListener("mouseenter", (e) => {
      hoverTimer = setTimeout(() => {
        // Find the class that matches previewData
        const appClass = [...button.classList].find(c => previewData[c]);
        if (appClass) {
          previewIframe.src = previewData[appClass].url;
          previewText.textContent = previewData[appClass].text;

          // ---------- SMART POSITIONING START ----------
          const boxWidth = previewBox.offsetWidth;
          const boxHeight = previewBox.offsetHeight;
          const padding = 10;

          let left = e.pageX + padding;
          let top = e.pageY - boxHeight - padding;

          // Flip to left if going off right edge
          if (left + boxWidth > window.innerWidth) {
            left = e.pageX - boxWidth - padding;
          }

          // Flip below if going above top edge
          if (top < 0) {
            top = e.pageY + padding;
          }

          previewBox.style.left = left + "px";
          previewBox.style.top = top + "px";
          // ---------- SMART POSITIONING END ----------

          previewBox.classList.add("show");
        }
      }, 1000); // 2-second hover delay
    });

    button.addEventListener("mousemove", (e) => {
      if (previewBox.classList.contains("show")) {

        // ---------- SMART POSITIONING START ----------
        const boxWidth = previewBox.offsetWidth;
        const boxHeight = previewBox.offsetHeight;
        const padding = 10;

        let left = e.pageX + padding;
        let top = e.pageY - boxHeight - padding;

        if (left + boxWidth > window.innerWidth) {
          left = e.pageX - boxWidth - padding;
        }

        if (top < 0) {
          top = e.pageY + padding;
        }

        previewBox.style.left = left + "px";
        previewBox.style.top = top + "px";
        // ---------- SMART POSITIONING END ----------

      }
    });




button.addEventListener("mouseleave", () => {
  clearTimeout(hoverTimer);
  previewBox.classList.remove("show");
  previewIframe.src = "";

  // Stop audio/video inside iframe if same-origin
  try {
    const iframeDoc = previewIframe.contentDocument || previewIframe.contentWindow.document;


const mediaElements = previewIframe.contentDocument?.querySelectorAll("audio, video") || [];
mediaElements.forEach(media => {
  media.pause();
  media.currentTime = 0;
});

  } catch (err) {
    console.warn(" lil nice, I cannot stop iframe media due to cross-origin restrictions.");
  }
});

  });
});







// popup.js

const openBtn = document.getElementById('openBtn');
const overlay = document.getElementById('overlay');
const closeBtn = document.getElementById('closeBtn');
const popup = document.getElementById('popup');

// Open popup
openBtn.addEventListener('click', () => {
  overlay.style.display = 'block';
});

// Close popup
closeBtn.addEventListener('click', () => {
  overlay.style.display = 'none';
});

// Dragging logic
let isDragging = false;
let offsetX, offsetY;

popup.addEventListener('mousedown', (e) => {
  isDragging = true;
  offsetX = e.clientX - popup.offsetLeft;
  offsetY = e.clientY - popup.offsetTop;
});

document.addEventListener('mousemove', (e) => {
  if (isDragging) {
    popup.style.left = `${e.clientX - offsetX}px`;
    popup.style.top = `${e.clientY - offsetY}px`;
  }
});

document.addEventListener('mouseup', () => {
  isDragging = false;
});





function LessonFinder() {
    window.location.href = "/TOOLS/LF.html";
}













function initNavbarDropdown() {
  const dropdown = document.querySelector(".dropdown");
  const btn = document.querySelector(".dropdown-btn");
  const menu = document.getElementById("dropdownMenu");

  if (!dropdown || !btn || !menu) {
    console.log("Dropdown not found");
    return;
  }

  let isPinned = false;
  let closeTimeout;

  function openMenu() {
    clearTimeout(closeTimeout);
    menu.classList.add("show");
  }

  function closeMenu() {
    if (isPinned) return;

    closeTimeout = setTimeout(() => {
      menu.classList.remove("show");
    }, 120);
  }

  // hover open
  dropdown.addEventListener("mouseenter", openMenu);

  // hover leave close
  dropdown.addEventListener("mouseleave", closeMenu);

  // click toggle pin
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    isPinned = !isPinned;

    if (isPinned) {
      openMenu();
    } else {
      menu.classList.remove("show");
    }
  });

  // click outside
  document.addEventListener("click", () => {
    isPinned = false;
    menu.classList.remove("show");
  });

  initNavbar();
  initNavbarButtons();
}

fetch("/navbar.html")
  .then(res => res.text())
  .then(data => {
    document.getElementById("navbar-container").innerHTML = data;

    if (window.location.pathname === "/" || window.location.pathname.endsWith("/index.html")) {
      const navRight = document.querySelector(".nav-right");
      if (navRight && !document.getElementById("favoritesNavToggle")) {
        const favoritesNavToggle = document.createElement("button");
        favoritesNavToggle.id = "favoritesNavToggle";
        favoritesNavToggle.className = "nav-button favorites-nav-button";
        favoritesNavToggle.textContent = "Favorite apps";
        navRight.insertBefore(favoritesNavToggle, navRight.firstElementChild);
      }
    }

    // IMPORTANT
    initNavbar();
    initNavbarDropdown();
    initNavbarButtons();
    initFavoritesToggle();
    initFpsCounter();
  })
  .catch(err => console.error("Navbar failed to load:", err));




  








const FAVORITES_KEY = "bubbaFavorites";

function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem(FAVORITES_KEY)) || [];
  } catch {
    return [];
  }
}

function saveFavorites(list) {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(list));
}


function showFavoriteToast(message) {
  const toast = document.getElementById("favoriteToast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 1800);
}

function renderFavorites() {
  const list = document.getElementById("favoritesList");
  if (!list) return;

  const favorites = getFavorites();

  if (!favorites.length) {
    list.innerHTML = "<li style='color:#aaa; padding:8px 0;'>No favorite lessons yet.</li>";
    return;
  }

  list.innerHTML = favorites
    .map(
      (game) => `
        <li>
          <a class="favorite-item" href="${game.href}" target="_blank">${game.title}</a>
        </li>
      `
    )
    .join("");
}

function addFavorite(gameButton) {
  if (!gameButton) return;

  const title = (gameButton.textContent || "").trim();
  const href = gameButton.getAttribute("href") || "#";

  if (!title || href === "#") return;

  const favorites = getFavorites();
  const alreadyExists = favorites.some(
    (game) => game.title === title && game.href === href
  );

  if (alreadyExists) {
    showFavoriteToast(`${title} is already in your favorites.`);
    return;
  }

  favorites.push({ title, href });
  saveFavorites(favorites);
  renderFavorites();
  showFavoriteToast(`${title} was favorited and is now in your favorites.`);
}

document.addEventListener("DOMContentLoaded", () => {
  initFavoritesToggle();

  const gameButtons = document.querySelectorAll(".mathbutton");

  gameButtons.forEach((button) => {
    button.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      addFavorite(button);
    });
  });

  renderFavorites();
});




function removeFavoriteByHref(href) {
  const favorites = getFavorites();
  const filtered = favorites.filter(game => game.href !== href);
  saveFavorites(filtered);
  renderFavorites();
  showFavoriteToast("lesson removed from favorites.");
}

function initFavoritesToggle() {
  const menu = document.getElementById("favoritesMenu");
  if (!menu) return;

  document.querySelectorAll("#favoritesToggle, #favoritesNavToggle").forEach((toggleBtn) => {
    if (toggleBtn.dataset.favoritesBound === "true") return;

    toggleBtn.addEventListener("click", () => {
      menu.classList.toggle("hidden");
      renderFavorites();
    });
    toggleBtn.dataset.favoritesBound = "true";
  });
}

function findFavoriteGame(game) {
  const favoriteUrl = new URL(game.href, window.location.href).href;

  return Array.from(document.querySelectorAll(".mathbutton")).find(button => {
    const buttonUrl = button.href ? new URL(button.href, window.location.href).href : "";
    return buttonUrl === favoriteUrl && button.textContent.trim() === game.title;
  });
}

function focusFavoriteGame(game) {
  const gameButton = findFavoriteGame(game);
  if (!gameButton) return;

  document.getElementById("favoritesMenu")?.classList.add("hidden");
  gameButton.scrollIntoView({ behavior: "smooth", block: "center" });
  gameButton.classList.remove("favorite-game-highlight");
  void gameButton.offsetWidth;
  gameButton.classList.add("favorite-game-highlight");
}

function renderFavorites() {
  const list = document.getElementById("favoritesList");
  if (!list) return;

  const favorites = getFavorites();

  if (!favorites.length) {
    list.innerHTML = "<li style='color:#aaa; padding:8px 0;'>No favorite lessons yet.</li>";
    return;
  }

  list.innerHTML = favorites
    .map((game) => `
      <li style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
        <a class="favorite-item" href="${game.href}" target="_blank" style="flex:1;">${game.title}</a>
        <button class="remove-favorite-btn" data-href="${game.href}" style="
          background:#ff4d4d;
          color:white;
          border:none;
          border-radius:6px;
          padding:6px 10px;
          cursor:pointer;
        ">Remove</button>
      </li>
    `)
    .join("");

  document.querySelectorAll(".favorite-item").forEach((link, index) => {
    link.addEventListener("click", (event) => {
      const game = favorites[index];
      if (!findFavoriteGame(game)) return;

      event.preventDefault();
      focusFavoriteGame(game);
    });
  });

  document.querySelectorAll(".remove-favorite-btn").forEach(button => {
    button.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      removeFavoriteByHref(button.dataset.href);
    });
  });
}





