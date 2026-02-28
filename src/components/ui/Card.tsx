import React from "react"
import { cn } from "@/lib/utils"

export const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
    ({ className, ...props }, ref) => (
        <div
            ref={ref}
            className={cn(
                "rounded-[16px] border bg-background-card p-5 shadow-sm backdrop-blur-lg transition-all",
                className
            )}
            {...props}
        />
    )
)
Card.displayName = "Card"
