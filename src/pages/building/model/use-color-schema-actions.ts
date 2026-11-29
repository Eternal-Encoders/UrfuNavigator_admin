import { useCallback, useState } from 'react'

import {
  useCreateBuildingColorSchemaMutation,
  useDeleteBuildingColorSchemaMutation,
} from '@/entities/building'
import { useUpdateColorSchemaMutation, type ColorSchema } from '@/entities/color-schema'

import {
  colorSchemaToDraft,
  emptyColorSchemaDraft,
  toColorSchemaCreateBody,
  toColorSchemaUpdate,
  type ColorSchemaDraft,
} from './color-schema-draft'

type EditorState = {
  mode: 'create' | 'edit'
  schema: ColorSchema | null
  draft: ColorSchemaDraft
}

function mutationErrorMessage(error: unknown, fallback: string): string {
  if (!error || typeof error !== 'object') {
    return fallback
  }

  if ('data' in error && error.data != null && error.data !== '') {
    return typeof error.data === 'string' ? error.data : fallback
  }

  if ('error' in error && typeof error.error === 'string' && error.error) {
    return error.error
  }

  return fallback
}

export function useColorSchemaActions(buildingId: string) {
  const [editor, setEditor] = useState<EditorState | null>(null)
  const [pendingDelete, setPendingDelete] = useState<ColorSchema | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [createSchema, createState] = useCreateBuildingColorSchemaMutation()
  const [updateSchema, updateState] = useUpdateColorSchemaMutation()
  const [deleteSchema, deleteState] = useDeleteBuildingColorSchemaMutation()

  const saving = createState.isLoading || updateState.isLoading
  const deleting = deleteState.isLoading

  const openCreate = useCallback(() => {
    setSaveError(null)
    setEditor({ mode: 'create', schema: null, draft: emptyColorSchemaDraft() })
  }, [])

  const openEdit = useCallback((schema: ColorSchema) => {
    setSaveError(null)
    setEditor({ mode: 'edit', schema, draft: colorSchemaToDraft(schema) })
  }, [])

  const closeEditor = useCallback(() => {
    if (createState.isLoading || updateState.isLoading) {
      return
    }

    setEditor(null)
    setSaveError(null)
  }, [createState.isLoading, updateState.isLoading])

  const setDraft = useCallback((draft: ColorSchemaDraft) => {
    setEditor((current) => (current ? { ...current, draft } : current))
  }, [])

  const submit = useCallback(async () => {
    if (!editor || !buildingId) {
      return
    }

    setSaveError(null)

    try {
      if (editor.mode === 'create') {
        await createSchema({
          buildingId,
          body: toColorSchemaCreateBody(editor.draft),
        }).unwrap()
      } else if (editor.schema) {
        await updateSchema(toColorSchemaUpdate(editor.schema, editor.draft)).unwrap()
      }

      setEditor(null)
    } catch (error) {
      setSaveError(mutationErrorMessage(error, 'Could not save the color schema.'))
    }
  }, [buildingId, createSchema, editor, updateSchema])

  const requestDelete = useCallback((schema: ColorSchema) => {
    setDeleteError(null)
    setPendingDelete(schema)
  }, [])

  const cancelDelete = useCallback(() => {
    if (deleteState.isLoading) {
      return
    }

    setPendingDelete(null)
    setDeleteError(null)
  }, [deleteState.isLoading])

  const confirmDelete = useCallback(async () => {
    if (!pendingDelete || !buildingId) {
      return
    }

    setDeleteError(null)

    try {
      await deleteSchema({ buildingId, schemaId: pendingDelete.id }).unwrap()
      setPendingDelete(null)
    } catch (error) {
      setDeleteError(mutationErrorMessage(error, 'Could not delete the color schema.'))
    }
  }, [buildingId, deleteSchema, pendingDelete])

  const canSave = Boolean(
    editor &&
      editor.draft.displayableName.trim() &&
      editor.draft.accentColor.trim() &&
      !saving,
  )

  return {
    editor,
    openCreate,
    openEdit,
    closeEditor,
    setDraft,
    submit,
    saving,
    saveError,
    canSave,
    pendingDelete,
    requestDelete,
    cancelDelete,
    confirmDelete,
    deleting,
    deleteError,
  }
}
