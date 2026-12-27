# Image attribution register

Generated from `tools/dish-photos.json`, the record kept when these photographs were sourced. It repeats what that record says and adds nothing: licences were read from the source pages at sourcing time and have not been re-verified here, and this is not legal advice.

## Update, 28 Dec 2026

The owner supplied a picture of every dish on both live menus (91), and those are what the menus now show (`packages/media/menu`, built by `tools/menu-photos.py`). They were made with Gemini, so they are not in this register. Of the stock photographs described below, 14 remain in `packages/media/dishes` as the fallback for a dish added later without a picture, and 5 more remain only as larger copies in `packages/media/hero`. The register lists those 19; the figures in the sections below describe the earlier set of 80 and are kept as the record of that check.

## Summary

- 80 dish photographs in `packages/media/dishes`: 51 CC BY, 25 CC BY-SA, 4 CC0.
- 76 of them (CC BY and CC BY-SA) require credit to the creator and a link to the licence. CC BY-SA also places conditions on adapted versions, and these files were resized and re-encoded for the site.
- The site currently shows no credits, because the Photo credits link was removed at the owner's choice (AUDIT-REPORT.md section 3).
- The café photographs in `packages/media/cafes` are the owner's own, taken on campus on 16 Sep 2026 (`packages/media/photos.js`). They are not in this register. Taking a photo does not by itself settle a café's or a person's permission, so confirm that with each café.

## Licences re-checked on 2 Nov 2026

Each source page was fetched and the licence it states was compared with this record. No credit was added or changed.

- **78 of 80 match:** the source page states the recorded licence and version.
- **2 could not be read:** `green-tea` and `softy-vanilla`, both recorded as CC0 on rawpixel.com. The site answers automated requests with HTTP 403, so a person has to open those two pages. Nothing was found that contradicts the record.
- **A licence on the page today is not proof of the rights chain:** an uploader can mislabel a photograph or change the licence later. This check says the record is accurate, not that the photographs are cleared.

## The open decision

This cannot be finished in code, because it needs a decision and permission from people:

1. **Best: replace them.** Use photographs each café supplies with written permission, and record that permission here.
2. **Or: show credits again.** `git revert 849d485` restores the footer link and the credits sheet exactly as they were, which you removed on purpose on 26 Oct 2026, so this was not reversed for you. It gives the 76 photos their credit. Ask a lawyer about the BY-SA adaptation condition.
3. **Until then:** the 76 photographs are displayed without the credit their licences ask for. Nothing was replaced in this work, because no authorised replacement images exist yet.

## Register

| Key | Licence | Creator | Title | Source |
|---|---|---|---|---|
| cold-coffee | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | Krabiman | Ice coffee | [source](https://www.flickr.com/photos/40220273@N05/3723734332) |
| fries | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | Richard Allaway | Chips / French Fries / Frites / Pommes / Sglodion / Patatas Fritas | [source](https://www.flickr.com/photos/16287002@N00/7433812616) |
| fries-cheese | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | CarbonNYC [in SF!] | Cheese Fries | [source](https://www.flickr.com/photos/15923063@N00/478864756) |
| green-tea | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |  | Free hot green tea cup | [source](https://www.rawpixel.com/image/5915419/image-public-domain-leaf-green) |
| hotdog | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | TheCulinaryGeek | Hot Dog with Fries | [source](https://www.flickr.com/photos/72949902@N00/5076896494) |
| hotdog-veg | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | Geoff Peters 604 | Veggie Hot Dog in Vancouver | [source](https://www.flickr.com/photos/54359128@N00/5201229576) |
| masala-chai | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | karaemurphy | Masala Chai tea from Samovar | [source](https://www.flickr.com/photos/21222022@N03/4700888947) |
| noodles-chicken | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) | inazakira | Maggi Noodles Perencah Kari (Curry Flavour) with Chicken | [source](https://www.flickr.com/photos/47573122@N05/5061638790) |
| noodles-masala | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) | Devika_smile | Hostel staple food | [source](https://www.flickr.com/photos/75531279@N05/8409609300) |
| pasta-chicken | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) | hildgrim | Chicken pasta with mango chutney | [source](https://www.flickr.com/photos/22870477@N04/4166323334) |
| pasta-corn | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) | stu_spivack | corn pasta | [source](https://www.flickr.com/photos/35034346243@N01/3798907551) |
| pasta-red | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | markhillary | Penne all' arrabbiata ☺️👍 #penne #pasta #massa #allarrabbiata #serranegra #saopaulo | [source](https://www.flickr.com/photos/56087830@N00/30055605121) |
| sandwich-chicken | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) | ginnerobot | buffalo chicken sandwich | [source](https://www.flickr.com/photos/78011127@N00/2865868577) |
| sandwich-grilled-cheese | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | PersonalCreations.com | Grilled cheese sandwich with sweet potato puree on a wood table next to a personalized lunch bag | [source](https://www.flickr.com/photos/127294011@N07/16038437228) |
| sandwich-veg | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) | [puamelia] | holiday saturday brunch / cheese and vegetable sandwich | [source](https://www.flickr.com/photos/26226522@N08/2973296243) |
| sandwich-veg-grilled | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | sylvar | Vegetable sandwich at That Deli! in Lake Mary, FL | [source](https://www.flickr.com/photos/44124401501@N01/8483492667) |
| wrap-chicken-tandoori | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | Gary Soup | Chicken Tikka Masala Kati Roll from Kasa Indian Truck at Off the Grid:Upper Haight | [source](https://www.flickr.com/photos/87117631@N00/5938662189) |
| wrap-paneer | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | SaucyGlo | Falafel wrap | [source](https://www.flickr.com/photos/67238971@N04/6299900803) |
| wrap-veg | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | Vegan Feast Catering | Veggie Wrap with Eggplant Dip | [source](https://www.flickr.com/photos/25128194@N02/3309868881) |
