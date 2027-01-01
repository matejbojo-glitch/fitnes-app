import { drawn, recipeArt } from './recipe-art'

/** Prvo ujemanje z imenom jedi obvelja; opis risbe bere recipe-art.ts. */
const ART: [RegExp, string][] = [
  [/^testenine s puranom in parad/i, 'bowl #cf5a3c penne meat penne onion penne meat'], [/^testenine s piščancem in papr/i, 'bowl #e58a4a penne grill pepper penne pepper'],
  [/^testenine s puranom in gob/i, 'bowl #efdcae penne meat mush penne mush'], [/^testenine s piščancem in špin/i, 'bowl #efdcae penne grill leaf penne tomato leaf'],
  [/kuhana jajca/i, 'plate eggsf cottagef tomatoes toastt'], [/kosmiči z borovnicami/i, 'bowl #ead6ad blue oat oat blue oat +egg'], [/^tunina solata$/i, 'bowl #a9c76b lettuce tuna tomato lettuce tuna'],
  [/^skuta z zelenjavo$/i, 'trio cottagef pepperf cucf'], [/^zelenjavna omleta$/i, 'trio omelv mushf pepperf'], [/^dimljen losos/i, 'trio smoked cottagef cucf'],
  [/^brokolijeva juha z jogurtom$/i, 'soup #93b65c leaf'], [/^korenčkova juha s šunko/i, 'soup #ea9439 hamb leaf'],
  [/ovsen|kosmič/i, 'bowl #ead6ad banana oat raisin oat banana raisin oat +yog'], [/fižolova enolon/i, 'bowl #b4492d bean meat carrot bean potato'], [/lečin/i, 'bowl #98683b lentil meat carrot lentil potato lentil'],
  [/čili/i, 'bowl #a53c25 beef bean corn bean beef +rice'], [/obara/i, 'bowl #ecd493 meat carrot potato meat herb'], [/rižota/i, 'bowl #f3e6c6 grain mush grain meat grain parm'],
  [/golaž/i, 'trio stew:#8f3a1e:beef,pepper,beef,onion pol salf'], [/curry/i, 'trio stew:#e9a72f:grill,pepper,meat,leaf rice spinf'], [/trakci/i, 'trio stew:#8a4a2a:strip,onion,strip,carrot rice pepperf'],
  [/goveji zrezek/i, 'trio steakf potatoes beetf'], [/oslič/i, 'trio whitef potatoes chardf'], [/postrv/i, 'trio troutf potatoes radicf'],
  [/tortilj.*losos/i, 'parcel salmonbit cream cucumber salmonbit'], [/tortilj/i, 'parcel grill pepper cream bean'], [/losos/i, 'trio salmonf potatoes spinf'],
  [/pečen piščanec/i, 'trio chickf potatoes caulif'], [/piščanec.*testenin/i, 'trio chickf pastaf tomatoes'], [/piščanec z riž/i, 'trio chickf rice brocf'],
  [/puran s por/i, 'trio turkf pastaf leekf'], [/puranji file/i, 'trio turkf rice carrotf'], [/puranji zrezek/i, 'trio turkf potatoes salf'], [/puran z zelenjavo/i, 'skillet meat pepper caul meat pepper'],
  [/riževa solata/i, 'bowl #fbf6e8 grain meat pepper corn grain cucumber'], [/čičerik/i, 'bowl #a9c76b lettuce chick feta tomato chick cucumber hamb'], [/testeninska/i, 'bowl #f1dca6 penne tuna tomato olive penne corn'],
  [/testenin.*mes/i, 'ragu'], [/tunin/i, 'bowl #a9c76b lettuce tuna bean tomato onion tuna'], [/piščančja solata/i, 'bowl #a9c76b lettuce grill tomato cucumber grill'],
  [/brokolijeva/i, 'soup #93b65c crou leaf +egg'], [/korenčkova/i, 'soup #ea9439 leaf +toast'], [/mocarel/i, 'trio mozz hams salf'], [/skuta z zelenjavo/i, 'plate cottagef cucf pepperf toastt'], [/omlet/i, 'trio omelv mushf toastt'],
  [/sendvič.*piščan/i, 'plate sandw:#dca058 orangef'], [/sendvič/i, 'plate sandw:#f0a3a0 applef'], [/jogurt.*vaflj/i, 'trio yogf cakesf pearf'], [/šunka.*jabolk/i, 'trio hams toastt applef'],
  [/jogurt.*jabolk/i, 'bowl #fffdf8 apple nut apple'], [/jogurt.*jagod/i, 'bowl #fffdf8 rasp blue rasp nut'], [/skuta s hruš/i, 'bowl #fffdf8 pear nut pear'],
]
export const dishArt = (dish?: string) => { const pic = dish && ART.find(a => a[0].test(dish))?.[1]; return dish && (recipeArt(dish) ?? (pic ? drawn(pic) : undefined)) }
export const DishPic = ({ art, s = 58 }: { art: string; s?: number }) => {
  // Slika namesto vrisanega SVG: podrobne risbe imajo veliko delov, zato bi sicer upočasnile telefon.
  return <img className="dishpic" alt="" width={s} height={s} loading="lazy" decoding="async" src={`data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256">${art}</svg>`)}`} />
}
