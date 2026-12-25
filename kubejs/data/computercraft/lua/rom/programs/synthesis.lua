-- Synthesis / CC:Tweaked. Passive panel. No remote commands, no redstone writes.
-- PC front faces the operator. Left = run, right = inhibit, back = buffer.
local relevant = {
  redstone = true,
  monitor_resize = true,
  peripheral = true,
  peripheral_detach = true,
  term_resize = true
}

local function read()
  local run = redstone.getInput("left")
  local lock = redstone.getInput("right")
  local level = redstone.getAnalogInput("back")
  local state
  if lock and run then state = "CONFLICT"
  elseif lock then state = "LOCK"
  elseif run then state = "RUN"
  else state = "IDLE" end
  return {state, "L:" .. (run and "1" or "0"), "R:" .. (lock and "1" or "0"), "B:" .. level .. "/15"}
end

local function draw(screen, rows)
  local w, h = screen.getSize()
  screen.clear()
  if h < 4 then rows = {rows[1], rows[4]} end
  for y = 1, math.min(h, #rows) do
    screen.setCursorPos(1, y)
    screen.write(rows[y]:sub(1, w))
  end
end

local function refresh()
  local rows = read()
  draw(term, rows)
  if peripheral.hasType("top", "monitor") then
    local screen = peripheral.wrap("top")
    if screen then
      screen.setTextScale(0.5)
      draw(screen, rows)
    end
  end
end

refresh()
while true do
  local event, arg = os.pullEvent()
  if event == "char" and arg == "q" then break end
  if relevant[event] then refresh() end
end
term.clear()
term.setCursorPos(1, 1)
