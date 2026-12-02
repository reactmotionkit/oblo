/*
 * OBLO: every word on the page, the coffees, the plans, the grinds and the questions.
 * Price logic: single bag €14; quarter €13 a delivery; half €12; whole €22 for two
 * bags (€11 each). "let the wheel pick" replaces the coffee's name in the order line.
 */

export type Shape = "circle" | "half" | "quarter" | "arch"
export type CoffeeId = "dawn" | "plaza" | "dash" | "night"
export type PlanId = "quarter" | "half" | "whole"
export type GrindId = "whole" | "filter" | "espresso" | "moka"

export interface Coffee {
  id: CoffeeId
  name: string
  colour: "pack1" | "light" | "pack2" | "pack3"
  origin: string
  /** lowercase origin for the label ring */
  ring: string
  notes: readonly [string, string, string]
  totem: readonly [Shape, Shape, Shape]
  text: string
  price: string
  button: string
}

export interface Plan {
  id: PlanId
  name: string
  price: number
  /** how the order line says it */
  rhythm: string
  lead: string
  text: string
}

/** how a price is written everywhere on the page */
export const money = (n: number) => `€${n}`

export const site = {
  title: "Oblo: coffee that comes round",
  description:
    "Specialty coffee by subscription. Roasted on Monday, at your door by Friday, round again in two weeks or four.",
  brand: "oblo",
} as const

export const nav = {
  links: [
    { shape: "circle", label: "coffees", href: "#coffees" },
    { shape: "half", label: "how it turns", href: "#trip" },
    { shape: "quarter", label: "plans", href: "#plans" },
    { shape: "arch", label: "questions", href: "#questions" },
  ] as const satisfies readonly { shape: Shape; label: string; href: string }[],
  cta: "start the wheel",
  ctaHref: "#order",
  menuOpen: "open the menu",
  menuClose: "close the menu",
  menuLabel: "Menu",
  mainLabel: "Main",
  footerLabel: "Footer",
  topLabel: (brand: string) => `${brand}, back to the top`,
} as const

export const hero = {
  headline: ["coffee that", "comes round."],
  headlinePhone: ["coffee", "that", "comes", "round."],
  body: "Specialty coffee, roasted on Monday, at your door by Friday, round again in two weeks or four.",
  button: "choose your coffee",
  buttonHref: "#coffees",
  rim: "roasted on monday · posted on tuesday · round again soon · ",
} as const

export const coffees: readonly [Coffee, ...Coffee[]] = [
  {
    id: "dawn",
    name: "dawn",
    colour: "pack1",
    origin: "Ethiopia, Guji",
    ring: "ethiopia guji",
    notes: ["jasmine", "peach", "bergamot"],
    totem: ["circle", "half", "quarter"],
    text: "Ethiopia, Guji. Washed, roasted light. Jasmine first, then peach, then bergamot as it cools. Best as a filter.",
    price: "€14 for 250 g",
    button: "send me dawn",
  },
  {
    id: "plaza",
    name: "plaza",
    colour: "light",
    origin: "Colombia, Huila",
    ring: "colombia huila",
    notes: ["red apple", "caramel", "cocoa"],
    totem: ["half", "circle", "arch"],
    text: "Colombia, Huila. Washed, roasted medium. Red apple, caramel, cocoa. The everyday one, good in anything.",
    price: "€14 for 250 g",
    button: "send me plaza",
  },
  {
    id: "dash",
    name: "dash",
    colour: "pack2",
    origin: "Kenya, Nyeri",
    ring: "kenya nyeri",
    notes: ["blackcurrant", "grapefruit", "brown sugar"],
    totem: ["quarter", "circle", "half"],
    text: "Kenya, Nyeri. Washed, roasted light. Blackcurrant, pink grapefruit, brown sugar. Bright and quick.",
    price: "€14 for 250 g",
    button: "send me dash",
  },
  {
    id: "night",
    name: "night",
    colour: "pack3",
    origin: "Brazil, Cerrado",
    ring: "brazil cerrado",
    notes: ["hazelnut", "milk choc", "soft finish"],
    totem: ["circle", "circle", "half"],
    text: "Brazil, Cerrado. Natural, roasted a little darker. Hazelnut, milk chocolate, a soft finish. For espresso, and for the evening.",
    price: "€14 for 250 g",
    button: "send me night",
  },
] as const

export const coffeesPart = {
  headline: ["four ways", "round."],
  aside: "Pick one and keep it, or let the wheel turn and get a different one each time.",
  planNote: "From €11 a bag on a plan.",
  wheel: "or let the wheel pick: a different coffee each time",
  wheelOrder: "a different coffee each time",
  pickLabel: "choose a coffee",
  buttonHref: "#plans",
} as const

