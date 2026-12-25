// RFTools Dimensions 12.1.1 without RFTools Utility. No commands or terrain edits.
// Only the owner (or a teammate in the same FTB Teams party) can use a completed, powered builder as a departure point.
ItemEvents.rightClicked('kubejs:survey_key', event => {
  const level = event.level
  if (level.isClientSide()) return
  const p = event.player
  const msg = text => p.tell(text)
  if (p.isPassenger() || p.isVehicle()) return msg('Сначала спешись и отпусти пассажиров.')
  const server = event.server
  const home = server.overworld()
  const origin = p.blockPosition().below()
  const data = p.getPersistentData()
  const base = 'synthesis_survey_'
  const state = (world, pos) => world.getBlockState(pos)
  const name = (world, pos) => String(world.getBlock(pos.getX(), pos.getY(), pos.getZ()).id)
  const clear = (world, pos) => world.getWorldBorder().isWithinBounds(pos) &&
    state(world, pos.above()).isAir() && state(world, pos.above(2)).isAir()
  const worldId = w => String(w.getDimension())
  const canUse = owner => {
    if (!owner) return false
    if (owner.equals(p.getUUID())) return true
    try {
      const api = Java.loadClass('dev.ftb.mods.ftbteams.api.FTBTeamsAPI').api()
      return api.isManagerLoaded() && api.getManager().arePlayersInSameTeam(owner, p.getUUID())
    } catch (e) {
      return false
    }
  }
  const move = (world, pos) => {
    p.teleportToLevel(world, pos.getX()+0.5, pos.getY()+1, pos.getZ()+0.5, p.getYRot(), 0)
    if (worldId(p.serverLevel()) !== worldId(world)) return false
    p.setDeltaMovement(0,0,0)
    p.fallDistance = 0
    p.addItemCooldown(event.item.getItem(), 40)
    return true
  }
  if (worldId(level) !== 'minecraft:overworld') {
    if (data.getString(base+'to') !== worldId(level)) return msg('Для этого мира нет обратного адреса. Ключ работает только на своём маршруте.')
    const pos = home.getBlock(data.getInt(base+'x'), data.getInt(base+'y'), data.getInt(base+'z')).getPos()
    if (name(home,pos) !== 'rftoolsdim:dimension_builder' || !clear(home,pos)) return msg('Домашняя площадка недоступна. Освободи два блока над строителем или воспользуйся резервным выходом.')
    if (move(home,pos)) data.remove(base+'to')
    return
  }
  if (name(level,origin) !== 'rftoolsdim:dimension_builder') return msg('Встань сверху на свой строитель измерений в обычном мире и используй ключ в воздух.')
  const builder = level.getBlockEntity(origin)
  const tab = builder && builder.hasTab()
  if (!tab || !tab.dimension().isPresent()) return msg('Оставь готовую привязанную карту в строителе.')
  const id = tab.dimension().get()
  const Manager = Java.loadClass('mcjty.rftoolsdim.dimension.data.PersistantDimensionManager')
  const info = Manager.get(level).getData(id)
  if (!info || !canUse(info.getOwner())) return msg('Переход открывает владелец созданного измерения или участник его команды FTB Teams.')
  if (info.getEnergy() <= 0) return msg('Нет энергии для измерения. Заряди его через строитель.')
  const target = server.getLevel(id)
  if (!target || worldId(target) !== String(id)) return msg('Мир ещё не доступен. Дождись завершения постройки.')
  // The RFTools spawn hut/platform occupies x,z 3..13 of chunk (0,0).
  // Locate the original floor near the center, never place blocks or clear an occupied cell.
  const floor = target.getMinBuildHeight()
  const ceiling = target.getMaxBuildHeight()-3
  const cols = [[7,8],[9,8],[8,7],[8,9],[7,7],[9,9],[6,8],[10,8]]
  target.getChunk(0,0)
  for (let n=0; n<cols.length; n++) {
    for (let y=floor; y<=ceiling; y++) {
      const pos = target.getBlock(cols[n][0],y,cols[n][1]).getPos()
      if (state(target,pos).isAir()) continue
      if (name(target,pos) !== 'rftoolsdim:dimensional_blank_block' || !clear(target,pos)) continue
      data.putInt(base+'x',origin.getX())
      data.putInt(base+'y',origin.getY())
      data.putInt(base+'z',origin.getZ())
      data.putString(base+'to',String(id))
      if (move(target,pos)) msg('Для возвращения снова используй ключ в воздух.')
      else data.remove(base+'to')
      return
    }
  }
  msg('Свободное место на штатной площадке не найдено. Переход отменён.')
})
