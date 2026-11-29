import { useState } from 'react'

import type { ColorSchema } from '@/entities/color-schema'
import { graphPointTypes, type GraphPointType } from '@/shared/api'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/shared/ui'

import type { ColorSchemaDraft, ColorThemeDraft } from '../model/color-schema-draft'

const hexColor = /^#[0-9a-fA-F]{6}$/

type ScalarThemeKey =
  | 'buildingBorder'
  | 'buildingFill'
  | 'buildingBackground'
  | 'roomBorder'
  | 'roomFill'
  | 'roomText'

const scalarFields: { key: ScalarThemeKey; label: string }[] = [
  { key: 'buildingBorder', label: 'Building border' },
  { key: 'buildingFill', label: 'Building fill' },
  { key: 'buildingBackground', label: 'Building background' },
  { key: 'roomBorder', label: 'Room border' },
  { key: 'roomFill', label: 'Room fill' },
  { key: 'roomText', label: 'Room text' },
]

const roomTypeFields = [
  { key: 'roomTypeBorder' as const, label: 'Border' },
  { key: 'roomTypeFill' as const, label: 'Fill' },
  { key: 'roomTypeText' as const, label: 'Text' },
]

const roomTypes = Object.values(graphPointTypes)

interface ColorSchemaDialogProps {
  open: boolean
  mode: 'create' | 'edit'
  draft: ColorSchemaDraft
  saving: boolean
  canSave: boolean
  error: string | null
  onDraftChange: (draft: ColorSchemaDraft) => void
  onOpenChange: (open: boolean) => void
  onSubmit: () => void
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (value: string) => void
}) {
  const pickerValue = hexColor.test(value) ? value : '#000000'

  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          aria-label={`${label} picker`}
          value={pickerValue}
          onChange={(event) => onChange(event.target.value)}
          className="size-9 shrink-0 cursor-pointer rounded-md border border-input bg-transparent p-1"
        />
        <Input
          value={value}
          spellCheck={false}
          placeholder="#000000"
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
    </div>
  )
}

function ThemeFields({
  theme,
  onChange,
}: {
  theme: ColorThemeDraft
  onChange: (theme: ColorThemeDraft) => void
}) {
  const [showRoomTypes, setShowRoomTypes] = useState(false)

  function setScalar(key: ScalarThemeKey, value: string) {
    onChange({ ...theme, [key]: value })
  }

  function setRoomType(
    mapKey: (typeof roomTypeFields)[number]['key'],
    type: GraphPointType,
    value: string,
  ) {
    onChange({
      ...theme,
      [mapKey]: { ...theme[mapKey], [type]: value },
    })
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {scalarFields.map((field) => (
          <ColorField
            key={field.key}
            label={field.label}
            value={theme[field.key]}
            onChange={(value) => setScalar(field.key, value)}
          />
        ))}
      </div>
      <div className="space-y-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-expanded={showRoomTypes}
          onClick={() => setShowRoomTypes((open) => !open)}
        >
          {showRoomTypes ? 'Hide per room type' : 'Per room type'}
        </Button>
        {showRoomTypes ? (
          <div className="space-y-3">
            {roomTypes.map((type) => (
              <div key={type} className="space-y-2 rounded-lg border p-3">
                <p className="font-mono text-xs text-muted-foreground">{type}</p>
                <div className="grid gap-3 sm:grid-cols-3">
                  {roomTypeFields.map((field) => (
                    <ColorField
                      key={field.key}
                      label={field.label}
                      value={theme[field.key][type] ?? ''}
                      onChange={(value) => setRoomType(field.key, type, value)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  )
}

export function ColorSchemaDialog({
  open,
  mode,
  draft,
  saving,
  canSave,
  error,
  onDraftChange,
  onOpenChange,
  onSubmit,
}: ColorSchemaDialogProps) {
  function setTheme(key: 'whiteColorTheme' | 'darkColorTheme', theme: ColorThemeDraft) {
    onDraftChange({ ...draft, [key]: theme })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{mode === 'create' ? 'Add color schema' : 'Edit color schema'}</DialogTitle>
          <DialogDescription>
            Name, accent, and the white and dark theme colors for this building.
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault()
            if (canSave) {
              onSubmit()
            }
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="color-schema-name">Name</Label>
            <Input
              id="color-schema-name"
              value={draft.displayableName}
              onChange={(event) =>
                onDraftChange({ ...draft, displayableName: event.target.value })
              }
            />
          </div>
          <ColorField
            label="Accent"
            value={draft.accentColor}
            onChange={(accentColor) => onDraftChange({ ...draft, accentColor })}
          />
          <Tabs defaultValue="white">
            <TabsList>
              <TabsTrigger type="button" value="white">White theme</TabsTrigger>
              <TabsTrigger type="button" value="dark">Dark theme</TabsTrigger>
            </TabsList>
            <TabsContent value="white" className="pt-4">
              <ThemeFields
                theme={draft.whiteColorTheme}
                onChange={(theme) => setTheme('whiteColorTheme', theme)}
              />
            </TabsContent>
            <TabsContent value="dark" className="pt-4">
              <ThemeFields
                theme={draft.darkColorTheme}
                onChange={(theme) => setTheme('darkColorTheme', theme)}
              />
            </TabsContent>
          </Tabs>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={!canSave}>
              {saving ? 'Saving…' : 'Save'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

interface DeleteColorSchemaDialogProps {
  schema: ColorSchema | null
  deleting: boolean
  error: string | null
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

export function DeleteColorSchemaDialog({
  schema,
  deleting,
  error,
  onOpenChange,
  onConfirm,
}: DeleteColorSchemaDialogProps) {
  const name = schema?.displayableName || schema?.id || 'This schema'

  return (
    <AlertDialog open={schema !== null} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete color schema</AlertDialogTitle>
          <AlertDialogDescription>
            {name} will be removed from this building and deleted. Rooms or services that
            still point at it will keep a missing id.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={deleting}
            onClick={(event) => {
              event.preventDefault()
              onConfirm()
            }}
          >
            {deleting ? 'Deleting…' : 'Delete'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
