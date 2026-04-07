"use client"

import * as React from "react"
import { ChevronDown } from "lucide-react"

import { cn } from "@/lib/utils"

export interface FaqItem {
  question: string
  answer: React.ReactNode
}

export interface FaqProps {
  items: FaqItem[]
  className?: string
  /** Allow multiple items to be open at once. Defaults to false (single-open). */
  multiple?: boolean
  /** Index of the item (or items, if `multiple`) to open on mount. */
  defaultOpen?: number | number[]
}

function Faq({ items, className, multiple = false, defaultOpen }: FaqProps) {
  const [openIndexes, setOpenIndexes] = React.useState<Set<number>>(() => {
    if (defaultOpen === undefined) return new Set()
    return new Set(Array.isArray(defaultOpen) ? defaultOpen : [defaultOpen])
  })

  const toggle = (index: number) => {
    setOpenIndexes((prev) => {
      const next = new Set(multiple ? prev : [])
      if (prev.has(index)) next.delete(index)
      else next.add(index)
      return next
    })
  }

  return (
    <div
      data-slot="faq"
      className={cn(
        "flex w-full flex-col overflow-hidden rounded-xl border bg-card text-card-foreground",
        className,
      )}
    >
      {items.map((item, i) => {
        const isOpen = openIndexes.has(i)
        const contentId = `faq-content-${i}`
        const triggerId = `faq-trigger-${i}`
        return (
          <div
            key={i}
            data-slot="faq-item"
            data-state={isOpen ? "open" : "closed"}
            className="border-b last:border-b-0"
          >
            <button
              type="button"
              id={triggerId}
              aria-expanded={isOpen}
              aria-controls={contentId}
              onClick={() => toggle(i)}
              data-slot="faq-trigger"
              className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-base font-semibold outline-none transition-colors hover:bg-accent focus-visible:bg-accent"
            >
              <span>{item.question}</span>
              <ChevronDown
                aria-hidden
                className={cn(
                  "size-4 shrink-0 text-muted-foreground transition-transform duration-200",
                  isOpen && "rotate-180",
                )}
              />
            </button>
            <div
              id={contentId}
              role="region"
              aria-labelledby={triggerId}
              data-slot="faq-content"
              inert={!isOpen}
              className={cn(
                "grid transition-[grid-template-rows] duration-200 ease-out",
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
              )}
            >
              <div className="overflow-hidden">
                <div className="px-5 pb-5 pt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.answer}
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export { Faq }
