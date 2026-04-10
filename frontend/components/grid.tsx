'use client'

import React from 'react'

type GridProps = {
  children: React.ReactNode[]
}

export function Grid({ children }: GridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-5 gap-2 sm:gap-4 ">
      {children}
    </div>
  )
}