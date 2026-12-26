import {
  Enums,
  LengthTool,
  PanTool,
  StackScrollTool,
  ToolGroupManager,
  WindowLevelTool,
  ZoomTool,
} from '@cornerstonejs/tools'

const { MouseBindings } = Enums
export const viewerTools = [WindowLevelTool, LengthTool, PanTool, ZoomTool, StackScrollTool]
export const leftButtonTools = [
  { name: WindowLevelTool.toolName, label: 'Window level' },
  { name: LengthTool.toolName, label: 'Length' },
]

export function bindTools(id: string) {
  const group = ToolGroupManager.createToolGroup(id)!
  for (const tool of viewerTools) group.addTool(tool.toolName)
  group.setToolPassive(LengthTool.toolName)
  const bind = (name: string, mouseButton: Enums.MouseBindings) =>
    group.setToolActive(name, { bindings: [{ mouseButton }] })
  bind(WindowLevelTool.toolName, MouseBindings.Primary)
  bind(PanTool.toolName, MouseBindings.Auxiliary)
  bind(ZoomTool.toolName, MouseBindings.Secondary)
  bind(StackScrollTool.toolName, MouseBindings.Wheel)
  group.addViewport(id, id)
}

export function selectTool(id: string, previous: string, next: string) {
  const group = ToolGroupManager.getToolGroup(id)!
  group.setToolPassive(previous)
  group.setToolActive(next, { bindings: [{ mouseButton: MouseBindings.Primary }] })
}