export const trip = {
  headline: ["four days", "from roaster", "to door."],
  cart: "fragile, sort of",
  captions: {
    farms: {
      day: "The farms.",
      text: "Four coffees from four farms, bought fresh at each harvest.",
    },
    monday: {
      day: "Monday.",
      text: "We roast what was ordered that week. Nothing waits on a shelf.",
    },
    tuesday: { day: "Tuesday.", text: "Sealed, stamped with the roast date, posted." },
    friday: { day: "Friday.", text: "At your door, four days old, right when it tastes best." },
  },
} as const

export const plans: readonly Plan[] = [
  {
    id: "quarter",
    name: "quarter",
    price: 13,
    rhythm: "one bag every four weeks",
    lead: "One bag every four weeks.",
    text: "About four cups a week, for the slow weekend filter. €13 a bag, around 80 cents a cup.",
  },
  {
    id: "half",
    name: "half",
    price: 12,
    rhythm: "one bag every two weeks",
    lead: "One bag every two weeks.",
    text: "A cup a day, give or take. €12 a bag, around 75 cents a cup.",
  },
  {
    id: "whole",
    name: "whole",
    price: 22,
    rhythm: "two bags every two weeks",
    lead: "Two bags every two weeks.",
    text: "The same coffee or two different ones. Two cups a day, or two people. €11 a bag, around 70 cents a cup.",
  },
] as const

export const grinds: readonly { id: GrindId; shape: Shape; label: string; order: string }[] = [
  { id: "whole", shape: "circle", label: "whole bean", order: "whole bean" },
  { id: "filter", shape: "half", label: "filter", order: "ground for filter" },
  { id: "espresso", shape: "quarter", label: "espresso", order: "ground for espresso" },
  { id: "moka", shape: "arch", label: "moka", order: "ground for moka" },
] as const

export const plansPart = {
  headline: ["how often should", "it come round?"],
  headlinePhone: ["how often", "should it", "come round?"],
  body: "Every plan costs less per bag than buying one at a time, and postage is on us. Stop the wheel whenever you like. It starts again when you do.",
  small: "A 250 g bag makes about 16 cups. A single bag without a plan is €14.",
  planLabel: "choose how often",
  grindLabel: "choose the grind",
  orderTail: "a delivery, postage included.",
  button: "start the wheel",
  /** where "start the wheel" goes with the order: a fragment stays on the page; a path (your checkout)
   *  gets the order as ?coffee=&plan=&grind= (the wheel replaces the coffee) */
  startPath: "#plans",
  wheelParam: "wheel",
  /** the plan shape's accessible name */
  planName: (p: Plan) => `${p.name}, ${money(p.price)} a delivery. ${p.lead}`,
} as const

export const faqPart = {
  headline: ["six things people ask", "before they start."],
  headlinePhone: ["six things", "people ask before", "they start."],
  bowl: "refills itself every two weeks · ",
  items: [
    {
      q: "When does it arrive?",
      a: "We roast on Monday and post on Tuesday. Most of Europe has it by Friday. You get a tracking link the moment it leaves, and postage is included in every plan.",
    },
    {
      q: "Can I pause or skip a delivery?",
      a: "Yes, from your account, up to the Sunday before roast day. Skip one round, pause for as long as you like, start again with one tap.",
    },
    {
      q: "Whole bean or ground?",
      a: "Whole bean keeps longest, so that is what we send unless you say otherwise. We also grind for filter, espresso or moka on roast day. You can change it before any delivery.",
    },
    {
      q: "How fresh is it?",
      a: "Every bag is roasted to order and carries its roast date. It reaches you about four days old and tastes best from day five to week five. Keep the bag closed and out of the sun.",
    },
    {
      q: "Can I change the coffee or the plan?",
      a: "Any time before the Sunday cut-off. Swap dawn for night, go from half to whole, or let the wheel pick a different coffee each round.",
    },
    {
      q: "How do I cancel?",
      a: "In your account, in two taps. There is no minimum and no fee, and nobody will write to ask why. Whatever is already roasted for you still ships.",
    },
  ],
} as const

export const closing = {
  headline: ["see you", "round."],
  headlinePhone: ["see", "you", "round."],
  body: "Pick a coffee, pick a rhythm. We roast it on Monday and it keeps coming round until you say stop.",
  button: "start the wheel",
  buttonHref: "#order",
  buttonHrefPhone: "#order-m",
  footerLine: "Specialty coffee by subscription. Roasted on Monday.",
  noteLabel: "A short note when a new coffee comes in.",
  notePlaceholder: "you@example.com",
  noteSend: "send",
  noteDone: "noted. see you monday.",
  copyright: "© 2026 Oblo coffee roasters",
  links: [
    { label: "hello@oblo.example", href: "mailto:hello@oblo.example" },
    { label: "Instagram", href: "#" },
    { label: "Postage and returns", href: "#" },
    { label: "Terms", href: "#" },
    { label: "Privacy", href: "#" },
  ],
} as const
