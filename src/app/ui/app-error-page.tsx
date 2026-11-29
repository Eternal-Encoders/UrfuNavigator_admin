import { isRouteErrorResponse, Link, useRouteError } from 'react-router'

import { Button, Card, CardContent } from '@/shared/ui'

export function AppErrorPage() {
  const error = useRouteError()
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : 'Something went wrong.'

  return (
    <div className="flex min-h-svh items-center justify-center bg-background p-6">
      <Card className="w-full max-w-md">
        <CardContent className="space-y-4 py-10 text-center">
          <p className="text-lg font-semibold text-foreground">Unexpected error</p>
          <p className="text-sm text-muted-foreground">{message}</p>
          <div className="flex justify-center gap-2">
            <Button variant="outline" onClick={() => window.location.reload()}>
              Reload
            </Button>
            <Button asChild variant="outline">
              <Link to="/buildings">Back to buildings</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
