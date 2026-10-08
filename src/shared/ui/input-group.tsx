import type { InputHTMLAttributes, ReactNode } from 'react'

import { Input } from './input'
import { cn } from '@/shared/lib'

interface InputGroupProps extends InputHTMLAttributes<HTMLInputElement> {
  leadingIcon?: ReactNode
  trailingIcon?: ReactNode
}

function InputGroup({
  className,
  leadingIcon,
  trailingIcon,
  ...props
}: InputGroupProps) {
  return (
    <div className="relative">
      {leadingIcon && (
        <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground [&_svg]:size-4">
          {leadingIcon}
        </div>
      )}
      <Input
        className={cn(
          leadingIcon && 'pl-10',
          trailingIcon && 'pr-10',
          className,
        )}
        {...props}
      />
      {trailingIcon && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground [&_svg]:size-4">
          {trailingIcon}
        </div>
      )}
    </div>
  )
}

export { InputGroup }
