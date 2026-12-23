# GoToWild · Adventure travel

I redesigned a Lithuanian adventure travel agency’s website and built its content management system. A guide can write a trip itinerary once, then publish new departure dates as groups fill up.

![GoToWild home page with a mountain landscape and navigation](home.jpg)

**My role** · Independent freelance developer, from interface design through implementation and maintenance  
**Full application** · React, TypeScript, Vite, Tailwind CSS, Express and PostgreSQL

## One trip, several departures

A yoga retreat in Tuscany might run in May and again in September. The photos and itinerary belong to the retreat. Dates and availability belong to each departure. Separating them lets the agency cancel one group without taking down the entire trip page.

![Tuscany retreat page showing the itinerary introduction and photo gallery](tuscany.jpg)

*Local development preview of the retreat layout.*

## Explore the code

This public edition contains the scheduling and publishing logic from the client application. It runs without a database or agency account.

- [Publishing and calendar rules](cms.ts) validate trip details, copy a draft into a published snapshot and group eligible departures by month.
- [Display order](experienceOrder.ts) lets editors move trips up or down and resolves ties consistently.
- [Four examples](departures.test.mjs) cover draft edits, cancelled trips, duplicate dates and manual ordering.

Run the examples with Node.js 24 from the repository root.

```sh
node departures.test.mjs
```
