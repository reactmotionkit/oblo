# Oblo

A one-page Next.js site for a coffee roastery that sells by subscription, built from circles and
halves like a box of wooden toys. Free and MIT licensed, by [React MotionKit](https://reactmotionkit.com?utm_source=github&utm_medium=readme&utm_campaign=lancio-dic).

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Freactmotionkit%2Foblo&project-name=oblo&repository-name=oblo)

**Demo:** https://oblo-template.vercel.app

![Oblo hero: a giant circle, the headline and a coffee pack on the table](https://reactmotionkit.com/oss/oblo.png)

## Stack

Next.js 16 (App Router, server components by default), React 19, Tailwind CSS v4 and
[Motion](https://motion.dev). No backend, no environment variables: it deploys as is.

## Run it

Node 22 or later and pnpm (npm and yarn work too).

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # production build
pnpm lint       # ESLint
pnpm typecheck  # TypeScript
```

## Where things live

- `content.ts`: every word on the page.
- `styles/tokens.ts`: colours, sizes, depth and motion numbers (the only place they live).
- `styles/tokens.css`: the same colours as CSS variables, font stacks and easings.
- `app/`: the page, the layout and global styles.
- `components/`: one file per part of the page (hero, coffees, trip, plans, questions, closing).
- `fonts/`: the font files and their licenses.

## Parts

- `#top` Hero: A giant circle rolls in with the headline, a pack on the table and the first button.
- `#coffees` The coffees: Four packs stand up on a hill; pick one to read its notes, origin and price.
- `#trip` How it turns: A drawn landscape: the cart rides from the roaster to the door as you scroll.
- `#plans` Plans: Three plan shapes, a grind picker and an order line that sums it up.
- `#questions` Questions: Six answers in an accordion beside a cup that steams.
- `#closing` Closing and footer: The last call to start, a moon on its rim, a night street and the footer.

Motion respects `prefers-reduced-motion`; every control works with the keyboard.

## More templates

Oblo is the free template of React MotionKit. The other templates and the Pro components are on
[reactmotionkit.com](https://reactmotionkit.com/pricing?utm_source=github&utm_medium=readme&utm_campaign=lancio-dic).

## License

[MIT](LICENSE). The fonts in `fonts/` are under the SIL Open Font License 1.1.
