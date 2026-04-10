'use client'

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface LoadMoreButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  onClick: () => void
}

export function LoadMoreButton({ onClick, className }: LoadMoreButtonProps) {
  return (
    <Button
      variant="outline"
      className={cn("border-green-700 text-green-700 hover:bg-green-50", className)}
      onClick={onClick}
    >
      Load more
    </Button>
  )
}