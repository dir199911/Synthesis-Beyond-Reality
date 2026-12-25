ItemEvents.rightClicked('kubejs:energizing_rod_bundle', event => {
  if (event.level.isClientSide()) return
  const player = event.player
  if (!player || event.item.isEmpty()) return
  const bundleItem = event.item.getItem()
  if (!player.isCreative()) event.item.shrink(1)
  for (let i = 0; i < 3; i++) player.give(Item.of('powah:energizing_rod_starter', 1))
  player.addItemCooldown(bundleItem, 4)
  player.swing(event.hand, true)
  player.setStatusMessage(Text.literal('Комплект распакован: 3× Начальный зарядоотвод').aqua())
  event.cancel()
})
