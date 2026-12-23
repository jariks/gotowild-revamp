# GoToWild

GoToWild runs small-group trips. The same retreat can run several times a year, so the CMS stores the itinerary once and keeps dates and availability on separate departures.

![GoToWild homepage](home.jpg)

## Publishing a trip

An `Experience` holds the description, photos, itinerary, price and group size. [cms.ts](cms.ts) checks these fields before publication and returns the paths of any invalid fields, such as `itinerary[2].photo`. The editor can then point to the exact field that needs fixing.

Publishing takes a deep copy of the draft with `structuredClone`. Editing a day in the itinerary later leaves the published trip intact until the next publish.

![Tuscany retreat page and photo gallery](tuscany.jpg)

## Which dates appear?

The homepage and a direct link use different visibility rules. For example, cancelling a published departure removes it from the calendar while keeping its page accessible to someone who already has the link.

`groupPublicDeparturesByMonth` sorts departures by start date, filters them using the homepage rules and groups the rest by `YYYY-MM`. If the agency only knows the month, the expiry calculation starts from the last day of that month. The calendar uses Vilnius time.

Editors can also move trips up or down independently of departure dates. [experienceOrder.ts](experienceOrder.ts) breaks ties by creation time and ID so the order stays consistent across requests.

## Tests

Run with Node.js 24. The tests cover draft isolation, calendar visibility, duplicate departure dates and manual ordering.

```sh
node departures.test.mjs
```
