StartupEvents.registry('item', event => {
  event.create('kubejs:distribution_frame').displayName('Распределительная рама')
  event.create('kubejs:resonant_lens').displayName('Резонансная линза')
  event.create('kubejs:energizing_rod_bundle').displayName('Комплект начальных зарядоотводов').maxStackSize(16)
})
