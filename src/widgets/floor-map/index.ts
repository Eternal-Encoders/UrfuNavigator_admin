export { FloorMap } from './ui/floor-map'
export { useFloorEditor } from './model/use-floor-editor'
export { isHiddenFloorObject } from './lib/apply-edit'
export { clampDoor } from './lib/door-placement'
export { resolveSelectedObject } from './lib/resolve-selection'
export type { SelectedFloorObject } from './lib/resolve-selection'
export type {
  FloorEditorDraft,
  GraphDraftPatch,
  HiddenFloorObject,
  RoomDraftPatch,
  ServiceDraftPatch,
} from './lib/apply-edit'
