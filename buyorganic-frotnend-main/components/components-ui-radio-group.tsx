'use client'

import React, { createContext, useContext, useState } from 'react'

type RadioGroupContextType = {
  value: string
  onChange: (value: string) => void
}

const RadioGroupContext = createContext<RadioGroupContextType | undefined>(undefined)

export function RadioGroup({ children, defaultValue }: { children: React.ReactNode, defaultValue?: string }) {
  const [value, setValue] = useState(defaultValue || '')

  return (
    <RadioGroupContext.Provider value={{ value, onChange: setValue }}>
      <div className="space-y-2">
        {children}
      </div>
    </RadioGroupContext.Provider>
  )
}

export function RadioGroupItem({ value, children }: { value: string, children: React.ReactNode }) {
  const context = useContext(RadioGroupContext)
  if (!context) throw new Error('RadioGroupItem must be used within a RadioGroup')

  const { value: groupValue, onChange } = context

  return (
    <label className="flex items-center space-x-2 cursor-pointer">
      <input
        type="radio"
        className="form-radio text-green-600"
        checked={value === groupValue}
        onChange={() => onChange(value)}
      />
      <span>{children}</span>
    </label>
  )
}