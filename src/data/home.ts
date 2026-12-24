// What the server will send for the home screen. For now it is sample data in this file.
export type Kind = 'Pho' | 'Jollof' | 'Sushi' | 'Ramen' | 'Udon' | 'Rice noodle';
export type HeroSlide = { title: string; subtitle: string; art: 'pho' | 'jollof' | 'sushi'; kind: Kind; color: string };
export type Shop = { name: string; kind: Kind; min: number; color: string };
export type Dish = { id: string; name: string; kind: Kind; shop: string; price: number; broth: string; top: string };

export type Section =
  | { id: string; component: 'hero.rotate'; seconds: number; slides: HeroSlide[] }
  | { id: string; component: 'rail.filter'; title: string; kinds: Kind[] }
  | { id: string; component: 'rail.shop'; title: string; shops: Shop[] }
  | { id: string; component: 'list.dish'; title: string; dishes: Dish[] }
  | { id: string; component: 'info.fee'; title: string };

export const DISHES: Dish[] = [
  { id: 'd1', name: 'Rare beef pho', kind: 'Pho', shop: 'Little Lantern', price: 14.5, broth: '#c98544', top: '#b5524a' },
  { id: 'd7', name: 'Jollof rice', kind: 'Jollof', shop: 'Red Pot Kitchen', price: 15, broth: '#e2602a', top: '#f6c453' },
  { id: 'd8', name: 'Salmon sushi set', kind: 'Sushi', shop: 'Paper Crane', price: 17, broth: '#54173a', top: '#ff8a5c' },
  { id: 'd2', name: 'Lemongrass chicken pho', kind: 'Pho', shop: 'Little Lantern', price: 13.5, broth: '#e2b85c', top: '#f3e3c0' },
  { id: 'd9', name: 'Jollof with chicken', kind: 'Jollof', shop: 'Red Pot Kitchen', price: 18, broth: '#d14f22', top: '#8a4a22' },
  { id: 'd3', name: 'Black garlic ramen', kind: 'Ramen', shop: 'Broth Department', price: 16, broth: '#8a5a34', top: '#ffcf5a' },
  { id: 'd4', name: 'Chili miso ramen', kind: 'Ramen', shop: 'Broth Department', price: 15.5, broth: '#d9583a', top: '#ffcf5a' },
  { id: 'd5', name: 'Mushroom udon', kind: 'Udon', shop: 'Thick Noodle Club', price: 13, broth: '#a87a4b', top: '#7a5640' },
  { id: 'd6', name: 'Peanut rice noodles', kind: 'Rice noodle', shop: 'Little Lantern', price: 12.5, broth: '#d99a55', top: '#8fce7e' },
];

const SECTIONS: Section[] = [
  {
    id: 'hero', component: 'hero.rotate', seconds: 6,
    slides: [
      { title: 'Pho in minutes', subtitle: 'Hot broth, packed apart from the noodles', art: 'pho', kind: 'Pho', color: '#0d3426' },
      { title: 'Jollof in minutes', subtitle: 'Smoky rice, sweet plantain', art: 'jollof', kind: 'Jollof', color: '#7d2212' },
      { title: 'Sushi in minutes', subtitle: 'Rolled when you order', art: 'sushi', kind: 'Sushi', color: '#54173a' },
    ],
  },
  { id: 'kinds', component: 'rail.filter', title: 'What are you craving?', kinds: ['Pho', 'Jollof', 'Sushi', 'Ramen', 'Udon', 'Rice noodle'] },
  {
    id: 'shops', component: 'rail.shop', title: 'Fastest right now',
    shops: [
      { name: 'Little Lantern', kind: 'Pho', min: 14, color: '#a9e3a4' },
      { name: 'Red Pot Kitchen', kind: 'Jollof', min: 16, color: '#ffb38f' },
      { name: 'Paper Crane', kind: 'Sushi', min: 15, color: '#ff8fae' },
      { name: 'Broth Department', kind: 'Ramen', min: 17, color: '#ffd9a0' },
      { name: 'Thick Noodle Club', kind: 'Udon', min: 21, color: '#a9e3a4' },
    ],
  },
  { id: 'dishes', component: 'list.dish', title: 'Dishes near you', dishes: DISHES },
  { id: 'fee', component: 'info.fee', title: 'Delivery, one flat fee' },
];

// Pretend network wait, so the skeleton has something to cover. Replace the body with a fetch() later.
const FAKE_DELAY_MS = 2600;

export async function getHome(): Promise<Section[]> {
  await new Promise((done) => setTimeout(done, FAKE_DELAY_MS));
  return SECTIONS;
}
