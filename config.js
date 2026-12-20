// ===== EDIT THIS FILE to change your business info, prices, and settings =====
window.SITE = {
  name: "Extra Hands",                       // change to your business name
  phone: "(786) 875-8967",
  email: "annajoymiami1@gmail.com",
  area: "Serving our neighborhood",           // e.g. "Serving Coral Gables"

  // Paste your free Web3Forms access key here (see setup steps)
  web3formsKey: "50c96604-8708-42c2-9437-3504b467101d",

  // Paste your Google Sheet "Publish to web" CSV link here (see setup steps)
  sheetCsvUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSrVquHoLQDXOx_4YpxI4HQ8JbEu3lG-cyp6ArWhy67A0bSd13BoBaLDS9yrgnBlzVRnnTlss6LTJuS/pub?gid=0&single=true&output=csv",

  // Days you're normally available. 0=Sun 1=Mon 2=Tue 3=Wed 4=Thu 5=Fri 6=Sat
  availableWeekdays: [1, 2, 3, 4, 5, 6],
  bookAheadDays: 75,                          // how far ahead people can request

  times: ["Morning (8am – 12pm)", "Afternoon (12 – 5pm)", "Evening (5 – 8pm)", "Flexible"],

  services: [
    { id: "Tutoring",     name: "Tutoring",     price: "$40", unit: "per hour",
      desc: "Patient, one-on-one homework help and study support, right at your kitchen table." },
    { id: "Babysitting",  name: "Babysitting",  price: "$20", unit: "per hour",
      desc: "Caring, attentive supervision with games, snacks, and a calm bedtime routine." },
    { id: "Dog walking",  name: "Dog walking",  price: "$15", unit: "per 30-minute walk",
      desc: "A happy, safe walk with fresh water and a quick update afterward." },
    { id: "Dog washing",  name: "Dog washing",  price: "$25", unit: "per bath",
      tiers: [["Small", "$25"], ["Medium", "$35"], ["Large", "$45"]],
      desc: "A gentle bath, a thorough rinse, and a towel dry. Priced by your dog's size." },
    { id: "Organization", name: "Organization", price: "$25", unit: "per hour",
      desc: "Closets, pantries, playrooms, and garages, sorted into calm, workable systems." },
    { id: "Cleaning",     name: "Cleaning",     price: "$30", unit: "per hour",
      desc: "Careful, tidy cleaning for the rooms and routines that matter most to you." }
  ]
};
