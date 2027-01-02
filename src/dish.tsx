import { PHOTO, photo } from './photos'
import { drawn, recipeArt } from './recipe-art'
import { RECIPES } from './recipes'

/** Prvo ujemanje z imenom jedi obvelja; opis risbe bere recipe-art.ts. */
const ART: [RegExp, string, number][] = [
  [/^testenine s puranom in parad/i, 'bowl #cf5a3c penne meat penne onion penne meat', 30649000], [/^testenine s piščancem in papr/i, 'bowl #e58a4a penne grill pepper penne pepper', 10966230],
  [/^testenine s puranom in gob/i, 'bowl #efdcae penne meat mush penne mush', 19805083], [/^testenine s piščancem in špin/i, 'bowl #efdcae penne grill leaf penne tomato leaf', 27298485],
  [/kuhana jajca/i, 'plate eggsf cottagef tomatoes toastt', 7936686], [/kosmiči z borovnicami/i, 'bowl #ead6ad blue oat oat blue oat +egg', 8108233], [/^tunina solata$/i, 'bowl #a9c76b lettuce tuna tomato lettuce tuna', 28896659],
  [/^skuta z zelenjavo$/i, 'trio cottagef pepperf cucf', 4198142], [/^zelenjavna omleta$/i, 'trio omelv mushf pepperf', 15801901], [/^dimljen losos/i, 'trio smoked cottagef cucf', 28442336],
  [/^brokolijeva juha z jogurtom$/i, 'soup #93b65c leaf', 20004858], [/^korenčkova juha s šunko/i, 'soup #ea9439 hamb leaf', 4451860],
  [/ovsen|kosmič/i, 'bowl #ead6ad banana oat raisin oat banana raisin oat +yog', 30265685], [/fižolova enolon/i, 'bowl #b4492d bean meat carrot bean potato', 19870148], [/lečin/i, 'bowl #98683b lentil meat carrot lentil potato lentil', 28902900],
  [/čili/i, 'bowl #a53c25 beef bean corn bean beef +rice', 15881322], [/obara/i, 'bowl #ecd493 meat carrot potato meat herb', 10338451], [/rižota/i, 'bowl #f3e6c6 grain mush grain meat grain parm', 6406460],
  [/golaž/i, 'trio stew:#8f3a1e:beef,pepper,beef,onion pol salf', 38441087], [/curry/i, 'trio stew:#e9a72f:grill,pepper,meat,leaf rice spinf', 4611425], [/trakci/i, 'trio stew:#8a4a2a:strip,onion,strip,carrot rice pepperf', 26341193],
  [/goveji zrezek/i, 'trio steakf potatoes beetf', 17132183], [/oslič/i, 'trio whitef potatoes chardf', 18663959], [/postrv/i, 'trio troutf potatoes radicf', 19239119],
  [/tortilj.*losos/i, 'parcel salmonbit cream cucumber salmonbit', 33521715], [/tortilj/i, 'parcel grill pepper cream bean', 27668696], [/losos/i, 'trio salmonf potatoes spinf', 20154170],
  [/pečen piščanec/i, 'trio chickf potatoes caulif', 6210947], [/piščanec.*testenin/i, 'trio chickf pastaf tomatoes', 10165780], [/piščanec z riž/i, 'trio chickf rice brocf', 105588],
  [/puran s por/i, 'trio turkf pastaf leekf', 33515064], [/puranji file/i, 'trio turkf rice carrotf', 31960616], [/puranji zrezek/i, 'trio turkf potatoes salf', 19396433], [/puran z zelenjavo/i, 'skillet meat pepper caul meat pepper', 15735597],
  [/riževa solata/i, 'bowl #fbf6e8 grain meat pepper corn grain cucumber', 9218765], [/čičerik/i, 'bowl #a9c76b lettuce chick feta tomato chick cucumber hamb', 37484019], [/testeninska/i, 'bowl #f1dca6 penne tuna tomato olive penne corn', 803963],
  [/testenin.*mes/i, 'ragu', 28575312], [/tunin/i, 'bowl #a9c76b lettuce tuna bean tomato onion tuna', 19572489], [/piščančja solata/i, 'bowl #a9c76b lettuce grill tomato cucumber grill', 31245925],
  [/brokolijeva/i, 'soup #93b65c crou leaf +egg', 19065712], [/korenčkova/i, 'soup #ea9439 leaf +toast', 19063283], [/mocarel/i, 'trio mozz hams salf', 20184723], [/skuta z zelenjavo/i, 'plate cottagef cucf pepperf toastt', 4198018], [/omlet/i, 'trio omelv mushf toastt', 14415378],
  [/sendvič.*piščan/i, 'plate sandw:#dca058 orangef', 5337811], [/sendvič/i, 'plate sandw:#f0a3a0 applef', 40475792], [/jogurt.*vaflj/i, 'trio yogf cakesf pearf', 6103070], [/šunka.*jabolk/i, 'trio hams toastt applef', 17780276],
  [/jogurt.*jabolk/i, 'bowl #fffdf8 apple nut apple', 7994280], [/jogurt.*jagod/i, 'bowl #fffdf8 rasp blue rasp nut', 10421049], [/skuta s hruš/i, 'bowl #fffdf8 pear nut pear', 30648994],
]
/** Fotografija jedi; recept brez nje dobi risbo. */
export const dishArt = (dish?: string) => { if (!dish) return; const r = RECIPES.find(x => x.dish === dish), a = r ? undefined : ART.find(x => x[0].test(dish)); return photo(r ? r.photo ?? PHOTO[dish] : a?.[2]) ?? recipeArt(dish) ?? (a && drawn(a[1])) }
export const DishPic = ({ art, s = 58 }: { art: string; s?: number }) => {
  if (art.endsWith('.webp')) return <img className="dishpic foto" alt="" width={s} height={s} loading="lazy" decoding="async" src={art} />
  // Slika namesto vrisanega SVG: podrobne risbe imajo veliko delov, zato bi sicer upočasnile telefon.
  return <img className="dishpic" alt="" width={s} height={s} loading="lazy" decoding="async" src={`data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256">${art}</svg>`)}`} />
}
