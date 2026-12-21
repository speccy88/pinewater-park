// Pinewater Park • SPDX-License-Identifier: GPL-3.0-only
export const surfaces={
 stone:['Stone','Pierre',12],brick:['Brick','Brique',16],deck:['Boardwalk','Bois',19],
 cobble:['Cobblestone','Pavés',18],gravel:['Gravel','Gravier',8],slate:['Slate','Ardoise',24],
 mosaic:['Mosaic','Mosaïque',30],garden:['Garden','Pas japonais',15],candy:['Candy','Bonbons',21]
};
export function surfaceCost(style){return surfaces[style][2]}
