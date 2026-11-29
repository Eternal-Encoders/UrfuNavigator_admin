export { FloorMap } from './ui/floor-map'
export { FloorGpsMap } from './ui/floor-gps-map'
export { useFloorEditor } from './model/use-floor-editor'
export { isHiddenFloorObject } from './lib/apply-edit'
export { clampDoor } from './lib/door-placement'
export {
  addLinkToPoint,
  alignPathPoints,
  removeLink,
  removeLinkFromPoint,
  setLink,
  shortestPath,
  toggleLink,
} from './lib/graph-links'
export { resolveSelectedObject } from './lib/resolve-selection'
export type { SelectedFloorObject } from './lib/resolve-selection'
export type {
  FloorEditorDraft,
  GraphDraftPatch,
  HiddenFloorObject,
  RoomDraftPatch,
  ServiceDraftPatch,
} from './lib/apply-edit'
export type { GraphSelectModifiers } from './model/use-floor-editor'
