/* IHateChemistry — единая публичная конфигурация.
   Сейчас подключён счётчик Яндекс Метрики 115114074.
   Чтобы отключить статистику, оставьте yandexMetrikaId пустой строкой:
   скрипт Метрики не загрузится, сетевых запросов к ней не будет. */
window.CHEM_CONFIG = Object.assign(
  {
    yandexMetrikaId: '115114074'
  },
  window.CHEM_CONFIG && typeof window.CHEM_CONFIG === 'object' ? window.CHEM_CONFIG : {}
);
