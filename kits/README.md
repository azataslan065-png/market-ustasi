# Ortak oyun varlıkları (AZAT'ın tüm oyunları için)

Kenney (CC0, kredi gerekmez) — ham paketler bu klasörde:
- kenney_city-kit-commercial.zip (binalar, gökdelenler, tabela/şemsiye detayları)
- kenney_city-kit-industrial.zip (fabrika, baca, tank, konteyner, su kulesi, yel değirmeni, güneş paneli)
- kenney_city-kit-suburban.zip (evler, ağaç, çit, patika)
- kenney_city-kit-roads.zip (yol karoları, lamba, tabela, koni, bariyer, direk)
- kenney_car-kit.zip (araçlar: sedan, suv, taksi, polis, van, kamyon, traktör...)
Yarış kiti bilinçli olarak alınmadı.

Kullanım: `tools/citypack.py [koy|insaat] <çıktı.js>` → seçili modelleri sıkıştırıp `city_data.js` üretir (`const CITY_B64`).
Oyunda: `tools/kcity_loader.js` (loadCity, placeS, placeBld) + city_data.js dahil edilir; `await loadCity()` sonrası `placeBld('c/building-c',x,z,genişlik,rotY)` / `placeS('v/taxi',x,z,ölçek,rotY)`.
Model adı öneki: c=ticari, i=sanayi, s=banliyö, r=yollar, v=araçlar. Ön yüz +Z. Araç ölçeği ~1.6, araçlar +X'e gitmek için rotY=π/2.
İnsan modeli: "man sitting" — Ace-of_spades, CC-BY-4.0 (kredi gerekli); işlenmiş hali src/char_data.js, üretici tools/charprep.py (özgün zip gerekir), yükleyici src/mu0.js (makePerson, personMove, personSit).
